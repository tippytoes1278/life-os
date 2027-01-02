import { useState } from 'react'
import JackFigure, { useFigure } from './JackFigure'
import { SIDES } from './Turn'
import { short } from './PathGraph'
import { localDateStr } from '../../lib/date'

const TYPES = ['front', 'side', 'back']

// Your photo on one side of the line, Jack as he was that day on the other
export default function PhotoCompare({ g, photos }) {
  const [type, setType] = useState('front'), [x, setX] = useState(50), { turns, own } = useFigure()
  const photo = photos.find((p) => p.photo_type === type), day = photo && localDateStr(new Date(photo.logged_at))
  const body = photo ? g.path[Math.max(0, g.path.findIndex((_, i) => g.dayAt(i) >= day))] : g.now
  const turn = type === 'side' && own ? -Math.PI / 2 : SIDES[TYPES.indexOf(type)][1] // the camera guide has you face left
  const tag = 'absolute top-2 rounded-full bg-deep px-2.5 py-1 text-[12px] text-white'
  return (
    <section aria-label="Your photo and Jack">
      <div role="group" aria-label="Side" className="flex gap-1.5">{TYPES.map((v) => <button key={v} aria-pressed={type === v} onClick={() => setType(v)} className={`tap h-9 px-4 rounded-full text-[12px] font-bold capitalize ${type === v ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>{v}</button>)}</div>
      <div className="relative mt-2 h-[min(56dvh,460px)] min-h-[330px] rounded-[20px] overflow-hidden bg-tint focus-within:outline focus-within:outline-2 outline-acc" style={{ touchAction: 'pan-y' }}>
        <div className="absolute inset-x-0 top-2 bottom-2 flex justify-center"><JackFigure look={g.look(1, {}, body)} turn={turns ? turn : 0} className="relative h-full" label={`Jack${day ? ` on ${short(day)}` : ''}`} /></div>
        {photo ? (
          <>
            <div className="absolute inset-0 bg-zinc-900" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><img src={photo.photo_url} alt={`Your ${type} photo, ${short(day)}`} draggable="false" className="absolute inset-0 w-full h-full object-contain" /></div>
            <span className="absolute inset-y-0 w-[3px] -ml-[1.5px] bg-acc pointer-events-none" style={{ left: `${x}%` }}><span className="absolute top-1/2 left-1/2 w-8 h-8 -m-4 rounded-full border-[3px] border-white bg-acc" /></span>
            <span className={`${tag} left-2`}>You, {short(day)}</span><span className={`${tag} right-2`}>Jack</span>
            <input type="range" min="3" max="97" value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Slide between your photo and Jack" className="absolute inset-0 w-full h-full m-0 opacity-0 cursor-ew-resize" />
          </>
        ) : <p className="absolute inset-x-6 bottom-4 rounded-2xl bg-deep px-4 py-2.5 text-center text-white">No {type} photo yet. Take one below and it stands next to Jack here.</p>}
      </div>
    </section>
  )
}
