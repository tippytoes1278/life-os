import { useState } from 'react'
import { localDateStr } from '../../lib/date'
import { quiet } from '../../lib/plan'
import { Face, Battery } from './scales'

const date = (iso) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

// Newest day first; a day can have a morning, an evening and a weigh-in of its own
function byDay(entries) {
  const map = {}
  for (const e of entries) {
    const d = (map[localDateStr(new Date(e.logged_at))] ||= {})
    d[e.log_type === 'evening' ? 'evening' : e.log_type === 'weight' ? 'weigh' : 'morning'] ||= e
  }
  return Object.entries(map).sort(([a], [b]) => b.localeCompare(a)).filter(([, d]) => d.morning || d.evening)
}

function Day({ day: { morning, evening, weigh } }) {
  const todos = morning?.todos?.filter(Boolean) || [], wins = [...(morning?.wins || []), ...(evening?.wins || [])].filter(Boolean)
  const weight = morning?.weight_kg || weigh?.weight_kg
  const more = todos.length || wins.length || evening?.improvement
  return (
    <details className="group border-t border-line first:border-0">
      <summary className="list-none cursor-pointer min-h-[44px] flex items-center gap-2.5">
        <span className="flex-1 flex items-baseline gap-2"><span className="font-bold text-zinc-50">{date((morning || evening).logged_at)}</span>
          <span className="text-sm text-zinc-400">{[weight && !quiet() && `${weight} kg`, evening?.day_rating && `day ${evening.day_rating} out of 10`].filter(Boolean).join(', ')}</span></span>
        {morning?.mood && <><Face n={morning.mood} className="w-5 h-5 text-zinc-50" /><Battery n={morning.energy} className="w-7 h-4 text-zinc-50" /></>}
        {!!more && <span className="text-lg text-zinc-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>}
      </summary>
      {todos.length > 0 && <><h3 className="mt-2 font-black text-zinc-50">Moves</h3><ul>{todos.map((t) => { const ok = evening?.todos?.includes(t); return <li key={t} className="py-1 text-zinc-300">{ok ? <span className="font-black text-sage">Done: </span> : ''}{t}</li> })}</ul></>}
      {wins.length > 0 && <><h3 className="mt-2 font-black text-zinc-50">Wins</h3><ul>{wins.map((w) => <li key={w} className="py-1 text-zinc-300">{w}</li>)}</ul></>}
      {evening?.improvement && <p className="mt-2 text-zinc-300"><b className="text-zinc-50">Do better:</b> {evening.improvement}</p>}
    </details>
  )
}

export default function CheckinHistory({ entries = [] }) {
  const [all, setAll] = useState(false)
  const days = byDay(entries)
  if (!days.length) return null
  return (
    <section>
      <h2 className="head">Check-in history</h2>
      <div className="panel px-3.5">{(all ? days : days.slice(0, 5)).map(([k, d]) => <Day key={k} day={d} />)}</div>
      {!all && days.length > 5 && <button onClick={() => setAll(true)} className="quiet mt-2.5 w-full h-12 rounded-[16px]">Show all {days.length} days</button>}
    </section>
  )
}
