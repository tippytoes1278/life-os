import { useState } from 'react'
import Full from '../../components/Full'
import Jack from '../../components/Jack'
import { STEPS, MOVE } from './sample'
import { markToured } from './toured'
import { Hello, End } from './Ends'
import TodayStep from './TodayStep'
import FuelStep from './FuelStep'
import TrainStep from './TrainStep'
import JackStep from './JackStep'
import NightStep from './NightStep'

const VIEWS = {
  today: [TodayStep, 'Today', 'This is your day, drawn on me. Tap any label.'],
  fuel:  [FuelStep, 'Fuel', 'Tick a meal when you’ve eaten it. Watch me fill up.'],
  train: [TrainStep, MOVE.name, 'I show one exercise at a time. Set your numbers, then tap Set done.'],
  jack:  [JackStep, 'Jack', 'Life gets in the way. Tap one and see what I do.'],
  night: [NightStep, 'Evening check-in', 'Slide to when your phone goes down.'],
}

// The practice day: the person does each thing once, on made-up data. Nothing here calls the server.
// hello: start with the welcome. only: one step, opened from Help.
export default function Tour({ hello, only, onClose }) {
  const [i, setI] = useState(hello ? -1 : 0)
  const [line, setLine] = useState(null) // { text, done }
  const steps = only ? [only] : STEPS, [View, title, intro] = VIEWS[steps[i]] || []
  const go = (n) => { setLine(null); setI(n) }
  const close = (to) => { if (!only) markToured(); onClose(to) }
  const say = (text, done) => setLine((l) => ({ text, done: done || !!l?.done }))
  const last = i === steps.length - 1
  return (
    <Full label="Practice day" onEscape={() => close()}>
      {i < 0 ? <Hello onStart={() => go(0)} onSkip={() => close()} /> : !View ? <End onStart={() => close('today')} onHelp={() => close('you:help')} /> : (
        <div className="h-[100dvh] px-3.5 flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <div className="h-11 shrink-0 flex items-center gap-3 text-zinc-50">
            {only ? <b className="flex-1">Practice, nothing is saved</b> : <div role="img" aria-label={`Step ${i + 1} of ${steps.length}`} className="flex-1 flex gap-1">{steps.map((s, n) => <span key={s} className={`h-1 flex-1 rounded-full ${n <= i ? 'bg-acc' : 'bg-zinc-50/20'}`} />)}</div>}
            <button onClick={() => close()} className="tap h-11 min-w-11 px-1 font-bold">{only ? 'Close' : 'Skip'}</button>
          </div>
          <h1 className="title shrink-0 h-8 truncate">{title}</h1>
          <div key={i} className="flex-1 min-h-0 -mx-3.5 px-3.5 overflow-x-hidden overflow-y-auto animate-page-in"><View say={say} /></div>
          <div className="shrink-0 h-[74px] flex items-center gap-2.5">
            <span className="w-12 h-12 shrink-0 rounded-full overflow-hidden bg-zinc-800"><Jack face /></span>
            <p aria-live="polite" className="rounded-[16px] rounded-bl-[4px] bg-tint px-3.5 py-2.5 text-[14px] leading-snug text-zinc-50">{line?.text || intro}</p>
          </div>
          <button onClick={() => (only ? close() : go(i + 1))} className={`shrink-0 w-full h-[50px] rounded-[16px] text-[16px] ${line?.done ? 'chunk chunk-acc' : 'quiet'}`}>{only ? 'Back to Help' : last ? 'Finish' : 'Next'}</button>
        </div>
      )}
    </Full>
  )
}
