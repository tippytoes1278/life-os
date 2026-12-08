// Five big targets. The chosen one grows and lights in the track colour; the rest step back.
export default function ScaleDial({ title, hint, faces, words, value, onChange, color = '#8470FF' }) {
  return (
    <fieldset className="space-y-3">
      <legend className="flex w-full items-baseline justify-between">
        <span className="text-lg font-bold text-zinc-50">{title}</span>
        <span className="text-sm text-zinc-400 h-5">{value ? words[value - 1] : hint}</span>
      </legend>
      <div className="grid grid-cols-5 gap-2">
        {faces.map((face, i) => {
          const n = i + 1
          const on = value === n
          return (
            <button key={n} type="button" aria-label={`${title} ${n} of 5: ${words[i]}`} aria-pressed={on}
              onClick={() => { navigator.vibrate?.(6); onChange(n) }}
              className={`aspect-square rounded-2xl grid place-items-center text-[28px] transition-all duration-200 ease-[cubic-bezier(.2,.9,.3,1.4)] ${
                on ? 'scale-110' : value ? 'opacity-40 scale-95' : 'bg-zinc-900 hover:bg-zinc-800'}`}
              style={on ? { background: `${color}33`, boxShadow: `inset 0 0 0 2px ${color}` } : undefined}>
              {face}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
