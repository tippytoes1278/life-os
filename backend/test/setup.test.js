// node test/setup.test.js : the fixed limits and the plan builder, for every kind of person. No database, no AI.
process.env.SUPABASE_URL ||= 'http://localhost:1'
const assert = require('assert')
const { clean, limit, numbers } = require('../src/lib/setup/limits')
const { buildPlan, weekProblem, allowedMoves } = require('../src/lib/setup/build')
const { forbiddenWord, FOODS } = require('../src/lib/setup/foods')
const { mealProblem } = require('../src/lib/setup/meals')

const base = { name: 'Dev', age: 27, sex: 'Man', cm: 174, now: 78, diet: 'Veg + eggs', goal: 'Lose fat', target: 72, months: 6, area: 'Studies', days: 4, place: 'Gym' }
const person = (more) => clean({ ...base, ...more })
let n = 0
const problems = {}
const note = (k, v) => { (problems[k] ||= []).push(v) }

// 1. Everyone the limits allow gets a plan that fits them
const bodies = [[150, 45, 'Woman'], [158, 60, 'Woman'], [165, 90, 'Woman'], [174, 66, 'Man'], [174, 78, 'Man'], [190, 110, 'Man']]
for (const [cm, now, sex] of bodies) for (const diet of ['Vegetarian', 'Veg + eggs', 'Vegan', 'Eat everything']) for (const allergy of [[], ['Nuts'], ['Lactose'], ['Gluten'], ['Soy'], ['Egg'], ['Lactose', 'Gluten', 'Soy', 'Nuts', 'Egg']])
  for (const injury of [[], ['Shoulder'], ['Knee'], ['Lower back'], ['Wrist'], ['Shoulder', 'Knee', 'Lower back', 'Wrist']]) for (const goal of ['Lose fat', 'Build muscle', 'Get fit']) for (const place of ['Gym', 'Home']) {
    const days = 2 + (n % 4)
    let a = person({ cm, now, sex, diet, allergy, injury, goal, place, days, target: goal === 'Lose fat' ? now - 3 : now + 2, months: 12, trainStyle: ['Heavy and simple', 'Fast and sweaty', 'Bit of both'][n % 3] })
    const L = limit(a)
    if (L) { a = person({ ...a, ...L.fix }); assert(!limit(a), 'the offered goal must pass') }
    n++
    const p = buildPlan(a), want = numbers(a), id = [cm, now, sex, diet, allergy, injury, a.goal, place].join('/')
    if (p.meals.length !== 4) note('meals missing', `${id} ${p.meals.map((m) => m.category)}`)
    else if (Math.abs(p.targets.calories - want.kcal) > 120) note('calories off', `${id} ${p.targets.calories} for ${want.kcal}`)
    else if (p.targets.protein < 1.2 * Math.min(now, 25 * (cm / 100) ** 2)) note('protein low', `${id} ${p.targets.protein} for ${want.protein}`)
    if (weekProblem(p.content.week, a)) note('week', `${id} ${weekProblem(p.content.week, a)}`)
    for (const [name, r] of Object.entries(p.recipes)) if (forbiddenWord([name, ...r.steps].join(' . '), a)) note('forbidden', id + name)
    for (const s of p.sessions) for (const e of s.exercises) if (p.avoid.includes(e.name)) note('injury', id + e.name)
  }
console.log(n, 'people planned')

// 2. No unsafe goal gets past, and every offered goal is safe
let goals = 0
for (const [cm, now, sex] of bodies) for (const age of [18, 35, 69]) for (const goal of ['Lose fat', 'Build muscle']) for (let target = 35; target <= 130; target += 5) for (const months of [1, 2, 4, 8, 12]) {
  const a = person({ cm, now, sex, age, goal, target, months }), L = limit(a); goals++
  const perWeek = Math.abs(now - target) / (months * 4.345)
  if (!L) { assert(perWeek <= 0.55 && (goal !== 'Lose fat' || target >= 18.5 * (cm / 100) ** 2), 'LEAK ' + JSON.stringify(a)); buildPlan(a) }
  else { assert(!limit(person({ ...a, ...L.fix })), 'BAD FIX ' + JSON.stringify([a, L])); assert.throws(() => buildPlan(a)) }
}
console.log(goals, 'goals checked')

