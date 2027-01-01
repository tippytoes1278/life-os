import Icon from '../../components/Icon'
import { weekDays } from '../../lib/date'

const COLORS = ['#FF7A45', '#3DE0A6', '#FFC53D', '#8FB0FF', '#FF9CC4']

// One habit: tap to tick it. The seven bars are this week, Monday first. No streaks, by design.
export default function HabitRow({ habit, index, editing, onToggle, onDelete }) {
  const color = COLORS[index % COLORS.length]
  const days = weekDays()
  const done = habit.completedDates.includes(days.find((d) => d.today).key)
  const count = days.filter((d) => habit.completedDates.includes(d.key)).length
  return (
    <div className="flex items-center gap-2">
      <button aria-pressed={done} aria-label={`${habit.name}, done ${count} of 7 days this week`} onClick={() => { navigator.vibrate?.(8); onToggle(habit.id) }}
        className={`tap flex-1 min-w-0 min-h-[72px] rounded-3xl px-4 py-2.5 flex items-center gap-3.5 text-left ${done ? 'text-ink' : 'bg-tint text-zinc-50'}`} style={done ? { background: color } : undefined}>
        <span className={`w-[38px] h-[38px] shrink-0 rounded-full border-[3px] grid place-items-center ${done ? 'bg-ink border-ink text-white animate-pop' : 'text-transparent'}`} style={done ? undefined : { borderColor: color }}><Icon name="check" className="w-5 h-5" weight={4} /></span>
        <span className="flex-1 min-w-0 text-[17px] leading-tight font-extrabold break-words">{habit.name}</span>
        <span className="flex gap-1" aria-hidden="true">
          {days.map((d) => {
            const hit = habit.completedDates.includes(d.key)
            return <span key={d.key} className={`w-2 h-[22px] rounded ${hit || done ? '' : 'bg-zinc-700'}`} style={hit ? { background: done ? '#1B1020' : color } : done ? { background: '#1B102033' } : undefined} />
          })}
        </span>
      </button>
      {editing && <button onClick={() => onDelete(habit)} aria-label={`Delete ${habit.name}`} className="tap w-12 h-12 shrink-0 rounded-full bg-tint text-danger grid place-items-center"><Icon name="close" className="w-5 h-5" weight={3} /></button>}
    </div>
  )
}
