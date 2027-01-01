import { useState, useMemo } from 'react'
import { localDateStr } from '../../lib/date'
import { mealsFor, MEAL_PLAN } from '../../data/mealTemplates'
import { todayTargets } from '../../data/nutritionTargets'

const KEY = 'meal_swaps' // swaps last for the day, on this device
const saved = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d?.date === localDateStr() ? d.names : [] } catch { return [] } }
const card = (p) => ({ meal_name: p.name, category: p.category, protein_g: p.protein, calories: p.calories, carbs_g: p.carbs, fat_g: p.fat })
const PLANNED = new Set(MEAL_PLAN.flatMap((m) => [m.name, m.swap?.name]).filter(Boolean))

// The plan for today (with today's swaps), then the five other meals logged most in the last 60 days
export function useUsualMeals(rows) {
  const [swaps, setSwaps] = useState(saved)

  const meals = useMemo(() => {
    const plan = mealsFor(todayTargets().kind, localDateStr()).map((m) => {
      const swapped = !!m.swap && swaps.includes(m.name)
      return { ...card(swapped ? m.swap : m), plan: m.name, swapped, other: m.swap ? (swapped ? m : m.swap) : null }
    })
    const byName = {}
    rows.forEach((r) => { const k = r.meal_name.trim(); (byName[k] ||= { ...r, meal_name: k, n: 0 }).n++ })
    return [...plan, ...Object.values(byName).filter((r) => !PLANNED.has(r.meal_name)).sort((a, b) => b.n - a.n).slice(0, 5)]
  }, [rows, swaps])

  function swap(meal) {
    const names = meal.swapped ? swaps.filter((n) => n !== meal.plan) : [...swaps, meal.plan]
    setSwaps(names)
    try { localStorage.setItem(KEY, JSON.stringify({ date: localDateStr(), names })) } catch { /* private mode */ }
  }
  return { meals, swap }
}
