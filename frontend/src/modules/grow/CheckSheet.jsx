import { useState } from 'react'
import Sheet from '../../components/Sheet'
import { api } from '../../lib/api'

const FIELDS = [['waist_cm', 'Waist at the navel', 'cm', 'The one that matters most'], ['arm_cm', 'Arm', 'cm', 'Relaxed, widest point'], ['chest_cm', 'Chest', 'cm', 'Across the nipples'], ['thigh_cm', 'Thigh', 'cm', 'Halfway up'], ['body_fat', 'Body fat', '%', 'Only if it was measured']]

// This week's tape. Everything is optional; weight comes from the morning weigh-ins.
export default function CheckSheet({ today, last, onSaved, onClose }) {
  const [v, setV] = useState(() => Object.fromEntries(FIELDS.map(([k]) => [k, today?.[k] ?? '']))), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const any = Object.values(v).some((x) => x !== '')
  async function save() {
    setBusy(true); setError('')
    const body = Object.fromEntries(FIELDS.filter(([k]) => v[k] !== '' || today?.[k]).map(([k]) => [k, v[k] === '' ? null : Number(v[k])]))
    try { await api('body/check', { method: 'POST', body }); navigator.vibrate?.([10, 40, 20]); onSaved() } catch (e) { setError(/must be/.test(e.message) ? 'One of those numbers looks off. Check it and save again.' : "That didn't save. Check your connection and try again."); setBusy(false) }
  }
  return (
    <Sheet title="This week’s tape" sub="Before breakfast, tape flat and not tight. Fill in what you have." onClose={onClose}>
      <div className="panel px-3.5">
        {FIELDS.map(([k, name, unit, hint]) => (
          <label key={k} className="min-h-[56px] flex items-center gap-2 border-b border-line last:border-0 text-zinc-50"><span className="flex-1 leading-tight"><b>{name}</b><span className="block text-[12px] text-zinc-400">{hint}</span></span>
            <input inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(',', '.').replace(/[^0-9.]/g, '') })} placeholder={last?.[k] ? String(last[k]) : '–'} className="w-20 h-11 rounded-xl bg-card px-2 text-right text-[17px] font-bold text-zinc-50 placeholder:text-zinc-400 placeholder:font-normal focus:outline-none focus:ring-2 ring-acc" /><span className="w-6">{unit}</span></label>
        ))}
      </div>
      {error && <p role="alert" className="alert mt-2">{error}</p>}
      <button onClick={save} disabled={busy || !any} className="chunk chunk-acc mt-3 w-full h-12 rounded-[16px] text-[15px]">{busy ? 'Saving…' : 'Save this week'}</button>
    </Sheet>
  )
}
