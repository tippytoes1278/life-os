import { useState } from 'react'
import { account } from '../../lib/account'
import Jack from '../../components/Jack'
import Icon from '../../components/Icon'
import { toured, markToured } from './toured'

const NEW_UNTIL = 3 // past this level they know their way round, also on a new phone

// On Today, for someone new who hasn't had the practice day yet. Never for the owner.
export default function TourCard({ level, onTour }) {
  const [gone, setGone] = useState(toured)
  if (gone || !level || level >= NEW_UNTIL || account()?.owner !== false) return null
  return (
    <div className="mb-2 flex items-center rounded-[16px] bg-deep text-white animate-pop">
      <button onClick={() => { setGone(true); onTour({}) }} className="tap flex-1 min-h-[56px] pl-2.5 flex items-center gap-2.5 text-left">
        <span className="w-10 h-10 rounded-full overflow-hidden bg-white/20"><Jack face /></span>
        <span><b className="block text-[14px]">Try a practice day</b><span className="text-[12px]">One minute, nothing is saved</span></span>
      </button>
      <button onClick={() => { markToured(); setGone(true) }} aria-label="Hide this" className="tap w-11 h-11 mr-1 grid place-items-center"><Icon name="close" className="w-4 h-4" weight={2} /></button>
    </div>
  )
}
