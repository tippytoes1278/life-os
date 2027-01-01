// Vercel cron targets. Hobby-plan crons fire somewhere within the scheduled hour.
const express = require('express')
const { supabase } = require('../lib/supabase')
const { istDateStr } = require('../lib/time')
const { ensureChapter, isUnlocked } = require('../controllers/storyController')
const { answersOrEmpty, wantsMessage } = require('../lib/profile')
const { avatarState } = require('../lib/story/score')
const { pushAll } = require('../lib/push')
const { sendWhatsApp } = require('../lib/whatsapp')

const router = express.Router()
const safe = async (fn) => { try { return await fn() } catch (e) { return { error: e.message } } }

// ~5:00 IST: write today's chapter, notify. Also keeps Supabase awake.
router.get('/morning', async (req, res) => {
  const chapter = await safe(() => ensureChapter(istDateStr()))
  const [answers, state] = await Promise.all([answersOrEmpty(), safe(avatarState)])
  if (!wantsMessage(answers, 'On waking', state?.gapDays ?? 0)) return res.json({ chapter: chapter?.episode ?? chapter, skipped: 'he asked for no morning message' })
  const push    = await safe(pushAll)
  const lock    = await safe(() => isUnlocked(istDateStr()))
  const text    = chapter?.title
    ? `📖 *Episode ${chapter.episode}: ${chapter.title}*\n\n${lock.shutdownOnTime ? chapter.body : chapter.body.split('\n')[0] + '…\n\n🔒 Do your morning check-in to unlock the rest.'}\n\n🎯 ${chapter.mission || ''}`
    : null
  const whatsapp = text ? await safe(() => sendWhatsApp(text)) : null
  res.json({ chapter: chapter?.episode ?? chapter, push, whatsapp })
})

// ~21:00 IST: shutdown nudge, only if the evening check-in isn't done yet
router.get('/evening', async (req, res) => {
  const state = await safe(avatarState)
  if (state?.today?.evening) return res.json({ skipped: 'already checked in' })
  if (!wantsMessage(await answersOrEmpty(), 'Before phone-down', state?.gapDays ?? 0)) return res.json({ skipped: 'he asked for no evening message' })
  const push     = await safe(pushAll)
  const whatsapp = await safe(() => sendWhatsApp("🌙 Shutdown at 9:45. Evening check-in in the app, then phone on the charger. Tomorrow's chapter unlocks if you make it."))
  res.json({ push, whatsapp })
})

module.exports = router
