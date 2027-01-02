import { useState } from 'react'
import Jack from '../../components/Jack'
import Icon from '../../components/Icon'

const clock = (slot) => `${9 + Math.floor(slot / 4)}:${String((slot % 4) * 15).padStart(2, '0')} pm`
const ON_TIME = 3 // 9:45 pm

// Slide the bedtime and see what it does to tomorrow's chapter
export default function NightStep({ say }) {
  const [slot, setSlot] = useState(5), early = slot <= ON_TIME
  function slide(e) {
    const n = +e.target.value
    setSlot(n); say(n <= ON_TIME ? 'On time. Tomorrow’s chapter is open when you wake.' : 'Late is fine. Your morning check-in opens the chapter.', true)
  }
  return (
    <div className="min-h-full text-zinc-50">
      <div className="panel px-4 pt-3.5 pb-3">
        <label htmlFor="phone-down" className="text-[14px]">Phone down at</label><b className="num block text-[40px] leading-tight">{clock(slot)}</b>
        <input id="phone-down" type="range" min="0" max="8" value={slot} onChange={slide} aria-valuetext={clock(slot)} className="w-full h-11 accent-[#FF4A1C]" />
        <p className="flex justify-between text-[12px] text-zinc-400"><span>9 pm</span><span>11 pm</span></p>
      </div>
      <h2 className="mt-4 mb-2 text-[15px] font-black">Tomorrow, 5 am</h2>
      <div className="relative h-[170px] rounded-[20px] overflow-hidden bg-ink text-white dark:bg-[#0a110c]">
        <span aria-hidden="true" className={`absolute right-2 top-4 w-[180px] h-[180px] rounded-full transition-colors duration-500 ${early ? 'bg-acc' : 'bg-white/15'}`} />
        <Jack face className="absolute right-5 bottom-0 w-[142px] h-[156px]" />
        <p className="absolute left-3.5 top-3 w-[150px] text-[12px] text-white/75">Episode 2<b className="block mt-0.5 text-[19px] leading-[1.1] font-black text-white">The first quiet morning</b></p>
        <span className="absolute left-3.5 bottom-3.5 h-9 px-3.5 rounded-full bg-white text-ink flex items-center gap-1.5 font-bold"><Icon name={early ? 'play' : 'lock'} className="w-4 h-4" weight={2.2} />{early ? 'Read' : 'Check in to unlock'}</span>
      </div>
    </div>
  )
}
