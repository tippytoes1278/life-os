import { useState, useRef, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import { useMealScan } from '../../hooks/useMealScan'
import { CATEGORIES, categoryNow } from '../../data/nutritionTargets'
import FoodSearch from './FoodSearch'
import { quiet } from '../../lib/plan'
import Icon from '../../components/Icon'

const field = 'w-full rounded-2xl bg-tint focus:border-acc px-4 py-3.5 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none transition-colors'

function Macro({ label, unit, value, onChange, strong }) {
  return (
    <label className={`rounded-2xl px-3 py-2.5 ${strong ? 'bg-acc/10 ring-2 ring-acc' : 'bg-tint'}`}>
      <span className="block text-[11.5px] text-zinc-400">{label}</span>
      <span className="flex items-baseline gap-1">
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0"
          className="w-full bg-transparent text-2xl font-extrabold tabular-nums text-zinc-50 placeholder:text-zinc-600 focus:outline-none" />
        <span className="text-[11.5px] text-zinc-500">{unit}</span>
      </span>
    </label>
  )
}

// Snap or type a meal. A name typed before scanning is used as a hint for the AI.
export default function MealForm({ onSave, onClose, startWithCamera, mine }) {
  const { draft, save, clear } = useDraftPersistence('draft_meal', { name: '', category: categoryNow(), protein: '', calories: '', carbs: '', fat: '' })
  const [m, setM] = useState(draft)
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { scan, scanning, error: scanError } = useMealScan()
  const fileRef = useRef(null)
  const set = (k) => (v) => setM((x) => ({ ...x, [k]: v }))

  useEffect(() => { save(m) }, [m]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (startWithCamera) fileRef.current?.click() }, [startWithCamera])
  const chipsRef = useRef(null)
  useEffect(() => { chipsRef.current?.querySelector('[aria-checked=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [])

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhoto(URL.createObjectURL(file))
    const r = await scan(file, m.name)
    if (r) setM((x) => ({ ...x, name: r.portion ? `${r.meal_name} (${r.portion})` : r.meal_name || x.name,
      protein: String(r.protein_g ?? ''), calories: String(r.calories ?? ''), carbs: String(r.carbs_g ?? ''), fat: String(r.fat_g ?? '') }))
  }

  async function submit(e) {
    e.preventDefault()
    if (!m.name.trim() || saving) return
    setSaving(true); setError('')
    const ok = await onSave({ meal_name: m.name.trim(), category: m.category, protein_g: Number(m.protein) || 0,
      calories: m.calories !== '' ? Number(m.calories) : null, carbs_g: Number(m.carbs) || 0, fat_g: Number(m.fat) || 0 })
    setSaving(false)
    if (ok) clear(); else setError("That meal didn't save. Check your connection and tap Save again.")
  }

  return (
    <form onSubmit={submit} className="pt-2 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-black text-zinc-50">Log a meal</h2>
        <button type="button" onClick={onClose} className="h-10 px-3 rounded-full text-sm font-semibold text-zinc-400 hover:bg-zinc-800">Close</button>
      </div>

      {!startWithCamera && <FoodSearch mine={mine} onFill={(f) => setM((x) => ({ ...x, ...f }))} />}

      <button type="button" onClick={() => fileRef.current?.click()} disabled={scanning}
        className="relative w-full h-36 rounded-[18px] overflow-hidden border-2 border-dashed border-acc/50 bg-acc/5 grid place-items-center">
        {photo && <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />}
        <span className="relative text-center">
          <Icon name="camera" className="w-9 h-9 mx-auto text-acc" />
          <span className="block mt-1 font-bold text-zinc-50">{scanning ? 'Reading your plate…' : photo ? 'Scan another photo' : 'Snap your plate'}</span>
          {!photo && <span className="block text-[11.5px] text-zinc-400">Type the dish name first for better accuracy</span>}
        </span>
      </button>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />

      {!quiet() && <p className="text-[11.5px] text-zinc-500 -mt-1">Food data: Indian Nutrient Databank and standard values. Portions vary, so adjust if needed.</p>}
      {(error || scanError) && <p role="alert" className="text-sm text-danger">{error || scanError}</p>}

      <input value={m.name} onChange={(e) => set('name')(e.target.value)} placeholder="What did you eat?" className={field} />
      <div ref={chipsRef} className="-mx-6 px-6 flex gap-2 overflow-x-auto [scrollbar-width:none]" role="radiogroup" aria-label="Meal">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={m.category === c} onClick={() => set('category')(c)}
            className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold ${m.category === c ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}>{c}</button>
        ))}
      </div>
      {!quiet() && <div className="grid grid-cols-2 gap-2">
        <Macro label="Protein" unit="g" value={m.protein} onChange={set('protein')} strong />
        <Macro label="Calories" unit="kcal" value={m.calories} onChange={set('calories')} />
        <Macro label="Carbs" unit="g" value={m.carbs} onChange={set('carbs')} />
        <Macro label="Fat" unit="g" value={m.fat} onChange={set('fat')} />
      </div>}
      <button type="submit" disabled={!m.name.trim() || saving || scanning}
        className="chunk chunk-acc w-full h-12 rounded-[18px] text-lg">
        {saving ? 'Saving…' : 'Save meal'}
      </button>
    </form>
  )
}
