import { useState, useMemo } from 'react'
import { useExerciseDb, searchExercises, exerciseHow, imgUrl, MUSCLES, EQUIPMENT } from '../../hooks/useExerciseDb'

function Chips({ options, value, onChange, label }) {
  return (
    <div className="-mx-5 px-5 flex gap-2 overflow-x-auto [scrollbar-width:none]" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(value === o ? null : o)}
          className={`shrink-0 h-8 px-3.5 rounded-full text-sm font-semibold ${value === o ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}>{o}</button>
      ))}
    </div>
  )
}

function Row({ e, onPick }) {
  const [how, setHow] = useState(null)
  const [open, setOpen] = useState(false)
  async function toggle() { if (!how) setHow(await exerciseHow(e.id)); setOpen(!open) }
  return (
    <li className="rounded-2xl bg-zinc-950/50">
      <div className="flex items-center gap-3 p-2 pr-1">
        <button type="button" onClick={() => onPick(e.name)} className="flex flex-1 items-center gap-3 text-left min-w-0">
          {e.img ? <img src={imgUrl(e.img)} alt="" loading="lazy" className="w-14 h-14 rounded-xl object-cover bg-zinc-800 shrink-0" />
            : <span className="w-14 h-14 rounded-xl bg-zinc-800 shrink-0 grid place-items-center text-xl">🏋️</span>}
          <span className="min-w-0">
            <span className="block font-semibold text-zinc-100 truncate">{e.name}</span>
            <span className="block text-xs text-zinc-400 capitalize truncate">{[e.mus[0], e.eq].filter(Boolean).join(' · ')}</span>
          </span>
        </button>
        {e.id && <button type="button" onClick={toggle} aria-expanded={open} className="h-10 px-3 rounded-full text-sm font-semibold text-violet-300">{open ? 'Hide' : 'How'}</button>}
      </div>
      {open && how && (
        <div className="px-3 pb-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">{how.imgs.slice(0, 2).map((p) => <img key={p} src={imgUrl(p)} alt="" className="rounded-xl w-full aspect-[4/3] object-cover bg-zinc-800" />)}</div>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-zinc-300">{how.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
      )}
    </li>
  )
}

// Search the exercise library (880 moves) plus your own exercises; tap to add
export default function ExercisePicker({ mine = [], exclude = [], onPick, onClose }) {
  const db = useExerciseDb()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState(null)
  const [equip, setEquip] = useState(null)
  const results = useMemo(() => (db ? searchExercises(db, q, muscle, equip).filter((e) => !exclude.includes(e.name)) : []), [db, q, muscle, equip, exclude])
  const own = mine.filter((n) => !exclude.includes(n) && n.toLowerCase().includes(q.toLowerCase())).slice(0, 8)

  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label="Add an exercise">
      <button aria-label="Close" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto h-[88dvh] flex flex-col rounded-t-[28px] bg-zinc-900 border-t border-white/10 animate-sheet-up">
        <div className="p-5 pb-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-zinc-50">Add exercise</h2>
            <button onClick={onClose} className="h-10 px-3 rounded-full text-sm font-semibold text-zinc-400 hover:bg-zinc-800">Close</button>
          </div>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 880 exercises, e.g. incline db press"
            className="w-full rounded-2xl bg-zinc-950/60 border border-white/5 focus:border-gym/60 px-4 py-3.5 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none" />
          <Chips label="Muscle" options={Object.keys(MUSCLES)} value={muscle} onChange={setMuscle} />
          <Chips label="Equipment" options={Object.keys(EQUIPMENT)} value={equip} onChange={setEquip} />
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-10 space-y-4">
          {q.trim() && !own.includes(q.trim()) && (
            <button onClick={() => onPick(q.trim())} className="w-full text-left rounded-2xl border border-dashed border-gym/50 px-4 py-3 text-sm text-zinc-200">
              Add "<span className="font-bold">{q.trim()}</span>" as your own exercise
            </button>
          )}
          {own.length > 0 && !muscle && !equip && (
            <section><h3 className="text-sm font-bold text-zinc-400 mb-2">Yours</h3>
              <ul className="space-y-2">{own.map((n) => <Row key={n} e={{ name: n, mus: [], eq: 'from your plans' }} onPick={onPick} />)}</ul></section>
          )}
          <section>
            <h3 className="text-sm font-bold text-zinc-400 mb-2">{db ? `Library · ${results.length === 60 ? '60+' : results.length} matches` : 'Loading library…'}</h3>
            <ul className="space-y-2">{results.map((e) => <Row key={e.id} e={e} onPick={onPick} />)}</ul>
          </section>
          <p className="text-xs text-zinc-500">Exercise library: free-exercise-db (public domain).</p>
        </div>
      </div>
    </div>
  )
}
