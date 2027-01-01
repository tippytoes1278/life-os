import { useProfile } from '../../lib/profile'

const W = 330, H = 104, L = 38, R = 12, TOP = 12, B = 12

// Your last 30 weigh-ins, with your own goal weight as a dashed line when you've set one
export default function WeightGraph({ entries }) {
  const profile = useProfile()
  const goal = profile?.completed ? Number(profile.answers.target) || null : null
  const pts = entries.filter((e) => e.weight_kg != null).slice(0, 30).reverse().map((e) => ({ kg: Number(e.weight_kg), at: new Date(e.logged_at) }))
  if (pts.length < 2) return null

  const kg = pts.map((p) => p.kg), scale = goal ? [...kg, goal] : kg
  const min = Math.min(...scale), max = Math.max(...scale), range = max - min || 1
  const t0 = pts[0].at, span = pts[pts.length - 1].at - t0 || 1
  const x = (p) => L + ((p.at - t0) / span) * (W - L - R), y = (v) => TOP + (1 - (v - min) / range) * (H - TOP - B)
  const end = pts[pts.length - 1], delta = end.kg - kg[0]
  const day = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  return (
    <section>
      <h2 className="head">Weight</h2>
      <div className="panel px-3.5 py-3">
        <p className="flex items-baseline justify-between"><span className="text-[17px] leading-none font-black text-zinc-50">{end.kg} <span className="text-base">kg</span></span>
          <span className="text-sm font-bold text-zinc-400">{delta ? `${delta > 0 ? 'Up' : 'Down'} ${Math.abs(delta).toFixed(1)} kg` : 'No change'} since {day(t0)}</span></p>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={`Weight from ${kg[0]} kg on ${day(t0)} to ${end.kg} kg on ${day(end.at)}`}>
          {[max, min].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-zinc-700" /><text x={L - 7} y={y(v) + 4} textAnchor="end" className="fill-zinc-400" fontSize="11" fontWeight="600">{v.toFixed(1)}</text></g>)}
          {goal && <line x1={L} x2={W - R} y1={y(goal)} y2={y(goal)} className="stroke-sage" strokeWidth="2" strokeDasharray="7 6" />}
          <polyline points={pts.map((p) => `${x(p)},${y(p.kg)}`).join(' ')} fill="none" stroke="#FF4A1C" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(end)} cy={y(end.kg)} r="4.5" fill="#FF4A1C" className="stroke-tint" strokeWidth="3" />
        </svg>
        {goal && <p className="mt-1 text-sm font-extrabold text-sage">Your goal: {goal} kg</p>}
      </div>
    </section>
  )
}
