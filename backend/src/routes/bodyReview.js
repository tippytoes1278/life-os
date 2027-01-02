// Jack's review of the weekly photos: read it, ask for it, and say yes or no to what he suggests
const express = require('express')
const crypto = require('crypto')
const { supabase, currentUser } = require('../lib/supabase')
const { istDateStr } = require('../lib/time')
const { review, latest, photoSets } = require('../lib/body/review')

const router = express.Router()
const send = (res, err) => { if (!err.status) console.error('[review]', err.message); res.status(err.status || 502).json({ error: err.status ? err.message : 'Jack couldn’t finish the review. Try again in a moment.' }) }
const POSES = { front: 'day1.jpg', side: 'round_left.jpg', back: 'round_back.jpg' } // the photos Jack was drawn from

// The day those photos were saved, when they could still serve as a first set
async function fromJack() {
  const { data } = await supabase.storage.from('avatar').list(''), file = (n) => (data || []).find((f) => f.name === n)
  return file(POSES.front) ? istDateStr(new Date(file(POSES.front).updated_at || file(POSES.front).created_at)) : null
}

router.get('/', async (req, res) => {
  try {
    const out = await latest(), month = istDateStr(new Date(Date.now() - 30 * 864e5))
    res.json({ ...out, jack: !out.set || out.set.date < month ? await fromJack() : null })
  } catch (err) { send(res, err) }
})

const busy = new Map() // one review at a time for each person: a second tap waits for the first
router.post('/', async (req, res) => {
  const { id } = currentUser()
  try {
    if (!busy.has(id)) busy.set(id, review().finally(() => busy.delete(id)))
    res.status(201).json(await busy.get(id))
  } catch (err) { send(res, err) }
})

// { date }: use the photos Jack was drawn from as the first set, on the day they were taken
router.post('/first', async (req, res) => {
  try {
    const date = String(req.body?.date || '')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date > istDateStr()) return res.status(400).json({ error: 'Pick the day you took them.' })
    if ((await photoSets()).some((s) => s.date === date)) return res.status(409).json({ error: 'You already have photos from that day.' })
    const rows = []
    for (const [photo_type, name] of Object.entries(POSES)) {
      const { data } = await supabase.storage.from('avatar').download(name)
      if (!data) continue
      const id = crypto.randomUUID(), photo_url = `${id}.jpg`
      const { error } = await supabase.storage.from('progress').upload(photo_url, Buffer.from(await data.arrayBuffer()), { contentType: data.type || 'image/jpeg' })
      if (error) throw new Error(error.message)
      rows.push({ id, photo_url, photo_type, logged_at: `${date}T12:00:00+05:30` })
    }
    if (!rows.length) return res.status(404).json({ error: 'Those photos aren’t there any more.' })
    const { error } = await supabase.from('progress_photos').insert(rows)
    if (error) { await supabase.storage.from('progress').remove(rows.map((r) => r.photo_url)); throw new Error(error.message) }
    res.status(201).json({ ok: true })
  } catch (err) { send(res, err) }
})

// { id, item, answer: 'yes' | 'no' | null }: kept next to the suggestion. It changes no plan.
router.post('/answer', async (req, res) => {
  try {
    const { id, item, answer } = req.body || {}
    const { data: row, error } = await supabase.from('body_reviews').select('words,answers').eq('id', String(id || '')).maybeSingle()
    if (error) throw new Error(error.message)
    if (!row?.words.next[item] || !['yes', 'no', null].includes(answer)) return res.status(400).json({ error: 'That suggestion isn’t there any more.' })
    const { data, error: bad } = await supabase.from('body_reviews').update({ answers: { ...row.answers, [item]: answer } }).eq('id', id).select().single()
    if (bad) throw new Error(bad.message)
    res.json(data)
  } catch (err) { send(res, err) }
})

module.exports = router
