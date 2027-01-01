import Icon from '../../components/Icon'
import Jack from '../../components/Jack'

const buzz = (n = 6) => navigator.vibrate?.(n)

export const Title = ({ children, sub }) => <><h1 className="text-[20px] leading-[1.15] font-black text-zinc-50">{children}</h1>{sub && <p className="mt-1.5 text-[14px] leading-snug text-zinc-300">{sub}</p>}</>
export const Label = ({ children }) => <h2 className="mt-5 mb-2 text-[14px] font-black text-zinc-50">{children}</h2>
export const Note = ({ title, children }) => <p className="mt-3 rounded-[16px] bg-acc/15 px-3.5 py-3 text-[14px] leading-snug text-zinc-50">{title && <b>{title} </b>}{children}</p>

// One or many answers. `None` clears the others.
export function Chips({ label, items, value, many, onChange }) {
  const on = (x) => (many ? value?.includes(x) : value === x)
  function pick(x) {
    buzz()
    if (!many) return onChange(x)
    const now = value || []
    onChange(now.includes(x) ? now.filter((y) => y !== x) : x === 'None' ? ['None'] : [...now.filter((y) => y !== 'None'), x])
  }
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{items.map((x) => <button key={x} type="button" aria-pressed={!!on(x)} onClick={() => pick(x)} className={`tap h-11 px-4 rounded-full text-[14px] font-extrabold ${on(x) ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>{x}</button>)}</div>
}

// A number to type or nudge. Starts empty: nobody's age or weight is guessed for them.
export function Num({ label, unit, value, from, by = 1, min, max, onChange }) {
  const n = Number(value), step = (d) => { buzz(); onChange(Math.min(max, Math.max(min, value === '' || value == null ? from : Math.round((n + d) * 10) / 10))) }
  const btn = 'tap w-11 h-11 shrink-0 rounded-[14px] bg-card text-[20px] font-black'
  return (
    <div className="h-[60px] flex items-center gap-2 border-t border-line first:border-0 text-zinc-50">
      <span className="flex-1 text-[14px] font-bold">{label}</span>
      <button type="button" aria-label={`${label}: less`} onClick={() => step(-by)} className={btn}>−</button>
      <label className="w-[84px] text-center"><input aria-label={`${label}${unit ? ` in ${unit}` : ''}`} inputMode={by < 1 ? 'decimal' : 'numeric'} value={value ?? ''} placeholder="–" onChange={(e) => onChange(e.target.value.replace(by < 1 ? /[^0-9.]/g : /\D/g, '').slice(0, 5))}
        className="num w-full bg-transparent text-center text-[19px] leading-none placeholder:text-zinc-400 focus:outline-none" /><span className="block text-[12px] text-zinc-400">{unit}</span></label>
      <button type="button" aria-label={`${label}: more`} onClick={() => step(by)} className={btn}>+</button>
    </div>
  )
}

export const Check = ({ on, children, onTap }) => <button type="button" aria-pressed={on} onClick={() => { buzz(8); onTap() }} className="tap w-full min-h-[52px] py-2 flex items-center gap-3 border-t border-line first:border-0 text-left text-[14px] text-zinc-50"><span className="tick !w-6 !h-6"><Icon name="check" className="w-3.5 h-3.5" weight={3.5} /></span>{children}</button>

export const Says = ({ children }) => (
  <div className="flex items-end gap-2">
    <span className="w-14 h-14 shrink-0 rounded-full bg-acc overflow-hidden"><Jack face /></span>
    <p className="flex-1 rounded-[16px] rounded-bl-[4px] bg-tint px-3.5 py-2.5 text-[14px] leading-snug text-zinc-50">{children}</p>
  </div>
)
