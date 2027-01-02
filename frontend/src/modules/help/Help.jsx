import { useState } from 'react'
import { account } from '../../lib/account'
import Full from '../../components/Full'
import Icon from '../../components/Icon'
import { STEPS } from '../tour/sample'
import { questions } from './questions'
import Message from './Message'

const PARTS = { today: ['sun', 'Today'], fuel: ['drop', 'Fuel'], train: ['bell', 'Train'], jack: ['send', 'Jack'], night: ['moon', 'Night'] }

const Question = ({ q, a }) => (
  <details className="group border-t border-line first:border-0">
    <summary className="min-h-[50px] py-2 flex items-center gap-2.5 text-[14px] font-bold"><span className="flex-1">{q}</span><Icon name="right" className="w-4 h-4 text-zinc-400 transition-transform group-open:rotate-90" /></summary>
    <p className="pb-3.5 pr-6 text-[14px] leading-snug">{a}</p>
  </details>
)

// Help, from the You tab: try a part again, find an answer, or write to the person who runs Life OS
export default function Help({ onTour, onClose }) {
  const [typed, setTyped] = useState(''), [writing, setWriting] = useState(false)
  const found = questions(typed), searching = typed.trim().length > 2
  return (
    <Full label="Help" onEscape={onClose}>
      <div className="min-h-[100dvh] px-4 text-zinc-50" style={{ paddingTop: 'calc(4px + env(safe-area-inset-top))', paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}>
        <header className="h-12 flex items-center"><button onClick={writing ? () => setWriting(false) : onClose} aria-label="Back" className="tap w-11 h-11 -ml-3 grid place-items-center"><Icon name="back" className="w-5 h-5" /></button><h1 className="title">{writing ? 'Send a message' : 'Help'}</h1></header>
        {writing ? <Message start={found.length ? '' : typed} onBack={() => { setWriting(false); setTyped('') }} /> : (
          <>
            <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Search help" placeholder="What’s the trouble?" className="field h-12" />
            {!searching && (
              <>
                <h2 className="head">Try each part</h2>
                <div className="grid grid-flow-col auto-cols-fr gap-1.5">{STEPS.map((s) => <button key={s} onClick={() => onTour({ only: s })} className="tap h-[70px] rounded-[16px] bg-tint flex flex-col items-center justify-center gap-1 font-bold"><Icon name={PARTS[s][0]} weight={2} />{PARTS[s][1]}</button>)}</div>
                <button onClick={() => onTour({})} className="chunk mt-2 w-full h-12 rounded-[16px] bg-zinc-800 text-[15px]">Play the whole practice day</button>
              </>
            )}
            <h2 className="head">{searching ? 'Answers' : 'Common questions'}</h2>
            <div className="panel px-4">{found.map((x) => <Question key={x.q} {...x} />)}{!found.length && <p className="py-4 text-[14px]">{account()?.owner ? 'Nothing on that yet.' : 'Nothing on that yet. Send it as a message.'}</p>}</div>
            {!account()?.owner && <button onClick={() => setWriting(true)} className="chunk chunk-deep mt-3.5 w-full h-[50px] rounded-[16px] text-[15px]">Send a message</button>}
            <p className="mt-4 px-0.5 leading-relaxed"><b>Chest pain, fainting or trouble breathing?</b> Stop and call <a href="tel:112" className="inline-block min-w-11 py-3 -my-3 font-black text-acc underline">112</a><br /><b>Feeling hopeless?</b> Tele-MANAS listens day and night, free: <a href="tel:14416" className="inline-block min-w-11 py-3 -my-3 font-black text-acc underline">14416</a></p>
          </>
        )}
      </div>
    </Full>
  )
}
