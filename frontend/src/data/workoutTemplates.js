import { getPlan } from '../lib/plan'

// Every session you can pick on the Train tab, from the personal plan (database, personal_plan.sessions).
// kind: 'lift' opens the guided workout, 'cardio'/'rest' are quick logs. type must stay one of Push/Pull/Legs/Cardio/Rest
// (database check). A finished session is recognised by its label. Exercise names match past logs so history carries over.
// In the plan an exercise is { name, sets, low, high }. Reps start at the bottom of the range; hit the top of the range
// on every set, then add weight.
const ex = ({ name, sets, low, high }) => ({
  name,
  range: high ? `${low}–${high}` : String(low),
  sets: Array.from({ length: sets }, () => ({ reps: String(low), weight_kg: '' })),
})

export const PLANS = getPlan().sessions.map((p) => ({ ...p, exercises: p.exercises.map(ex) }))

export const planById = (id) => PLANS.find((p) => p.id === id)
