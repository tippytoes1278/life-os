// The pump: blood and fluid in the muscle after training. Full when the sets are done, mostly gone in two hours.
import { muscleOf } from '../body/model'

// What else works when a muscle trains
const WORKS = {
  chest: { chest: 1, shoulders: 0.45, biceps: 0.35 }, back: { back: 1, biceps: 0.5, forearms: 0.5 }, shoulders: { shoulders: 1 },
  arms: { biceps: 1, forearms: 0.7 }, legs: { legs: 1 }, abs: { abs: 1 },
}
const FULL = 8 // sets for a full pump
export const fade = (minutes) => Math.exp(-((Math.max(0, minutes) / 75) ** 1.5))

// exercises: [{ name, sets }] with sets as a number or a list. Returns { chest: 0 to 1, … }
export function pumpFrom(exercises, type, minutes = 0) {
  const sum = {}
  for (const e of exercises || []) {
    const n = Array.isArray(e.sets) ? e.sets.filter((s) => s.done !== false).length : Number(e.sets) || 0
    for (const [k, v] of Object.entries(WORKS[muscleOf(e.name, type)] || {})) sum[k] = (sum[k] || 0) + n * v
  }
  const left = fade(minutes)
  return Object.fromEntries(Object.entries(sum).map(([k, n]) => [k, Math.min(1, n / FULL) ** 0.8 * left]).filter(([, v]) => v > 0.03))
}

// The part worth showing, and how much bigger it is for now
const SHOW = { chest: ['Chest', 1.3], back: ['Back', 1.1], shoulders: ['Shoulders', 1], biceps: ['Arm', 1.2], forearms: ['Forearm', 0.6], legs: ['Thigh', 1.2], abs: ['Waist', 0] }
export function topPump(pump) {
  const [id, v] = Object.entries(pump || {}).sort((a, b) => b[1] - a[1])[0] || []
  return id ? { id, label: SHOW[id][0], cm: SHOW[id][1] * v, level: v } : null
}

// What is left of today's last session, if any
export function pumpNow(logs, now = Date.now()) {
  const last = (logs || []).find((l) => l.type !== 'Rest' && l.workout_exercises?.length), minutes = last && (now - new Date(last.logged_at)) / 6e4
  return last && minutes < 180 ? { pump: pumpFrom(last.workout_exercises, last.type, minutes), minutes: Math.max(0, Math.round(minutes)) } : { pump: {}, minutes: null }
}
