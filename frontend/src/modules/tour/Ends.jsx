import Jack from '../../components/Jack'
import { usePush } from '../../hooks/usePush'
import { canDo } from './sample'

const pad = { paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }

export const Hello = ({ onStart, onSkip }) => (
  <div className="h-[100dvh] px-4 flex flex-col justify-end text-zinc-50" style={pad}>
    <div className="relative flex-1 min-h-[160px]" aria-hidden="true"><span className="absolute left-1/2 bottom-[-20px] w-[280px] h-[280px] -ml-[140px] rounded-full bg-acc" /><Jack face className="absolute left-1/2 bottom-0 w-[300px] h-[333px] -translate-x-1/2" /></div>
    <div className="relative panel p-4 pb-2">
      <h1 className="text-[22px] leading-[1.15] font-black">Your plan is ready. Try a practice day?</h1>
      <p className="mt-2 mb-3.5 text-[14px] leading-snug">It takes about a minute. Nothing you do here is saved.</p>
      <button onClick={onStart} className="chunk chunk-acc w-full h-[52px] rounded-[16px] text-[16px]">Show me</button>
      <button onClick={onSkip} className="tap w-full h-11 font-bold">Skip, I’ll find my way</button>
    </div>
  </div>
)

const RECAP = [['Morning', 'Check in, read your chapter'], canDo('fuel') && ['Meals', 'Tick, snap or search'], canDo('train') && ['Training', 'Next session, any day'], ['Stuck', 'Ask Jack'], ['Night', 'Phone down by 9:45 pm']].filter(Boolean)

export function End({ onStart, onHelp }) {
  const push = usePush(), on = push.status === 'on'
  return (
    <div className="min-h-[100dvh] px-4 pt-10 flex flex-col text-zinc-50" style={pad}>
      <h1 className="text-[26px] leading-[1.1] font-black">That’s a day in Life OS.</h1>
      <p className="mt-2.5 mb-5 text-[15px] leading-snug">Miss a day and nothing resets. There are no streaks here.</p>
      <dl className="panel px-4">{RECAP.map(([k, t]) => <div key={k} className="py-3 flex gap-3 border-t border-line first:border-0 text-[14px]"><dt className="w-[86px] font-black">{k}</dt><dd>{t}</dd></div>)}</dl>
      {(on || push.status === 'off') && (
        <button onClick={push.enable} disabled={on} className="tap panel mt-2.5 min-h-[60px] px-4 flex items-center gap-3 text-left disabled:!opacity-100">
          <span className="flex-1"><b className="block text-[14px]">{on ? 'Reminders are on' : 'Turn on reminders'}</b><span className="text-[12px] text-zinc-400">5 am chapter, and before 9:45 pm</span></span>
          <span aria-hidden="true" className={`w-12 h-7 p-[3px] rounded-full ${on ? 'bg-acc' : 'bg-zinc-600'}`}><span className={`block w-[22px] h-[22px] rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} /></span>
        </button>
      )}
      {push.status === 'blocked' && <p className="mt-2.5 text-[13px] text-zinc-400">Reminders are blocked. Allow notifications for Life OS in your phone’s settings.</p>}
      <div className="flex-1 min-h-5" />
      <button onClick={onStart} className="chunk chunk-acc w-full h-[52px] rounded-[16px] text-[16px]">Start my real day</button>
      <button onClick={onHelp} className="tap w-full h-11 font-bold">Open Help</button>
    </div>
  )
}
