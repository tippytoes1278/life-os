import { localDateStr } from './date'
import { getPlan } from './plan'

// Lighter weeks at the start of a plan (personal_plan.ramp): { start, end, weeks: [{ week, until, pct, sets, chip, text }] }.
// `end` is the first day of the full plan. Anything before `start` counts as week 1. No ramp = the full plan from day one.
const { start = '', end = '', weeks = [] } = getPlan().ramp || {}
export const RAMP_START = start
export const RAMP_END = end

export const rampFor = (d = new Date()) => weeks.find((w) => localDateStr(d) < w.until) || null
export const setsToday = (planned, ramp) => (ramp ? Math.min(planned, ramp.sets) : planned)
