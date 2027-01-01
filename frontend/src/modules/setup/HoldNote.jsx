import { useState } from 'react'
import { getPlan } from '../../lib/plan'
import Sheet from '../../components/Sheet'
import Icon from '../../components/Icon'
import HoldCard from './HoldCard'
import { holdFor } from './words'
import { useAgree } from './useSetup'

const SHORT = { food: 'Your food plan waits', train: 'Your training waits' }

// On Today, while food or training waits for a doctor or a parent. Tap for what to ask them.
export default function HoldNote() {
  const [open, setOpen] = useState(null), { busy, error, agree } = useAgree()
  const hold = getPlan().setup?.hold || {}, parts = ['food', 'train'].filter((p) => hold[p] && hold[p] !== 'allergy') // an allergy has no yes to wait for; Fuel explains it
  // The same yes frees both, so a doctor is asked about once
  const shown = parts.filter((p, i) => parts.findIndex((q) => hold[q] === hold[p]) === i)
  if (!shown.length) return null
  return (
    <div className="mt-2 flex flex-col gap-2">
      {shown.map((p) => (
        <button key={p} onClick={() => setOpen(p)} className="tap panel w-full min-h-[52px] px-3.5 py-2 flex items-center gap-2.5 text-left text-zinc-50">
          <span className="flex-1"><b className="block text-[14px] leading-tight">{shown.length < parts.length ? 'Your food and training wait' : SHORT[p]}</b><span className="text-[12px] text-zinc-400">{holdFor(hold, p).title}</span></span><Icon name="right" className="w-4 h-4 text-zinc-400" />
        </button>
      ))}
      {open && <Sheet label="Waiting for a yes" onClose={() => setOpen(null)}>{error && <p role="alert" className="alert mb-2">{error}</p>}<HoldCard {...holdFor(hold, open)} busy={busy} onYes={() => agree(hold[open])} /></Sheet>}
    </div>
  )
}
