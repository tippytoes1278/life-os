import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import { warmUpFor } from '../../data/exerciseGuide'
import { buildPlan, buildExtra } from './planSession'
import { groupsOf } from './supersets'

export const isDone = (ex) => ex.skipped || (ex.sets.length > 0 && ex.sets.every((s) => s.done && (s.drops || []).every((d) => d.done)))

// Everything a running workout knows and can do. Kept on the phone after each change, until it is saved.
export function useSession(plan, logs) {
  const { draft, save, clear } = useDraftPersistence('draft_session', { planId: plan.id, startedAt: null, idx: 0 })
  const warmUp = warmUpFor(plan)
  const [exercises, setExercises] = useState(() => draft.exercises || buildPlan(plan, logs))
  const [warm, setWarm]           = useState(() => draft.warm || warmUp.steps.map(() => false))
  const [idx, setIdx]             = useState(draft.idx)
  const [view, setView]           = useState('list') // list | warm | lift
  const [startedAt, setStartedAt] = useState(draft.startedAt)
  const [rest, setRest]           = useState(null)   // { end, len }
  const [now, setNow]             = useState(Date.now())
  // Paused time never counts: add the gap since Pause was tapped, then the clock runs on from where it stopped
  const [pausedMs] = useState(() => (draft.pausedMs || 0) + (draft.pausedAt ? Date.now() - draft.pausedAt : 0))

  const snapshot = { planId: plan.id, startedAt, idx, exercises, warm, pausedMs }
  useEffect(() => { if (startedAt) save({ ...snapshot, pausedAt: null }) }, [exercises, warm, idx, startedAt]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now())
      setRest((r) => { if (!r || Date.now() < r.end) return r; navigator.vibrate?.([120, 80, 120]); return null })
    }, 500)
    return () => clearInterval(t)
  }, [])
  // Hide the tab bar while a session is open
  useEffect(() => { document.body.dataset.focus = '1'; return () => { delete document.body.dataset.focus } }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [view, idx])

  const groups = groupsOf(exercises)
  const g = Math.max(0, groups.findIndex((x) => x.indices.includes(idx)))
  const open = (k) => groups[k] && !groups[k].indices.every((i) => isDone(exercises[i]))
  // The next exercise still to do, going round to any he jumped over. -1 when there is nothing left.
  const after = groups.map((_, k) => (g + 1 + k) % groups.length).find((k) => k !== g && open(k)) ?? -1

  function goTo(i) {
    setStartedAt((s) => s || Date.now()); setRest(null)
    if (i === 'warm') return setView('warm')
    if (exercises[i]?.skipped) patch(i, { skipped: false })
    setIdx(i); setView('lift')
  }
  const patch = (i, o) => setExercises((all) => all.map((e, j) => (j === i ? { ...e, ...o } : e)))

  // Anything already ticked stays in the workout; the swap takes over what is left
  function swap(name) {
    const old = exercises[idx], kept = old.sets.filter((s) => s.done)
    const fresh = buildExtra(name, { count: Math.max(1, old.sets.length - kept.length), rest: old.rest, slot: old.slot || old.name }, logs)
    setExercises(exercises.flatMap((e, i) => (i !== idx ? [e] : kept.length ? [{ ...old, sets: kept }, fresh] : [fresh])))
    if (kept.length) setIdx(idx + 1)
    setRest(null)
  }
  function add(name) {
    setExercises([...exercises, buildExtra(name, { count: 3 }, logs)])
    setIdx(exercises.length); setRest(null); setView('lift'); setStartedAt((s) => s || Date.now())
  }

  return {
    type: plan.type, exercises, setExercises, warmUp, warm, setWarm, idx, setIdx, view, setView, rest, setRest, startedAt, groups, g, goTo, patch, swap, add, clear, after,
    left: rest ? Math.max(0, Math.ceil((rest.end - now) / 1000)) : 0,
    ms: startedAt ? Math.max(0, now - startedAt - pausedMs) : 0,
    startRest: (secs) => setRest({ end: Date.now() + secs * 1000, len: secs }),
    done: exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0),
    goGroup: (k) => goTo(groups[k].indices[0]),
    pause: () => save({ ...snapshot, pausedAt: Date.now() }),
  }
}
