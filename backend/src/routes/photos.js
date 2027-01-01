const express = require('express')
const { supabase } = require('../lib/supabase')

const router = express.Router()

// Progress photo records (the image files themselves are on Cloudinary)
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('progress_photos').select('*').order('logged_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

router.post('/', async (req, res) => {
  const { photo_url, photo_type, weight_kg } = req.body || {}
  if (!photo_url || !photo_type) return res.status(400).json({ error: 'photo_url and photo_type are required' })
  const { data, error } = await supabase.from('progress_photos').insert({ photo_url, photo_type, weight_kg: weight_kg || null }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

module.exports = router
