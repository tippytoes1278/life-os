import { setVerdict } from './progress'

const MARK = { pb: ['🏆', 'text-business'], up: ['↑', 'text-lifestyle'], same: ['→', 'text-zinc-400'], down: ['↓', 'text-red-300'], new: ['✦', 'text-gym'] }

function Stepper({ label, value, step, onChange, suffix }) {
  const n = Number(value) || 0
  const set = (v) => { navigator.vibrate?.(4); onChange(String(Math.max(0, +(v).toFixed(2)))) }
  return (
    <div className="flex items-center rounded-2xl bg-zinc-950/60">
      <button type="button" aria-label={`Less ${label}`} onClick={() => set(n - step)} className="w-9 h-14 shrink-0 text-xl font-bold text-zinc-400 active:text-zinc-50">−</button>
      <label className="flex-1 min-w-0 text-center">
        <span className="sr-only">{label}</span>
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          className="w-full bg-transparent text-center text-2xl font-extrabold tabular-nums text-zinc-50 focus:outline-none" />
        <span className="block -mt-1 text-[11px] text-zinc-500">{suffix}</span>
      </label>
      <button type="button" aria-label={`More ${label}`} onClick={() => set(n + step)} className="w-9 h-14 shrink-0 text-xl font-bold text-zinc-400 active:text-zinc-50">+</button>
    </div>
  )
}

export default function SetRow({ n, set, lastSet, history, onChange, onDone }) {
  const verdict = set.done ? setVerdict(set, lastSet, history) : null
  const pb = verdict === 'pb'
  return (
    <div className={`rounded-[22px] p-2 transition-all duration-300 ${pb ? 'bg-business/20 ring-2 ring-business' : set.done ? 'bg-gym/15' : 'bg-zinc-900'}`}>
      <div className="flex items-center justify-between px-2 pt-1 pb-2 text-xs">
        <span className="font-bold text-zinc-300">Set {n}</span>
        <span className="text-zinc-500">{lastSet ? `Last: ${lastSet.reps ?? '–'} × ${lastSet.weight_kg ?? 0} kg` : 'First time'}
          {verdict && <span className={`ml-2 font-bold ${MARK[verdict][1]}`}>{MARK[verdict][0]}{pb && ' New best'}</span>}</span>
      </div>
      <div className="grid grid-cols-[0.85fr_1.15fr_auto] gap-2">
        <Stepper label="reps" value={set.reps} step={1} suffix="reps" onChange={(v) => onChange({ ...set, reps: v })} />
        <Stepper label="weight" value={set.weight_kg} step={2.5} suffix="kg" onChange={(v) => onChange({ ...set, weight_kg: v })} />
        <button type="button" aria-pressed={!!set.done} aria-label={set.done ? `Set ${n} done, tap to undo` : `Mark set ${n} done`}
          onClick={() => { navigator.vibrate?.(set.done ? 4 : [8, 30, 12]); onDone(!set.done) }}
          className={`w-14 rounded-2xl grid place-items-center text-2xl font-black transition-all duration-200 ${
            set.done ? (pb ? 'bg-business text-zinc-950' : 'bg-gym text-white') + ' scale-100' : 'border-2 border-dashed border-zinc-600 text-zinc-600 active:scale-90'}`}>
          ✓
        </button>
      </div>
    </div>
  )
}
