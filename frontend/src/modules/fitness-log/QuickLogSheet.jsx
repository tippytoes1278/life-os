import { useState } from 'react'

// Review before saving a cardio or rest day, so one tap never logs a workout by accident.
export default function QuickLogSheet({ plan, onSave, onClose }) {
  const [mins, setMins]     = useState(Number(plan.duration) || 20)
  const [saving, setSaving] = useState(false)
  const rest = plan.kind === 'rest'
  const btn = 'w-full h-14 rounded-2xl font-extrabold active:scale-[.98] transition disabled:opacity-50'

  async function save() {
    setSaving(true)
    const ok = await onSave({ type: plan.type, duration: rest ? null : mins, notes: plan.label, exercises: [] })
    if (!ok) setSaving(false)
  }

  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label={`Log ${plan.label}`}>
      <button aria-label="Cancel" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto rounded-t-[28px] bg-zinc-900 border-t border-white/10 p-6 pb-10 space-y-4 animate-sheet-up">
        <h2 className="text-2xl font-extrabold text-zinc-50">{rest ? 'Log a rest day?' : `Log ${plan.label} for today?`}</h2>
        {rest ? <p className="text-zinc-400">Recovery counts. It shows in your week, without gym points.</p> : (
          <div className="flex items-center justify-between rounded-2xl bg-zinc-800 p-2">
            <button onClick={() => setMins((m) => Math.max(5, m - 5))} aria-label="5 minutes less" className="w-12 h-12 rounded-xl text-2xl text-zinc-200">−</button>
            <p className="text-center"><span className="block text-3xl font-extrabold tabular-nums text-zinc-50">{mins}</span><span className="text-xs text-zinc-400">minutes</span></p>
            <button onClick={() => setMins((m) => Math.min(240, m + 5))} aria-label="5 minutes more" className="w-12 h-12 rounded-xl text-2xl text-zinc-200">+</button>
          </div>
        )}
        <button onClick={save} disabled={saving} className={`${btn} bg-gym text-white`}>{saving ? 'Saving…' : rest ? 'Save rest day' : `Save ${mins} min ${plan.label}`}</button>
        <button onClick={onClose} className={`${btn} bg-zinc-800 text-zinc-200`}>Cancel</button>
      </div>
    </div>
  )
}
