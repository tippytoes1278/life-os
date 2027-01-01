import { useProfile } from '../../lib/profile'
import { phaseFrom } from '../../lib/phase'

// A point along one cubic curve
const cubic = (p, t) => [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k])
const BUILD = [[0, 72], [70, 68], [110, 22], [196, 20]], CUT = [[196, 20], [262, 19], [268, 54], [358, 58]]

// The road: build up to the month you chose, then cut. The pin is today. Your weight is a fact, never a target.
export default function BuildMap({ weight, onWeigh }) {
  const p = phaseFrom(useProfile()?.answers)
  const at = p ? Math.min(1.97, Math.max(0.02, p.at)) : 0
  const [x, y] = at <= 1 ? cubic(BUILD, at) : cubic(CUT, at - 1)
  return (
    <section className="panel mt-2 px-3.5 py-3 text-zinc-50">
      <div className="flex items-center gap-3">
        <p className="flex-1"><b className="num text-[26px] leading-none">{weight ? weight.toFixed(1) : '–'}</b> {weight ? 'kg' : 'no weigh-in yet'}{p && <span className="block text-zinc-400">{p.cut ? 'Cutting, keep the muscle' : `Building${p.month ? `, cut in ${p.month}` : ', then cut'}`}</span>}</p>
        <button onClick={onWeigh} className="chunk chunk-acc h-10 px-4 rounded-full">Log weight</button>
      </div>
      {p && (
        <svg viewBox="-6 0 370 96" className="mt-1 w-full" role="img" aria-label={`Build up${p.month ? ` until ${p.month}` : ''}, then the cut${p.bodyFat ? ` down to ${p.bodyFat}% body fat` : ''}. You are ${p.cut ? 'on the cut' : 'building'}.`}>
          <path d="M0 72C70 68 110 22 196 20V80H0Z" className="fill-zinc-50" opacity=".1" /><path d="M196 20C262 19 268 54 358 58V80H196Z" fill="#FF4A1C" opacity=".2" />
          <path d="M0 72C70 68 110 22 196 20" fill="none" className="stroke-zinc-50" strokeWidth="3" strokeLinecap="round" /><path d="M196 20C262 19 268 54 358 58" fill="none" stroke="#FF4A1C" strokeWidth="3" strokeLinecap="round" />
          <circle cx={x} cy={y} r="6.5" className="fill-tint stroke-zinc-50" strokeWidth="3" />
          <g className="fill-zinc-400" fontSize="11"><text x="0" y="93">Build</text><text x="196" y="93" textAnchor="middle">{p.month || 'Cut'}</text>{p.bodyFat && <text x="358" y="93" textAnchor="end">{p.bodyFat}% body fat</text>}</g>
        </svg>
      )}
    </section>
  )
}
