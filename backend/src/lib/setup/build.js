// Builds the whole personal plan from a person's answers and its content (meals, sessions and daily steps, from Jack or
// the library). The same answers and content always give the same plan, and nothing gets in that breaks a limit.
const { limit, numbers, holds, noNumbers, minor, trainingDays, some, MINDS } = require('./limits')
const { FOODS } = require('./foods')
const { SLOTS, plate, amount, mealProblem, libraryFor } = require('./meals')
const { MOVES, WEEK, WEEKS, PATTERNS } = require('./moves')
const { AREAS, areaName } = require('./areas')
const { EMPTY } = require('../plan')

const library = (a) => MOVES[minor(a) ? 'Home' : a.place[0]] // under 18: body weight and bands only
const suits = (a) => (m) => !m.no.some((i) => a.injury.includes(i))
const allMoves = (a) => Object.entries(library(a)).flatMap(([pattern, list]) => list.map((m) => ({ ...m, pattern })))
const allowedMoves = (a) => allMoves(a).filter(suits(a))

// A full, balanced week for anyone
function weekFor(a) {
  const style = a.trainStyle[0], careful = minor(a) || some(a.injury).length > 0
  return [...WEEKS[trainingDays(a)]].map((k) => {
    const [label, patterns] = WEEK[k], used = []
    const exercises = patterns.flatMap((p) => {
      const m = library(a)[p].find((x) => suits(a)(x) && !used.includes(x.name))
      if (!m) return []
      used.push(m.name)
      const big = ['squat', 'hinge', 'push', 'pull', 'row'].includes(p), e = { name: m.name, sets: m.sets, low: m.low, high: m.high }
      if (style === 'Heavy and simple' && big && !careful && a.place[0] === 'Gym') return [{ ...e, sets: 4, low: 6, high: 8 }]
      return style === 'Fast and sweaty' ? [{ ...e, low: Math.max(12, m.low), high: Math.max(15, m.high) }] : [e]
    })
    return { label, exercises }
  })
}

// What is wrong with a week of training for this person, or null
function weekProblem(week, a) {
  const ok = Object.fromEntries(allowedMoves(a).map((m) => [m.name, m.pattern])), seen = new Set(), labels = new Set()
  if (!Array.isArray(week) || week.length !== trainingDays(a)) return `needs exactly ${trainingDays(a)} sessions`
  for (const s of week) {
    const label = s?.label
    if (typeof label !== 'string' || label.length < 3 || label.length > 24 || labels.has(label) || /^(hiit|rest|easy cardio)$/i.test(label)) return 'every session needs its own short name'
    labels.add(label)
    if (!Array.isArray(s.exercises) || s.exercises.length < 3 || s.exercises.length > 6) return `${label} needs 3 to 6 exercises`
    if (new Set(s.exercises.map((e) => e?.name)).size !== s.exercises.length) return `${label} repeats an exercise`
    for (const e of s.exercises) {
      if (!ok[e?.name]) return `${e?.name} is not on this person's exercise list`
      const whole = [e.sets, e.low, e.high].every(Number.isInteger)
      if (!whole || e.sets < 2 || e.sets > (minor(a) ? 3 : 4) || e.low < (minor(a) ? 8 : 5) || e.high < e.low || e.high > 20) return `${e.name} has sets or reps outside the limits`
      seen.add(ok[e.name])
    }
  }
  for (const [what, list] of [['a push', ['push', 'shoulder']], ['a pull', ['pull', 'row']], ['legs', ['squat', 'hinge']]]) if (!list.some((p) => seen.has(p))) return `the week is missing ${what} exercise`
  return null
}

const today = (d) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10)
const plus = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)

