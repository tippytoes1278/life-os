// Jack's review of a photo set. Sums and photos come first (measure.js, look.js); only then does he put them into words,
// and he may not claim more than they show. He suggests: nothing here touches anyone's plan.
const { supabase } = require('../supabase')
const { generateJson } = require('../ai')
const { answersOrEmpty, promptLines } = require('../profile')
const { scoreDay, loadDays } = require('../story/score')
const { getPlan } = require('../plan')
const { istDateStr, istDayRange } = require('../time')
const { gap, weight, tape, lifts, together, habits } = require('./measure')
const { look, photoLine } = require('./look')
const { bringJacks } = require('./jackPhotos')

const TYPES = ['front', 'side', 'back'], MONTH = 28, APART = 6, RUNS = 3
const VERSION = 2 // raise it when earlier reviews can't be relied on: they are hidden and can be asked for again
const store = () => supabase.storage.from('progress')
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data }
const fail = (status, message) => Object.assign(new Error(message), { status })

// Photos by day, newest first, each day with its latest photo of every pose: [{ date, photos: { front: row } }]
async function photoSets() {
  await bringJacks()
  const rows = must(await supabase.from('progress_photos').select('*').order('logged_at')), sets = {}
  for (const r of rows) if (TYPES.includes(r.photo_type) && !/^https?:/.test(r.photo_url)) (sets[istDateStr(new Date(r.logged_at))] ||= {})[r.photo_type] = r
  return Object.entries(sets).map(([date, photos]) => ({ date, photos })).sort((a, b) => (a.date < b.date ? 1 : -1))
}

// The set nearest to four weeks back: a week is too short for a body to change more than a camera does
function against(sets) {
  const [now, ...rest] = sets, ok = rest.filter((s) => gap(s.date, now.date) >= APART && TYPES.some((t) => s.photos[t] && now.photos[t]))
  return ok.sort((a, b) => Math.abs(gap(a.date, now.date) - MONTH) - Math.abs(gap(b.date, now.date) - MONTH))[0] || null
}

async function load(set, types) {
  return Promise.all(types.map(async (type) => {
    const blob = must(await store().download(set.photos[type].photo_url))
    return { type, mime: /^image\/(png|webp|gif)/.test(blob.type) ? blob.type : 'image/jpeg', data: Buffer.from(await blob.arrayBuffer()).toString('base64') }
  }))
}

