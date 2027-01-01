import { useState, useEffect, useRef } from 'react'
import { api } from '../lib/api'
import { localDateStr } from '../lib/date'
import { useSchedule } from '../lib/schedule'
import { todayTargets, categoryNow } from '../data/nutritionTargets'
import { useUsualMeals } from '../modules/diet/useUsualMeals'
import FuelWeek from '../modules/diet/FuelWeek'
import FuelHero from '../modules/diet/FuelHero'
import MealCards from '../modules/diet/MealCards'
import PortionSheet from '../modules/diet/PortionSheet'
import Water from '../modules/diet/Water'
import EatenToday from '../modules/diet/EatenToday'
import MealForm from '../modules/diet/MealForm'
import Sheet from '../components/Sheet'
import Toast from '../components/Toast'
import Icon from '../components/Icon'

const sum = (meals, k) => meals.reduce((s, m) => s + Number(m[k] || 0), 0)
const body = (m) => ({ meal_name: m.meal_name, category: m.category || categoryNow(), protein_g: Number(m.protein_g) || 0, calories: m.calories ?? null, carbs_g: Number(m.carbs_g) || 0, fat_g: Number(m.fat_g) || 0 })

export default function Diet() {
  const [meals, setMeals]   = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoad]  = useState(true)
  const [error, setError]   = useState('')
  const [form, setForm]     = useState(null) // null | 'type' | 'camera'
  const [plate, setPlate]   = useState(null) // the meal whose portions are open
  const [toast, setToast]   = useState(null)
  const [busy, setBusy]     = useState(false)
  const timer = useRef(null)
  const targets = todayTargets(useSchedule())
  const usual = useUsualMeals(recent, targets.kind)

  useEffect(() => {
    Promise.all([api('diet'), api('diet/recent').catch(() => [])]).then(([today, hist]) => { setMeals(today); setRecent(hist) })
      .catch(() => setError("Today's meals couldn't load. Check your connection and reopen this tab.")).finally(() => setLoad(false))
  }, [])

  function flash(t) { setToast(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 5000) }

  async function save(meal) {
    const row = await api('diet', { method: 'POST', body: meal }).catch(() => null)
    if (!row) return false
    setMeals((p) => [...p, row]); setForm(null); navigator.vibrate?.([8, 30, 12])
    flash({ text: `+${Math.round(row.protein_g)} g protein`, undo: () => remove(row, true) })
    return true
  }
  async function eat(m) {
    setBusy(true)
    if (await save(body(m))) setPlate(null)
    else { setPlate(null); flash({ text: "Couldn't log that. Check your connection and try again." }) }
    setBusy(false)
  }
  async function remove(m, silent) {
    try { await api(`diet/${m.id}`, { method: 'DELETE' }) } catch { return flash({ text: "Couldn't remove that. Try again in a moment." }) }
    setMeals((p) => p.filter((x) => x.id !== m.id))
    silent ? setToast(null) : flash({ text: 'Removed', undo: () => save(body(m)) })
  }
  function swap() { usual.swap(plate); setPlate(null); flash({ text: plate.swapped ? 'Back to the plan' : 'Swapped for today' }) }

  const totals = { calories: sum(meals, 'calories'), protein: sum(meals, 'protein_g'), carbs: sum(meals, 'carbs_g'), fat: sum(meals, 'fat_g') }
  const logged = new Set([...recent, ...meals].filter((m) => m.logged_at).map((m) => localDateStr(new Date(m.logged_at))))
  if (!loading && !error) meals.length ? logged.add(localDateStr()) : logged.delete(localDateStr())
  const low = new Date().getHours() >= 14 && (meals.length < 2 || totals.protein < targets.protein * 0.35)

  return (
    <div className="screen">
      <header className="flex items-end justify-between"><h1 className="title">Fuel</h1><p className="px-1 text-sm font-bold text-zinc-400">{targets.label}</p></header>
      <FuelWeek loggedDays={logged} />
      {error && <p role="alert" className="alert mt-3.5">{error}</p>}
      {loading ? <div className="mt-3.5 h-[340px] rounded-[30px] bg-tint animate-pulse" /> : <FuelHero totals={totals} targets={targets} />}
      {!loading && !error && low && <p className="mt-3.5 rounded-[22px] bg-sun text-ink font-bold leading-snug px-[18px] py-3.5">Running low for this time of day. Get a protein meal in now, even a small one.</p>}

      <div className="mt-4 mb-1.5 grid grid-cols-[1fr_auto] gap-2.5">
        <button onClick={() => setForm('camera')} className="chunk chunk-pink h-[62px] rounded-[22px] text-lg flex items-center justify-center gap-2.5"><Icon name="camera" />Snap a meal</button>
        <button onClick={() => setForm('type')} className="quiet h-[62px] px-5 rounded-[22px]">Search food</button>
      </div>
      {targets.extra.map((m) => <p key={m.name} className="px-1 pt-2 text-sm text-zinc-400">After {targets.extraFor}, {m.calories} kcal is added here for: {m.name.replace('After HIIT: ', '').toLowerCase()}.</p>)}
      <MealCards meals={usual.meals} eaten={new Set(meals.map((m) => m.meal_name))} busy={busy} onOpen={setPlate} onAdd={eat} />
      <Water />
      {!loading && <EatenToday meals={meals} onDelete={(m) => remove(m)} />}

      {plate && <PortionSheet meal={plate} busy={busy} onEat={() => eat(plate)} onSwap={swap} onClose={() => setPlate(null)} />}
      {form && <Sheet label="Log a meal" onClose={() => setForm(null)}><MealForm onSave={save} onClose={() => setForm(null)} startWithCamera={form === 'camera'} mine={usual.meals} /></Sheet>}
      {toast && <Toast text={toast.text} action={toast.undo && 'Undo'} onAction={toast.undo} />}
    </div>
  )
}