// Keeps what still fits and fills the rest from the library: an old meal after a new allergy, old sessions after an injury
function fitContent(content, a) {
  const day = numbers(a), meals = {}
  for (const slot of SLOTS) {
    const own = (content.meals?.[slot] || []).filter((m) => m?.slot === slot && !mealProblem(m, a, day, 0.5)), names = own.map((m) => m.name)
    meals[slot] = [...own, ...libraryFor(slot, a, day).filter((m) => !names.includes(m.name))].slice(0, 2)
  }
  let week = content.week
  if (weekProblem(week, a)) {
    const old = week, fresh = weekFor(a), moves = Object.fromEntries(allMoves(a).map((m) => [m.name, m]))
    // Same number of sessions, in the same place: only trade the exercises that no longer suit
    const traded = Array.isArray(old) && old.length === fresh.length && old.every((s) => s.exercises.every((e) => moves[e.name])) && old.map((s) => {
      const names = s.exercises.map((e) => e.name)
      return { ...s, exercises: s.exercises.flatMap((e) => {
        if (suits(a)(moves[e.name])) return [e]
        const m = library(a)[moves[e.name].pattern].find((x) => suits(a)(x) && !names.includes(x.name))
        if (!m) return []
        names.push(m.name); return [{ name: m.name, sets: e.sets, low: m.low, high: m.high }]
      }) }
    })
    week = traded && !weekProblem(traded, a) ? traded : fresh
  }
  const acts = content.area === areaName(a) && content.acts?.length === 3 ? content.acts : AREAS[a.area].acts
  return { start: content.start || null, meals, week, acts, mission: content.area === areaName(a) && content.mission || AREAS[a.area].mission, area: areaName(a) }
}

function buildPlan(a, rawContent = {}, now = new Date()) {
  const over = limit(a)
  if (over) throw Object.assign(new Error(over.title), { limit: over })
  const content = fitContent(rawContent, a), day = numbers(a), hold = holds(a), quiet = noNumbers(a)
  const start = content.start || today(now)
  const meals = [], portions = {}, recipes = {}
  if (!hold.food) for (const slot of SLOTS) {
    const [first, second] = content.meals[slot].map((m) => plate(m, day))
    if (!first) continue
    const card = (p) => ({ name: p.name, calories: p.calories, protein: p.protein, carbs: p.carbs, fat: p.fat })
    for (const p of [first, second].filter(Boolean)) {
      portions[p.name] = { items: p.items.map(([k, g]) => [FOODS[k].name, amount(k, g)]) }
      recipes[p.name] = { minutes: p.minutes, steps: p.steps }
    }
    meals.push({ ...card(first), category: slot, ...(second && { swap: card(second) }) })
  }
  const total = (k) => meals.reduce((s, m) => s + m[k], 0)
  const patterns = Object.fromEntries(allMoves(a).map((m) => [m.name, m.pattern]))
  const lifts = hold.train ? [] : content.week.map((s, i) => ({ id: `s${i + 1}`, label: s.label, focus: s.exercises.slice(0, 2).map((e) => e.name).join(', '), type: PATTERNS[patterns[s.exercises[0].name]], notes: '', kind: 'lift', exercises: s.exercises }))
  const label = areaName(a), heavy = library(a)
  return {
    meals, portions, recipes,
    sessions: [...lifts, ...EMPTY.sessions.filter((s) => s.id === 'rest' || (s.id === 'cardio' && !hold.train))],
    rotation: { ...EMPTY.rotation, lifts: lifts.length ? lifts.map((s) => s.id) : ['rest'] },
    ramp: lifts.length ? { start, end: plus(start, 14), weeks: [
      { week: 1, until: plus(start, 7), pct: 0.8, sets: 2, chip: 'Week 1, lighter', text: 'Two sets each. Learn the moves and stop with plenty left.' },
      { week: 2, until: plus(start, 14), pct: 0.9, sets: 3, chip: 'Week 2, building', text: 'A little more. Keep two or three reps in the tank.' }] } : null,
    proteinPoint: quiet || !meals.length ? null : Math.round(total('protein') * 0.85),
    targets: quiet || !meals.length ? null : { calories: total('calories'), protein: total('protein'), carbs: total('carbs'), fat: total('fat'), perWeek: a.goal[0] === 'Get fit' ? 0 : Math.round(day.perWeek * 10) / 10 },
    area: { id: a.area, label, goal: a.areaGoal || null, acts: content.acts, mission: content.mission },
    avoid: Object.values(MOVES).flatMap((lib) => Object.values(lib).flat()).filter((m) => !suits(a)(m) || (minor(a) && !Object.values(heavy).flat().some((x) => x.name === m.name))).map((m) => m.name),
    setup: { hold, noNumbers: quiet, minor: minor(a), days: trainingDays(a) },
    story: { hero: hero(a, label, content), area: { label, acts: content.acts } },
    content: { ...content, start },
  }
}

