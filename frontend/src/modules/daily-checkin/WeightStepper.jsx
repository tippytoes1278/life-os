// Starts at your last weight, so most mornings it's one tap (or none).
export default function WeightStepper({ value, onChange, last }) {
  const n = value === '' ? null : Number(value)
  const step = (d) => { navigator.vibrate?.(4); onChange(((n ?? last ?? 66) + d).toFixed(1)) }
  return (
    <div className="flex items-center justify-between rounded-2xl bg-zinc-900 border border-white/5 pl-5 pr-2 py-2">
      <div>
        <p className="text-sm text-zinc-400">Weight <span className="text-zinc-500">· optional</span></p>
        {n === null
          ? <button type="button" onClick={() => onChange((last ?? 66).toFixed(1))} className="text-lg font-bold text-violet-300">{last ? `Same as last time, ${last} kg?` : 'Add weight'}</button>
          : <p className="text-2xl font-extrabold tabular-nums text-zinc-50">{n.toFixed(1)}<span className="text-sm font-medium text-zinc-400"> kg</span></p>}
      </div>
      {n !== null && (
        <div className="flex gap-1.5">
          {[-0.1, 0.1].map((d) => (
            <button key={d} type="button" onClick={() => step(d)} aria-label={d < 0 ? 'Decrease by 0.1 kg' : 'Increase by 0.1 kg'}
              className="w-12 h-12 rounded-xl bg-zinc-800 text-xl font-bold text-zinc-100 active:scale-90 transition">{d < 0 ? '−' : '+'}</button>
          ))}
        </div>
      )}
    </div>
  )
}
