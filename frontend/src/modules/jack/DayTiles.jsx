import Icon from '../../components/Icon'
import { useSchedule } from '../../lib/schedule'
import { todayTargets } from '../../data/nutritionTargets'

// Your day in four taps. A tick means it's done.
export default function DayTiles({ t, onTap }) {
  const schedule = useSchedule(), target = todayTargets(schedule).protein
  const tiles = [
    { id: 'morning', label: 'Check in',  sub: t.morning ? 'Workshop is open' : 'About a minute', icon: 'sun', look: 'bg-sun text-ink', done: t.morning },
    { id: 'train',   label: 'Train',     sub: t.trained ? 'Session earned' : schedule.plan.label, icon: 'bell', look: 'bg-gym text-white', done: t.trained },
    { id: 'fuel',    label: 'Eat',       sub: `${t.protein} of ${target} g protein`, icon: 'drop', look: 'bg-pink text-white', done: t.protein >= target },
    { id: 'evening', label: 'Shut down', sub: t.evening ? 'Lights are out' : 'Phone down by 9:45pm', icon: 'moon', look: 'bg-night dark:bg-[#4A2A9C] text-white', done: t.evening },
  ]
  return (
    <section>
      <h2 className="head">Your day</h2>
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map((x) => (
          <button key={x.id} onClick={() => { navigator.vibrate?.(8); onTap(x.id) }} className={`tap h-[104px] rounded-3xl ${x.look} text-left px-4 py-3.5 flex flex-col justify-between`}>
            <span className="w-full flex justify-between items-start"><Icon name={x.icon} className="w-7 h-7" weight={2.2} />
              {x.done && <span className="w-7 h-7 rounded-full bg-ink text-white grid place-items-center animate-pop"><Icon name="check" className="w-4 h-4" weight={4} label="Done" /></span>}</span>
            <span><span className="block text-[17px] leading-tight font-black">{x.label}</span><span className="block text-[13px] font-semibold truncate">{x.sub}</span></span>
          </button>
        ))}
      </div>
    </section>
  )
}
