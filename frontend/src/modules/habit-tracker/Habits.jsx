import { useState, useEffect } from 'react'
import { api } from '../../lib/api'
import { localDateStr } from '../../lib/date'
import HabitRow from './HabitRow'

const shape = (row) => ({ ...row, completedDates: (row.habit_completions || []).map((c) => c.completed_date) })

export default function Habits() {
  const [habits, setHabits]   = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [name, setName]       = useState('')
  const [error, setError]     = useState('')

  useEffect(() => {
    api('habits').then((rows) => setHabits(rows.map(shape))).catch(() => setError("Habits couldn't load. Check your connection.")).finally(() => setLoading(false))
  }, [])

  async function add(e) {
    e.preventDefault()
    if (!name.trim()) return
    try { const row = await api('habits', { method: 'POST', body: { name: name.trim() } }); setHabits((p) => [...p, shape(row)]); setName(''); setEditing(false); setError('') }
    catch { setError("That habit didn't save. Try again in a moment.") }
  }

  function toggle(id) {
    const today = localDateStr()
    const habit = habits.find((h) => h.id === id)
    const done  = habit.completedDates.includes(today)
    const put = (h) => setHabits((p) => p.map((x) => (x.id === id ? h : x)))
    put({ ...habit, completedDates: done ? habit.completedDates.filter((d) => d !== today) : [...habit.completedDates, today] })
    const call = done ? api(`habits/${id}/completions/${today}`, { method: 'DELETE' }) : api(`habits/${id}/completions`, { method: 'POST', body: { date: today } })
    call.catch(() => { put(habit); setError("That tick didn't save. Try again in a moment.") }) // put it back
  }

  async function remove(habit) {
    if (!window.confirm(`Delete "${habit.name}" and its history?`)) return
    try { await api(`habits/${habit.id}`, { method: 'DELETE' }); setHabits((p) => p.filter((h) => h.id !== habit.id)) }
    catch { setError("Couldn't delete that. Try again in a moment.") }
  }

  const open = editing || (!loading && !habits.length)
  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="head">Habits</h2>
        {habits.length > 0 && <button onClick={() => setEditing(!editing)} className="tap h-11 px-2 mb-1 font-extrabold text-pink">{editing ? 'Done' : 'Edit'}</button>}
      </div>
      {error && <p role="alert" className="alert mb-2.5">{error}</p>}
      {loading ? <div className="h-[72px] rounded-3xl bg-tint animate-pulse" /> : (
        <div className="flex flex-col gap-2.5">
          {habits.map((h, i) => <HabitRow key={h.id} habit={h} index={i} editing={editing} onToggle={toggle} onDelete={remove} />)}
          {!habits.length && <p className="px-1 text-zinc-400">Pick one small thing you want to do most days.</p>}
          {open && (
            <form onSubmit={add} className="flex gap-2.5">
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Read 10 pages" aria-label="New habit" className="field flex-1 min-w-0" />
              <button type="submit" disabled={!name.trim()} className="chunk chunk-pink h-[54px] px-6 rounded-2xl">Add</button>
            </form>
          )}
        </div>
      )}
    </section>
  )
}
