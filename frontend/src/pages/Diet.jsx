import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { API_URL } from '../lib/api'
import { localDateStr } from '../lib/date'
import { mealsFor } from '../data/mealTemplates'
import { todayTargets, categoryNow } from '../data/nutritionTargets'
import FuelHero from '../modules/diet/FuelHero'
import QuickAdd from '../modules/diet/QuickAdd'
import MealTimeline from '../modules/diet/MealTimeline'
import MealForm from '../modules/diet/MealForm'

const sum = (meals, k) => meals.reduce((s, m) => s + Number(m[k] || 0), 0)

// The current meal plan first, then the other meals logged most in the last 60 days
function usualMeals(rows) {
  const byName = {}
  rows.forEach((r) => { const k = r.meal_name.trim(); (byName[k] ||= { ...r, n: 0 }).n++ })
  const plan = mealsFor(todayTargets().kind, localDateStr()).map((p) => ({ meal_name: p.name, category: p.category, protein_g: p.protein, calories: p.calories, carbs_g: p.carbs, fat_g: p.fat }))
  const learned = Object.values(byName).filter((r) => !plan.some((p) => p.meal_name === r.meal_name.trim())).sort((a, b) => b.n - a.n)
  return [...plan, ...learned.slice(0, 5)]
}

export default function Diet() {
  const [meals, setMeals]   = useState([])
  const [usual, setUsual]   = useState([])
  const [loading, setLoad]  = useState(true)
  const [sheet, setSheet]   = useState(null) // null | 'type' | 'camera'
  const [toast, setToast]   = useState(null)
  const [busy, setBusy]     = useState(false)
  const toastTimer = useRef(null)
  const targets = todayTargets()

  useEffect(() => {
    const since = new Date(Date.now() - 60 * 864e5).toISOString()
    Promise.all([
      fetch(`${API_URL}/api/diet`).then((r) => r.json()).catch(() => []),
      supabase.from('diet_logs').select('meal_name,protein_g,calories,carbs_g,fat_g').gte('logged_at', since).limit(500),
    ]).then(([today, hist]) => { setMeals(Array.isArray(today) ? today : []); setUsual(usualMeals(hist.data || [])) })
      .finally(() => setLoad(false))
  }, [])

  function flash(t) { setToast(t); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 5000) }

  async function add(meal) {
    const res = await fetch(`${API_URL}/api/diet`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meal) }).catch(() => null)
    const row = res?.ok ? await res.json() : null
    if (!row || row.error) return false
    setMeals((p) => [...p, row]); setSheet(null)
    navigator.vibrate?.([8, 30, 12])
    flash({ text: `+${Math.round(row.protein_g)}g protein · ${row.meal_name}`, undo: row })
    return true
  }

  async function quick(m) {
    setBusy(true)
    const ok = await add({ meal_name: m.meal_name, category: m.category || categoryNow(), protein_g: Number(m.protein_g) || 0, calories: m.calories ?? null, carbs_g: Number(m.carbs_g) || 0, fat_g: Number(m.fat_g) || 0 })
    if (!ok) flash({ text: "Couldn't log that. Check your connection and try again." })
    setBusy(false)
  }

  async function remove(m, silent) {
    setMeals((p) => p.filter((x) => x.id !== m.id))
    await fetch(`${API_URL}/api/diet/${m.id}`, { method: 'DELETE' }).catch(() => {})
    if (!silent) flash({ text: `Removed ${m.meal_name}` })
  }

  const totals = { calories: sum(meals, 'calories'), protein: sum(meals, 'protein_g'), carbs: sum(meals, 'carbs_g'), fat: sum(meals, 'fat_g') }
  const lowFuel = new Date().getHours() >= 14 && (meals.length < 2 || totals.protein < targets.protein * 0.35)

  return (
    <div className="max-w-md mx-auto px-5 pt-8 space-y-8">
      <header className="flex items-end justify-between">
        <h1 className="text-[34px] leading-tight font-extrabold text-zinc-50">Fuel</h1>
        <p className="text-sm text-zinc-400 pb-1.5">{targets.label} · {targets.calories} kcal</p>
      </header>

      {loading ? <div className="h-96 rounded-[28px] bg-zinc-900/60 animate-pulse" /> : <FuelHero totals={totals} targets={targets} />}

      {!loading && lowFuel && (
        <p className="rounded-2xl bg-business/10 text-business text-sm font-medium px-4 py-3">
          Running low for this time of day. Under-eating is what drains your energy, so get a protein meal in now, even a small one.
        </p>
      )}

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button onClick={() => setSheet('camera')} className="h-14 rounded-2xl bg-gym text-white font-extrabold text-lg active:scale-[.98] transition">📸 Snap a meal</button>
        <button onClick={() => setSheet('type')} className="h-14 px-5 rounded-2xl bg-zinc-900 border border-white/5 font-bold text-zinc-200">Search food</button>
      </div>

      <QuickAdd meals={usual} onPick={quick} busy={busy} />
      {!loading && <MealTimeline meals={meals} onDelete={(m) => remove(m)} />}

      {sheet && (
        <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label="Log a meal">
          <button aria-label="Close" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSheet(null)} />
          <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto max-h-[92dvh] overflow-y-auto rounded-t-[28px] bg-zinc-900 border-t border-white/10 animate-sheet-up">
            <div className="w-10 h-1 rounded-full bg-zinc-700 mx-auto mt-3 mb-2" />
            <MealForm onSave={add} onClose={() => setSheet(null)} startWithCamera={sheet === 'camera'} mine={usual} />
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 inset-x-0 !m-0 z-40 flex justify-center px-4 animate-sheet-up" role="status">
          <div className="flex items-center gap-3 rounded-full bg-zinc-50 text-zinc-950 pl-5 pr-2 py-2 shadow-2xl max-w-full">
            <span className="text-sm font-semibold truncate">{toast.text}</span>
            {toast.undo && <button onClick={() => { remove(toast.undo, true); setToast(null) }} className="h-9 px-4 rounded-full bg-zinc-950 text-zinc-50 text-sm font-bold shrink-0">Undo</button>}
          </div>
        </div>
      )}
    </div>
  )
}
