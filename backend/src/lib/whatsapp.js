// Fire-and-forget WhatsApp send via Twilio. Sandbox caveat: only delivers inside
// the 24h window after the user last messaged the sandbox number.
async function sendWhatsApp(text) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_WHATSAPP_FROM: from, USER_WHATSAPP_NUMBER: to } = process.env
  if (!sid || !token || !from || !to) return { skipped: 'Twilio not configured' }
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ From: from, To: to, Body: text.slice(0, 1590) }).toString(),
  })
  const data = await res.json().catch(() => ({}))
  return res.ok ? { sid: data.sid } : { error: data.message || res.status }
}

module.exports = { sendWhatsApp }
