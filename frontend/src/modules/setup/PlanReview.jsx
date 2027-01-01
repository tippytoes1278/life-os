import { useState } from 'react'
import Icon from '../../components/Icon'
import { AREAS, MINDS, foodRules, foodSays, holdFor, kcalWhy, trainSays } from './words'
import { Label, Says, Note } from './parts'
import HoldCard from './HoldCard'
import RecipeSheet from './RecipeSheet'

function Food({ d, onMeal }) {
  const { plan: p, answers: a } = d, t = p.targets, part = (g, k) => Math.round((g * k * 100) / t.calories)
  return (
    <>
      <Says>{foodSays(a, !t)}</Says>
      {t ? (
        <div className="panel mt-3 px-3.5 py-3 text-zinc-50">
          <p><b className="num text-[26px] leading-none">{t.calories.toLocaleString('en-IN')}</b> kcal a day</p><p className="text-zinc-400">{kcalWhy(a, t.perWeek)}</p>
          <dl className="mt-3 grid grid-cols-3 gap-3">{[['Protein', t.protein, 4], ['Carbs', t.carbs, 4], ['Fat', t.fat, 9]].map(([n, g, k]) => <div key={n}><dd className="num text-[17px]">{g} g</dd><dt>{n}</dt><div aria-hidden="true" className="mt-1 h-[5px] rounded-full bg-card overflow-hidden"><div className="h-full bg-acc" style={{ width: `${part(g, k)}%` }} /></div></div>)}</dl>
        </div>
      ) : <Note>{p.setup.minor ? 'No calorie numbers or weight goals under 18. Just proper meals.' : 'No calorie numbers, because of your health answers. Your doctor can set one.'}</Note>}
      <Label>Every day, {foodRules(a)}</Label>
      <div className="panel px-3.5">
        {p.meals.map((m) => (
          <button key={m.name} onClick={() => onMeal(m)} className="tap w-full min-h-[56px] py-2 flex items-center gap-3 border-t border-line first:border-0 text-left text-zinc-50">
            <span className="flex-1 min-w-0"><b className="block text-[14px] leading-tight">{m.name}</b><span className="text-zinc-400">{m.category}{m.swap ? `, or ${m.swap.name}` : ''}</span></span>
            {t && <span className="text-right"><b className="num text-[15px]">{m.calories}</b><span className="block text-zinc-400">{m.protein} g</span></span>}<Icon name="right" className="w-4 h-4 text-zinc-400" />
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-zinc-400">Tap a meal for its full recipe.</p>
    </>
  )
}

const Training = ({ d: { plan: p, answers: a } }) => (
  <>
    <Says>{trainSays(a, p.setup.days)}</Says>
    <div className="mt-3 flex flex-col gap-2">{p.sessions.filter((s) => s.kind === 'lift').map((s) => (
      <section key={s.id} className="panel px-3.5 py-3 text-zinc-50"><h2 className="mb-1 text-[15px] font-black">{s.label}</h2>
        <ul>{s.exercises.map((e) => <li key={e.name} className="py-1 flex justify-between gap-3"><span>{e.name}</span><span className="whitespace-nowrap text-zinc-400">{e.sets} × {e.low}{e.high > e.low ? ` to ${e.high}` : ''}</span></li>)}</ul></section>
    ))}</div>
  </>
)

const Third = ({ d: { plan: p, answers: a } }) => (
  <>
    <section className="panel px-3.5 pt-3 pb-1 text-[14px] text-zinc-50"><h2 className="mb-1.5 text-[15px] font-black">{p.area.label}, a point each a day</h2>{p.area.acts.map((t) => <p key={t} className="py-2.5 border-t border-line">{t}</p>)}</section>
    <p className="panel mt-2 px-3.5 py-3 text-[14px] text-zinc-50"><b className="block">Mind habit</b>{MINDS[a.mind]}</p>
    <div className="mt-2 rounded-[18px] bg-deep p-4 text-[14px] leading-snug text-white"><b>First mission</b><p className="mt-0.5 mb-3">{p.area.mission}</p><b>Chapter one</b><p className="mt-0.5">{AREAS[p.area.id].story}</p></div>
  </>
)

// The whole plan before it starts. Nothing is live until "Yes, start this plan".
export default function PlanReview({ d, busy, error, onStart, onAgree, onChange }) {
  const [tab, setTab] = useState('food'), [meal, setMeal] = useState(null)
  const hold = tab !== 'area' && holdFor(d.plan.setup.hold, tab)
  const tabs = [['food', 'Food'], ['train', 'Training'], ['area', d.plan.area.label]]
  return (
    <div className="h-[100dvh] flex flex-col">
      <div className="px-4" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
        <h1 className="text-[20px] font-black text-zinc-50">Your plan, {d.answers.name}</h1>
        <div role="tablist" aria-label="Your plan" className="mt-2.5 grid grid-cols-3 rounded-full bg-tint p-[3px]">{tabs.map(([id, n]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`tap h-10 px-2 rounded-full font-bold truncate ${tab === id ? 'bg-deep text-white' : 'text-zinc-50'}`}>{n}</button>)}</div>
      </div>
      <div key={tab} className="flex-1 overflow-y-auto px-4 pt-4 pb-5 animate-page-in">
        {hold ? <HoldCard {...hold} busy={busy} onYes={() => onAgree(hold.who)} /> : tab === 'food' ? <Food d={d} onMeal={setMeal} /> : tab === 'train' ? <Training d={d} /> : <Third d={d} />}
      </div>
      <div className="px-4 pt-2.5" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
        {error && <p role="alert" className="alert mb-2">{error}</p>}
        <div className="flex gap-2"><button onClick={onChange} disabled={busy} className="quiet h-[52px] px-4 rounded-[16px] text-[14px]">Change answers</button><button onClick={onStart} disabled={busy} className="chunk chunk-acc flex-1 h-[52px] rounded-[16px] text-[15px]">{busy ? 'Saving…' : 'Yes, start this plan'}</button></div>
      </div>
      {meal && <RecipeSheet meal={meal.name} draft onClose={() => setMeal(null)} swap={meal.swap} />}
    </div>
  )
}
