import Icon from '../../components/Icon'
import { lastDays } from '../body/model'

// One habit: tap to tick it. The seven marks are the last seven days. No streaks, by design.
export default function HabitRow({ habit, editing, onToggle, onDelete }) {
  const days = lastDays(), hit = days.map((d) => habit.completedDates.includes(d.key)), done = hit[6]
  return (
    <div className="flex items-center border-t border-line">
      <button aria-pressed={done} aria-label={`${habit.name}, done ${hit.filter(Boolean).length} of the last 7 days`} onClick={() => { navigator.vibrate?.(8); onToggle(habit.id) }}
        className="tap flex-1 min-w-0 min-h-[44px] py-1.5 flex items-center gap-2.5 text-left text-zinc-50">
        <span className="tick"><Icon name="check" className="w-3 h-3" weight={3.5} /></span>
        <span className="flex-1 min-w-0 break-words">{habit.name}</span>
        <span className="flex gap-[3px]" aria-hidden="true">{hit.map((x, i) => <span key={i} className={`w-[5px] h-3.5 rounded-sm ${x ? (i === 6 ? 'bg-acc' : 'bg-zinc-50') : 'bg-zinc-50/20'}`} />)}</span>
      </button>
      {editing && <button onClick={() => onDelete(habit)} aria-label={`Delete ${habit.name}`} className="tap w-11 h-11 shrink-0 text-danger grid place-items-center"><Icon name="close" className="w-4 h-4" /></button>}
    </div>
  )
}
