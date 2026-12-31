import { localDateStr } from '../lib/date'

// Each exercise: { name, range, sets: [{ reps, weight_kg }, ...] }. Reps start at the bottom of the range;
// hit the top of the range on every set, then add weight. Names match past logs so history carries over.
const ex = (name, setsCount, low, high) => ({
  name,
  range: high ? `${low}–${high}` : String(low),
  sets: Array.from({ length: setsCount }, () => ({ reps: String(low), weight_kg: '' })),
})

// 4-day plan from 4 Jan 2027. Left shoulder: no barbell bench or overhead press, no knee bend past 90°.
const UPPER_HEAVY = [
  ex('Incline DB Press', 3, 6, 10), // low incline, palms facing in
  ex('Lat pull down', 3, 6, 10),
  ex('Chest Supported Row', 3, 8, 10),
  ex('Cable Lateral Raise', 3, 12, 15),
  ex('EZ Bar Curl', 3, 8, 12),
  ex('Rope Pushdown', 3, 10, 12),
]

const LOWER_QUADS = [
  ex('Leg Press', 3, 8, 10),
  ex('Romanian Deadlift', 3, 8, 10),
  ex('Leg Extensions', 3, 10, 15),
  ex('Calf Raises', 3, 10, 15),
  ex('Cable Crunch', 3, 10, 15),
]

const UPPER_WIDTH = [
  ex('Low-to-High Cable Fly', 3, 10, 15),
  ex('Seated Cable Rows', 3, 10, 12),
  ex('Single Arm Pulldown', 3, 10, 12),
  ex('Lateral Raises', 4, 12, 20),
  ex('Face Pulls', 3, 15),
  ex('Hammer Curl', 2, 10, 15),
  ex('Rope Pushdown', 2, 10, 15),
]

const LOWER_GLUTES = [
  ex('DB Split Squat 90°', 3, 8, 10),
  ex('Hip Thrust', 3, 8, 12),
  ex('Leg Curl', 3, 10, 12),
  ex('Calf Raises', 3, 10, 15),
  ex('Reverse Crunch', 3, 10, 15),
]

// Every plan you can pick on the Train tab (kind: 'lift' opens session mode, 'cardio'/'rest' are quick logs).
// type must stay one of Push/Pull/Legs/Cardio/Rest (database check), so upper days save as Push.
export const PLANS = [
  { id: 'upper-heavy',  label: 'Upper: heavy',  type: 'Push',   duration: '60', notes: '', exercises: UPPER_HEAVY,  kind: 'lift' },
  { id: 'lower-quads',  label: 'Lower: quads',  type: 'Legs',   duration: '55', notes: '', exercises: LOWER_QUADS,  kind: 'lift' },
  { id: 'upper-width',  label: 'Upper: width',  type: 'Push',   duration: '60', notes: '', exercises: UPPER_WIDTH,  kind: 'lift' },
  { id: 'lower-glutes', label: 'Lower: glutes', type: 'Legs',   duration: '55', notes: '', exercises: LOWER_GLUTES, kind: 'lift' },
  { id: 'cardio',       label: 'Easy cardio',   type: 'Cardio', duration: '35', notes: 'Easy pace, you can still talk', exercises: [], kind: 'cardio' },
  { id: 'hiit',         label: 'HIIT',          type: 'Cardio', duration: '20', notes: 'On a bike, warm-up included', exercises: [], kind: 'cardio' },
  { id: 'rest',         label: 'Rest',          type: 'Rest',   duration: '',   notes: '', exercises: [], kind: 'rest' },
]

// Saturdays are easy cardio until HIIT starts
const HIIT_FROM = '2027-01-23'

// Index matches getDay(): 0=Sun ... 6=Sat. Keep planFor() in backend narrator.js in step.
export function todayPlanId(d = new Date()) {
  const saturday = localDateStr(d) >= HIIT_FROM ? 'hiit' : 'cardio'
  return ['rest', 'upper-heavy', 'lower-quads', 'cardio', 'upper-width', 'lower-glutes', saturday][d.getDay()]
}

export const todayPlan = () => PLANS.find((p) => p.id === todayPlanId())
