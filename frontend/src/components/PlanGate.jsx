import { lazy, Suspense, useEffect, useState } from 'react'
import { hasPlan, fetchPlan } from '../lib/plan'

const App = lazy(() => import('../App')) // after the plan: its data files read the plan as they load
const Blank = () => <div className="min-h-screen" aria-label="Opening Life OS" />

export default function PlanGate() {
  const [state, setState] = useState(hasPlan() ? 'ready' : 'loading') // loading | ready | failed
  function load() {
    const had = hasPlan()
    fetchPlan().then((changed) => {
      if (!had) return setState('ready')
      if (!changed) return
      // A new plan: start again with it, but never in the middle of a check-in, a workout or typing
      const go = () => (document.querySelector('[role="dialog"]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) ? setTimeout(go, 2000) : window.location.reload())
      go()
    }).catch(() => { if (!had) setState('failed') })
  }
  useEffect(load, [])

  if (state === 'ready') return <Suspense fallback={<Blank />}><App /></Suspense>
  if (state === 'loading') return <Blank />
  return (
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col justify-center gap-5">
      <h1 className="text-[20px] leading-none font-black text-zinc-50">Your plan didn't load</h1>
      <p className="text-zinc-300">Check your connection, then try again.</p>
      <button onClick={() => { setState('loading'); load() }} className="chunk chunk-acc h-12 rounded-[18px] text-xl">Try again</button>
    </main>
  )
}
