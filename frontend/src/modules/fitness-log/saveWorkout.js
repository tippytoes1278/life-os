import { supabase } from '../../lib/supabase'
import { bestFromForm } from './progress'

// Writes a workout (log + per-exercise summary + per-set rows). Returns { row, pbs } or throws.
export async function saveWorkout(entry, exerciseHistory) {
  const { data, error } = await supabase.from('fitness_logs')
    .insert({ type: entry.type, duration_minutes: entry.duration ?? null, body_weight_kg: entry.weight ?? null, notes: entry.notes ?? null })
    .select().single()
  if (error) throw new Error(error.message)

  const exs = (entry.exercises || []).filter((e) => e.name.trim() && e.sets.length)
  if (exs.length) {
    await supabase.from('workout_exercises').insert(exs.map((e, i) => {
      const ws = e.sets.map((s) => Number(s.weight_kg) || 0).filter(Boolean)
      return { fitness_log_id: data.id, name: e.name.trim(), sets: e.sets.length, reps: e.sets[0]?.reps ? Number(e.sets[0].reps) : null, weight_kg: ws.length ? Math.max(...ws) : null, order_index: i, superset_group: e.superset || null }
    }))
    const row = (e, s, n, extra) => ({ fitness_log_id: data.id, exercise_name: e.name.trim(), set_number: n, superset_group: e.superset || null,
      weight_kg: s.weight_kg ? Number(s.weight_kg) : null, reps: s.reps ? Number(s.reps) : null, ...extra })
    const sets = exs.flatMap((e) => e.sets.flatMap((s, i) => [
      row(e, s, s.n ?? i + 1, { kind: 'main' }),
      ...(s.drops || []).map((d, k) => row(e, d, s.n ?? i + 1, { kind: 'drop', drop_index: k + 1 })),
    ])).filter((s) => s.weight_kg || s.reps)
    if (sets.length) await supabase.from('workout_sets').insert(sets)
  }

  const pbs = exs.filter((e) => {
    const h = exerciseHistory[e.name], best = bestFromForm(e.sets)
    if (!best) return false
    const w = Number(best.weight_kg) || 0, r = Math.max(...e.sets.map((s) => Number(s.reps) || 0))
    if (!h?.pbWeight && !h?.pbReps) return false // first time isn't a "best", it's a baseline
    return (h.pbWeight && w > Number(h.pbWeight.weight_kg)) || (h.pbReps && r > Number(h.pbReps.reps))
  }).map((e) => e.name)

  const vol = (x) => (Number(x.weight_kg) || 0) * (Number(x.reps) || 0)
  const volume = exs.reduce((v, e) => v + e.sets.reduce((s, x) => s + vol(x) + (x.drops || []).reduce((t, d) => t + vol(d), 0), 0), 0)
  return { row: { ...data, workout_exercises: exs.map((e, i) => ({ name: e.name, sets: e.sets.length, reps: Number(e.sets[0]?.reps) || null, weight_kg: Math.max(0, ...e.sets.map((s) => Number(s.weight_kg) || 0)) || null, order_index: i })) }, pbs, volume, sets: exs.reduce((n, e) => n + e.sets.reduce((k, x) => k + 1 + (x.drops || []).length, 0), 0) }
}
