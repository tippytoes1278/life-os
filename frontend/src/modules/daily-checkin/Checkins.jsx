import { useState, useEffect } from 'react'
import { api } from '../../lib/api'
import Full from '../../components/Full'
import Celebration from '../../components/Celebration'
import CheckinFlow from './CheckinFlow'
import DoneSheet from './DoneSheet'

const SHUTDOWN_MIN = 21 * 60 + 45
const onTime = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() <= SHUTDOWN_MIN }

// Opens the morning or evening check-in: the questions if it isn't done yet, what you said if it is, then the celebration.
export default function Checkins({ kind, onSaved, onClose, onChapter }) {
  const [data, setData] = useState(null) // { done, todos, lastWeight }
  const [error, setError] = useState('')
  const [won, setWon]   = useState(null)

  useEffect(() => {
    setData(null); setWon(null); setError('')
    Promise.all([api('checkins/morning'), api('checkins/evening'), api('checkins')]).then(([morning, evening, all]) => setData({
      done: kind === 'morning' ? morning : evening,
      todos: morning?.todos?.filter(Boolean) || [],
      lastWeight: Number(all.find((e) => e.weight_kg)?.weight_kg) || null,
    })).catch(() => setError("Couldn't load your check-in. Check your connection and try again."))
  }, [kind])

  async function save(body) {
    try { await api(`checkins/${kind}`, { method: 'POST', body }) } catch { return false }
    navigator.vibrate?.([10, 40, 20])
    setWon({ onTime: onTime() }); onSaved()
  }

  if (won && kind === 'morning') return <Celebration kind="morning" title="Workshop is open" text="+1 lifestyle point. Today's chapter is unlocked." button="Read today's chapter" onDone={onChapter} second="Later" onSecond={onClose} />
  if (won) return (
    <Celebration kind="evening" title="Lights are out" button="Good night" onDone={onClose}
      text={won.onTime ? '+2 lifestyle points. Put the phone down. Tomorrow is already unlocked.' : '+1 lifestyle point. Phone down now. Beat 9:45pm tomorrow for the bonus.'} />
  )
  if (data?.done) return <DoneSheet entry={data.done} onClose={onClose} />
  if (data) return <CheckinFlow kind={kind} todos={data.todos} lastWeight={data.lastWeight} onSave={save} onClose={onClose} />
  return (
    <Full label="Check-in" bg={kind === 'morning' ? '#FFC53D' : '#8C4DF0'} color={kind === 'morning' ? '#1B1020' : '#fff'} className="grid place-content-center px-8 text-center" onEscape={onClose}>
      {error && <><p role="alert" className="text-xl font-extrabold">{error}</p><button onClick={onClose} className="chunk chunk-white mt-6 h-14 rounded-2xl">Close</button></>}
    </Full>
  )
}
