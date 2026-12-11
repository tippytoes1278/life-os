import { useState, useEffect } from 'react'
import { API_URL } from '../../lib/api'
import Avatar from '../story/Avatar'
import WhyList from './WhyList'
import PhysiqueMeters from './PhysiqueMeters'
import AvatarStudio from './AvatarStudio'
import { nextAction, events, reaction, newSince } from './jackLogic'

// The render closest to Jack's current body; the master if no body renders yet
function pick(renders, p) {
  const body = renders.filter((r) => r.kind === 'body' && r.url)
  if (body.length && p) return body.reduce((a, b) => ((b.muscle - p.muscle) ** 2 + (b.fat - p.fat) ** 2 < (a.muscle - p.muscle) ** 2 + (a.fat - p.fat) ** 2 ? b : a))
  return renders.find((r) => r.kind === 'master' && r.url) || null
}

// The top of Today: Jack, what he says about your real day, and the one thing to do next.
export default function JackHero({ onAction, refreshKey }) {
  const [data, setData]   = useState(null)
  const [error, setError] = useState('')
  const [fresh, setFresh] = useState([])
  const [renders, setRenders] = useState([])
  const [studio, setStudio]   = useState(false)
  const loadRenders = () => fetch(`${API_URL}/api/avatar`).then((r) => r.json()).then((d) => setRenders(d.renders || [])).catch(() => {})
  useEffect(() => { loadRenders() }, [])

  useEffect(() => {
    fetch(`${API_URL}/api/story/jack`).then((r) => r.json())
      .then((d) => {
        if (d.error) return setError("Jack couldn't load. Your logs are safe; reopen the app in a moment.")
        setData(d)
        setFresh(newSince(events(d.today, d.physique).map((e) => e.key), d.date))
      })
      .catch(() => setError("Couldn't reach the server. Check your connection and reopen the app."))
  }, [refreshKey])

  if (error) return <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>
  if (!data) return <div className="h-[420px] rounded-[28px] bg-zinc-900/60 animate-pulse" aria-label="Loading Jack" />

  const t = data.today
  const items = events(t, data.physique)
  const act = nextAction(t)
  const cheer = fresh.some((k) => k !== 'pending')
  const look = pick(renders, data.physique)

  return (
    <section className="space-y-4" aria-label="Jack">
      <div className="relative rounded-[28px] overflow-hidden border border-white/5 bg-gradient-to-b from-[#2A2142] to-[#151222]">
        <div className={`${look ? 'h-[330px] pt-12' : 'h-[230px]'} ${cheer ? 'animate-cheer' : 'animate-breathe'}`}>
          {look ? <img src={look.url} alt="Jack, your avatar" className="h-full mx-auto object-contain transition-opacity duration-700" />
            : <Avatar tracks={data.tracks} physique={data.physique} />}
        </div>
        {renders.filter((r) => r.kind === 'body').length < 16 && (
          <button onClick={() => setStudio(true)} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-business text-zinc-950 text-sm font-bold px-4 h-10 whitespace-nowrap">
            {renders.length ? 'Finish your Jack' : 'Make Jack look like you'}
          </button>
        )}
        <p className="absolute top-3 left-3 right-16 rounded-2xl rounded-bl-sm bg-zinc-50 text-zinc-950 text-[15px] font-semibold leading-snug px-3.5 py-2 animate-pop">
          {reaction(t)}
        </p>
        <span className="absolute top-3 right-3 rounded-full bg-black/40 text-[11px] font-bold text-zinc-200 px-2.5 py-1">Lv {data.tracks?.gym?.level ?? 1}</span>
      </div>

      <button onClick={() => { navigator.vibrate?.(12); onAction(act.id) }}
        className="w-full rounded-[22px] bg-zinc-50 text-zinc-950 text-left px-5 py-4 active:scale-[.98] transition">
        <span className="block text-lg font-extrabold">{act.label}</span>
        <span className="block text-sm text-zinc-600">{act.hint}</span>
      </button>

      <PhysiqueMeters p={data.physique} />
      {studio && <AvatarStudio onClose={() => setStudio(false)} onDone={loadRenders} />}
      <div>
        <h2 className="text-sm font-bold text-zinc-400 mb-2 px-1">Why Jack changed today</h2>
        <WhyList items={items} fresh={fresh} />
      </div>
    </section>
  )
}
