import { useState, useEffect } from 'react'
import { API_URL } from '../lib/api'
import { usePush } from '../hooks/usePush'
import FormRings from '../modules/story/FormRings'
import TrackSheet from '../modules/story/TrackSheet'
import ChapterCard from '../modules/story/ChapterCard'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning, Ayush' : h < 17 ? 'Good afternoon, Ayush' : 'Evening, Ayush'
}

function Mission({ text }) {
  if (!text) return null
  return (
    <section className="rounded-[26px] p-5 border-2 border-dashed border-business/50 bg-business/5">
      <h3 className="text-sm font-bold text-business">Today's mission</h3>
      <p className="mt-1.5 text-lg leading-snug text-zinc-50 font-medium">{text}</p>
    </section>
  )
}

const pretty = (t) => { const [h, m] = (t || '21:45').split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}` }

function Tonight({ today, shutdown: s, onGo }) {
  const shutdown = pretty(s)
  const done = today?.evening
  const line = done
    ? today.shutdownOnTime ? `Shut down at ${pretty(today.evening_at)}. Tomorrow's chapter is already unlocked.` : `Checked in at ${pretty(today.evening_at)}. Tomorrow, try for ${shutdown}.`
    : `Evening check-in and phone down by ${shutdown}, and tomorrow's chapter opens the moment you wake up.`
  return (
    <section className="flex items-center gap-4 rounded-[26px] bg-zinc-900/70 border border-white/5 p-5">
      <div className={`w-11 h-11 shrink-0 rounded-full grid place-items-center text-xl ${done ? 'bg-lifestyle/20' : 'bg-zinc-800'}`}>{done ? '✓' : '☾'}</div>
      <p className="text-sm text-zinc-300 leading-snug flex-1">{line}</p>
      {!done && <button onClick={onGo} className="text-sm font-bold text-lifestyle shrink-0">Check in</button>}
    </section>
  )
}

export default function Story({ onNavigate }) {
  const [data, setData]   = useState(null)
  const [error, setError] = useState('')
  const [past, setPast]   = useState(null)
  const [sheet, setSheet] = useState(null)
  const push = usePush()

  useEffect(() => {
    fetch(`${API_URL}/api/story/today`).then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setData(d)))
      .catch(() => setError("Couldn't reach the server. Check your connection and reopen the app."))
  }, [])

  const showPast = () => fetch(`${API_URL}/api/story/chapters`).then((r) => r.json())
    .then((rows) => setPast(Array.isArray(rows) ? rows.slice(1) : [])).catch(() => setPast([]))

  const tracks = data?.avatar?.tracks
  return (
    <div className="max-w-md mx-auto px-5 pt-8 space-y-8">
      <header className="flex items-baseline justify-between">
        <h1 className="text-[15px] font-semibold text-zinc-300">{greeting()}</h1>
        <p className="text-[15px] font-extrabold tracking-tight text-zinc-50">JACK<span className="text-zinc-500 font-medium"> / The Inside</span></p>
      </header>

      {error && <p className="text-sm text-red-300">{error}</p>}
      {!data && !error && (
        <div className="py-24 text-center">
          <div className="mx-auto w-40 h-40 rounded-full border-2 border-dashed border-zinc-700 animate-spin [animation-duration:6s]" />
          <p className="mt-6 text-sm text-zinc-400">The narrator is writing today's chapter…</p>
        </div>
      )}

      {data && (
        <>
          {(data.avatar?.gapDays ?? 0) > 2 && (
            <p className="rounded-2xl bg-business/10 text-business text-sm font-medium px-4 py-3">Welcome back. Nothing to catch up on. The comeback starts today.</p>
          )}
          <FormRings tracks={tracks} onSelect={setSheet} />
          <ChapterCard chapter={data.chapter} unlocked={data.unlocked} onUnlock={() => onNavigate('today:morning')} />
          <Mission text={data.chapter?.mission} />
          <Tonight today={data.avatar?.today} shutdown={data.shutdown} onGo={() => onNavigate('today:evening')} />

          {push.status === 'off' && (
            <button onClick={push.enable} className="w-full h-14 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold active:scale-[.98] transition">
              Turn on 5am chapters and the 9:45 nudge
            </button>
          )}
          {push.status === 'blocked' && <p className="text-xs text-zinc-500">Notifications are blocked for this site. Allow them in your browser's site settings, then reopen the app.</p>}

          <section>
            {past === null
              ? <button onClick={showPast} className="text-sm font-semibold text-zinc-400 hover:text-zinc-100">Read earlier chapters</button>
              : past.length === 0 ? <p className="text-sm text-zinc-500">This is the first chapter. The story starts here.</p>
              : past.map((c) => (
                  <details key={c.chapter_date} className="group border-t border-white/5 py-4">
                    <summary className="cursor-pointer list-none flex justify-between text-zinc-200 font-semibold">
                      <span>Episode {c.episode}: {c.title}</span><span className="text-zinc-500 group-open:rotate-45 transition">+</span>
                    </summary>
                    <p className="mt-3 font-story text-[17px] leading-relaxed text-zinc-400 whitespace-pre-line">{c.body}</p>
                  </details>
                ))}
          </section>
        </>
      )}
      {sheet && <TrackSheet id={sheet} track={tracks?.[sheet]} today={data?.avatar?.today} onClose={() => setSheet(null)} />}
    </div>
  )
}
