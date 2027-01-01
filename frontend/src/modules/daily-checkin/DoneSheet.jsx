import Sheet from '../../components/Sheet'
import { quiet } from '../../lib/plan'
import { Face, Battery, MOODS, ENERGIES } from './scales'

// What you logged, when a finished check-in is opened again
export default function DoneSheet({ entry, onClose }) {
  const morning = entry.log_type !== 'evening'
  const list = (morning ? entry.todos : entry.wins)?.filter(Boolean) || []
  const cell = 'flex-1 min-h-[72px] flex flex-col items-center justify-center gap-1'
  return (
    <Sheet title={morning ? 'This morning' : 'Tonight'} onClose={onClose}>
      {morning && entry.mood && (
        <div className="mb-2 flex rounded-[16px] bg-tint text-zinc-50">
          <span className={cell}><Face n={entry.mood} />{MOODS[entry.mood - 1].word}</span><span className={cell}><Battery n={entry.energy} />{ENERGIES[entry.energy - 1]?.word}</span>
          {entry.weight_kg && !quiet() && <span className={cell}><b className="num text-[19px]">{entry.weight_kg}</b>kg</span>}
        </div>
      )}
      {!morning && entry.day_rating && <p className="mb-2 rounded-[16px] bg-tint px-3.5 py-2.5 text-zinc-50"><b className="num text-[26px]">{entry.day_rating}</b>/10 for the day</p>}
      {list.length > 0 && <ul className="rounded-[16px] bg-tint px-3.5">{list.map((t) => <li key={t} className="py-2.5 border-t border-line first:border-0 text-zinc-50">{t}</li>)}</ul>}
      {entry.improvement && <p className="pt-3 text-zinc-300"><b className="text-zinc-50">Tomorrow:</b> {entry.improvement}</p>}
    </Sheet>
  )
}
