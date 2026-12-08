import { useState, useEffect } from 'react'
import { useDraftPersistence } from '../../hooks/useDraftPersistence'
import ScaleDial from './ScaleDial'
import WeightStepper from './WeightStepper'

const MOOD_E   = ['😞', '😕', '😐', '🙂', '😄']
const MOOD_W   = ['Rough', 'Low', 'Okay', 'Good', 'Great']
const ENERGY_E = ['🪫', '😴', '⚡', '🔥', '🚀']
const ENERGY_W = ['Empty', 'Tired', 'Steady', 'Strong', 'Flying']

function Priorities({ todos, onChange }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-lg font-bold text-zinc-50">Three moves that matter today</legend>
      <div className="space-y-2">
        {todos.map((todo, i) => (
          <label key={i} className="flex items-center gap-3 rounded-2xl bg-zinc-900 border border-white/5 focus-within:border-business/60 pl-4 transition-colors">
            <span className="w-5 h-5 shrink-0 rounded-full border-[1.5px] border-dashed border-business/70" aria-hidden="true" />
            <input type="text" value={todo} placeholder={['The one that moves the business', 'Second', 'Third (optional)'][i] || 'Another'}
              onChange={(e) => { const t = [...todos]; t[i] = e.target.value; onChange(t) }}
              className="flex-1 bg-transparent py-4 pr-4 text-base text-zinc-50 placeholder:text-zinc-500 focus:outline-none" />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function MorningSummary({ entry }) {
  return (
    <section className="rounded-[26px] bg-zinc-900/70 border border-white/5 p-5 space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{MOOD_E[entry.mood - 1]}</span><span className="text-3xl">{ENERGY_E[entry.energy - 1]}</span>
        <p className="text-sm text-zinc-300">{MOOD_W[entry.mood - 1]} mood, {ENERGY_W[entry.energy - 1].toLowerCase()} energy{entry.weight_kg ? `, ${entry.weight_kg} kg` : ''}</p>
      </div>
      {entry.todos?.filter(Boolean).length > 0 && (
        <ul className="space-y-2">
          {entry.todos.filter(Boolean).map((t, i) => (
            <li key={i} className="flex gap-3 text-zinc-100"><span className="mt-1 w-4 h-4 shrink-0 rounded-full border-[1.5px] border-dashed border-business/70" />{t}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function MorningForm({ onSubmit, alreadyDone, lastWeight }) {
  const { draft, save, clear } = useDraftPersistence('draft_morning_checkin', { mood: null, energy: null, todos: ['', '', ''], weight: '' })
  const [mood, setMood]     = useState(draft.mood)
  const [energy, setEnergy] = useState(draft.energy)
  const [todos, setTodos]   = useState(draft.todos)
  const [weight, setWeight] = useState(draft.weight)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!alreadyDone) save({ mood, energy, todos, weight })
  }, [mood, energy, todos, weight, alreadyDone]) // eslint-disable-line react-hooks/exhaustive-deps

  if (alreadyDone) return <MorningSummary entry={alreadyDone} />

  const isValid = mood !== null && energy !== null
  async function handleSubmit(e) {
    e.preventDefault()
    if (!isValid || saving) return
    setSaving(true)
    const ok = await onSubmit({ mood, energy, todos: todos.filter((t) => t.trim()), weight_kg: weight || null })
    if (ok !== false) clear()
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <ScaleDial title="Mood" hint="How do you feel?" faces={MOOD_E} words={MOOD_W} value={mood} onChange={setMood} color="#34C9A0" />
      <ScaleDial title="Energy" hint="How's the tank?" faces={ENERGY_E} words={ENERGY_W} value={energy} onChange={setEnergy} color="#4F7BFF" />
      <Priorities todos={todos} onChange={setTodos} />
      <WeightStepper value={weight} onChange={setWeight} last={lastWeight} />
      <button type="submit" disabled={!isValid || saving}
        className={`w-full h-16 rounded-2xl text-lg font-extrabold transition-all duration-200 ${
          isValid ? 'bg-business text-zinc-950 active:scale-[.97] shadow-[0_10px_30px_-10px_#F2B53A]' : 'bg-zinc-900 text-zinc-500'}`}>
        {saving ? 'Opening up…' : isValid ? 'Open the workshop' : 'Pick mood and energy to start'}
      </button>
    </form>
  )
}
