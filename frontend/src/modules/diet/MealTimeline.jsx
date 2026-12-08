const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

// Today's meals in the order you ate them
export default function MealTimeline({ meals, onDelete }) {
  if (!meals.length) return <p className="text-sm text-zinc-400">Nothing logged yet today. Tap a usual meal or snap a photo.</p>
  const sorted = [...meals].sort((a, b) => new Date(a.logged_at) - new Date(b.logged_at))
  return (
    <section>
      <h2 className="text-lg font-bold text-zinc-50 mb-3">Today</h2>
      <ol className="relative border-l border-dashed border-zinc-700 ml-2 space-y-4">
        {sorted.map((m) => (
          <li key={m.id} className="pl-5 relative">
            <span className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-gym" />
            <div className="flex items-start gap-3 rounded-[20px] bg-zinc-900/70 border border-white/5 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-zinc-500">{time(m.logged_at)} · {m.category || 'Meal'}</p>
                <p className="text-[15px] font-semibold text-zinc-100">{m.meal_name}</p>
                <p className="mt-0.5 text-xs text-zinc-400 tabular-nums"><span className="text-gym font-bold">{Math.round(m.protein_g)}g</span> protein · {m.calories ?? '–'} kcal · {Math.round(m.carbs_g || 0)}c · {Math.round(m.fat_g || 0)}f</p>
              </div>
              <button onClick={() => onDelete(m)} aria-label={`Remove ${m.meal_name}`} className="w-9 h-9 -mr-1 rounded-full text-zinc-500 hover:text-red-300 hover:bg-zinc-800 grid place-items-center">×</button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
