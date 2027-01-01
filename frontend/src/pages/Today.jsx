import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import { useSchedule } from '../lib/schedule'
import { nextAction, events, reaction, newSince } from '../modules/jack/jackLogic'
import { chapterRead } from '../modules/story/read'
import JackHero from '../modules/jack/JackHero'
import RingRow from '../modules/jack/RingRow'
import DayTiles from '../modules/jack/DayTiles'
import PhaseStrip from '../modules/jack/PhaseStrip'
import PhysiqueMeters from '../modules/jack/PhysiqueMeters'
import WhyList from '../modules/jack/WhyList'
import Habits from '../modules/habit-tracker/Habits'
import TrackSheet from '../modules/story/TrackSheet'
import Checkins from '../modules/daily-checkin/Checkins'

const greeting = (h = new Date().getHours()) => (h < 12 ? 'Good morning, Ayush' : h < 17 ? 'Good afternoon, Ayush' : 'Evening, Ayush')

// Home: Jack, your next move, and the day in four taps
export default function Today({ onNavigate, focus }) {
  const [data, setData]       = useState(null)
  const [error, setError]     = useState('')
  const [fresh, setFresh]     = useState([])
  const [checkin, setCheckin] = useState(focus || null)
  const [sheet, setSheet]     = useState(null)

  useSchedule() // redraw when the next session is known

  const load = useCallback(() => api('story/jack').then((d) => {
    setError(''); setData(d)
    setFresh(newSince(events(d.today, d.physique).map((e) => e.key), d.date))
  }).catch(() => setError("Jack couldn't load. Your logs are safe; check your connection and reopen the app.")), [])
  useEffect(() => { load() }, [load])
  useEffect(() => { if (focus) setCheckin(focus) }, [focus])

  const chapter = () => onNavigate('story:chapter')
  function act(id) {
    if (id === 'morning' || id === 'evening') setCheckin(id)
    else if (id === 'story') chapter()
    else onNavigate(id)
  }

  const t = data?.today
  return (
    <div className="screen">
      <p className="px-1 text-sm font-semibold text-zinc-400">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 className="px-1 text-[32px] leading-tight font-black text-zinc-50">{greeting()}</h1>
      {error && <p role="alert" className="alert mt-3">{error}</p>}
      {!t && !error && <div className="mt-28 h-[348px] rounded-[30px] bg-tint animate-pulse" aria-label="Loading Jack" />}
      {t && (
        <>
          <RingRow tracks={data.tracks} physique={data.physique} chapterRead={chapterRead(data.date)} onChapter={chapter} onTrack={setSheet} />
          <JackHero physique={data.physique} says={reaction(t)} action={nextAction(t)} cheer={fresh.some((k) => k !== 'pending')} onAction={act} />
          <DayTiles t={t} onTap={act} />
        </>
      )}
      <PhaseStrip onOpen={() => onNavigate('you')} />
      <Habits />
      {t && <WhyList items={events(t, data.physique)} fresh={fresh} />}
      {t && <PhysiqueMeters p={data.physique} />}
      {sheet && <TrackSheet id={sheet} track={data.tracks?.[sheet]} today={t} onClose={() => setSheet(null)} />}
      {checkin && <Checkins kind={checkin} onSaved={load} onClose={() => setCheckin(null)} onChapter={chapter} />}
    </div>
  )
}
