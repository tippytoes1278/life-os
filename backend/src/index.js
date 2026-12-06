require('dotenv').config()
const express = require('express')
const cors = require('cors')

const checkinRoutes = require('./routes/checkin')
const habitsRoutes  = require('./routes/habits')
const fitnessRoutes = require('./routes/fitness')
const reviewRoutes  = require('./routes/review')
const dietRoutes    = require('./routes/diet')

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.use('/api/checkins', checkinRoutes)
app.use('/api/habits',   habitsRoutes)
app.use('/api/fitness',  fitnessRoutes)
app.use('/api/review',   reviewRoutes)
app.use('/api/diet',     dietRoutes)

const { supabase } = require('./lib/supabase')
const { istDateStr } = require('./lib/time')

// Health check: confirms the server is up and the database answers
app.get('/health', async (req, res) => {
  const { error } = await supabase.from('habits').select('id', { head: true, count: 'exact' })
  res.status(error ? 503 : 200).json({ ok: !error, db: error ? error.message : 'ok', today: istDateStr() })
})

// Keep-alive: Supabase free tier pauses a project after 7 days without activity.
// A tiny read every 12 hours keeps it awake as long as this server is running.
setInterval(() => {
  supabase.from('habits').select('id', { head: true }).then(({ error }) => {
    if (error) console.error('[keep-alive] Supabase ping failed:', error.message)
  })
}, 12 * 60 * 60 * 1000)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`))
