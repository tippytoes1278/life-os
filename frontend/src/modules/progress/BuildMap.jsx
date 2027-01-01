import { useProfile } from '../../lib/profile'
import { phaseFrom } from '../../lib/phase'

// A point along one cubic curve
const cubic = (p, t) => [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k])
const BUILD = [[0, 160], [70, 150], [110, 52], [196, 48]], CUT = [[196, 48], [262, 45], [268, 120], [358, 126]]
const T = { fontWeight: 900, fontFamily: 'Figtree, sans-serif' }

// The road: build up to the month you chose, then cut. The pin is today. Your weight is a fact, never a target.
export default function BuildMap({ weight, onWeigh }) {
  const p = phaseFrom(useProfile()?.answers)
  const at = p ? Math.min(1.92, Math.max(0.09, p.at)) : 0
  const [x, y] = at <= 1 ? cubic(BUILD, at) : cubic(CUT, at - 1)
  return (
    <section className={`relative mt-3.5 rounded-[30px] overflow-hidden bg-road text-white ${p ? 'h-[332px]' : 'px-5 pt-5 pb-6'}`}>
      <div className={p ? 'absolute inset-x-5 top-[18px] flex justify-between' : 'flex justify-between mb-5'}>
        <h2 className="text-[28px] leading-[1.05] font-black">{!p ? 'Your weight' : p.cut ? <>Cutting now,<br />keep the muscle</> : <>Build now,<br />{p.month ? `cut in ${p.month}` : 'then cut'}</>}</h2>
        <p className="text-right"><span className="block text-[32px] leading-none font-black">{weight ? weight.toFixed(1) : '–'}</span><span className="text-sm font-bold">{weight ? 'kg now' : 'no weigh-in yet'}</span></p>
      </div>
      {p && (
        <svg viewBox="0 0 358 252" preserveAspectRatio="none" className="absolute left-0 bottom-0 w-full h-[252px]" role="img" aria-label={`Build up${p.month ? ` until ${p.month}` : ''}, then the cut${p.bodyFat ? ` down to ${p.bodyFat}% body fat` : ''}. You are ${p.cut ? 'on the cut' : 'building'}.`}>
          <path d="M0 160C70 150 110 52 196 48V252H0Z" fill="#2F5BFF" /><path d="M196 48C262 45 268 120 358 126V252H196Z" fill="#FFC53D" />
          <path d="M0 160C70 150 110 52 196 48C262 45 268 120 358 126" fill="none" stroke="#fff" strokeWidth="6" />
          <path d="M196 48V14h34l-8 9 8 9h-34" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
          <text x="98" y="150" fill="#fff" fontSize="20" style={T}>Build</text><text x="210" y="118" fill="#1B1020" fontSize="20" style={T}>Cut</text>
          {p.bodyFat && <text x="342" y="158" textAnchor="end" fill="#1B1020" fontSize="16" style={T}>{p.bodyFat}% body fat</text>}
          <circle cx={x} cy={y} r="17" fill="#fff" /><circle cx={x} cy={y} r="9" fill="#E0186C" />
        </svg>
      )}
      <button onClick={onWeigh} className={`chunk chunk-white h-14 rounded-[20px] text-[17px] ${p ? 'absolute inset-x-4 bottom-[18px]' : 'w-full'}`} style={{ '--edge': '#1B102066' }}>Log weight</button>
    </section>
  )
}
