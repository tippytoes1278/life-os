import SetRow from './SetRow'
import ExerciseSparkline from './ExerciseSparkline'

// One exercise, full screen: its history at a glance, then the sets
export default function ExerciseFocus({ ex, lastSets, history, onChange, onSetDone }) {
  const pb = history?.pbWeight
  const update = (i, s) => onChange({ ...ex, sets: ex.sets.map((x, j) => (j === i ? s : x)) })
  const addSet = () => { const p = ex.sets[ex.sets.length - 1] || { reps: '', weight_kg: '' }; onChange({ ...ex, sets: [...ex.sets, { reps: p.reps, weight_kg: p.weight_kg, done: false }] }) }

  return (
    <section key={ex.name} className="animate-page-in">
      <h2 className="text-[30px] leading-tight font-extrabold text-zinc-50">{ex.name}</h2>
      <div className="mt-2 flex items-center gap-3 text-sm text-zinc-400 min-h-[20px]">
        {pb ? <span>Best ever <span className="text-business font-bold">{pb.weight_kg} kg × {pb.reps ?? '–'}</span></span> : <span>No history yet. Today sets the bar.</span>}
        <ExerciseSparkline sessions={history?.sessions} />
      </div>
      <div className="mt-5 space-y-2.5">
        {ex.sets.map((s, i) => (
          <SetRow key={i} n={i + 1} set={s} lastSet={lastSets?.[i + 1]} history={history}
            onChange={(u) => update(i, u)}
            onDone={(done) => { update(i, { ...s, done }); if (done) onSetDone() }} />
        ))}
      </div>
      <div className="mt-3 flex gap-4 px-1">
        <button type="button" onClick={addSet} className="text-sm font-bold text-gym">Add a set</button>
        {ex.sets.length > 1 && !ex.sets[ex.sets.length - 1].done && (
          <button type="button" onClick={() => onChange({ ...ex, sets: ex.sets.slice(0, -1) })} className="text-sm font-semibold text-zinc-500">Remove last set</button>
        )}
      </div>
    </section>
  )
}
