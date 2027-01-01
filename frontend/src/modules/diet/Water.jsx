import { useState, useEffect, useRef } from 'react'
import { api } from '../../lib/api'

const MAX = 40

// Glasses today. Just a count: nobody sets a target for you.
export default function Water() {
  const [n, setN] = useState(null)
  const [error, setError] = useState('')
  const sent = useRef(0), timer = useRef(null)
  useEffect(() => { api('diet/water').then((d) => { sent.current = d.glasses; setN(d.glasses) }).catch(() => setError("Water couldn't load")) }, [])

  // Quick taps are saved together, half a second after the last one
  function change(to) {
    navigator.vibrate?.(8); setN(to); setError('')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      api('diet/water', { method: 'PUT', body: { glasses: to } }).then(() => { sent.current = to }).catch(() => { setN(sent.current); setError("That didn't save. Tap again.") })
    }, 500)
  }
  const btn = 'tap w-11 h-11 shrink-0 rounded-full border-[1.5px] border-zinc-50 text-[20px] leading-none'
  return (
    <section aria-label="Water" className="panel mt-3 py-1.5 pl-3.5 pr-2 flex items-center gap-2.5 text-zinc-50">
      <h2 aria-live="polite" className="shrink-0 font-normal">{error || <>Water <b className="num text-[17px]">{n ?? '–'}</b></>}</h2>
      <span className="flex-1 min-w-0 flex flex-wrap gap-[3px]" aria-hidden="true">{Array.from({ length: Math.min(n || 0, 14) }, (_, i) => <span key={i} className="w-2.5 h-4 rounded-[2px] rounded-b-[5px] bg-zinc-50 animate-pop" />)}</span>
      <button disabled={!n} onClick={() => change(n - 1)} aria-label="Take one glass off" className={btn}>−</button>
      <button disabled={n === null || n >= MAX} onClick={() => change(n + 1)} aria-label="Add a glass" className={btn}>+</button>
    </section>
  )
}
