// Where you are on the build-then-cut plan, from your own answers. Never adds kg targets of its own.
import { buildsThenCuts } from '../modules/get-to-know/questions'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June']

export function phaseFrom(answers, now = new Date()) {
  if (!answers || !buildsThenCuts(answers)) return null
  const month = answers.cutFrom?.[0]
  const m = MONTHS.indexOf(month)
  const cut = m > 0 && now.getMonth() >= m
  const start = new Date(now.getFullYear(), 0, 1), turn = new Date(now.getFullYear(), m > 0 ? m : 3, 1)
  // 0 to 1 is the build up to the cut month, 1 to 2 the cut (drawn over ten weeks)
  const at = cut ? 1 + Math.min(1, (now - turn) / (70 * 864e5)) : Math.max(0, (now - start) / (turn - start))
  return { cut, month: m > 0 ? month : null, bodyFat: answers.bodyFat || null, at }
}
