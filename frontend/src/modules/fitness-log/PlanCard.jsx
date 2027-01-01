import { PLANS } from '../../data/workoutTemplates'
import { rampFor, setsToday } from '../../lib/ramp'
import { minutesFor } from './planSession'

const CTA = { lift: 'Start session', cardio: 'Log it', rest: 'Log rest day' }

// Today's workout, big, and a one-tap way to switch it
export default function PlanCard({ planId, onPick, onStart, doneToday, isNext, loading }) {
  const plan = PLANS.find((p) => p.id === planId) || PLANS[0]
  const ramp = rampFor()
  const sets = plan.exercises.reduce((n, e) => n + setsToday(e.sets.length, ramp), 0)
  const line = plan.kind === 'lift' ? `${plan.exercises.length} exercises, ${sets} sets, about ${minutesFor(plan, ramp)} min` : plan.kind === 'cardio' ? `${plan.duration} min. ${plan.notes}` : 'Recovery counts. Eat well, sleep early.'
  return (
    <>
      <section className="relative mt-3.5 rounded-[30px] overflow-hidden bg-gymday text-white px-5 pt-[22px] pb-6">
        <svg viewBox="0 0 24 24" className="absolute -right-[46px] -top-5 w-[220px] opacity-25" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" transform="rotate(-24 12 12)" /></svg>
        <p className="relative text-[15px] font-bold">{doneToday ? (isNext ? 'Done for today. Next time:' : 'Already trained today. Another round?') : plan.kind === 'rest' ? 'Recovery day' : isNext ? 'Your next session' : 'Your pick for today'}</p>
        <h2 className="relative mt-0.5 text-[44px] leading-none font-black tracking-tight">{plan.label}</h2>
        <p className="relative mt-2.5 text-[15px] font-semibold">{line}</p>
        {plan.focus && <p className="relative mt-1 text-[15px] font-semibold">{plan.focus}</p>}
        {ramp && plan.kind === 'lift' && <p className="relative mt-3"><span className="inline-block rounded-2xl bg-sun text-ink px-3 py-1.5 text-sm font-extrabold">{ramp.chip}</span></p>}
        {plan.exercises.length > 0 && <ul className="relative mt-4 flex flex-wrap gap-1.5">{plan.exercises.map((e) => <li key={e.name} className="rounded-2xl bg-[#3A25A8] px-3 py-1.5 text-sm font-bold">{e.name}</li>)}</ul>}
        <button disabled={loading && plan.kind === 'lift'} onClick={() => { navigator.vibrate?.(12); onStart(plan) }} className="chunk chunk-sun relative mt-5 w-full h-16 rounded-[22px] text-xl">{CTA[plan.kind]}</button>
      </section>
      <div className="row gap-2 mt-3.5" role="radiogroup" aria-label="Switch plan">
        {PLANS.map((p) => (
          <button key={p.id} role="radio" aria-checked={p.id === plan.id} onClick={() => onPick(p.id)}
            className={`tap shrink-0 h-11 px-[18px] rounded-full text-[15px] font-extrabold ${p.id === plan.id ? 'bg-zinc-50 text-zinc-950' : 'bg-tint text-zinc-50'}`}>{p.label}</button>
        ))}
      </div>
    </>
  )
}
