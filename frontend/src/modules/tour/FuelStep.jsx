import { useState } from 'react'
import FillJack from '../diet/FillJack'
import Icon from '../../components/Icon'
import { MEALS } from './sample'

// Tick a meal and Jack fills with colour, as on the Fuel tab
export default function FuelStep({ say }) {
  const [ate, setAte] = useState(MEALS.map((_, i) => i === 0))
  function tick(i) {
    const next = ate.map((v, j) => (j === i ? !v : v))
    navigator.vibrate?.(8); setAte(next)
    say(next.every(Boolean) ? 'Full tank. That’s how a good day looks.' : 'One tap, logged. Ate something else? Snap it or search.', true)
  }
  return (
    <div className="min-h-full flex flex-col justify-center">
      <div className="flex items-center gap-3">
        <FillJack meals={[ate.filter(Boolean).length, MEALS.length]} size="h-[min(44dvh,420px)] w-[140px] min-h-[280px]" />
        <ul className="flex-1 min-w-0">
          {MEALS.map((m, i) => (
            <li key={m.slot + i} className="border-b border-zinc-50/15 last:border-0">
              <button aria-pressed={ate[i]} onClick={() => tick(i)} className="w-full min-h-[62px] py-1.5 flex items-center gap-3 text-left text-zinc-50">
                <span className="tick !w-7 !h-7"><Icon name="check" className="w-3.5 h-3.5" weight={3.5} /></span>
                <span className="min-w-0"><span className="block text-[12px] text-zinc-400">{m.slot}</span><b className="block text-[14px] leading-tight line-clamp-2">{m.name}</b></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => say('Your camera opens. I estimate the plate, and you check it before it’s saved.', true)} className="chunk chunk-acc h-12 rounded-[16px] text-[15px] flex items-center justify-center gap-2"><Icon name="camera" className="w-5 h-5" weight={2} />Snap a meal</button>
        <button onClick={() => say('Type any dish or packet. Not there? Add your own once and it’s yours.', true)} className="quiet h-12 rounded-[16px] text-[15px]">Search food</button>
      </div>
    </div>
  )
}
