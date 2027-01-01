import { useState } from 'react'
import HabitRow from './HabitRow'

// The habit list inside Jack's hand: tick, add, remove. `h` comes from useHabits().
export default function Habits({ h }) {
  const [editing, setEditing] = useState(false)
  const [name, setName]       = useState('')
  const open = editing || (!h.loading && !h.habits.length)

  async function add(e) {
    e.preventDefault()
    if (name.trim() && await h.add(name.trim())) { setName(''); setEditing(false) }
  }
  return (
    <div>
      {h.error && <p role="alert" className="alert mb-2">{h.error}</p>}
      {h.habits.map((x) => <HabitRow key={x.id} habit={x} editing={editing} onToggle={h.toggle} onDelete={h.remove} />)}
      {!h.loading && !h.habits.length && <p className="pb-2 text-zinc-400">Pick one small thing you want to do most days.</p>}
      {open && (
        <form onSubmit={add} className="flex gap-2 pt-1.5">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Read 10 pages" aria-label="New habit" className="field !bg-card !py-2 flex-1 min-w-0" />
          <button type="submit" disabled={!name.trim()} className="chunk chunk-acc h-11 px-5 rounded-2xl">Add</button>
        </form>
      )}
      {h.habits.length > 0 && <button onClick={() => setEditing(!editing)} className="tap h-10 pt-1 font-bold text-acc">{editing ? 'Done' : 'Add or remove'}</button>}
    </div>
  )
}
