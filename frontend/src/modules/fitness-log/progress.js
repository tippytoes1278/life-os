// Progress maths shared by session mode and the save handler.

export function bestFromForm(sets) {
  const filled = sets.filter((s) => s.weight_kg !== '' && Number(s.weight_kg) > 0)
  if (!filled.length) return null
  return filled.reduce((b, s) => ((Number(s.weight_kg) || 0) > (Number(b.weight_kg) || 0) ? s : b), filled[0])
}

// 'pb' | 'up' | 'same' | 'down' | 'new' | null, for one set vs last time and all-time bests
export function setVerdict(set, lastSet, history) {
  const w = Number(set.weight_kg) || 0
  const r = Number(set.reps) || 0
  if (!w && !r) return null
  const pbW = history?.pbWeight, pbR = history?.pbReps
  if (!pbW && !pbR && !lastSet) return 'new'
  if ((pbW && w > (Number(pbW.weight_kg) || 0)) || (pbR && r > (Number(pbR.reps) || 0))) return 'pb'
  const lW = Number(lastSet?.weight_kg) || 0, lR = Number(lastSet?.reps) || 0
  if (lW && w) return w > lW ? 'up' : w < lW ? 'down' : r > lR ? 'up' : r < lR ? 'down' : 'same'
  if (lR && r) return r > lR ? 'up' : r < lR ? 'down' : 'same'
  return null
}

// Pre-fill a plan with last session's numbers so most sets are a single tap
export function prefill(exercises, lastSession) {
  return exercises.map((ex) => ({
    ...ex,
    sets: ex.sets.map((s, i) => {
      const last = lastSession[ex.name]?.[i + 1]
      return { reps: last?.reps != null ? String(last.reps) : s.reps, weight_kg: last?.weight_kg != null ? String(last.weight_kg) : s.weight_kg, done: false }
    }),
  }))
}
