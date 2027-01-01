import { useState } from 'react'
import { PLANS } from '../../data/workoutTemplates'
import { swapsFor } from '../../data/exerciseGuide'
import Icon from '../../components/Icon'
import { useSession, isDone } from './useSession'
import { link } from './supersets'
import { mmss } from './RestDock'
import SessionList from './SessionList'
import WarmUp from './WarmUp'
import GuidedExercise from './GuidedExercise'
import GuidedSuperset from './GuidedSuperset'
import { SwapSheet, HurtSheet, PairSheet } from './SessionSheets'
import ExercisePicker from './ExercisePicker'
import EndSheet from './EndSheet'

// A guided workout: the list, a warm-up, then one exercise at a time with a rest between sets.
// logs: readLogs() from planSession.js. lastFeel: { name: 1 to 5 }.
export default function Session({ plan, error, logs, lastFeel, exerciseHistory, onFinish, onExit, onQuit }) {
  const s = useSession(plan, logs)
  const [sheet, setSheet]   = useState(null) // swap | hurt | pair | add | end
  const [saving, setSaving] = useState(false)
  const close = () => setSheet(null)
  const group = s.groups[s.g], ex = s.exercises[s.idx], nextGroup = s.groups[s.after]
  const nextName = nextGroup && nextGroup.indices.map((i) => s.exercises[i].name).join(' + ')
  const quit = () => { s.clear(); onQuit() }

  async function finish() {
    if (!s.done) return setSheet('end')
    setSaving(true)
    // keep each set's real number, so a skipped set 1 doesn't turn set 2 into 'set 1'
    const used = s.exercises.map((e) => ({ ...e, sets: e.sets.map((x, i) => ({ ...x, n: i + 1 })).filter((x) => x.done).map((x) => ({ ...x, drops: (x.drops || []).filter((d) => d.done) })) })).filter((e) => e.sets.length)
    const ok = await onFinish({ type: plan.type, duration: Math.max(1, Math.round(s.ms / 60000)), notes: plan.label, exercises: used })
    setSaving(false)
    if (ok !== false) s.clear()
    else close()
  }
  const onward = () => (nextGroup ? s.goGroup(s.after) : finish())
  const nextLabel = nextGroup ? `${s.after > s.g ? 'Next' : 'Back to'}${s.after > s.g ? ':' : ''} ${nextName}` : saving ? 'Saving…' : 'Finish workout'

  const sheets = (
    <>
      {sheet === 'swap' && <SwapSheet ex={ex} exercises={s.exercises} lower={plan.type === 'Legs'} onClose={close} onPick={(n) => { s.swap(n); close() }} />}
      {sheet === 'hurt' && <HurtSheet canSwap={swapsFor(ex, s.exercises).length > 0} next={nextName} onClose={close} onSwap={() => setSheet('swap')} onStop={() => { s.patch(s.idx, { skipped: true }); close(); onward() }} />}
      {sheet === 'pair' && <PairSheet ex={ex} exercises={s.exercises} onClose={close} onPick={(i) => { const r = link(s.exercises, s.idx, i); s.setExercises(r.exercises); s.setIdx(r.focus); close() }} />}
      {sheet === 'add' && <ExercisePicker exclude={s.exercises.map((e) => e.name)} onPick={(n) => { s.add(n); close() }} onClose={close}
        mine={[...new Set([...PLANS.flatMap((p) => p.exercises.map((e) => e.name)), ...Object.keys(exerciseHistory)])]} />}
      {sheet === 'end' && <EndSheet done={s.done} saving={saving} onClose={close} onSave={finish} onDiscard={quit} onPause={() => { s.pause(); onExit() }} />}
    </>
  )
  if (s.view === 'list') return <><SessionList plan={plan} s={s} onAdd={() => setSheet('add')} onClose={() => (s.startedAt ? setSheet('end') : quit())} />{sheets}</>

  const warming = s.view === 'warm'
  const bars = [s.warm.every(Boolean), ...s.groups.map((x) => x.indices.every((i) => isDone(s.exercises[i])))], here = warming ? 0 : s.g + 1
  return (
    <div className="max-w-md mx-auto px-4 pb-[150px]">
      <header className="sticky top-0 z-20 -mx-4 px-4 pb-2.5 bg-zinc-950" style={{ paddingTop: 'calc(8px + env(safe-area-inset-top))' }}>
        <div className="-ml-2.5 flex items-center">
          <button onClick={() => s.setView('list')} aria-label="All exercises" className="tap w-[46px] h-[46px] grid place-items-center text-zinc-50"><Icon name="back" weight={3} /></button>
          <p className="flex-1 font-extrabold text-zinc-50">{warming ? 'Warm-up' : `Exercise ${here} of ${s.groups.length}`}</p>
          <p className="font-extrabold tabular-nums text-zinc-50">{mmss(Math.floor(s.ms / 1000))}</p>
        </div>
        <div className="flex gap-1.5" aria-hidden="true">{bars.map((d, i) => <span key={i} className={`flex-1 h-1 rounded ${d ? 'bg-zinc-50' : i === here ? 'bg-acc' : 'bg-zinc-50/20'}`} />)}</div>
      </header>
      <div key={warming ? 'warm' : `${s.g}-${ex.name}`} className="animate-fade-in">
        {error && <p role="alert" className="alert mb-3">{error}</p>}
        {warming ? <WarmUp s={s} />
          : group.letter ? <GuidedSuperset s={s} group={group} lastSession={Object.fromEntries(Object.entries(logs).map(([n, l]) => [n, l.sets]))} history={exerciseHistory} onward={onward} nextLabel={nextLabel} />
            : <GuidedExercise s={s} log={logs[ex.name]} history={exerciseHistory[ex.name]} lastFeel={lastFeel[ex.name]} onSheet={setSheet} onward={onward} nextLabel={nextLabel} />}
      </div>
      {sheets}
    </div>
  )
}
