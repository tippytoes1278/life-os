import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { fromBasics, fromRecipes, fromLabels, fromOwn, fromMeals, makeIndex } from '../lib/food'

// The same for everyone, so it's kept while the app is open. Sources and licences: public/data/SOURCES.md
let shared = null
const get = (file, read) => fetch(`/data/${file}.json`).then((r) => { if (!r.ok) throw new Error(file); return r.json() }).then(read)
function loadShared() {
  shared ||= Promise.allSettled([get('foods', fromBasics), get('recipes', fromRecipes), get('brands', fromLabels)]).then((parts) => {
    const ok = parts.filter((p) => p.status === 'fulfilled')
    if (ok.length < parts.length) shared = null // try again next time the form opens
    return { index: makeIndex(ok.flatMap((p) => p.value)), missing: parts.length - ok.length }
  })
  return shared
}

// Everything the search knows: shared foods, the person's own foods and their past meals. index is null while loading.
export function useFoodDb(meals = []) {
  const [base, setBase] = useState(null)
  const [own, setOwn] = useState([])
  useEffect(() => {
    let on = true
    loadShared().then((b) => on && setBase(b))
    api('diet/foods').then((rows) => on && setOwn(rows || [])).catch(() => {})
    return () => { on = false }
  }, [])
  const mine = useMemo(() => makeIndex([...fromOwn(own), ...fromMeals(meals)]), [own, meals])
  const index = useMemo(() => base && [...mine, ...base.index], [base, mine])
  return { index, missing: base?.missing || 0, keep: (row) => setOwn((o) => [row, ...o.filter((x) => x.name !== row.name)]) }
}
