import { useState } from 'react'
import { api } from '../../lib/api'
import { restartWith } from '../../lib/plan'

// A change Jack suggests: what it is now, what it would be. Nothing moves until "Change it".
export default function ChangeCard({ card, onState }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const state = card.state // undefined | 'kept' | 'changed' | 'undone'
  async function go(path, body, next) {
    setBusy(true); setError('')
    try { const r = await api(path, { method: 'POST', body }); onState(next); navigator.vibrate?.([8, 30, 12]); restartWith(r.plan, '/?tab=story') }
    catch (e) { setBusy(false); setError(e.status && e.status < 500 ? e.message : 'That didn’t save. Check your connection and try again.') }
  }
  const btn = 'h-11 px-4 rounded-[14px] text-[14px]'
  return (
    <section aria-label="Suggested change" className="self-stretch rounded-[14px] bg-card p-3.5 text-zinc-50">
      <b className="text-[14px]">{state === 'changed' ? 'Changed in your plan' : state === 'undone' ? 'Back to how it was' : state === 'kept' ? 'Kept as it is' : 'Change this in your plan?'}</b>
      <dl className="mt-1">{card.rows.map((r) => <div key={r.what} className="py-2 border-t border-line first:border-0"><dt className="text-zinc-400">{r.what}</dt><dd className="text-[14px] leading-snug"><s className="text-zinc-400">{r.from}</s><b className="block">{r.to}</b></dd></div>)}</dl>
      {error && <p role="alert" className="alert mb-2">{error}</p>}
      {!state && <div className="mt-1 flex gap-2"><button onClick={() => onState('kept')} disabled={busy} className={`quiet ${btn}`}>Keep mine</button><button onClick={() => go('setup/approve', { id: card.id }, 'changed')} disabled={busy} className={`chunk chunk-acc flex-1 ${btn}`}>{busy ? 'Saving…' : 'Change it'}</button></div>}
      {state === 'changed' && card.latest && <button onClick={() => go('setup/undo', {}, 'undone')} disabled={busy} className={`quiet w-full mt-1 ${btn}`}>Undo this change</button>}
    </section>
  )
}
