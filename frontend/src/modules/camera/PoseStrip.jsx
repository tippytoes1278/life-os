import Icon from '../../components/Icon'
import PoseOutline from './PoseOutline'

// The poses as a row of small cards: what each one looks like and which are done. Tap one to take it.
export default function PoseStrip({ shots, done = [], busy, onPick }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${shots.length}, minmax(0, 1fr))` }}>
      {shots.map((s) => {
        const ok = done.includes(s.id)
        return (
          <button key={s.id} onClick={() => onPick(s)} disabled={!!busy} aria-label={`${s.label} photo${ok ? ', done' : ''}`}
            className="tap relative rounded-2xl bg-card pt-3 pb-2.5 text-center text-zinc-50">
            <PoseOutline shot={s} mirrored={false} stroke={7} className="h-[76px] mx-auto" />
            <span className="mt-2 block text-[11.5px] font-bold leading-tight">{busy === s.id ? 'Saving…' : s.label}</span>
            {ok && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-acc text-ink grid place-items-center"><Icon name="check" className="w-3 h-3" weight={3.5} /></span>}
          </button>
        )
      })}
    </div>
  )
}
