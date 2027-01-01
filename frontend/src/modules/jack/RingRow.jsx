import Jack from '../../components/Jack'
import { TRACKS } from '../story/tracks'

// Top of Today: today's chapter, then a ring per track. The number is the level, the ring is your form.
export default function RingRow({ tracks, physique, chapterRead, onChapter, onTrack }) {
  const label = 'block mt-1.5 text-[13px] font-bold text-zinc-50'
  return (
    <div className="flex justify-between px-1 pt-4">
      <button onClick={onChapter} className="tap w-[72px] text-center">
        <span className={`block w-[70px] h-[70px] mx-auto rounded-full p-[3.5px] ${chapterRead ? 'bg-zinc-700' : 'bg-hot'}`}>
          <span className="block w-full h-full rounded-full border-[3px] border-zinc-950 overflow-hidden bg-[#FF6A3D]"><Jack face physique={physique} /></span>
        </span>
        <span className={label}>Chapter</span>
      </button>
      {TRACKS.map((t) => {
        const s = tracks?.[t.id]
        return (
          <button key={t.id} onClick={() => onTrack(t.id)} aria-label={`${t.label}: level ${s?.level ?? 1}, form ${s?.form ?? 0}%`} className="tap w-[72px] text-center">
            <span className="relative block w-[70px] h-[70px] mx-auto">
              <svg viewBox="0 0 70 70" aria-hidden="true">
                <circle cx="35" cy="35" r="32" fill="none" className="stroke-line" strokeWidth="5" />
                {s?.form > 0 && <circle cx="35" cy="35" r="32" fill="none" stroke={t.color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${s.form * 2.01} 300`} transform="rotate(-90 35 35)" style={{ transition: 'stroke-dasharray .8s' }} />}
                <circle cx="35" cy="35" r="25" fill={t.color} />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-[22px] font-black" style={{ color: t.on }}>{s?.level ?? '–'}</span>
            </span>
            <span className={label}>{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}