// 3. Under 18 and health conditions: no numbers, no cut, and the parts that must wait do wait
const teen = person({ age: 15, goal: 'Lose fat', days: 5 }), tp = buildPlan(teen)
assert(teen.goal[0] === 'Get fit' && !teen.target && !tp.targets && !tp.proteinPoint && tp.meals.length === 4 && tp.rotation.lifts[0] === 'rest' && tp.setup.hold.train === 'parent')
const ok = buildPlan({ ...teen, parentOk: true }); assert(ok.rotation.lifts.length === 3 && ok.sessions.every((s) => s.exercises.every((e) => !/DB|Cable|Press|Lat pull/.test(e.name))))
assert(ok.avoid.includes('Leg Press'))
const sick = person({ health: ['heart'] }), sp = buildPlan(sick); assert(!sp.meals.length && sp.rotation.lifts[0] === 'rest' && !sp.targets)
const cleared = buildPlan({ ...sick, doctorOk: true }); assert(cleared.meals.length === 4 && cleared.rotation.lifts.length === 4 && !cleared.targets)
assert(!buildPlan(person({ allergy: ['Another allergy'] })).meals.length); assert(buildPlan(person({ injury: ['Another injury'] })).rotation.lifts[0] === 'rest')
assert(buildPlan(person({ age: 72 })).setup.hold.train === 'doctor')
for (const bad of [{ age: 12 }, { age: '' }, { now: 5 }, { sex: 'x' }, { days: 9 }, { area: 'Nope' }, { diet: null }, { area: 'Something else' }, { target: undefined }]) assert.throws(() => person(bad), (e) => e.plain)

// 4. What the AI writes is checked
const a = person({ diet: 'Vegetarian', allergy: ['Nuts', 'Gluten'] }), day = numbers(a)
const meal = { slot: 'Dinner', name: 'Chilli paneer bowl', minutes: 25, items: { paneer: 120, capsicum: 100, onion: 60, rice: 60, oil: 6 }, steps: ['Cook the rice.', 'Fry the paneer, capsicum and onion in the oil.'] }
assert.equal(mealProblem(meal, a, day), null)
for (const change of [{ items: { ...meal.items, chicken: 100 } }, { items: { ...meal.items, peanut: 10 } }, { items: { unicorn: 5, paneer: 9 } }, { steps: ['Cook the rice.', 'Add soy sauce.'] }, { steps: ['Cook the rice.', 'Top with cashews.'] }, { steps: ['Cook the rice.', 'Add the tofu.'] },
  { name: 'Chicken bowl' }, { slot: 'Brunch' }, { items: { rice: 100, oil: 5 } }, { minutes: 500 }, { steps: 'x' }, { items: null }]) assert(mealProblem({ ...meal, ...change }, a, day), JSON.stringify(change))
const hurt = person({ injury: ['Knee'], days: 2 })
assert(weekProblem([{ label: 'One', exercises: [{ name: 'Leg Press', sets: 3, low: 8, high: 10 }] }, { label: 'Two', exercises: [] }], hurt))
assert(!allowedMoves(hurt).some((m) => m.name === 'Leg Press'))
// a new injury trades only what it must
const before = buildPlan(person({})), after = buildPlan(person({ injury: ['Knee'] }), before.content)
assert.deepEqual(before.content.week.map((s) => s.label), after.content.week.map((s) => s.label)); assert(!JSON.stringify(after.content.week).includes('Leg Press'))

for (const [k, v] of Object.entries(problems)) console.log('PROBLEM', k, v.length, v.slice(0, 6))
assert.equal(Object.keys(problems).length, 0)
console.log('all passed')
