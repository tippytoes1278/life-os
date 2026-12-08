import { useState, useRef } from 'react'

const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })

// Drag the line to wipe between your first and latest photo
export default function CompareSlider({ before, after }) {
  const [pos, setPos] = useState(50)
  const box = useRef(null)
  const move = (x) => { const r = box.current.getBoundingClientRect(); setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))) }
  const diff = before.weight_kg && after.weight_kg ? (after.weight_kg - before.weight_kg).toFixed(1) : null

  return (
    <section>
      <div ref={box} className="relative aspect-[3/4] rounded-[26px] overflow-hidden select-none touch-none bg-zinc-900"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX) }}
        onPointerMove={(e) => e.buttons && move(e.clientX)}>
        <img src={after.photo_url} alt={`Latest, ${fmt(after.logged_at)}`} className="absolute inset-0 w-full h-full object-cover" draggable="false" />
        <img src={before.photo_url} alt={`First, ${fmt(before.logged_at)}`} className="absolute inset-0 w-full h-full object-cover" draggable="false"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <div className="absolute inset-y-0 w-0.5 bg-zinc-50" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-zinc-50 text-zinc-950 grid place-items-center text-sm font-black shadow-xl">‹ ›</span>
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-zinc-50">{fmt(before.logged_at)}</span>
        <span className="absolute top-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-zinc-50">{fmt(after.logged_at)}</span>
        <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Compare first and latest photo" className="sr-only" />
      </div>
      {diff !== null && (
        <p className="mt-3 text-center text-sm text-zinc-300">
          {before.weight_kg} kg → {after.weight_kg} kg <span className={`font-bold ${diff <= 0 ? 'text-lifestyle' : 'text-business'}`}>({diff > 0 ? '+' : ''}{diff} kg)</span>
        </p>
      )}
    </section>
  )
}
