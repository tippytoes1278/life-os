// Jack's review of the newest photo set: load it, ask for it, answer his suggestions
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'

const ALL = ['front', 'side', 'back']
const complete = (d) => !!d?.waiting && ALL.every((t) => d.set?.poses.includes(t))

export function useReview() {
  const [data, setData] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), working = useRef(false)
  const load = useCallback(() => api('body/review').then((d) => { setData(d); return d }), [])
  useEffect(() => { load().catch(() => setError("Jack's review couldn't load. Check your connection and open this again.")) }, [load])

  async function run() {
    if (working.current) return
    working.current = true; setBusy(true); setError('')
    try { await api('body/review', { method: 'POST' }); await load() } catch (e) {
      // the phone may have slept while Jack was still looking: his review can be there anyway
      const d = await load().catch(() => null)
      if (!d || d.waiting) setError(/Server error|fetch|network|load/i.test(e.message) ? 'Jack couldn’t finish the review. Try again in a moment.' : e.message)
    }
    working.current = false; setBusy(false)
  }
  // after the camera or the tape: Jack looks by himself once all three photos are in
  const refresh = async (auto) => { const d = await load().catch(() => null); if (auto && complete(d)) run() }
  const answer = async (item, value) => {
    setError('')
    try { const review = await api('body/review/answer', { method: 'POST', body: { id: data.review.id, item, answer: value } }); setData((d) => ({ ...d, review })) } catch { setError("That didn't save. Try again.") }
  }
  const first = async (date) => {
    setError('')
    try { await api('body/review/first', { method: 'POST', body: { date } }); await load(); return true } catch (e) { setError(e.message); return false }
  }
  return { data, busy, error, run, refresh, answer, first }
}
