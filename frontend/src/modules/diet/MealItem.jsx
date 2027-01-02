import { useState } from 'react'
import { quiet } from '../../lib/plan'
import { macros, times, step, switchBy, r1 } from '../../lib/food'
import Icon from '../../components/Icon'

const clean = (v) => v.replace(',', '.').replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 6)
const round = 'tap w-10 h-10 shrink-0 rounded-full bg-zinc-800 text-zinc-50 grid place-items-center text-[20px] leading-none'

// The numbers of this amount, to correct a guess. Typing one changes the food's own value behind it.
function Numbers({ it, onChange }) {
  const [v, setV] = useState(() => { const m = macros(it); return { p: String(r1(m.p)), kcal: m.kcal == null ? '' : String(Math.round(m.kcal)), c: String(r1(m.c)), f: String(r1(m.f)) } })
  function type(k, text) {
    const t = clean(text), x = times(it)
    setV({ ...v, [k]: t })
    if (x > 0) onChange({ ...it, [k]: k === 'kcal' && t === '' ? null : (Number(t) || 0) / x })
  }
  return (
    <div className="mt-2 grid grid-cols-4 gap-1.5">
      {[['p', 'Protein g'], ['kcal', 'kcal'], ['c', 'Carbs g'], ['f', 'Fat g']].map(([k, n]) => (
        <label key={k} className="rounded-xl bg-card px-2 py-1.5"><span className="block text-[11px] text-zinc-400">{n}</span>
          <input inputMode="decimal" value={v[k]} onChange={(e) => type(k, e.target.value)} className="w-full bg-transparent text-base font-bold text-zinc-50 focus:outline-none" /></label>
      ))}
    </div>
  )
}

// One food in the meal: how much of it, and what that adds
export default function MealItem({ it, onChange, onRemove }) {
  const [open, setOpen] = useState(false) // false | 'made' | 'numbers'
  const m = macros(it), x = times(it)
  const serving = it.unit.length > 14 || it.size ? 'serving' : it.unit
  return (
    <li className="rounded-2xl bg-tint px-3.5 py-3">
      <div className="flex items-start gap-2">
        <p className="flex-1 min-w-0 text-[14px] leading-tight font-semibold text-zinc-50 break-words">{it.name}
          <span className="block mt-0.5 text-[11.5px] font-normal text-zinc-400">{[it.brand, it.by === 'serving' || it.kind !== 'label' ? it.unit : `serving is ${it.unit}`, it.kind === 'scan' && (it.sure ? 'read from the label' : 'estimate from your photo')].filter(Boolean).join(' · ')}</span></p>
        <button type="button" onClick={onRemove} aria-label={`Remove ${it.name}`} className="tap -mt-1.5 -mr-1.5 w-10 h-10 shrink-0 grid place-items-center text-zinc-400"><Icon name="close" className="w-4 h-4" /></button>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <button type="button" aria-label="Less" onClick={() => onChange(step(it, -1))} className={round}>−</button>
        <input inputMode="decimal" aria-label={`Amount of ${it.name}`} value={it.amount} onFocus={(e) => e.target.select()} onChange={(e) => onChange({ ...it, amount: clean(e.target.value) })}
          className="w-14 h-10 rounded-xl bg-card text-center text-base font-bold tabular-nums text-zinc-50 focus:outline-none focus:ring-2 focus:ring-acc" />
        <button type="button" aria-label="More" onClick={() => onChange(step(it, 1))} className={round}>+</button>
        {it.size ? (
          <span className="flex rounded-full bg-card p-0.5" role="radiogroup" aria-label="Measure in">
            {[['m', it.m], ['serving', 'serving']].map(([by, n]) => <button key={by} type="button" role="radio" aria-checked={it.by === by} onClick={() => onChange(switchBy(it, by))} className={`h-9 px-2.5 rounded-full text-[12px] font-bold ${it.by === by ? 'bg-zinc-50 text-zinc-950' : 'text-zinc-300'}`}>{n}</button>)}
          </span>
        ) : <span className="text-[12px] text-zinc-400 truncate">{serving}</span>}
      </div>
      {!quiet() && (
        <p className="mt-2 text-[12.5px] tabular-nums text-zinc-300"><b className="text-zinc-50">{r1(m.p)} g</b> protein{m.kcal != null && <> · {Math.round(m.kcal)} kcal</>} · {r1(m.c)} carbs · {r1(m.f)} fat</p>
      )}
      <div className="flex gap-4">
        {it.parts?.length > 1 && <button type="button" aria-expanded={open === 'made'} onClick={() => setOpen(open === 'made' ? false : 'made')} className="h-9 text-[12px] font-semibold text-zinc-400 underline underline-offset-4">Ingredients</button>}
        {!quiet() && <button type="button" aria-expanded={open === 'numbers'} onClick={() => setOpen(open === 'numbers' ? false : 'numbers')} className="h-9 text-[12px] font-semibold text-zinc-400 underline underline-offset-4">Change numbers</button>}
      </div>
      {open === 'made' && <p className="text-[12.5px] text-zinc-300">{it.parts.map(([n, g]) => `${r1(g * x)} g ${n}`).join(', ')}. Salt, spices and water aren't counted.</p>}
      {open === 'numbers' && <Numbers key={`${it.amount}${it.by}`} it={it} onChange={onChange} />}
    </li>
  )
}
