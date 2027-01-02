import { useState, useMemo } from 'react'
import { quiet } from '../../lib/plan'
import { searchFoods, r1 } from '../../lib/food'

const KIND = { mine: 'Your meal', own: 'Added by you', dish: 'Recipe', basic: 'Basic', indb: 'Dish', label: 'Pack label' }

// Find a food and tap it to put it in the meal. `start` is what a photo of a pack was read as.
export default function FoodSearch({ index, missing, start = '', onPick, onAdd }) {
  const [q, setQ] = useState(start)
  const { list, close } = useMemo(() => (index ? searchFoods(index, q) : { list: [], close: false }), [index, q])
  const typed = q.trim().length > 1

  return (
    <div className="space-y-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search food" placeholder="Search a dish, food or brand" autoComplete="off" enterKeyHint="search"
        className="w-full rounded-2xl bg-tint focus:border-acc px-4 py-3.5 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none" />
      {typed && !index && <p className="text-[12px] text-zinc-400 px-1">Loading foods…</p>}
      {typed && close && list.length > 0 && <p className="text-[12px] text-zinc-400 px-1">No exact match. Closest:</p>}
      {list.length > 0 && (
        <ul aria-label="Foods found" className="max-h-72 overflow-y-auto rounded-2xl bg-tint divide-y divide-line">
          {list.map((f) => (
            <li key={f.id}>
              <button type="button" onClick={() => { onPick(f); setQ('') }} className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left">
                <span className="min-w-0"><span className="block text-[14px] leading-tight font-semibold text-zinc-100">{f.name}</span>
                  <span className="block mt-0.5 text-[11.5px] text-zinc-400">{[f.brand, f.unit, KIND[f.kind]].filter(Boolean).join(' · ')}</span></span>
                {!quiet() && <span className="text-[11.5px] text-right tabular-nums text-zinc-400 shrink-0"><b className="block text-[13px] text-zinc-50">{r1(f.p)} g</b>{f.kcal == null ? '' : `${Math.round(f.kcal)} kcal`}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {missing > 0 && <p className="text-[12px] text-zinc-400 px-1">Part of the food list didn't load. Close this and open it again when you're online.</p>}
      {typed && index && <button type="button" onClick={() => onAdd(q.trim())} className="h-10 px-1 text-[13px] font-semibold text-zinc-50 underline underline-offset-4">{list.length ? 'Not here? Add it yourself' : 'Nothing found. Add it yourself'}</button>}
    </div>
  )
}
