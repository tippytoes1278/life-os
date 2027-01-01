import { useProfile } from '../../lib/profile'
import { loadsInjury } from '../get-to-know/questions'

// Shown on exercises that load an injury he named in the get-to-know-you questions
export function InjuryNote({ name }) {
  const profile = useProfile()
  const part = profile?.completed ? loadsInjury(name, profile.answers.injury) : null
  if (!part) return null
  return <p className="mt-2.5 rounded-2xl bg-business/25 px-3 py-2 text-sm font-semibold text-business">Mind your {part.toLowerCase()} on {name}. Keep it light, and stop if it hurts.</p>
}

// Add a set, or take the last one away
export function SetControls({ ex, onChange }) {
  const addSet = () => { const p = ex.sets[ex.sets.length - 1] || { reps: '', weight_kg: '' }; onChange({ ...ex, sets: [...ex.sets, { reps: p.reps, weight_kg: p.weight_kg, done: false }] }) }
  return (
    <div className="flex gap-4 px-1">
      <button type="button" onClick={addSet} className="h-11 text-sm font-bold text-gym">Add a set</button>
      {ex.sets.length > 1 && !ex.sets[ex.sets.length - 1].done && (
        <button type="button" onClick={() => onChange({ ...ex, sets: ex.sets.slice(0, -1) })} className="h-11 text-sm font-semibold text-zinc-400">Remove last set</button>
      )}
    </div>
  )
}
