import { Fragment, useState, useRef, useEffect } from 'react'
import Jack from '../../components/Jack'
import Icon from '../../components/Icon'
import ChangeCard from './ChangeCard'
import RecipeSheet from '../setup/RecipeSheet'
import { useJackChat } from './useJackChat'

const ASKS = ['Only 20 minutes today', 'No energy', 'Something hurts', 'Swap my dinner']

// Talk to your coach. Jack knows today's plan and what you've logged.
export default function JackChat({ opener, physique }) {
  const { lines, busy, error, ask, mark } = useJackChat()
  const [recipe, setRecipe] = useState(null)
  const [text, setText] = useState('')
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [lines, busy])

  async function send(t) {
    setText('')
    if (!(await ask(t))) setText(t)
  }

  return (
    <section aria-label="Ask Jack">
      <div className="relative min-h-[212px] -mx-3.5 pl-[176px] pr-3.5 pt-2 pb-3 flex items-end overflow-hidden">
        <Jack face physique={physique} label="Jack" className="absolute -left-4 bottom-0 w-[196px] h-[212px]" />
        <div className="relative w-full flex flex-wrap gap-1.5">
          <p className="w-full mb-1 rounded-[16px] rounded-bl-[4px] bg-tint px-3.5 py-2.5 text-[15px] leading-snug text-zinc-50 animate-pop">{opener}</p>
          {ASKS.map((q) => <button key={q} disabled={busy} onClick={() => send(q)} className="tap h-9 px-3 rounded-full border border-zinc-600 text-zinc-50">{q}</button>)}
        </div>
      </div>
      <div className="panel relative p-2.5">
        {(lines.length > 0 || busy) && (
          <div ref={box} aria-live="polite" className="max-h-[42dvh] overflow-y-auto flex flex-col gap-1.5 pb-2.5">
            {lines.map((l, i) => <Fragment key={i}><p className={`max-w-[86%] px-3 py-2 text-[14px] leading-snug whitespace-pre-line break-words rounded-[14px] ${l.from === 'you' ? 'self-end rounded-br-[4px] bg-deep text-white animate-pop' : 'self-start rounded-bl-[4px] bg-card text-zinc-50'}`}>{l.text}</p>
              {l.card?.kind === 'change' && <ChangeCard card={l.card} onState={(s) => mark(i, s)} />}
              {l.card?.kind === 'recipe' && <button onClick={() => setRecipe(l.card.recipe)} className="chunk chunk-deep self-start h-11 px-4 rounded-[14px] text-[14px]">Open the recipe</button>}</Fragment>)}
            {busy && <p className="self-start rounded-[14px] rounded-bl-[4px] bg-card px-3.5 py-3 flex gap-1.5" aria-label="Jack is typing">{[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-zinc-600 animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />)}</p>}
          </div>
        )}
        {error && <p role="alert" className="alert mb-2">{error}</p>}
        <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Ask Jack anything" aria-label="Message Jack" enterKeyHint="send" className="field !bg-card !py-2 h-11 flex-1 min-w-0" />
          <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="tap w-11 h-11 shrink-0 rounded-2xl bg-acc text-ink grid place-items-center"><Icon name="send" className="w-5 h-5" /></button>
        </form>
      </div>
      {recipe && <RecipeSheet meal={recipe.name} ready={recipe} onClose={() => setRecipe(null)} />}
    </section>
  )
}
