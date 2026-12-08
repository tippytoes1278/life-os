import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import { prefill } from './progress'
import ExerciseFocus from './ExerciseFocus'
import RestTimer from './RestTimer'

const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

// Session mode: one exercise at a time, sets pre-filled from last time, rest timer between sets
export default function Session({ plan, lastSession, exerciseHistory, onFinish, onExit }) {
  const { draft, save, clear } = useDraftPersistence('draft_session', {
    planId: plan.id, startedAt: Date.now(), idx: 0, exercises: prefill(plan.exercises, lastSession),
  })
  const [exercises, setExercises] = useState(draft.exercises)
  const [idx, setIdx]             = useState(draft.idx)
  const [rest, setRest]           = useState(null)
  const [now, setNow]             = useState(Date.now())
  const [adding, setAdding]       = useState('')
  const [saving, setSaving]       = useState(false)

  useEffect(() => { save({ ...draft, exercises, idx }) }, [exercises, idx]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  // Focus mode: hide the dock while a session is running
  useEffect(() => { document.body.dataset.focus = '1'; return () => { delete document.body.dataset.focus } }, [])

  const total = exercises.reduce((n, e) => n + e.sets.length, 0)
  const done  = exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0)
  const ex = exercises[idx]
  const last = idx === exercises.length - 1

  function addExercise(e) {
    e.preventDefault()
    if (!adding.trim()) return
    setExercises([...exercises, { name: adding.trim(), sets: [{ reps: '10', weight_kg: '', done: false }] }])
    setIdx(exercises.length); setAdding('')
  }

  async function finish() {
    setSaving(true)
    const minutes = Math.max(1, Math.round((Date.now() - draft.startedAt) / 60000))
    const used = exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length)
    const ok = await onFinish({ type: plan.type, duration: minutes, notes: plan.label, exercises: used })
    setSaving(false)
    if (ok !== false) clear()
  }

  return (
    <div className="max-w-md mx-auto px-5 pt-6 pb-6 space-y-6">
      <header className="flex items-center justify-between">
        <button onClick={onExit} className="h-10 px-4 -ml-2 rounded-full text-sm font-semibold text-zinc-300 hover:bg-zinc-900">Pause</button>
        <p className="text-sm font-semibold text-zinc-300">{plan.label} <span className="tabular-nums text-zinc-500">· {clock(now - draft.startedAt)}</span></p>
        <p className="text-sm tabular-nums text-zinc-400"><span className="text-gym font-bold">{done}</span>/{total}</p>
      </header>
      <svg className="w-full h-2 -mt-2" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="1" x2="100" y2="1" stroke="#4E4764" strokeWidth="1" strokeDasharray="1.5 1.5" />
        <line x1="0" y1="1" x2={total ? (done / total) * 100 : 0} y2="1" stroke="#4F7BFF" strokeWidth="2" style={{ transition: 'all 400ms' }} />
      </svg>

      <nav aria-label="Exercises" className="-mx-5 px-5 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {exercises.map((e, i) => {
          const complete = e.sets.length && e.sets.every((s) => s.done)
          return (
            <button key={i} onClick={() => setIdx(i)} aria-current={i === idx ? 'step' : undefined}
              className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold transition ${i === idx ? 'bg-zinc-50 text-zinc-950' : complete ? 'bg-gym/20 text-gym' : 'bg-zinc-900 text-zinc-400'}`}>
              {complete ? '✓ ' : ''}{e.name.split(' ').slice(0, 2).join(' ')}
            </button>
          )
        })}
        <form onSubmit={addExercise} className="shrink-0">
          <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="+ Exercise"
            className="h-9 w-28 focus:w-44 transition-all rounded-full bg-zinc-900 px-3.5 text-sm text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-gym" />
        </form>
      </nav>

      {ex && <ExerciseFocus ex={ex} lastSets={lastSession[ex.name]} history={exerciseHistory[ex.name]}
        onChange={(u) => setExercises(exercises.map((e, i) => (i === idx ? u : e)))}
        onSetDone={() => setRest({ startedAt: Date.now() })} />}

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="h-14 rounded-2xl bg-zinc-900 font-bold text-zinc-300 disabled:opacity-30">Previous</button>
        {last
          ? <button disabled={!done || saving} onClick={finish} className="h-14 rounded-2xl bg-business text-zinc-950 font-extrabold disabled:opacity-40">{saving ? 'Saving…' : 'Finish session'}</button>
          : <button onClick={() => setIdx(idx + 1)} className="h-14 rounded-2xl bg-zinc-50 text-zinc-950 font-extrabold">Next exercise</button>}
      </div>
      {!last && done > 0 && <button onClick={finish} disabled={saving} className="w-full text-sm font-semibold text-zinc-400">Finish early and save {done} sets</button>}
      {rest && <RestTimer startedAt={rest.startedAt} onClose={() => setRest(null)} />}
    </div>
  )
}
