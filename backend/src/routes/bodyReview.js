// Jack's review of the weekly photos: read it, ask for it, and say yes or no to what he suggests
const express = require('express')
const { supabase, currentUser } = require('../lib/supabase')
const { review, latest } = require('../lib/body/review')

const router = express.Router()
const send = (res, err) => {
  const ours = err.status && err.constructor === Error // the AI service's errors carry a status too, and are not for reading
  if (!ours) console.error('[review]', err.message)
  res.status(ours ? err.status : 502).json({ error: ours ? err.message : 'Jack couldn’t finish the review. Try again in a moment.' })
}

router.get('/', async (req, res) => {
  try {
    res.json(await latest())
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
