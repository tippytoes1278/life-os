import { useEffect, useState } from 'react'

let cache = null
// ~820 foods: basics + Indian dishes (INDB), per serving: { name, unit, kcal, p, c, f, src }
export function useFoodDb() {
  const [list, setList] = useState(cache)
  useEffect(() => {
    if (cache) return
    fetch('/data/foods.json').then((r) => r.json())
      .then((rows) => { cache = rows.map(([name, unit, kcal, p, c, f, src]) => ({ name, unit, kcal, p, c, f, src })); setList(cache) })
      .catch(() => setList([]))
  }, [])
  return list
}

const SYN = { roti: 'chapati', chawal: 'rice', dahi: 'curd', anda: 'egg', chole: 'chickpea', chana: 'chickpea', bhurji: 'scrambled' }

export function searchFoods(list, q) {
  const words = q.toLowerCase().split(/\s+/).filter((w) => w && !/^[\d.x×]+$/.test(w)) // '2 roti' -> 'roti'
  if (!words.length) return []
  return list.filter((f) => {
    const n = f.name.toLowerCase()
    return words.every((w) => n.includes(w) || (SYN[w] && n.includes(SYN[w])))
  }).sort((a, b) => (a.src === 'b' ? -1 : 0) - (b.src === 'b' ? -1 : 0) || a.name.length - b.name.length).slice(0, 15)
}
