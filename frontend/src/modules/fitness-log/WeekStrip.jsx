import { localDateStr } from '../../lib/date'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// This week, Monday first. Filled = trained, ring = today.
export default function WeekStrip({ entries }) {
  const now = new Date()
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const trained = new Set(entries.filter((e) => e.type !== 'Rest').map((e) => localDateStr(new Date(e.date))))
  const today = localDateStr(now)
  const days = LETTERS.map((l, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return { l, key: localDateStr(d), n: d.getDate() } })
  const count = days.filter((d) => trained.has(d.key)).length

  return (
    <section aria-label={`Trained ${count} days this week`}>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-bold text-zinc-50">This week</h2>
        <p className="text-sm text-zinc-400"><span className="text-gym font-bold">{count}</span> sessions</p>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const done = trained.has(d.key), isToday = d.key === today, future = d.key > today
          return (
            <div key={d.key} className="flex flex-col items-center gap-1.5">
              <span className={`text-xs ${isToday ? 'text-zinc-50 font-bold' : 'text-zinc-500'}`}>{d.l}</span>
              <span className={`w-10 h-10 rounded-full grid place-items-center text-sm font-bold tabular-nums transition ${
                done ? 'bg-gym text-white' : isToday ? 'ring-2 ring-gym text-zinc-50' : future ? 'text-zinc-600' : 'border border-dashed border-zinc-700 text-zinc-500'}`}>
                {done ? '✓' : d.n}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
