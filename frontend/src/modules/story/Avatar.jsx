// Jack, drawn from his levels (or from his physique: muscle → shoulders/arms, body fat → waist/belly). Gym → build of the body. Business → the workshop skyline and how many
// windows are lit. Lifestyle form → the moon glow behind him. Gold-soled sneakers: he makes shoes.
export default function Avatar({ tracks, physique }) {
  const gym   = physique ? physique.muscle / 10 : Math.min(tracks?.gym?.level || 1, 10)
  const fat   = physique ? physique.fat / 100 : 0.35
  const biz   = Math.min(tracks?.business?.level || 1, 10)
  const glow  = (tracks?.lifestyle?.form ?? 0) / 100
  const sh    = 22 + gym * 1.6           // shoulder half-width
  const waist = physique ? 9 + fat * 14 : 15 - Math.min(gym, 6) * 0.35
  const belly = physique ? Math.max(0, fat - 0.3) * 18 : 0
  const lit   = Math.min(4 + biz * 3, 30)  // lit windows

  const windows = []
  for (let i = 0; i < 30; i++) windows.push({ x: 18 + (i % 10) * 17, y: 92 + Math.floor(i / 10) * 14, on: i < lit })

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" role="img" aria-label="Jack, your avatar">
      <defs>
        <linearGradient id="night" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2A2142" /><stop offset="1" stopColor="#151222" /></linearGradient>
        <radialGradient id="moon"><stop offset="0" stopColor="#34C9A0" stopOpacity={0.18 + glow * 0.5} /><stop offset="1" stopColor="#34C9A0" stopOpacity="0" /></radialGradient>
        <linearGradient id="hood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8470FF" /><stop offset="1" stopColor="#5640D6" /></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#night)" />
      <circle cx="100" cy="78" r="70" fill="url(#moon)" />
      {/* the workshop */}
      <path d="M8 150V86l24-12v12l24-12v12l24-12v12l24-12v12h88v64Z" fill="#1F1A30" />
      {windows.map((w, i) => <rect key={i} x={w.x} y={w.y} width="9" height="7" rx="1.5" fill={w.on ? '#F2B53A' : '#2C2540'} opacity={w.on ? 0.85 : 1} />)}
      {biz >= 3 && <text x="168" y="82" textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1.5" fill="#F2B53A">REBEL</text>}
      <rect y="150" width="200" height="50" fill="#110F1A" />
      {/* Jack */}
      <g>
        <rect x={100 - waist + 1} y="128" width={waist - 2} height="40" rx="5" fill="#262236" />
        <rect x="101" y="128" width={waist - 2} height="40" rx="5" fill="#262236" />
        <path d={`M${100 - sh} 98 Q100 86 ${100 + sh} 98 Q${100 + waist + 4 + belly} 118 ${100 + waist + 3} 134 Q100 ${139 + belly * 0.4} ${100 - waist - 3} 134 Q${100 - waist - 4 - belly} 118 ${100 - sh} 98 Z`} fill="url(#hood)" />
        <path d={`M${100 - sh} 98 Q${100 - sh - 9} 112 ${100 - sh - 5} 128`} stroke="#6A52F5" strokeWidth={8 + gym * 0.5} strokeLinecap="round" fill="none" />
        <path d={`M${100 + sh} 98 Q${100 + sh + 9} 112 ${100 + sh + 5} 128`} stroke="#6A52F5" strokeWidth={8 + gym * 0.5} strokeLinecap="round" fill="none" />
        <circle cx={100 - sh - 5} cy="130" r="4.5" fill="#E8C3A0" />
        <circle cx={100 + sh + 5} cy="130" r="4.5" fill="#E8C3A0" />
        <text x="100" y="118" textAnchor="middle" fontSize="12" fontWeight="900" fill="#F2B53A">R</text>
        <rect x="95" y="80" width="10" height="9" fill="#D9A983" />
        <circle cx="100" cy="70" r="14" fill="#E8C3A0" />
        <path d="M86 68c0-10 6-15 14-15 9 0 15 5 14 13-4-4-9-5-14-4-5 1-9 3-14 6Z" fill="#1A1726" />
        {/* sneakers: white upper, gold sole */}
        <path d={`M${100 - waist - 6} 166h${waist + 2}v4h-${waist + 6}a2 2 0 0 1 0-4Z`} fill="#F8F7FA" />
        <path d={`M100 166h${waist + 6}a2 2 0 0 1 0 4h-${waist + 6}Z`} fill="#F8F7FA" />
        <rect x={100 - waist - 8} y="169" width={waist * 2 + 16} height="3" rx="1.5" fill="#F2B53A" />
      </g>
    </svg>
  )
}
