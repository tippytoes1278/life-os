import { readSchedule } from '../lib/schedule'
import { mealsFor } from './mealTemplates'
import { localDateStr } from '../lib/date'

// Targets: the day's planned meals added up. All zero when there is no meal plan: no target is ever made up.
// They follow the session he has really finished, so HIIT and training-day extras appear once it is logged.
// Keep kcalTarget() in backend physique.js in step.
const LABELS = { lift: 'Training day', hiit: 'HIIT day', cardio: 'Cardio day', rest: 'Rest day' }

const kindOf = (plan) => (plan.id === 'hiit' ? 'hiit' : plan.kind)

export function targetsFor(plan, date) {
  const kind = kindOf(plan)
  const meals = mealsFor(kind, date).filter((m) => !m.option)
  const sum = (k) => meals.reduce((n, m) => n + m[k], 0)
  return { kind, label: LABELS[kind], calories: sum('calories'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') }
}

export function todayTargets({ done, plan, sunday } = readSchedule(), date = localDateStr()) {
  const rest = { id: 'rest', kind: 'rest' }, now = targetsFor(done || rest, date)
  // what would be added after today's planned session
  const extra = done || sunday ? [] : mealsFor(kindOf(plan), date).filter((m) => m.on)
  return { ...now, label: done || sunday ? now.label : `Next: ${plan.label}`, extra, extraFor: plan.label }
}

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
