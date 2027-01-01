import Sheet from '../../components/Sheet'
import Icon from '../../components/Icon'
import { TRACKS, MOVES, moveDone } from './tracks'

// What moves this track, and how today is going
export default function TrackSheet({ id, track, today, onClose }) {
  const t = TRACKS.find((x) => x.id === id)
  const level = track?.level ?? 1
  return (
    <Sheet title={t.label} color={t.color} on={t.on} onClose={onClose}
      sub={`Level ${level}. Levels never drop. Form ${track?.form ?? 0}% follows your last two weeks.`}>
      <ul className="divide-y divide-line">
        {MOVES[id].map(([key, label]) => {
          const ok = moveDone(key, today)
          return (
            <li key={key} className="flex items-center gap-3.5 py-3">
              <span className="w-7 h-7 shrink-0 rounded-full border-[3px] grid place-items-center" style={{ borderColor: t.color, background: ok ? t.color : 'transparent', color: t.on }}>{ok && <Icon name="check" className="w-4 h-4" weight={4} />}</span>
              <span className="flex-1 font-bold text-zinc-50">{label}</span>
              {ok && <span className="text-sm text-zinc-400">Done</span>}
            </li>
          )
        })}
      </ul>
      <div className="mt-4 h-3.5 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full" style={{ width: `${track?.progress ?? 0}%`, background: t.color }} /></div>
      <p className="mt-2 text-sm text-zinc-400">{track?.progress ?? 0}% of the way to level {level + 1}</p>
      <button onClick={onClose} className="chunk chunk-pink mt-5 w-full h-[60px] rounded-[22px] text-lg">Got it</button>
    </Sheet>
  )
}
