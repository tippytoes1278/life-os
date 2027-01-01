// Rules for the Today screen. What changed, why, and the one thing to do next.
// Plain functions so the same logs always give the same answer (no AI needed for any of this).
import { readSchedule } from '../../lib/schedule'
import { minutesFor } from '../fitness-log/planSession'

const fmt = (n) => (Math.round(n * 10) / 10).toFixed(1)

// The one next action. Order matters: start the day, train, bank it with food, shut down.
export function nextAction(t, hour = new Date().getHours()) {
  const plan = readSchedule().plan
  if (!t.morning && hour < 17) return { id: 'morning', label: 'Start morning check-in', hint: 'Four quick questions, about a minute' }
  if (plan && plan.kind !== 'rest' && !t.trained && hour < 21)
    return { id: 'train', label: `Open ${plan.label}`, hint: plan.kind === 'lift' ? `${plan.exercises.length} exercises, about ${minutesFor(plan)} min` : `${plan.duration} min` }
  if (t.trained && t.meals === 0) return { id: 'fuel', label: 'Log what you ate', hint: "Banks today's workout into Jack's body" }
  if (hour >= 19 && !t.evening) return { id: 'evening', label: 'Evening check-in', hint: 'Wins, rating, then phone down by 9:45pm' }
  if (t.meals === 0 && hour >= 10) return { id: 'fuel', label: 'Log your first meal', hint: 'Jack needs fuel data to change shape' }
  if (!t.evening) return { id: 'evening', label: 'Evening check-in', hint: 'Close the day when you are done' }
  return { id: 'story', label: "Read today's chapter", hint: 'Everything is logged. Nice work.' }
}

// Today's events, each with the rule behind it. Keys let us spot what's new since the last visit.
export function events(t, p) {
  const out = []
  if (t.morning) out.push({ key: 'morning', tone: 'good', title: 'Morning check-in done', detail: "+1 lifestyle point, and today's chapter is unlocked." })
  if (t.weight && p) {
    const since = p.baseline.weight ? `${t.weight - p.baseline.weight > 0 ? '+' : ''}${fmt(t.weight - p.baseline.weight)} kg since Day 1 (${p.baseline.weight} kg).` : ''
    out.push({ key: `weight-${t.weight}`, tone: 'info', title: `Weighed in at ${t.weight} kg`, detail: `${since} Jack's body fat follows the average of your last 3 weigh-ins, not one day.` })
  }
  if (t.trained) out.push({ key: 'train', tone: 'good', title: `Training earned${t.session ? `: ${t.session}` : ''}`, detail: '+2 gym points, counted straight away.' })
  if (t.trained && t.meals === 0) out.push({ key: 'pending', tone: 'pending', title: 'Physique update pending', detail: "No food logged today, so this workout's body change is waiting. Log your meals and it's banked." })
  if (t.trained && t.meals > 0) out.push({ key: 'banked', tone: 'good', title: 'Workout banked into muscle', detail: 'Training plus food logged today: muscle +0.8.' })
  if (t.meals > 0) out.push({ key: `fuel-${t.meals}`, tone: 'info', title: `Fuel: ${t.calories} of ${t.kcalTarget} kcal`, detail: `${t.meals} meal${t.meals === 1 ? '' : 's'}, ${t.protein} g protein. Full days 15% over target add a little body fat; on-target days take a little off.` })
  if (t.evening) out.push({ key: 'evening', tone: 'good', title: t.shutdownOnTime ? `Shut down at ${t.evening_at}` : `Evening check-in at ${t.evening_at}`, detail: t.shutdownOnTime ? "+2 lifestyle points. Tomorrow's chapter opens the moment you wake." : '+1 lifestyle point. Before 9:45pm earns the bonus.' })
  return out
}

// What Jack says, in his voice. Short, tied to the latest real thing.
export function reaction(t, hour = new Date().getHours()) {
  if (t.evening) return t.shutdownOnTime ? 'Lights out on time. Tomorrow starts strong.' : 'Logged. Earlier tomorrow, yeah?'
  if (t.trained && t.meals === 0) return 'Good session. Feed me and it counts.'
  if (t.trained) return "That one's in the muscle bank."
  if (t.morning) return hour < 12 ? 'Up and logged. What are we hitting first?' : "Morning's in. Let's not waste the afternoon."
  if (hour < 12) return "Morning. I'm ready when you are."
  if (hour < 18) return "Quiet day so far. One move changes that."
  return 'Still time to make today count.'
}

// Which event keys are new since you last looked at Today
export function newSince(keys, date) {
  try {
    const k = `jack_seen_${date}`
    const seen = JSON.parse(localStorage.getItem(k) || '[]')
    localStorage.setItem(k, JSON.stringify(keys))
    return keys.filter((x) => !seen.includes(x))
  } catch { return [] }
}
