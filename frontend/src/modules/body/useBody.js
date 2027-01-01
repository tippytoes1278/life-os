import { useState, useEffect, useCallback } from 'react'
import { api } from '../../lib/api'
import { dayNotes, setsByMuscle } from './model'

// Everything the Today screen draws that isn't food or habits
export function useBody() {
  const [jack, setJack]   = useState(null)
  const [logs, setLogs]   = useState({ checkins: [], fitness: [], history: {} })
  const [error, setError] = useState('')

  const loadJack = useCallback(() => api('story/jack').then((d) => { setJack(d); setError('') })
    .catch(() => setError("Jack couldn't load. Your logs are safe; check your connection and reopen the app.")), [])
  const loadLogs = useCallback(() => Promise.all([api('checkins').catch(() => []), api('fitness?limit=60').catch(() => []), api('fitness/history').catch(() => ({}))])
    .then(([checkins, fitness, history]) => setLogs({ checkins: checkins || [], fitness: fitness || [], history: history || {} })), [])
  const load = useCallback(() => { loadJack(); loadLogs() }, [loadJack, loadLogs])
  useEffect(() => { load() }, [load])

  return { jack, error, load, loadJack, history: logs.history, notes: dayNotes(logs.checkins), sets: setsByMuscle(logs.fitness),
    kg: logs.checkins.filter((c) => c.weight_kg != null).slice(0, 14).map((c) => Number(c.weight_kg)).reverse() }
}
