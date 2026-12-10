// Progress maths shared by session mode and the save handler.

export function bestFromForm(sets) {
  const filled = sets.filter((s) => s.weight_kg !== '' && Number(s.weight_kg) > 0)
  if (!filled.length) return null
  return filled.reduce((b, s) => ((Number(s.weight_kg) || 0) > (Number(b.weight_kg) || 0) ? s : b), filled[0])
}

// Estimated one-rep max (Epley). Lets 30 kg x 7 be compared fairly with 25 kg x 12.
export const e1rm = (w, r) => (w > 0 && r > 0 ? w * (1 + r / 30) : 0)

function bestE1rm(history) {
  const cands = [history?.pbWeight, history?.pbReps, ...(history?.sessions || []).map((s) => ({ weight_kg: s.best_weight, reps: s.best_reps }))]
  return Math.max(0, ...cands.filter(Boolean).map((c) => e1rm(Number(c.weight_kg) || 0, Number(c.reps) || 0)))
}

// 'pb' | 'up' | 'same' | 'down' | 'new' | null, for one set vs last time and all-time bests.
// Weighted sets are judged on estimated 1RM, so heavier-for-fewer-reps counts as progress when it really is.
export function setVerdict(set, lastSet, history) {
  const w = Number(set.weight_kg) || 0
  const r = Number(set.reps) || 0
  if (!w && !r) return null
  const lW = Number(lastSet?.weight_kg) || 0, lR = Number(lastSet?.reps) || 0

  if (w > 0) {
    const best = bestE1rm(history), heaviest = Number(history?.pbWeight?.weight_kg) || 0, now = e1rm(w, r)
    if (!best && !heaviest) return 'new'                       // first time with weight on it
    if (w > heaviest || now > best * 1.005) return 'pb'
    if (!lW) return null
    const last = e1rm(lW, lR)
    return now > last * 1.02 ? 'up' : now < last * 0.98 ? 'down' : 'same'
  }
  // Bodyweight: reps are the measure
  const pbR = Number(history?.pbReps?.reps) || 0
  if (!pbR && !lR) return 'new'
  if (r > pbR) return 'pb'
  return lR ? (r > lR ? 'up' : r < lR ? 'down' : 'same') : null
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
