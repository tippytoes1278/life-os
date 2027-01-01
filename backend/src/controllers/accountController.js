// Accounts. Nobody can sign up on their own: the first account comes from the old passcode, the rest from one-time links.
const crypto = require('crypto')
const { admin, authClient } = require('../lib/supabase')
const { passcodeDevice, wrongPasscode } = require('../lib/lock')
const { keep, forget, read, whoIs, busy } = require('../lib/session')
const { istDateStr } = require('../lib/time')

const MAX_TRIES = 5
const PAUSE_MIN = 15
const codeHash = (code) => crypto.createHash('sha256').update(String(code || '')).digest('hex')
const clean = (email) => String(email || '').trim().toLowerCase()
const no = (res, status, error) => res.status(status).json({ error })
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data }
const safe = (fn) => (req, res) => fn(req, res).catch((e) => { console.error('[account]', e.message); busy(res) })
const view = (u) => ({ id: u.id || u.user_id, email: u.email, owner: u.is_owner, whatsapp: u.whatsapp, pictures: u.pictures })

// What is wrong with what they typed, or null
function problem(email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return 'Check the email address.'
  if (typeof password !== 'string' || password.length < 8) return 'Use a password of at least 8 characters.'
  return password.length > 72 ? 'Use a password of at most 72 characters.' : null
}

const hasOwner = async () => must(await admin.from('members').select('user_id').eq('is_owner', true)).length > 0

async function enter(res, email, password) {
  const { data, error } = await authClient().auth.signInWithPassword({ email, password })
  if (error) return error
  keep(res, data.session)
}

async function status(req, res) {
  const who = await whoIs(req, res)
  if (who) return res.json({ user: view(who.user) })
  const setup = !(await hasOwner())
  res.json({ user: null, setup, unlocked: setup && await passcodeDevice(req) })
}

async function newUser(email, password) {
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  if (!error) return { user: data.user }
  if (!error.status || error.status >= 500) throw new Error(error.message)
  return { refused: error.code === 'email_exists' ? 'That email already has an account.' : error.message }
}

// The one person who used the app before accounts: everything logged so far becomes theirs
async function claim(req, res) {
  const { password, passcode } = req.body || {}, email = clean(req.body?.email)
  if (await hasOwner()) return no(res, 409, 'Life OS already has its first account. Sign in instead.')
  const bad = problem(email, password)
  if (bad) return no(res, 400, bad)
  const wrong = await passcodeDevice(req) ? null : await wrongPasscode(passcode)
  if (wrong) return no(res, 401, wrong)
  const { user, refused } = await newUser(email, password)
  if (refused) return no(res, 400, refused)
  const { data: counts, error } = await admin.rpc('claim_everything', { owner: user.id, owner_email: email })
  if (error) { await admin.auth.admin.deleteUser(user.id); throw new Error(error.message) }
  console.log('[account] labelled', JSON.stringify(counts))
  // His files so far sit loose in the bucket; copies go in his own folder and the originals stay as a spare
  const store = admin.storage.from('avatar'), files = (await store.list('')).data || []
  // Photos first, then the pictures drawn from them, the chosen one last: the app compares their times to see what is up to date
  const turn = ({ name }) => (name === 'master.png' ? 2 : name.endsWith('.png') ? 1 : 0), copies = []
  for (const n of [0, 1, 2]) {
    copies.push(...await Promise.all(files.filter((f) => f.id && turn(f) === n).map(async ({ name }) => ({ name, error: (await store.copy(name, `${user.id}/${name}`)).error?.message }))))
  }
  console.log('[account] files copied', JSON.stringify(copies))
  if (await enter(res, email, password)) return no(res, 503, 'Your account is ready. Sign in with it now.')
  res.status(201).json({ user: { id: user.id, email, owner: true, whatsapp: true } })
}

