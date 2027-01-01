// Changes asked for in the chat. Jack suggests one; this code works out what it does to the plan, runs the fixed limits
// and keeps it as a draft. Nothing changes until the person taps Change it.
const { clean, limit, numbers, noNumbers, minor } = require('./limits')
const { mealProblem, SLOTS } = require('./meals')
const { buildPlan, weekProblem, allowedMoves, diff } = require('./build')
const { tidyMeal, stepsFine, tidy } = require('./jack')

// What the chat may set. Taking away an allergy, an injury or a health answer is only possible in the setup itself.
const SET = ['days', 'place', 'trainStyle', 'goal', 'target', 'months', 'now', 'foods', 'diet', 'area', 'areaOwn', 'areaGoal', 'style', 'mind']
const NO_CUT = 'I don’t plan weight loss with you. Your plan feeds you properly and builds strength. Tell me what you want to be able to do, and we train for that.'

// live: { answers, content }. Resolves to { draft: { answers, content }, rows, reply? }, or { problem } for Jack to fix,
// or { refuse } with fixed words for the person.
function applyChange(change, live) {
  const was = clean(live.answers)
  let a = was, content = { ...live.content }, reply
  if (change.kind === 'meal') {
    const m = tidyMeal(change.meal), problem = mealProblem(m, a, numbers(a))
    if (problem) return { problem: `The meal ${problem}.` }
    content.meals = { ...content.meals, [m.slot]: [m, ...content.meals[m.slot].filter((x) => x.name !== m.name)].slice(0, 2) }
  } else if (change.kind === 'swap') {
    if (!SLOTS.includes(change.slot) || content.meals[change.slot].length < 2) return { problem: 'There is no second meal to swap in there.' }
    content.meals = { ...content.meals, [change.slot]: [...content.meals[change.slot]].reverse() }
  } else if (change.kind === 'exercise') {
    const to = allowedMoves(a).find((m) => m.name === change.to)
    if (!to) return { problem: `${tidy(change.to, 40)} is not on their exercise list.` }
    content.week = content.week.map((s) => ({ ...s, exercises: s.exercises.map((e) => (e.name === change.from ? { name: to.name, sets: e.sets, low: to.low, high: to.high } : e)) }))
    const problem = weekProblem(content.week, a)
    if (problem) return { problem: `${problem}.` }
  } else if (change.kind === 'acts') {
    const acts = (Array.isArray(change.acts) ? change.acts : []).map((s) => tidy(s, 80)), mission = tidy(change.mission, 100) || content.mission
    if (!stepsFine(acts, mission)) return { problem: 'The three steps must be short, different and not about food or weight.' }
    content = { ...content, acts, mission }
  } else if (change.kind === 'answers') {
    const set = Object.fromEntries(Object.entries(change.set || {}).filter(([k]) => SET.includes(k)))
    if (noNumbers(was) && (set.target !== undefined || [].concat(set.goal ?? []).includes('Lose fat'))) return { refuse: NO_CUT }
    if (minor(was) && [].concat(set.place ?? []).includes('Gym')) return { refuse: 'Until you’re 18 I keep your training to body weight and bands. They build plenty of strength.' }
    const more = (k, add) => [...was[k], ...[].concat(add ?? [])]
    try { a = clean({ ...was, ...set, allergy: more('allergy', change.set?.allergyAdd), injury: more('injury', change.set?.injuryAdd) }) } catch (e) { return { problem: e.message } }
    const over = limit(a)
    if (over) { // his warning, in fixed words, and the nearest goal that is safe
      const { text, ...fix } = over.fix
      a = clean({ ...a, ...fix }); reply = `${over.title}. ${over.why}`
      if (limit(a)) return { refuse: reply }
    }
    if (['trainStyle', 'place', 'days', 'goal'].some((k) => String(a[k]) !== String(was[k]))) content.week = null
  } else return { problem: 'That kind of change does not exist.' }
  const before = buildPlan(was, live.content), after = buildPlan(a, content)
  const rows = diff(before, after, was, a)
  return rows.length ? { draft: { answers: a, content: after.content }, rows, reply } : reply ? { refuse: reply } : { problem: 'That is already how the plan is.' }
}

module.exports = { applyChange }
