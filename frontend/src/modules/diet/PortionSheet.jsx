import Sheet from '../../components/Sheet'
import { detailsFor, textOn } from '../../data/mealDetails'

// What goes on the plate, with "I ate this" and a like-for-like swap when the plan has one
export default function PortionSheet({ meal, busy, onEat, onSwap, onClose }) {
  const { art, items } = detailsFor(meal.meal_name)
  const rows = items.length ? items : [['Protein', `${Math.round(meal.protein_g)} g`], ['Carbs', `${Math.round(meal.carbs_g || 0)} g`], ['Fat', `${Math.round(meal.fat_g || 0)} g`]]
  return (
    <Sheet title={meal.meal_name} sub={`${meal.calories ?? '–'} kcal, ${Math.round(meal.protein_g)} g protein`} color={art.bg} on={textOn(art.bg)} onClose={onClose}>
      <ul className="divide-y divide-line">
        {rows.map(([name, amount]) => (
          <li key={name} className="flex items-center gap-3.5 py-3"><span className="w-4 h-4 shrink-0 rounded-full" style={{ background: art.bg }} /><span className="flex-1 font-bold text-zinc-50">{name}</span><span className="text-[15px] text-zinc-400">{amount}</span></li>
        ))}
      </ul>
      <button onClick={onEat} disabled={busy} className="chunk chunk-pink mt-5 w-full h-[60px] rounded-[22px] text-lg">I ate this</button>
      {meal.other && <button onClick={onSwap} className="quiet mt-3.5 w-full min-h-[52px] px-4 py-2 rounded-[20px]">{meal.swapped ? 'Back to' : 'Swap for'} {meal.other.name.split(',')[0].toLowerCase()} today</button>}
    </Sheet>
  )
}
