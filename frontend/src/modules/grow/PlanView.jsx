import { useMemo, useState } from 'react'
import JackFigure from './JackFigure'
import { SizeBar, TurnBar, useTurn } from './Turn'
import HabitRows from './HabitRows'
import { signed } from './GrowView'
import { short } from './PathGraph'
import { addDays, daysBetween, firstBelow } from './model'
import { AHEAD, goals } from './plan'

const Stat = ({ name, children }) => <span className="flex-1"><span className="block text-[12px] text-zinc-400">{name}</span><b className="num text-[17px] whitespace-nowrap">{children}</b></span>

// Pick a goal, change habits, and see the body they lead to. Trying things here changes nothing else in the app.
export default function PlanView({ g }) {
  const list = useMemo(() => goals(g.plan, g.now, g.cut), [g])
  const [goal, setGoal] = useState('mine'), [plan, setPlan] = useState(g.plan), [day, setDay] = useState(list[0].day), [k, setK] = useState(3), [miss, setMiss] = useState(false)
  const t = useTurn(), cut = goal === 'lean' ? addDays(g.today, 84) : g.cut, hard = miss ? addDays(g.today, 21) : null
  const path = useMemo(() => g.ahead(plan, { cut, hard }), [g, plan, cut, hard]), calm = miss && g.ahead(plan, { cut })
  const b = path[day], fat = g.goalFat || 12, lean = firstBelow(path, fat), leanCalm = calm && firstBelow(calm, fat)
  const upTo = cut && daysBetween(g.today, cut) > 7 && daysBetween(g.today, cut) < AHEAD ? daysBetween(g.today, cut) - 1 : 90
  const late = lean != null && leanCalm != null ? lean - leanCalm : 0, dayName = (i) => short(addDays(g.today, i))
  const pick = (x) => { setGoal(x.id); setPlan(x.plan); setDay(x.day) }
  const say = miss ? (late ? `A full week off moves ${fat}% from ${dayName(leanCalm)} to ${dayName(lean)}. The goal stays where it is.` : 'A week off barely shows. Pick up with the next session.')
    : b.bf < 8.5 ? 'Below about 8% is hard on sleep, mood and training.' : goal === 'own' ? 'Your own mix. Keep changing it and watch him.' : 'Dates can be two or three weeks out until your weekly checks teach him.'
  return (
    <>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {list.map((x) => <button key={x.id} aria-pressed={goal === x.id} onClick={() => pick(x)} className={`tap min-h-[50px] rounded-[14px] px-1 py-1 text-[12px] leading-tight ${goal === x.id ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}><b className="block">{x.name}</b><span className={goal === x.id ? '' : 'text-zinc-400'}>{x.sub}</span></button>)}
      </div>
      <section {...t.drag} aria-label="Today and later" className="relative mt-2 -mx-3.5 h-[calc(100dvh-420px)] min-h-[290px] max-h-[440px] grid grid-cols-2 overflow-hidden select-none">
        {[['Today', g.now], [dayName(day), b]].map(([name, body], i) => (
          <div key={i} className="relative flex flex-col items-center min-h-0">
            <div className="relative flex-1 min-h-0">
              {i === 1 && <span className="absolute inset-0 text-zinc-50 opacity-50"><JackFigure line look={g.look(k, {}, g.now)} turn={t.turn} /></span>}
              <JackFigure look={g.look(k, {}, body)} turn={t.turn} className="relative h-full" label={i ? `Jack on ${name} with these habits` : 'Jack today'} />
            </div>
            <p className="pt-1 text-center text-zinc-50 leading-tight"><b className="block text-[15px]">{name}</b><span className="text-[12px] text-zinc-400">{i ? '~' : ''}{body.w.toFixed(1)} kg, ~{Math.round(body.bf)}% fat</span></p>
          </div>
        ))}
      </section>
      <section className="panel mt-2 px-3.5 pt-1.5 pb-3 text-zinc-50">
        <input type="range" min="7" max={AHEAD} value={day} onChange={(e) => setDay(Number(e.target.value))} aria-label="See Jack on this date" aria-valuetext={dayName(day)} className="block w-full h-8 m-0 accent-[#FF4A1C]" />
        <div className="flex gap-2.5"><Stat name={dayName(upTo)}>~{path[upTo].w.toFixed(1)} kg</Stat><Stat name={`${fat}% body fat`}>{lean == null ? `after ${dayName(AHEAD)}` : lean === 0 ? 'now' : `~${dayName(lean)}`}</Stat><Stat name="Muscle by then">{signed(b.lean - g.now.lean)} kg</Stat></div>
        <p aria-live="polite" className="mt-2 text-zinc-400">{say}</p>
      </section>
      <div className="mt-2 flex justify-between gap-2"><TurnBar t={t} /><SizeBar k={k} onPick={setK} /></div>
      <button onClick={() => setMiss(!miss)} aria-pressed={miss} className="quiet mt-2 w-full h-11 rounded-[16px]">{miss ? 'Undo the missed week' : 'What if I miss a week?'}</button>
      <HabitRows g={g} plan={plan} path={path} day={day} cut={cut} onChange={(p) => { setPlan(p); setGoal('own') }} />
      <p className="mt-2 px-1 text-[12px] text-zinc-400">Trying things here changes nothing in the app. Your food and training targets move only when you say so.</p>
    </>
  )
}
