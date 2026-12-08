import { PLANS } from '../../data/workoutTemplates'

const KIND_CTA = { lift: 'Start session', cardio: 'Log it', rest: 'Log rest day' }

// The plan for today, and a one-tap way to switch it
export default function TodayPlan({ planId, onPick, onStart, doneToday }) {
  const plan = PLANS.find((p) => p.id === planId) || PLANS[0]
  const sets = plan.exercises.reduce((n, e) => n + e.sets.length, 0)
  return (
    <section className="rounded-[28px] p-6 bg-gradient-to-br from-gym/25 via-zinc-900 to-zinc-900 border border-gym/20">
      <p className="text-sm text-zinc-300">{doneToday ? 'Already trained today. Another round?' : "Today's plan"}</p>
      <h2 className="mt-1 text-[44px] leading-none font-extrabold text-zinc-50">{plan.label}</h2>
      <p className="mt-3 text-sm text-zinc-300">
        {plan.kind === 'lift' ? `${plan.exercises.length} exercises · ${sets} sets · about ${plan.duration} min`
          : plan.kind === 'cardio' ? `${plan.duration} min. ${plan.notes.split('\n')[0]}` : 'Recovery counts. Eat well, sleep early.'}
      </p>
      <button onClick={() => { navigator.vibrate?.(12); onStart(plan) }}
        className="mt-6 w-full h-16 rounded-2xl bg-gym text-white text-lg font-extrabold active:scale-[.97] transition shadow-[0_12px_32px_-10px_#4F7BFF]">
        {KIND_CTA[plan.kind]}
      </button>
      <div className="mt-5 -mx-1 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="Switch plan">
        {PLANS.map((p) => (
          <button key={p.id} role="radio" aria-checked={p.id === plan.id} onClick={() => onPick(p.id)}
            className={`shrink-0 h-9 px-4 rounded-full text-sm font-semibold transition ${p.id === plan.id ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-800/80 text-zinc-300'}`}>
            {p.label}
          </button>
        ))}
      </div>
    </section>
  )
}
