import Icon from '../../components/Icon'
import { detailsFor } from '../../data/mealDetails'

const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

// Today's meals, newest first
export default function EatenToday({ meals, onDelete }) {
  const sorted = [...meals].sort((a, b) => new Date(b.logged_at) - new Date(a.logged_at))
  return (
    <section>
      <h2 className="head">Eaten today</h2>
      {!sorted.length && <p className="px-1 text-zinc-400">Nothing logged yet. Tap + on a meal or snap a photo.</p>}
      <ul className="flex flex-col gap-2">
        {sorted.map((m) => (
          <li key={m.id} className="rounded-[22px] bg-tint py-3 pl-3.5 pr-2 flex items-center gap-3.5 animate-pop">
            <span className="w-11 h-11 shrink-0 rounded-[15px]" style={{ background: detailsFor(m.meal_name).art.bg }} aria-hidden="true" />
            <span className="flex-1 min-w-0"><span className="block text-[15px] leading-tight font-extrabold text-zinc-50">{m.meal_name}</span>
              <span className="block mt-0.5 text-sm text-zinc-400">{time(m.logged_at)}, {Math.round(m.protein_g)} g protein{m.calories != null ? `, ${m.calories} kcal` : ''}</span></span>
            <button onClick={() => onDelete(m)} aria-label={`Remove ${m.meal_name}`} className="tap w-11 h-11 shrink-0 grid place-items-center text-zinc-400"><Icon name="close" className="w-[18px]" weight={3} /></button>
          </li>
        ))}
      </ul>
    </section>
  )
}
