import { useState, useEffect } from 'react'
import MorningForm from '../modules/daily-checkin/MorningForm'
import EveningForm from '../modules/daily-checkin/EveningForm'
import CheckinHistory from '../modules/daily-checkin/CheckinHistory'
import Ritual from '../modules/daily-checkin/Ritual'
import { API_URL as API } from '../lib/api'

const SHUTDOWN_MIN = 21 * 60 + 45
const beforeShutdown = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() <= SHUTDOWN_MIN }

export default function DailyCheckin({ onNavigate }) {
  const [tab, setTab]              = useState(new Date().getHours() >= 17 ? 'evening' : 'morning')
  const [todayMorning, setMorning] = useState(null)
  const [todayEvening, setEvening] = useState(null)
  const [entries, setEntries]      = useState([])
  const [loading, setLoading]      = useState(true)
  const [ritual, setRitual]        = useState(null)
  const [error, setError]          = useState('')

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/checkins/morning`).then((r) => r.json()),
      fetch(`${API}/api/checkins/evening`).then((r) => r.json()),
      fetch(`${API}/api/checkins`).then((r) => r.json()),
    ]).then(([morning, evening, all]) => {
      setMorning(morning || null); setEvening(evening || null)
      setEntries(Array.isArray(all) ? all : [])
      if (new Date().getHours() < 17 && morning && !evening) setTab('morning')
    }).catch(() => setError("Couldn't load today's check-ins. Check your connection and reopen this tab."))
      .finally(() => setLoading(false))
  }, [])

  async function save(kind, data) {
    setError('')
    const res = await fetch(`${API}/api/checkins/${kind}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null)
    if (!res?.ok) { setError("That didn't save. Your answers are kept; try again in a moment."); return false }
    const saved = await res.json()
    kind === 'morning' ? setMorning(saved) : setEvening(saved)
    setEntries((prev) => [saved, ...prev])
    navigator.vibrate?.([10, 40, 20])
    window.scrollTo({ top: 0 })
    setRitual({ kind, unlocked: kind === 'evening' && beforeShutdown() })
    return true
  }

  const lastWeight = Number(entries.find((e) => e.weight_kg)?.weight_kg) || null
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const TABS = [
    { id: 'morning', label: 'Morning', done: !!todayMorning, color: 'bg-business' },
    { id: 'evening', label: 'Evening', done: !!todayEvening, color: 'bg-lifestyle' },
  ]

  return (
    <div className="max-w-md mx-auto px-5 pt-8 space-y-7">
      <header>
        <p className="text-[15px] font-semibold text-zinc-400">{today}</p>
        <h1 className="mt-1 text-[34px] leading-tight font-extrabold text-zinc-50">
          {tab === 'morning' ? (todayMorning ? 'Workshop is open' : 'Wake the workshop') : todayEvening ? 'Lights are out' : 'Shut it down'}
        </h1>
      </header>

      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-zinc-900 border border-white/5 p-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`h-11 rounded-full flex items-center justify-center gap-2 text-sm font-bold transition-colors ${tab === t.id ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>
            <span className={`w-2 h-2 rounded-full ${t.done ? t.color : 'border border-zinc-500'}`} />
            {t.label}{t.done && <span className="sr-only"> (done)</span>}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>}
      {loading ? <div className="h-64 rounded-[26px] bg-zinc-900/60 animate-pulse" /> : (
        <div key={tab} className="animate-page-in">
          {tab === 'morning'
            ? <MorningForm onSubmit={(d) => save('morning', d)} alreadyDone={todayMorning} lastWeight={lastWeight} />
            : <EveningForm onSubmit={(d) => save('evening', d)} alreadyDone={todayEvening} morningTodos={todayMorning?.todos?.filter(Boolean) || []} />}
        </div>
      )}

      <CheckinHistory entries={entries} />
      {ritual && (
        <Ritual kind={ritual.kind} unlocked={ritual.unlocked}
          onDone={() => { setRitual(null); if (ritual.kind === 'morning') onNavigate?.('story') }} />
      )}
    </div>
  )
}
