import { useState } from 'react'
import JackFigure from './JackFigure'
import { TurnBar, useTurn } from './Turn'
import { useGrow } from './useGrow'
import { topPump } from './pump'

const PLAIN = { def: 0.2, heat: {} } // until his body has loaded

// Close up on the muscle he just worked, pumped. Used between sets and on the finish screen.
export default function PumpHero({ pump, className = '', before, note, children }) {
  const g = useGrow(), top = topPump(pump), t = useTurn(top?.id === 'back' ? Math.PI : 0), [plain, setPlain] = useState(false)
  const legs = top?.id === 'legs', shown = plain ? {} : pump
  return (
    <div {...t.drag} className={`relative overflow-hidden text-zinc-50 ${className}`} style={{ ...t.drag.style }}>
      <div className="absolute left-1/2 -translate-x-1/2 h-[215%]" style={{ top: legs ? '-112%' : '-6%' }}>
        <JackFigure look={g?.look ? g.look(3, shown) : { ...PLAIN, heat: shown }} turn={t.turn} className="relative h-full" label={top ? `Jack, ${top.label.toLowerCase()} pumped` : 'Jack'} />
      </div>
      {top && <p className="absolute left-3.5 top-3 w-[86px] leading-tight"><span className="text-[12px]">{top.label}</span><b className="num block text-[21px]">{top.cm && !plain ? `+${top.cm.toFixed(1)}` : plain ? '0' : 'On'}</b><span className="text-[12px]">{top.cm ? 'cm, about' : ''}</span></p>}
      {note && <p className="absolute right-3.5 top-3 w-[96px] text-right text-[12px] leading-tight">{note}</p>}
      <TurnBar t={t} className={`absolute right-3 ${before ? 'bottom-8' : 'bottom-3'}`} />
      {before && top && <button onClick={() => setPlain(!plain)} aria-pressed={plain} className="tap absolute left-3 bottom-8 h-[42px] px-4 rounded-full bg-tint text-[12px] font-bold">{plain ? 'Show pumped' : 'Show before'}</button>}
      {children}
    </div>
  )
}
