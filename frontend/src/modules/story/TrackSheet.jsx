import { useEffect } from 'react'
import { TRACKS } from './FormRings'

const MOVES = {
  gym:       [['trained', 'Train (walks count)'], ['fed', 'Eat 3+ meals or 120g protein']],
  business:  [['priorities', 'Set priorities at morning check-in'], ['wins', 'Log a win tonight'], ['rated', 'Rate the day 7+ out of 10']],
  lifestyle: [['morning', 'Morning check-in'], ['evening', 'Evening check-in'], ['shutdownOnTime', 'Phone down by 9:45pm']],
}

function done(id, key, s) {
  if (!s) return false
  if (key === 'fed') return s.meals >= 3 || s.protein >= 120
  if (key === 'priorities') return s.priorities?.length > 0
  if (key === 'wins') return s.wins?.length > 0
  if (key === 'rated') return (s.day_rating || 0) >= 7
  return !!s[key]
}

// Bottom sheet: what moves this track, and how today is going
export default function TrackSheet({ id, track, today, onClose }) {
  const meta = TRACKS.find((t) => t.id === id)
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  if (!meta) return null
  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label={`${meta.label} track`}>
      <button aria-label="Close" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto rounded-t-[28px] bg-zinc-900 border-t border-white/10 p-6 pb-10 animate-sheet-up">
        <div className="w-10 h-1 rounded-full bg-zinc-700 mx-auto mb-5" />
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-extrabold" style={{ color: meta.color }}>{meta.label}</h2>
          <p className="text-sm text-zinc-400">Level <span className="text-zinc-50 font-bold text-lg">{track?.level ?? 1}</span></p>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${track?.progress ?? 0}%`, background: meta.color }} />
        </div>
        <p className="mt-2 text-xs text-zinc-400">{track?.progress ?? 0}% to level {(track?.level ?? 1) + 1}. Levels never drop. Form ({track?.form ?? 0}%) follows your last two weeks.</p>

        <h3 className="mt-6 mb-3 text-sm font-semibold text-zinc-300">Moves it today</h3>
        <ul className="space-y-2">
          {MOVES[id].map(([key, label]) => {
            const ok = done(id, key, today)
            return (
              <li key={key} className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${ok ? 'border-transparent' : 'border-white/5 bg-zinc-950/40'}`}
                style={ok ? { background: `${meta.color}1f` } : undefined}>
                <span className="w-5 h-5 rounded-full grid place-items-center text-[11px] font-bold"
                  style={ok ? { background: meta.color, color: '#110F1A' } : { border: `1.5px dashed ${meta.color}` }}>{ok ? '✓' : ''}</span>
                <span className={`text-sm ${ok ? 'text-zinc-50' : 'text-zinc-300'}`}>{label}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
