// Jack's body maths. Plain sums, so the same logs always give the same Jack. Every rate here is a cautious estimate:
// the scale decides his weight, training decides how much of it is muscle, and the rest is fat.
import { localDateStr } from '../../lib/date'

export const at = (key) => new Date(`${key}T12:00`)
export const addDays = (key, n) => { const d = at(key); d.setDate(d.getDate() + n); return localDateStr(d) }
export const daysBetween = (a, b) => Math.round((at(b) - at(a)) / 864e5)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const between = (table, x) => {
  for (let i = 1; i < table.length; i++) if (x <= table[i][0]) { const [a, b] = [table[i - 1], table[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, (x - a[0]) / (b[0] - a[0])) }
  return table[table.length - 1][1]
}
const full = (b) => { const w = b.lean + b.fat; return { ...b, w, bf: (b.fat / w) * 100 } }

// Grams of lean mass a full week builds: 4 sessions, fed and slept on
const LEVEL = { Beginner: 1.8, Intermediate: 1, Advanced: 0.5 }
export const potential = (lean, level) => 1.115 * lean * (LEVEL[level] || 1)
export const SESSIONS = 4
const GOOD_PROTEIN = 1.8 // grams per kg of body weight
const IDLE = 22 // grams of lean mass a week that slip away with no training at all

// His weight on each day: the weigh-ins around it, nearer ones counting for more. Single odd readings are dropped.
export function smoothWeight(points, date, span = 4) {
  const all = points.map((p) => ({ d: daysBetween(p.date, date), kg: p.kg }))
  if (!all.length) return null
  const mid = [...all].sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, 7).map((p) => p.kg).sort((a, b) => a - b), m = mid[mid.length >> 1]
  const ok = all.filter((p) => Math.abs(p.kg - m) < m * 0.05), near = Math.min(...ok.map((p) => Math.abs(p.d)))
  let sum = 0, n = 0
  for (const p of ok) { const k = Math.exp(-((Math.abs(p.d) - near) ** 2) / (2 * span * span)); sum += p.kg * k; n += k }
  return n ? sum / n : m
}

// What one day's training was worth, 0 to 1. Days he didn't log count as half, so a gap never looks like a failure.
export function dayShare(day = {}, w, past) {
  if (!day.lift) return { bank: 0, food: 0, sleep: 0 }
  const fed = day.meals ? Math.min(1, day.protein / (GOOD_PROTEIN * w)) : 0
  const food = past ? Math.max(0.5, fed) : fed, sleep = day.onTime ? 1 : past ? 0.5 : 0
  return { bank: 0.1 + 0.65 * food + 0.25 * sleep, food, sleep }
}

// One body per day from where he started to today. null until there is a weight to start from.
export function history({ start, days, checks, today }, level) {
  const kg = Object.entries(days).filter(([, d]) => d.weight).map(([date, d]) => ({ date, kg: d.weight }))
  if (!kg.length && !start.weight) return null
  if (!kg.length) kg.push({ date: start.date, kg: start.weight })
  const n = Math.max(0, daysBetween(start.date, today)), w0 = smoothWeight(kg, start.date), bf0 = start.bodyFat || 18
  const pot = potential(w0 * (1 - bf0 / 100), level), lifts = [], gain = [0]
  for (let i = 0; i <= n; i++) {
    const key = addDays(start.date, i), d = days[key], w = smoothWeight(kg, key)
    let g = 0
    if (d?.lift) {
      const week = lifts.filter((x) => i - x < 7).length // the fifth session in a week adds little
      g = (pot / SESSIONS) * dayShare(d, w, key < today).bank * (week < SESSIONS ? 1 : 0.2); lifts.push(i)
    } else if (i - (lifts[lifts.length - 1] ?? 0) > 7) g = -IDLE / 7
    gain[i + 1] = gain[i] + g / 1000
  }
  const weights = gain.slice(1).map((_, i) => smoothWeight(kg, addDays(start.date, i)))
  // A measured body fat moves his whole line to fit; otherwise it starts from his own estimate
  const seen = [...checks].reverse().find((c) => c.body_fat && c.check_date >= start.date && c.check_date <= today)
  const j = seen ? daysBetween(start.date, seen.check_date) : 0
  const lean0 = weights[j] * (1 - (seen ? seen.body_fat : bf0) / 100) - gain[j + 1]
  return weights.map((w, i) => { const lean = Math.min(w * 0.95, lean0 + gain[i + 1]); return full({ lean, fat: w - lean }) })
}

