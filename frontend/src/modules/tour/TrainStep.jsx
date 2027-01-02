import { useEffect, useState } from 'react'
import JackFigure from '../grow/JackFigure'
import FeelPicker from '../fitness-log/FeelPicker'
import { FEELS } from '../../data/exerciseGuide'
import { SPOTS } from '../body/parts'
import { place } from '../../lib/jack/figure'
import { MOVE } from './sample'

const H = 560, PLAIN = { def: 0.2 }, back = MOVE.muscle === 'back', spot = SPOTS[MOVE.muscle]

const Number = ({ label, unit, value, step, min, onChange }) => (
  <div className="h-[52px] flex items-center gap-1.5 border-b border-line last:border-0">
    <span className="flex-1 font-bold text-[14px]">{label}</span>
    <button onClick={() => onChange(Math.max(min, value - step))} aria-label={`Less ${label.toLowerCase()}`} className="tap w-11 h-11 rounded-full bg-card text-[20px]">−</button>
    <span className="w-[76px] text-center"><b className="num text-[19px]">{value}</b> {unit}</span>
    <button onClick={() => onChange(value + step)} aria-label={`More ${label.toLowerCase()}`} className="tap w-11 h-11 rounded-full bg-card text-[20px]">+</button>
  </div>
)

// One set of the person's own first exercise: numbers, done, rest, how it felt
export default function TrainStep({ say }) {
  const [kg, setKg] = useState(10), [reps, setReps] = useState(MOVE.reps)
  const [rest, setRest] = useState(0), [feel, setFeel] = useState(null)
  useEffect(() => { if (rest < 2) return; const t = setTimeout(() => setRest(rest - 1), 1000); return () => clearTimeout(t) }, [rest])
  const done = () => { navigator.vibrate?.([10, 40, 20]); setRest(90); say('Logged. Next time it’s filled in for you. So, how was it?') }
  const felt = (n) => { setFeel(n); say(FEELS[n - 1].full, true) }
  return (
    <div className="min-h-full flex flex-col text-zinc-50">
      <div className="relative flex-1 min-h-[170px] max-h-[330px] rounded-[20px] overflow-hidden bg-zinc-900">
        <div className="absolute left-1/2 top-2" style={{ height: H, transform: `translate(-50%,${-Math.min(place([0.5, spot.look])[1], 0.44) * H}px)` }}>
          <JackFigure look={PLAIN} turn={back ? Math.PI : 0} className="relative h-full" />
          {spot.at.map(place).map(([x, y]) => <span key={`${x}${y}`} className="absolute w-[30px] h-[30px] -m-[15px] rounded-full animate-hot bg-[radial-gradient(circle,#FF4A1C_0_5px,#ff4a1c66_6px_100%)]" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />)}
        </div>
        {rest > 0 && <span role="timer" className="absolute right-3 top-3 rounded-full bg-tint px-3 py-1 font-bold animate-pop">Rest {rest} s</span>}
      </div>
      <div className="h-[170px] mt-2 flex flex-col justify-end">
        {rest > 0 ? <div className="mb-auto"><FeelPicker value={feel} onPick={felt} /></div> : (
          <>
            <div className="panel px-3.5">{MOVE.weight && <Number label="Weight" unit="kg" value={kg} step={MOVE.step} min={0} onChange={setKg} />}<Number label="Reps" unit="reps" value={reps} step={1} min={1} onChange={setReps} /></div>
            <button onClick={done} className="chunk chunk-acc mt-2 w-full h-12 shrink-0 rounded-[16px] text-[16px]">Set done</button>
          </>
        )}
      </div>
      <button onClick={() => say('Then that exercise stops, and I look for a gentler one.')} className="tap self-center h-11 px-4 font-extrabold text-zinc-400 underline underline-offset-4">Something hurts</button>
    </div>
  )
}
