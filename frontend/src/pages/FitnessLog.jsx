import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { API_URL } from '../lib/api'
import { localDateStr } from '../lib/date'
import { PLANS, todayPlanId } from '../data/workoutTemplates'
import { saveWorkout } from '../modules/fitness-log/saveWorkout'
import WeekStrip from '../modules/fitness-log/WeekStrip'
import TodayPlan from '../modules/fitness-log/TodayPlan'
import Session from '../modules/fitness-log/Session'
import QuickLogSheet from '../modules/fitness-log/QuickLogSheet'
import SessionDone from '../modules/fitness-log/SessionDone'
import WorkoutHistory from '../modules/fitness-log/WorkoutHistory'

const shape = (row) => ({ ...row, duration: row.duration_minutes, weight: row.body_weight_kg, date: row.logged_at,
  workout_exercises: (row.workout_exercises || []).sort((a, b) => a.order_index - b.order_index) })

// { exerciseName: { setNumber: { weight_kg, reps } } } from the most recent sets
function lastSessionMap(rows) {
  const m = {}
  rows.filter((r) => r.kind !== 'drop').forEach((r) => { (m[r.exercise_name] ||= {}); m[r.exercise_name][r.set_number] ||= { weight_kg: r.weight_kg, reps: r.reps } })
  return m
}

function pausedSession() {
  try {
    const d = JSON.parse(localStorage.getItem('draft_session') || 'null')
    return d && d._date === localDateStr() ? PLANS.find((p) => p.id === d.planId) || null : null
  } catch { return null }
}

export default function FitnessLog() {
  const [entries, setEntries]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [last, setLast]         = useState({})
  const [history, setHistory]   = useState({})
  const [planId, setPlanId]     = useState(() => todayPlanId())
  const [active, setActive]     = useState(null)
  const [paused, setPaused]     = useState(pausedSession)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState('')
  const [quick, setQuick]       = useState(null)

  useEffect(() => {
    const names = [...new Set(PLANS.flatMap((p) => p.exercises.map((e) => e.name)))]
    Promise.all([
      supabase.from('fitness_logs').select('*, workout_exercises(*)').order('logged_at', { ascending: false }).limit(60),
      supabase.from('workout_sets').select('exercise_name, set_number, weight_kg, reps, created_at, kind').in('exercise_name', names).order('created_at', { ascending: false }).limit(800),
      fetch(`${API_URL}/api/fitness/history`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]).then(([logs, sets, hist]) => {
      setEntries((logs.data || []).map(shape)); setLast(lastSessionMap(sets.data || [])); setHistory(hist || {})
    }).finally(() => setLoading(false))
  }, [])

  async function record(entry, label) {
    setError('')
    try {
      const r = await saveWorkout(entry, history)
      setEntries((prev) => [shape(r.row), ...prev])
      setActive(null); setPaused(null)
      setQuick(null)
      setResult({ id: r.row.id, quick: entry.exercises.length === 0, label, minutes: entry.duration ?? 0, sets: r.sets, volume: r.volume, pbs: r.pbs })
      navigator.vibrate?.([20, 60, 20, 60, 40])
      return true
    } catch {
      setError("That session didn't save. It's kept on this phone; tap Finish again in a moment.")
      return false
    }
  }

  // Undo a quick log straight from the done screen
  async function undo() {
    const { error: err } = await supabase.from('fitness_logs').delete().eq('id', result.id)
    if (err) { setError("Couldn't undo that. Try again in a moment."); return }
    setEntries((prev) => prev.filter((e) => e.id !== result.id)); setResult(null)
  }

  function start(plan) {
    if (plan.kind !== 'lift') return setQuick(plan)
    if (paused && paused.id !== plan.id) localStorage.removeItem('draft_session')
    setActive(plan)
  }

  if (active) {
    return <Session plan={active} lastSession={last} exerciseHistory={history}
      onFinish={(e) => record(e, active.label)} onExit={() => { setPaused(active); setActive(null) }}
      onQuit={() => { localStorage.removeItem('draft_session'); setPaused(null); setActive(null) }} />
  }

  const doneToday = entries.some((e) => e.type !== 'Rest' && localDateStr(new Date(e.date)) === localDateStr())
  return (
    <div className="max-w-md mx-auto px-5 pt-8 space-y-8">
      <h1 className="text-[34px] leading-tight font-extrabold text-zinc-50">Train</h1>
      {error && <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>}
      {paused && (
        <div className="flex items-center gap-3 rounded-2xl bg-gym/15 border border-gym/40 pl-5 pr-2 py-2">
          <span className="flex-1 text-left"><span className="block font-bold text-zinc-50">{paused.label} is paused</span><span className="text-sm text-zinc-400">Your sets are kept on this phone</span></span>
          <button onClick={() => { if (window.confirm(`Discard the paused ${paused.label} session? Its sets won't be saved.`)) { localStorage.removeItem('draft_session'); setPaused(null) } }}
            className="h-11 px-3 rounded-full text-sm font-semibold text-zinc-400">Discard</button>
          <button onClick={() => setActive(paused)} className="h-11 px-4 rounded-full bg-gym text-white text-sm font-bold">Resume</button>
        </div>
      )}
      <TodayPlan planId={planId} onPick={setPlanId} onStart={start} doneToday={doneToday} />
      <WeekStrip entries={entries} />
      {loading ? <div className="h-40 rounded-[26px] bg-zinc-900/60 animate-pulse" /> : <WorkoutHistory entries={entries} exerciseHistory={history} />}
      {quick && <QuickLogSheet plan={quick} onSave={(e) => record(e, quick.label)} onClose={() => setQuick(null)} />}
      {result && <SessionDone result={result} onClose={() => setResult(null)} onUndo={result.quick ? undo : null} />}
    </div>
  )
}
