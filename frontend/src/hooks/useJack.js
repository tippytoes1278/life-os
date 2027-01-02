// Jack's renders (made in AvatarStudio), loaded once and shared by every screen that shows him.
import { useEffect, useState } from 'react'
import { api } from '../lib/api'

let renders = null
let style = null // how his picture was drawn: 'cartoon' or 'realistic'
let turn = null // his back and sides { back, left, right }, once he has accepted them
let loading = null
const listeners = new Set()

export function loadRenders() {
  loading = api('avatar').then((d) => { renders = d?.renders || []; style = d?.style || null; turn = d?.turn || null; listeners.forEach((fn) => fn(renders)) }).catch(() => { loading = null })
  return loading
}

export function useRenders() {
  const [r, setR] = useState(renders)
  useEffect(() => {
    listeners.add(setR); setR(renders)
    if (!loading) loadRenders()
    return () => listeners.delete(setR)
  }, [])
  return r || []
}

export const lookStyle = () => style
export const lookTurn = () => turn || {}

// The render closest to Jack's current body; the master if there are no body renders yet
export function useLook(p) {
  const list = useRenders()
  const body = list.filter((r) => r.kind === 'body' && r.url)
  const gap = (r) => (r.muscle - p.muscle) ** 2 + (r.fat - p.fat) ** 2
  if (body.length && p) return body.reduce((a, b) => (gap(b) < gap(a) ? b : a))
  return list.find((r) => r.kind === 'master' && r.url) || null
}
