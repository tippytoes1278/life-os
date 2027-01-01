// The fixed limits. They run in code before any plan is made and again when it goes live, so nobody can talk Jack past
// them. Cautious values in common use; a dietitian should check them before the app is sold.
const { DIETS, ALLERGIES, some } = require('./foods')

const HEALTH = ['heart', 'chest', 'long', 'meds', 'preg', 'eat']
const INJURIES = ['Shoulder', 'Knee', 'Lower back', 'Wrist']
const OTHER_ALLERGY = 'Another allergy', OTHER_INJURY = 'Another injury' // can't be checked by code, so they hold that part back
const GOALS = ['Lose fat', 'Build muscle', 'Get fit']
const STYLES = ['Heavy and simple', 'Fast and sweaty', 'Bit of both']
const TONES = ['Supportive', 'Balanced', 'Tough love']
const AREAS = ['Business', 'Studies', 'Work', 'Money', 'Relationships', 'Creative', 'Something else']
const MINDS = { Calm: 'Two minutes of slow breathing', Focus: 'First hour with no phone', 'Better sleep': 'Lights out at the same time', Confidence: 'Write down one thing I did well' }
const MIN_AGE = 13, ADULT = 18, CHECK_AGE = 70
const WEEKS = 4.345 // in a month

const text = (v, n) => String(v ?? '').replace(/[\s<>{}]+/g, ' ').trim().slice(0, n)
const one = (v, list) => [].concat(v ?? []).find((x) => list.includes(x))
const many = (v, list) => [...new Set([].concat(v ?? []))].filter((x) => list.includes(x))
const within = (n) => `${n} month${n > 1 ? 's' : ''}`

// Only known answers get through, in the shape the rest of the app reads. Throws a plain sentence when one is missing.
function clean(raw = {}) {
  const need = (v, what) => { if (v === undefined || v === '' || Number.isNaN(v)) throw Object.assign(new Error(what), { plain: true }); return v }
  const num = (v, lo, hi, what) => { const n = Number(v); return need(v != null && v !== '' && n >= lo && n <= hi ? n : undefined, what) }
  const a = {
    setup: true,
    name: need(text(raw.name, 40), 'Tell Jack your name.'),
    age: Math.floor(num(raw.age, MIN_AGE, 100, `Life OS is for people aged ${MIN_AGE} to 100.`)),
    sex: need(one(raw.sex, ['Man', 'Woman']), 'Choose how to work out your energy needs.'),
    cm: num(raw.cm, 120, 230, 'Check your height.'),
    now: num(raw.now, 30, 250, 'Check your weight.'),
    health: many(raw.health, HEALTH),
    diet: [need(one(raw.diet, Object.keys(DIETS)), 'Choose how you eat.')],
    foods: many(raw.foods, LOVES),
    allergy: many(raw.allergy, [...ALLERGIES, OTHER_ALLERGY]),
    injury: many(raw.injury, [...INJURIES, OTHER_INJURY]),
    goal: [need(one(raw.goal, GOALS), 'Choose a goal.')],
    months: Math.round(num(raw.months ?? 6, 1, 12, 'Choose 1 to 12 months.')),
    trainStyle: [one(raw.trainStyle, STYLES) || STYLES[2]],
    place: [one(raw.place, ['Gym', 'Home']) || 'Home'],
    days: Math.round(num(raw.days ?? 3, 2, 5, 'Choose 2 to 5 training days.')),
    area: need(one(raw.area, AREAS), 'Choose your third area.'),
    areaOwn: text(raw.areaOwn, 24), areaGoal: text(raw.areaGoal, 40),
    mind: one(raw.mind, Object.keys(MINDS)) || 'Focus',
    style: [one(raw.style, TONES) || 'Balanced'],
    doctorOk: raw.doctorOk === true, parentOk: raw.parentOk === true,
  }
  if (a.area === 'Something else') need(a.areaOwn, 'Name your third area.')
  if (!a.allergy.length) a.allergy = ['None']
  if (!a.injury.length) a.injury = ['None']
  if (noNumbers(a)) { if (a.goal[0] === 'Lose fat') a.goal = ['Get fit'] } // never a cut, and no weight to aim for
  else if (a.goal[0] !== 'Get fit') a.target = num(raw.target, 25, 250, 'Choose a goal weight.')
  return a
}

