import { setVerdict } from './progress'

const MARK = { pb: ['🏆', 'text-business'], up: ['↑', 'text-lifestyle'], same: ['→', 'text-zinc-400'], down: ['↓', 'text-red-300'], new: ['✦', 'text-gym'] }

function Stepper({ label, value, step, onChange, suffix, small }) {
  const n = Number(value) || 0
  const set = (v) => { navigator.vibrate?.(4); onChange(String(Math.max(0, +(v).toFixed(2)))) }
  return (
    <div className="flex items-center rounded-2xl bg-zinc-950/60">
      <button type="button" aria-label={`Less ${label}`} onClick={() => set(n - step)} className={`w-9 ${small ? 'h-11' : 'h-14'} shrink-0 text-xl font-bold text-zinc-400 active:text-zinc-50`}>−</button>
      <label className="flex-1 min-w-0 text-center">
        <span className="sr-only">{label}</span>
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          className={`w-full bg-transparent text-center ${small ? 'text-lg' : 'text-2xl'} font-extrabold tabular-nums text-zinc-50 focus:outline-none`} />
        {!small && <span className="block -mt-1 text-[11px] text-zinc-500">{suffix}</span>}
      </label>
      <button type="button" aria-label={`More ${label}`} onClick={() => set(n + step)} className={`w-9 ${small ? 'h-11' : 'h-14'} shrink-0 text-xl font-bold text-zinc-400 active:text-zinc-50`}>+</button>
    </div>
  )
}

const Check = ({ done, pb, small, label, onClick }) => (
  <button type="button" aria-pressed={!!done} aria-label={label} onClick={onClick}
    className={`${small ? 'w-12' : 'w-14'} rounded-2xl grid place-items-center ${small ? 'text-xl' : 'text-2xl'} font-black transition-all duration-200 ${
      done ? (pb ? 'bg-business text-zinc-950' : 'bg-gym text-white') : 'border-2 border-dashed border-zinc-600 text-zinc-600 active:scale-90'}`}>✓</button>
)

const allDone = (s) => s.done && (s.drops || []).every((d) => d.done)

// One working set, plus any drop sets hanging off it. onComplete fires when the whole chain is done.
export default function SetRow({ n, set, lastSet, history, onChange, onComplete, tag }) {
  const verdict = set.done ? setVerdict(set, lastSet, history) : null
  const pb = verdict === 'pb'
  const drops = set.drops || []

  function update(next) {
    const was = allDone(set)
    onChange(next)
    if (!was && allDone(next)) onComplete?.()
  }
  function addDrop() {
    const prev = drops[drops.length - 1] || set
    const w = Math.max(0, Math.round(((Number(prev.weight_kg) || 0) * 0.8) / 2.5) * 2.5)
    update({ ...set, drops: [...drops, { reps: prev.reps, weight_kg: String(w), done: false }] })
  }
  const setDrop = (i, d) => update({ ...set, drops: drops.map((x, j) => (j === i ? d : x)) })

  return (
    <div className={`rounded-[22px] p-2 transition-all duration-300 ${pb ? 'bg-business/20 ring-2 ring-business' : allDone(set) ? 'bg-gym/15' : 'bg-zinc-900'}`}>
      <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-2 text-xs">
        <span className="font-bold text-zinc-300">{tag && <span className="mr-1.5 rounded-md bg-zinc-800 px-1.5 py-0.5 text-violet-300">{tag}</span>}Set {n}</span>
        <span className="text-zinc-500 truncate">{lastSet ? (Number(lastSet.weight_kg) > 0 ? `Last: ${lastSet.reps ?? '–'} × ${lastSet.weight_kg} kg` : `Last: ${lastSet.reps ?? '–'} reps`) : 'First time'}
          {verdict && <span className={`ml-2 font-bold ${MARK[verdict][1]}`}>{MARK[verdict][0]}{pb && ' New best'}</span>}</span>
      </div>
      <div className="grid grid-cols-[0.85fr_1.15fr_auto] gap-2">
        <Stepper label="reps" value={set.reps} step={1} suffix="reps" onChange={(v) => update({ ...set, reps: v })} />
        <Stepper label="weight" value={set.weight_kg} step={2.5} suffix="kg" onChange={(v) => update({ ...set, weight_kg: v })} />
        <Check done={set.done} pb={pb} label={set.done ? `Set ${n} done, tap to undo` : `Mark set ${n} done`}
          onClick={() => { navigator.vibrate?.(set.done ? 4 : [8, 30, 12]); update({ ...set, done: !set.done }) }} />
      </div>

      {drops.map((d, i) => (
        <div key={i} className="mt-2 grid grid-cols-[auto_0.85fr_1.15fr_auto] gap-2 items-center">
          <button type="button" onClick={() => update({ ...set, drops: drops.filter((_, j) => j !== i) })} aria-label={`Remove drop ${i + 1}`}
            className="w-8 text-center text-[11px] font-bold leading-tight text-red-300/80">↘<br />{i + 1}</button>
          <Stepper small label={`drop ${i + 1} reps`} value={d.reps} step={1} onChange={(v) => setDrop(i, { ...d, reps: v })} />
          <Stepper small label={`drop ${i + 1} weight`} value={d.weight_kg} step={2.5} onChange={(v) => setDrop(i, { ...d, weight_kg: v })} />
          <Check small done={d.done} label={d.done ? `Drop ${i + 1} done, tap to undo` : `Mark drop ${i + 1} done`}
            onClick={() => { navigator.vibrate?.(d.done ? 4 : 8); setDrop(i, { ...d, done: !d.done }) }} />
        </div>
      ))}
      <button type="button" onClick={addDrop} className="mt-2 ml-2 mb-0.5 text-xs font-bold text-red-300/90">+ Drop set</button>
    </div>
  )
}
