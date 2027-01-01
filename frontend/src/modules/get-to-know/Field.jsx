import { toggle } from './questions'

const pickStyle = (on) => (on ? 'bg-pink text-white' : 'bg-tint text-zinc-50')
const stepBtn = 'w-[52px] h-[52px] rounded-[18px] bg-card text-2xl font-black text-zinc-50 active:scale-90 transition disabled:opacity-40'
const tap = () => navigator.vibrate?.(6)

function Chips({ field, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {field.items.map((item) => (
        <button key={item} type="button" aria-pressed={!!value?.includes(item)} onClick={() => { tap(); onChange(toggle(field, value, item)) }}
          className={`tap h-[48px] px-[18px] rounded-full text-base font-extrabold ${pickStyle(value?.includes(item))}`}>{item}</button>
      ))}
    </div>
  )
}

function Cards({ field, value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {field.items.map((item, i) => {
        const on = !!value?.includes(item)
        return (
          <button key={item} type="button" aria-pressed={on} onClick={() => { tap(); onChange(toggle(field, value, item)) }}
            className={`h-[84px] px-3.5 py-3 tap rounded-[24px] flex flex-col justify-end text-left transition-colors ${pickStyle(on)}`}>
            <span className="text-[17px] leading-tight font-black">{item}</span>
            <span className={`text-sm ${on ? 'text-white' : 'text-zinc-400'}`}>{field.subs[i]}</span>
          </button>
        )
      })}
    </div>
  )
}

function Step({ field, value, answers, onChange }) {
  const v = value ?? answers[field.startAt] ?? field.start
  const move = (d) => { tap(); onChange(Math.min(field.max, Math.max(field.min, v + d))) }
  return (
    <div className="flex items-center justify-between rounded-[24px] bg-tint p-2">
      <button type="button" aria-label={`${field.label}: less`} disabled={v <= field.min} onClick={() => move(-field.by)} className={stepBtn}>−</button>
      {value == null
        ? <button type="button" onClick={() => onChange(v)} className="h-[52px] px-3 font-bold text-pink">Tap to set</button>
        : <p aria-live="polite" className="text-[30px] font-extrabold tabular-nums text-zinc-50">{v} <span className="text-base font-medium text-zinc-300">{field.unit}</span></p>}
      <button type="button" aria-label={`${field.label}: more`} disabled={v >= field.max} onClick={() => move(field.by)} className={stepBtn}>+</button>
    </div>
  )
}

function Dial({ field, value, onChange }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {field.words.map((w, i) => (
        <button key={w} type="button" aria-label={`${field.label} ${i + 1} of 5: ${w}`} aria-pressed={value === i + 1} onClick={() => { tap(); onChange(i + 1) }}
          className={`tap h-[64px] rounded-[20px] text-xl font-black transition-colors ${pickStyle(value === i + 1)}`}>{i + 1}</button>
      ))}
    </div>
  )
}

function Text({ field, value, onChange }) {
  return (
    <textarea aria-label={field.label} rows={field.rows} maxLength={600} value={value || ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)}
      className="block w-full resize-none rounded-[22px] bg-tint border-2 border-transparent px-4 py-3.5 text-[17px] leading-normal text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-pink" />
  )
}

const KINDS = { chips: Chips, cards: Cards, step: Step, dial: Dial, text: Text }

export default function Field({ field, value, answers, onChange }) {
  const Kind = KINDS[field.kind]
  return (
    <div role="group" aria-label={field.label} className="space-y-2.5">
      {!field.quiet && (
        <p className="text-[15px] font-extrabold text-zinc-300">{field.labelFor?.(answers) ?? field.label}{field.kind === 'dial' && value ? `: ${field.words[value - 1].toLowerCase()}` : ''}</p>
      )}
      <Kind field={field} value={value} answers={answers} onChange={onChange} />
    </div>
  )
}
