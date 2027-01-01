import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import Full from '../../components/Full'
import Icon from '../../components/Icon'
import Jack from '../../components/Jack'
import { useFigure } from '../grow/JackFigure'
import { place } from '../../lib/jack/figure'
import { getPlan, quiet } from '../../lib/plan'
import { Mood, Energy, Weight, Moves, Ticks, Wins, Rate, Better } from './steps'

const STEPS = {
  mood:   { title: 'How do you feel?', View: Mood },
  energy: { title: "How's the tank?", View: Energy },
  weight: { title: 'Weight this morning?', View: Weight, btn: "That's right" },
  moves:  { title: 'Three moves that matter today', View: Moves },
  ticks:  { title: 'Which moves got done?', View: Ticks },
  wins:   { title: "What was today's win?", View: Wins, ready: (v) => v.wins.some((w) => w?.trim()) },
  rate:   { title: 'Rate the day', View: Rate, ready: (v) => v.rating !== null },
  better: { title: 'One thing to do better tomorrow?', View: Better },
}
// What the camera looks at while you answer: how far down Jack, and how close
const LOOK = { mood: [0, 1], energy: [0.12, 1], weight: [0.2, 0.8], moves: [0.45, 0.9], ticks: [0.45, 0.9], wins: [0.04, 1], rate: [0, 0.8], better: [0, 1] }
const FLOWS = {
  morning: { steps: ['mood', 'energy', 'weight', 'moves'], end: getPlan().area ? 'Start the day' : 'Open the workshop', draft: 'draft_morning_checkin', blank: { mood: null, energy: null, todos: ['', '', ''], weight: '' },
    body: (v) => ({ mood: v.mood, energy: v.energy, todos: v.todos.filter((t) => t.trim()), weight_kg: Number(v.weight) || null }) },
  evening: { steps: ['ticks', 'wins', 'rate', 'better'], end: 'Lights out', draft: 'draft_evening_checkin', blank: { checked: [], wins: ['', null, null], rating: null, improvement: '' },
    body: (v) => ({ todos: v.checked, wins: v.wins.filter((w) => w?.trim()), day_rating: v.rating, improvement: v.improvement.trim() || null }) },
  weigh: { steps: ['weight'], end: 'Save weight', blank: { weight: '' }, draft: 'draft_weigh', title: 'Weight now?', body: (v) => ({ weight_kg: Number(v.weight) }) },
}

// One question per full-colour screen. onSave gets the finished answers and returns false if they didn't save.
export default function CheckinFlow({ kind, todos = [], lastWeight, onSave, onClose }) {
  const flow  = FLOWS[kind]
  const steps = flow.steps.filter((s) => s !== 'ticks' || todos.length).filter((s) => s !== 'weight' || !quiet())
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

  const auto = id === 'mood' || id === 'energy' // tapping an answer moves on by itself
  const [look, near] = LOOK[id], down = place([0.5, look])[1]
  useFigure()
  return (
    <Full label={kind === 'weigh' ? 'Log weight' : `${kind} check-in`} className="flex flex-col" onEscape={onClose}>
      <div className="relative z-10 flex items-center gap-2 pl-1 pr-4" style={{ paddingTop: 'calc(6px + env(safe-area-inset-top))' }}>
        <button onClick={() => { setError(''); i ? setI(i - 1) : onClose() }} aria-label={i ? 'Back' : 'Close'} className="tap w-11 h-11 grid place-items-center"><Icon name={i ? 'back' : 'close'} className="w-5 h-5" /></button>
        <div role="img" aria-label={`Question ${i + 1} of ${steps.length}`} className="flex-1 flex gap-1">
          {steps.map((x, k) => <span key={x} className={`flex-1 h-1 rounded-full transition-colors ${k <= i ? 'bg-acc' : 'bg-zinc-50/20'}`} />)}
        </div>
      </div>
      <div className="relative flex-1 min-h-[120px] overflow-hidden" aria-hidden="true">
        <Jack className="absolute left-1/2 top-0 h-[820px] w-auto max-w-none origin-top transition-transform duration-500 ease-[cubic-bezier(.3,.8,.2,1)]" style={{ transform: `translate(-50%,${-down * 820 * near}px) scale(${near})` }} />
      </div>
      <div className="relative rounded-t-[22px] bg-zinc-950 px-4 pt-4" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
        <h2 key={id} className="mb-3 text-[20px] leading-tight font-black animate-page-in">{flow.title || s.title}</h2>
        <div key={`${id}-body`} className="animate-page-in"><s.View v={v} set={set} next={next} start={start} todos={todos} /></div>
        {error && <p role="alert" className="alert mt-3">{error}</p>}
        {!auto && <button onClick={next} disabled={busy || (s.ready && !s.ready(v))} className="chunk chunk-acc mt-3 w-full h-12 rounded-[16px] text-[15px]">{busy ? 'Saving…' : last ? flow.end : s.btn || 'Next'}</button>}
        {id === 'weight' && kind === 'morning' && <button onClick={() => next(true)} className="tap w-full h-11 font-bold text-zinc-300">Skip weight today</button>}
      </div>
    </Full>
  )
}
