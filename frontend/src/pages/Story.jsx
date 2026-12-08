import { useState, useEffect } from 'react'
import { API_URL } from '../lib/api'
import { usePush } from '../hooks/usePush'
import Avatar from '../modules/story/Avatar'
import TrackBars from '../modules/story/TrackBars'
import ChapterCard from '../modules/story/ChapterCard'

function Tonight({ today, shutdown }) {
  const done = today?.evening
  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${done ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-zinc-800 bg-zinc-900 text-zinc-300'}`}>
      {done
        ? today.shutdownOnTime ? `🌙 Shut down at ${today.evening_at}. Tomorrow's chapter is unlocked.` : `🌙 Checked in at ${today.evening_at}. Tomorrow, aim for ${shutdown}.`
        : `🌙 Tonight: evening check-in and phone down by ${shutdown} unlocks tomorrow's chapter.`}
    </div>
  )
}

export default function Story({ onNavigate }) {
  const [data, setData]   = useState(null)
  const [error, setError] = useState('')
  const [past, setPast]   = useState(null)
  const push = usePush()

  useEffect(() => {
    fetch(`${API_URL}/api/story/today`)
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setData(d)))
      .catch(() => setError('Could not load your story'))
  }, [])

  async function showPast() {
    const rows = await fetch(`${API_URL}/api/story/chapters`).then((r) => r.json()).catch(() => [])
    setPast(Array.isArray(rows) ? rows.slice(1) : [])
  }

  const tracks = data?.avatar?.tracks
  const comeback = (data?.avatar?.gapDays ?? 0) > 2

  return (
    <div className="max-w-md mx-auto px-4 pt-6 pb-8 space-y-5">
      <header>
        <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Life OS</p>
        <h1 className="text-2xl font-black tracking-tight text-zinc-50">JACK <span className="text-violet-400">— The Inside</span></h1>
      </header>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-zinc-500 animate-pulse">The narrator is writing today's chapter…</p>}

      {data && (
        <>
          {comeback && <p className="text-sm text-amber-300">⚡ Welcome back. No catch-up needed. The comeback starts today.</p>}
          <section className="grid grid-cols-5 gap-4 items-center">
            <div className="col-span-2 aspect-square"><Avatar tracks={tracks} /></div>
            <div className="col-span-3"><TrackBars tracks={tracks} /></div>
          </section>

          <ChapterCard chapter={data.chapter} unlocked={data.unlocked} onUnlock={() => onNavigate?.('checkin')} />
          <Tonight today={data.avatar?.today} shutdown={data.shutdown} />

          {push.status === 'off' && (
            <button onClick={push.enable} className="w-full rounded-xl border border-violet-500/40 text-violet-300 text-sm font-semibold py-3">
              🔔 Get your chapter at 5am and a shutdown nudge at night
            </button>
          )}
          {push.status === 'blocked' && <p className="text-xs text-zinc-500">Notifications are blocked. Allow them in your browser settings for this site.</p>}

          {past === null
            ? <button onClick={showPast} className="text-xs text-zinc-500 underline">Previous chapters</button>
            : past.map((c) => (
                <details key={c.chapter_date} className="rounded-2xl bg-zinc-900 border border-zinc-800 px-4 py-3">
                  <summary className="text-sm text-zinc-300 cursor-pointer">Ep {c.episode} · {c.title}</summary>
                  <p className="mt-2 text-sm text-zinc-400 whitespace-pre-line leading-relaxed">{c.body}</p>
                </details>
              ))}
        </>
      )}
    </div>
  )
}
