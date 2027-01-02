import { useEffect } from 'react'
import JackFigure from '../grow/JackFigure'
import { TurnBar, useTurn } from '../grow/Turn'
import { useGrow } from '../grow/useGrow'
import { Meter, Spark } from '../../components/Charts'
import { MUSCLES, muscleOf } from '../body/model'
import { SPOTS } from '../body/parts'
import { place } from '../../lib/jack/figure'

const H = 510 // Jack's height here, taller than the window so the view can travel up and down him
const sum = (a) => a.reduce((s, n) => s + n, 0)

const PLAIN = { def: 0.2 }

// Jack's working muscles glow, and he turns round for the back. After a session he is pumped for a while. Left: how the chosen exercise is going. Right: sets per muscle in the last 7 days.
export default function TrainHero({ plan, name, range, history, sets, onMuscle }) {
  const on = name ? muscleOf(name, plan.type) : plan.kind === 'cardio' ? 'legs' : null, spot = SPOTS[on] || { look: 0, at: [] }
  const h = history[name], trend = (h?.sessions || []).map((s) => Number(s.best_weight) || null).filter(Boolean).reverse(), last = h?.sessions?.[0]
  const g = useGrow(), t = useTurn(on === 'back' ? Math.PI : 0), back = Math.cos(t.turn) < -0.96, facing = t.front || back
  useEffect(() => { t.spin(on === 'back' ? Math.PI : 0) }, [on]) // eslint-disable-line react-hooks/exhaustive-deps
  const top = Math.max(1, ...MUSCLES.map((m) => sum(sets[m.id])))
  return (
    <section {...t.drag} aria-label={plan.label} className="relative select-none -mx-3.5 h-[252px] overflow-hidden text-zinc-50">
      <div className="absolute left-1/2 top-1 transition-transform duration-500 ease-[cubic-bezier(.3,.8,.2,1)]" style={{ height: H, transform: `translate(-50%,${-place([0.5, spot.look])[1] * H}px)` }}>
        <JackFigure look={g?.look ? g.look(1) : PLAIN} turn={t.turn} className="relative h-full" />
        {facing && spot.at.map(place).map(([x, y]) => <span key={`${on}${x}${y}`} className="absolute w-[26px] h-[26px] -m-[13px] rounded-full animate-hot bg-[radial-gradient(circle,#FF4A1C_0_5px,#ff4a1c66_6px_100%)]" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />)}
      </div>
      <TurnBar t={t} small className="absolute left-3.5 bottom-1" />
      <div className="absolute left-3.5 top-2 w-[94px]">
        {name ? (
          <>
            <h2 className="text-[14px] leading-[1.15] font-black">{name}</h2>
            <p className="mt-1 text-[12px]">{last?.best_weight ? <><b className="num text-[17px]">{last.best_weight}</b> kg × <b className="num text-[17px]">{last.best_reps ?? '?'}</b></> : `${range} reps`}</p>
            <div className="my-2"><Spark values={trend} h={trend.length > 1 ? 40 : 4} color="#FF4A1C" area /></div>
            <p className="text-[11px] leading-tight text-zinc-400">{trend.length > 1 ? `${trend[0]} to ${trend[trend.length - 1]} kg, last ${trend.length} times` : last ? 'Trend starts next time' : 'No weights logged yet'}</p>
          </>
        ) : <><h2 className="text-[14px] font-black">{plan.kind === 'rest' ? 'Recovery counts' : plan.duration ? `${plan.duration} min` : plan.label}</h2><p className="mt-1 text-[12px] text-zinc-400">{plan.notes || (plan.kind === 'rest' ? 'Eat well, sleep early.' : 'Add your exercises as you go.')}</p></>}
      </div>
      <div className="absolute right-3.5 top-2 w-[76px]">
        <p className="mb-1.5 text-[11px] text-zinc-400">Sets, 7 days</p>
        {MUSCLES.map((m) => <button key={m.id} onClick={() => onMuscle(m.id)} className="block w-full pb-2.5 text-left text-[12px]"><span className="flex justify-between">{m.label}<b>{sum(sets[m.id])}</b></span><Meter value={sum(sets[m.id]) / top} color={m.id === on ? '#FF4A1C' : 'currentColor'} /></button>)}
      </div>
    </section>
  )
}
