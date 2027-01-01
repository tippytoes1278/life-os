import { localDateStr, weekDays } from '../../lib/date'
import { PLANS } from '../../data/workoutTemplates'
import { useSchedule } from '../../lib/schedule'
import Icon from '../../components/Icon'
import { minutesFor } from './planSession'

const LOOK = { chest: 'bg-pink text-white', back: 'bg-gym text-white', legs: 'bg-violet text-white', shape: 'bg-oats text-white', cardio: 'bg-lifestyle text-ink', hiit: 'bg-orange text-ink' }
const dayOf = (iso) => localDateStr(new Date(iso))

// True when that day's session beat every earlier one on any exercise
function newBest(entry, history, key) {
  return (entry.workout_exercises || []).some((e) => {
    const s = (history[e.name]?.sessions || []).map((x) => ({ day: dayOf(x.date), w: Number(x.best_weight) || 0 }))
    const then = Math.max(0, ...s.filter((x) => x.day === key).map((x) => x.w)), before = s.filter((x) => x.day < key)
    return before.length > 0 && then > Math.max(...before.map((x) => x.w))
  })
}

const Row = ({ look, tag, title, sub, now, onPick, children }) => (
  <li>
    <button onClick={onPick} disabled={!onPick} className={`tap disabled:opacity-100 w-full rounded-3xl bg-tint border-[3px] ${now ? 'border-gym' : 'border-transparent'} px-3 py-2.5 flex items-center gap-3.5 text-left`}>
      <span className={`w-[50px] h-[50px] shrink-0 rounded-[17px] grid place-items-center text-[15px] font-black ${look}`}>{tag}</span>
      <span className="flex-1 min-w-0"><span className="block text-[17px] leading-tight font-black text-zinc-50">{title}</span><span className="block text-sm text-zinc-400">{sub}</span></span>
      {children}
    </button>
  </li>
)
const weekday = (d, how) => d.toLocaleDateString('en-IN', { weekday: how })

// The sessions in order, whatever day they land on, then what he really did this week
export default function NextUp({ entries, history, onPick }) {
  const { done, upcoming, sunday } = useSchedule()
  const did = weekDays().flatMap((d) => entries.filter((e) => e.type !== 'Rest' && dayOf(e.date) === d.key).map((entry) => ({ ...d, entry })))
  const when = (i) => (i ? '' : done ? 'Next time. ' : sunday ? 'From tomorrow. ' : 'Next. ')
  return (
    <section>
      <h2 className="head">Next up</h2>
      <p className="px-1 -mt-1.5 mb-3 text-sm text-zinc-400">Go on any day. Your next session waits for you. The gym is closed on Sundays.</p>
      <ol className="flex flex-col gap-2.5">
        {upcoming.slice(0, 6).map((p, i) => <Row key={i} look={LOOK[p.id]} tag={i + 1} now={!i && !done && !sunday} title={p.label} onPick={() => onPick(p.id)}
          sub={`${when(i)}${p.kind === 'lift' ? `${p.focus}. About ${minutesFor(p)} min` : `${p.duration} min`}`} />)}
      </ol>
      {did.length > 0 && (
        <>
          <div className="flex items-baseline justify-between"><h2 className="head">Done this week</h2><p className="px-1 font-extrabold text-gym">{did.length} {did.length === 1 ? 'session' : 'sessions'}</p></div>
          <ul className="flex flex-col gap-2.5">
            {did.map(({ date, key, entry: e }) => {
              const sets = (e.workout_exercises || []).reduce((n, x) => n + (Number(x.sets) || 0), 0), title = e.notes && e.notes.length < 24 ? e.notes : e.type
              return (
                <Row key={e.id} look={LOOK[PLANS.find((p) => p.label === title)?.id] || 'bg-gym text-white'} tag={weekday(date, 'short')} title={title} sub={[sets && `${sets} sets`, e.duration && `${e.duration} min`].filter(Boolean).join(', ') || 'Done'}>
                  {newBest(e, history, key) && <span className="rounded-[14px] bg-sun text-ink px-2.5 py-1.5 text-[13px] font-black">New best</span>}
                  <span className="w-8 h-8 shrink-0 rounded-full bg-gym text-white grid place-items-center"><Icon name="check" className="w-[18px]" weight={4} label="Done" /></span>
                </Row>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
