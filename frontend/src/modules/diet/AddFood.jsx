import { useState } from 'react'
import { api } from '../../lib/api'
import { quiet } from '../../lib/plan'

const clean = (v) => v.replace(',', '.').replace(/[^0-9.]/g, '').slice(0, 6)
const BASIS = [['100g', 'Per 100 g', 100, 'g'], ['100ml', 'Per 100 ml', 100, 'ml'], ['portion', 'Per portion', null, 'g']]
const FIELDS = [['protein_g', 'Protein g'], ['calories', 'Calories'], ['carbs_g', 'Carbs g'], ['fat_g', 'Fat g']]

// A food the search doesn't have, copied from its label. It's kept, so next time the search finds it.
export default function AddFood({ name: first, onDone, onBack }) {
  const [name, setName] = useState(first)
  const [basis, setBasis] = useState(quiet() ? 'portion' : '100g')
  const [v, setV] = useState({ protein_g: '', calories: '', carbs_g: '', fat_g: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [, , size, measure] = BASIS.find((b) => b[0] === basis)
  const n = (k) => Number(v[k]) || 0
  const filled = quiet() || (v.protein_g !== '' && v.calories !== '')
  const sum = 4 * n('protein_g') + 4 * n('carbs_g') + 9 * n('fat_g')
  // Both only hints: fibre, alcohol and sweeteners can make a true label look off
  const odd = !quiet() && v.calories !== '' && v.carbs_g !== '' && v.fat_g !== '' && Math.abs(sum - n('calories')) > Math.max(40, n('calories') * 0.25)

  async function add() {
    setBusy(true); setError('')
    const body = { name: name.trim(), size, measure, protein_g: n('protein_g'), calories: v.calories === '' ? null : n('calories'), carbs_g: n('carbs_g'), fat_g: n('fat_g') }
    try { onDone(await api('diet/foods', { method: 'POST', body })) }
    catch (e) {
      if (e.status === 400) { setBusy(false); return setError("Those numbers don't fit. Check them against the label.") }
      onDone({ ...body, id: `new${Date.now()}` }, true) // it still counts in this meal
    }
  }

  return (
    <section aria-label="Add a food" className="rounded-2xl bg-tint p-3.5 space-y-2.5">
      <div className="flex items-center justify-between"><p className="text-[14px] font-bold text-zinc-50">Add a food</p><button type="button" onClick={onBack} className="h-9 px-1 text-[13px] text-zinc-400">Back to search</button></div>
      <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Food name" placeholder="Brand and name" maxLength={80} className="w-full rounded-xl bg-card px-3.5 py-3 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none" />
      {!quiet() && <>
        <div className="flex gap-1.5" role="radiogroup" aria-label="The numbers are">{BASIS.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={basis === k} onClick={() => setBasis(k)} className={`flex-1 h-9 rounded-full text-[12px] font-bold ${basis === k ? 'bg-zinc-50 text-zinc-950' : 'bg-card text-zinc-300'}`}>{t}</button>)}</div>
        <div className="grid grid-cols-4 gap-1.5">{FIELDS.map(([k, t]) => (
          <label key={k} className="rounded-xl bg-card px-2 py-1.5"><span className="block text-[11px] text-zinc-400">{t}</span>
            <input inputMode="decimal" value={v[k]} placeholder="0" onChange={(e) => setV({ ...v, [k]: clean(e.target.value) })} className="w-full bg-transparent text-base font-bold text-zinc-50 placeholder:text-zinc-600 focus:outline-none" /></label>
        ))}</div>
        {odd && <p className="text-[12px] text-zinc-300">These add up to about {Math.round(sum)} kcal. Check them against the label.</p>}
      </>}
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      <button type="button" disabled={!name.trim() || !filled || busy} onClick={add} className="w-full h-11 rounded-[14px] bg-zinc-50 text-zinc-950 text-[14px] font-bold disabled:opacity-40">{busy ? 'Adding…' : 'Add to this meal'}</button>
    </section>
  )
}
