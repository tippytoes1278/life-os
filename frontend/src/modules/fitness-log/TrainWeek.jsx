import Icon from '../../components/Icon'
import { localDateStr, weekDays } from '../../lib/date'
import { getPlan } from '../../lib/plan'

// What really happened this week, Monday first. 'Closed' on days the gym is shut.
export default function TrainWeek({ entries }) {
  const on = (key) => entries.filter((e) => localDateStr(new Date(e.date)) === key)
  const name = (e) => (e.notes && e.notes.length < 24 ? e.notes : e.type).replace(/ day$/, '')
  return (
    <section aria-label="This week" className="panel mt-2 px-2 py-2 grid grid-cols-7 text-center text-zinc-50">
      {weekDays().map((d) => {
        const list = on(d.key), lift = list.some((e) => e.type !== 'Rest')
        return (
          <div key={d.key} className="min-w-0">
            <span className={`block text-[11px] ${d.today ? 'font-black text-acc' : 'text-zinc-400'}`}>{d.letter} {d.n}</span>
            <span className={`w-7 h-7 mx-auto my-1 rounded-full grid place-items-center ${lift ? 'bg-deep text-white' : d.today ? 'border-2 border-acc' : 'border border-zinc-700'}`}>{lift && <Icon name="check" className="w-3.5 h-3.5" weight={3.2} label="Trained" />}</span>
            <span className="block h-[14px] text-[11px] leading-[14px] truncate">{list[0] ? name(list[0]) : getPlan().rotation.closed.includes(d.date.getDay()) ? 'Closed' : ''}</span>
          </div>
        )
      })}
    </section>
  )
}
