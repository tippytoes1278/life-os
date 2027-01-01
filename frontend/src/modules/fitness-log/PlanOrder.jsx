import { PLANS } from '../../data/workoutTemplates'
import { useSchedule } from '../../lib/schedule'

// The order of sessions, next one first. Any of them can be picked for today; the last ones are always available.
export default function PlanOrder({ planId, onPick }) {
  const { upcoming } = useSchedule()
  const order = [...new Map(upcoming.map((p) => [p.id, p])).values()], extra = PLANS.filter((p) => !order.includes(p))
  return (
    <div className="row gap-1.5 mt-2.5" role="radiogroup" aria-label="Sessions in order">
      {[...order, ...extra].map((p, i) => (
        <button key={p.id} role="radio" aria-checked={p.id === planId} onClick={() => onPick(p.id)}
          className={`tap shrink-0 h-10 pl-1.5 pr-3.5 rounded-full flex items-center gap-2 font-bold ${p.id === planId ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>
          <span className={`w-7 h-7 rounded-full grid place-items-center text-[12px] ${p.id === planId ? 'bg-acc text-ink' : 'bg-zinc-950'}`}>{i < order.length ? i + 1 : '+'}</span>{p.label}</button>
      ))}
    </div>
  )
}
