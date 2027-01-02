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
const reviewBodyRoutes = require('./routes/bodyReview')
const profileRoutes = require('./routes/profile')
const planRoutes    = require('./routes/plan')
const accountRoutes = require('./routes/account')
const setupRoutes   = require('./routes/setup')
const support       = require('./routes/support')
const { signedIn } = require('./lib/session')

const app = express()
app.use(express.json({ limit: '10mb' }))

// Open to everyone: signing in, the health check and the Vercel crons
app.use('/api/account',  accountRoutes)
app.use('/api/cron',     cronRoutes)
app.get(['/health', '/api/health'], health) // also hit by monitoring; says nothing about anyone's logs

// Everything below runs as the signed-in person and only reaches their own rows and files
app.use('/api', signedIn)
app.use('/api/profile',  profileRoutes)
app.use('/api/plan',     planRoutes)
app.use('/api/setup',    setupRoutes)
app.use('/api/support',  support.router)
app.use('/api/checkins', checkinRoutes)
app.use('/api/habits',   habitsRoutes)
app.use('/api/fitness',  fitnessRoutes)
app.use('/api/review',   reviewRoutes)
app.use('/api/diet',     dietRoutes)
app.use('/api/story',    storyRoutes)
app.use('/api/avatar',   avatarRoutes)
app.use('/api/photos',   photoRoutes)
app.use('/api/body/review', reviewBodyRoutes)
app.use('/api/body',     bodyRoutes)

const { admin, keyKind } = require('./lib/supabase')
const { istDateStr } = require('./lib/time')

// Health check: confirms the server is up and the database answers
async function health(req, res) {
  const { error } = await admin.from('habits').select('id', { head: true, count: 'exact' })
  res.status(error ? 503 : 200).json({ ok: !error, db: error ? error.message : 'ok', key: keyKind, today: istDateStr() })
}

module.exports = app
