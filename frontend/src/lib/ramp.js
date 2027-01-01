import { localDateStr } from './date'

// Two lighter weeks to start the plan that begins on 4 January 2027. Anything before that counts as week 1.
export const RAMP_START = '2027-01-04'
export const RAMP_END = '2027-01-18' // first day of the full plan
const WEEKS = [
  { week: 1, until: '2027-01-11', pct: 0.8, sets: 2, chip: 'Week 1: lighter', text: 'About 80% of your earlier weights, 2 sets each. Full plan from 18 January.' },
  { week: 2, until: RAMP_END, pct: 0.9, sets: 3, chip: 'Week 2: almost there', text: 'About 90% of your earlier weights. Full plan from 18 January.' },
]

export const rampFor = (d = new Date()) => WEEKS.find((w) => localDateStr(d) < w.until) || null
export const setsToday = (planned, ramp) => (ramp ? Math.min(planned, ramp.sets) : planned)
