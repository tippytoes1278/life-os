// Jack's body, worked out once from his logs and shared by every screen that shows him.
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { useProfile } from '../../lib/profile'
import { addDays, daysBetween, forecast, history, learnPace, lookOf, smoothWeight, tapeChange } from './model'
import { AHEAD, cutDate, habitsOn, lately, planHabits } from './plan'
import { pumpNow } from './pump'

let current = null // { body, logs }
let error = ''
const listeners = new Set()
const tell = () => listeners.forEach((fn) => fn({}))

export const loadGrow = () => Promise.all([api('body'), api('fitness?limit=8').catch(() => [])])
  .then(([body, logs]) => { current = { body, logs: logs || [] }; error = '' }).catch(() => { error = "Jack's body couldn't load. Check your connection and open this again." }).then(tell)

export function grow({ body, logs }, answers) {
  const path = history(body, answers?.level?.[0])
  if (!path) return { empty: true }
  const { start, today, checks } = body, level = answers?.level?.[0], now = path[path.length - 1]
  const plan = planHabits(now, today), cut = cutDate(answers, start.date, today), dayAt = (i) => addDays(start.date, i)
  const bodyOn = (key) => path[Math.max(0, Math.min(path.length - 1, daysBetween(start.date, key)))]

  // Every weekly check after the first is a guess to mark: what the plan said against what the scale says
  const weighIns = Object.entries(body.days).filter(([, d]) => d.weight).map(([date, d]) => ({ date, kg: d.weight }))
  const weekly = checks.filter((c) => c.check_date >= start.date), first = weekly[0], from = first && bodyOn(first.check_date)
  const said = first && forecast(from, first.check_date, habitsOn(plan, cut), daysBetween(first.check_date, today), { level })
  const marks = weekly.map((c) => {
    const n = daysBetween(first.check_date, c.check_date), last7 = weighIns.filter((p) => { const d = daysBetween(p.date, c.check_date); return d >= 0 && d < 7 })
    const kg = last7.length ? last7.reduce((s, p) => s + p.kg, 0) / last7.length : null
    return { ...c, n, kg, said: said[n], waistSaid: first.waist_cm ? first.waist_cm + tapeChange(from, said[n]).waist : null }
  })
  const base = marks[0]?.kg ?? from?.w, learned = learnPace(marks.slice(1).filter((m) => m.kg).map((m) => ({ plan: m.said.w - from.w, real: m.kg - base })))
  const ahead = (p = plan, o = {}) => forecast(now, today, habitsOn(p, o.cut === undefined ? cut : o.cut, o.hard), AHEAD, { level, rate: learned.pace })
  const pumped = pumpNow(logs)
  return { body, path, now, from: path[0], today, start, plan, cut, answers, level, marks, learned, ahead, dayAt, weighIns, recent: lately(body, path, plan), goalFat: Number(answers?.bodyFat) || null,
    pump: pumped.pump, pumpMinutes: pumped.minutes, weekAverage: smoothWeight(weighIns, today), look: (k = 1, pump = pumped.pump, b = now) => lookOf(b, path[0], k, pump) }
}

// Returns null while loading, { error } or { empty } when there is nothing to show, else everything above
export function useGrow() {
  const [, redraw] = useState({}), profile = useProfile(), data = current
  useEffect(() => { listeners.add(redraw); loadGrow(); return () => listeners.delete(redraw) }, [])
  return useMemo(() => (data ? grow(data, profile?.answers) : error ? { error } : null), [data, profile, error]) // eslint-disable-line react-hooks/exhaustive-deps
}
