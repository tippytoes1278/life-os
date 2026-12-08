const TRACKS = [
  { id: 'gym',       label: 'Gym',       color: 'bg-blue-500' },
  { id: 'business',  label: 'Business',  color: 'bg-amber-400' },
  { id: 'lifestyle', label: 'Lifestyle', color: 'bg-violet-500' },
]

// Level only ever goes up. Form (last 14 days) rises and falls.
export default function TrackBars({ tracks }) {
  return (
    <div className="space-y-3">
      {TRACKS.map(({ id, label, color }) => {
        const t = tracks?.[id] || { level: 1, progress: 0, form: 0 }
        return (
          <div key={id}>
            <div className="flex items-baseline justify-between text-xs mb-1">
              <span className="font-semibold text-zinc-200">{label} <span className="text-zinc-500 font-normal">Lv {t.level}</span></span>
              <span className="text-zinc-500">Form {t.form}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div className={`h-full ${color} transition-all duration-700`} style={{ width: `${t.form}%` }} />
            </div>
            <div className="h-0.5 mt-1 rounded-full bg-zinc-900 overflow-hidden">
              <div className="h-full bg-zinc-500" style={{ width: `${t.progress}%` }} title="Progress to next level" />
            </div>
          </div>
        )
      })}
    </div>
  )
}
