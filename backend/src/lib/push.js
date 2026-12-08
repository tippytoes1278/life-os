// Zero-dependency Web Push: sends an empty "tickle"; the service worker then fetches
// /api/story/notification to decide what to show. No payload = no encryption needed.
const crypto = require('crypto')
const { supabase } = require('./supabase')

const SUBJECT = 'mailto:ayush@adeesexports.com'

// VAPID keys are derived from a secret the server already has, so no extra env var is needed.
// Set VAPID_PRIVATE_KEY (base64url) to override.
function vapidKeys() {
  const seed = process.env.VAPID_PRIVATE_KEY
    ? Buffer.from(process.env.VAPID_PRIVATE_KEY, 'base64url')
    : crypto.createHash('sha256').update(`life-os-vapid:${process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.ANTHROPIC_API_KEY || ''}`).digest()
  const ecdh = crypto.createECDH('prime256v1')
  ecdh.setPrivateKey(seed)
  const pub = ecdh.getPublicKey() // 65-byte uncompressed point
  return { d: seed.toString('base64url'), pub }
}

const publicKey = () => vapidKeys().pub.toString('base64url')

function vapidJwt(audience) {
  const { d, pub } = vapidKeys()
  const key = crypto.createPrivateKey({ format: 'jwk', key: {
    kty: 'EC', crv: 'P-256', d,
    x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33, 65).toString('base64url'),
  } })
  const enc  = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const body = `${enc({ typ: 'JWT', alg: 'ES256' })}.${enc({ aud: audience, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })}`
  const sig  = crypto.sign('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')
  return `${body}.${sig}`
}

async function pushAll() {
  const { data: subs, error } = await supabase.from('push_subscriptions').select('endpoint')
  if (error) throw new Error(error.message)
  const results = await Promise.all((subs || []).map(async ({ endpoint }) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `vapid t=${vapidJwt(new URL(endpoint).origin)}, k=${publicKey()}`, TTL: '43200', Urgency: 'high', 'Content-Length': '0' },
    })
    if (res.status === 404 || res.status === 410) await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint)
    return res.status
  }))
  return results
}

module.exports = { pushAll, vapidJwt, publicKey }
