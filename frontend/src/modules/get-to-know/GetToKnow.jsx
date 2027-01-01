import { useEffect, useRef, useState } from 'react'
import { saveProfile } from '../../lib/profile'
import { SCREENS, summary } from './questions'
import Field from './Field'

const LAST = SCREENS.length
const main = 'w-full h-14 shrink-0 rounded-2xl bg-zinc-50 text-zinc-950 text-[17px] font-bold active:scale-[.98] transition disabled:opacity-60'

function Progress({ step }) {
  return (
    <div role="img" aria-label={`Screen ${step + 1} of ${LAST}`} className="flex-1 flex items-center gap-1.5">
      {SCREENS.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-business' : 'bg-zinc-700'}`} />)}
      <span className="ml-2 text-[15px] font-semibold tabular-nums text-zinc-300">{step + 1} / {LAST}</span>
    </div>
  )
}

function Welcome({ onStart, onClose }) {
  return (
    <>
      <div className="flex-1 flex flex-col justify-end pb-8">
        <svg viewBox="0 0 200 200" className="w-52 mx-auto mb-10" aria-hidden="true">
          <circle cx="100" cy="100" r="92" fill="none" className="stroke-zinc-800" strokeWidth="9" />
          <circle cx="100" cy="100" r="92" fill="none" className="stroke-business" strokeWidth="9" strokeLinecap="round" pathLength="140" strokeDasharray="6 4" />
          <circle cx="100" cy="80" r="23" className="fill-zinc-100" />
          <path d="M56 152c4-27 21-42 44-42s40 15 44 42" className="fill-zinc-100" />
        </svg>
        <h1 className="text-[38px] leading-[1.08] font-extrabold text-zinc-50">Let me get to know you properly.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-zinc-300">Eight short screens. The first four are already filled in, so just check them. Leave anything blank, and change your answers whenever you like.</p>
      </div>
      <button onClick={onStart} className={main}>Start</button>
      <button onClick={onClose} className="h-12 shrink-0 mt-1 font-semibold text-zinc-300">Not now</button>
    </>
  )
}

function Summary({ answers, onEdit, onSave, busy, error }) {
  return (
    <>
      <h1 className="mt-4 text-[32px] leading-tight font-extrabold text-zinc-50">Good. Here's what changes.</h1>
      <p className="mt-2 mb-5 text-zinc-300">Tap a line to change your answer.</p>
      <div className="mb-6 rounded-[20px] bg-zinc-900 divide-y divide-zinc-800 overflow-hidden">
        {summary(answers).map((r) => (
          <button key={r.effect} onClick={() => onEdit(r.screen)} className="block w-full px-4 py-3 text-left">
            <span className="block text-[17px] font-bold leading-snug text-zinc-50">{r.answer || 'Left blank'}</span>
            <span className="block text-[15px] text-zinc-300">{r.answer ? r.effect : 'Nothing changes here until you answer.'}</span>
          </button>
        ))}
      </div>
      <div className="flex-1" />
      {error && <p role="alert" className="mb-3 rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>}
      <button onClick={onSave} disabled={busy} className={main}>{busy ? 'Saving…' : 'Looks right'}</button>
    </>
  )
}

// Full-screen flow. `redo` opens straight on the summary, to change saved answers.
export default function GetToKnow({ initial, redo, onClose }) {
  const [answers, setAnswers] = useState(initial || {})
  const [step, setStep]       = useState(redo ? LAST : -1) // -1 welcome, LAST summary
  const [editing, setEditing] = useState(false)
  const [busy, setBusy]       = useState(false)
  const [error, setError]     = useState('')
  const box = useRef(null)
  const screen = SCREENS[step]

  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } }, [])
  useEffect(() => { box.current.scrollTop = 0 }, [step])
  const go = (to, edit = false) => { setStep(to); setEditing(edit) }

  async function save() {
    setBusy(true); setError('')
    try { await saveProfile(answers); navigator.vibrate?.([10, 40, 20]); onClose() }
    catch { setError("That didn't save. Your answers are still here; try again in a moment."); setBusy(false) }
  }

  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label="Get to know you" className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950">
      <div key={step} className="animate-page-in min-h-full max-w-md mx-auto px-[22px] pt-6 pb-6 flex flex-col">
        {step === -1 && <Welcome onStart={() => go(0)} onClose={onClose} />}
        {screen && (
          <>
            <div className="h-11 mb-3.5 flex items-center gap-3">
              <button aria-label="Back" onClick={() => go(editing ? LAST : step - 1)} className="w-11 h-11 -ml-2.5 grid place-items-center text-zinc-300">
                <svg viewBox="0 0 24 24" className="w-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <Progress step={step} />
            </div>
            <h1 className="text-[30px] leading-[1.14] font-extrabold text-zinc-50">{screen.title}</h1>
            <p className="mt-2 mb-5 text-zinc-300">{screen.hint}</p>
            <div className="space-y-[22px] mb-6">
              {screen.fields.filter((f) => !f.when || f.when(answers)).map((f) => <Field key={f.id} field={f} answers={answers} value={answers[f.id]} onChange={(v) => setAnswers((a) => ({ ...a, [f.id]: v }))} />)}
            </div>
            <div className="flex-1" />
            <button onClick={() => go(editing ? LAST : step + 1)} className={main}>{editing ? 'Save' : step === LAST - 1 ? 'Finish' : screen.known ? "That's right" : 'Continue'}</button>
          </>
        )}
        {step === LAST && <Summary answers={answers} onEdit={(i) => go(i, true)} onSave={save} busy={busy} error={error} />}
      </div>
    </div>
  )
}
