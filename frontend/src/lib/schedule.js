// What he trained today and what comes next, worked out on the server from his logs (backend lib/rotation.js).
// Shared by every screen; the last answer stays on this device so a screen never opens empty.
import { useEffect, useState } from 'react'
import { api } from './api'
import { localDateStr } from './date'
import { planById } from '../data/workoutTemplates'
import { getPlan } from './plan'

const KEY = 'training_schedule'
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }

let current = saved() // { date, done, upcoming }
const listeners = new Set()

export const loadSchedule = () => api('fitness/next').then((s) => {
  if (!s?.upcoming?.length) return
  current = s
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ }
  listeners.forEach((fn) => fn(s))
}).catch(() => {})

// { done: today's finished session or null, next: the session to do next, plan: what today is about, upcoming, sunday }
export function readSchedule(s = current, now = new Date()) {
  const upcoming = [...(s?.upcoming || []), ...getPlan().rotation.lifts].map(planById).filter(Boolean).slice(0, 6)
  const done = s?.date === localDateStr(now) && s.done ? planById(s.done) : null
  const sunday = getPlan().rotation.closed.includes(now.getDay()) // the gym is closed
  return { done, next: upcoming[0], plan: done || (sunday ? planById('rest') : upcoming[0]), upcoming, sunday }
}

export function useSchedule() {
  const [s, setS] = useState(current)
  useEffect(() => { listeners.add(setS); setS(current); return () => { listeners.delete(setS) } }, [])
  return readSchedule(s)
}
