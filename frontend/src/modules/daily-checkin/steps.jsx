// The questions, one per screen. Each gets { v: all answers, set(field, value), next }.
import { Face, Battery, MOODS, ENERGIES } from './scales'
import { getPlan } from '../../lib/plan'
import Icon from '../../components/Icon'

const buzz = (n = 6) => navigator.vibrate?.(n)

function Choices({ field, list, draw: Draw, v, set, next }) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const on = v[field] === n
        return <button key={n} aria-pressed={on} onClick={() => { buzz(); set(field, n); setTimeout(next, 180) }} className={`tap h-[92px] rounded-[16px] flex flex-col items-center justify-center gap-2 font-bold transition-colors ${on ? 'bg-acc text-ink' : 'bg-tint text-zinc-50'}`}><Draw n={n} className="w-9 h-9" />{list[n - 1].word}</button>
      })}
    </div>
  )
}
export const Mood   = (p) => <Choices {...p} field="mood" list={MOODS} draw={Face} />
export const Energy = (p) => <Choices {...p} field="energy" list={ENERGIES} draw={Battery} />

// Drag the ruler or tap − and +. Each small mark is 100 g.
export function Weight({ v, set, start }) {
  const shown = v.weight === '' ? start.toFixed(1) : v.weight, n = Number(shown) || start
  const to = (x) => { buzz(4); set('weight', x.toFixed(1)) }
  const btn = 'tap w-14 h-14 shrink-0 rounded-[16px] bg-card text-[24px]'
  return (
    <div className="panel p-3.5 text-zinc-50">
      <div className="flex items-center">
        <button onClick={() => to(n - 0.1)} aria-label="Decrease by 0.1 kg" className={btn}>−</button>
        <label className="flex-1 min-w-0 text-center"><input aria-label="Weight in kg" inputMode="decimal" value={shown} onChange={(e) => set('weight', e.target.value.replace(/[^0-9.]/g, '') || ' ')} className="num w-full bg-transparent text-center text-[46px] leading-none focus:outline-none" /><span className="text-zinc-400">kg</span></label>
        <button onClick={() => to(n + 0.1)} aria-label="Increase by 0.1 kg" className={btn}>+</button>
      </div>
      <div className="relative mt-3 h-11 overflow-hidden rounded-xl bg-card">
        <svg className="absolute inset-0 w-full h-full" viewBox="-50 0 100 44" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {Array.from({ length: 61 }, (_, i) => { const kg = Math.round(n * 10) + i - 30; return <line key={kg} x1={(kg - n * 10) * 6} x2={(kg - n * 10) * 6} y1={kg % 10 ? 26 : 12} y2="44" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="1" opacity={kg % 10 ? 0.35 : 0.9} /> })}
          <line x1="0" x2="0" y1="4" y2="44" stroke="#FF4A1C" vectorEffect="non-scaling-stroke" strokeWidth="2.5" />
        </svg>
        <input type="range" aria-label="Weight ruler" min={start - 4} max={start + 4} step="0.1" value={n} onChange={(e) => to(Number(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-grab" />
      </div>
    </div>
  )
}

const HINTS = [getPlan().area ? 'The one that matters most' : 'The one that moves the business', 'Second', 'Third (optional)']
export function Moves({ v, set }) {
  return (
    <div className="panel px-3.5">
      {v.todos.map((t, i) => (
        <label key={i} className="flex items-center gap-3 h-[54px] border-t border-line first:border-0 text-zinc-50">
          <span className={`w-6 h-6 shrink-0 rounded-full grid place-items-center text-[12px] font-bold ${t.trim() ? 'bg-acc text-ink' : 'bg-card'}`}>{i + 1}</span>
          <input aria-label={HINTS[i]} value={t} placeholder={HINTS[i]} onChange={(e) => set('todos', v.todos.map((x, j) => (j === i ? e.target.value : x)))} className="flex-1 min-w-0 h-11 bg-transparent text-[16px] placeholder:text-zinc-400 focus:outline-none" />
        </label>
      ))}
    </div>
  )
}

export function Ticks({ v, set, todos }) {
  return (
    <div className="panel px-3.5">
      {todos.map((t) => {
        const on = v.checked.includes(t)
        return (
          <button key={t} aria-pressed={on} onClick={() => { buzz(8); set('checked', on ? v.checked.filter((x) => x !== t) : [...v.checked, t]) }} className="tap w-full min-h-[52px] py-2 flex items-center gap-3 border-t border-line first:border-0 text-left text-[15px] text-zinc-50">
            <span className="tick !w-6 !h-6"><Icon name="check" className="w-3.5 h-3.5" weight={3.5} /></span>{t}
          </button>
        )
      })}
    </div>
  )
}

export function Wins({ v, set }) {
  const shown = v.wins.filter((w, i) => i === 0 || w !== null)
  return (
    <div className="flex flex-col gap-2">
      {shown.map((w, i) => <input key={i} aria-label={`Win ${i + 1}`} value={w || ''} placeholder={i ? 'Another one' : 'However small'} autoFocus={i > 0} onChange={(e) => set('wins', v.wins.map((x, j) => (j === i ? e.target.value : x)))} className="field h-[54px]" />)}
      {shown.length < 3 && v.wins[0]?.trim() && <button onClick={() => set('wins', v.wins.map((x, j) => (j === shown.length ? '' : x)))} className="tap self-start h-11 font-bold text-acc">Add another win</button>}
    </div>
  )
}

export function Rate({ v, set }) {
  return (
    <div className="panel p-3.5 text-zinc-50">
      <p aria-live="polite" className="num mb-2 text-center text-[46px] leading-none">{v.rating ?? '–'}<span className="text-[15px] text-zinc-400"> /10</span></p>
      <div className="flex items-end gap-1 h-[120px]">
        {Array.from({ length: 10 }, (_, i) => (
          <button key={i} aria-label={`${i + 1} out of 10`} aria-pressed={v.rating === i + 1} onClick={() => { buzz(5); set('rating', i + 1) }} className="tap flex-1 h-full flex flex-col justify-end">
            <span className={`block w-full rounded-md transition-colors ${i < (v.rating || 0) ? 'bg-acc' : 'bg-zinc-800'}`} style={{ height: `${22 + i * 8.6}%` }} /><span className="text-[11px] leading-5">{i + 1}</span></button>
        ))}
      </div>
    </div>
  )
}

export const Better = ({ v, set }) => (
  <textarea aria-label="One thing to do better tomorrow" rows={3} maxLength={300} value={v.improvement} placeholder="Optional" onChange={(e) => set('improvement', e.target.value)} className="field resize-none" />
)
