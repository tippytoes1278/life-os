import Icon from '../../components/Icon'

function Stepper({ label, unit, value, step, min = 0, onChange }) {
  const n = Number(value) || 0
  const set = (v) => { navigator.vibrate?.(4); onChange(String(Math.max(min, +v.toFixed(2)))) }
  return (
    <div className="flex items-center h-[62px] rounded-[18px] bg-white text-ink">
      <button type="button" aria-label={`Less ${label}`} onClick={() => set(n - step)} className="tap w-10 h-full shrink-0 text-[26px] font-black">−</button>
      <label className="flex-1 min-w-0 text-center">
        <span className="sr-only">{label}</span>
        <input inputMode="decimal" value={value} placeholder="?" onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          className="w-full bg-transparent text-center text-2xl leading-none font-black tabular-nums text-ink placeholder:text-ink focus:outline-none" />
        <span className="block mt-0.5 text-[13px] leading-none font-bold text-[#625A6B]">{unit}</span>
      </label>
      <button type="button" aria-label={`More ${label}`} onClick={() => set(n + step)} className="tap w-10 h-full shrink-0 text-[26px] font-black">+</button>
    </div>
  )
}

const MARK = { pb: 'New best', up: 'Up on last time' }

// One set (or drop set): the one to do now is open to edit, the others are a single line
export default function SetLine({ n, set, drop, active, verdict, step, onChange, onUndo, onRemove }) {
  const line = `${Number(set.weight_kg) > 0 ? `${set.weight_kg} kg × ` : ''}${set.reps || '?'}${Number(set.weight_kg) > 0 ? '' : ' reps'}`
  const tag = <span className={`w-7 shrink-0 font-black ${drop ? 'text-sm' : 'text-xl'}`}>{drop ? 'Drop' : n}</span>
  if (active) {
    return (
      <div className="grid grid-cols-[38px_minmax(0,1fr)_minmax(0,1fr)] items-center gap-1.5 rounded-3xl bg-gym text-white p-2">
        {drop ? <button type="button" onClick={onRemove} aria-label="Remove this drop set" className="tap h-full text-[13px] leading-tight font-black">Drop ✕</button>
          : <span className="text-center text-[28px] font-black">{n}</span>}
        <Stepper label="weight" unit="kg" value={set.weight_kg} step={step} onChange={(v) => onChange({ weight_kg: v })} />
        <Stepper label="reps" unit="reps" value={set.reps} step={1} min={1} onChange={(v) => onChange({ reps: v })} />
      </div>
    )
  }
  if (!set.done) return <div className="h-[50px] rounded-[20px] bg-tint px-5 flex items-center gap-3 text-zinc-50">{tag}<span className="text-[17px] font-extrabold text-zinc-400">{line}</span></div>
  return (
    <button type="button" onClick={onUndo} aria-label={`Undo ${drop ? 'this drop set' : `set ${n}`}`} className={`tap w-full h-[50px] rounded-[20px] pl-5 pr-2.5 flex items-center gap-3 text-left text-zinc-50 ${verdict === 'pb' ? 'bg-sun/40' : 'bg-gym/15'}`}>
      {tag}<span className="flex-1 text-[17px] font-extrabold">{line}</span>
      {MARK[verdict] && <span className={`text-sm font-extrabold ${verdict === 'pb' ? 'text-business' : 'text-lifestyle'}`}>{MARK[verdict]}</span>}
      <span className="w-[30px] h-[30px] shrink-0 rounded-full bg-gym text-white grid place-items-center animate-pop"><Icon name="check" className="w-[17px] h-[17px]" weight={4} /></span>
    </button>
  )
}
