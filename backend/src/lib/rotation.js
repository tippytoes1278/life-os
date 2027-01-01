// Which session comes next. He trains on whatever day suits him, so nothing is tied to weekdays, except days the
// gym is closed. The sessions and their order come from the personal plan (lib/plan.js); a finished session is
// recognised by its label, which is saved as the log's notes.
const { supabase } = require('./supabase')
const { istDateStr } = require('./time')
const { getPlan } = require('./plan')

const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
const isClosed = (date, { closed }) => closed.includes(new Date(`${date}T12:00:00Z`).getUTCDay())
const idOf = (log, sessions) => sessions.find((p) => p.id !== 'rest' && p.label === log.notes)?.id || (log.type === 'Cardio' ? 'cardio' : null)

// history: session ids, oldest first. The weights session he did longest ago is next, so picking one out of
// order never loses another. A session set to follow another (`after`) comes straight after it, unless he moved on.
function nextId(history, date, { lifts, after, from, instead }) {
  const follow = after[history[history.length - 1]]
  if (follow) return from[follow] && date < from[follow] ? instead[follow] : follow
  return lifts.reduce((best, id) => (history.lastIndexOf(id) < history.lastIndexOf(best) ? id : best))
}

// logs: fitness_logs rows, any order. { done: today's session or null, upcoming: the next six if he trains every open day }
function schedule(logs, { sessions, rotation }, date = istDateStr()) {
  const rows = logs.map((l) => ({ id: idOf(l, sessions), at: l.logged_at, day: istDateStr(new Date(l.logged_at)) })).filter((r) => r.id && r.day <= date).sort((a, b) => (a.at < b.at ? -1 : 1))
  const today = rows.filter((r) => r.day === date).map((r) => r.id)
  const done = today.find((id) => id === 'hiit') || today.find((id) => rotation.lifts.includes(id)) || today[0] || null
  const history = rows.map((r) => r.id), upcoming = []
  let day = done ? addDays(date, 1) : date
  while (upcoming.length < 6) {
    if (!isClosed(day, rotation)) { const id = nextId(history, day, rotation); upcoming.push(id); history.push(id) }
    day = addDays(day, 1)
  }
  return { date, done, upcoming }
}

async function getSchedule(date = istDateStr()) {
  const [plan, { data, error }] = await Promise.all([
    getPlan(),
    supabase.from('fitness_logs').select('type,notes,logged_at').neq('type', 'Rest').order('logged_at', { ascending: false }).limit(60),
  ])
  if (error) throw new Error(error.message)
  return schedule(data, plan, date)
}

// The day's training in words, for the story and the chat
const planLabel = (s, { sessions, rotation }) => sessions.find((p) => p.id === (s.done || (isClosed(s.date, rotation) ? 'rest' : s.upcoming[0])))?.label || 'Rest'
const planFor = (date) => Promise.all([getSchedule(date), getPlan()]).then(([s, plan]) => planLabel(s, plan))

module.exports = { schedule, getSchedule, planFor, planLabel }
