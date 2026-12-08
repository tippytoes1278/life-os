// Jack, drawn from his levels: Gym shapes the body, Business grows the skyline, Lifestyle lights the aura.
export default function Avatar({ tracks }) {
  const gym  = Math.min(tracks?.gym?.level || 1, 10)
  const biz  = Math.min(tracks?.business?.level || 1, 10)
  const life = tracks?.lifestyle?.form ?? 0
  const sh   = 18 + gym * 2.2   // shoulder half-width
  const waist = 13 + Math.max(0, 4 - gym * 0.4)
  const arm  = 5 + gym * 0.6
  const towers = Array.from({ length: 3 + Math.floor(biz / 2) }, (_, i) => i)

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" role="img" aria-label="Jack, your avatar">
      <defs>
        <radialGradient id="aura"><stop offset="0%" stopColor="#a78bfa" stopOpacity={0.15 + life / 220} /><stop offset="100%" stopColor="#a78bfa" stopOpacity="0" /></radialGradient>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#18181b" /><stop offset="100%" stopColor="#27272a" /></linearGradient>
      </defs>
      <rect width="200" height="200" rx="24" fill="url(#sky)" />
      {/* Business: the skyline Jack is building */}
      {towers.map((i) => {
        const h = 30 + ((i * 37) % 50) + biz * 4
        return <rect key={i} x={8 + i * (184 / towers.length)} y={170 - h} width={184 / towers.length - 6} height={h} rx="2" fill="#3f3f46" opacity={0.5 + (i % 3) * 0.15} />
      })}
      {biz >= 3 && <text x="100" y="40" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="4" fill="#fbbf24" opacity="0.8">REBEL</text>}
      <rect y="170" width="200" height="30" fill="#09090b" />
      {/* Lifestyle: calm aura */}
      <circle cx="100" cy="112" r="70" fill="url(#aura)" />
      {/* Gym: body */}
      <g fill="#e4e4e7">
        <circle cx="100" cy="68" r="15" />
        <path d={`M${100 - sh} 92 Q100 84 ${100 + sh} 92 L${100 + waist} 140 L${100 - waist} 140 Z`} />
        <rect x={100 - sh - arm} y="92" width={arm} height="40" rx={arm / 2} />
        <rect x={100 + sh} y="92" width={arm} height="40" rx={arm / 2} />
        <rect x={100 - waist + 2} y="140" width={waist - 3} height="32" rx="4" />
        <rect x="101" y="140" width={waist - 3} height="32" rx="4" />
      </g>
      <rect x={100 - waist} y="138" width={waist * 2} height="5" rx="2" fill="#7c3aed" />
    </svg>
  )
}
