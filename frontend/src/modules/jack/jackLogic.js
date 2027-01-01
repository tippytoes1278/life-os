// Rules for the Today screen. What changed, why, and the one thing to do next.
// Plain functions so the same logs always give the same answer (no AI needed for any of this).
import { readSchedule } from '../../lib/schedule'
import { getPlan, quiet } from '../../lib/plan'
import { minutesFor } from '../fitness-log/planSession'

const fmt = (n) => (Math.round(n * 10) / 10).toFixed(1)

// The one next action. Order matters: start the day, train, bank it with food, shut down.
export function nextAction(t, area, hour = new Date().getHours()) {
  const plan = readSchedule().plan
  if (!getPlan().meals.length && !getPlan().setup) return { id: 'you', label: 'Set up my plan', hint: 'Six short screens, then Jack writes it' }
  if (!t.morning && hour < 17) return { id: 'morning', label: 'Start morning check-in', hint: 'Four quick questions, about a minute' }
  if (plan && plan.kind !== 'rest' && !t.trained && hour < 21)
    return { id: 'train', label: `Open ${plan.label}`, hint: plan.kind === 'lift' ? `${plan.exercises.length} exercises, about ${minutesFor(plan)} min` : `${plan.duration} min` }
  if (t.trained && t.meals === 0) return { id: 'fuel', label: 'Log what you ate', hint: quiet() ? 'Training works when you eat' : "Banks today's workout into Jack's body" }
  if (hour >= 19 && !t.evening) return { id: 'evening', label: 'Evening check-in', hint: 'Wins, rating, then phone down by 9:45pm' }
  if (t.meals === 0 && hour >= 10) return { id: 'fuel', label: 'Log your first meal', hint: quiet() ? 'One tap for each meal' : 'Jack needs fuel data to change shape' }
  if (area && !t.evening && area.done.length < 3) { const i = [0, 1, 2].find((n) => !area.done.includes(n)); return { id: 'moves', label: area.acts[i], hint: `${area.label}, one point` } }
  if (!t.evening) return { id: 'evening', label: 'Evening check-in', hint: 'Close the day when you are done' }
  return { id: 'story', label: "Read today's chapter", hint: 'Everything is logged. Nice work.' }
}

// Today's events, each with the rule behind it.
export function events(t, g) {
  const out = []
  if (t.morning) out.push({ key: 'morning', tone: 'good', title: 'Morning check-in done', detail: "+1 lifestyle point, and today's chapter is unlocked." })
  if (t.weight) {
    const avg = g?.weekAverage
    out.push({ key: `weight-${t.weight}`, tone: 'info', title: `Weighed in at ${t.weight} kg`, detail: `${avg ? `Your average is ${fmt(avg)} kg. ` : ''}Jack follows the average, not one day.` })
  }
  if (t.trained) out.push({ key: 'train', tone: 'good', title: `Training earned${t.session ? `: ${t.session}` : ''}`, detail: '+2 gym points, counted straight away.' })
  if (t.trained && t.meals === 0) out.push({ key: 'pending', tone: 'pending', title: 'Growth is waiting', detail: "No food logged today yet. Log your meals and this workout turns into muscle." })
  if (t.trained && t.meals > 0) out.push({ key: 'banked', tone: 'good', title: 'Training and food are in', detail: 'Protein and an early night finish the growth.' })
  if (t.meals > 0) out.push({ key: `fuel-${t.meals}`, tone: 'info', title: `Fuel: ${t.calories}${t.kcalTarget ? ` of ${t.kcalTarget}` : ''} kcal`, detail: `${t.meals} meal${t.meals === 1 ? '' : 's'}, ${t.protein} g protein.` })
  if (t.area?.length) out.push({ key: `area-${t.area.length}`, tone: 'good', title: `${getPlan().area?.label}: ${t.area.length} of 3`, detail: `+${t.area.length} point${t.area.length > 1 ? 's' : ''} today.` })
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
