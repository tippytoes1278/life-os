import DemoFigure from './DemoFigure'
import { GUIDE } from '../../../data/exerciseGuide'
import { useExerciseDb, imgUrl } from '../../../hooks/useExerciseDb'

// For exercises he adds from the library: its own photo
function Photo({ name, className }) {
  const img = useExerciseDb()?.find((e) => e.name === name)?.img
  return img ? <img src={imgUrl(img)} alt="" className={`object-cover ${className}`} /> : <span className={`grid place-items-center bg-[#FFD45C] text-3xl ${className}`} aria-hidden="true">🏋️</span>
}

// Small picture for lists
export function Thumb({ name, demo = GUIDE[name]?.demo, className = 'w-[84px] h-[62px]' }) {
  const box = `shrink-0 rounded-[17px] ${className}`
  return demo ? <DemoFigure key={demo} demo={demo} viewBox="20 0 260 208" className={`bg-[#FFD45C] ${box}`} /> : <Photo name={name} className={box} />
}

// The big moving picture at the top of an exercise
export default function DemoStage({ name, demo = GUIDE[name]?.demo, muscle = GUIDE[name]?.muscle, video }) {
  return (
    <div className="relative h-[236px] short:h-[190px] rounded-[30px] overflow-hidden bg-[#FFD45C]">
      {demo ? (
        <>
          <span className="absolute left-1/2 top-3.5 h-[210px] w-[210px] -translate-x-1/2 rounded-full bg-[#FFE9A8]" aria-hidden="true" />
          <DemoFigure key={demo} demo={demo} live className="absolute inset-0 w-full h-full" label={`Jack showing ${name}`} />
        </>
      ) : <Photo name={name} className="absolute inset-0 w-full h-full" />}
      {muscle && <span className="absolute left-3 top-3 rounded-full bg-pink px-3 py-1.5 text-sm font-extrabold text-white">{muscle}</span>}
      <a href={video} target="_blank" rel="noopener noreferrer" aria-label={`Watch a real video of ${name} on YouTube`}
        className="tap absolute right-2.5 top-2 h-11 pl-3 pr-3.5 rounded-full bg-ink text-white text-sm font-extrabold flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" aria-hidden="true"><path d="M7 4l13 8-13 8Z" fill="#FFC53D" /></svg>Real video
      </a>
    </div>
  )
}
