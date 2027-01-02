import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import { restartWith } from '../../lib/plan'
import { needsTarget } from './steps/Goal'

const KEY = 'setup_answers' // kept on this phone until the plan is made
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }
const START = { months: 6, days: 3 }
// Saved answers hold some single choices as lists
export const flat = (a) => ({ ...a, well: !a.health?.length, ...Object.fromEntries(['diet', 'goal', 'trainStyle', 'place', 'style'].map((k) => [k, [].concat(a[k] ?? [])[0]])) })

// Under 18 it is always at home, at most three days
const sent = (a) => (a.age < 18 ? { ...a, place: 'Home', days: Math.min(3, a.days) } : a)

// The answers, the server's check of the goal, and the plan from draft to yes
export function useSetup(from) {
  const [a, setA] = useState(() => saved() || (from ? flat(from) : START))
  const [check, setCheck] = useState(null), [plan, setPlan] = useState(null) // plan: the draft waiting for a yes
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const asked = useRef(0), last = useRef(null) // last: the newest draft this phone has seen
  useEffect(() => { if (plan) last.current = plan.id }, [plan])
  const set = (more) => setA((x) => ({ ...x, ...more }))
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch { /* private mode */ } }, [a])

  // Ask the server whether this goal is safe, a moment after the last change
  const ask = needsTarget(a) && a.target ? JSON.stringify([a.age, a.sex, a.cm, a.now, a.goal, a.target, a.months, a.days]) : ''
  useEffect(() => {
    setCheck(null); const n = ++asked.current
    if (!ask) return
    const t = setTimeout(() => api('setup/check', { method: 'POST', body: { answers: { ...sent(a), area: 'Work' } } }).then((r) => n === asked.current && setCheck(r)).catch((e) => n === asked.current && setCheck({ error: e.status === 400 ? e.message : 'Couldn’t check that goal. Check your connection, then change it once.' })), 350)
    return () => clearTimeout(t)
  }, [ask]) // eslint-disable-line react-hooks/exhaustive-deps

  async function run(fn, failed) {
    setBusy(true); setError('')
    try { return await fn() } catch (e) { setError(e.status && e.status < 500 ? e.message : failed); return null } finally { setBusy(false) }
  }
  // The phone may sleep or lose signal while Jack writes. The plan is still made, so look for it before giving up.
  async function found(known) {
    for (let i = 0; i < 8; i++) {
      await new Promise((k) => setTimeout(k, 8000))
      const d = (await api('setup').catch(() => null))?.draft
      if (d && d.id !== known) return d
    }
  }
  const write = () => run(async () => {
    const known = last.current
    const d = await api('setup/draft', { method: 'POST', body: { answers: sent(a) } }).catch(async (e) => { const got = e.status && e.status !== 504 ? null : await found(known); if (!got) throw e; return got })
    setPlan(d); return d
  }, 'The plan didn’t arrive. Your answers are kept; try again.')
  const live = (p) => { try { localStorage.removeItem(KEY) } catch { /* private mode */ } restartWith(p, from ? '/' : '/?tour=1') } // a first plan is followed by the practice day
  const start = () => run(async () => { const r = await api('setup/approve', { method: 'POST', body: { id: plan.id } }); navigator.vibrate?.([10, 40, 20]); live(r.plan) }, 'That didn’t save, so nothing has started. Try again in a moment.')
  const agree = (who) => run(async () => { const r = await api('setup/ok', { method: 'POST', body: { who } }); if (r.draft) setPlan(r.draft); set({ [who === 'parent' ? 'parentOk' : 'doctorOk']: true }) }, 'That didn’t save. Try again in a moment.')
  const fromPlan = () => setA(flat(plan.answers)) // a draft opened on another phone brings its answers along
  return { fromPlan, a, set, check, plan, setPlan, busy, error, setError, write, start, agree }
}

// A doctor's or a parent's yes for a plan that is already running
export function useAgree() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function agree(who) {
    setBusy(true); setError('')
    try { restartWith((await api('setup/ok', { method: 'POST', body: { who } })).plan) } catch (e) { setBusy(false); setError(e.status && e.status < 500 ? e.message : 'That didn’t save. Check your connection and try again.') }
  }
  return { busy, error, agree }
}
