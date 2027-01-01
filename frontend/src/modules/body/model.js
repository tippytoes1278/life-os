// The last seven days, read from the real logs. Plain sums, so the same logs always give the same picture.
import { GUIDE } from '../../data/exerciseGuide'
import { localDateStr } from '../../lib/date'

export const MUSCLES = [
  { id: 'chest', label: 'Chest' }, { id: 'back', label: 'Back' }, { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' }, { id: 'legs', label: 'Legs' }, { id: 'abs', label: 'Abs' },
]
// Checked in order, first against the guide's muscle, then against the exercise's own name
const WORDS = [
  ['shoulders', /shoulder|lateral|face pull|delt|shrug|upright/i], ['legs', /quad|hamstring|glute|calf|calves|\bleg|squat|lunge|deadlift|hip thrust/i],
  ['abs', /\babs?\b|crunch|plank|sit-?up|core|leg raise/i], ['arms', /bicep|tricep|curl|pushdown|skull|kickback/i],
  ['chest', /chest|bench|fly|flye|pec|push-?up|dip|\bpress/i], ['back', /back|\blats?\b|row|pull/i],
]
const BY_TYPE = { Push: 'chest', Pull: 'back', Legs: 'legs' }
const find = (text) => text && WORDS.find(([, re]) => re.test(text))?.[0]
export const muscleOf = (name, type) => find(GUIDE[name]?.muscle) || find(name) || BY_TYPE[type] || null

// Seven days ending today
export function lastDays(n = 7, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now); d.setDate(now.getDate() - (n - 1 - i))
    return { key: localDateStr(d), letter: 'SMTWTFS'[d.getDay()], date: d }
  })
}
const dayOf = (iso) => localDateStr(new Date(iso))

// { chest: [sets on each day], ... }
export function setsByMuscle(logs, days = lastDays()) {
  const at = Object.fromEntries(days.map((d, i) => [d.key, i])), out = Object.fromEntries(MUSCLES.map((m) => [m.id, days.map(() => 0)]))
  for (const log of logs || []) {
    const i = at[dayOf(log.logged_at)]
    if (i == null) continue
    for (const e of log.workout_exercises || []) { const m = muscleOf(e.name, log.type); if (m) out[m][i] += Number(e.sets) || 0 }
  }
  return out
}

// This muscle's exercises with weights on record, latest first
export function liftsFor(muscle, history) {
  return Object.entries(history || {}).filter(([name, h]) => muscleOf(name) === muscle && h.sessions?.some((s) => s.best_weight))
    .map(([name, h]) => ({ name, best: Number(h.pbWeight?.weight_kg) || 0, date: h.sessions[0].date, trend: h.sessions.map((s) => Number(s.best_weight) || null).filter(Boolean).reverse() }))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

const hour = (iso) => { const d = new Date(iso); return d.getHours() + d.getMinutes() / 60 }
const LIGHTS_OUT = 21.75 // 9:45pm
export const clock = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

// Mood, energy, moves and shutdown for each day. Null means nothing was logged.
export function dayNotes(checkins, days = lastDays()) {
  const on = (key, kind) => (checkins || []).find((c) => c.log_type === kind && dayOf(c.logged_at) === key)
  return days.map((d) => {
    const m = on(d.key, 'morning'), e = on(d.key, 'evening'), set = m?.todos?.filter(Boolean) || []
    return { ...d, mood: m?.mood ?? null, energy: m?.energy ?? null, set, did: e?.todos?.filter(Boolean) || [], closed: !!e, lightsAt: e?.logged_at || null, onTime: e ? hour(e.logged_at) <= LIGHTS_OUT && hour(e.logged_at) > 12 : null }
  })
}

export function proteinByDay(recent, today, days = lastDays()) {
  const sum = {}
  for (const m of recent || []) { const k = dayOf(m.logged_at); sum[k] = (sum[k] || 0) + Number(m.protein_g || 0) }
  return days.map((d, i) => (i === days.length - 1 ? today : Math.round(sum[d.key] || 0)))
}
