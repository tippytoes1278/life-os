// The small charts used everywhere. Colour comes from the text colour, or `color`.

// One bar per value. `hi` is the top of the scale; the last bar can be picked out as today.
export function Bars({ values, hi, h = 18, labels, today, color = 'currentColor' }) {
  const top = hi || Math.max(1, ...values.map((v) => v || 0))
  return (
    <span className="flex items-end gap-[3px] w-full" aria-hidden="true">
      {values.map((v, i) => (
        <span key={i} className="flex-1 flex flex-col justify-end">
          <span className="block rounded-[2px] transition-[height] duration-300" style={{ height: Math.max(2, Math.min(1, (v || 0) / top) * h), background: color, opacity: !v ? 0.25 : today && i < values.length - 1 ? 0.55 : 1 }} />
          {labels && <span className="text-[11px] leading-[15px] text-center">{labels[i]}</span>}
        </span>
      ))}
    </span>
  )
}

// A trend line, oldest first, ending in a dot
export function Spark({ values, h = 20, color = 'currentColor', area }) {
  const v = values.filter((x) => x != null)
  if (v.length < 2) return <span className="block" style={{ height: h }} />
  const lo = Math.min(...v), gap = Math.max(...v) - lo || 1, W = 100
  const pt = v.map((x, i) => [(i / (v.length - 1)) * W, h - 3 - ((x - lo) / gap) * (h - 6)]), end = pt[pt.length - 1]
  const line = pt.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')
  return (
    <span className="relative block" style={{ height: h }} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
        {area && <path d={`M${line}L${W} ${h}L0 ${h}Z`} fill={color} opacity=".14" />}
        <path d={`M${line}`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute right-0 w-[7px] h-[7px] -mr-[3px] -mt-[3.5px] rounded-full" style={{ top: end[1], background: color }} />
    </span>
  )
}

export const Meter = ({ value, color = 'currentColor', className = 'h-1' }) => (
  <span className={`relative block rounded-full overflow-hidden ${className}`} aria-hidden="true">
    <span className="absolute inset-0 opacity-20" style={{ background: color }} />
    <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300" style={{ width: `${Math.min(1, Math.max(0, value || 0)) * 100}%`, background: color }} />
  </span>
)

// n small pieces: true filled, false outlined, null empty
export const Dots = ({ values, round }) => (
  <span className="flex gap-[3px]" aria-hidden="true">
    {values.map((v, i) => <span key={i} className={`${round ? 'w-[9px] h-[9px] rounded-full' : 'flex-1 h-[5px] rounded-full'} ${v ? 'bg-zinc-50' : v === false && round ? 'border-[1.5px] border-zinc-50' : 'bg-zinc-50/20'}`} />)}
  </span>
)
