// The personal plan (meals, sessions, lighter weeks) comes from the database, so this public code holds nobody's plan.
// PlanGate loads it before the rest of the app, so the data files can read it as if it were written in them.
import { api } from './api'

const KEY = 'personal_plan' // kept on this device: the app opens at once, also offline at the gym
let plan = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } })()

export const hasPlan = () => !!plan
export const getPlan = () => plan

// Resolves to true when the plan is not the one this screen was built from
export async function fetchPlan() {
  const next = await api('plan'), changed = JSON.stringify(next) !== JSON.stringify(plan)
  if (changed) { plan = next; try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ } }
  return changed
}
