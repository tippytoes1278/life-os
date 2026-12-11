// Muscle and body fat as Jack sees them, with the change since Day 1 and the rules one tap away.
function Meter({ label, value, base, color, goodUp }) {
  const d = Math.round((value - base) * 10) / 10
  const good = goodUp ? d > 0 : d < 0
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className="text-sm tabular-nums font-bold text-zinc-100">
          {value.toFixed(1)}
          {d !== 0 && <span className={`ml-1.5 text-xs ${good ? 'text-lifestyle' : 'text-red-300'}`}>{d > 0 ? '+' : ''}{d.toFixed(1)}</span>}
        </span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-zinc-800 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default function PhysiqueMeters({ p }) {
  if (!p) return null
  return (
    <details className="group rounded-[22px] bg-zinc-900/70 border border-white/5 px-4 py-3">
      <summary className="list-none cursor-pointer">
        <div className="flex gap-5">
          <Meter label="Muscle" value={p.muscle} base={p.baseline.muscle} color="bg-gym" goodUp />
          <Meter label="Body fat" value={p.fat} base={p.baseline.fat} color="bg-business" />
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          {p.pendingSessions > 0 ? `${p.pendingSessions} workout${p.pendingSessions === 1 ? '' : 's'} waiting on food logs. ` : ''}
          Game visuals from your logs since Day 1. <span className="text-zinc-300 font-semibold group-open:hidden">How it works</span>
        </p>
      </summary>
      <ul className="mt-3 space-y-1.5 text-sm text-zinc-400 list-disc pl-5">
        {p.rules.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </details>
  )
}
