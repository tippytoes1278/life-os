import Sheet from '../../components/Sheet'
import { GUIDE, swapsFor } from '../../data/exerciseGuide'
import { Thumb } from './demo/DemoStage'

const Option = ({ name, text, onPick }) => (
  <button onClick={onPick} className="tap w-full rounded-3xl bg-tint p-2 pr-3.5 flex items-center gap-3.5 text-left">
    <Thumb name={name} className="w-24 h-[72px]" />
    <span className="flex-1 min-w-0"><span className="block text-[17px] leading-tight font-black text-zinc-50">{name}</span>{text && <span className="block mt-0.5 text-sm text-zinc-400">{text}</span>}</span>
  </button>
)
const Head = ({ title, text }) => <><h2 className="pt-3 text-[26px] leading-tight font-black text-zinc-50">{title}</h2><p className="mt-1 mb-4 text-[15px] text-zinc-400">{text}</p></>
const Close = ({ children, onClick }) => <button onClick={onClick} className="tap mt-3 w-full h-14 text-[17px] font-extrabold text-zinc-50">{children}</button>

export function SwapSheet({ ex, exercises, lower, onPick, onClose }) {
  return (
    <Sheet label={`Swap ${ex.name}`} onClose={onClose}>
      <Head title={`Swap ${ex.name}`} text={`Same muscle. ${lower ? 'None of these bends your knees past 90 degrees.' : 'None of these is a barbell bench or an overhead press.'}`} />
      <div className="flex flex-col gap-2.5">
        {swapsFor(ex, exercises).map((n) => <Option key={n} name={n} text={n === ex.slot ? 'Your planned exercise' : GUIDE[n].why} onPick={() => onPick(n)} />)}
      </div>
      <Close onClick={onClose}>Keep this one</Close>
    </Sheet>
  )
}

export function HurtSheet({ canSwap, next, onStop, onSwap, onClose }) {
  return (
    <Sheet label="Something hurts" onClose={onClose}>
      <h2 className="pt-3 text-[30px] leading-[1.08] font-black text-zinc-50">Then this one stops today.</h2>
      <p className="mt-2.5 mb-5 font-medium text-zinc-300">Sharp pain is not something to push through. Train only what is pain-free. If the next one hurts too, call it a day and get it checked.</p>
      <button onClick={onStop} className="chunk chunk-pink w-full min-h-[64px] px-3 rounded-[22px] text-lg leading-tight">{next ? `Stop it, go to ${next}` : 'Stop it and finish'}</button>
      {canSwap && <button onClick={onSwap} className="quiet mt-4 w-full h-14 rounded-[20px] text-[17px]">Try a gentler swap</button>}
      <Close onClick={onClose}>It was nothing, go back</Close>
    </Sheet>
  )
}

export function PairSheet({ ex, exercises, onPick, onClose }) {
  return (
    <Sheet label="Pick a superset partner" onClose={onClose}>
      <Head title={`Superset ${ex.name} with`} text="You alternate sets, and rest after each round." />
      <div className="flex flex-col gap-2.5">
        {exercises.map((e, i) => e !== ex && !e.skipped && !e.sets.some((x) => x.done) && <Option key={e.name} name={e.name} text={e.superset && `Already in superset ${e.superset}`} onPick={() => onPick(i)} />)}
      </div>
    </Sheet>
  )
}
