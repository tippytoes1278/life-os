import { useState } from 'react'
import { localDateStr } from '../../lib/date'
import Icon from '../../components/Icon'
import ExerciseSparkline from './ExerciseSparkline'

const dayOf = (iso) => localDateStr(new Date(iso))
const date = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

// True when that day's session beat every earlier one on any exercise
function newBest(entry, history) {
  const key = dayOf(entry.date)
  return (entry.workout_exercises || []).some((e) => {
    const s = (history[e.name]?.sessions || []).map((x) => ({ day: dayOf(x.date), w: Number(x.best_weight) || 0 }))
    const then = Math.max(0, ...s.filter((x) => x.day === key).map((x) => x.w)), before = s.filter((x) => x.day < key)
    return before.length > 0 && then > Math.max(...before.map((x) => x.w))
  })
}

function Card({ entry, history }) {
  const list = entry.workout_exercises || [], named = entry.notes && entry.notes.length < 24
  const sets = list.reduce((n, x) => n + (Number(x.sets) || 0), 0)
  const head = (
    <span className="min-h-[44px] flex items-center gap-2.5 text-zinc-50">
      <b className="flex-1 min-w-0 truncate">{named ? entry.notes : entry.type}</b>
      {newBest(entry, history) && <span className="rounded-full bg-acc text-ink px-2 py-0.5 text-[11px] font-bold">New best</span>}
      <span className="text-[12px] text-zinc-400">{[sets && `${sets} sets`, entry.duration != null && `${entry.duration} min`, entry.weight != null && `${entry.weight} kg`].filter(Boolean).join(', ')}</span>
      <span className="w-[44px] text-right text-[12px] text-zinc-400">{date(entry.date)}</span>
      {list.length > 0 ? <Icon name="right" className="w-3.5 h-3.5 text-zinc-400 transition-transform group-open:rotate-90" /> : <span className="w-3.5" />}
    </span>
  )
  const note = entry.notes && !named && <p className="pb-2 text-zinc-400">{entry.notes}</p>
  if (!list.length) return <div className="border-t border-line first:border-0">{head}{note}</div>
  return (
    <details className="group border-t border-line first:border-0">
      <summary>{head}</summary>
      <ul className="pb-2">
        {list.map((e, i) => (
          <li key={i} className="flex items-center gap-2 py-1 text-zinc-50"><span className="flex-1">{e.name}</span>
            <span className="text-zinc-400">{[e.sets && e.reps && `${e.sets} × ${e.reps}`, e.weight_kg && `${e.weight_kg} kg`].filter(Boolean).join(', ')}</span><ExerciseSparkline sessions={history[e.name]?.sessions} /></li>
        ))}
      </ul>
      {note}
    </details>
  )
}

export default function WorkoutHistory({ entries = [], exerciseHistory = {} }) {
  const [all, setAll] = useState(false)
  return (
    <section>
      <h2 className="head">Recent sessions</h2>
      {!entries.length && <p className="text-zinc-400">No sessions yet. Your first one starts the Gym bar.</p>}
      {entries.length > 0 && <div className="panel px-3.5">{(all ? entries : entries.slice(0, 5)).map((e) => <Card key={e.id} entry={e} history={exerciseHistory} />)}</div>}
      {!all && entries.length > 5 && <button onClick={() => setAll(true)} className="tap w-full h-11 font-bold text-acc">Show all {entries.length}</button>}
    </section>
  )
}
