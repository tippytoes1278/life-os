import { useState } from 'react'
import ExerciseSparkline from './ExerciseSparkline'

const DOT = { Push: 'bg-pink', Pull: 'bg-gym', Legs: 'bg-violet', Cardio: 'bg-lifestyle', Rest: 'bg-sun' }
const date = (iso) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

function Card({ entry, history }) {
  const list = entry.workout_exercises || []
  const named = entry.notes && entry.notes.length < 24
  const head = (
    <span className="w-full flex items-center gap-3">
      <span className={`w-3.5 h-3.5 shrink-0 rounded-full ${DOT[entry.type]}`} />
      <span className="flex-1 min-w-0"><span className="block text-[17px] leading-tight font-black text-zinc-50">{named ? entry.notes : entry.type}</span><span className="text-sm text-zinc-400">{date(entry.date)}{entry.duration != null ? `, ${entry.duration} min` : ''}{entry.weight != null ? `, ${entry.weight} kg` : ''}</span></span>
      {list.length > 0 && <span className="text-2xl font-bold text-zinc-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>}
    </span>
  )
  if (!list.length) return <div className="rounded-3xl bg-tint px-4 py-3.5">{head}{entry.notes && !named && <p className="mt-2 text-sm text-zinc-300">{entry.notes}</p>}</div>
  return (
    <details className="group rounded-3xl bg-tint px-4 py-3.5">
      <summary className="list-none cursor-pointer">{head}</summary>
      <ul className="mt-3 border-t border-line pt-2">
        {list.map((e, i) => (
          <li key={i} className="flex items-center justify-between gap-2 py-1.5 text-sm">
            <span className="font-bold text-zinc-50">{e.name} <span className="font-medium text-zinc-400">{[e.sets && e.reps && `${e.sets} × ${e.reps}`, e.weight_kg && `${e.weight_kg} kg`].filter(Boolean).join(', ')}</span></span>
            <ExerciseSparkline sessions={history[e.name]?.sessions} />
          </li>
        ))}
      </ul>
      {entry.notes && !named && <p className="mt-2 text-sm text-zinc-300">{entry.notes}</p>}
    </details>
  )
}

export default function WorkoutHistory({ entries = [], exerciseHistory = {} }) {
  const [all, setAll] = useState(false)
  return (
    <section>
      <h2 className="head">Recent sessions</h2>
      {!entries.length && <p className="px-1 text-zinc-400">No sessions yet. Your first one starts the Gym ring.</p>}
      <div className="flex flex-col gap-2.5">{(all ? entries : entries.slice(0, 5)).map((e) => <Card key={e.id} entry={e} history={exerciseHistory} />)}</div>
      {!all && entries.length > 5 && <button onClick={() => setAll(true)} className="quiet mt-2.5 w-full h-12 rounded-[20px]">Show all {entries.length}</button>}
    </section>
  )
}
