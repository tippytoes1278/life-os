import SetRow from './SetRow'
import { SetControls, InjuryNote } from './SetControls'
import { Thumb } from './demo/DemoStage'
import ExerciseSparkline from './ExerciseSparkline'

// Two or more exercises back to back: round by round, rest only after the last one in each round
export default function SupersetFocus({ group, letter, lastSession, exerciseHistory, onChange, onSetDone, onUnlink }) {
  const rounds = Math.max(...group.map(({ ex }) => ex.sets.length))
  const roundDone = (r) => group.every(({ ex }) => !ex.sets[r] || (ex.sets[r].done && (ex.sets[r].drops || []).every((d) => d.done)))

  return (
    <section className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-acc">Superset {letter}</p>
          <h2 className="text-[17px] leading-tight font-extrabold text-zinc-50">{group.map(({ ex }) => ex.name).join(' + ')}</h2>
        </div>
        <button type="button" onClick={onUnlink} className="shrink-0 mt-1 h-9 px-3 rounded-full bg-tint text-zinc-50 text-sm font-semibold">Unlink</button>
      </div>
      <div className="flex gap-2.5">{group.map(({ ex }) => <Thumb key={ex.name} name={ex.name} className="flex-1 min-w-0 h-[104px]" />)}</div>
      <div className="space-y-1 text-sm text-zinc-400">
        {group.map(({ ex }, k) => (
          <p key={ex.name} className="flex items-center gap-2"><span className="font-bold text-acc">{letter}{k + 1}</span>
            {exerciseHistory[ex.name]?.pbWeight ? <>Best {exerciseHistory[ex.name].pbWeight.weight_kg} kg × {exerciseHistory[ex.name].pbWeight.reps ?? '–'}</> : 'No history yet'}
            <ExerciseSparkline sessions={exerciseHistory[ex.name]?.sessions} /></p>
        ))}
      </div>

      {group.map(({ ex }) => <InjuryNote key={ex.name} name={ex.name} />)}

      {Array.from({ length: rounds }, (_, r) => (
        <div key={r} className={`space-y-2 rounded-[18px] p-2 border ${roundDone(r) ? 'border-deep/40' : 'border-dashed border-zinc-800'}`}>
          <p className="px-2 pt-1 text-[11.5px] font-bold text-zinc-400">Round {r + 1}</p>
          {group.map(({ ex, index }, k) => ex.sets[r] && (
            <SetRow key={ex.name} n={r + 1} tag={`${letter}${k + 1}`} set={ex.sets[r]} lastSet={lastSession[ex.name]?.[r + 1]} history={exerciseHistory[ex.name]}
              onChange={(u) => onChange(index, { ...ex, sets: ex.sets.map((x, j) => (j === r ? u : x)) })}
              onComplete={() => { if (k === group.length - 1 || group.slice(k + 1).every(({ ex: e }) => !e.sets[r] || e.sets[r].done)) onSetDone() }} />
          ))}
        </div>
      ))}
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {group.map(({ ex, index }, k) => (
          <span key={ex.name} className="text-[11.5px] text-zinc-500">{letter}{k + 1}: <SetControls ex={ex} onChange={(u) => onChange(index, u)} /></span>
        ))}
      </div>
    </section>
  )
}
