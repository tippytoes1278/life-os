import { useState } from 'react'
import Jack from '../../components/Jack'
import Workshop from '../../components/Workshop'
import Icon from '../../components/Icon'
import { useRenders, loadRenders } from '../../hooks/useJack'
import AvatarStudio from './AvatarStudio'

const BODIES = 16 // body renders in a finished set

// Jack, what he says about your real day, and the one thing to do next
export default function JackHero({ physique, says, action, cheer, onAction }) {
  const renders = useRenders()
  const [studio, setStudio] = useState(false)
  const unfinished = renders.filter((r) => r.kind === 'body').length < BODIES
  return (
    <>
      <section aria-label="Jack" className="relative mt-3.5 h-[348px] rounded-[30px] overflow-hidden bg-sunset">
        <span className="absolute left-1/2 top-[66px] w-[216px] h-[216px] -ml-[108px] rounded-full bg-[#FFD45C]" />
        <Workshop className="h-[170px]" />
        <div className={`absolute left-1/2 bottom-[54px] w-[230px] h-[230px] -ml-[115px] ${cheer ? 'animate-cheer' : 'animate-breathe'}`}><Jack physique={physique} label="Jack, your avatar" /></div>
        <p className="absolute top-4 left-4 max-w-[228px] rounded-[18px] rounded-bl-[4px] bg-white text-ink text-[15px] font-bold leading-tight px-3.5 py-2.5 animate-pop">{says}</p>
        <button onClick={() => { navigator.vibrate?.(12); onAction(action.id) }}
          className="chunk chunk-white absolute inset-x-3.5 bottom-[18px] min-h-[68px] rounded-[22px] px-[18px] py-2.5 flex items-center gap-3 text-left">
          <span className="flex-1"><span className="block text-lg leading-tight">{action.label}</span><span className="block text-sm font-medium text-[#625A6B]">{action.hint}</span></span>
          <span className="w-[42px] h-[42px] shrink-0 rounded-full bg-pink text-white grid place-items-center"><Icon name="next" className="w-5 h-5" weight={3} /></span>
        </button>
      </section>
      {unfinished && (
        <button onClick={() => setStudio(true)} className="quiet mt-2.5 w-full h-12 rounded-[20px] text-[15px]">{renders.length ? 'Finish your Jack' : 'Make Jack look like you'}</button>
      )}
      {studio && <AvatarStudio onClose={() => setStudio(false)} onDone={loadRenders} />}
    </>
  )
}
