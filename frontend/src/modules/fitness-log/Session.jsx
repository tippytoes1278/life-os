import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import { prefill } from './progress'
import ExerciseFocus from './ExerciseFocus'
import SupersetFocus from './SupersetFocus'
import { groupsOf, link, unlink } from './supersets'
import ExercisePicker from './ExercisePicker'
import EndSheet from './EndSheet'
import { PLANS } from '../../data/workoutTemplates'
import RestTimer from './RestTimer'

const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

// Session mode: one exercise at a time, sets pre-filled from last time, rest timer between sets
export default function Session({ plan, lastSession, exerciseHistory, onFinish, onExit, onQuit }) {
  const { draft, save, clear } = useDraftPersistence('draft_session', {
    planId: plan.id, startedAt: Date.now(), idx: 0, exercises: prefill(plan.exercises, lastSession),
  })
  const [exercises, setExercises] = useState(draft.exercises)
  const [idx, setIdx]             = useState(draft.idx)
  const [rest, setRest]           = useState(null)
  const [now, setNow]             = useState(Date.now())
  const [picking, setPicking]     = useState(false)
  const [ending, setEnding]       = useState(false)
  const [saving, setSaving]       = useState(false)
  const [pairing, setPairing]     = useState(false)
  // Paused time never counts: add the gap since Pause was tapped, then the clock runs on from where it stopped
  const [pausedMs] = useState(() => (draft.pausedMs || 0) + (draft.pausedAt ? Date.now() - draft.pausedAt : 0))
  const activeMs = (t) => Math.max(0, t - draft.startedAt - pausedMs)

  useEffect(() => { save({ ...draft, exercises, idx, pausedMs, pausedAt: null }) }, [exercises, idx]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  // Focus mode: hide the dock while a session is running
  useEffect(() => { document.body.dataset.focus = '1'; return () => { delete document.body.dataset.focus } }, [])

  const total  = exercises.reduce((n, e) => n + e.sets.length, 0)
  const done   = exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0)
  const groups = groupsOf(exercises)
  const g      = Math.max(0, groups.findIndex((x) => x.indices.includes(idx)))
  const group  = groups[g]
  const ex     = exercises[idx]
  const last   = g === groups.length - 1
  const goGroup = (k) => setIdx(groups[k].indices[0])
  const setEx  = (i, u) => setExercises(exercises.map((e, j) => (j === i ? u : e)))

  function addExercise(name) {
    const last = lastSession[name] || {}
    const sets = [1, 2, 3].map((n) => ({ reps: last[n]?.reps != null ? String(last[n].reps) : '10', weight_kg: last[n]?.weight_kg != null ? String(last[n].weight_kg) : '', done: false }))
    setExercises([...exercises, { name, sets }])
    setIdx(exercises.length); setPicking(false)
  }

  function pause() {
    save({ ...draft, exercises, idx, pausedMs, pausedAt: Date.now() })
    onExit()
  }

  async function finish() {
    setSaving(true)
    const minutes = Math.max(1, Math.round(activeMs(Date.now()) / 60000))
    // keep each set's real number, so a skipped set 1 doesn't turn set 2 into 'set 1'
    const used = exercises.map((e) => ({ ...e, sets: e.sets.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => s.done).map((s) => ({ ...s, drops: (s.drops || []).filter((d) => d.done) })) })).filter((e) => e.sets.length)
    const ok = await onFinish({ type: plan.type, duration: minutes, notes: plan.label, exercises: used })
    setSaving(false)
    if (ok !== false) clear()
  }

  return (
    <div className="max-w-md mx-auto px-5 pb-6 space-y-6" style={{ paddingTop: 'calc(20px + env(safe-area-inset-top))' }}>
      <header className="flex items-center justify-between">
        <button onClick={() => setEnding(true)} aria-label="End workout" className="h-10 w-10 -ml-2 rounded-full grid place-items-center text-xl text-zinc-300 hover:bg-zinc-900">✕</button>
        <p className="text-sm font-semibold text-zinc-300">{plan.label} <span className="tabular-nums text-zinc-500">· {clock(activeMs(now))}</span></p>
        <p className="text-sm tabular-nums text-zinc-400"><span className="text-gym font-bold">{done}</span>/{total}</p>
      </header>
      <svg className="w-full h-2 -mt-2" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="1" x2="100" y2="1" className="stroke-zinc-700" strokeWidth="1" strokeDasharray="1.5 1.5" />
        <line x1="0" y1="1" x2={total ? (done / total) * 100 : 0} y2="1" stroke="#2F5BFF" strokeWidth="2" style={{ transition: 'all 400ms' }} />
      </svg>

      <nav aria-label="Exercises" className="-mx-5 px-5 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {groups.map((grp, k) => {
          const members = grp.indices.map((i) => exercises[i])
          const complete = members.every((e) => e.sets.length && e.sets.every((x) => x.done))
          const label = members.map((e) => e.name.split(' ').slice(0, 2).join(' ')).join(' + ')
          return (
            <button key={k} onClick={() => goGroup(k)} aria-current={k === g ? 'step' : undefined}
              className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold transition ${k === g ? 'bg-zinc-50 text-zinc-950' : complete ? 'bg-gym/20 text-gym' : 'bg-tint text-zinc-300'}`}>
              {complete ? '✓ ' : ''}{grp.letter && <span className="text-pink font-bold">{grp.letter} </span>}{label}
            </button>
          )
        })}
        <button onClick={() => setPicking(true)} className="shrink-0 h-9 px-3.5 rounded-full bg-gym/20 text-gym text-sm font-bold">+ Exercise</button>
      </nav>

      {ex && (group.letter
        ? <SupersetFocus key={group.letter} letter={group.letter} group={group.indices.map((i) => ({ ex: exercises[i], index: i }))}
            lastSession={lastSession} exerciseHistory={exerciseHistory} onChange={setEx}
            onSetDone={() => setRest({ startedAt: Date.now() })} onUnlink={() => setExercises(unlink(exercises, group.letter))} />
        : <ExerciseFocus ex={ex} lastSets={lastSession[ex.name]} history={exerciseHistory[ex.name]}
            onChange={(u) => setEx(idx, u)} onSetDone={() => setRest({ startedAt: Date.now() })}
            onSuperset={exercises.length > 1 ? () => setPairing(true) : null} />)}

      {pairing && (
        <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label="Pick a superset partner">
          <button aria-label="Close" className="absolute inset-0 bg-[#1B1020]/70" onClick={() => setPairing(false)} />
          <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto rounded-t-[32px] bg-card p-5 pb-10 animate-sheet-up">
            <h3 className="text-xl font-extrabold text-zinc-50">Superset {ex.name} with…</h3>
            <p className="mt-1 text-sm text-zinc-400">You'll alternate sets, and rest after each round.</p>
            <div className="mt-4 space-y-2 max-h-[50dvh] overflow-y-auto">
              {exercises.map((e, i) => i !== idx && (
                <button key={e.name} onClick={() => { const r = link(exercises, idx, i); setExercises(r.exercises); setIdx(r.focus); setPairing(false) }}
                  className="w-full text-left rounded-2xl bg-tint px-4 py-3.5 font-semibold text-zinc-100 active:bg-zinc-800">
                  {e.name}{e.superset && <span className="ml-2 text-[13px] text-pink">in superset {e.superset}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button disabled={g === 0} onClick={() => goGroup(g - 1)} className="h-14 rounded-2xl bg-tint font-extrabold text-zinc-50 disabled:opacity-30">Previous</button>
        {last
          ? <button disabled={!done || saving} onClick={finish} className="h-14 rounded-2xl chunk chunk-sun font-extrabold disabled:opacity-40">{saving ? 'Saving…' : 'Finish session'}</button>
          : <button onClick={() => goGroup(g + 1)} className="h-14 rounded-2xl chunk chunk-pink font-extrabold">Next exercise</button>}
      </div>
      {!last && done > 0 && <button onClick={finish} disabled={saving} className="w-full text-sm font-semibold text-zinc-400">Finish early and save {done} {done === 1 ? 'set' : 'sets'}</button>}
      {picking && (
        <ExercisePicker exclude={exercises.map((e) => e.name)} onPick={addExercise} onClose={() => setPicking(false)}
          mine={[...new Set([...PLANS.flatMap((p) => p.exercises.map((e) => e.name)), ...Object.keys(exerciseHistory)])]} />
      )}
      {ending && <EndSheet done={done} saving={saving} onClose={() => setEnding(false)} onPause={pause}
        onSave={finish} onDiscard={() => { clear(); onQuit() }} />}
      {rest && <RestTimer startedAt={rest.startedAt} onClose={() => setRest(null)} />}
    </div>
  )
}
