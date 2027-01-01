// Protein first: a fat ring that fills as you log, with what's left of the day underneath.
export default function FuelHero({ totals, targets }) {
  const r = 90, c = 2 * Math.PI * r
  const p = Math.min(totals.protein / targets.protein, 1)
  const left = Math.round(targets.calories - totals.calories)
  const tiles = [
    [Math.abs(left).toLocaleString('en-IN'), left < 0 ? 'kcal over' : 'kcal left'],
    [`${Math.round(totals.carbs)}/${targets.carbs}`, 'g carbs'],
    [`${Math.round(totals.fat)}/${targets.fat}`, 'g fat'],
  ]
  return (
    <section className="mt-3.5 rounded-[30px] bg-fuel text-white p-5">
      <div className="relative w-[208px] h-[208px] mx-auto">
        <svg viewBox="0 0 208 208" aria-hidden="true">
          <circle cx="104" cy="104" r={r} fill="#B5124F" stroke="#D95A45" strokeWidth="22" />
          {p > 0 && <circle cx="104" cy="104" r={r} fill="none" stroke="#FFD45C" strokeWidth="22" strokeLinecap="round" strokeDasharray={`${p * c} ${c + 40}`} transform="rotate(-90 104 104)" style={{ transition: 'stroke-dasharray .9s cubic-bezier(.2,.9,.2,1)' }} />}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center"><span className="text-[58px] leading-none font-black tracking-tight">{Math.round(totals.protein)}</span><span className="text-[15px] font-bold">of {targets.protein} g protein</span></p>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {tiles.map(([v, l]) => <div key={l} className="rounded-[18px] bg-[#A80F4A] px-3 py-2.5"><dd className="text-xl leading-tight font-black">{v}</dd><dt className="text-[13px] font-semibold">{l}</dt></div>)}
      </dl>
    </section>
  )
}
