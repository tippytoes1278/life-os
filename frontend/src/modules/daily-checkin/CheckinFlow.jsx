import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import Full from '../../components/Full'
import Icon from '../../components/Icon'
import { Mood, Energy, Weight, Moves, Ticks, Wins, Rate, Better } from './steps'

const INK = '#1B1020'
const STEPS = {
  mood:   { title: 'How do you feel?',             bg: '#FFC53D', fg: INK, View: Mood },
  energy: { title: "How's the tank?",              bg: '#3DE0A6', fg: INK, View: Energy },
  weight: { title: 'Weight this morning?',         bg: '#2F5BFF', fg: '#fff', View: Weight, btn: "That's right" },
  moves:  { title: 'Three moves that matter today', bg: '#FF8A5C', fg: INK, View: Moves },
  ticks:  { title: 'Which moves got done?',        bg: '#E0186C', fg: '#fff', View: Ticks },
  wins:   { title: "What was today's win?",        bg: '#8C4DF0', fg: '#fff', View: Wins, ready: (v) => v.wins.some((w) => w?.trim()) },
  rate:   { title: 'Rate the day',                 bg: '#2B1460', fg: '#fff', View: Rate, ready: (v) => v.rating !== null },
  better: { title: 'One thing to do better tomorrow?', bg: '#7B22D9', fg: '#fff', View: Better },
}
const FLOWS = {
  morning: { steps: ['mood', 'energy', 'weight', 'moves'], end: 'Open the workshop', draft: 'draft_morning_checkin', blank: { mood: null, energy: null, todos: ['', '', ''], weight: '' },
    body: (v) => ({ mood: v.mood, energy: v.energy, todos: v.todos.filter((t) => t.trim()), weight_kg: Number(v.weight) || null }) },
  evening: { steps: ['ticks', 'wins', 'rate', 'better'], end: 'Lights out', draft: 'draft_evening_checkin', blank: { checked: [], wins: ['', null, null], rating: null, improvement: '' },
    body: (v) => ({ todos: v.checked, wins: v.wins.filter((w) => w?.trim()), day_rating: v.rating, improvement: v.improvement.trim() || null }) },
  weigh: { steps: ['weight'], end: 'Save weight', blank: { weight: '' }, draft: 'draft_weigh', title: 'Weight now?', body: (v) => ({ weight_kg: Number(v.weight) }) },
}

// One question per full-colour screen. onSave gets the finished answers and returns false if they didn't save.
export default function CheckinFlow({ kind, todos = [], lastWeight, onSave, onClose }) {
  const flow  = FLOWS[kind]
  const steps = flow.steps.filter((s) => s !== 'ticks' || todos.length)
  const { draft, save, clear } = useDraftPersistence(flow.draft, flow.blank)
  const [v, setV]       = useState({ ...flow.blank, ...draft })
  const [i, setI]       = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const id = steps[i], s = STEPS[id], last = i === steps.length - 1
  const start = lastWeight || 65

  useEffect(() => { save(v) }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k, x) => setV((a) => ({ ...a, [k]: x }))

  async function next(skip) {
    let now = v
    if (id === 'weight') {
      now = { ...v, weight: skip === true ? '' : v.weight === '' ? start.toFixed(1) : v.weight }
      if (skip !== true && !(Number(now.weight) >= 30 && Number(now.weight) <= 250)) return setError('Check that number. It should be your weight in kg.')
      setV(now)
    }
    setError('')
    if (!last) return setI(i + 1)
    setBusy(true)
    const ok = await onSave(flow.body(now))
    if (ok === false) { setBusy(false); return setError("That didn't save. Your answers are kept; try again in a moment.") }
    clear()
  }

  const dark = s.fg === '#fff'
  const auto = id === 'mood' || id === 'energy' // tapping an answer moves on by itself
  return (
    <Full label={kind === 'weigh' ? 'Log weight' : `${kind} check-in`} bg={s.bg} color={s.fg} className="flex flex-col" onEscape={onClose}>
      <div className="flex items-center gap-2 pl-2 pr-4" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
        <button onClick={() => { setError(''); i ? setI(i - 1) : onClose() }} aria-label={i ? 'Back' : 'Close'} className="tap w-12 h-12 grid place-items-center"><Icon name={i ? 'back' : 'close'} weight={3} /></button>
        <div role="img" aria-label={`Question ${i + 1} of ${steps.length}`} className="flex-1 flex gap-1.5">
          {steps.map((x, k) => <span key={x} className="flex-1 h-2.5 rounded-full transition-colors" style={{ background: k <= i ? s.fg : dark ? '#FFFFFF4D' : '#1B102033' }} />)}
        </div>
      </div>
      <h2 key={id} className="mt-5 px-[22px] text-[38px] leading-[1.05] font-black animate-page-in">{flow.title || s.title}</h2>
      <div key={`${id}-body`} className="flex-1 flex flex-col justify-center px-5 py-6 animate-page-in"><s.View v={v} set={set} next={next} start={start} todos={todos} /></div>
      {error && <p role="alert" className="mx-5 mb-3 rounded-2xl bg-white text-[#B81C1C] font-bold px-4 py-3">{error}</p>}
      {!auto && (
        <div className="px-5" style={{ paddingBottom: 'calc(26px + env(safe-area-inset-bottom))' }}>
          <button onClick={next} disabled={busy || (s.ready && !s.ready(v))} className="chunk chunk-ink w-full h-[66px] rounded-3xl text-xl">{busy ? 'Saving…' : last ? flow.end : s.btn || 'Next'}</button>
          {id === 'weight' && kind === 'morning' && <button onClick={() => next(true)} className="tap mt-3 w-full h-11 font-extrabold">Skip weight today</button>}
        </div>
      )}
    </Full>
  )
}
