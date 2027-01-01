import Icon from '../../components/Icon'
import { Meter } from '../../components/Charts'

const DOT = { good: 'bg-sage', info: 'bg-zinc-50', pending: 'bg-acc' }

function Gauge({ label, value, base, goodUp }) {
  const d = Math.round((value - base) * 10) / 10, good = goodUp ? d > 0 : d < 0
  return (
    <span className="flex-1 min-w-0 text-zinc-50"><span className="flex items-baseline gap-1.5"><span className="flex-1">{label}</span>
      {d !== 0 && <span className={`text-[12px] font-bold ${good ? 'text-sage' : 'text-danger'}`}>{d > 0 ? '+' : ''}{d.toFixed(1)}</span>}<b>{value.toFixed(1)}</b></span>
    <span className="block mt-1"><Meter value={value / 100} /></span></span>
  )
}

// Jack's two meters. Open it for what moved him today and the rules behind it.
export default function Why({ p, items }) {
  if (!p) return null
  return (
    <details className="group panel mt-2 px-3.5">
      <summary className="min-h-[52px] py-2 flex items-center gap-4">
        <Gauge label="Muscle" value={p.muscle} base={p.baseline.muscle} goodUp /><Gauge label="Body fat" value={p.fat} base={p.baseline.fat} />
        <Icon name="right" className="w-4 h-4 text-zinc-400 transition-transform group-open:rotate-90" />
      </summary>
      <ul className="border-t border-line py-1.5">
        {(items.length ? items : [{ key: 'none', title: 'Nothing logged yet', detail: 'Jack moves when you do.' }]).map((e) => (
          <li key={e.key} className="flex gap-2.5 py-1.5"><span className={`w-2 h-2 mt-[5px] shrink-0 rounded-full ${DOT[e.tone] || 'bg-zinc-700'}`} aria-hidden="true" /><span><b className="block text-zinc-50">{e.title}</b><span className="text-zinc-400">{e.detail}</span></span></li>
        ))}
      </ul>
      <div className="border-t border-line py-2.5 text-zinc-400">
        {p.pendingSessions > 0 && <p>{p.pendingSessions} workout{p.pendingSessions === 1 ? '' : 's'} waiting on food logs.</p>}
        <p>Game meters from your logs, not body measurements.</p>
        <ul className="mt-1 pl-4 list-disc">{p.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
    </details>
  )
}
