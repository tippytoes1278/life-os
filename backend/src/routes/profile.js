const express = require('express')
const { supabase } = require('../lib/supabase')
const { getProfile } = require('../lib/profile')

const router = express.Router()

router.get('/', async (req, res) => {
  try { res.json(await getProfile()) } catch (e) { res.status(500).json({ error: e.message }) }
})

router.put('/', async (req, res) => {
  const { answers } = req.body || {}
  if (!answers || typeof answers !== 'object' || Array.isArray(answers) || JSON.stringify(answers).length > 10000) return res.status(400).json({ error: 'answers must be a small object' })
  // Someone set up by Jack changes these through the setup, where the fixed limits are checked
  if (answers.setup || (await getProfile().catch(() => null))?.answers.setup) return res.status(409).json({ error: 'Change this in your setup.' })
  const now = new Date().toISOString()
  const { error } = await supabase.from('user_profile').upsert({ id: 1, answers, completed_at: now, updated_at: now }, { onConflict: 'user_id,id' })
  if (error) return res.status(500).json({ error: error.message })
  res.json({ answers, completed: true })
})

module.exports = router
