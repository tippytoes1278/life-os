require('dotenv').config()
const express = require('express')
const cors = require('cors')

const checkinRoutes = require('./routes/checkin')
const habitsRoutes  = require('./routes/habits')
const fitnessRoutes = require('./routes/fitness')
const reviewRoutes  = require('./routes/review')
const dietRoutes    = require('./routes/diet')
const storyRoutes   = require('./routes/story')
const cronRoutes    = require('./routes/cron')
const avatarRoutes  = require('./routes/avatar')
const photoRoutes   = require('./routes/photos')

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.use('/api/checkins', checkinRoutes)
app.use('/api/habits',   habitsRoutes)
app.use('/api/fitness',  fitnessRoutes)
app.use('/api/review',   reviewRoutes)
app.use('/api/diet',     dietRoutes)
app.use('/api/story',    storyRoutes)
app.use('/api/cron',     cronRoutes)
app.use('/api/avatar',   avatarRoutes)
app.use('/api/photos',   photoRoutes)

const { supabase, keyKind } = require('./lib/supabase')
const { istDateStr } = require('./lib/time')

// Health check: confirms the server is up and the database answers
async function health(req, res) {
  const { error } = await supabase.from('habits').select('id', { head: true, count: 'exact' })
  res.status(error ? 503 : 200).json({ ok: !error, db: error ? error.message : 'ok', key: keyKind, today: istDateStr() })
}
app.get('/health', health)
app.get('/api/health', health) // also hit daily by the Vercel cron to keep Supabase awake

module.exports = app
