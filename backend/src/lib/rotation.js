// Which session comes next. He trains on whatever day suits him, so nothing is tied to weekdays,
// except Sunday: the gym is closed. Ids and labels match PLANS in frontend workoutTemplates.js;
// a finished session is recognised by its label, which is saved as the log's notes.
const { supabase } = require('./supabase')
const { istDateStr } = require('./time')

const LIFTS = ['chest', 'back', 'legs', 'shape']
const LABELS = { chest: 'Chest day', back: 'Back day', legs: 'Legs day', shape: 'Shape day', cardio: 'Easy cardio', hiit: 'HIIT', rest: 'Rest' }
const HIIT_FROM = '2027-01-23' // easy cardio takes its place until then

const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
const isSunday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay() === 0
const idOf = (log) => Object.keys(LABELS).find((id) => id !== 'rest' && LABELS[id] === log.notes) || (log.type === 'Cardio' ? 'cardio' : null)

// history: session ids, oldest first. The weights session he did longest ago is next, so picking one out of
// order never loses another. Cardio comes after legs, HIIT after the shape day, unless he already did some or moved on.
function nextId(history, date) {
  const last = history[history.length - 1]
  if (last === 'legs') return 'cardio'
  if (last === 'shape') return date >= HIIT_FROM ? 'hiit' : 'cardio'
  return LIFTS.reduce((best, id) => (history.lastIndexOf(id) < history.lastIndexOf(best) ? id : best))
}

// logs: fitness_logs rows, any order. { done: today's session or null, upcoming: the next six if he trains every day but Sunday }
function schedule(logs, date = istDateStr()) {
  const rows = logs.map((l) => ({ id: idOf(l), at: l.logged_at, day: istDateStr(new Date(l.logged_at)) })).filter((r) => r.id && r.day <= date).sort((a, b) => (a.at < b.at ? -1 : 1))
  const today = rows.filter((r) => r.day === date).map((r) => r.id)
  const done = today.find((id) => id === 'hiit') || today.find((id) => LIFTS.includes(id)) || today[0] || null
  const history = rows.map((r) => r.id), upcoming = []
  let day = done ? addDays(date, 1) : date
  while (upcoming.length < 6) {
    if (!isSunday(day)) { const id = nextId(history, day); upcoming.push(id); history.push(id) }
    day = addDays(day, 1)
  }
  return { date, done, upcoming }
}

async function getSchedule(date = istDateStr()) {
  const { data, error } = await supabase.from('fitness_logs').select('type,notes,logged_at').neq('type', 'Rest').order('logged_at', { ascending: false }).limit(60)
  if (error) throw new Error(error.message)
  return schedule(data, date)
}

// The day's training in words, for the story and the chat
const planLabel = (s) => LABELS[s.done || (isSunday(s.date) ? 'rest' : s.upcoming[0])]
const planFor = (date) => getSchedule(date).then(planLabel)

module.exports = { schedule, getSchedule, planFor, planLabel }
