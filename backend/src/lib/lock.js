// The passcode from before accounts. It now has one job: proving who may turn the old logs into the first account.
const crypto = require('crypto')
const { admin } = require('./supabase')

const COOKIE = 'lifeos_key'
const MAX_TRIES = 5
const PAUSE_MIN = 15

const hash = (pass, salt) => crypto.scryptSync(pass, salt, 32).toString('hex')
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))
const sign = (expires, row) => crypto.createHmac('sha256', `${process.env.SUPABASE_SERVICE_ROLE_KEY}:${row.pass_hash}`).update(String(expires)).digest('hex')

async function readLock() {
  const { data, error } = await admin.from('app_lock').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

// This device entered the passcode before
async function passcodeDevice(req) {
  const row = await readLock()
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))
  const [expires, sig] = raw ? raw.slice(COOKIE.length + 1).split('.') : []
  return !!row && !!sig && Number(expires) > Date.now() && same(sig, sign(expires, row))
}

// Resolves to null when the passcode is right, otherwise to what to tell them
async function wrongPasscode(passcode) {
  const row = await readLock()
  if (!row) return 'No passcode was ever set.'
  if (row.locked_until && new Date(row.locked_until) > new Date()) return `Too many tries. Wait ${PAUSE_MIN} minutes and try again.`
  // Count the try before checking it, and only if nobody else counted one meanwhile, so parallel guesses can't slip through
  const failed = row.failed + 1, pause = failed >= MAX_TRIES
  const { data: counted, error } = await admin.from('app_lock')
    .update({ failed: pause ? 0 : failed, locked_until: pause ? new Date(Date.now() + PAUSE_MIN * 60e3).toISOString() : null })
    .eq('id', 1).eq('failed', row.failed).select()
  if (error || !counted?.length) return 'Try again in a moment.'
  if (typeof passcode !== 'string' || passcode.length > 100 || !same(hash(passcode, row.salt), row.pass_hash)) return 'That passcode is not right.'
  await admin.from('app_lock').update({ failed: 0, locked_until: null }).eq('id', 1)
  return null
}

module.exports = { passcodeDevice, wrongPasscode }
