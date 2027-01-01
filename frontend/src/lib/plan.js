// The personal plan (meals, sessions, lighter weeks) comes from the database, so this public code holds nobody's plan.
// PlanGate loads it before the rest of the app, so the data files can read it as if it were written in them.
import { api } from './api'

const KEY = 'personal_plan' // kept on this device: the app opens at once, also offline at the gym
let plan = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } })()

export const hasPlan = () => !!plan
export const getPlan = () => plan
// Under 18, or with a health condition: no calories, weight or body numbers on any screen
export const quiet = () => !!plan?.setup?.noNumbers

// A new plan starts every screen again: the food and training data is read once, when the app opens
export function restartWith(next, to = '/') { keepPlan(next); window.location.replace(to) }

export function keepPlan(next) {
  plan = next
  try { localStorage.setItem(KEY, JSON.stringify(next)); localStorage.removeItem('training_schedule') } catch { /* private mode */ }
}

// Resolves to true when the plan is not the one this screen was built from
export async function fetchPlan() {
  const next = await api('plan'), changed = JSON.stringify(next) !== JSON.stringify(plan)
  if (changed) keepPlan(next)
  return changed
}
