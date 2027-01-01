import { useState } from 'react'
import JackFigure from './JackFigure'
import { Placeholder, SizeBar, TurnBar, useTurn } from './Turn'
import PathGraph, { short } from './PathGraph'
import WeekGrowth from './WeekGrowth'
import HowItWorks from './HowItWorks'
import { daysBetween, firstBelow, tapeChange } from './model'

const signed = (n, d = 1) => `${Number(n.toFixed(d)) >= 0 ? '+' : '−'}${Math.abs(n).toFixed(d)}`

function Pin({ side, top, name, value, unit, sub }) {
  return <p className={`absolute w-[84px] leading-tight text-zinc-50 ${side === 'l' ? 'left-3.5' : 'right-3.5 text-right'}`} style={{ top: `${top}%` }}><span className="block text-[12px] text-zinc-400">{name}</span><b className="num text-[19px]">{value}</b> {unit}<span className="block text-[12px] text-acc">{sub}</span></p>
}

// Jack on any day: what the logs built so far, and where the plan leads
export default function GrowView({ g, onNavigate }) {
  const [day, setDay] = useState(g.path.length - 1), [k, setK] = useState(3), [way, setWay] = useState('plan')
  const t = useTurn(), today = g.path.length - 1
  const future = way === 'plan' || !g.recent ? g.ahead() : g.ahead(g.recent, { cut: null })
  const i = Math.min(day, today + future.length - 1), b = i <= today ? g.path[i] : future[i - today], guess = i > today, here = i === today
  const cm = tapeChange(g.from, b), cut = way === 'plan' && g.cut ? daysBetween(g.start.date, g.cut) : null
  const lean = g.goalFat && firstBelow(future, g.goalFat), dayName = short(g.dayAt(i))
  const say = here ? (Object.keys(g.pump).length ? `${g.pumpMinutes < 2 ? 'Pumped just now.' : `Pumped from ${g.pumpMinutes} min ago.`} It fades in an hour or two; the growth stays.` : null)
    : !guess ? 'This is what your logs built.'
      : lean && Math.abs(i - today - lean) < 6 ? `Around ${g.goalFat}% body fat, most likely near ${short(g.dayAt(today + lean))}.`
        : way === 'plan' ? 'If you follow your plan from here.' : 'If the next months look like your last four weeks.'
  return (
    <>
      <div className="h-9 flex items-center justify-between text-zinc-50"><h2 className="text-[15px] font-black">{here ? 'Jack today' : guess ? `Likely by ${dayName}` : dayName}</h2>
        {!here && <button onClick={() => setDay(today)} className="quiet h-8 px-3.5 rounded-full text-[12px]">Today</button>}</div>
      <section {...t.drag} aria-label="Jack's body" className="relative -mx-3.5 h-[calc(100dvh-420px)] min-h-[340px] max-h-[480px] overflow-hidden select-none">
        <div className="absolute inset-x-0 top-1 bottom-[54px] flex justify-center">
          <span className="absolute inset-y-0 text-zinc-50 opacity-50"><JackFigure line look={g.look(k, {}, g.from)} turn={t.turn} /></span>
          <JackFigure look={g.look(k, here ? g.pump : {}, b)} turn={t.turn} className="relative h-full" label={`Jack, ${here ? 'today' : dayName}`} />
        </div>
        <Pin side="l" top={2} name="Weight" value={`${guess ? '~' : ''}${b.w.toFixed(1)}`} unit="kg" sub={signed(b.w - g.from.w)} />
        <Pin side="l" top={27} name="Arm" value={signed(cm.arm)} unit="cm" sub="about" />
        <Pin side="l" top={52} name="Lean mass" value={signed(b.lean - g.from.lean, 2)} unit="kg" sub="about" />
        <Pin side="r" top={2} name="Body fat" value={`~${Math.round(b.bf)}`} unit="%" sub={`${Math.round(b.bf - 2)} to ${Math.round(b.bf + 2)}%`} />
        <Pin side="r" top={27} name="Waist" value={signed(cm.waist)} unit="cm" sub="about" />
        <Pin side="r" top={52} name="Chest" value={signed(cm.chest)} unit="cm" sub="about" />
        <Placeholder t={t} className="absolute right-3.5 bottom-[54px] w-20 text-right" />
        <SizeBar k={k} onPick={setK} className="absolute left-3 bottom-1" /><TurnBar t={t} className="absolute right-3 bottom-1" />
      </section>
      <section className="panel mt-2 px-3.5 pt-2.5 pb-3 text-zinc-50">
        <PathGraph past={g.path} future={future} day={i} start={short(g.start.date)} cut={cut} dates={{ now: dayName, end: short(g.dayAt(today + future.length - 1)) }} onDay={(v) => setDay(Math.abs(v - today) < 3 ? today : v)} />
        <p aria-live="polite" className="mt-2 min-h-[18px]">{say || `Since ${short(g.start.date)}. Drag along the line to see him earlier or later.`}</p>
        {g.recent && <div role="group" aria-label="What to assume" className="mt-2 flex gap-1.5">{[['plan', 'On your plan'], ['recent', 'Like your last 4 weeks']].map(([id, name]) => <button key={id} aria-pressed={way === id} onClick={() => setWay(id)} className={`tap flex-1 h-10 rounded-[14px] text-[12px] font-bold ${way === id ? 'bg-deep text-white' : 'bg-card'}`}>{name}</button>)}</div>}
      </section>
      <WeekGrowth g={g} onNavigate={onNavigate} />
      <HowItWorks g={g} />
    </>
  )
}
export { signed }
