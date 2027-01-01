import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api'
import Full from '../../components/Full'
import Icon from '../../components/Icon'
import Jack from '../../components/Jack'
import { useSetup } from './useSetup'
import PlanReview from './PlanReview'
import You, { youReady } from './steps/You'
import Health, { healthReady } from './steps/Health'
import Likes, { likesReady } from './steps/Likes'
import Goal, { goalReady } from './steps/Goal'
import Area, { areaReady } from './steps/Area'
import Mind, { mindReady } from './steps/Mind'

const STEPS = [[You, youReady], [Health, healthReady], [Likes, likesReady], [Goal, goalReady], [Area, areaReady], [Mind, mindReady]]

const Hello = ({ onStart, onLater }) => (
  <div className="h-[100dvh] px-4 flex flex-col justify-end" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
    <div className="relative flex-1 min-h-[160px]" aria-hidden="true"><span className="absolute left-1/2 bottom-[-20px] w-[280px] h-[280px] -ml-[140px] rounded-full bg-acc" /><Jack face className="absolute left-1/2 bottom-0 w-[320px] h-[330px] max-h-full -translate-x-1/2" /></div>
    <div className="relative panel p-4 text-zinc-50">
      <h1 className="text-[22px] leading-[1.15] font-black">I’m Jack. Let’s work out who you want to be.</h1>
      <p className="mt-2 mb-3 text-[14px] leading-snug">Answer a few questions. I’ll coach your mind, your body and the one thing that’s yours.</p>
      <dl>{[['You tell me', 'Your goals, likes and style'], ['I decide', 'Macros, meals and workouts'], ['You say yes', 'Once, before anything starts']].map(([k, t]) => <div key={k} className="py-2.5 flex gap-3 border-t border-line"><dt className="w-[92px] font-black">{k}</dt><dd>{t}</dd></div>)}</dl>
      <button onClick={onStart} className="chunk chunk-acc mt-2 w-full h-[52px] rounded-[16px] text-[16px]">Start</button>
      <button onClick={onLater} className="tap w-full h-11 -mb-2 font-bold text-zinc-300">Not now</button>
    </div>
  </div>
)

const Writing = () => (
  <div role="status" className="h-[100dvh] px-8 flex flex-col items-center justify-center gap-5 text-center text-zinc-50">
    <span className="w-[150px] h-[150px] rounded-full bg-acc overflow-hidden"><Jack face /></span>
    <h1 className="text-[20px] font-black">Writing your plan</h1>
    <div aria-hidden="true" className="w-[200px] h-[5px] rounded-full bg-zinc-50/15 overflow-hidden"><div className="h-full w-full origin-left bg-acc animate-writing" /></div>
    <p className="max-w-[260px] text-[14px]">Checking every meal and exercise against your answers. This can take a minute or two.</p>
  </div>
)

// Setting yourself up, in six short screens, then the plan. from: saved answers, when someone changes their setup later.
export default function Setup({ from, onClose }) {
  const s = useSetup(from), [step, setStep] = useState(from ? 0 : -1), [at, setAt] = useState('looking') // looking | asking | writing | plan
  const top = useRef(null), View = STEPS[step]?.[0], ready = STEPS[step]?.[1](s.a, s.check), last = step === STEPS.length - 1
  // A plan that was written but not started yet opens straight away
  useEffect(() => { api('setup').then(({ draft }) => { if (draft && !from) { s.setPlan(draft); setAt('plan') } else setAt('asking') }).catch(() => setAt('asking')) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { top.current?.scrollIntoView?.() }, [step, at])

  async function next() {
    if (!last) return setStep(step + 1)
    setAt('writing'); setAt((await s.write()) ? 'plan' : 'asking')
  }
  const back = () => { s.setError(''); step > 0 ? setStep(step - 1) : from ? onClose() : setStep(-1) }
  return (
    <Full label="Set up your plan">
      <span ref={top} />
      {at === 'writing' ? <Writing /> : at === 'plan' ? <PlanReview d={s.plan} busy={s.busy} error={s.error} onStart={s.start} onAgree={s.agree} onChange={() => { s.fromPlan(); setStep(0); setAt('asking') }} />
        : at === 'looking' ? null : step < 0 ? <Hello onStart={() => setStep(0)} onLater={onClose} /> : (
          <div className="min-h-[100dvh] px-4 flex flex-col" style={{ paddingTop: 'calc(6px + env(safe-area-inset-top))' }}>
            <div className="h-11 mb-2 flex items-center gap-1">
              <button onClick={back} aria-label="Back" className="tap w-11 h-11 -ml-3 grid place-items-center text-zinc-50"><Icon name="back" className="w-5 h-5" /></button>
              <div role="img" aria-label={`Screen ${step + 1} of ${STEPS.length}`} className="flex-1 flex gap-1">{STEPS.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-acc' : 'bg-zinc-50/20'}`} />)}</div>
            </div>
            <div key={step} className="flex-1 pb-5 animate-page-in"><View a={s.a} set={s.set} check={s.check} /></div>
            <div className="sticky bottom-0 -mx-4 px-4 pt-2.5 bg-zinc-950" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
              {s.error && <p role="alert" className="alert mb-2">{s.error}</p>}
              <button onClick={next} disabled={!ready} className="chunk chunk-acc w-full h-[52px] rounded-[16px] text-[16px]">{step === 3 && s.check?.limit ? 'Choose a safe goal first' : last ? 'Build my plan' : 'Next'}</button>
            </div>
          </div>
        )}
    </Full>
  )
}
