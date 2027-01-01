import { useEffect, useState } from 'react'

// Floating rest countdown after each completed set. Buzzes when it's time to go again.
export default function RestTimer({ seconds = 90, startedAt, onClose }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [])
  const left = Math.max(0, seconds - Math.floor((now - startedAt) / 1000))
  useEffect(() => { if (left === 0) navigator.vibrate?.([120, 80, 120]) }, [left])

  const c = 2 * Math.PI * 22
  return (
    <div className="fixed bottom-6 inset-x-0 z-40 flex justify-center px-4 !m-0 animate-sheet-up" role="timer" aria-live="polite">
      <div className="flex items-center gap-4 rounded-full bg-ink text-white ring-1 ring-white/15 pl-2 pr-2 py-2 shadow-2xl">
        <svg viewBox="0 0 50 50" className="w-12 h-12 -rotate-90" aria-hidden="true">
          <circle cx="25" cy="25" r="22" fill="none" stroke="#FFFFFF33" strokeWidth="4" />
          <circle cx="25" cy="25" r="22" fill="none" stroke="#FFC53D" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - left / seconds)} style={{ transition: 'stroke-dashoffset 250ms linear' }} />
        </svg>
        <div className="min-w-[84px]">
          <p className="text-[13px] font-semibold text-white/80">{left ? 'Rest' : 'Go'}</p>
          <p className="text-2xl font-extrabold tabular-nums leading-none">{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Next set'}</p>
        </div>
        <button onClick={onClose} className="h-11 px-4 rounded-full bg-sun text-ink text-sm font-bold">{left ? 'Skip' : 'Done'}</button>
      </div>
    </div>
  )
}
