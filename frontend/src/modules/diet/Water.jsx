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
  const btn = 'chunk chunk-white shrink-0 rounded-[20px] leading-none'
  return (
    <section aria-label="Water" className="mt-3.5 rounded-[26px] bg-gym text-white p-3.5 pl-5 flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <h2 className="text-lg font-black">Water</h2>
        <p aria-live="polite" className="text-[15px] font-bold">{error || (n === null ? '…' : n === 1 ? '1 glass' : `${n} glasses`)}</p>
        {n > 0 && <div className="mt-1.5 flex flex-wrap gap-1" aria-hidden="true">{Array.from({ length: Math.min(n, 12) }, (_, i) => <span key={i} className="w-3.5 h-5 rounded-[3px] rounded-b-[7px] bg-white animate-pop" />)}</div>}
      </div>
      {n > 0 && <button onClick={() => change(n - 1)} aria-label="Take one glass off" className="tap w-11 h-11 rounded-full text-3xl leading-none font-black">−</button>}
      <button disabled={n === null || n >= MAX} onClick={() => change(n + 1)} aria-label="Add a glass" className={`${btn} w-[54px] h-[54px] text-3xl`} style={{ '--edge': '#1A37A8', color: '#2F5BFF' }}>+</button>
    </section>
  )
}
