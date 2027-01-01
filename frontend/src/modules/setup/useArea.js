import { useState, useEffect } from 'react'
import { api } from '../../lib/api'
import { getPlan } from '../../lib/plan'

// The three daily steps of someone's own third area. null for the owner, whose third track is Business.
export function useArea(onChange) {
  const area = getPlan().area
  const [done, setDone] = useState([]), [week, setWeek] = useState([]), [error, setError] = useState('')
  const has = !!area
  useEffect(() => { if (has) api('setup/area').then((d) => { setDone(d.today); setWeek(d.week) }).catch(() => setError(`${area.label} couldn’t load. Check your connection and reopen the app.`)) }, [has]) // eslint-disable-line react-hooks/exhaustive-deps
  async function toggle(i) {
    const before = done, next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i].sort()
    setDone(next); setError(''); navigator.vibrate?.(8)
    try { await api('setup/area', { method: 'PUT', body: { done: next } }); onChange?.() } catch { setDone(before); setError('That didn’t save. Check your connection and tap it again.') }
  }
  return area ? { ...area, done, week, error, toggle } : null
}
