import { PLANS, todayPlanId } from './workoutTemplates'

// Lean-bulk targets from the fixed daily plan (sum of MEAL_PLAN with the home lunch).
// Rest days are the same food without the treat. Keep TARGET_KCAL in backend physique.js in step.
export const TARGETS = {
  training: { calories: 2690, protein: 130, carbs: 330, fat: 101, label: 'Training day' },
  rest:     { calories: 2460, protein: 127, carbs: 303, fat: 89, label: 'Rest day' },
}

export const todayTargets = () => (PLANS.find((p) => p.id === todayPlanId())?.kind === 'lift' ? TARGETS.training : TARGETS.rest)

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
