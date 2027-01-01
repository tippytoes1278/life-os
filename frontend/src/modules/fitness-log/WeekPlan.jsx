import { localDateStr, weekDays } from '../../lib/date'
import { PLANS, todayPlanId } from '../../data/workoutTemplates'
import Icon from '../../components/Icon'
import { rampFor } from '../../lib/ramp'
import { minutesFor } from './planSession'

const LOOK = { 'upper-heavy': 'bg-pink text-white', 'lower-quads': 'bg-violet text-white', 'upper-width': 'bg-gym text-white', 'lower-glutes': 'bg-oats text-white', cardio: 'bg-lifestyle text-ink', hiit: 'bg-orange text-ink', rest: 'bg-sun text-ink' }
const dayOf = (iso) => localDateStr(new Date(iso))

// True when that day's session beat every earlier one on any exercise
function newBest(entry, history, key) {
  return (entry.workout_exercises || []).some((e) => {
    const s = (history[e.name]?.sessions || []).map((x) => ({ day: dayOf(x.date), w: Number(x.best_weight) || 0 }))
    const then = Math.max(0, ...s.filter((x) => x.day === key).map((x) => x.w)), before = s.filter((x) => x.day < key)
    return before.length > 0 && then > Math.max(...before.map((x) => x.w))
  })
}

// Monday to Sunday: what's planned, and what you really did
export default function WeekPlan({ entries, history, onPick }) {
  const rows = weekDays().map((d) => {
    const plan = PLANS.find((p) => p.id === todayPlanId(d.date))
    const entry = entries.find((e) => e.type !== 'Rest' && dayOf(e.date) === d.key)
    const sets = (entry?.workout_exercises || []).reduce((n, e) => n + (Number(e.sets) || 0), 0)
    const did = entry && [sets && `${sets} sets`, entry.duration && `${entry.duration} min`].filter(Boolean).join(', ')
    const planned = plan.kind === 'lift' ? `${plan.exercises.length} exercises, about ${minutesFor(plan, rampFor(d.date))} min` : plan.kind === 'cardio' ? `${plan.duration} min` : 'Recovery counts'
    return { ...d, plan, entry, best: entry && newBest(entry, history, d.key), title: entry ? (entry.notes && entry.notes.length < 24 ? entry.notes : entry.type) : plan.label,
      sub: entry ? did || 'Done' : d.today ? `Today. ${planned}` : !d.future && plan.kind !== 'rest' ? 'No session logged' : planned }
  })
  const count = rows.filter((r) => r.entry).length
  return (
    <section>
      <div className="flex items-baseline justify-between"><h2 className="head">This week's plan</h2><p className="px-1 font-extrabold text-gym">{count} {count === 1 ? 'session' : 'sessions'}</p></div>
      <ul className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <li key={r.key}>
            <button onClick={() => onPick(r.plan.id)} aria-label={`${r.date.toLocaleDateString('en-IN', { weekday: 'long' })}: ${r.title}. ${r.sub}`}
              className={`tap w-full rounded-3xl bg-tint border-[3px] ${r.today ? 'border-gym' : 'border-transparent'} px-3 py-2.5 flex items-center gap-3.5 text-left`}>
              <span className={`w-[50px] h-[50px] shrink-0 rounded-[17px] grid place-items-center text-[15px] font-black ${LOOK[r.plan.id]}`}>{r.date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
              <span className="flex-1 min-w-0"><span className="block text-[17px] leading-tight font-black text-zinc-50">{r.title}</span><span className="block text-sm text-zinc-400">{r.sub}</span></span>
              {r.best && <span className="rounded-[14px] bg-sun text-ink px-2.5 py-1.5 text-[13px] font-black">New best</span>}
              {r.entry && <span className="w-8 h-8 shrink-0 rounded-full bg-gym text-white grid place-items-center"><Icon name="check" className="w-[18px]" weight={4} label="Done" /></span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
