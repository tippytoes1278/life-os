import DemoFigure from './DemoFigure'
import { GUIDE } from '../../../data/exerciseGuide'
import { useExerciseDb, imgUrl } from '../../../hooks/useExerciseDb'

// For exercises he adds from the library: its own photo
function Photo({ name, className }) {
  const img = useExerciseDb()?.find((e) => e.name === name)?.img
  return img ? <img src={imgUrl(img)} alt="" className={`object-cover ${className}`} /> : <span className={`grid place-items-center bg-[#DCE5CC] text-3xl ${className}`} aria-hidden="true">🏋️</span>
}

// Small picture for lists
export function Thumb({ name, demo = GUIDE[name]?.demo, className = 'w-[58px] h-[44px]' }) {
  const box = `shrink-0 rounded-[12px] ${className}`
  return demo ? <DemoFigure key={demo} demo={demo} viewBox="20 0 260 208" className={`bg-[#DCE5CC] ${box}`} /> : <Photo name={name} className={box} />
}

// The big moving picture at the top of an exercise
export default function DemoStage({ name, demo = GUIDE[name]?.demo, muscle = GUIDE[name]?.muscle, video }) {
  return (
    <div className="relative h-[200px] short:h-[168px] rounded-[18px] overflow-hidden bg-[#DCE5CC]">
      {demo ? (
        <>
          <span className="absolute left-1/2 top-3.5 h-[180px] w-[180px] -translate-x-1/2 rounded-full bg-[#EDF2E3]" aria-hidden="true" />
          <DemoFigure key={demo} demo={demo} live className="absolute inset-0 w-full h-full" label={`Jack showing ${name}`} />
        </>
      ) : <Photo name={name} className="absolute inset-0 w-full h-full" />}
      {muscle && <span className="absolute left-3 top-3 rounded-full bg-acc px-3 py-1.5 text-sm font-bold text-ink">{muscle}</span>}
      <a href={video} target="_blank" rel="noopener noreferrer" aria-label={`Watch a real video of ${name} on YouTube`}
        className="tap absolute right-2.5 top-2 h-11 pl-3 pr-3.5 rounded-full bg-ink text-white text-sm font-extrabold flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" aria-hidden="true"><path d="M7 4l13 8-13 8Z" fill="#FF6A42" /></svg>Real video
      </a>
    </div>
  )
}
