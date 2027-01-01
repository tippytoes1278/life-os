import { localDateStr, weekDays } from '../../lib/date'

// Mood and energy per day, side by side, out of 5
function WeekChart({ days }) {
  const bar = (v, look, name) => <span className={`w-3.5 rounded-full transition-all duration-700 ${v ? look : 'bg-zinc-700'}`} style={{ height: v ? v * 22 : 14 }} title={v ? `${name} ${v} out of 5` : 'No check-in'} />
  return (
    <section className="mt-3 rounded-[26px] bg-tint px-[18px] pt-[18px] pb-3.5">
      <div className="flex items-baseline justify-between"><h2 className="text-lg font-black text-zinc-50">Mood and energy</h2><p className="text-sm font-extrabold"><span className="text-pink">Mood</span> <span className="ml-2 text-gym">Energy</span></p></div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((d) => (
          <div key={d.key} role="img" aria-label={`${d.date.toLocaleDateString('en-IN', { weekday: 'long' })}: ${d.mood ? `mood ${d.mood}, energy ${d.energy}` : 'no check-in'}`} className="text-center">
            <div className="h-28 flex items-end justify-center gap-1">{bar(d.mood, 'bg-pink', 'Mood')}{bar(d.energy, 'bg-gym dark:bg-[#6F8BFF]', 'Energy')}</div>
            <span className={`text-[13px] font-bold ${d.today ? 'text-zinc-50' : 'text-zinc-400'}`}>{d.letter}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function WeekSummary({ checkins, fitness }) {
  const mornings = checkins.filter((c) => c.log_type !== 'evening' && c.mood)
  const days = weekDays().map((d) => { const m = mornings.find((c) => localDateStr(new Date(c.logged_at)) === d.key); return { ...d, mood: m?.mood, energy: m?.energy } })
  const avg = (k) => (mornings.length ? (mornings.reduce((s, c) => s + c[k], 0) / mornings.length).toFixed(1) : '–')
  const tiles = [
    [avg('mood'), 'Mood, out of 5', 'bg-pink text-white'], [avg('energy'), 'Energy, out of 5', 'bg-gym text-white'],
    [fitness.filter((f) => f.type !== 'Rest').length, 'Workouts', 'bg-lifestyle text-ink'], [mornings.length + checkins.filter((c) => c.log_type === 'evening').length, 'Check-ins', 'bg-orange text-ink'],
  ]
  return (
    <>
      <dl className="mt-3.5 grid grid-cols-2 gap-2.5">
        {tiles.map(([v, l, look]) => <div key={l} className={`rounded-[26px] px-[18px] py-4 ${look}`}><dd className="text-[50px] leading-none font-black tracking-tight">{v}</dd><dt className="mt-1.5 text-[15px] font-extrabold">{l}</dt></div>)}
      </dl>
      <WeekChart days={days} />
    </>
  )
}
