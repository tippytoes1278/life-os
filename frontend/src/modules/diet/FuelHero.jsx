// Protein first: a stitched ring that sews in, with calories and the other macros underneath.
export default function FuelHero({ totals, targets }) {
  const p = Math.min(totals.protein / targets.protein, 1)
  const c = 2 * Math.PI * 88
  const left = Math.round(targets.calories - totals.calories)
  const over = left < 0
  return (
    <section className="rounded-[28px] p-6 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-white/5">
      <div className="relative mx-auto w-56 h-56">
        <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r="88" fill="none" stroke="#4F7BFF" strokeOpacity=".3" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" />
          <circle cx="100" cy="100" r="88" fill="none" stroke={p >= 1 ? '#F2B53A' : '#4F7BFF'} strokeWidth="12" strokeLinecap="round"
            strokeDasharray={c} style={{ '--len': c, '--to': c * (1 - Math.max(p, 0.01)), strokeDashoffset: c * (1 - Math.max(p, 0.01)), animation: 'sew 1.2s cubic-bezier(.2,.8,.2,1) both' }} />
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="text-[52px] leading-none font-extrabold tabular-nums text-zinc-50">{Math.round(totals.protein)}</p>
          <p className="mt-1 text-sm text-zinc-400">of {targets.protein}g protein</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-zinc-200">{Math.round(totals.calories)} kcal</span>
          <span className={over ? 'text-red-300' : 'text-zinc-400'}>{over ? `${-left} over` : `${left} left`}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-zinc-800 overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-700 ${over ? 'bg-red-400' : 'bg-zinc-200'}`} style={{ width: `${Math.min(100, (totals.calories / targets.calories) * 100)}%` }} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          {[['Carbs', totals.carbs, targets.carbs], ['Fat', totals.fat, targets.fat]].map(([k, v, t]) => (
            <div key={k} className="flex justify-between rounded-xl bg-zinc-900 px-3 py-2">
              <dt className="text-zinc-400">{k}</dt><dd className="tabular-nums text-zinc-200">{Math.round(v)}<span className="text-zinc-500">/{t}g</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
