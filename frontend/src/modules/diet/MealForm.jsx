import { useState, useRef, useEffect, useMemo } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import { useMealScan } from '../../hooks/useMealScan'
import { useFoodDb } from '../../hooks/useFoodDb'
import { CATEGORIES, categoryNow } from '../../data/nutritionTargets'
import { addItem, fromOwn, mealName, searchFoods, total, r1 } from '../../lib/food'
import { quiet } from '../../lib/plan'
import Icon from '../../components/Icon'
import FoodSearch from './FoodSearch'
import MealItem from './MealItem'
import AddFood from './AddFood'

// What the photo showed, as one food whose amount can still be changed
const scanned = (r) => {
  const size = Number(r.grams) > 0 ? Math.round(Number(r.grams)) : null, m = r.ml ? 'ml' : 'g'
  return { id: 'scan', kind: 'scan', sure: !!r.from_label, name: r.meal_name || 'Meal', unit: r.portion || (size ? `${size} ${m}` : '1 portion'), size, m, kcal: Number(r.calories) || 0, p: Number(r.protein_g) || 0, c: Number(r.carbs_g) || 0, f: Number(r.fat_g) || 0 }
}

// A meal is one or more foods, each with its own amount: search, snap or add them
export default function MealForm({ onSave, onClose, startWithCamera, meals = [] }) {
  const { draft, save, clear } = useDraftPersistence('draft_meal_items', { items: [], category: categoryNow() })
  const [items, setItems] = useState(draft.items || [])
  const [category, setCategory] = useState(draft.category)
  const [adding, setAdding] = useState(null) // the name typed so far, while adding a food
  const [pack, setPack] = useState(null)     // { name, guess } when the photo was a pack the search knows
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { index, missing, keep } = useFoodDb(meals)
  const { scan, scanning, error: scanError } = useMealScan()
  const fileRef = useRef(null), chipsRef = useRef(null), known = useRef(null)
  known.current = index
  const sum = useMemo(() => total(items), [items])
  const ready = items.length > 0 && items.every((it) => Number(it.amount) > 0)

  useEffect(() => { save({ items, category }) }, [items, category]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (startWithCamera) fileRef.current?.click() }, [startWithCamera])
  useEffect(() => { chipsRef.current?.querySelector('[aria-checked=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [])

  const add = (food) => { setPack(null); setAdding(null); setItems((all) => [...all, { ...addItem(food), key: `${Date.now()}${Math.random()}` }]) }

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhoto(URL.createObjectURL(file)); setPack(null)
    const r = await scan(file)
    if (!r) return
    // A pack whose label we have beats a guess from its front
    const found = r.product && !r.from_label && known.current ? searchFoods(known.current, r.product) : null
    if (found?.list.some((f) => f.kind === 'label')) setPack({ name: r.product, guess: scanned(r) })
    else add(scanned(r))
  }

  async function submit(e) {
    e.preventDefault()
    if (!ready || saving) return
    setSaving(true); setError('')
    const ok = await onSave({ meal_name: mealName(items), category, protein_g: r1(sum.p), calories: sum.kcal == null ? null : Math.round(sum.kcal), carbs_g: r1(sum.c), fat_g: r1(sum.f) })
    setSaving(false)
    if (ok) clear(); else setError("That meal didn't save. Check your connection and tap Save again.")
  }

  return (
    <form onSubmit={submit} onKeyDown={(e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur() } }} className="pt-1 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-black text-zinc-50">Log a meal</h2>
        <button type="button" onClick={onClose} className="h-10 px-3 -mr-3 rounded-full text-sm font-semibold text-zinc-400">Close</button>
      </div>

      {items.length > 0 && <ul aria-label="In this meal" className="space-y-2">{items.map((it, i) => (
        <MealItem key={it.key} it={it} onChange={(x) => setItems((all) => all.map((y, j) => (j === i ? x : y)))} onRemove={() => setItems((all) => all.filter((_, j) => j !== i))} />))}</ul>}

      {pack && <p className="text-[13px] text-zinc-50">That's a pack of {pack.name}. Pick yours, so the numbers come from its label. <button type="button" onClick={() => add(pack.guess)} className="underline underline-offset-4 text-zinc-400">Use an estimate</button></p>}
      {adding != null
        ? <AddFood name={adding} onBack={() => setAdding(null)} onDone={(row, lost) => { if (!lost) keep(row); setError(lost ? "It's in this meal, but it couldn't be kept for next time." : ''); add(fromOwn([row])[0]) }} />
        : <FoodSearch key={pack?.name || 'search'} start={pack?.name} index={index} missing={missing} onPick={add} onAdd={setAdding} />}

      <button type="button" onClick={() => fileRef.current?.click()} disabled={scanning}
        className={`relative w-full rounded-[18px] overflow-hidden border-2 border-dashed border-acc/50 bg-acc/5 flex items-center justify-center gap-2.5 ${items.length || !(startWithCamera || scanning) ? 'h-14' : 'h-32'}`}>
        {photo && scanning && <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />}
        <Icon name="camera" className="relative w-6 h-6 text-acc" />
        <span className="relative text-[14px] font-bold text-zinc-50">{scanning ? 'Reading your photo…' : items.length ? 'Add from a photo' : 'Snap your plate or a label'}</span>
      </button>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      {(error || scanError) && <p role="alert" className="text-sm text-danger">{error || scanError}</p>}

      <div ref={chipsRef} className="-mx-4 px-4 flex gap-2 overflow-x-auto [scrollbar-width:none]" role="radiogroup" aria-label="Meal">
        {CATEGORIES.map((c) => <button key={c} type="button" role="radio" aria-checked={category === c} onClick={() => setCategory(c)} className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold ${category === c ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}>{c}</button>)}
      </div>

      {items.length > 1 && !quiet() && <p aria-label="Whole meal" className="flex justify-between text-[13px] tabular-nums text-zinc-50"><b>{r1(sum.p)} g protein</b><span>{sum.kcal != null && `${Math.round(sum.kcal)} kcal · `}{r1(sum.c)} carbs · {r1(sum.f)} fat</span></p>}
      <button type="submit" disabled={!ready || saving || scanning} className="chunk chunk-acc w-full h-12 rounded-[18px] text-lg">{saving ? 'Saving…' : 'Save meal'}</button>
      <p className="text-[11px] text-zinc-500">Recipes: our own, with <a className="underline" href="https://fdc.nal.usda.gov" target="_blank" rel="noreferrer">USDA</a> values, and the Indian Nutrient Databank. Portions vary. Pack labels: <a className="underline" href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer">Open Food Facts</a> (<a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a>), copied by shoppers, so check yours.</p>
    </form>
  )
}
