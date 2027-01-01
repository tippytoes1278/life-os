import { memo, useEffect, useRef } from 'react'
import { draw } from './draw'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Jack doing the exercise. `live` keeps him moving; without it he holds the end position.
function DemoFigure({ demo, live, className = '', viewBox = '0 0 300 208', label }) {
  const svg = useRef(null)
  useEffect(() => {
    if (!live || still()) return
    const paths = svg.current.querySelectorAll('path')
    let id
    const frame = (ms) => {
      const t = (1 - Math.cos((ms / 3200) * 2 * Math.PI)) / 2
      draw(demo, t).forEach((p, k) => paths[k].setAttribute('d', p.d))
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [demo, live])
  return (
    <svg ref={svg} viewBox={viewBox} className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {draw(demo, 1).map((p, i) => <path key={i} d={p.d} stroke={p.s} strokeWidth={p.w} fill={p.f} />)}
    </svg>
  )
}

export default memo(DemoFigure)
