// The questions, one per screen. Each gets { v: all answers, set(field, value), next }.
import { Face, Battery, MOODS, ENERGIES, RATING } from './scales'
import Icon from '../../components/Icon'

const buzz = (n = 6) => navigator.vibrate?.(n)

function Choices({ field, list, draw: Draw, lit, v, set, next }) {
  return (
    <div className="flex flex-col gap-2.5">
      {[5, 4, 3, 2, 1].map((n) => (
        <button key={n} aria-pressed={v[field] === n} onClick={() => { buzz(); set(field, n); next() }} style={{ background: v[field] === n ? lit : '#fff' }}
          className="tap h-[84px] rounded-[28px] text-ink flex items-center gap-[18px] px-4 text-[22px] font-black"><Draw n={n} />{list[n - 1].word}</button>
      ))}
    </div>
  )
}
export const Mood   = (p) => <Choices {...p} field="mood" list={MOODS} draw={Face} lit="#FFE9A8" />
export const Energy = (p) => <Choices {...p} field="energy" list={ENERGIES} draw={Battery} lit="#D3FBEB" />

export function Weight({ v, set, start }) {
  const shown = v.weight === '' ? start.toFixed(1) : v.weight
  const step = (d) => { buzz(4); set('weight', ((Number(shown) || start) + d).toFixed(1)) }
  const btn = 'chunk chunk-white h-24 rounded-[30px] text-5xl'
  return (
    <div className="text-center">
      <input aria-label="Weight in kg" inputMode="decimal" value={shown} onChange={(e) => set('weight', e.target.value.replace(/[^0-9.]/g, '') || ' ')}
        className="w-full bg-transparent text-center text-[100px] leading-none font-black tracking-tighter text-white focus:outline-none" />
      <p className="mt-1 mb-7 text-xl font-extrabold">kg</p>
      <div className="grid grid-cols-2 gap-3.5" style={{ '--edge': '#1A37A8' }}>
        <button onClick={() => step(-0.1)} aria-label="Decrease by 0.1 kg" className={btn}>−</button>
        <button onClick={() => step(0.1)} aria-label="Increase by 0.1 kg" className={btn}>+</button>
      </div>
    </div>
  )
}

const HINTS = ['The one that moves the business', 'Second', 'Third (optional)']
export function Moves({ v, set }) {
  return (
    <div className="flex flex-col gap-3">
      {v.todos.map((t, i) => (
        <label key={i} className="flex items-center gap-3.5 h-[76px] rounded-[26px] bg-white text-ink px-[18px]">
          <span className="w-9 h-9 shrink-0 rounded-full bg-pink text-white grid place-items-center text-lg font-black">{i + 1}</span>
          <input aria-label={HINTS[i]} value={t} placeholder={HINTS[i]} onChange={(e) => set('todos', v.todos.map((x, j) => (j === i ? e.target.value : x)))}
            className="flex-1 min-w-0 h-[60px] bg-transparent text-[17px] font-bold text-ink placeholder:text-[#685F71] focus:outline-none" />
        </label>
      ))}
    </div>
  )
}

export function Ticks({ v, set, todos }) {
  return (
    <div className="flex flex-col gap-3">
      {todos.map((t) => {
        const on = v.checked.includes(t)
        return (
          <button key={t} aria-pressed={on} onClick={() => { buzz(8); set('checked', on ? v.checked.filter((x) => x !== t) : [...v.checked, t]) }}
            className={`tap min-h-[76px] rounded-[26px] text-ink flex items-center gap-3.5 px-[18px] py-3 text-left text-[17px] font-extrabold ${on ? 'bg-lifestyle' : 'bg-white'}`}>
            <span className={`w-9 h-9 shrink-0 rounded-full grid place-items-center border-[3px] border-ink ${on ? 'bg-ink text-white' : 'text-transparent'}`}><Icon name="check" className="w-5 h-5" weight={4} /></span>{t}
          </button>
        )
      })}
    </div>
  )
}

const big = 'w-full rounded-[28px] bg-white px-[22px] text-xl font-extrabold text-ink placeholder:text-[#685F71] focus:outline-none'
export function Wins({ v, set }) {
  const shown = v.wins.filter((w, i) => i === 0 || w !== null)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[17px] font-bold">However small</p>
      {shown.map((w, i) => (
        <input key={i} aria-label={`Win ${i + 1}`} value={w || ''} placeholder={i ? 'Another one' : 'Type your win'} autoFocus={i > 0}
          onChange={(e) => set('wins', v.wins.map((x, j) => (j === i ? e.target.value : x)))} className={`${big} ${i ? 'h-16' : 'h-[84px]'}`} />
      ))}
      {shown.length < 3 && v.wins[0]?.trim() && <button onClick={() => set('wins', v.wins.map((x, j) => (j === shown.length ? '' : x)))} className="tap self-start h-11 text-[17px] font-black">+ Add another win</button>}
    </div>
  )
}

export function Rate({ v, set }) {
  return (
    <div>
      <p aria-live="polite" className="mb-5 text-center text-[104px] leading-none font-black tracking-tighter">{v.rating ?? '–'}</p>
      <div className="flex items-end gap-1.5 h-[190px]">
        {RATING.map((c, i) => (
          <button key={c} aria-label={`${i + 1} out of 10`} aria-pressed={v.rating === i + 1} onClick={() => { buzz(5); set('rating', i + 1) }}
            className="tap flex-1 rounded-[14px] transition-colors" style={{ height: `${28 + i * 8}%`, background: i < (v.rating || 0) ? c : '#4A2F8C' }} />
        ))}
      </div>
    </div>
  )
}

export const Better = ({ v, set }) => (
  <textarea aria-label="One thing to do better tomorrow" rows={3} maxLength={300} value={v.improvement} placeholder="Optional" onChange={(e) => set('improvement', e.target.value)} className={`${big} resize-none py-5`} />
)
