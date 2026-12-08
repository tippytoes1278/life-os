import Avatar from './Avatar'

export const TRACKS = [
  { id: 'gym',       label: 'Gym',       color: '#4F7BFF' },
  { id: 'business',  label: 'Business',  color: '#F2B53A' },
  { id: 'lifestyle', label: 'Lifestyle', color: '#34C9A0' },
]

// Three stitched rings: the dashed line is the punched leather, the solid thread is your Form (last 14 days).
function Ring({ r, color, form, delay }) {
  const c = 2 * Math.PI * r
  const to = c * (1 - Math.max(form, 2) / 100)
  return (
    <g transform="rotate(-90 120 120)">
      <circle cx="120" cy="120" r={r} fill="none" stroke={color} strokeOpacity=".28" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" />
      <circle cx="120" cy="120" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} style={{ '--len': c, '--to': to, strokeDashoffset: to, animation: `sew 1.4s cubic-bezier(.2,.8,.2,1) ${delay}ms both` }} />
    </g>
  )
}

export default function FormRings({ tracks, onSelect }) {
  return (
    <div className="relative mx-auto w-full max-w-[280px] aspect-square">
      <svg viewBox="0 0 240 240" className="absolute inset-0 w-full h-full" aria-hidden="true">
        {TRACKS.map((t, i) => <Ring key={t.id} r={112 - i * 14} color={t.color} form={tracks?.[t.id]?.form ?? 0} delay={i * 160} />)}
      </svg>
      <div className="absolute inset-[22%] rounded-full overflow-hidden ring-1 ring-white/10 animate-breathe">
        <Avatar tracks={tracks} />
      </div>
      <div className="sr-only">
        {TRACKS.map((t) => `${t.label}: level ${tracks?.[t.id]?.level ?? 1}, form ${tracks?.[t.id]?.form ?? 0}%. `)}
      </div>
      <div className="absolute -bottom-3 inset-x-0 flex justify-center gap-1.5">
        {TRACKS.map((t) => (
          <button key={t.id} onClick={() => onSelect(t.id)}
            aria-label={`${t.label} details`}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-900/90 border border-white/10 pl-2.5 pr-3 h-8 text-xs font-semibold text-zinc-100 hover:border-white/30 active:scale-95 transition">
            <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
            {t.label}<span className="tabular-nums text-zinc-400 font-medium">{tracks?.[t.id]?.level ?? 1}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
