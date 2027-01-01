import { useLook } from '../hooks/useJack'

// Jack, drawn. His shoulders follow the muscle meter (0–100).
export function Drawn({ muscle = 50, className, label }) {
  const wide = 0.9 + Math.min(100, Math.max(0, muscle)) / 500
  return (
    <svg viewBox="0 0 240 240" className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <g transform={`translate(120 0) scale(${wide} 1) translate(-120 0)`}>
        <path d="M14 240c2-50 22-74 62-82l44-10 44 10c40 8 60 32 62 82Z" fill="#2F5BFF" />
        <path d="M150 154l14 4c40 8 60 32 62 82h-58c8-30 4-60-18-86Z" fill="#1E3FC4" />
        <path d="M78 156c4-16 18-24 42-24s38 8 42 24c-8 20-22 32-42 32s-34-12-42-32Z" fill="#1E3FC4" />
      </g>
      <path d="M100 124h40v32c-4 14-12 20-20 20s-16-6-20-20Z" fill="#C98559" />
      <path d="M78 84c0-32 16-50 42-50s42 18 42 50c0 34-18 60-42 60S78 118 78 84Z" fill="#E6A878" />
      <path d="M122 144c23-2 40-27 40-60 0-16-4-28-11-37 2 42-6 74-29 97Z" fill="#D18F60" />
      <path d="M76 90c0 7 2 12 5 13 1-16 4-26 9-32 14 4 34 3 50-5 8 8 15 20 17 37 4-1 7-6 7-13 6-36-6-62-34-66-8-10-34-8-44 4-12 6-14 30-10 62Z" fill="#1B1020" />
      <path d="M90 88q8-5 16-1M134 87q8-4 16 1" stroke="#1B1020" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <circle cx="99" cy="98" r="4" fill="#1B1020" /><circle cx="142" cy="98" r="4" fill="#1B1020" />
      <path d="M121 98l-4 14h7" stroke="#B87347" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M106 122q15 11 29-2" stroke="#7A3B22" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M104 186v24M138 186v24" stroke="#FFC53D" strokeWidth="4" strokeLinecap="round" />
      <text x="172" y="222" fontSize="26" fontWeight="900" fill="#FFC53D" fontFamily="Figtree, sans-serif">R</text>
    </svg>
  )
}

// Jack everywhere in the app: the render made from the Day 1 photo when there is one, the drawing until then.
// `face` crops to a head-and-shoulders circle.
export default function Jack({ physique, face, className = 'w-full h-full', label }) {
  const look = useLook(physique)
  if (!look) return <Drawn muscle={physique?.muscle} className={className} label={label} />
  return <img src={look.url} alt={label || ''} className={`${className} ${face ? 'object-cover object-top' : 'object-contain object-bottom'}`} />
}
