import MealArt from './MealArt'
import Icon from '../../components/Icon'
import { detailsFor } from '../../data/mealDetails'

// Your meals as plates: the plan first, then what you actually log. Tap for portions, + when you eat it.
export default function MealCards({ meals, eaten, busy, onOpen, onAdd }) {
  if (!meals.length) return null
  return (
    <section>
      <h2 className="head !mb-0.5">Your meals</h2>
      <p className="px-1 mb-3 text-sm text-zinc-400">Tap a plate for portions, tap + when you eat it</p>
      <div className="row gap-3">
        {meals.map((m) => {
          const art = detailsFor(m.meal_name).art, had = eaten.has(m.meal_name)
          return (
            <div key={m.meal_name} className="relative shrink-0 w-[158px]">
              <button onClick={() => onOpen(m)} className="tap block w-full h-full rounded-[26px] overflow-hidden bg-tint text-left">
                <span className="block h-32" style={{ background: art.bg }}><MealArt art={art} /></span>
                <span className="block px-3.5 pt-2.5 pb-3.5">
                  <span className="block min-h-[60px] text-[15px] leading-tight font-extrabold text-zinc-50 line-clamp-3">{m.meal_name}</span>
                  <span className="block mt-1 text-sm text-zinc-400"><b className="text-pink">{Math.round(m.protein_g)} g</b> protein<br />{m.calories ?? '–'} kcal</span>
                </span>
              </button>
              <button disabled={busy} onClick={() => { navigator.vibrate?.(8); onAdd(m) }} aria-label={`I ate ${m.meal_name}${had ? ' again' : ''}`}
                className={`tap absolute right-2 top-[76px] w-11 h-11 rounded-full grid place-items-center ${had ? 'bg-ink text-white' : 'bg-white text-ink'}`}><Icon name={had ? 'check' : 'plus'} className="w-[22px]" weight={3.6} /></button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
