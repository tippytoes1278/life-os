import { getPlan } from '../lib/plan'

// The daily meals from the personal plan (database, personal_plan.meals). Each: { name, category, calories, protein, carbs, fat }.
// `on` limits a card to a kind of day, `from` to a start date, `swap` is a like-for-like change for a day,
// `option` marks the other choice for a meal, which is left out of the targets.
export const MEAL_PLAN = getPlan().meals

export const mealsFor = (kind, date) => MEAL_PLAN.filter((m) => (!m.on || m.on === kind) && (!m.from || date >= m.from))
