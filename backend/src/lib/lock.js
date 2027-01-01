// One passcode for the whole app (single user). A correct passcode sets a year-long signed cookie.
const crypto = require('crypto')
const { supabase } = require('./supabase')

const COOKIE = 'lifeos_key'
const YEAR_MS = 365 * 864e5
const MAX_TRIES = 5
const PAUSE_MIN = 15
const CACHE_MS = 60e3

const hash = (pass, salt) => crypto.scryptSync(pass, salt, 32).toString('hex')
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))

let cache = null // { row, at }: saves a database read on every request
async function readLock(fresh) {
  if (!fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.row
  const { data, error } = await supabase.from('app_lock').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  cache = data ? { row: data, at: Date.now() } : null
  return data
}

// Signed with the server's secret and the passcode hash, so a new passcode signs every device out
const sign = (expires, row) => crypto.createHmac('sha256', `${process.env.SUPABASE_SERVICE_ROLE_KEY}:${row.pass_hash}`).update(String(expires)).digest('hex')

function isOpen(req, row) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))
  const [expires, sig] = raw ? raw.slice(COOKIE.length + 1).split('.') : []
  return !!row && !!sig && Number(expires) > Date.now() && same(sig, sign(expires, row))
}

function letIn(res, row) {
  const expires = Date.now() + YEAR_MS
  res.cookie(COOKIE, `${expires}.${sign(expires, row)}`, { httpOnly: true, secure: !!process.env.VERCEL, sameSite: 'lax', maxAge: YEAR_MS, path: '/api' })
  res.json({ set: true, open: true })
}

// Without the server's secret nothing can be signed safely, so stay shut
const ready = (req, res, next) => (process.env.SUPABASE_SERVICE_ROLE_KEY ? next() : res.status(503).json({ error: 'The server is missing its database key.' }))

async function requireOpen(req, res, next) {
  try {
    // Another server instance may have just set or changed the passcode, so re-read before refusing
    if (isOpen(req, await readLock()) || isOpen(req, await readLock(true))) return next()
    res.status(401).json({ error: 'Enter your passcode first.' })
  } catch { res.status(503).json({ error: "Couldn't check your passcode. Try again in a moment." }) }
}

const validPass = (p) => typeof p === 'string' && p.length >= 6 && p.length <= 100

async function status(req, res) {
  const row = await readLock(true)
  res.json({ set: !!row, open: isOpen(req, row) })
}

// Only works while no passcode exists
async function create(req, res) {
  const { passcode } = req.body || {}
  if (!validPass(passcode)) return res.status(400).json({ error: 'Use at least 6 characters.' })
  const salt = crypto.randomBytes(16).toString('hex')
  const { data, error } = await supabase.from('app_lock').insert({ id: 1, salt, pass_hash: hash(passcode, salt) }).select().single()
  if (error) return res.status(409).json({ error: 'A passcode is already set. Enter that one.' })
  cache = null
  letIn(res, data)
}

async function open(req, res) {
  const row = await readLock(true)
  if (!row) return res.status(409).json({ error: 'No passcode is set yet.' })
  if (row.locked_until && new Date(row.locked_until) > new Date()) return res.status(429).json({ error: `Too many tries. Wait ${PAUSE_MIN} minutes and try again.` })
  const { passcode } = req.body || {}
  // Count the try before checking it, and only if nobody else counted one meanwhile, so parallel guesses can't slip through
  const failed = row.failed + 1
  const pause = failed >= MAX_TRIES
  const { data: counted, error } = await supabase.from('app_lock')
    .update({ failed: pause ? 0 : failed, locked_until: pause ? new Date(Date.now() + PAUSE_MIN * 60e3).toISOString() : null })
    .eq('id', 1).eq('failed', row.failed).select()
  if (error || !counted?.length) return res.status(429).json({ error: 'Try again in a moment.' })
  if (!validPass(passcode) || !same(hash(passcode, row.salt), row.pass_hash)) return res.status(401).json({ error: 'That passcode is not right.' })
  await supabase.from('app_lock').update({ failed: 0, locked_until: null }).eq('id', 1)
  letIn(res, row)
}

const safe = (fn) => (req, res) => fn(req, res).catch(() => res.status(503).json({ error: "Couldn't reach the database. Try again in a moment." }))
module.exports = { ready, requireOpen, status: safe(status), create: safe(create), open: safe(open) }
