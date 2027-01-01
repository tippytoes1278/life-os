import { addDays, daysBetween, forecast } from './model'
import { AHEAD, habitsOn } from './plan'
import { short } from './PathGraph'

const W = 330

// What his own weeks say about his pace, and how wide the guess still is
export default function Learned({ g }) {
  const { marks, learned: { pace, sd }, plan, cut, today, level } = g, first = marks[0], n = marks.length - 1
  const turn = cut && daysBetween(today, cut) > 14 && daysBetween(today, cut) < AHEAD ? cut : addDays(today, 84), D = daysBetween(first.check_date, turn), since = daysBetween(first.check_date, today)
  const end = (rate) => forecast(g.now, today, habitsOn(plan, cut), D - since, { rate, level })[D - since].w
  const mid = end(pace), lo = Math.min(end(Math.max(0.05, pace - sd)), mid), hi = Math.max(end(pace + sd), mid)
  const real = marks.filter((m) => m.kg), all = [...real.map((m) => m.kg), lo, hi, first.said.w], a = Math.min(...all) - 0.3, b = Math.max(...all) + 0.3
  const x = (d) => (d / D) * (W - 40) + 4, y = (w) => 62 - ((w - a) / (b - a)) * 54
  const say = n < 1 ? 'This is the starting line. From next week he makes a guess, and your scale marks it.' : n < 3 ? 'Too early to say. One or two weeks of weight is mostly water.'
    : `You move at about ${Math.round(pace * 100)}% of the pace the plan expects${pace < 0.9 ? '. A little more food or one more session may close it. Your call.' : pace > 1.1 ? '. Quicker than planned, so watch the waist.' : ', right on it.'}`
  return (
    <section className="panel mt-2 px-3.5 py-3 text-zinc-50">
      <b>What Jack has learned</b><p className="mt-0.5 text-zinc-300">{say}</p>
      <svg viewBox={`0 0 ${W} 82`} className="mt-2 w-full" role="img" aria-label={`Expected weight on ${short(turn)}: ${lo.toFixed(1)} to ${hi.toFixed(1)} kg`}>
        <path d={`M${x(since)} ${y(g.now.w)}L${x(D)} ${y(hi)}V${y(lo)}Z`} fill="#FF4A1C" opacity=".25" />
        {real.length > 0 && <path d={`M${[...real.map((m) => [m.n, m.kg]), [since, g.now.w]].map(([d, w]) => `${x(d)} ${y(w)}`).join('L')}`} fill="none" className="stroke-zinc-50" strokeWidth="2.5" strokeLinejoin="round" />}
        {real.map((m) => <circle key={m.check_date} cx={x(m.n)} cy={y(m.kg)} r="3.5" className="fill-zinc-50" />)}
        <g className="fill-zinc-400" fontSize="11.5"><text x={x(D) + 5} y={y(hi) + 4}>{hi.toFixed(1)}</text><text x={x(D) + 5} y={Math.max(y(lo) + 6, y(hi) + 17)}>{lo.toFixed(1)}</text><text x="0" y="78">{short(first.check_date)}</text><text x={x(D)} y="78" textAnchor="end">{short(turn)}</text></g>
      </svg>
      <p className="text-[12px] text-zinc-400">{short(turn)}: {lo.toFixed(1)} to {hi.toFixed(1)} kg on your plan. The range narrows with every weekly check.</p>
    </section>
  )
}
