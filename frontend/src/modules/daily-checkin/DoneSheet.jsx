import Sheet from '../../components/Sheet'
import { Face, Battery, MOODS, ENERGIES, RATING } from './scales'

// What you logged, when a finished check-in is tapped again
export default function DoneSheet({ entry, onClose }) {
  const morning = entry.log_type !== 'evening'
  const list = (morning ? entry.todos : entry.wins)?.filter(Boolean) || []
  return (
    <Sheet title={morning ? 'Workshop is open' : 'Lights are out'} sub={morning ? 'This morning you said' : 'Tonight you said'} color={morning ? '#FFC53D' : '#2B1460'} on={morning ? '#1B1020' : '#fff'} onClose={onClose}>
      {morning && entry.mood && (
        <p className="flex items-center gap-3 py-3 text-[17px] font-extrabold text-zinc-50">
          <Face n={entry.mood} className="w-11 h-11" /><Battery n={entry.energy} className="w-16 h-8" />
          <span>{MOODS[entry.mood - 1].word}, {ENERGIES[entry.energy - 1]?.word.toLowerCase()}{entry.weight_kg ? `, ${entry.weight_kg} kg` : ''}</span>
        </p>
      )}
      {!morning && entry.day_rating && <p className="py-3 text-5xl font-black text-zinc-50">{entry.day_rating}<span className="text-lg text-zinc-400"> out of 10</span><span className="ml-3 inline-block w-5 h-5 rounded-full" style={{ background: RATING[entry.day_rating - 1] }} /></p>}
      <ul className="divide-y divide-line">{list.map((t) => <li key={t} className="py-3 font-bold text-zinc-50">{t}</li>)}</ul>
      {entry.improvement && <p className="py-3 text-zinc-300"><b className="text-zinc-50">Tomorrow:</b> {entry.improvement}</p>}
      <button onClick={onClose} className="chunk chunk-pink mt-4 w-full h-[60px] rounded-[22px] text-lg">Got it</button>
    </Sheet>
  )
}
