const pretty = (t) => { const [h, m] = (t || '21:45').split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}` }

// Tonight's one job: shut down on time, and tomorrow's chapter is open when you wake
export default function Tonight({ today, shutdown, onGo }) {
  const by = pretty(shutdown), done = today?.evening
  const line = !done ? `Phone down by ${by} and tomorrow's chapter opens when you wake.`
    : today.shutdownOnTime ? `Shut down at ${pretty(today.evening_at)}. Tomorrow's chapter is unlocked.` : `Checked in at ${pretty(today.evening_at)}. Tomorrow, try for ${by}.`
  return (
    <section className="mt-3 rounded-[26px] bg-night dark:bg-[#3A1E80] text-white px-5 py-4 flex items-center gap-3.5">
      <svg viewBox="0 0 24 24" className="w-[34px] shrink-0" fill="#FFC53D" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" /></svg>
      <p className="flex-1 text-[15px] font-semibold leading-snug">{line}</p>
      {!done && <button onClick={onGo} className="tap h-11 px-4 rounded-full bg-white text-night text-[15px] font-black">Check in</button>}
    </section>
  )
}
