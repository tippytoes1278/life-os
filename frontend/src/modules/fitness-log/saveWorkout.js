import { api } from '../../lib/api'
import { bestFromForm } from './progress'

// Writes a workout (log + per-exercise summary + per-set rows). Returns { row, pbs } or throws.
export async function saveWorkout(entry, exerciseHistory) {
  const exs = (entry.exercises || []).filter((e) => e.name.trim() && e.sets.length)
  const exercises = exs.map((e, i) => {
    const ws = e.sets.map((s) => Number(s.weight_kg) || 0).filter(Boolean)
    return { name: e.name.trim(), sets: e.sets.length, reps: e.sets[0]?.reps ? Number(e.sets[0].reps) : null, weight_kg: ws.length ? Math.max(...ws) : null, order_index: i, superset_group: e.superset || null, feel: e.feel || null }
  })
  const row = (e, s, n, extra) => ({ exercise_name: e.name.trim(), set_number: n, superset_group: e.superset || null,
    weight_kg: s.weight_kg ? Number(s.weight_kg) : null, reps: s.reps ? Number(s.reps) : null, ...extra })
  const sets = exs.flatMap((e) => e.sets.flatMap((s, i) => [
    row(e, s, s.n ?? i + 1, { kind: 'main' }),
    ...(s.drops || []).map((d, k) => row(e, d, s.n ?? i + 1, { kind: 'drop', drop_index: k + 1 })),
  ])).filter((s) => s.weight_kg || s.reps)
  const data = await api('fitness/workout', { method: 'POST', body: {
    log: { type: entry.type, duration_minutes: entry.duration ?? null, body_weight_kg: entry.weight ?? null, notes: entry.notes ?? null },
    exercises, sets,
  } })

  const pbs = exs.filter((e) => {
    const h = exerciseHistory[e.name], best = bestFromForm(e.sets)
    if (!best) return false
    const w = Number(best.weight_kg) || 0, r = Math.max(...e.sets.map((s) => Number(s.reps) || 0))
    if (!h?.pbWeight && !h?.pbReps) return false // first time isn't a "best", it's a baseline
    return (h.pbWeight && w > Number(h.pbWeight.weight_kg)) || (h.pbReps && r > Number(h.pbReps.reps))
  }).map((e) => e.name)

  const vol = (x) => (Number(x.weight_kg) || 0) * (Number(x.reps) || 0)
  const volume = exs.reduce((v, e) => v + e.sets.reduce((s, x) => s + vol(x) + (x.drops || []).reduce((t, d) => t + vol(d), 0), 0), 0)
  return { row: { ...data, workout_exercises: exs.map((e, i) => ({ name: e.name, sets: e.sets.length, reps: Number(e.sets[0]?.reps) || null, weight_kg: Math.max(0, ...e.sets.map((s) => Number(s.weight_kg) || 0)) || null, order_index: i, feel: e.feel || null })) }, pbs, volume, sets: exs.reduce((n, e) => n + e.sets.reduce((k, x) => k + 1 + (x.drops || []).length, 0), 0) }
}
