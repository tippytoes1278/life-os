// node test/jack.test.js : what happens with good, bad and broken AI answers, and with changes from the chat. No database, no real AI.
process.env.SUPABASE_URL ||= 'http://localhost:1'; process.env.ANTHROPIC_API_KEY = 'test'
const assert = require('assert'), ai = require('../src/lib/ai')
let answers = [], asked = []
ai.generateText = async (p) => { asked.push(p); const x = answers.shift(); if (x instanceof Error) throw x; return typeof x === 'string' ? x : JSON.stringify(x) }
const { clean } = require('../src/lib/setup/limits')
const { buildPlan, weekFor } = require('../src/lib/setup/build')
const { writeContent, writeRecipe } = require('../src/lib/setup/jack')
const { applyChange } = require('../src/lib/setup/change')
const { planRules } = require('../src/lib/setup/chatRules')
const { MEALS } = require('../src/lib/setup/library')

const person = (more) => clean({ name: 'Dev', age: 27, sex: 'Man', cm: 174, now: 78, diet: 'Veg + eggs', goal: 'Lose fat', target: 72, months: 6, area: 'Studies', areaGoal: 'Pass the exam', days: 3, place: 'Gym', foods: ['Paneer'], ...more })
const lib = (name) => MEALS.find((m) => m.name === name)
const own = (m, name) => ({ ...lib(m), name })
const good = (a) => ({ meals: [own('Masala egg bhurji on toast', 'Dev’s bhurji'), own('Rajma rice with curd', 'Smoky rajma'), own('Crisp chickpea rice bowl', 'Chole crunch'), own('Yogurt, fruit and seeds', 'Seed pot'), own('Paneer tikka rice bowl', 'Paneer char'), own('Egg curry and rice', 'Dhaba curry')], week: weekFor(a).map((s, i) => ({ ...s, label: `Day ${i + 1} power` })), acts: ['One past paper', 'Mark it', 'Plan tomorrow'], mission: 'One past paper before lunch.' })

