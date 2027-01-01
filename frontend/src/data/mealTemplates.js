// The fixed daily plan agreed 29 Dec 2026 (review 12 Jan 2027). Same food every day.
// Lunch is one of the two options. `on` limits a card to a kind of day, `from` to a start date:
// no treats until 31 Jan, and the HIIT snack only shows on HIIT days. `swap` is a like-for-like change you can make for a day.
// Portions and drawings for each card: mealDetails.js
export const MEAL_PLAN = [
  { name: 'Yakult + protein + black coffee',               category: 'Breakfast',    calories: 170, protein: 25, carbs: 15, fat: 2 },
  { name: 'Chocolate blueberry cheesecake oats',           category: 'Breakfast',    calories: 650, protein: 28, carbs: 85, fat: 24 },
  { name: '2 eggs, buttered toast + banana',               category: 'Post-Workout', calories: 365, protein: 17, carbs: 42, fat: 15,
    swap: { name: 'Cinnamon French toast + banana',        category: 'Post-Workout', calories: 390, protein: 18, carbs: 44, fat: 17 } },
  { name: 'Home lunch: 2 rotis, dal, sabzi, yogurt',       category: 'Lunch',        calories: 540, protein: 28, carbs: 80, fat: 13 },
  { name: 'Burrito bowl: rice, rajma, peppers, yogurt',    category: 'Lunch',        calories: 520, protein: 25, carbs: 80, fat: 11 },
  { name: 'After HIIT: glass of milk + banana',            category: 'Post-Workout', calories: 250, protein: 9,  carbs: 39, fat: 8,  on: 'hiit' },
  { name: 'Training-day treat',                            category: 'Snack',        calories: 230, protein: 3,  carbs: 27, fat: 12, on: 'lift', from: '2027-02-01' },
  { name: 'Paneer steak, McCain fries, corn + veg',        category: 'Dinner',       calories: 770, protein: 32, carbs: 81, fat: 36,
    swap: { name: 'Peri-peri paneer, McCain fries, corn + slaw', category: 'Dinner', calories: 770, protein: 32, carbs: 81, fat: 36 } },
]

export const mealsFor = (kind, date) => MEAL_PLAN.filter((m) => (!m.on || m.on === kind) && (!m.from || date >= m.from))