const GYM = [[0, 0], [1, 0.35], [2, 0.68], [3, 0.9], [4, 1], [5, 1.05]]
const PROTEIN = [[0.8, 0.45], [1.2, 0.75], [1.6, 0.97], [2.2, 1.03]]
const SLEEP = [[0, 0.75], [7, 1]]

// Calories that hold his weight with these habits
export const maintenance = (w, h) => 890 + 22 * w + 36 * (h.gym - 4) + 36 * (h.cardio - 2)

// One day ahead. h = { gym, cardio, sleep, junk } a week, { kcal, protein } a day. `rate` is his own pace, learned from his checks.
export function step(b, h, rate, pot) {
  const w = b.lean + b.fat, extra = h.kcal + (h.junk * 450) / 7 - maintenance(w, h)
  const q = between(GYM, h.gym) * between(PROTEIN, h.protein / w) * between(SLEEP, h.sleep)
  const fuel = extra >= 0 ? 0.6 + 0.4 * Math.min(1, extra / 120) : 0.6 + extra / 420
  let lean = fuel >= 0 ? pot * q * fuel : pot * fuel * (2 - Math.min(1, q))
  lean = ((lean - Math.max(0, 1 - h.gym) * IDLE) / 7000) * rate
  const fat = (extra * rate - lean * 1800) / 9400
  return full({ lean: b.lean + lean, fat: Math.max(b.fat + fat, w * 0.07) })
}

// habits(date) gives that day's habits. One body per day, starting with `from` itself.
export function forecast(from, date, habits, n, { rate = 1, level } = {}) {
  const out = [from], pot = potential(from.lean, level)
  for (let i = 0; i < n; i++) out.push(step(out[i], habits(addDays(date, i)), rate, pot))
  return out
}

// How the tape moves when the body goes from a to b, in cm
export const tapeChange = (a, b) => {
  const l = b.lean - a.lean, f = b.fat - a.fat
  return { arm: 0.6 * l + 0.2 * f, chest: 1.1 * l + 0.5 * f, waist: 0.15 * l + f, thigh: 0.7 * l + 0.5 * f }
}

// What he looks like next to `from`, the body in his picture. k enlarges the change in size (1 = true size); skin is never enlarged.
export function lookOf(b, from, k = 1, pump = {}) {
  const l = (b.lean - from.lean) * k, f = (b.fat - from.fat) * k, c = (x, m) => clamp(x, -m, m), P = (n) => (pump[n] || 0) * k
  const dry = clamp((15.5 - b.bf) / 6, 0, 1)
  return {
    sh: c(0.013 * l + 0.003 * f, 0.2) + 0.016 * P('shoulders'), ch: c(0.012 * l + 0.005 * f, 0.2) + 0.017 * P('chest'), la: c(0.014 * l + 0.004 * f, 0.2) + 0.016 * P('back'),
    ar: c(0.018 * l + 0.006 * f, 0.3) + 0.042 * P('biceps'), fo: c(0.01 * l + 0.003 * f, 0.2) + 0.02 * P('forearms'), wa: c(0.002 * l + 0.0125 * f, 0.24), be: c(0.017 * f, 0.3),
    hi: c(0.008 * f + 0.003 * l, 0.15), th: c(0.013 * l + 0.009 * f, 0.2) + 0.02 * P('legs'), ca: c(0.007 * l + 0.004 * f, 0.15) + 0.026 * P('legs'), fa: c(0.014 * f, 0.14), ne: c(0.01 * l + 0.006 * f, 0.15) + 0.006 * P('shoulders'),
    def: -0.25 + dry * 0.95, abs: dry ** 1.4, soft: clamp((b.bf - 13.5) / 6, 0, 1),
    vein: Math.min(1, dry * 0.45 + Math.max(pump.biceps || 0, pump.forearms || 0, pump.legs || 0, 0.6 * (pump.chest || 0), 0.6 * (pump.shoulders || 0)) * 0.75), heat: pump,
  }
}

// His own pace against the plan's. `points` = [{ plan, real }], kg gained since the first check. One week of scales is mostly water,
// so the average pace counts for a lot at first.
export function learnPace(points) {
  let a = 1 / 0.09, b = 1 / 0.09
  for (const p of points.slice(-1)) { a += (p.plan * p.plan) / 0.06; b += (p.plan * p.real) / 0.06 }
  return { pace: clamp(b / a, 0.2, 1.9), sd: Math.sqrt(1 / a) }
}
export const firstBelow = (path, bf, from = 0) => { const i = path.findIndex((b, n) => n >= from && b.bf <= bf); return i < 0 ? null : i }
