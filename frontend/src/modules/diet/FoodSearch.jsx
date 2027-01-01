import { useState, useMemo } from 'react'
import { quiet } from '../../lib/plan'
import { useFoodDb, searchFoods } from '../../hooks/useFoodDb'

const PORTIONS = [0.5, 1, 1.5, 2]
const r1 = (n) => Math.round(n * 10) / 10

// Search your meals + ~820 foods; pick one and a portion to fill the form
export default function FoodSearch({ mine = [], onFill }) {
  const db = useFoodDb()
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState(null)
  const [x, setX] = useState(1)

  const results = useMemo(() => {
    if (!q.trim()) return []
    const own = mine.filter((m) => m.meal_name.toLowerCase().includes(q.toLowerCase())).slice(0, 4)
      .map((m) => ({ name: m.meal_name, unit: 'as you logged it', kcal: m.calories ?? 0, p: Number(m.protein_g) || 0, c: Number(m.carbs_g) || 0, f: Number(m.fat_g) || 0, src: 'mine' }))
    return [...own, ...(db ? searchFoods(db, q) : [])]
  }, [q, db, mine])

  function choose(food, mult = x) {
    setPicked(food); setX(mult)
    onFill({ name: food.src === 'mine' ? food.name : `${food.name} (${mult === 1 ? '' : `${mult} × `}${food.unit})`,
      protein: String(r1(food.p * mult)), calories: String(Math.round(food.kcal * mult)), carbs: String(r1(food.c * mult)), fat: String(r1(food.f * mult)) })
  }

  if (picked) {
    return (
      <div className="rounded-2xl bg-acc/10 ring-2 ring-acc p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-zinc-100">{picked.name} <span className="text-zinc-400 font-normal">· {picked.unit}</span></p>
          <button type="button" onClick={() => { setPicked(null); setQ('') }} className="text-[11.5px] font-bold text-zinc-400 shrink-0">Change</button>
        </div>
        {picked.src !== 'mine' && (
          <div className="flex gap-2" role="radiogroup" aria-label="Portion">
            {PORTIONS.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={x === m} onClick={() => choose(picked, m)}
                className={`h-9 flex-1 rounded-full text-sm font-bold ${x === m ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}>{m}×</button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food, e.g. poha, paneer, 2 roti"
        className="w-full rounded-2xl bg-tint focus:border-acc px-4 py-3.5 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none" />
      {results.length > 0 && (
        <ul className="max-h-64 overflow-y-auto rounded-2xl bg-tint divide-y divide-line">
          {results.map((f, i) => (
            <li key={f.src + f.name + i}>
              <button type="button" onClick={() => choose(f, 1)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
                <span className="min-w-0"><span className="block text-sm font-semibold text-zinc-100 truncate">{f.name}</span>
                  <span className="block text-[11.5px] text-zinc-500">{f.src === 'mine' ? 'Your meal' : `per ${f.unit}`}</span></span>
                {!quiet() && <span className="text-[11.5px] tabular-nums text-zinc-400 shrink-0"><span className="text-acc font-bold">{r1(f.p)}g</span> · {f.kcal} kcal</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim() && db && results.length === 0 && <p className="text-[11.5px] text-zinc-500 px-1">Not in the list. Snap a photo or type its name below.</p>}
    </div>
  )
}
