import { useState } from 'react'
import Stage from '../body/Stage'
import { PARTS } from '../body/parts'
import Icon from '../../components/Icon'
import { PINS, SAYS } from './sample'

// The real Today picture with made-up numbers. Any label opens.
export default function TodayStep({ say }) {
  const [part, setPart] = useState(null)
  const open = (p) => { setPart(p); say(p ? 'Close it and try another, or carry on.' : 'Each label opens like that. That’s Today.', true) }
  return (
    <Stage pins={PINS} part={part} onPart={open} size="!mt-0 h-full min-h-[390px] max-h-[640px]"
      panel={part && (
        <div key={part} role="region" aria-label={PARTS[part].label} className="absolute inset-x-2.5 bottom-1 z-[4] rounded-[22px] bg-tint px-3.5 pt-2 pb-3.5 text-zinc-50 animate-sheet-up">
          <header className="flex items-center gap-2"><h2 className="flex-1 text-xl font-black">{PARTS[part].label}</h2><p><b className="num text-[21px]">{PINS[part].value}</b>{PINS[part].unit}</p>
            <button onClick={() => open(null)} aria-label="Back to Jack" className="tap w-11 h-11 -mr-2 grid place-items-center"><Icon name="close" className="w-4 h-4" weight={2} /></button></header>
          <p className="text-[15px] leading-snug">{SAYS[part]}</p>
        </div>
      )} />
  )
}
