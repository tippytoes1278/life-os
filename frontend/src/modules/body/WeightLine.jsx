import { Spark } from '../../components/Charts'
import { useProfile } from '../../lib/profile'
import { phaseFrom } from '../../lib/phase'

// Weight now, where it has been, and where today sits between building and cutting. Opens You.
export default function WeightLine({ kg, onOpen }) {
  const p = phaseFrom(useProfile()?.answers), now = kg[kg.length - 1]
  if (!now && !p) return null
  return (
    <button onClick={onOpen} aria-label={`Weight ${now ? `${now} kg` : 'not logged yet'}${p ? `, ${p.cut ? 'cutting' : 'building'}` : ''}. Open You`} className="tap w-full h-11 flex items-center gap-3 text-left text-zinc-50">
      <span><b className="num text-[19px]">{now?.toFixed(1) ?? '–'}</b> kg</span>
      <span className="flex-1"><Spark values={kg} h={24} /></span>
      {p && (
        <span className="relative w-32 flex gap-0.5 text-[11px]">
          <span className="flex-1 border-t-4 border-zinc-50 pt-0.5">Build</span><span className="flex-1 border-t-4 border-acc pt-0.5">Cut{p.month ? `, ${p.month}` : ''}</span>
          <span className="absolute -top-[3px] w-2.5 h-2.5 rounded-full bg-tint border-[2.5px] border-zinc-50" style={{ left: `${Math.min(0.96, p.at / 2) * 100}%` }} />
        </span>
      )}
    </button>
  )
}