async function logs(date, before) {
  const since = istDayRange(istDateStr(new Date(Date.parse(before || date) - 90 * 864e5))).start
  const [raw, checks, sets, plan] = await Promise.all([
    loadDays(since), supabase.from('body_checks').select('*').order('check_date').then(must),
    supabase.from('workout_sets').select('exercise_name,weight_kg,reps,kind,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(1000).then(must), getPlan(),
  ])
  const days = Object.fromEntries(Object.entries(raw).map(([d, r]) => { const s = scoreDay(r); return [d, { lift: r.workouts.some((w) => !['Rest', 'Cardio'].includes(w.type)), meals: s.meals, protein: s.protein, weight: s.weight, evening: s.evening, onTime: s.shutdownOnTime }] }))
  return { days, checks, plan, points: Object.entries(days).filter(([, d]) => d.weight).map(([d, v]) => ({ date: d, kg: v.weight })).sort((a, b) => (a.date < b.date ? -1 : 1)),
    sets: sets.filter((s) => s.kind !== 'drop').map((s) => ({ date: istDateStr(new Date(s.created_at)), name: s.exercise_name, kg: Number(s.weight_kg), reps: Number(s.reps) })) }
}

const RULES = `You are Jack, the coach inside a personal app. You have just looked at someone's progress photos and logs. Talk to them as "you".
Voice: direct and warm, in their coaching tone below. Never insult, shame or compare them with anyone. Plain words, no markdown, no emoji.
THE FACTS below were measured for you. Use only them:
- verdict "clear" is a real change. "maybe" is a hint: say it isn't certain. "small" or "same" is NOT a change: never call it progress or a setback.
- The app adds the sentence about photo changes itself: never describe what looks bigger, smaller, leaner or softer.
- weight "odd" means the weigh-ins of that week contradict each other, so there is no comparison. "few" means too few mornings to be sure.
- "planStarts" is the day their training plan begins. Training before it is not behind.
- Body fat from photos is only ever the range given. Never one number, and never say it went up or down.
- lifts "first" means none of the lifts done lately were also logged around the earlier photos, so they can't be compared. It is NOT their first lift log.
- lifts "lighter" means the plan asks for lighter weeks now: never call the weights a drop.
- Too little logged to judge something? Say what is missing.
- "behind" on a first set is where to start, not a fault.
SUGGESTIONS: up to three, each one small and concrete, about training, photos, measuring, protein or sleep. You only suggest: never say the plan has changed or will change. No calorie numbers, no skipped meals, no pills or supplements, nothing that goes against their injury. If the facts don't call for a change, suggest carrying on.
Reply with one JSON object and nothing else:
{"headline": "one sentence, 14 words at most", "changed": ["one sentence about weight, tape or lifts, 25 words at most"], "behind": ["one sentence, 25 words at most"], "next": [{"do": "16 words at most", "why": "14 words at most"}]}
"changed" holds up to two sentences, "behind" up to three and "next" up to three. They are always lists, also with one entry.`

const clip = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
const CALORIES = /\d\s*(k?cal\b|calorie)/i
function tidy(w) {
  const lines = (l) => (Array.isArray(l) ? l : l ? [l] : []).map((x) => clip(x, 400)).filter((x) => x && !CALORIES.test(x)).slice(0, 3)
  const out = { headline: clip(w.headline, 140), changed: lines(w.changed), behind: lines(w.behind), next: (Array.isArray(w.next) ? w.next : []).map((n) => ({ do: clip(n?.do, 160), why: clip(n?.why, 140) })).filter((n) => n.do && !CALORIES.test(n.do + n.why)).slice(0, 3) }
  if (!out.headline) throw new Error('The review came back empty')
  return out
}

async function words(facts, plan, answers) {
  const sessions = plan.sessions.filter((s) => s.kind === 'lift').map((s) => `${clip(s.label, 40)}: ${(s.exercises || []).map((e) => clip(e.name || e, 50)).join(', ')}`).join('\n')
  const system = [RULES, `ABOUT THEM:\n${promptLines(answers) || 'Nothing told yet.'}`, sessions && `THEIR TRAINING PLAN:\n${sessions}`].filter(Boolean).join('\n\n')
  return tidy(await generateJson({ max_tokens: 6000, system, messages: [{ role: 'user', content: `THE FACTS:\n${JSON.stringify({ ...facts, photos: { bodyFat: facts.photos.bodyFat, behind: facts.photos.behind, strong: facts.photos.strong } })}` }] }))
}

async function review() {
  const answers = await answersOrEmpty()
  if (Number(answers.age) < 18) throw fail(403, 'Jack doesn’t review photos of anyone under 18.')
  const have = await latest() // a second tap, or a phone that lost the first answer: nothing new, so no new review is paid for
  if (have.review && !have.waiting) return have.review
  const sets = await photoSets(), now = sets[0]
  if (!now) throw fail(400, 'Take your photos first.')
  const last = must(await supabase.from('body_reviews').select('runs').eq('set_date', now.date).maybeSingle())
  if (last?.runs >= RUNS) throw fail(429, 'That set has been reviewed three times. Jack looks again after your next photos.')

  const old = against(sets), shared = old && TYPES.filter((t) => old.photos[t] && now.photos[t])
  const l = await logs(now.date, old?.date)
  const [fresh, earlier] = await Promise.all([load(now, shared || TYPES.filter((t) => now.photos[t])), old ? load(old, shared) : []])
  const seen = await look(fresh, earlier)
  const w = weight(l.points, now.date, old?.date), t = tape(l.checks, now.date, old?.date)
  const measured = [...l.checks].reverse().find((c) => c.body_fat && c.check_date <= now.date)
  const facts = {
    v: VERSION, planStarts: l.plan.ramp?.start > now.date ? l.plan.ramp.start : null, date: now.date, against: old?.date || null, apart: old ? gap(old.date, now.date) : null, poses: fresh.map((p) => p.type),
    photos: seen, measuredFat: measured ? { value: Number(measured.body_fat), date: measured.check_date } : null,
    weight: w, tape: t, together: old ? together(w, t.waist_cm) : null, lifts: lifts(l.sets, now.date, old?.date, l.plan.ramp), habits: habits(l.days, now.date, old?.date),
  }
  const said = await words(facts, l.plan, answers)
  if (old) said.changed = [...said.changed.slice(0, 2), photoLine(seen)]
  const row = { set_date: now.date, facts, words: said, answers: {}, runs: (last?.runs || 0) + 1, made_at: new Date().toISOString() }
  return must(await supabase.from('body_reviews').upsert(row, { onConflict: 'user_id,set_date' }).select().single())
}

// The newest review, and whether something has come in since that it hasn't seen
async function latest() {
  const [sets, done, checks] = await Promise.all([
    photoSets(), supabase.from('body_reviews').select('*').order('set_date', { ascending: false }).limit(1).then(must), supabase.from('body_checks').select('check_date,waist_cm').order('check_date').then(must),
  ])
  const row = done[0] || null, set = sets[0]
  const same = row && set && row.set_date === set.date, waist = same ? tape(checks, set.date).waist_cm?.now : null
  const wrong = !!row && row.facts.v !== VERSION
  const waiting = !!set && (!same || wrong || Object.values(set.photos).some((p) => p.logged_at > row.made_at) || (waist || null) !== (row.facts.tape.waist_cm?.now || null))
  return { review: wrong ? null : row, wrong, set: set ? { date: set.date, poses: Object.keys(set.photos) } : null, waiting: waiting && !(same && row.runs >= RUNS) }
}

module.exports = { review, latest, against, tidy }
