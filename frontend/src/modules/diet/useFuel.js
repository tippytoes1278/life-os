import { useState, useEffect, useMemo, useRef } from 'react'
import { api } from '../../lib/api'
import { useSchedule } from '../../lib/schedule'
import { todayTargets, categoryNow } from '../../data/nutritionTargets'
import { quiet } from '../../lib/plan'
import { useUsualMeals } from './useUsualMeals'

const sum = (meals, k) => meals.reduce((s, m) => s + Number(m[k] || 0), 0)
const body = (m) => ({ meal_name: m.meal_name, category: m.category || categoryNow(), protein_g: Number(m.protein_g) || 0, calories: m.calories ?? null, carbs_g: Number(m.carbs_g) || 0, fat_g: Number(m.fat_g) || 0 })

// Today's food, shared by the Today and Fuel tabs: what was eaten, the plan, and logging with undo
export function useFuel(onChange) {
  const [meals, setMeals]   = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoad]  = useState(true)
  const [error, setError]   = useState('')
  const [toast, setToast]   = useState(null)
  const [busy, setBusy]     = useState(false)
  const timer = useRef(null)
  const targets = todayTargets(useSchedule())
  const usual = useUsualMeals(recent, targets.kind)
  const known = useMemo(() => [...usual.meals, ...recent], [usual.meals, recent]) // for the food search

  useEffect(() => {
    Promise.all([api('diet'), api('diet/recent').catch(() => [])]).then(([today, hist]) => { setMeals(today || []); setRecent(hist || []) })
      .catch(() => setError("Today's meals couldn't load. Check your connection and reopen this tab.")).finally(() => setLoad(false))
    return () => clearTimeout(timer.current)
  }, [])

  function flash(t) { setToast(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 5000) }

  async function save(meal) {
    const row = await api('diet', { method: 'POST', body: meal }).catch(() => null)
    if (!row) return false
    setMeals((p) => [...p, row]); navigator.vibrate?.([8, 30, 12])
    flash({ text: quiet() ? 'Logged' : `+${Math.round(row.protein_g)} g protein`, undo: () => remove(row, true) })
    onChange?.()
    return true
  }
  async function eat(m) {
    setBusy(true)
    const ok = await save(body(m))
    if (!ok) flash({ text: "Couldn't log that. Check your connection and try again." })
    setBusy(false)
    return ok
  }
  async function remove(m, silent) {
    setBusy(true)
    try { await api(`diet/${m.id}`, { method: 'DELETE' }) } catch { setBusy(false); return flash({ text: "Couldn't remove that. Try again in a moment." }) }
    setBusy(false); setMeals((p) => p.filter((x) => x.id !== m.id)); onChange?.()
    silent ? setToast(null) : flash({ text: 'Removed', undo: () => save(body(m)) })
  }
  const had = (m) => meals.filter((x) => x.meal_name === m.meal_name)
  // The tick on a planned meal: eaten, or not after all
  const toggle = (m) => { navigator.vibrate?.(8); const h = had(m); return h.length ? remove(h[h.length - 1]) : eat(m) }

  const totals = { calories: sum(meals, 'calories'), protein: sum(meals, 'protein_g'), carbs: sum(meals, 'carbs_g'), fat: sum(meals, 'fat_g') }
  return { meals, recent, loading, error, toast, busy, targets, totals, planned: usual.meals, known, swap: usual.swap, had, flash, save, eat, remove, toggle }
}
