import { FEELS } from '../../data/exerciseGuide'

export default function FeelPicker({ value, onPick, name }) {
  const ask = name ? `How did ${name} feel?` : 'How did it feel?'
  return (
    <div className="pt-4">
      <p className="px-1 pb-2 text-[13px] font-extrabold text-zinc-50">{ask}</p>
      <div role="radiogroup" aria-label={ask} className="grid grid-cols-5 gap-1.5">
        {FEELS.map((f, i) => (
          <button key={f.word} role="radio" aria-checked={value === i + 1} onClick={() => { navigator.vibrate?.(8); onPick(i + 1) }}
            className={`tap h-12 rounded-[17px] text-[13px] font-extrabold ${value === i + 1 ? 'text-ink' : 'bg-tint text-zinc-50'}`} style={value === i + 1 ? { background: f.color } : undefined}>{f.word}</button>
        ))}
      </div>
    </div>
  )
}
