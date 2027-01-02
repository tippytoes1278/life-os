import { useEffect, useRef, useState } from 'react'
import { useFigure } from './JackFigure'

const FULL = Math.PI * 2
export const SIDES = [['Front', 0], ['Side', Math.PI / 2], ['Back', Math.PI]]

// Turning Jack: drag him sideways (spread `drag` on his stage) or spin him to a side
export function useTurn(start = 0) {
  const [turn, setTurn] = useState(start), now = useRef(start), held = useRef(null), raf = useRef(0)
  const { turns, own } = useFigure()
  const set = (v) => { now.current = v; setTurn(v) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  function spin(to) {
    cancelAnimationFrame(raf.current)
    const a = now.current, gap = (((to - a) % FULL) + FULL) % FULL, d = gap > Math.PI ? gap - FULL : gap
    if (Math.abs(d) < 0.001) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return set(a + d)
    let t0
    const tick = (t) => { t0 = t0 ?? t; const u = Math.min(1, (t - t0) / 600); set(a + d * (1 - (1 - u) ** 3)); if (u < 1) raf.current = requestAnimationFrame(tick) }
    raf.current = requestAnimationFrame(tick)
  }
  // his own pictures are front, sides and back, so he settles on the nearest one
  const drop = () => { if (held.current && own) spin(Math.round(now.current / (Math.PI / 2)) * (Math.PI / 2)); held.current = null }
  const drag = turns ? {
    onPointerDown: (e) => { if (e.target.closest('button, input, [role=region]')) return; cancelAnimationFrame(raf.current); held.current = { x: e.clientX, turn: now.current }; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerMove: (e) => held.current && set(held.current.turn + (e.clientX - held.current.x) * 0.011),
    onPointerUp: drop, onPointerCancel: drop, // touch-action pan-y keeps scrolling up and down
    style: { touchAction: 'pan-y' },
  } : {}
  return { turn: turns ? turn : 0, spin, drag, turns, own, front: Math.cos(turn) > 0.96 || !turns }
}

// Front, Side, Back. With `small` it is one button that goes round.
export function TurnBar({ t, small, className = '' }) {
  if (!t.turns) return null
  const near = (a) => Math.cos(t.turn - a) > 0.9 || (t.own && a === SIDES[1][1] && Math.cos(t.turn + a) > 0.9), here = SIDES.findIndex(([, a]) => near(a))
  const next = () => t.spin(t.own ? (Math.round(t.turn / SIDES[1][1]) + 1) * SIDES[1][1] : SIDES[(here + 1) % 3][1]) // his own has a left and a right
  if (small) return <button onClick={next} aria-label="Turn Jack" className={`tap w-10 h-10 rounded-full bg-tint text-zinc-50 grid place-items-center ${className}`}><svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12c0-2.200 3.600-4 8-4s8 1.800 8 4-3.600 4-8 4M15 13l-3 3 3 3" /></svg></button>
  return (
    <div role="group" aria-label="Turn Jack" className={`flex rounded-full bg-tint p-[3px] ${className}`}>
      {SIDES.map(([name, a]) => <button key={name} onClick={() => t.spin(t.own && a === SIDES[1][1] && near(a) ? t.turn + Math.PI : a)} aria-pressed={near(a)} className={`tap h-9 px-2 min-[360px]:px-2.5 whitespace-nowrap rounded-full text-[12px] ${near(a) ? 'bg-deep text-white font-bold' : 'text-zinc-50'}`}>{name}</button>)}
    </div>
  )
}

// True size, or the change made three times bigger so it can be seen
export const SizeBar = ({ k, onPick, className = '' }) => (
  <div role="group" aria-label="How big to show the change" className={`flex rounded-full bg-tint p-[3px] ${className}`}>
    {[[1, 'True size'], [3, 'Change ×3']].map(([v, name]) => <button key={v} onClick={() => onPick(v)} aria-pressed={k === v} className={`tap h-9 px-2 min-[360px]:px-2.5 whitespace-nowrap rounded-full text-[12px] ${k === v ? 'bg-deep text-white font-bold' : 'text-zinc-50'}`}>{name}</button>)}
  </div>
)
export const Placeholder = ({ t, className = '' }) => (!t.front && t.turns && !t.own ? <p className={`text-[11px] leading-tight text-zinc-400 ${className}`}>Stand-in side and back</p> : null)
