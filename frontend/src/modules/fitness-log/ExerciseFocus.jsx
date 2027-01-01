import SetRow from './SetRow'
import ExerciseSparkline from './ExerciseSparkline'
import { useProfile } from '../../lib/profile'
import { loadsInjury } from '../get-to-know/questions'

// Shown on exercises that load an injury he named in the get-to-know-you questions
export function InjuryNote({ name }) {
  const profile = useProfile()
  const part = profile?.completed ? loadsInjury(name, profile.answers.injury) : null
  if (!part) return null
  return <p className="mt-2 rounded-xl bg-business/15 px-3 py-2 text-sm font-semibold text-business">Mind your {part.toLowerCase()} on {name}. Keep it light, and stop if it hurts.</p>
}

export function ExerciseHeader({ ex, history, children }) {
  const pb = history?.pbWeight
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[28px] leading-tight font-extrabold text-zinc-50">{ex.name}</h2>
        {children}
      </div>
      <div className="mt-1.5 flex items-center gap-3 text-sm text-zinc-400 min-h-[20px]">
        {pb ? <span>Best ever <span className="text-business font-bold">{pb.weight_kg} kg × {pb.reps ?? '–'}</span></span> : <span>No history yet. Today sets the bar.</span>}
        <ExerciseSparkline sessions={history?.sessions} />
        {ex.range && <span className="ml-auto shrink-0">Goal {ex.range} reps</span>}
      </div>
      <InjuryNote name={ex.name} />
    </div>
  )
}

export function SetControls({ ex, onChange }) {
  const addSet = () => { const p = ex.sets[ex.sets.length - 1] || { reps: '', weight_kg: '' }; onChange({ ...ex, sets: [...ex.sets, { reps: p.reps, weight_kg: p.weight_kg, done: false }] }) }
  return (
    <div className="flex gap-4 px-1">
      <button type="button" onClick={addSet} className="text-sm font-bold text-gym">Add a set</button>
      {ex.sets.length > 1 && !ex.sets[ex.sets.length - 1].done && (
        <button type="button" onClick={() => onChange({ ...ex, sets: ex.sets.slice(0, -1) })} className="text-sm font-semibold text-zinc-500">Remove last set</button>
      )}
    </div>
  )
}

// One exercise, full screen
export default function ExerciseFocus({ ex, lastSets, history, onChange, onSetDone, onSuperset }) {
  const update = (i, s) => onChange({ ...ex, sets: ex.sets.map((x, j) => (j === i ? s : x)) })
  return (
    <section key={ex.name} className="animate-page-in space-y-5">
      <ExerciseHeader ex={ex} history={history}>
        {onSuperset && <button type="button" onClick={onSuperset} className="shrink-0 mt-1.5 h-9 px-3 rounded-full bg-violet-600/20 text-violet-300 text-sm font-bold">Superset</button>}
      </ExerciseHeader>
      <div className="space-y-2.5">
        {ex.sets.map((s, i) => (
          <SetRow key={i} n={i + 1} set={s} lastSet={lastSets?.[i + 1]} history={history} onChange={(u) => update(i, u)} onComplete={onSetDone} />
        ))}
      </div>
      <SetControls ex={ex} onChange={onChange} />
    </section>
  )
}
