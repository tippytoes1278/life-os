import { PLANS, todayPlanId } from './workoutTemplates'

// Cutting-phase targets (six meals; rest days drop the post-workout potato and dinner roti).
// Fat held ~50g; carbs fill the remaining calories.
export const TARGETS = {
  training: { calories: 1835, protein: 183, carbs: 163, fat: 50, label: 'Training day' },
  rest:     { calories: 1630, protein: 177, carbs: 118, fat: 50, label: 'Rest day' },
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
