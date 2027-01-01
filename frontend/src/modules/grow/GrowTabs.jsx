import { quiet } from '../../lib/plan'
import GrowView from './GrowView'
import PlanView from './PlanView'
import CheckView from './CheckView'
import { useGrow } from './useGrow'
import { daysBetween } from './model'

const VIEWS = [['talk', 'Coach'], ['grow', 'Grow'], ['plan', 'Plan'], ['check', 'Weekly']]

// The switch at the top of the Jack tab. A dot on Weekly when the last check is a week old.
export function JackTabs({ view, onView }) {
  const g = useGrow(), last = g?.marks?.[g.marks.length - 1], due = g?.marks && (!last || daysBetween(last.check_date, g.today) >= 7)
  if (quiet()) return null // weight and body fat are left out for them
  return (
    <div role="tablist" aria-label="Jack" className="grid grid-cols-4 rounded-full bg-tint p-[3px]">
      {VIEWS.map(([id, name]) => <button key={id} role="tab" aria-selected={view === id} onClick={() => onView(id)} className={`tap relative h-9 rounded-full font-bold ${view === id ? 'bg-deep text-white' : 'text-zinc-50'}`}>{name}{id === 'check' && due && <span className="absolute top-2 ml-0.5 w-[7px] h-[7px] rounded-full bg-acc" aria-label=", due" />}</button>)}
    </div>
  )
}

export default function GrowPane({ view, onNavigate }) {
  const g = useGrow()
  if (!g) return <div className="mt-3 h-[420px] panel animate-pulse" />
  if (g.error) return <p role="alert" className="alert mt-3">{g.error}</p>
  if (g.empty) return <div className="panel mt-3 p-4 text-zinc-50"><b className="text-[15px]">Jack needs one weigh-in to start</b><p className="mt-1 text-zinc-400">Log your weight and he takes your shape from there.</p><button onClick={() => onNavigate('you')} className="chunk chunk-acc mt-3 h-11 px-5 rounded-2xl">Log weight</button></div>
  const View = { grow: GrowView, plan: PlanView, check: CheckView }[view]
  return <View g={g} onNavigate={onNavigate} />
}
