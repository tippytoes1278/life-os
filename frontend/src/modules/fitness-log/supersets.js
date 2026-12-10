// Superset helpers. Exercises sharing a `superset` letter are kept next to each other.

// [{ letter|null, indices: [..] }] in display order
export function groupsOf(exercises) {
  const groups = []
  exercises.forEach((ex, i) => {
    const last = groups[groups.length - 1]
    if (ex.superset && last?.letter === ex.superset) last.indices.push(i)
    else groups.push({ letter: ex.superset || null, indices: [i] })
  })
  return groups
}

const nextLetter = (exercises) => 'ABCDEFGH'.split('').find((l) => !exercises.some((e) => e.superset === l))

// Link exercise `b` into `a`'s superset (creating one), moving b right after a's group
export function link(exercises, a, b) {
  const letter = exercises[a].superset || nextLetter(exercises)
  const moved = { ...exercises[b], superset: letter }
  const rest = exercises.filter((_, i) => i !== b).map((e, i) => (e === exercises[a] ? { ...e, superset: letter } : e))
  const aPos = rest.findIndex((e) => e.name === exercises[a].name)
  let end = aPos
  while (rest[end + 1]?.superset === letter) end++
  rest.splice(end + 1, 0, moved)
  return { exercises: rest, focus: aPos }
}

export const unlink = (exercises, letter) => exercises.map((e) => (e.superset === letter ? { ...e, superset: null } : e))
