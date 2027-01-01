// Mood and energy, drawn. Index 0 = 1 out of 5.
export const MOODS = [
  { word: 'Rough', mouth: 'M32 72Q50 54 68 72' }, { word: 'Low', mouth: 'M33 70Q50 60 67 70' }, { word: 'Okay', mouth: 'M33 66H67' },
  { word: 'Good', mouth: 'M32 62Q50 78 68 62' }, { word: 'Great', mouth: 'M29 58Q50 88 71 58Z' },
]
export const ENERGIES = [{ word: 'Empty' }, { word: 'Tired' }, { word: 'Steady' }, { word: 'Strong' }, { word: 'Flying' }]

export function Face({ n, className = 'w-8 h-8' }) {
  const m = MOODS[n - 1]
  if (!m) return null
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="50" cy="50" r="44" /><path d={m.mouth} /><path d="M35 38v5M65 38v5" strokeWidth="9" />
    </svg>
  )
}

export function Battery({ n, className = 'w-9 h-5' }) {
  if (!ENERGIES[n - 1]) return null
  return (
    <svg viewBox="0 0 84 42" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="3" y="3" width="70" height="36" rx="11" fill="none" stroke="currentColor" strokeWidth="5" /><rect x="10" y="10" width={n * 11.2} height="22" rx="5" fill={n < 3 ? '#FF4A1C' : 'currentColor'} /><rect x="76" y="14" width="6" height="14" rx="3" fill="currentColor" />
    </svg>
  )
}
