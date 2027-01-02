const { untold } = require('../routes/support')
const { supabase } = require('../lib/supabase')
const { istDateStr, istDayRange } = require('../lib/time')
const { scoreDay, loadDays, avatarState, SHUTDOWN } = require('../lib/story/score')
const { answersOrEmpty, promptLines } = require('../lib/profile')
const { writeChapter } = require('../lib/story/narrator')
const { planFor } = require('../lib/rotation')
const { getPlan } = require('../lib/plan')
const { computePhysique, kcalTarget } = require('../lib/story/physique')

const dayBefore = (date) => istDateStr(new Date(new Date(`${date}T12:00:00+05:30`).getTime() - 864e5))

// Create the chapter for `date` once; later calls return the stored one
async function ensureChapter(date = istDateStr()) {
  const { data: existing } = await supabase.from('story_chapters').select('*').eq('chapter_date', date).maybeSingle()
  if (existing) return existing

  const prev = dayBefore(date)
  const [days, avatar, recentRes, countRes, about, plan, { story }] = await Promise.all([
    loadDays(istDayRange(prev).start),
    avatarState(),
    supabase.from('story_chapters').select('episode,title,body').order('chapter_date', { ascending: false }).limit(3),
    supabase.from('story_chapters').select('chapter_date', { count: 'exact', head: true }),
    answersOrEmpty().then(promptLines),
    planFor(date),
    getPlan(),
  ])
  const yesterday = days[prev] ? scoreDay(days[prev]) : null
  const episode   = (countRes.count || 0) + 1
  const chapter   = await writeChapter({ episode, yesterday, gapDays: avatar.gapDays, avatar, recent: (recentRes.data || []).reverse(), todayDate: date, plan, about, story })

  const row = { chapter_date: date, episode, title: chapter.title, body: chapter.body, mission: chapter.mission, scores: yesterday || {} }
  const { data, error } = await supabase.from('story_chapters').upsert(row, { onConflict: 'user_id,chapter_date', ignoreDuplicates: true }).select().maybeSingle()
  if (error) throw new Error(error.message)
  return data || row
}

// Unlocked if last night's shutdown was on time, or he has checked in this morning (always a way back in)
async function isUnlocked(date) {
  const days = await loadDays(istDayRange(dayBefore(date)).start)
  const last = days[dayBefore(date)] ? scoreDay(days[dayBefore(date)]) : null
  const now  = days[date] ? scoreDay(days[date]) : null
  return { unlocked: !!(last?.shutdownOnTime || now?.morning), shutdownOnTime: !!last?.shutdownOnTime, morningDone: !!now?.morning }
}

async function today(req, res) {
  try {
    const date = istDateStr()
    const [chapter, lock, avatar] = await Promise.all([ensureChapter(date), isUnlocked(date), avatarState()])
    const body = lock.unlocked ? chapter.body : chapter.body.split('\n')[0].slice(0, 160) + '…'
    res.json({ chapter: { ...chapter, body }, ...lock, avatar, shutdown: SHUTDOWN })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function list(req, res) {
  const { data, error } = await supabase.from('story_chapters').select('chapter_date,episode,title,body,mission').order('chapter_date', { ascending: false }).limit(30)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

// What the service worker shows when a push arrives (morning = chapter, evening = shutdown)
async function notification(req, res) {
  try {
    const message = await untold().catch(() => null) // someone wrote to the owner from Help
    if (message) return res.json(message)
    const hour = Number(new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(11, 13))
    if (hour < 12) {
      const c = await ensureChapter()
      return res.json({ title: `Episode ${c.episode}: ${c.title}`, body: c.mission || 'A new chapter is waiting.', url: '/' })
    }
    res.json({ title: `Shutdown at ${SHUTDOWN} 🌙`, body: "Evening check-in + phone down = tomorrow's chapter unlocked.", url: '/?tab=checkin' })
  } catch (err) {
    res.json({ title: 'Life OS', body: 'Your story continues.', url: '/' })
  }
}

async function subscribe(req, res) {
  const { endpoint, keys } = req.body || {}
  if (!endpoint) return res.status(400).json({ error: 'endpoint required' })
  const { error } = await supabase.from('push_subscriptions').upsert({ endpoint, keys }, { onConflict: 'endpoint' })
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json({ ok: true })
}

// Fast, AI-free state for the Today screen: Jack's body, today's events, levels
async function jack(req, res) {
  try {
    const { data: profile, error } = await supabase.from('avatar_profile').select('*').eq('id', 1).maybeSingle()
    if (error) throw new Error(error.message)
    const date = istDateStr()
    const [days, avatar, plan] = await Promise.all([loadDays(istDayRange(profile?.baseline_date || dayBefore(date)).start), avatarState(), getPlan()])
    const physique = profile ? computePhysique(profile, days, plan, date) : null
    const t = days[date] ? scoreDay(days[date]) : scoreDay({})
    res.json({ date, today: { ...t, kcalTarget: kcalTarget(t, date, plan) }, physique, tracks: avatar.tracks, shutdown: SHUTDOWN })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { jack, today, list, notification, subscribe, ensureChapter, isUnlocked }
