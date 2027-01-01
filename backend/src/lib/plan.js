// The personal plan: meals, sessions, lighter weeks and story background. It lives in the database, never in this
// public code, so each copy of the app holds only its own person's plan.
const { supabase } = require('./supabase')

// What a new person starts with: nothing prescribed, no food targets
const EMPTY = {
  meals: [], portions: {}, ramp: null, story: {},
  sessions: [
    { id: 'own', label: 'My workout', focus: 'Pick your own exercises', type: 'Push', notes: '', exercises: [], kind: 'lift' },
    { id: 'cardio', label: 'Easy cardio', type: 'Cardio', duration: '30', notes: 'Easy pace, you can still talk', exercises: [], kind: 'cardio' },
    { id: 'rest', label: 'Rest', type: 'Rest', duration: '', notes: '', exercises: [], kind: 'rest' },
  ],
  // lifts go in order; `after` puts a session straight after another; `from` and `instead` hold one back until a date;
  // closed: weekdays the gym is shut (0 = Sunday)
  rotation: { lifts: ['own'], after: {}, from: {}, instead: {}, closed: [] },
}

const CACHE_MS = 60e3
let cache = null // { plan, at }

async function getPlan() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.plan
  const { data, error } = await supabase.from('personal_plan').select('plan').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  cache = { plan: { ...EMPTY, ...(data?.plan || {}) }, at: Date.now() }
  return cache.plan
}

module.exports = { getPlan, EMPTY }
