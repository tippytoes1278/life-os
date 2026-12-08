import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { API_URL } from '../lib/api'
import WeekSummary from '../modules/weekly-review/WeeklyReview'

function weekBounds() {
  const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7)); monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6); sunday.setHours(23, 59, 59, 999)
  return { monday, sunday }
}

// The review uses *bold* headers (WhatsApp style); render them as real headings in the app
function ReviewText({ text }) {
  return (
    <div className="font-story text-[18px] leading-[1.6] text-zinc-200 space-y-3">
      {text.split(/\n+/).filter(Boolean).map((line, i) => {
        const head = line.match(/^\*([^*]+)\*:?$/)
        if (head) return <h4 key={i} className="pt-2 font-sans text-base font-extrabold text-business">{head[1]}</h4>
        const bullet = /^\s*[-•]\s+/.test(line)
        const parts = line.replace(/^\s*[-•]\s+/, '').split(/(\*[^*]+\*)/g)
        return <p key={i} className={bullet ? 'relative pl-5 before:content-[""] before:absolute before:left-0 before:top-[0.65em] before:w-2 before:h-2 before:rounded-full before:bg-business/70' : undefined}>{parts.map((p, j) => (p.startsWith('*') && p.endsWith('*') ? <strong key={j} className="text-zinc-50">{p.slice(1, -1)}</strong> : p))}</p>
      })}
    </div>
  )
}

export default function WeeklyReview() {
  const [data, setData]     = useState(null)
  const [review, setReview] = useState('')
  const [busy, setBusy]     = useState(false)
  const [error, setError]   = useState('')
  const [wa, setWa]         = useState({ state: '', msg: '' })
  const { monday, sunday }  = weekBounds()

  useEffect(() => {
    Promise.all([
      supabase.from('checkins').select('mood, energy, log_type, logged_at').gte('logged_at', monday.toISOString()).lte('logged_at', sunday.toISOString()),
      supabase.from('fitness_logs').select('type').gte('logged_at', monday.toISOString()).lte('logged_at', sunday.toISOString()),
    ]).then(([c, f]) => setData({ checkins: c.data || [], fitness: f.data || [] }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setBusy(true); setError('')
    try {
      const r = await fetch(`${API_URL}/api/review/generate`, { method: 'POST' })
      const d = await r.json()
      if (!r.ok || !d.review) throw new Error(d.error || `Server error ${r.status}`)
      setReview(d.review)
    } catch (e) { setError(`Couldn't write the review: ${e.message}. Try again in a minute.`) }
    setBusy(false)
  }

  async function sendWhatsApp() {
    setWa({ state: 'sending', msg: '' })
    try {
      const r = await fetch(`${API_URL}/api/review/whatsapp`, { method: 'POST' })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error || `Error ${r.status}`)
      setWa({ state: 'sent', msg: d.message })
    } catch (e) { setWa({ state: 'error', msg: e.message }) }
  }

  const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  return (
    <div className="max-w-md mx-auto px-5 pt-6 space-y-6">
      <p className="text-sm text-zinc-400">{fmt(monday)} – {fmt(sunday)}</p>
      {data ? <WeekSummary checkins={data.checkins} fitness={data.fitness} monday={monday} /> : <div className="h-72 rounded-[24px] bg-zinc-900/60 animate-pulse" />}

      {!review && (
        <button onClick={generate} disabled={busy}
          className="w-full h-16 rounded-2xl bg-business text-zinc-950 text-lg font-extrabold active:scale-[.98] transition disabled:opacity-60">
          {busy ? 'Reading your week…' : 'Write my weekly review'}
        </button>
      )}
      {error && <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>}

      {review && (
        <article className="rounded-[26px] bg-zinc-900/70 border border-business/20 p-5 animate-page-in">
          <ReviewText text={review} />
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button onClick={generate} disabled={busy} className="h-12 rounded-2xl bg-zinc-800 text-sm font-bold text-zinc-200 disabled:opacity-50">{busy ? 'Rewriting…' : 'Rewrite'}</button>
            <button onClick={sendWhatsApp} disabled={wa.state === 'sending'}
              className={`h-12 rounded-2xl text-sm font-bold ${wa.state === 'sent' ? 'bg-lifestyle/20 text-lifestyle' : 'bg-lifestyle text-zinc-950'} disabled:opacity-60`}>
              {wa.state === 'sending' ? 'Sending…' : wa.state === 'sent' ? 'Sent to WhatsApp' : 'Send to WhatsApp'}
            </button>
          </div>
          {wa.msg && <p className={`mt-3 text-sm ${wa.state === 'error' ? 'text-red-300' : 'text-zinc-400'}`}>{wa.msg}</p>}
        </article>
      )}
    </div>
  )
}
