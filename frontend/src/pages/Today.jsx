import { useState, useEffect } from 'react'
import { useSchedule } from '../lib/schedule'
import { useFuel } from '../modules/diet/useFuel'
import { useHabits } from '../modules/habit-tracker/useHabits'
import { useBody } from '../modules/body/useBody'
import { buildPins } from '../modules/body/pins'
import Stage from '../modules/body/Stage'
import PartPanel from '../modules/body/PartPanel'
import WeightLine from '../modules/body/WeightLine'
import Why from '../modules/body/Why'
import { useGrow, loadGrow } from '../modules/grow/useGrow'
import { nextAction, events } from '../modules/jack/jackLogic'
import { chapterRead } from '../modules/story/read'
import { TRACKS } from '../modules/story/tracks'
import TrackSheet from '../modules/story/TrackSheet'
import Checkins from '../modules/daily-checkin/Checkins'
import { Meter } from '../components/Charts'
import HoldNote from '../modules/setup/HoldNote'
import { useArea } from '../modules/setup/useArea'
import { quiet } from '../lib/plan'
import TourCard from '../modules/tour/TourCard'
import Toast from '../components/Toast'
import Icon from '../components/Icon'

// Home: Jack's body is the dashboard. Tap a part of him to zoom in on it.
export default function Today({ onNavigate, focus, onTour }) {
  const [part, setPart]       = useState(null)
  const [checkin, setCheckin] = useState(focus || null)
  const [sheet, setSheet]     = useState(null)
  useSchedule() // redraw when the next session is known
  const g = useGrow(), b = useBody(), fuel = useFuel(() => { b.loadJack(); loadGrow() }), habits = useHabits(), area = useArea(b.loadJack)
  useEffect(() => { if (focus) setCheckin(focus) }, [focus])

  const chapter = () => onNavigate('story:chapter')
  function act(id) {
    if (id === 'morning' || id === 'evening') setCheckin(id)
    else if (id === 'story') chapter()
    else if (id === 'moves') { setPart('moves'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    else onNavigate(id)
  }

  const t = b.jack?.today, next = t && nextAction(t, area), pins = buildPins({ ...b, fuel, habits, area })
  return (
    <div className="screen">
      <header className="h-8 flex items-center justify-between gap-3">
        <h1 className="title">{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')}</h1>
        <span className="flex">
          {TRACKS.map((x) => {
            const s = b.jack?.tracks?.[x.id]
            return <button key={x.id} onClick={() => setSheet(x.id)} aria-label={`${x.label}: level ${s?.level ?? 1}, form ${s?.form ?? 0}%`} className="tap min-w-[62px] whitespace-nowrap h-11 px-1.5 text-left text-[12px] text-zinc-50">{x.short} <b>L{s?.level ?? 1}</b><Meter value={(s?.form ?? 0) / 100} /></button>
          })}
        </span>
      </header>
      {(b.error || fuel.error) && <p role="alert" className="alert mt-2">{b.error || fuel.error}</p>}
      <Stage look={g?.look?.(1)} pins={pins} part={part} onPart={setPart}
        panel={part && <PartPanel part={part} pin={pins[part]} notes={b.notes} sets={b.sets} history={b.history} fuel={fuel} habits={habits} area={area} onClose={() => setPart(null)} onCheckin={setCheckin} onNavigate={onNavigate} />} />
      {!quiet() && <WeightLine kg={b.kg} onOpen={() => onNavigate('you')} />}
      <TourCard level={b.jack?.tracks?.lifestyle?.level} onTour={onTour} />
      <div className="flex gap-2">
        <button disabled={!next} onClick={() => { navigator.vibrate?.(12); act(next.id) }} className="tap flex-1 min-w-0 h-[52px] rounded-[16px] bg-tint px-3.5 flex items-center gap-2.5 text-left text-zinc-50">
          <span className="flex-1 min-w-0"><b className="block text-[15px] leading-tight truncate">{next?.label || 'One moment…'}</b><span className="block text-[12px] text-zinc-400 truncate">{next?.hint}</span></span><Icon name="next" className="w-5 h-5 text-acc" weight={2} />
        </button>
        <button onClick={chapter} className="tap relative w-[64px] h-[52px] rounded-[16px] bg-tint text-zinc-50 flex flex-col items-center justify-center gap-0.5">
          <Icon name="book" className="w-5 h-5" weight={2} /><span className="text-[11px]">Chapter</span>
          {b.jack && !chapterRead(b.jack.date) && <span className="absolute right-2.5 top-2 w-2 h-2 rounded-full bg-acc" aria-label="New" />}
        </button>
      </div>
      <HoldNote />
      {t && !quiet() && <Why g={g} items={events(t, g)} onOpen={() => onNavigate('story:grow')} />}
      {sheet && <TrackSheet id={sheet} track={b.jack?.tracks?.[sheet]} today={t} onClose={() => setSheet(null)} />}
      {checkin && <Checkins kind={checkin} onSaved={() => { b.load(); loadGrow() }} onClose={() => setCheckin(null)} onChapter={chapter} />}
      {fuel.toast && <Toast text={fuel.toast.text} action={fuel.toast.undo && 'Undo'} onAction={fuel.toast.undo} />}
    </div>
  )
}
