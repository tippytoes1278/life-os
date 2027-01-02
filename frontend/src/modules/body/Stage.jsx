import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import JackFigure from '../grow/JackFigure'
import { TurnBar, useTurn } from '../grow/Turn'
import { PARTS } from './parts'
import { place } from '../../lib/jack/figure'

const PLAIN = { def: 0.2 }

// Jack, as his logs have built him, with a label for every part of the day. Drag him round to see his back. Tap one and the camera flies to it; `panel` is what opens underneath.
export default function Stage({ look, pins, part, onPart, panel, size = 'h-[calc(100dvh-232px)] min-h-[430px] max-h-[660px]' }) {
  const box = useRef(null), body = useRef(null), refs = useRef({})
  const [m, setM] = useState(null) // sizes: stage, picture, and where each label starts

  const measure = useCallback(() => {
    const st = box.current, im = body.current
    if (!st || !im?.offsetWidth) return
    const pin = Object.fromEntries(Object.entries(refs.current).filter(([, b]) => b).map(([k, b]) => [k, { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth }]))
    setM({ W: st.clientWidth, H: st.clientHeight, iw: im.offsetWidth, ih: im.offsetHeight, pin })
  }, [])
  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure); ro.observe(box.current); ro.observe(body.current)
    return () => ro.disconnect()
  }, [measure])

  const t = useTurn()
  useEffect(() => { if (part) t.spin(part === 'back' ? Math.PI : 0) }, [part]) // eslint-disable-line react-hooks/exhaustive-deps
  const p = PARTS[part], eye = p && place(p.at)
  const fly = p && m ? `translate(${(0.5 - eye[0]) * m.iw * p.z * 0.55}px,${m.H * 0.2 - m.H / 2 + (0.5 - eye[1]) * m.ih * p.z}px) scale(${p.z})` : 'none'
  const hide = part ? 'opacity-0 invisible' : ''
  return (
    <section ref={box} {...t.drag} aria-label="Jack" className={`relative select-none -mx-3.5 mt-1 overflow-hidden ${size}`}>
      <span className="absolute left-1/2 top-1/2 w-[300px] h-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#dce8cf2e,transparent)] hidden dark:block" aria-hidden="true" />
      {m && (
        <svg viewBox={`0 0 ${m.W} ${m.H}`} className={`absolute inset-0 w-full h-full z-[1] pointer-events-none transition-opacity duration-200 ${hide || (t.front ? '' : 'opacity-0')}`} aria-hidden="true">
          {Object.entries(PARTS).map(([k, { at: spot, side }]) => {
            const b = m.pin[k], at = place(spot)
            if (!b) return null
            const x = (m.W - m.iw) / 2 + at[0] * m.iw, y = (m.H - m.ih) / 2 + at[1] * m.ih, l = side === 'l', bx = l ? b.x + b.w + 2 : b.x - 2, by = b.y + 10, bend = Math.abs(y - by) * 0.5 + 4
            return <g key={k}><path d={`M${bx} ${by}H${l ? Math.max(bx, x - bend) : Math.min(bx, x + bend)}L${x} ${y}`} fill="none" className="stroke-zinc-50" strokeOpacity=".5" /><circle cx={x} cy={y} r="3.5" fill="#FF4A1C" stroke="#fff" strokeWidth="1.5" /></g>
          })}
        </svg>
      )}
      <div className="absolute inset-0 transition-transform duration-[550ms] ease-[cubic-bezier(.3,.8,.2,1)]" style={{ transform: fly }} onClick={() => part && onPart(null)}>
        <JackFigure ref={body} look={look || PLAIN} turn={t.turn} label="Jack, your avatar" className="absolute left-1/2 top-[1.5%] h-[97%] -translate-x-1/2 drop-shadow-[0_10px_8px_#14211a33]" />
      </div>
      {Object.entries(PARTS).map(([k, { label, side, y }]) => {
        const pin = pins[k]
        return (
          <button key={k} ref={(b) => { refs.current[k] = b }} onClick={() => { navigator.vibrate?.(8); onPart(k) }} aria-label={`${label}: ${pin.value}${pin.unit || ''}`}
            className={`absolute z-[2] w-[78px] min-h-[52px] text-left text-zinc-50 transition-opacity duration-200 ${side === 'l' ? 'left-3.5' : 'right-3.5'} ${hide}`} style={{ top: `${y}%` }}>
            <span className="block text-[12px] leading-tight text-zinc-400 truncate">{label}</span>
            <span className="block mb-1 text-[11.5px] leading-tight whitespace-nowrap"><b className="num text-[19px]">{pin.value}</b>{pin.unit}</span>
            {pin.chart}
          </button>
        )
      })}
      {!part && <TurnBar t={t} small className="absolute left-1/2 -translate-x-1/2 bottom-0 z-[2]" />}
      {part && panel}
    </section>
  )
}
