import { useState, useEffect } from 'react'
import { api } from '../../lib/api'
import { localDateStr } from '../../lib/date'

const shape = (row) => ({ ...row, completedDates: (row.habit_completions || []).map((c) => c.completed_date) })

export function useHabits() {
  const [habits, setHabits]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    api('habits').then((rows) => setHabits(rows.map(shape))).catch(() => setError("Habits couldn't load. Check your connection.")).finally(() => setLoading(false))
  }, [])

  async function add(name) {
    try { const row = await api('habits', { method: 'POST', body: { name } }); setHabits((p) => [...p, shape(row)]); setError(''); return true }
    catch { setError("That habit didn't save. Try again in a moment."); return false }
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
  const today = localDateStr()
  return { habits, loading, error, add, toggle, remove, done: habits.map((h) => h.completedDates.includes(today)) }
}
