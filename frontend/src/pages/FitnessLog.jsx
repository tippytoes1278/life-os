import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { localDateStr } from '../lib/date'
import { PLANS } from '../data/workoutTemplates'
import { useSchedule, loadSchedule } from '../lib/schedule'
import { saveWorkout } from '../modules/fitness-log/saveWorkout'
import { readLogs, minutesFor } from '../modules/fitness-log/planSession'
import { rampFor, setsToday } from '../lib/ramp'
import { muscleOf, setsByMuscle } from '../modules/body/model'
import { loadGrow } from '../modules/grow/useGrow'
import TrainHero from '../modules/fitness-log/TrainHero'
import PlanList from '../modules/fitness-log/PlanList'
import PlanOrder from '../modules/fitness-log/PlanOrder'
import TrainWeek from '../modules/fitness-log/TrainWeek'
import Session from '../modules/fitness-log/Session'
import QuickLogSheet from '../modules/fitness-log/QuickLogSheet'
import SessionDone from '../modules/fitness-log/SessionDone'
import WorkoutHistory from '../modules/fitness-log/WorkoutHistory'

const shape = (row) => ({ ...row, duration: row.duration_minutes, weight: row.body_weight_kg, date: row.logged_at,
  workout_exercises: (row.workout_exercises || []).sort((a, b) => a.order_index - b.order_index) })

// How each exercise felt the last time he said: { name: 1 to 5 }
const feelMap = (entries) => entries.reduceRight((m, e) => { e.workout_exercises.forEach((x) => { if (x.feel) m[x.name] = x.feel }); return m }, {})

function pausedSession() {
  try {
    const d = JSON.parse(localStorage.getItem('draft_session') || 'null')
    return d && d._date === localDateStr() ? PLANS.find((p) => p.id === d.planId) || null : null
  } catch { return null }
}

export default function FitnessLog() {
  const [entries, setEntries]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [sets, setSets]         = useState([])
  const [history, setHistory]   = useState({})
  const schedule = useSchedule()
  const [picked, setPicked]     = useState(null) // null = the next session in the plan
  const [active, setActive]     = useState(null)
  const [paused, setPaused]     = useState(pausedSession)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState('')
  const [quick, setQuick]       = useState(null)
  const [at, setAt]             = useState(0) // the exercise shown on Jack

  useEffect(() => {
    Promise.all([
      api('fitness?limit=60').catch(() => []),
      api('fitness/sets').catch(() => []),
      api('fitness/history').catch(() => ({})),
    ]).then(([logs, sets, hist]) => {
      setEntries(logs.map(shape)); setSets(sets); setHistory(hist || {})
    }).finally(() => setLoading(false))
  }, [])

  async function record(entry, label) {
    setError('')
    try {
      const r = await saveWorkout(entry, history)
      setEntries((prev) => [shape(r.row), ...prev])
      setActive(null); setPaused(null)
      setQuick(null)
      setResult({ id: r.row.id, type: entry.type, quick: entry.exercises.length === 0, label, minutes: entry.duration ?? 0, sets: r.sets, volume: r.volume, pbs: r.pbs, exercises: entry.exercises })
      setPicked(null); loadSchedule(); loadGrow()
      navigator.vibrate?.([20, 60, 20, 60, 40])
      if (entry.exercises.length) api('fitness/sets').then(setSets).catch(() => {}) // so the next workout starts from this one
      return true
    } catch {
      setError("That session didn't save. It's kept on this phone; tap Finish again in a moment.")
      return false
    }
  }

  // Undo a quick log straight from the done screen
  async function undo() {
    try { await api(`fitness/${result.id}`, { method: 'DELETE' }) } catch { setError("Couldn't undo that. Try again in a moment."); return }
    setEntries((prev) => prev.filter((e) => e.id !== result.id)); setResult(null); loadSchedule(); loadGrow()
  }

  function start(plan) {
    if (plan.kind !== 'lift') return setQuick(plan)
    if (paused && paused.id !== plan.id) localStorage.removeItem('draft_session')
    setError(''); setActive(plan)
  }

  if (active) {
    return <Session plan={active} error={error} logs={readLogs(sets)} lastFeel={feelMap(entries)} exerciseHistory={history}
      onFinish={(e) => record(e, active.label)} onExit={() => { setPaused(active); setActive(null) }}
      onQuit={() => { localStorage.removeItem('draft_session'); setPaused(null); setActive(null) }} />
  }

  const doneToday = entries.some((e) => e.type !== 'Rest' && localDateStr(new Date(e.date)) === localDateStr())
  const plan = PLANS.find((p) => p.id === (picked || (schedule.done ? schedule.next : schedule.plan).id)) || PLANS[0], ex = plan.exercises[at] || plan.exercises[0]
  const pick = (id) => { setPicked(id); setAt(0) }
  const planned = plan.exercises.reduce((n, e) => n + setsToday(e.sets.length, rampFor()), 0)
  const toMuscle = (m) => { const i = plan.exercises.findIndex((e) => muscleOf(e.name) === m); if (i >= 0) setAt(i) }
  return (
    <div className="screen">
      <header className="h-8 flex items-center gap-2 text-zinc-50">
        <h1 className="title">{plan.label}</h1><span className="flex-1 text-[12px] text-zinc-400 truncate">{doneToday ? 'Trained today' : !picked && plan.kind !== 'rest' ? 'Next' : ''}</span>
        {plan.kind === 'lift' && <span><b className="text-[15px]">{planned}</b> sets, <b className="text-[15px]">{minutesFor(plan)}</b> min</span>}
      </header>
      {error && <p role="alert" className="alert mt-2">{error}</p>}
      {paused && (
        <div className="panel my-2 pl-3.5 pr-1.5 h-[52px] flex items-center text-zinc-50">
          <p className="flex-1 min-w-0"><b className="block truncate">{paused.label} is paused</b><span className="text-[12px] text-zinc-400">Sets kept on this phone</span></p>
          <button onClick={() => { if (window.confirm(`Discard the paused ${paused.label} session? Its sets won't be saved.`)) { localStorage.removeItem('draft_session'); setPaused(null) } }} className="tap h-11 px-3 text-zinc-400">Discard</button>
          <button onClick={() => setActive(paused)} className="chunk chunk-acc h-10 px-4 rounded-xl">Resume</button>
        </div>
      )}
      <TrainHero plan={plan} name={ex?.name} range={ex?.range} history={history} sets={setsByMuscle(entries)} onMuscle={toMuscle} />
      <PlanList plan={plan} at={at} onAt={setAt} history={history} loading={loading} onStart={start} />
      <PlanOrder planId={plan.id} onPick={pick} />
      <TrainWeek entries={entries} />
      {loading ? <div className="mt-5 h-40 panel animate-pulse" /> : <WorkoutHistory entries={entries} exerciseHistory={history} />}
      {quick && <QuickLogSheet plan={quick} onSave={(e) => record(e, quick.label)} onClose={() => setQuick(null)} />}
      {result && <SessionDone result={result} onClose={() => setResult(null)} onUndo={result.quick ? undo : null} />}
    </div>
  )
}
