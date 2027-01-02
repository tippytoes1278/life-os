import { useState } from 'react'
import { api } from '../../lib/api'
import Jack from '../../components/Jack'

export const KINDS = { broke: 'Something broke', stuck: 'I’m stuck', idea: 'An idea' }

// A message to the owner. Only these words and the person's email go along.
export default function Message({ start, onBack }) {
  const [kind, setKind] = useState('broke'), [text, setText] = useState(start)
  const [state, setState] = useState('writing'), [error, setError] = useState('') // writing | sending | sent
  async function send() {
    setState('sending'); setError('')
    try { await api('support', { method: 'POST', body: { kind, text } }); navigator.vibrate?.([10, 40, 20]); setState('sent') }
    catch (e) { setState('writing'); setError(e.status ? e.message : 'That didn’t send. Check your connection and try again.') }
  }
  if (state === 'sent') return (
    <div role="status" className="pt-[16dvh] flex flex-col items-center text-center">
      <span className="w-[120px] h-[120px] rounded-full overflow-hidden bg-acc animate-pop"><Jack face /></span>
      <h2 className="mt-4 text-[22px] font-black">Sent</h2><p className="mt-1 mb-5 text-[14px]">The reply comes to your email.</p>
      <button onClick={onBack} className="quiet h-12 px-7 rounded-[16px] text-[15px]">Back to Help</button>
    </div>
  )
  return (
    <>
      <h2 className="head !mt-2">What is it about?</h2>
      <div className="flex flex-wrap gap-2">{Object.entries(KINDS).map(([id, t]) => <button key={id} aria-pressed={kind === id} onClick={() => setKind(id)} className={`tap h-11 px-4 rounded-full font-bold ${kind === id ? 'bg-deep text-white' : 'bg-tint'}`}>{t}</button>)}</div>
      <label htmlFor="help-text" className="head block">Tell me in your words</label>
      <textarea id="help-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="What happened, and on which screen?" className="field h-[150px] resize-none" />
      <p className="mt-2 mb-4 text-zinc-400">It goes to the person who runs Life OS, with your email so they can reply. Your logs and chats are not attached.</p>
      {error && <p role="alert" className="alert mb-2">{error}</p>}
      <button onClick={send} disabled={state === 'sending' || !text.trim()} className="chunk chunk-acc w-full h-[50px] rounded-[16px] text-[16px]">{state === 'sending' ? 'Sending…' : 'Send'}</button>
    </>
  )
}
