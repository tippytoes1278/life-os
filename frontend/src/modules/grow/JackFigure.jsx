import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { lookStyle, lookTurn, useLook } from '../../hooks/useJack'
import { useCutout } from '../../lib/cutout'
import { AR, PAD } from '../../lib/jack/shape'
import { draw, figure, onFigure, outline, showPicture } from '../../lib/jack/figure'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// What the figure can do with the picture it has: { bends, turns }
export function useFigure() {
  const own = useCutout(useLook()?.url), at = lookTurn(), right = useCutout(at.right), back = useCutout(at.back), left = useCutout(at.left), [, redraw] = useState({})
  useEffect(() => onFigure(() => redraw({})), [])
  useEffect(() => { showPicture(own, lookStyle(), right && back && left ? { right, back, left } : null) }, [own, right, back, left])
  return figure()
}

// Glides from the last look to the next one and paints each step
function useGlide(canvas, box, look, turn, line) {
  const at = useRef({ look: null, turn }), drawn = useRef(null)
  const paint = () => {
    const c = canvas.current, h = box.current?.clientHeight
    if (!c || !h || !at.current.look) return
    if (line) outline(c, at.current.look, h, getComputedStyle(c).color, at.current.turn)
    else draw(c, at.current.look, h, at.current.turn)
  }
  drawn.current = paint
  useEffect(() => { at.current.turn = turn; paint() }, [turn]) // eslint-disable-line react-hooks/exhaustive-deps
  const key = JSON.stringify(look)
  useEffect(() => {
    const from = at.current.look
    if (!from || line || calm()) { at.current.look = look; paint(); return }
    let raf, t0
    const tick = (t) => {
      t0 = t0 ?? t
      const u = Math.min(1, (t - t0) / 450), e = 1 - (1 - u) ** 3, mid = { heat: {} }, mix = (a = 0, b = 0) => a + (b - a) * e
      for (const k in look) if (k !== 'heat') mid[k] = mix(from[k], look[k])
      for (const k in { ...from.heat, ...look.heat }) mid.heat[k] = mix(from.heat?.[k], look.heat?.[k])
      at.current.look = mid; paint()
      if (u < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => drawn.current()); ro.observe(box.current)
    const off = onFigure(() => drawn.current())
    return () => { ro.disconnect(); off() }
  }, [box])
}

// Jack as his logs have built him. The box is as wide as his picture and takes its height from `className`;
// the canvas reaches past it on both sides, so he has room to grow. `line` draws only his outline.
const JackFigure = forwardRef(function JackFigure({ look, turn = 0, line, className = 'h-full', style, label }, ref) {
  const box = useRef(null), canvas = useRef(null)
  useFigure()
  useImperativeHandle(ref, () => box.current)
  useGlide(canvas, box, look, turn, line)
  return (
    <span ref={box} className={`block ${className}`} style={{ aspectRatio: AR, ...style }}>
      <canvas ref={canvas} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="absolute top-0 h-full max-w-none pointer-events-none" style={{ left: `${-PAD * 100}%`, width: `${(1 + 2 * PAD) * 100}%` }} />
    </span>
  )
})
export default JackFigure
