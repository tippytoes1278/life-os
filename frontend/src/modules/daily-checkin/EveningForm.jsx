import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'

const inputCls = 'w-full rounded-2xl bg-zinc-900 border border-white/5 focus:border-lifestyle/60 px-4 py-4 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none transition-colors'
const hue = (n) => `hsl(${(n - 1) * 15} 85% 60%)` // 1 = red … 10 = green

// Ten bars that fill up to your rating, like an equaliser
function RatingBars({ value, onChange }) {
  return (
    <fieldset className="space-y-3">
      <legend className="flex w-full items-baseline justify-between">
        <span className="text-lg font-bold text-zinc-50">Rate the day</span>
        <span className="text-2xl font-extrabold tabular-nums" style={{ color: value ? hue(value) : '#6F6887' }}>{value ?? '–'}<span className="text-sm text-zinc-500">/10</span></span>
      </legend>
      <div className="flex items-end gap-1.5 h-24">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-label={`${n} out of 10`} aria-pressed={value === n}
            onClick={() => { navigator.vibrate?.(5); onChange(n) }}
            className="flex-1 rounded-lg transition-all duration-200"
            style={{ height: `${30 + n * 7}%`, background: value && n <= value ? hue(value) : '#262236' }} />
        ))}
      </div>
    </fieldset>
  )
}

function Ticks({ todos, checked, onChange }) {
  if (!todos?.length) return null
  return (
    <fieldset className="space-y-3">
      <legend className="text-lg font-bold text-zinc-50">This morning's moves</legend>
      {todos.map((todo, i) => {
        const done = checked.includes(todo)
        return (
          <button key={i} type="button" aria-pressed={done}
            onClick={() => { navigator.vibrate?.(8); onChange(done ? checked.filter((t) => t !== todo) : [...checked, todo]) }}
            className={`w-full flex items-center gap-3 rounded-2xl px-4 py-4 text-left transition-all ${done ? 'bg-business/15' : 'bg-zinc-900 border border-white/5'}`}>
            <span className={`w-6 h-6 shrink-0 rounded-full grid place-items-center text-xs font-black transition-all duration-200 ${done ? 'bg-business text-zinc-950 scale-110' : 'border-[1.5px] border-dashed border-business/70'}`}>{done ? '✓' : ''}</span>
            <span className={`text-base ${done ? 'text-zinc-400 line-through decoration-business/60' : 'text-zinc-100'}`}>{todo}</span>
          </button>
        )
      })}
    </fieldset>
  )
}

export default function EveningForm({ morningTodos, onSubmit, alreadyDone }) {
  const { draft, save, clear } = useDraftPersistence('draft_evening_checkin', { checked: [], wins: ['', '', ''], rating: null, improvement: '' })
  const [checked, setChecked]         = useState(draft.checked)
  const [wins, setWins]               = useState(draft.wins)
  const [rating, setRating]           = useState(draft.rating)
  const [improvement, setImprovement] = useState(draft.improvement)
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    if (!alreadyDone) save({ checked, wins, rating, improvement })
  }, [checked, wins, rating, improvement, alreadyDone]) // eslint-disable-line react-hooks/exhaustive-deps

  if (alreadyDone) {
    return (
      <section className="rounded-[26px] bg-zinc-900/70 border border-white/5 p-5 space-y-3">
        {alreadyDone.day_rating && <p className="text-4xl font-extrabold tabular-nums" style={{ color: hue(alreadyDone.day_rating) }}>{alreadyDone.day_rating}<span className="text-base text-zinc-500">/10</span></p>}
        {alreadyDone.wins?.filter(Boolean).map((w, i) => <p key={i} className="text-zinc-100">🏆 {w}</p>)}
        {alreadyDone.improvement && <p className="text-sm text-zinc-400">Tomorrow: {alreadyDone.improvement}</p>}
      </section>
    )
  }

  const isValid = wins.some((w) => w.trim()) && rating !== null
  async function handleSubmit(e) {
    e.preventDefault()
    if (!isValid || saving) return
    setSaving(true)
    const ok = await onSubmit({ todos: checked, wins: wins.filter((w) => w.trim()), day_rating: rating, improvement: improvement.trim() || null })
    if (ok !== false) clear()
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Ticks todos={morningTodos} checked={checked} onChange={setChecked} />
      <fieldset className="space-y-2">
        <legend className="text-lg font-bold text-zinc-50 mb-3">Today's wins</legend>
        {wins.map((w, i) => (
          <input key={i} type="text" value={w} placeholder={['Biggest win, however small', 'Another', 'One more'][i]}
            onChange={(e) => { const n = [...wins]; n[i] = e.target.value; setWins(n) }} className={inputCls} />
        ))}
      </fieldset>
      <RatingBars value={rating} onChange={setRating} />
      <textarea value={improvement} onChange={(e) => setImprovement(e.target.value)} rows={2}
        placeholder="One thing to do better tomorrow (optional)" className={`${inputCls} resize-none`} />
      <button type="submit" disabled={!isValid || saving}
        className={`w-full h-16 rounded-2xl text-lg font-extrabold transition-all duration-200 ${
          isValid ? 'bg-lifestyle text-zinc-950 active:scale-[.97] shadow-[0_10px_30px_-10px_#34C9A0]' : 'bg-zinc-900 text-zinc-500'}`}>
        {saving ? 'Switching off…' : isValid ? 'Lights out' : 'Add a win and rate the day'}
      </button>
    </form>
  )
}
