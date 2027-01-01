// His get-to-know-you answers, shared by every screen that uses them. Kept in memory only.
import { useEffect, useState } from 'react'
import { api } from './api'

let current = null // { answers, completed }, null until loaded
const listeners = new Set()
const set = (p) => { current = p; listeners.forEach((fn) => fn(p)) }

export const loadProfile = () => api('profile').then(set).catch(() => {})
export const saveProfile = (answers) => api('profile', { method: 'PUT', body: { answers } }).then(set)

export function useProfile() {
  const [p, setP] = useState(current)
  useEffect(() => { listeners.add(setP); setP(current); return () => listeners.delete(setP) }, [])
  return p
}
