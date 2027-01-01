// What Jack knows about the plan in the chat, and how he opens a recipe or suggests a change to it
const { MEAL_RULES, MEAL_SHAPE } = require('./jack')
const { allowedMoves } = require('./build')
const { numbers, noNumbers, holds, STYLES, GOALS, LOVES, AREAS, MINDS } = require('./limits')
const { SHARE, SLOTS } = require('./meals')

function planRules(plan, a) {
  const names = plan.meals.flatMap((m) => [m.name, m.swap?.name]).filter((n) => n && plan.portions[n]?.items)
  const mine = !!plan.content && !!a.setup
  const lines = [
    `HOW TO REPLY: JSON only, {"reply":"your words","change":null}. The word limit is for "reply".`,
    names.length && `RECIPES: when they want to cook or ask how a meal is made, set "change" to {"kind":"recipe","meal":"exact name"} and say one line; the app shows the full recipe with their amounts, so never write it out yourself. Meals: ${names.join('; ')}.`,
  ]
  if (!mine) return [...lines, 'You cannot change the plan itself from this chat. If they ask you to, say so.'].filter(Boolean).join('\n')
  const day = numbers(a), quiet = noNumbers(a), wait = holds(a)
  return [...lines,
    `CHANGING THE PLAN: you are their coach, so you decide how to meet what they ask for. Set "change" to one of the shapes below only when they ask for something different or clearly need it. The app then shows old and new with a button, and nothing changes until they tap it, so say "here is what I'd change", never "done". The app checks fixed safety limits you cannot override: never promise a result, and never argue for a faster or lower goal.
{"kind":"meal","meal":${MEAL_SHAPE}} for a new dish in one slot (Breakfast, Lunch, Snack or Dinner)
{"kind":"swap","slot":"Dinner"} to make the second choice the main one
{"kind":"exercise","from":"name in the plan","to":"allowed name"}
{"kind":"acts","acts":["three","tiny","steps"],"mission":"one line"} for the daily steps in ${plan.area.label}
{"kind":"answers","set":{...}} with any of: days 2 to 5; place Gym or Home; trainStyle ${STYLES.join(' / ')}; diet Vegetarian / Veg + eggs / Vegan / Eat everything; foods (full list, from ${LOVES.join(', ')}); allergyAdd Nuts / Lactose / Gluten / Soy / Egg; injuryAdd Shoulder / Knee / Lower back / Wrist; area ${AREAS.join(' / ')} (areaOwn names "Something else"); areaGoal; style Supportive / Balanced / Tough love; mind ${Object.keys(MINDS).join(' / ')}${quiet ? '' : `; goal ${GOALS.join(' / ')} with target in kg and months 1 to 12; now, their weight today`}.
A new allergy or injury they mention always gets allergyAdd or injuryAdd. Removing one, or anything about their health or age, is only possible under You, "Change my setup": tell them that.`,
    wait.food ? 'Their food plan is waiting for a doctor or dietitian: do not suggest meals.' : `THE FOOD PLAN: ${plan.meals.map((m) => `${m.category}: ${m.name}${m.swap ? ` (second choice: ${m.swap.name})` : ''}`).join('; ')}. Size for a new dish: ${SLOTS.map((s) => `${s} ${Math.round(day.kcal * SHARE[s])} kcal, ${Math.round(day.protein * SHARE[s])} g protein`).join('; ')}.\n${MEAL_RULES(a)}`,
    wait.train ? `Training is waiting for a ${wait.train}\u2019s yes: do not suggest exercise beyond easy walking.` : `THE TRAINING PLAN: ${plan.sessions.filter((s) => s.kind === 'lift').map((s) => `${s.label}: ${s.exercises.map((e) => e.name).join(', ')}`).join('; ')}.\nAllowed exercises: ${allowedMoves(a).map((m) => m.name).join(', ')}.`,
    `THEIR THREE DAILY STEPS: ${plan.area.acts.join('; ')}.`,
  ].filter(Boolean).join('\n')
}

module.exports = { planRules }