// Who Jack is in this person's story. Nothing private goes in beyond what shapes the plot.
const hero = (a, label, { mission }) => `THE HERO: Jack. He is the avatar of the real person reading this, so the story mirrors their real life.
His three arenas are his mind, his body and ${label.toUpperCase()}${a.areaGoal ? ` (what he wants there: ${a.areaGoal.toLowerCase()})` : ''}. ${label} is his world: set scenes there. A typical mission in it: "${mission}"
Opening mood, for the first chapter only: ${AREAS[a.area].opening}
Nothing else is known about his work, family, past or struggles: never invent them.${noNumbers(a) ? '\nNever mention weight, calories, body size or dieting.' : ''}
His enemies are internal: distraction, doubt, and the day that gets away from him.`

// What changes between two plans, in words: [{ what, from, to }]
function diff(x, y, from, to) {
  const rows = [], row = (what, f, t) => rows.push({ what, from: f, to: t })
  for (const slot of SLOTS) {
    const was = x.meals.find((m) => m.category === slot)?.name, is = y.meals.find((m) => m.category === slot)?.name
    if (was !== is) row(slot, was || 'None', is || 'None')
  }
  if (x.setup.days !== y.setup.days) row('Training', `${x.setup.days} days a week`, `${y.setup.days} days a week`)
  const names = (p) => [...new Set(p.sessions.flatMap((s) => s.exercises.map((e) => e.name)))], X = names(x), Y = names(y)
  const gone = X.filter((n) => !Y.includes(n)), came = Y.filter((n) => !X.includes(n))
  if (x.setup.days === y.setup.days && (gone.length || came.length)) row('Exercises', gone.join(', ') || 'As before', came.join(', ') || 'Left out')
  else if (x.setup.days === y.setup.days && JSON.stringify(x.content.week) !== JSON.stringify(y.content.week)) row('Sets and reps', 'As before', 'Changed')
  if (x.targets && y.targets && x.targets.calories !== y.targets.calories) row('Daily food', `${x.targets.calories} kcal`, `${y.targets.calories} kcal`)
  const goal = (a) => (a.target ? `${a.goal[0]}, ${a.target} kg in ${a.months} month${a.months > 1 ? 's' : ''}` : a.goal[0])
  if (goal(from) !== goal(to)) row('Goal', goal(from), goal(to))
  if (x.area.label !== y.area.label) row('Third area', x.area.label, y.area.label)
  else if (x.area.acts.join() !== y.area.acts.join()) row(`${y.area.label} steps`, x.area.acts.join(', '), y.area.acts.join(', '))
  if (from.now !== to.now) row('Your weight', `${from.now} kg`, `${to.now} kg`)
  if (from.trainStyle[0] !== to.trainStyle[0]) row('Training style', from.trainStyle[0], to.trainStyle[0])
  if (from.place[0] !== to.place[0]) row('Where you train', from.place[0], to.place[0])
  if (from.mind !== to.mind) row('Daily mind habit', MINDS[from.mind], MINDS[to.mind])
  if (from.foods.join() !== to.foods.join()) row('Foods you like', from.foods.join(', ') || 'None chosen', to.foods.join(', ') || 'None chosen')
  if (from.style[0] !== to.style[0]) row('How Jack talks', from.style[0], to.style[0])
  const more = (k) => to[k].filter((i) => i !== 'None' && !from[k].includes(i))
  if (more('allergy').length) row('Never in your food', 'As before', more('allergy').join(', '))
  if (more('injury').length) row('Protect', 'As before', more('injury').join(', '))
  return rows
}

module.exports = { buildPlan, fitContent, weekFor, weekProblem, allowedMoves, diff }