const minor = (a) => a.age < ADULT
const noNumbers = (a) => minor(a) || a.health.length > 0
// What has to wait, and for whom: { food, train }, each 'doctor', 'parent', 'allergy' or null
function holds(a) {
  const doctor = a.health.length && !a.doctorOk
  return {
    food: a.allergy.includes(OTHER_ALLERGY) ? 'allergy' : doctor ? 'doctor' : null,
    train: doctor || ((a.age >= CHECK_AGE || a.injury.includes(OTHER_INJURY)) && !a.doctorOk) ? 'doctor' : minor(a) && !a.parentOk ? 'parent' : null,
  }
}

// Daily energy and protein. rest: what the body burns lying still (Mifflin-St Jeor); food never goes below it in a cut.
function numbers(a) {
  const goal = a.goal[0], days = trainingDays(a)
  const rest = 10 * a.now + 6.25 * a.cm - 5 * a.age + (a.sex === 'Man' ? 5 : -161), use = rest * (1.35 + 0.05 * days)
  const floor = Math.max(rest, a.sex === 'Man' ? 1500 : 1200)
  const raw = goal === 'Lose fat' ? Math.max(use - Math.min(500, use * 0.17), floor) : goal === 'Build muscle' ? use + 200 : use
  // grams per kilo of a healthy weight, but at most about a quarter of the day's energy: small days can't hold it
  const protein = Math.round(Math.min(Math.min(a.now, 25 * (a.cm / 100) ** 2) * (goal === 'Lose fat' ? 1.9 : 1.7), raw * 0.27 / 4))
  return { kcal: Math.round(raw / 10) * 10, protein, perWeek: Math.max(0, (goal === 'Lose fat' ? use - raw : raw - use) * 7 / 7700), minKg: Math.ceil(18.5 * (a.cm / 100) ** 2) }
}
const trainingDays = (a) => (minor(a) ? Math.min(a.days, 3) : a.days)

// Null when the goal is safe. Otherwise { title, why, fix }: fix is the nearest goal Jack will plan, with its button text.
function limit(a) {
  const goal = a.goal[0]
  if (noNumbers(a) || goal === 'Get fit') return null
  const { perWeek, minKg } = numbers(a), lose = goal === 'Lose fat', gap = Math.abs(a.now - a.target), perWeekText = perWeek.toFixed(1)
  const aim = (target, months) => ({ target, months, text: `Aim for ${target} kg in ${within(months)}` })
  const reach = (target) => {
    const months = Math.max(1, Math.ceil(Math.abs(a.now - target) / perWeek / WEEKS))
    if (months <= 12) return aim(target, months)
    const far = perWeek * 12 * WEEKS
    return aim(lose ? Math.ceil(a.now - far) : Math.floor(a.now + far), 12)
  }
  const fit = (t) => ({ goal: ['Get fit'], text: t })
  if (lose && perWeek < 0.05) return { title: 'I can’t cut your food safely', why: 'You already need little food. Less would leave you weak. Training will change how you look and feel.', fix: fit('Get fit instead') }
  if (lose && a.target < minKg) return { title: 'I won’t plan for that weight', why: `${a.target} kg is underweight for your height. It can cost you muscle, sleep and heart health. The lowest I’ll go is ${minKg} kg.`, fix: a.now > minKg ? reach(minKg) : { goal: ['Build muscle'], target: a.now + 2, months: 6, text: 'Build muscle instead' } }
  if (lose ? a.target >= a.now : a.target <= a.now) return { title: 'That goal points the other way', why: lose ? `You weigh ${a.now} kg, so losing fat needs a lower goal weight.` : `You weigh ${a.now} kg, so building muscle needs a higher goal weight.`, fix: fit('Get fit at this weight') }
  const need = gap / (a.months * WEEKS)
  if (need <= perWeek + 0.005) return null
  return { title: 'That’s too fast, so I won’t plan it', fix: reach(a.target), why: `${Math.round(gap * 10) / 10} kg in ${within(a.months)} is ${need.toFixed(1)} kg a week. ` + (lose
    ? `You’d lose muscle, feel awful and likely regain it. About ${perWeekText} kg a week is safe for you.`
    : `Most of that would be fat. Muscle comes at about ${perWeekText} kg a week.`) }
}

const LOVES = ['Paneer', 'Eggs', 'Chicken', 'Fish', 'Tofu', 'Rajma and chole', 'Dal', 'Oats', 'Chilla', 'Rice', 'Roti', 'Potatoes', 'Pasta', 'Yogurt', 'Fruit']

module.exports = { clean, limit, numbers, holds, noNumbers, minor, trainingDays, within, some, MINDS, AREAS, INJURIES, ALLERGIES, LOVES, STYLES, GOALS }
