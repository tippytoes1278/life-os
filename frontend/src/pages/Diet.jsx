import { useState } from 'react'
import { useFuel } from '../modules/diet/useFuel'
import { proteinByDay, lastDays } from '../modules/body/model'
import FillJack from '../modules/diet/FillJack'
import MealRow from '../modules/diet/MealRow'
import PortionSheet from '../modules/diet/PortionSheet'
import Water from '../modules/diet/Water'
import EatenToday from '../modules/diet/EatenToday'
import MealForm from '../modules/diet/MealForm'
import { Bars, Meter } from '../components/Charts'
import Sheet from '../components/Sheet'
import Toast from '../components/Toast'
import { holdFor } from '../modules/setup/words'
import RecipeSheet from '../modules/setup/RecipeSheet'
import { getPlan, quiet } from '../lib/plan'
import Icon from '../components/Icon'

const num = (n) => Math.round(n).toLocaleString('en-IN')

// Jack fills up as you eat. The plan stands beside him; tick a meal when it's eaten.
export default function Diet() {
  const f = useFuel()
  const [form, setForm]   = useState(null) // null | 'type' | 'camera'
  const [plate, setPlate] = useState(null) // the meal whose portions are open
  const [recipe, setRecipe] = useState(null), mute = quiet(), wait = holdFor(getPlan().setup?.hold || {}, 'food')
  const { totals, targets } = f, left = targets.calories - totals.calories
  const aim = !mute && targets.calories > 0 // without a food plan nothing is judged, only counted
  const low = aim && !f.loading && !f.error && new Date().getHours() >= 14 && (f.meals.length < 2 || totals.protein < targets.protein * 0.35)
  const plan = f.planned.filter((m) => m.plan), others = f.planned.filter((m) => !m.plan)

  const save = async (m) => { const ok = await f.save(m); if (ok) setForm(null); return ok }
  const eat = async (m) => { await f.eat(m); setPlate(null) }
  function swap() { f.swap(plate); setPlate(null); f.flash({ text: plate.swapped ? 'Back to the plan' : 'Swapped for today' }) }

  return (
    <div className="screen">
      <header className="h-8 flex items-center gap-2 text-zinc-50"><h1 className="title">Fuel</h1><span className="flex-1 text-[12px] text-zinc-400 truncate">{targets.label}</span>{!mute && <span><b className="num text-[17px]">{num(aim ? Math.abs(left) : totals.calories)}</b> kcal {!aim ? 'today' : left < 0 ? 'over' : 'left'}</span>}</header>
      {f.error && <p role="alert" className="alert mt-2">{f.error}</p>}
      <div className="mt-1.5 flex items-center gap-3">
        <FillJack protein={totals.protein} goal={targets.protein} meals={mute && plan.length ? [plan.filter((m) => f.had(m).length).length, plan.length] : null} empty={f.loading} />
        <div className="flex-1 min-w-0">
          <p className="flex justify-between text-[12px] text-zinc-400"><span>{low ? 'Running low' : plan.length ? 'Plan' : 'Today'}</span>{aim && <span className="whitespace-nowrap">protein, g</span>}</p>
          {!plan.length && <p className="mt-1 text-[13px] text-zinc-50">{wait ? wait.text : 'No food plan yet. Log what you eat and it adds up here.'}</p>}
          <ul>{plan.map((m) => <MealRow key={m.meal_name} meal={m} had={f.had(m).length > 0} busy={f.busy || f.loading} onToggle={() => f.toggle(m)} onOpen={() => setPlate(m)} />)}</ul>
          {!mute && <div className="mt-2.5 flex gap-3.5">{[...(aim ? [] : [['Protein g', 'protein']]), ['Carbs g', 'carbs'], ['Fat g', 'fat']].map(([n, k]) => <span key={k} className="flex-1 text-[12px] whitespace-nowrap text-zinc-50">{n} <b>{Math.round(totals[k])}</b>{aim && <>/{targets[k]}<span className="block mt-1"><Meter value={totals[k] / targets[k]} /></span></>}</span>)}</div>}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => setForm('camera')} className="chunk chunk-acc h-12 rounded-[16px] text-[15px] flex items-center justify-center gap-2"><Icon name="camera" className="w-5 h-5" weight={2} />Snap a meal</button>
        <button onClick={() => setForm('type')} className="quiet h-12 rounded-[16px] text-[15px]">Search food</button>
      </div>
      {targets.extra.map((m) => <p key={m.name} className="pt-2 text-[12px] text-zinc-400">After {targets.extraFor}, {m.calories} kcal is added here for: {m.name.replace('After HIIT: ', '').toLowerCase()}.</p>)}
      {others.length > 0 && <div className="row gap-1.5 mt-2.5" aria-label="Meals you log often">{others.map((m) => <button key={m.meal_name} onClick={() => setPlate(m)} className="tap shrink-0 max-w-[200px] h-10 px-3.5 rounded-full bg-tint text-zinc-50 flex items-center gap-2"><span className="truncate">{m.meal_name}</span>{!mute && <b>{Math.round(m.protein_g)}</b>}</button>)}</div>}
      <Water />
      {!mute && <section className="panel mt-2 px-3.5 pt-2.5 pb-1.5 text-zinc-50"><p className="mb-1.5 flex justify-between text-[12px]"><span>Protein, last 7 days</span><span className="text-zinc-400">{aim ? `full bar is ${targets.protein} g` : 'grams'}</span></p>
        <Bars values={proteinByDay(f.recent, totals.protein)} hi={targets.protein} h={38} labels={lastDays().map((d) => d.letter)} today color="#FF4A1C" /></section>}
      {!f.loading && <EatenToday meals={f.meals} onDelete={(m) => f.remove(m)} />}

      {plate && <PortionSheet meal={plate} had={f.had(plate).length > 0} busy={f.busy} onEat={() => eat(plate)} onSwap={swap} onCook={getPlan().setup && plate.plan && (() => { setRecipe(plate.meal_name); setPlate(null) })} onClose={() => setPlate(null)} />}
      {recipe && <RecipeSheet meal={recipe} onClose={() => setRecipe(null)} />}
      {form && <Sheet label="Log a meal" onClose={() => setForm(null)}><MealForm onSave={save} onClose={() => setForm(null)} startWithCamera={form === 'camera'} mine={f.planned} /></Sheet>}
      {f.toast && <Toast text={f.toast.text} action={f.toast.undo && 'Undo'} onAction={f.toast.undo} />}
    </div>
  )
}
