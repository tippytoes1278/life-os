// Who is asking? The sign-in lives in one httpOnly cookie that page scripts can't read: a short-lived token plus the
// one that renews it. Every request is checked here before it reaches any log.
const { admin, authClient, actAs } = require('./supabase')

const COOKIE = 'lifeos_session'
const YEAR_MS = 365 * 864e5
const MEMBER_MS = 60e3
const options = () => ({ httpOnly: true, secure: !!process.env.VERCEL, sameSite: 'lax', path: '/api' })

const keep = (res, s) => res.cookie(COOKIE, `${s.access_token}~${s.refresh_token}`, { ...options(), maxAge: YEAR_MS })
const forget = (res) => res.clearCookie(COOKIE, options())
function read(req) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))
  const [token, renew] = raw ? decodeURIComponent(raw.slice(COOKIE.length + 1)).split('~') : []
  return token && renew ? { token, renew } : null
}

const trim = (map) => { if (map.size > 500) map.clear() }
const EARLY_MS = 60e3 // renew a minute before it runs out
const runsOut = (token) => { try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).exp * 1000 || 0 } catch { return 0 } }
const checked = new Map() // token -> the person's id: saves checking the same token on every request

// Resolves to null when the token can't be used any more: then it is renewed.
// The date is read first, because Supabase's library throws on a token that has run out instead of reporting it.
async function personIn(token) {
  if (runsOut(token) - EARLY_MS <= Date.now()) return null
  if (checked.has(token)) return checked.get(token)
  const { data, error } = await authClient().auth.getClaims(token)
  if (error && (!error.status || error.status >= 500) && error.name !== 'AuthInvalidJwtError') throw error // couldn't ask
  if (!data?.claims?.sub) return null
  trim(checked); checked.set(token, data.claims.sub)
  return data.claims.sub
}

// The app opens with many requests at once: they share one renewal
const renewing = new Map()
function renewed(renew) {
  if (!renewing.has(renew)) {
    renewing.set(renew, authClient().auth.refreshSession({ refresh_token: renew }).finally(() => setTimeout(() => renewing.delete(renew), 5000)))
  }
  return renewing.get(renew)
}

const members = new Map() // id -> { row, at }
async function member(id) {
  const kept = members.get(id)
  if (kept && Date.now() - kept.at < MEMBER_MS) return kept.row
  const { data, error } = await admin.from('members').select('user_id,email,is_owner,whatsapp,pictures_left').eq('user_id', id).maybeSingle()
  if (error) throw new Error(error.message)
  const row = data && { id: data.user_id, email: data.email, is_owner: data.is_owner, whatsapp: data.whatsapp, pictures: data.pictures_left !== 0 }
  if (row) { trim(members); members.set(id, { row, at: Date.now() }) }
  return row
}

// Resolves to { user, token }, or null when nobody is signed in on this device
async function whoIs(req, res) {
  const s = read(req)
  if (!s) return null
  let token = s.token, id = await personIn(token)
  if (!id) {
    const { data, error } = await renewed(s.renew)
    if (error && (!error.status || error.status >= 500 || error.status === 429)) throw error // couldn't ask: not a sign-out
    if (!data?.session) { forget(res); return null }
    token = data.session.access_token; id = data.session.user.id
    keep(res, data.session)
  }
  const user = await member(id)
  return user ? { user, token } : null
}

const busy = (res) => res.status(503).json({ error: "Couldn't check your sign-in. Try again in a moment." })

// Everything after this runs as the signed-in person, and the database shows it only their rows
async function signedIn(req, res, next) {
  let who
  try { who = await whoIs(req, res) } catch { return busy(res) }
  if (!who) return res.status(401).json({ error: 'Sign in first.' })
  res.set('Cache-Control', 'private, no-store')
  actAs(who.user, who.token, next)
}

// For the crons: signs the person in for a moment on the server, runs fn as them, then signs that out again
async function onBehalfOf(user, fn) {
  const { data: link, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email: user.email })
  if (error) throw new Error(error.message)
  const { data, error: refused } = await authClient().auth.verifyOtp({ type: 'magiclink', token_hash: link.properties.hashed_token })
  if (refused) throw new Error(refused.message)
  const token = data.session.access_token
  try { return await actAs(user, token, fn) } finally { await admin.auth.admin.signOut(token, 'local').catch(() => {}) }
}

module.exports = { keep, forget, read, whoIs, signedIn, onBehalfOf, busy }
