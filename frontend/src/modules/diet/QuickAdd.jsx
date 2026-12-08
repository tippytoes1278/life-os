// Your usual meals, one tap each. Learns from what you actually log; starts from the meal plan.
export default function QuickAdd({ meals, onPick, busy }) {
  if (!meals.length) return null
  return (
    <section>
      <h2 className="text-lg font-bold text-zinc-50 mb-3">Usual meals</h2>
      <div className="-mx-5 px-5 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]">
        {meals.map((m) => (
          <button key={m.meal_name} disabled={busy} onClick={() => { navigator.vibrate?.(8); onPick(m) }}
            className="shrink-0 w-40 text-left rounded-[20px] bg-zinc-900 border border-white/5 p-4 active:scale-95 transition disabled:opacity-50">
            <p className="text-sm font-semibold text-zinc-100 line-clamp-2 min-h-[40px]">{m.meal_name}</p>
            <p className="mt-2 text-xs text-zinc-400 tabular-nums"><span className="text-gym font-bold text-sm">{Math.round(m.protein_g)}g</span> protein · {m.calories ?? '–'} kcal</p>
          </button>
        ))}
      </div>
    </section>
  )
}
