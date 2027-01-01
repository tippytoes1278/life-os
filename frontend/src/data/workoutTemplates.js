// Each exercise: { name, range, sets: [{ reps, weight_kg }, ...] }. Reps start at the bottom of the range;
// hit the top of the range on every set, then add weight. Names match past logs so history carries over.
const ex = (name, setsCount, low, high) => ({
  name,
  range: high ? `${low}–${high}` : String(low),
  sets: Array.from({ length: setsCount }, () => ({ reps: String(low), weight_kg: '' })),
})

// Four weights sessions, done in order on whatever days he trains (backend lib/rotation.js decides what is next).
// Shoulder and knee rules: no barbell bench or overhead press, no knee bend past 90°.
const CHEST = [
  ex('Incline DB Press', 4, 6, 10), // low incline, palms facing in
  ex('Low-to-High Cable Fly', 3, 10, 15),
  ex('Cable Lateral Raise', 4, 12, 15),
  ex('Rope Pushdown', 3, 10, 12),
]

const BACK = [
  ex('Lat pull down', 4, 6, 10),
  ex('Chest Supported Row', 4, 8, 10),
  ex('Single Arm Pulldown', 3, 10, 12),
  ex('Face Pulls', 3, 15),
  ex('EZ Bar Curl', 3, 8, 12),
  ex('Cable Crunch', 3, 8, 15),
]

const LEGS = [
  ex('Leg Press', 4, 8, 10),
  ex('Romanian Deadlift', 4, 8, 10),
  ex('Leg Curl', 3, 10, 12),
  ex('Leg Extensions', 3, 10, 15),
  ex('Calf Raises', 4, 10, 15),
  ex('Reverse Crunch', 3, 8, 15),
]

const SHAPE = [
  ex('Lateral Raises', 4, 12, 20),
  ex('Incline DB Press', 3, 6, 10),
  ex('Lat pull down', 3, 6, 10),
  ex('Hammer Curl', 3, 10, 15),
  ex('Rope Pushdown', 3, 10, 15),
  ex('Cable Crunch', 3, 8, 15),
]

// Every session you can pick on the Train tab (kind: 'lift' opens the guided workout, 'cardio'/'rest' are quick logs).
// type must stay one of Push/Pull/Legs/Cardio/Rest (database check). Ids and labels are also in backend lib/rotation.js:
// a finished session is recognised by its label.
export const PLANS = [
  { id: 'chest',  label: 'Chest day',   focus: 'Chest, side shoulders, triceps',     type: 'Push',   notes: '', exercises: CHEST, kind: 'lift' },
  { id: 'back',   label: 'Back day',    focus: 'Back, rear shoulders, biceps, abs',  type: 'Pull',   notes: '', exercises: BACK,  kind: 'lift' },
  { id: 'legs',   label: 'Legs day',    focus: 'Legs, abs',                          type: 'Legs',   notes: '', exercises: LEGS,  kind: 'lift' },
  { id: 'cardio', label: 'Easy cardio', type: 'Cardio', duration: '35', notes: 'Easy pace, you can still talk', exercises: [], kind: 'cardio' },
  { id: 'shape',  label: 'Shape day',   focus: 'Side shoulders, upper chest, arms, abs', type: 'Push', notes: '', exercises: SHAPE, kind: 'lift' },
  { id: 'hiit',   label: 'HIIT',        type: 'Cardio', duration: '20', notes: 'On a bike, warm-up included', exercises: [], kind: 'cardio' },
  { id: 'rest',   label: 'Rest',        type: 'Rest',   duration: '',   notes: '', exercises: [], kind: 'rest' },
]

export const planById = (id) => PLANS.find((p) => p.id === id)
