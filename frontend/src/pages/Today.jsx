import { useState, useEffect, useRef } from 'react'
import DailyCheckin from './DailyCheckin'
import HabitTracker from './HabitTracker'
import JackHero from '../modules/jack/JackHero'

// Home. Jack and your next move first; the check-ins and habits sit underneath.
export default function Today({ onNavigate, focus }) {
  const [checkin, setCheckin] = useState(focus || null)
  const [refresh, setRefresh] = useState(0)
  const ref = useRef(null)
  const toCheckin = () => setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)

  useEffect(() => { if (focus) { setCheckin(focus); toCheckin() } }, [focus])

  function onAction(id) {
    if (id === 'morning' || id === 'evening') { setCheckin(id); toCheckin() }
    else onNavigate(id)
  }

  const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <>
      <div className="max-w-md mx-auto px-5 pt-7 space-y-4">
        <header className="flex items-baseline justify-between">
          <h1 className="text-[28px] font-extrabold text-zinc-50">Today</h1>
          <p className="text-sm font-semibold text-zinc-400">{date}</p>
        </header>
        <JackHero onAction={onAction} refreshKey={refresh} />
      </div>
      <div ref={ref} className="scroll-mt-2">
        <DailyCheckin focus={checkin} onSaved={() => { setRefresh((r) => r + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
      </div>
      <div className="max-w-md mx-auto px-4 mt-6"><div className="h-px bg-white/5" /></div>
      <HabitTracker />
    </>
  )
}
