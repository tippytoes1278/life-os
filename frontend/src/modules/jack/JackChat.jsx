import { useState, useRef, useEffect } from 'react'
import Jack from '../../components/Jack'
import Icon from '../../components/Icon'
import { useJackChat } from './useJackChat'

const ASKS = ['Only 20 minutes today', 'No energy', 'Something hurts', 'Swap my dinner']

// Talk to your coach. Jack knows today's plan and what you've logged.
export default function JackChat({ opener, physique }) {
  const { lines, busy, error, ask } = useJackChat()
  const [text, setText] = useState('')
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [lines, busy])

  async function send(t) {
    setText('')
    if (!(await ask(t))) setText(t)
  }

  return (
    <section aria-label="Ask Jack" className="mt-3.5 rounded-[30px] bg-tint p-4">
      <div className="flex items-end gap-2.5">
        <span className="w-14 h-14 shrink-0 rounded-full overflow-hidden bg-sun"><Jack face physique={physique} /></span>
        <div ref={box} aria-live="polite" className="flex-1 min-w-0 max-h-[46dvh] overflow-y-auto flex flex-col gap-2">
          {[{ from: 'jack', text: opener }, ...lines].map((l, i) => (
            <p key={i} className={`max-w-[92%] px-3.5 py-2.5 text-base leading-snug font-bold whitespace-pre-line break-words ${l.from === 'you' ? 'self-end rounded-[18px] rounded-br-[4px] bg-pink text-white animate-pop' : 'self-start rounded-[18px] rounded-bl-[4px] bg-card text-zinc-50'}`}>{l.text}</p>
          ))}
          {busy && <p className="self-start rounded-[18px] rounded-bl-[4px] bg-card px-4 py-3.5 flex gap-1.5" aria-label="Jack is typing">{[0, 1, 2].map((i) => <span key={i} className="w-2.5 h-2.5 rounded-full bg-zinc-600 animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />)}</p>}
        </div>
      </div>
      {error && <p role="alert" className="alert mt-3">{error}</p>}
      <div className="row gap-2 mt-3.5">
        {ASKS.map((q) => <button key={q} disabled={busy} onClick={() => send(q)} className="tap shrink-0 h-11 px-4 rounded-full bg-gym text-white text-[15px] font-extrabold">{q}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="mt-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Ask Jack anything" aria-label="Message Jack" enterKeyHint="send"
          className="flex-1 min-w-0 h-[52px] rounded-full bg-card px-5 text-base font-semibold text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink" />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="tap w-[52px] h-[52px] shrink-0 rounded-full bg-pink text-white grid place-items-center"><Icon name="send" weight={3} /></button>
      </form>
    </section>
  )
}
