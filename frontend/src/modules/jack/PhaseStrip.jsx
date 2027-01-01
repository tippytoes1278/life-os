import { useProfile } from '../../lib/profile'
import { phaseFrom } from '../../lib/phase'

// One line on Today: building or cutting, from your own goal. Opens the map on You.
export default function PhaseStrip({ onOpen }) {
  const p = phaseFrom(useProfile()?.answers)
  if (!p) return null
  const sub = p.cut ? (p.bodyFat ? `On the way to ${p.bodyFat}% body fat` : 'Keep the muscle, lose the fat') : p.month ? `The cut starts in ${p.month}` : 'Then the cut'
  return (
    <button onClick={onOpen} className="tap mt-2.5 w-full min-h-[72px] rounded-3xl bg-orange text-ink px-[18px] py-3 flex items-center gap-3.5 text-left">
      <svg viewBox="0 0 52 34" className="w-[52px] shrink-0" fill="none" stroke="#1B1020" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 30C14 28 18 6 27 5S38 22 49 24" /></svg>
      <span><span className="block text-[17px] leading-tight font-black">{p.cut ? 'Cut phase' : 'Build phase'}</span><span className="block text-sm font-semibold">{sub}</span></span>
    </button>
  )
}
