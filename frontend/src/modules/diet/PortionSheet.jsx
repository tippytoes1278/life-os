import { quiet } from '../../lib/plan'
import Sheet from '../../components/Sheet'
import { detailsFor } from '../../data/mealDetails'

// What goes on the plate, with "I ate this" and a like-for-like swap when the plan has one
export default function PortionSheet({ meal, had, busy, onEat, onSwap, onCook, onClose }) {
  const { items } = detailsFor(meal.meal_name)
  const macros = [['Protein', meal.protein_g, 'g'], ['Carbs', meal.carbs_g, 'g'], ['Fat', meal.fat_g, 'g'], ['Energy', meal.calories, 'kcal']]
  return (
    <Sheet title={meal.meal_name} onClose={onClose}>
      {!quiet() && <dl className="grid grid-cols-4 rounded-[16px] bg-tint py-2.5 text-center text-zinc-50">{macros.map(([k, v, u]) => <div key={k}><dd className="text-[11px]"><b className="num text-[19px]">{v == null ? '–' : Math.round(v)}</b> {u}</dd><dt className="text-[11px] text-zinc-400">{k}</dt></div>)}</dl>}
      {items.length > 0 && <ul className="mt-2 rounded-[16px] bg-tint px-3.5">{items.map(([name, amount]) => <li key={name} className="min-h-[40px] py-1.5 flex items-center gap-3 border-t border-line first:border-0 text-zinc-50"><span className="flex-1">{name}</span><span className="text-zinc-400">{amount}</span></li>)}</ul>}
      <button onClick={onEat} disabled={busy} className="chunk chunk-acc mt-3 w-full h-12 rounded-[14px] text-[15px]">{had ? 'I had this again' : 'I ate this'}</button>
      {onCook && <button onClick={onCook} className="quiet mt-2 w-full h-12 rounded-[14px] text-[15px]">How to cook it</button>}
      {meal.other && <button onClick={onSwap} className="quiet mt-2 w-full min-h-[44px] px-4 py-2 rounded-[14px]">{meal.swapped ? 'Back to' : 'Swap for'} {meal.other.name.split(',')[0].toLowerCase()} today</button>}
    </Sheet>
  )
}
