import { daysBetween } from './model'
import { short } from './PathGraph'

const rows = (cut) => [
  ['gym', 'Weights', 0, 5, 1, 'days'], ['k1', cut ? `Food until ${short(cut)}` : 'Food', 1400, 4000, 50, 'kcal'], ...(cut ? [['k2', `Food from ${short(cut)}`, 1400, 4000, 50, 'kcal']] : []),
  ['protein', 'Protein', 50, 220, 10, 'g'], ['sleep', 'Lights out 9:45', 0, 7, 1, 'nights'], ['junk', 'Extra meals out', 0, 5, 1, 'a week'], ['cardio', 'Cardio', 0, 4, 1, 'days'],
]

// What a habit does for him by the chosen day, against going without it
function worth(k, { g, plan, path, day, cut }) {
  if (k === 'k1' || k === 'k2') {
    const from = k === 'k2' ? Math.max(0, daysBetween(g.today, cut)) + 7 : 7
    if (from + 28 >= path.length) return 'after the dates shown here'
    const a = Math.round(((path[from + 28].w - path[from].w) / 4) * 100) * 10
    return Math.abs(a) < 20 ? 'weight holds' : `${a > 0 ? '+' : '−'}${Math.abs(a)} g a week${a < -0.0072 * g.now.w * 1000 ? ', too fast to keep muscle' : a > 0.0042 * g.now.w * 1000 ? ', mostly fat' : ''}`
  }
  const none = { gym: 0, protein: 60, sleep: 0, junk: 0, cardio: 0 }[k]
  if (plan[k] <= none) return { junk: 'none planned', gym: 'muscle slowly fades', cardio: 'a few easy walks would help' }[k] || 'room to gain here'
  const without = g.ahead({ ...plan, [k]: none }, { cut })[day], b = path[day]
  if (k === 'junk') return `adds ${Math.max(0, b.fat - without.fat).toFixed(1)} kg of fat by then`
  if (k === 'cardio') return `takes off ${Math.max(0, without.fat - b.fat).toFixed(1)} kg of fat`
  const kg = Math.max(0, b.lean - without.lean)
  return `worth ${kg.toFixed(kg < 1 ? 2 : 1)} kg of muscle`
}

// Every habit with a minus and a plus, and what it is worth
export default function HabitRows(props) {
  const { plan, onChange, cut } = props
  return (
    <div className="panel mt-2 px-3.5 text-zinc-50">
      {rows(cut).map(([k, name, lo, hi, by, unit]) => {
        const set = (d) => { navigator.vibrate?.(6); onChange({ ...plan, [k]: Math.max(lo, Math.min(hi, plan[k] + d * by)) }) }
        const btn = (d, sign, off) => <button onClick={() => set(d)} disabled={off} aria-label={`${name}: ${d < 0 ? 'less' : 'more'}`} className="tap w-10 h-10 shrink-0 rounded-full bg-card text-[19px] leading-none disabled:opacity-30">{sign}</button>
        return (
          <div key={k} className="min-h-[54px] py-1 flex items-center gap-1 border-b border-line last:border-0">
            <p className="flex-1 min-w-0 leading-tight"><b>{name}</b><span className="block text-[12px] text-zinc-400">{worth(k, props)}</span></p>
            {btn(-1, '−', plan[k] <= lo)}<p className="w-[58px] text-center leading-tight"><b className="block text-[15px]">{plan[k].toLocaleString('en-IN')}</b><span className="text-[12px] text-zinc-400">{unit}</span></p>{btn(1, '+', plan[k] >= hi)}
          </div>
        )
      })}
    </div>
  )
}
