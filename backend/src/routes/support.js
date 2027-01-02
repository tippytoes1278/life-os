// Help > Send a message. It goes to the owner: a phone notification, and a list in their You tab. They reply by email.
const express = require('express')
const { supabase, admin, currentUser } = require('../lib/supabase')
const { onBehalfOf } = require('../lib/session')
const { pushAll } = require('../lib/push')

const router = express.Router()
const KINDS = ['broke', 'stuck', 'idea']
const A_DAY = 10 // messages from one person in 24 hours
const fail = (res, e) => { console.error('[support]', e.message); res.status(503).json({ error: 'That didn’t send. Try again in a moment.' }) }
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data }

// The message is saved first, so a notification that fails loses nothing
async function tellOwner() {
  const owner = must(await admin.from('members').select('user_id,email,is_owner,whatsapp').eq('is_owner', true).maybeSingle())
  if (owner) await onBehalfOf({ id: owner.user_id, ...owner }, pushAll)
}

router.post('/', async (req, res) => {
  const kind = req.body?.kind, text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 1000) : ''
  if (!KINDS.includes(kind) || !text) return res.status(400).json({ error: 'Write a few words first.' })
  try {
    const recent = must(await supabase.from('support_messages').select('id').gte('made_at', new Date(Date.now() - 864e5).toISOString()).limit(A_DAY))
    if (recent.length >= A_DAY) return res.status(429).json({ error: 'That’s a lot for one day. Send the rest tomorrow.' })
    must(await supabase.from('support_messages').insert({ kind, text }))
  } catch (e) { return fail(res, e) }
  await tellOwner().catch((e) => console.error('[support] not notified', e.message))
  res.status(201).json({ ok: true })
})

const ownerOnly = (req, res, next) => (currentUser().is_owner ? next() : res.status(403).json({ error: 'Only the owner can see these.' }))

router.get('/', ownerOnly, async (req, res) => {
  try {
    const rows = must(await admin.from('support_messages').select('id,user_id,kind,text,made_at').is('done_at', null).order('made_at', { ascending: false }).limit(50))
    const people = must(await admin.from('members').select('user_id,email')), email = Object.fromEntries(people.map((p) => [p.user_id, p.email]))
    res.json(rows.map(({ user_id: id, ...m }) => ({ ...m, email: email[id] || null })))
  } catch (e) { fail(res, e) }
})

router.post('/:id/done', ownerOnly, async (req, res) => {
  const { error } = await admin.from('support_messages').update({ done_at: new Date().toISOString() }).eq('id', req.params.id)
  if (error) return fail(res, error)
  res.json({ ok: true })
})

const SHOWN_MS = 5 * 60e3 // the owner's second device asks a moment after the first
// For the owner's next notification: a message they haven't been told about. Null when there is none.
async function untold() {
  if (!currentUser().is_owner) return null
  const rows = must(await admin.from('support_messages').select('id,user_id,text,told_at').is('done_at', null).order('made_at', { ascending: false }).limit(5))
  const m = rows.find((r) => !r.told_at || Date.now() - new Date(r.told_at) < SHOWN_MS)
  if (!m) return null
  const who = must(await admin.from('members').select('email').eq('user_id', m.user_id).maybeSingle())
  if (!m.told_at) await admin.from('support_messages').update({ told_at: new Date().toISOString() }).is('told_at', null).is('done_at', null)
  return { title: `Message from ${who?.email || 'Life OS'}`, body: m.text.slice(0, 140), url: '/?tab=you' }
}

module.exports = { router, untold }
