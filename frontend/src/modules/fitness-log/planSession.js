import { GUIDE } from '../../data/exerciseGuide'
import { RAMP_START, RAMP_END, rampFor, setsToday } from '../../lib/ramp'
import { localDateStr } from '../../lib/date'

// Names used in older logs for the same exercise
const SAME = { 'Triceps Pushdown': 'Rope Pushdown', 'Lat pulls down': 'Lat pull down', 'Seated Cable Row': 'Seated Cable Rows', 'Seated cable row': 'Seated Cable Rows' }

// Rest in seconds: longer after the heavy lifts that use several muscles
const LONG = 150, SHORT = 75
const HEAVY = ['Incline DB Press', 'Lat pull down', 'Chest Supported Row', 'Leg Press', 'Romanian Deadlift']
const restFor = (name) => (HEAVY.includes(name) ? LONG : SHORT)

// The set to measure by: the heaviest done for 8 or more reps, or just the heaviest
function topSet(sets) {
  const all = sets.filter((s) => Number(s.weight_kg) > 0), solid = all.filter((s) => Number(s.reps) >= 8)
  return (solid.length ? solid : all).reduce((b, s) => (!b || Number(s.weight_kg) > Number(b.weight_kg) ? s : b), null)
}

// From the logged sets (newest first): what he did last time, and his level before the lighter weeks.
// { name: { date, sets: { 1: { weight_kg, reps } }, top, base } }
export function readLogs(rows) {
  const days = {}
  rows.filter((r) => r.kind !== 'drop').forEach((r) => {
    const name = SAME[r.exercise_name] || r.exercise_name, day = localDateStr(new Date(r.created_at))
    ;((days[name] ||= {})[day] ||= []).push(r)
  })
  return Object.fromEntries(Object.entries(days).map(([name, byDay]) => {
    const dates = Object.keys(byDay).sort().reverse(), date = dates[0], before = dates.find((d) => d < RAMP_START)
    const sets = Object.fromEntries(byDay[date].map((r) => [r.set_number, { weight_kg: r.weight_kg, reps: r.reps }]))
    return [name, { date, sets, top: topSet(byDay[date]), base: before ? topSet(byDay[before]) : null }]
  }))
}

// One exercise ready to do: how many sets, and the weight and reps waiting in each
export function buildExercise({ name, count, low, high, rest, slot }, logs, ramp = rampFor()) {
  const log = logs[name], step = GUIDE[name]?.step || 2.5
  const useBase = log?.base && (ramp || log.date < RAMP_END)
  const scaled = useBase ? Math.floor((Number(log.base.weight_kg) * (ramp?.pct || 1)) / step + 0.01) * step : null
  const sets = Array.from({ length: count }, (_, i) => {
    const last = log?.sets[i + 1] || log?.sets[Math.max(...Object.keys(log.sets))] // one more set than last time: copy the final one
    if (useBase || ramp) return { reps: String(Math.max(low, 8)), weight_kg: String(scaled || log?.top?.weight_kg || ''), done: false }
    return { reps: String(last?.reps ?? low), weight_kg: last?.weight_kg != null ? String(last.weight_kg) : '', done: false }
  })
  return { name, slot: slot || name, range: high && high !== low ? `${low} to ${high}` : String(low), rest, sets }
}

export function buildPlan(plan, logs, ramp = rampFor()) {
  return plan.exercises.map((e) => {
    const [low, high] = e.range.split('–').map(Number)
    return buildExercise({ name: e.name, count: setsToday(e.sets.length, ramp), low, high, rest: restFor(e.name) }, logs, ramp)
  })
}

// A swap, or an exercise he adds himself
export function buildExtra(name, { count, rest = SHORT, slot }, logs) {
  const [low, high] = GUIDE[name]?.reps || [10]
  return buildExercise({ name, count, low, high, rest, slot }, logs)
}

// Warm-up, lifting and rests, to the nearest 5 minutes
export function minutesFor(plan, ramp = rampFor()) {
  const secs = plan.exercises.reduce((t, e) => t + 60 + setsToday(e.sets.length, ramp) * (40 + restFor(e.name)), 360)
  return Math.round(secs / 300) * 5
}
