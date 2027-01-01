import { at } from './model'

const W = 340, H = 92
export const short = (key) => at(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

// His weight: the line so far, where the plan leads and how wide the guess is. Drag anywhere on it to pick a day.
export default function PathGraph({ past, future, day, start, dates, cut, onDay }) {
  const today = past.length - 1, all = [...past, ...future.slice(1)], last = all.length - 1
  const lo = Math.min(...all.map((b) => b.w)) - 0.6, hi = Math.max(...all.map((b) => b.w)) + 0.9
  const x = (i) => (i / last) * W, y = (w) => 66 - ((w - lo) / (hi - lo)) * 58
  const line = (a, b, f = (q) => q.w) => `M${all.slice(a, b + 1).map((q, i) => `${x(a + i).toFixed(1)} ${y(f(q, a + i)).toFixed(1)}`).join('L')}`
  const fan = (s) => (q, i) => q.w + s * 0.13 * Math.sqrt(Math.max(0, i - today)), turn = cut == null ? last : Math.max(today, Math.min(last, cut))
  const back = all.slice(today).map((q, i) => `${x(today + i).toFixed(1)} ${y(fan(-1)(q, today + i)).toFixed(1)}`).reverse().join('L')
  const marks = [[x(today), 'Today', today < last * 0.14 ? 'start' : 'middle'], ...(cut > today && cut < last * 0.85 ? [[x(cut), 'Cut starts', 'middle']] : []), [W, dates.end, 'end']]
  return (
    <div className="relative focus-within:outline focus-within:outline-2 outline-acc rounded-lg" style={{ touchAction: 'pan-y' }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible" aria-hidden="true">
        <path d={`${line(today, last, fan(1))}L${back}Z`} className="fill-zinc-50" opacity=".1" />
        <path d={line(today, turn)} fill="none" className="stroke-zinc-50" strokeWidth="2" strokeDasharray="3 4" />
        {turn < last && <path d={line(turn, last)} fill="none" stroke="#FF4A1C" strokeWidth="2" strokeDasharray="3 4" />}
        <path d={line(0, today)} fill="none" className="stroke-zinc-50" strokeWidth="3" strokeLinecap="round" />
        <path d={`M${x(day)} 2V74`} stroke="#FF4A1C" strokeWidth="1.5" /><circle cx={x(day)} cy={y(all[day].w)} r="7" fill="#FF4A1C" className="stroke-tint" strokeWidth="2.5" />
        <g className="fill-zinc-400" fontSize="11.5">{today > last * 0.14 && <text x="0" y="90">{start}</text>}{marks.map(([a, name, anchor]) => <text key={name} x={a} y="90" textAnchor={anchor}>{name}</text>)}</g>
      </svg>
      <input type="range" min="0" max={last} value={day} onChange={(e) => onDay(Number(e.target.value))} aria-label="Date" aria-valuetext={dates.now} className="absolute inset-0 w-full h-full m-0 opacity-0 cursor-ew-resize" />
    </div>
  )
}
