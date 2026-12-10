import { useEffect, useState } from 'react'

const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
export const imgUrl = (path) => (path ? IMG + path : null)

let cache = null
// 880 exercises from free-exercise-db (public domain): [id, name, equipment, primaryMuscles[], firstImage]
export function useExerciseDb() {
  const [list, setList] = useState(cache)
  useEffect(() => {
    if (cache) return
    fetch('/data/exercises.json').then((r) => r.json())
      .then((rows) => { cache = rows.map(([id, name, eq, mus, img]) => ({ id, name, eq, mus, img })); setList(cache) })
      .catch(() => setList([]))
  }, [])
  return list
}

let howCache = null
export async function exerciseHow(id) {
  if (!howCache) howCache = await fetch('/data/exercise-how.json').then((r) => r.json()).catch(() => ({}))
  return howCache[id] || null
}

export const MUSCLES = {
  Chest: ['chest'], Back: ['lats', 'middle back', 'lower back', 'traps'], Shoulders: ['shoulders'],
  Arms: ['biceps', 'triceps', 'forearms'], Legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'], Core: ['abdominals'],
}
export const EQUIPMENT = { Dumbbell: ['dumbbell'], Cable: ['cable'], Machine: ['machine'], Barbell: ['barbell', 'e-z curl bar'], Bodyweight: ['body only'] }

const SYN = { db: 'dumbbell', bb: 'barbell', ohp: 'overhead press', rdl: 'romanian deadlift', pulldown: 'pulldown', lat: 'lat' }

export function searchExercises(list, q, muscle, equip) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => SYN[w] || w)
  return list.filter((e) => {
    if (muscle && !e.mus.some((m) => MUSCLES[muscle].includes(m))) return false
    if (equip && !EQUIPMENT[equip].includes(e.eq)) return false
    const n = e.name.toLowerCase()
    return words.every((w) => n.includes(w))
  }).sort((a, b) => {
    const s = (e) => (words[0] && e.name.toLowerCase().startsWith(words[0]) ? 0 : 1)
    return s(a) - s(b) || a.name.length - b.name.length
  }).slice(0, 60)
}
