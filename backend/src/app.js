require('dotenv').config()
const express = require('express')

const checkinRoutes = require('./routes/checkin')
const habitsRoutes  = require('./routes/habits')
const fitnessRoutes = require('./routes/fitness')
const reviewRoutes  = require('./routes/review')
const dietRoutes    = require('./routes/diet')
const storyRoutes   = require('./routes/story')
const cronRoutes    = require('./routes/cron')
const avatarRoutes  = require('./routes/avatar')
const photoRoutes   = require('./routes/photos')
const bodyRoutes    = require('./routes/body')
const profileRoutes = require('./routes/profile')
const planRoutes    = require('./routes/plan')
const lockRoutes    = require('./routes/lock')
const { ready, requireOpen } = require('./lib/lock')

const app = express()
app.use(express.json({ limit: '10mb' }))

// Open to everyone: the passcode itself, the health check and the Vercel crons
app.use('/api/lock',     lockRoutes)
app.use('/api/cron',     cronRoutes)
app.get(['/health', '/api/health'], health) // also hit by monitoring; says nothing about his logs

// Everything below needs the passcode
app.use('/api', ready, requireOpen)
app.use('/api/profile',  profileRoutes)
app.use('/api/plan',     planRoutes)
app.use('/api/checkins', checkinRoutes)
app.use('/api/habits',   habitsRoutes)
app.use('/api/fitness',  fitnessRoutes)
app.use('/api/review',   reviewRoutes)
app.use('/api/diet',     dietRoutes)
app.use('/api/story',    storyRoutes)
app.use('/api/avatar',   avatarRoutes)
app.use('/api/photos',   photoRoutes)
app.use('/api/body',     bodyRoutes)

const { supabase, keyKind } = require('./lib/supabase')
const { istDateStr } = require('./lib/time')

// Health check: confirms the server is up and the database answers
async function health(req, res) {
  const { error } = await supabase.from('habits').select('id', { head: true, count: 'exact' })
  res.status(error ? 503 : 200).json({ ok: !error, db: error ? error.message : 'ok', key: keyKind, today: istDateStr() })
}

module.exports = app
