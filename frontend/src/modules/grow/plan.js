// His plan as weekly habits, read from his own answers, meals and sessions. Nothing here changes his targets.
import { PLANS } from '../../data/workoutTemplates'
import { targetsFor } from '../../data/nutritionTargets'
import { buildsThenCuts } from '../get-to-know/questions'
import { at, addDays, daysBetween, maintenance } from './model'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const round = (n, by) => Math.round(n / by) * by
export const AHEAD = 190 // how many days the app looks forward

// The day the cut starts: the month he chose, this year or next. Today for a plain fat-loss goal, null for no cut.
export function cutDate(answers, start, today) {
  if (answers?.goal?.includes('Lose fat')) return today
  if (!answers || !buildsThenCuts(answers)) return null
  const m = MONTHS.indexOf(answers.cutFrom?.[0])
  if (m < 0) return addDays(today, 90)
  const key = (y) => `${y}-${String(m + 1).padStart(2, '0')}-01`, year = at(start).getFullYear()
  return key(daysBetween(start, key(year)) > 0 ? year : year + 1)
}

// { gym, cardio, sleep, junk } a week, { k1, k2, protein } a day. k1 is his food now, k2 what a steady cut might look like.
export function planHabits(body, today) {
  const kinds = PLANS.filter((p) => p.kind !== 'rest'), days = [...kinds, { id: 'rest', kind: 'rest' }].map((p) => targetsFor(p, today))
  const mean = (k) => days.reduce((n, d) => n + d[k], 0) / days.length
  // No plan yet: a plain week that just about builds. It is only what the planner starts from, never a target.
  const h = { gym: PLANS.filter((p) => p.kind === 'lift').length || 3, cardio: PLANS.filter((p) => p.kind === 'cardio').length, sleep: 6, junk: 0, protein: round(mean('protein') || 1.7 * body.w, 5) }
  return { ...h, k1: round(mean('calories') || maintenance(body.w, h) + 120, 50), k2: round(maintenance(body.w + 1, h) - 450, 50) }
}

// Ready-made goals for the planner
export function goals(plan, body, cut) {
  const hold = round(maintenance(body.w, { ...plan, gym: 2, cardio: 1 }), 50), even = maintenance(body.w, plan)
  return [
    { id: 'mine', name: cut ? 'My plan' : 'As planned', sub: cut ? 'then the cut' : 'as it is', plan, day: cut ? 160 : 180 },
    { id: 'lean', name: 'Lean sooner', sub: 'cut now', plan: { ...plan, cardio: 3, k1: round(even - 350, 50), k2: round(even - 100, 50) }, day: 90 },
    { id: 'size', name: 'Only build', sub: 'no cut', plan: { ...plan, gym: 5, k1: Math.max(plan.k1, round(even + 150, 50)), k2: Math.max(plan.k1, round(even + 150, 50)) }, day: 180 },
    { id: 'hold', name: 'Hold here', sub: 'less work', plan: { ...plan, gym: 2, cardio: 1, k1: hold, k2: hold }, day: 160 },
  ]
}

// A hard week: no training, short nights, more eating out
const HARD = { gym: 0, cardio: 0, sleep: 2, junk: 4 }
export const habitsOn = (p, cut, hard) => (date) => {
  const kcal = cut && date >= cut ? p.k2 : p.k1, h = { gym: p.gym, cardio: p.cardio, sleep: p.sleep, junk: p.junk, protein: p.protein, kcal }
  return hard && date >= hard && date < addDays(hard, 7) ? { ...h, ...HARD } : h
}

// The last four weeks as habits, for "if it goes on like this". Food he didn't log is read from the scale instead.
export function lately({ days, today }, path, plan) {
  const n = Math.min(28, path.length - 1)
  if (n < 14) return null
  const week = Array.from({ length: n }, (_, i) => days[addDays(today, -i - 1)] || {}), per = (k) => (week.filter((d) => d[k]).length / n) * 7
  const gym = per('lift'), cardio = per('cardio'), meals = week.filter((d) => d.meals >= 3), nights = week.filter((d) => d.evening)
  const now = path[path.length - 1], then = path[path.length - 1 - n], base = maintenance(now.w, { gym, cardio })
  const kcal = Math.round(base + Math.max(-450, Math.min(450, ((now.w - then.w) * 7700) / n)))
  const protein = meals.length > 3 ? meals.reduce((s, d) => s + d.protein, 0) / meals.length : plan.protein * 0.8
  return { gym, cardio, junk: 0, sleep: nights.length > 3 ? (nights.filter((d) => d.onTime).length / nights.length) * 7 : 3.5, protein, k1: kcal, k2: kcal }
}
