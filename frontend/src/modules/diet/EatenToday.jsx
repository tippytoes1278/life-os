import { quiet } from '../../lib/plan'
import Icon from '../../components/Icon'
import { clock } from '../body/model'

// Today's log, newest first
export default function EatenToday({ meals, onDelete }) {
  const sorted = [...meals].sort((a, b) => new Date(b.logged_at) - new Date(a.logged_at))
  return (
    <section>
      <h2 className="head">Eaten today</h2>
      {!sorted.length && <p className="text-zinc-400">Nothing logged yet. Tick a meal or snap a photo.</p>}
      {sorted.length > 0 && (
        <ul className="panel pl-3.5 pr-1">
          {sorted.map((m) => (
            <li key={m.id} className="min-h-[44px] flex items-center gap-2.5 border-t border-line first:border-0 text-zinc-50">
              <span className="w-[58px] shrink-0 text-[12px] text-zinc-400">{clock(m.logged_at)}</span><span className="flex-1 min-w-0 py-1.5 leading-tight">{m.meal_name}</span>
              {!quiet() && <><span className="text-[12px] text-zinc-400">{m.calories != null ? `${m.calories} kcal` : ''}</span><b className="w-9 text-right">{Math.round(m.protein_g)} g</b></>}
              <button onClick={() => onDelete(m)} aria-label={`Remove ${m.meal_name}`} className="tap w-10 h-11 shrink-0 grid place-items-center text-zinc-400"><Icon name="close" className="w-3.5 h-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