;(async () => {
  const a = person(), run = async (...list) => { answers = list; asked = []; const c = await writeContent(a); return { c, p: buildPlan(a, c), calls: asked.length } }
  let r = await run(good(a))
  assert(r.calls === 1 && r.c.by === 'jack' && r.p.meals[3].name === 'Paneer char' && r.p.meals[3].swap.name === 'Dhaba curry' && r.p.sessions[0].label === 'Day 1 power' && r.p.area.acts[0] === 'One past paper')
  assert(!/Dev/.test(asked[0].messages[0].content), 'the name is not sent')
  // one broken meal and a broken week: asked once more, for those only
  const bad = good(a); bad.meals[4] = own('Lemon chicken rice bowl', 'Chicken bowl'); bad.meals[4].slot = 'Dinner'; bad.week[0].exercises[0].name = 'Barbell Bench Press'
  r = await run(bad, { meals: [own('Garlic tofu fried rice', 'Wok tofu')], week: good(a).week })
  assert(r.calls === 2 && r.p.meals[3].name === 'Dhaba curry' && r.p.meals[3].swap.name === 'Wok tofu' && r.p.sessions[0].label === 'Day 1 power')
  assert(/Chicken bowl.*not on this person's food list/.test(asked[1].messages[2].content) && /Barbell/.test(asked[1].messages[2].content))
  // stays broken, nonsense, and no answer at all: the library fills in
  for (const list of [[bad, bad], ['sorry', 'no'], [{}, {}], [{ meals: 'x', week: 7, acts: [1] }, { meals: [null, 5], week: [null] }], [new Error('down')]]) {
    r = await run(...list); assert(r.p.meals.length === 4 && r.p.sessions.length === 5, JSON.stringify(list).slice(0, 80)); assert(!/Chicken|Barbell/.test(JSON.stringify(r.p)))
  }
  const diet = good(a); diet.acts = ['Skip lunch', 'Weigh yourself', 'Plan']; r = await run(diet); assert(r.p.area.acts[0].startsWith('Two 40'))
  // someone with another allergy: the AI is never asked
  answers = []; asked = []; await writeContent(person({ allergy: ['Another allergy'] })); assert.equal(asked.length, 0)
  const teen = person({ age: 15, parentOk: true }); answers = [good(teen)]; asked = []; await writeContent(teen); assert(!/Lose fat|72 kg/.test(asked[0].messages[0].content))

  // Recipes for meals that only have portions
  answers = [{ minutes: 15, steps: ['Mix.', 'Chill overnight.'] }]; assert.equal((await writeRecipe('Oats pot', [['Oats', '50 g']], '')).steps.length, 2)
  answers = ['{}']; await assert.rejects(writeRecipe('X', [['Oats', '1']], ''))

  // Changes from the chat
  const live = { answers: a, content: buildPlan(a, { ...(await run(good(a))).c }).content }, ch = (c, l = live) => applyChange(c, l)
  let x = ch({ kind: 'meal', meal: own('Spinach masoor dal and rice', 'Green dal bowl') }); assert.deepEqual(x.rows, [{ what: 'Dinner', from: 'Paneer char', to: 'Green dal bowl' }])
  assert(ch({ kind: 'meal', meal: { ...own('Lemon chicken rice bowl', 'Chicken'), slot: 'Dinner' } }).problem)
  assert.equal(ch({ kind: 'swap', slot: 'Dinner' }).rows[0].to, 'Dhaba curry'); assert(ch({ kind: 'swap', slot: 'Brunch' }).problem)
  x = ch({ kind: 'answers', set: { days: 5 } }); assert.equal(x.rows[0].to, '5 days a week'); assert.equal(buildPlan(x.draft.answers, x.draft.content).rotation.lifts.length, 5)
  x = ch({ kind: 'answers', set: { target: 50, months: 1 } }); assert(/underweight/.test(x.reply) && x.rows.length, 'warns, and offers the safe goal')
  x = ch({ kind: 'answers', set: { target: 70, months: 1 } }); assert(/a week is safe/.test(x.reply)); assert(x.draft.answers.months > 3)
  x = ch({ kind: 'answers', set: { allergyAdd: ['Lactose'], injuryAdd: 'Knee', allergy: [], health: [], age: 40, doctorOk: true, setup: 0 } })
  assert(x.draft.answers.allergy.includes('Lactose') && x.draft.answers.injury.includes('Knee') && x.draft.answers.age === 27 && !x.draft.answers.doctorOk); assert(!/Paneer|curd|Leg Press/i.test(JSON.stringify(buildPlan(x.draft.answers, x.draft.content).portions) + JSON.stringify(x.draft.content.week)))
  const hurt = { answers: x.draft.answers, content: x.draft.content }; assert(ch({ kind: 'answers', set: { allergy: ['None'], injury: ['None'] } }, hurt).problem, 'allergies can’t be taken away here')
  assert(ch({ kind: 'exercise', from: 'Leg Press', to: 'Leg Extensions' }).rows[0].what === 'Exercises'); assert(ch({ kind: 'exercise', from: 'Leg Press', to: 'Barbell Squat' }).problem)
  assert(ch({ kind: 'acts', acts: ['Read', 'Skip dinner', 'Rest now'] }).problem); assert.equal(ch({ kind: 'acts', acts: ['Read ten pages', 'Write a page', 'Tidy the desk'] }).rows[0].what, 'Studies steps')
  for (const odd of [{}, { kind: 'x' }, { kind: 'answers' }, { kind: 'answers', set: { days: 99 } }, { kind: 'meal' }, { kind: 'acts', acts: 4 }]) assert(ch(odd).problem, JSON.stringify(odd))
  const young = { answers: teen, content: buildPlan(teen).content }
  for (const set of [{ goal: 'Lose fat' }, { target: 50 }, { goal: ['Lose fat'], target: 60 }]) assert(/don’t plan weight loss/.test(ch({ kind: 'answers', set }, young).refuse))
  assert(ch({ kind: 'answers', set: { place: 'Gym' } }, young).refuse)
  const rules = planRules(buildPlan(teen), teen); assert(!/target in kg/.test(rules))
  assert(/cannot change the plan/.test(planRules({ meals: [{ name: 'Secret pie' }], portions: { 'Secret pie': { items: [] } } }, {})))
  console.log('all passed')
})().catch((e) => { console.error(e); process.exit(1) })
