// Mood and energy, drawn. Index 0 = 1 out of 5.
export const MOODS = [
  { word: 'Rough', mouth: 'M30 77Q50 54 70 77', color: '#FF7D9C' },
  { word: 'Low',   mouth: 'M32 73Q50 60 68 73', color: '#FF9A62' },
  { word: 'Okay',  mouth: 'M32 68H68',          color: '#FFD45C' },
  { word: 'Good',  mouth: 'M30 63Q50 79 70 63', color: '#9BE15D' },
  { word: 'Great', mouth: 'M28 60Q50 88 72 60', color: '#3DE0A6' },
]
export const ENERGIES = [
  { word: 'Empty',  fill: 7,  color: '#CC2222' },
  { word: 'Tired',  fill: 20, color: '#D99400' },
  { word: 'Steady', fill: 34, color: '#FF7A45' },
  { word: 'Strong', fill: 47, color: '#E0186C' },
  { word: 'Flying', fill: 60, color: '#7B22D9' },
]

export function Face({ n, className = 'w-[58px] h-[58px]' }) {
  const m = MOODS[n - 1]
  if (!m) return null
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={m.color} /><circle cx="34" cy="42" r="6" fill="#1B1020" /><circle cx="66" cy="42" r="6" fill="#1B1020" />
      <path d={m.mouth} stroke="#1B1020" strokeWidth="7" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Battery({ n, className = 'w-[84px] h-[42px]' }) {
  const e = ENERGIES[n - 1]
  if (!e) return null
  return (
    <svg viewBox="0 0 84 42" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="2" y="2" width="72" height="38" rx="12" fill="#fff" stroke="#1B1020" strokeWidth="4" />
      <rect x="8" y="8" width={e.fill} height="26" rx="7" fill={e.color} /><rect x="77" y="13" width="6" height="16" rx="3" fill="#1B1020" />
    </svg>
  )
}

// 1–10 day rating: red through yellow to mint
export const RATING = ['#FF5A4A', '#FF6F45', '#FF8A3D', '#FFA23D', '#FFC53D', '#FFD45C', '#D5E35A', '#9BE15D', '#62E088', '#3DE0A6']
