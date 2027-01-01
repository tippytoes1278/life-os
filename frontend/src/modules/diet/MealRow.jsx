import { quiet } from '../../lib/plan'
import Icon from '../../components/Icon'

// One planned meal: the circle ticks it eaten, the name opens its portions
export default function MealRow({ meal, had, busy, onToggle, onOpen }) {
  return (
    <li className="flex items-center min-h-[52px] border-b border-zinc-50/15 text-zinc-50">
      <button aria-pressed={had} disabled={busy} onClick={onToggle} aria-label={`${had ? 'Undo' : 'I ate'} ${meal.meal_name}`} className="tap w-9 h-12 shrink-0 flex items-center"><span className="tick !w-[22px] !h-[22px]"><Icon name="check" className="w-3 h-3" weight={3.5} /></span></button>
      <button onClick={onOpen} className="flex-1 min-w-0 py-1.5 flex items-center gap-2 text-left">
        <span className="flex-1 min-w-0"><span className="block font-bold leading-[1.2] line-clamp-2">{meal.meal_name}</span><span className="block text-[12px] text-zinc-400">{quiet() ? meal.category : `${meal.calories ?? '–'} kcal`}</span></span>
        {!quiet() && <b className="num text-[17px]">{Math.round(meal.protein_g)}</b>}
      </button>
    </li>
  )
}
