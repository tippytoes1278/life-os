// Muscle and body fat as Jack sees them, with the change since Day 1 and the rules one tap away.
function Meter({ label, value, base, color, goodUp }) {
  const d = Math.round((value - base) * 10) / 10
  const good = goodUp ? d > 0 : d < 0
  return (
    <div className="min-w-0">
      <p className="flex items-baseline justify-between gap-2 text-[15px] font-extrabold text-zinc-50">{label}
        <span className="tabular-nums">{value.toFixed(1)}{d !== 0 && <span className={`ml-1.5 text-[13px] ${good ? 'text-lifestyle' : 'text-danger'}`}>{d > 0 ? '+' : ''}{d.toFixed(1)}</span>}</span>
      </p>
      <div className="mt-2 h-3.5 rounded-full bg-line overflow-hidden"><div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${value}%` }} /></div>
    </div>
  )
}

export default function PhysiqueMeters({ p }) {
  if (!p) return null
  return (
    <details className="group mt-6 px-1">
      <summary className="list-none cursor-pointer">
        <div className="grid grid-cols-2 gap-5">
          <Meter label="Muscle" value={p.muscle} base={p.baseline.muscle} color="bg-gym" goodUp />
          <Meter label="Body fat" value={p.fat} base={p.baseline.fat} color="bg-orange" />
        </div>
        <p className="mt-3 text-sm text-zinc-400">
          {p.pendingSessions > 0 ? `${p.pendingSessions} workout${p.pendingSessions === 1 ? '' : 's'} waiting on food logs. ` : ''}
          Game meters from your logs, not body measurements. <span className="font-bold text-pink group-open:hidden">How it works</span>
        </p>
      </summary>
      <ul className="mt-3 space-y-1.5 text-sm text-zinc-300 list-disc pl-5">{p.rules.map((r) => <li key={r}>{r}</li>)}</ul>
    </details>
  )
}
