import { localDateStr } from '../../lib/date'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// Mood (jade) and energy (cobalt) per day, side by side, out of 5
function WeekChart({ days }) {
  return (
    <div className="rounded-[24px] bg-zinc-900/70 border border-white/5 p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-bold text-zinc-50">Mood and energy</h3>
        <p className="text-xs text-zinc-400"><span className="text-lifestyle">●</span> mood <span className="text-gym ml-2">●</span> energy</p>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-2 items-end h-32">
        {days.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-2 h-full justify-end">
            <div className="flex items-end gap-1 h-full">
              {[['mood', '#34C9A0'], ['energy', '#4F7BFF']].map(([k, c]) => (
                <span key={k} className="w-2.5 rounded-full transition-all duration-700"
                  style={{ height: d[k] ? `${(d[k] / 5) * 100}%` : '6px', background: d[k] ? c : '#262236' }} title={d[k] ? `${k} ${d[k]}/5` : 'no check-in'} />
              ))}
            </div>
            <span className={`text-xs ${d.today ? 'text-zinc-50 font-bold' : 'text-zinc-500'}`}>{DAYS[i]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function WeekSummary({ checkins, fitness, monday }) {
  const keys = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return localDateStr(d) })
  const mornings = checkins.filter((c) => c.log_type !== 'evening' && c.mood)
  const days = keys.map((k) => {
    const m = mornings.find((c) => localDateStr(new Date(c.logged_at)) === k)
    return { mood: m?.mood, energy: m?.energy, today: k === localDateStr() }
  })
  const avg = (k) => (mornings.length ? (mornings.reduce((s, c) => s + c[k], 0) / mornings.length).toFixed(1) : '–')
  const sessions = fitness.filter((f) => f.type !== 'Rest').length
  const evenings = checkins.filter((c) => c.log_type === 'evening').length

  const tiles = [
    ['Avg mood', avg('mood'), 'of 5', 'text-lifestyle'],
    ['Avg energy', avg('energy'), 'of 5', 'text-gym'],
    ['Sessions', sessions, sessions === 1 ? 'workout' : 'workouts', 'text-gym'],
    ['Check-ins', mornings.length + evenings, `${evenings} shutdown${evenings === 1 ? '' : 's'}`, 'text-business'],
  ]
  return (
    <div className="space-y-3">
      <WeekChart days={days} />
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value, sub, color]) => (
          <div key={label} className="rounded-[22px] bg-zinc-900/70 border border-white/5 p-4">
            <dt className="text-sm text-zinc-400">{label}</dt>
            <dd className={`mt-1 text-[34px] leading-none font-extrabold tabular-nums ${color}`}>{value}</dd>
            <dd className="mt-1 text-xs text-zinc-500">{sub}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
