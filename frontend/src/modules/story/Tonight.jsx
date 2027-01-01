import Icon from '../../components/Icon'

const pretty = (t) => { const [h, m] = (t || '21:45').split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}` }

// Tonight's one job: shut down on time, and tomorrow's chapter is open when you wake
export default function Tonight({ today, shutdown, onGo }) {
  const by = pretty(shutdown), done = today?.evening
  const line = !done ? `Phone down by ${by} and tomorrow's chapter opens when you wake.`
    : today.shutdownOnTime ? `Shut down at ${pretty(today.evening_at)}. Tomorrow's chapter is unlocked.` : `Checked in at ${pretty(today.evening_at)}. Tomorrow, try for ${by}.`
  return (
    <section className="panel mt-2 pl-3.5 pr-2 min-h-[52px] py-1.5 flex items-center gap-2.5 text-zinc-50">
      <Icon name="moon" className="w-5 h-5 text-acc" weight={2} />
      <p className="flex-1 leading-snug">{line}</p>
      {!done && <button onClick={onGo} className="tap h-10 px-3.5 rounded-full bg-zinc-950 font-bold">Check in</button>}
    </section>
  )
}
