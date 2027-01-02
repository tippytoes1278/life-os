import { useState } from 'react'
import Jack from '../../components/Jack'
import { MOVE, SWAP, canDo } from './sample'

const SWAPS = 'Swap my dinner'
const ASKS = {
  'Only 20 minutes today': canDo('train') ? `Then we do 20. ${MOVE.name} first, then one more. Go warm up.` : 'Then pick the one thing that matters most. Start it now.',
  'No energy': 'Half of today’s plan, and stop there. Start with the easiest bit.',
  'Something hurts': 'Stop that exercise now. Pain-free work only, and get it checked. Where is it?',
  ...(canDo('fuel') && { [SWAPS]: 'This one fits. Shall I put it in?' }),
}
const HEAD = { ask: 'Change this in your plan?', yes: 'Changed in your plan', no: 'Kept as it is', back: 'Back to how it was' }

// Jack's chat with ready answers, so nothing is sent or changed
export default function JackStep({ say }) {
  const [ask, setAsk] = useState(null), [swap, setSwap] = useState('ask')
  function tap(q) {
    navigator.vibrate?.(8); setAsk(q); setSwap('ask')
    say(q === SWAPS ? 'Nothing in your plan moves until you say so.' : 'Ask me anything in your own words. I know your plan and today’s logs.', true)
  }
  const btn = 'h-11 px-4 rounded-[14px] text-[14px]'
  return (
    <div className="min-h-full flex flex-col">
      <div className="relative min-h-[206px] -mx-3.5 pl-[172px] pr-3.5 pb-2 flex items-end overflow-hidden">
        <Jack face label="Jack" className="absolute -left-4 bottom-0 w-[190px] h-[204px]" />
        <div className="relative flex flex-wrap gap-1.5">{Object.keys(ASKS).map((q) => <button key={q} aria-pressed={ask === q} onClick={() => tap(q)} className={`tap h-11 px-3.5 rounded-full font-bold ${ask === q ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>{q}</button>)}</div>
      </div>
      <div aria-live="polite" className="panel flex-1 min-h-[200px] p-3 flex flex-col gap-2 text-[14px] leading-snug text-zinc-50">
        {!ask ? <p className="m-auto text-zinc-400">Your chat shows here.</p> : (
          <>
            <p className="self-end max-w-[86%] px-3 py-2 rounded-[14px] rounded-br-[4px] bg-deep text-white animate-pop">{ask}</p>
            <p className="self-start max-w-[86%] px-3 py-2 rounded-[14px] rounded-bl-[4px] bg-card">{ASKS[ask]}</p>
            {ask === SWAPS && (
              <section aria-label="Suggested change" className="rounded-[14px] bg-card p-3.5">
                <b>{HEAD[swap]}</b><p className="my-2"><s className="text-zinc-400">{SWAP.from}</s><b className="block">{SWAP.to}</b></p>
                {swap === 'ask' && <div className="flex gap-2"><button onClick={() => setSwap('no')} className={`quiet ${btn}`}>Keep mine</button><button onClick={() => { setSwap('yes'); say('Done. Changed your mind? Undo is right there.', true) }} className={`chunk chunk-acc flex-1 ${btn}`}>Change it</button></div>}
                {swap === 'yes' && <button onClick={() => setSwap('back')} className={`quiet w-full ${btn}`}>Undo this change</button>}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
