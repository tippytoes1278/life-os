// Vercel cron targets. Hobby-plan crons fire somewhere within the scheduled hour.
// Each runs once per person, signed in as them, so nobody's story can draw on someone else's day.
const express = require('express')
const { admin, currentUser } = require('../lib/supabase')
const { onBehalfOf } = require('../lib/session')
const { istDateStr } = require('../lib/time')
const { ensureChapter, isUnlocked } = require('../controllers/storyController')
const { answersOrEmpty, wantsMessage } = require('../lib/profile')
const { avatarState } = require('../lib/story/score')
const { pushAll } = require('../lib/push')
const { sendWhatsApp } = require('../lib/whatsapp')

const router = express.Router()
const safe = async (fn) => { try { return await fn() } catch (e) { return { error: e.message } } }
const whatsApp = (text) => (currentUser().whatsapp ? safe(() => sendWhatsApp(text)) : null)

// Runs job for everyone. The reply only counts people: this address is open to anyone.
const forEveryone = (job) => async (req, res) => {
  const { data, error } = await admin.from('members').select('user_id,email,is_owner,whatsapp')
  if (error) return res.status(503).json({ error: 'database' })
  const results = await Promise.all(data.map(({ user_id: id, ...m }) => safe(() => onBehalfOf({ id, ...m }, job))))
  console.log('[cron]', req.path, JSON.stringify(results))
  res.json({ people: results.length, failed: results.filter((r) => r?.error).length })
}

// ~5:00 IST: write today's chapter, notify. Also keeps Supabase awake.
router.get('/morning', forEveryone(async () => {
  const chapter = await safe(() => ensureChapter(istDateStr()))
  const [answers, state] = await Promise.all([answersOrEmpty(), safe(avatarState)])
  if (!wantsMessage(answers, 'On waking', state?.gapDays ?? 0)) return { chapter: chapter?.episode ?? chapter, skipped: 'asked for no morning message' }
  const push    = await safe(pushAll)
  const lock    = await safe(() => isUnlocked(istDateStr()))
  const text    = chapter?.title
    ? `📖 *Episode ${chapter.episode}: ${chapter.title}*\n\n${lock.shutdownOnTime ? chapter.body : chapter.body.split('\n')[0] + '…\n\n🔒 Do your morning check-in to unlock the rest.'}\n\n🎯 ${chapter.mission || ''}`
    : null
  return { chapter: chapter?.episode ?? chapter, push, whatsapp: text && await whatsApp(text) }
}))

// ~21:00 IST: shutdown nudge, only if the evening check-in isn't done yet
router.get('/evening', forEveryone(async () => {
  const state = await safe(avatarState)
  if (state?.today?.evening) return { skipped: 'already checked in' }
  if (!wantsMessage(await answersOrEmpty(), 'Before phone-down', state?.gapDays ?? 0)) return { skipped: 'asked for no evening message' }
  const push = await safe(pushAll)
  return { push, whatsapp: await whatsApp("🌙 Shutdown at 9:45. Evening check-in in the app, then phone on the charger. Tomorrow's chapter unlocks if you make it.") }
}))

module.exports = router
