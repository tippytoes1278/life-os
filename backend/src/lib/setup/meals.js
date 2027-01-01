// Turns a meal (foods and rough amounts) into this person's plate: portions that hit its share of the day, with the
// macros added up from the food table.
const { FOODS, allowedFoods, forbiddenWord, unlistedFood } = require('./foods')
const { MEALS, LOVED } = require('./library')

const SHARE = { Breakfast: 0.27, Lunch: 0.31, Snack: 0.13, Dinner: 0.29 }
const SLOTS = Object.keys(SHARE)
const r5 = (x) => Math.round(x / 5) * 5
const sum = (items, n, kind) => items.reduce((s, [k, g]) => s + (!kind || FOODS[k].kind === kind ? (g * FOODS[k][n]) / 100 : 0), 0)

// Vegetables stay put; the protein food and the starch and fat move until the plate has its energy and protein.
function plate(meal, day) {
  const raw = Object.entries(meal.items), share = SHARE[meal.slot], kcal = day.kcal * share
  const by = kcal / sum(raw, 'kcal'), veg = Math.min(1.3, Math.max(1, by))
  const T = kcal - veg * sum(raw, 'kcal', 'veg'), P = day.protein * share - veg * sum(raw, 'protein', 'veg')
  const K1 = sum(raw, 'kcal', 'main'), K2 = sum(raw, 'kcal', 'side'), P1 = sum(raw, 'protein', 'main'), P2 = sum(raw, 'protein', 'side')
  const det = K1 * P2 - K2 * P1, want = det ? (T * P2 - K2 * P) / det : by
  const main = K2 ? Math.max(by * 0.9, Math.min(by * 1.4, want, (T - 0.7 * by * K2) / K1)) : T / K1
  const items = raw.map(([k, g]) => [k, g, { main, veg }[FOODS[k].kind]])
  // Whole eggs, slices and bananas first, and nothing above its maximum; the rest makes up the difference
  const fixed = items.map(([k, g, x]) => [k, x === undefined ? null : round(k, g * x)])
  let left = kcal - sum(fixed.filter(([, g]) => g !== null), 'kcal')
  const sides = raw.filter(([k]) => FOODS[k].kind === 'side').sort(([a], [b]) => (FOODS[b].each ? 1 : 0) - (FOODS[a].each ? 1 : 0))
  let base = sum(sides, 'kcal')
  const sized = {}
  for (const [k, g] of sides) { // each takes its share of what is left, so rounding one corrects the next
    sized[k] = round(k, base > 0 ? (g * Math.max(left, 0)) / base : 0)
    left -= (sized[k] * FOODS[k].kcal) / 100; base -= (g * FOODS[k].kcal) / 100
  }
  const final = fixed.map(([k, g]) => [k, g ?? sized[k]]), total = (n) => sum(final, n)
  return { slot: meal.slot, name: meal.name, minutes: meal.minutes, steps: meal.steps, items: final, calories: r5(total('kcal')), protein: Math.round(total('protein')), carbs: Math.round(total('carbs')), fat: Math.round(total('fat')) }
}
function round(k, g) {
  const { each, max, least = 5 } = FOODS[k], top = Math.min(g, max)
  if (each) return Math.max(1, Math.round(top / each)) * each
  return Math.max(least, k === 'oil' ? Math.round(top) : r5(top))
}

// "3", "2 slices", "150 g"
function amount(k, g) {
  const { each, unit } = FOODS[k]
  if (!each) return `${g} ${unit || 'g'}`
  return unit ? `${g / each} ${unit}${g / each > 1 ? 's' : ''}` : String(g / each)
}

// What is wrong with a meal for this person, or null. AI meals, old meals after a new allergy and the library all pass here.
function mealProblem(meal, a, day, leastProtein = 0.65) {
  const { slot, name, minutes, items, steps } = meal || {}
  if (!SHARE[slot]) return 'unknown slot'
  if (typeof name !== 'string' || name.length < 3 || name.length > 50) return 'name must be 3 to 50 characters'
  if (!(minutes >= 1 && minutes <= 90)) return 'minutes must be 1 to 90'
  if (!Array.isArray(steps) || steps.length < 2 || steps.length > 7 || steps.some((s) => typeof s !== 'string' || !s.trim() || s.length > 260)) return 'needs 2 to 7 short steps'
  if (steps.some((t) => /\d\s?(g|gm|grams?|kg|ml|kcal|calories)\b/i.test(t))) return 'puts amounts in the steps; the app shows each person their own'
  const keys = items && typeof items === 'object' ? Object.keys(items) : [], ok = allowedFoods(a)
  if (keys.length < 2 || keys.length > 9) return 'needs 2 to 9 ingredients'
  const odd = keys.find((k) => !ok.includes(k) || !(items[k] > 0 && items[k] <= 600))
  if (odd) return `${odd} is not on this person's food list`
  if (!keys.some((k) => FOODS[k].kind === 'main')) return 'needs a protein food'
  const words = [name, ...steps].join(' . '), bad = forbiddenWord(words, a)
  if (bad) return `mentions ${bad}, which this person can't have`
  const missing = unlistedFood(words, keys)
  if (missing) return `uses ${missing} without listing it`
  const p = plate(meal, day), want = day.kcal * SHARE[slot]
  if (Math.abs(p.calories - want) > Math.max(60, want * 0.12)) return 'can’t reach its size with sensible amounts'
  return p.protein < day.protein * SHARE[slot] * leastProtein ? 'has too little protein' : null
}

// Library meals this person can have, their favourites first
function libraryFor(slot, a, day) {
  const loved = (m) => (a.foods.some((x) => LOVED[x]?.test(m.name)) ? 1 : 0)
  return MEALS.filter((m) => m.slot === slot && !mealProblem(m, a, day, 0.5)).sort((x, y) => loved(y) - loved(x))
}

module.exports = { SHARE, SLOTS, plate, amount, mealProblem, libraryFor }
