import { localDateStr, weekDays } from '../../lib/date'

// Mood and energy per day, side by side, out of 5
function WeekChart({ days }) {
  const bar = (v, look, name) => <span className={`w-2.5 rounded-sm transition-all duration-500 ${v ? look : 'bg-zinc-50/20'}`} style={{ height: v ? v * 11 : 3 }} title={v ? `${name} ${v} out of 5` : 'No check-in'} />
  return (
    <div className="mt-2.5">
      <div className="grid grid-cols-7">
        {days.map((d) => (
          <div key={d.key} role="img" aria-label={`${d.date.toLocaleDateString('en-IN', { weekday: 'long' })}: ${d.mood ? `mood ${d.mood}, energy ${d.energy}` : 'no check-in'}`} className="text-center">
            <div className="h-[56px] flex items-end justify-center gap-[3px]">{bar(d.mood, 'bg-acc', 'Mood')}{bar(d.energy, 'bg-zinc-50', 'Energy')}</div>
            <span className={`text-[11px] ${d.today ? 'font-black' : 'text-zinc-400'}`}>{d.letter}</span>
          </div>
        ))}
      </div>
      <p className="mt-1 flex gap-3 text-[11px] text-zinc-400"><span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-acc" />Mood</span><span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-zinc-50" />Energy</span></p>
    </div>
  )
}

export default function WeekSummary({ checkins, fitness }) {
  const mornings = checkins.filter((c) => c.log_type !== 'evening' && c.mood)
  const days = weekDays().map((d) => { const m = mornings.find((c) => localDateStr(new Date(c.logged_at)) === d.key); return { ...d, mood: m?.mood, energy: m?.energy } })
  const avg = (k) => (mornings.length ? (mornings.reduce((s, c) => s + c[k], 0) / mornings.length).toFixed(1) : '–')
  const tiles = [[avg('mood'), 'mood', '/5'], [avg('energy'), 'energy', '/5'], [fitness.filter((f) => f.type !== 'Rest').length, 'workouts'], [mornings.length + checkins.filter((c) => c.log_type === 'evening').length, 'check-ins']]
  return (
    <section className="panel mt-2 px-3.5 py-3 text-zinc-50">
      <dl className="grid grid-cols-4">{tiles.map(([v, l, u]) => <div key={l}><dd className="text-[11px]"><b className="num text-[21px]">{v}</b>{u}</dd><dt className="text-[12px] text-zinc-400">{l}</dt></div>)}</dl>
      <WeekChart days={days} />
    </section>
  )
}
