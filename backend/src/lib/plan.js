// The personal plan: meals, sessions, lighter weeks and story background. It lives in the database, never in this
// public code, and each person has their own.
const { supabase, currentUser } = require('./supabase')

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
const cache = new Map() // person's id -> { plan, at }

// fresh: skip the short memory. Each server keeps its own, so right after a change another one could still hold the old plan.
async function getPlan({ fresh = false } = {}) {
  const { id } = currentUser(), kept = cache.get(id)
  if (!fresh && kept && Date.now() - kept.at < CACHE_MS) return kept.plan
  const { data, error } = await supabase.from('personal_plan').select('plan').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  const plan = { ...EMPTY, ...(data?.plan || {}) }
  cache.set(id, { plan, at: Date.now() })
  return plan
}

const forgetPlan = (id) => cache.delete(id)
// What a screen may see: not the story background, the raw content or every recipe
const forScreen = ({ story, content, recipes, ...plan }) => plan

module.exports = { getPlan, forgetPlan, forScreen, EMPTY }