async function signIn(req, res) {
  const email = clean(req.body?.email), { password } = req.body || {}
  if (problem(email, password)) return no(res, 401, "That email and password don't match.")
  const row = must(await admin.from('sign_in_tries').select('*').eq('email', email).maybeSingle()) || { failed: 0 }
  if (row.locked_until && new Date(row.locked_until) > new Date()) return no(res, 429, `Too many tries. Wait ${PAUSE_MIN} minutes and try again.`)
  const failed = row.failed + 1, pause = failed >= MAX_TRIES
  must(await admin.from('sign_in_tries').upsert({ email, failed: pause ? 0 : failed, locked_until: pause ? new Date(Date.now() + PAUSE_MIN * 60e3).toISOString() : null }))
  const error = await enter(res, email, password)
  if (error && (!error.status || error.status >= 500)) return busy(res)
  if (error) return error.status === 429 ? no(res, 429, 'Too many tries. Wait a few minutes.') : no(res, 401, "That email and password don't match.")
  must(await admin.from('sign_in_tries').delete().eq('email', email))
  res.json({ ok: true })
}

async function signOut(req, res) {
  const s = read(req)
  const { endpoint } = req.body || {}
  const who = s && await whoIs(req, res).catch(() => null)
  if (who && endpoint) await admin.from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', who.user.id)
  if (who) await admin.auth.admin.signOut(who.token, 'local').catch(() => {})
  forget(res); res.json({ ok: true })
}

const openInvite = (q) => q.is('used_at', null).gt('expires_at', new Date().toISOString())

// What a link is for: a new account, or a new password for an account that exists
async function invite(req, res) {
  const row = must(await openInvite(admin.from('invites').select('user_id').eq('code_hash', codeHash(req.params.code))).maybeSingle())
  if (!row) return no(res, 404, 'This link was already used or is too old. Ask for a new one.')
  const person = row.user_id && must(await admin.from('members').select('email').eq('user_id', row.user_id).maybeSingle())
  res.json({ email: person?.email || null })
}

async function join(req, res) {
  const { code, password } = req.body || {}
  const hash = codeHash(code)
  const found = must(await openInvite(admin.from('invites').select('user_id').eq('code_hash', hash)).maybeSingle())
  const person = found?.user_id && must(await admin.from('members').select('email').eq('user_id', found.user_id).maybeSingle())
  const email = person ? person.email : clean(req.body?.email), bad = problem(email, password)
  if (bad) return no(res, 400, bad)
  // Used up first, so two people can't join with one link; given back if the account can't be made
  const mine = must(await openInvite(admin.from('invites').update({ used_at: new Date().toISOString() }).eq('code_hash', hash)).select())
  if (!mine.length) return no(res, 404, 'This link was already used or is too old. Ask for a new one.')
  const giveBack = () => admin.from('invites').update({ used_at: null }).eq('code_hash', hash)
  let made = null
  try {
    if (person) must(await admin.auth.admin.updateUserById(found.user_id, { password }))
    else {
      const { user, refused } = await newUser(email, password)
      if (refused) { await giveBack(); return no(res, 400, refused) }
      made = user.id
      must(await admin.from('members').insert({ user_id: made, email }))
      must(await admin.from('avatar_profile').insert({ user_id: made, baseline_date: istDateStr(), goal: 'maintain' }))
    }
  } catch (e) {
    await giveBack()
    if (made) { await admin.from('avatar_profile').delete().eq('user_id', made); await admin.auth.admin.deleteUser(made) }
    throw e
  }
  await admin.from('sign_in_tries').delete().eq('email', email)
  if (await enter(res, email, password)) return no(res, 503, 'That worked. Sign in with it now.')
  res.status(201).json({ ok: true })
}

const ownerOnly = (fn) => safe(async (req, res) => {
  const who = await whoIs(req, res)
  if (!who) return no(res, 401, 'Sign in first.')
  return who.user.is_owner ? fn(req, res) : no(res, 403, 'Only the owner can do this.')
})

const people = ownerOnly(async (req, res) => res.json(must(await admin.from('members').select('user_id,email,is_owner,whatsapp').order('created_at')).map(view)))

// body.user: make a new-password link for that person. Without it: an invitation.
const makeLink = ownerOnly(async (req, res) => {
  const code = crypto.randomBytes(18).toString('base64url')
  must(await admin.from('invites').insert({ code_hash: codeHash(code), user_id: req.body?.user || null }))
  res.status(201).json({ code })
})

module.exports = { status: safe(status), claim: safe(claim), signIn: safe(signIn), signOut: safe(signOut), invite: safe(invite), join: safe(join), people, makeLink }
