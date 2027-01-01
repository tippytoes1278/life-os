import { rampFor, setsToday } from '../../lib/ramp'
import { muscleOf } from '../body/model'

const CTA = { lift: 'Start session', cardio: 'Log it', rest: 'Log rest day' }

// The session's exercises (tap one to see its muscle and trend) and the one button that starts it
export default function PlanList({ plan, at, onAt, history, loading, onStart }) {
  const ramp = rampFor()
  return (
    <section className="panel relative p-3 pb-1.5">
      <button disabled={loading && plan.kind === 'lift'} onClick={() => { navigator.vibrate?.(12); onStart(plan) }} className="chunk chunk-acc w-full h-12 rounded-[14px] text-[15px]">{CTA[plan.kind]}</button>
      <ul className="pt-1">
        {plan.exercises.map((e, i) => {
          const kg = history[e.name]?.sessions?.[0]?.best_weight, n = setsToday(e.sets.length, ramp)
          return (
            <li key={e.name} className="border-b border-line last:border-0">
              <button aria-pressed={i === at} onClick={() => { navigator.vibrate?.(5); onAt(i) }} className="w-full h-[42px] flex items-center gap-2.5 text-left text-zinc-50">
                <span className={`flex-1 min-w-0 truncate ${i === at ? 'font-black text-acc' : 'font-bold'}`}>{e.name}</span>
                <span className="w-16 text-[12px] text-zinc-400 capitalize">{muscleOf(e.name, plan.type)}</span>
                <span className="w-16 text-right">{n} × {e.range}</span><span className="w-12 text-right">{kg ? <><b>{kg}</b> kg</> : '–'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {ramp && plan.kind === 'lift' && <p className="pb-1.5 text-[12px] text-zinc-400">{ramp.text}</p>}
    </section>
  )
}
