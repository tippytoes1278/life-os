import { useState } from 'react'
import { api } from '../../lib/api'
import { localDateStr } from '../../lib/date'
import { readSchedule } from '../../lib/schedule'
import { quiet } from '../../lib/plan'
import { MEAL_PLAN } from '../../data/mealTemplates'

// Today's talk with Jack. Kept on this device until tomorrow; the server never stores it.
const KEY = 'jack_chat'
function saved() {
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d?.date === localDateStr() ? d.lines : [] } catch { return [] }
}
const context = () => ({
  exercises: readSchedule().plan.exercises.map((e) => e.name),
  swaps: MEAL_PLAN.filter((m) => m.swap).map((m) => quiet() ? `${m.swap.name} in place of ${m.name}` : `${m.swap.name} (${m.swap.calories} kcal, ${m.swap.protein} g protein) in place of ${m.name}`),
})

export function useJackChat() {
  const [lines, setLines] = useState(saved)
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState('')
  const keep = (next) => { setLines(next); try { localStorage.setItem(KEY, JSON.stringify({ date: localDateStr(), lines: next.slice(-30) })) } catch { /* private mode */ } }

  async function ask(text) {
    const message = text.trim()
    if (!message || busy) return false
    const before = lines
    setLines([...before, { from: 'you', text: message }]); setBusy(true); setError('')
    try {
      const { reply, card } = await api('story/chat', { method: 'POST', body: { message, history: before.slice(-10).map(({ from, text }) => ({ from, text })), context: context() } })
      keep([...before, { from: 'you', text: message }, { from: 'jack', text: reply, ...(card && { card }) }])
      setBusy(false)
      return true
    } catch {
      setLines(before); setBusy(false); setError("Jack couldn't answer. Check your connection and send it again.")
      return false
    }
  }
  // What became of a suggested change, kept with the line it came in. Only the newest one can be undone.
  const mark = (i, state) => keep(lines.map((l, k) => (!l.card ? l : k === i ? { ...l, card: { ...l.card, state, latest: state === 'changed' } } : { ...l, card: { ...l.card, latest: false } })))
  return { mark, lines, busy, error, ask }
}
