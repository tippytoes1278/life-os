import Sheet from '../../components/Sheet'
import Icon from '../../components/Icon'
import { Meter } from '../../components/Charts'
import { TRACKS, MOVES, moveDone } from './tracks'

// What moves this track, and how today is going
export default function TrackSheet({ id, track, today, onClose }) {
  const t = TRACKS.find((x) => x.id === id), level = track?.level ?? 1
  const bar = (name, value, note) => <div className="flex-1 rounded-[16px] bg-tint px-3.5 py-3 text-zinc-50"><p className="flex items-baseline justify-between">{name}<b className="num text-[19px]">{value}%</b></p><Meter value={value / 100} color="#FF4A1C" className="h-[5px] mt-1" /><p className="mt-1.5 text-[12px] text-zinc-400">{note}</p></div>
  return (
    <Sheet title={`${t.label}, level ${level}`} onClose={onClose}>
      <div className="flex gap-2">{bar(`To level ${level + 1}`, track?.progress ?? 0, 'Levels never drop')}{bar('Form', track?.form ?? 0, 'Follows your last two weeks')}</div>
      <ul className="mt-2 rounded-[16px] bg-tint px-3.5">
        {MOVES[id].map(([key, label]) => (
          <li key={key} className="flex items-center gap-2.5 min-h-[42px] border-t border-line first:border-0 text-zinc-50"><span className={`tick ${moveDone(key, today) ? 'on' : ''}`}><Icon name="check" className="w-3 h-3" weight={3.5} label={moveDone(key, today) ? 'Done' : undefined} /></span>{label}</li>
        ))}
      </ul>
    </Sheet>
  )
}
