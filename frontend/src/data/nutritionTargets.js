import { todayPlan } from './workoutTemplates'
import { mealsFor } from './mealTemplates'
import { localDateStr } from '../lib/date'

// Lean-bulk targets: the day's planned meals added up (home lunch, not the bowl).
// Keep kcalTarget() in backend physique.js in step.
const LABELS = { lift: 'Training day', hiit: 'HIIT day', cardio: 'Cardio day', rest: 'Rest day' }

export function targetsFor(plan, date) {
  const kind = plan.id === 'hiit' ? 'hiit' : plan.kind
  const meals = mealsFor(kind, date).filter((m) => !m.name.startsWith('Burrito bowl'))
  const sum = (k) => meals.reduce((n, m) => n + m[k], 0)
  return { kind, label: LABELS[kind], calories: sum('calories'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') }
}

export const todayTargets = () => targetsFor(todayPlan(), localDateStr())

export const CATEGORIES = ['Breakfast', 'Pre-Workout', 'Post-Workout', 'Lunch', 'Snack', 'Dinner']

// Best guess for which meal you're logging, from the clock
export function categoryNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60
  if (h < 5.75) return 'Breakfast'
  if (h < 7) return 'Pre-Workout'
  if (h < 10) return 'Post-Workout'
  if (h < 12) return 'Snack'
  if (h < 16) return 'Lunch'
  if (h < 19) return 'Snack'
  return 'Dinner'
}
