// One exercise's sets and drop sets as a single list, in the order he does them: [{ set, i, k }], k = null for a main set
export const stepsOf = (ex) => ex.sets.flatMap((set, i) => [{ set, i, k: null }, ...(set.drops || []).map((d, k) => ({ set: d, i, k }))])

export function changeStep(ex, { i, k }, o) {
  const was = ex.sets[i].weight_kg
  return ex.sets.map((s, j) => {
    if (k !== null) return j === i ? { ...s, drops: s.drops.map((d, n) => (n === k ? { ...d, ...o } : d)) } : s
    if (j === i) return { ...s, ...o }
    // a new weight carries over to the sets after it that had the same one
    return j > i && !s.done && o.weight_kg !== undefined && s.weight_kg === was ? { ...s, weight_kg: o.weight_kg } : s
  })
}

export const removeDrop = (ex, { i, k }) => ex.sets.map((s, j) => (j === i ? { ...s, drops: s.drops.filter((_, n) => n !== k) } : s))

// About 20% lighter, straight after the last finished set
export function addDrop(ex) {
  const i = ex.sets.map((s) => s.done).lastIndexOf(true)
  return ex.sets.map((s, j) => {
    if (j !== i) return s
    const drops = s.drops || [], prev = drops[drops.length - 1] || s
    return { ...s, drops: [...drops, { reps: prev.reps, weight_kg: String(Math.round(((Number(prev.weight_kg) || 0) * 0.8) / 2.5) * 2.5 || ''), done: false }] }
  })
}
