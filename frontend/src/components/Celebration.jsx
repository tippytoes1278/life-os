import Full from './Full'
import Jack from './Jack'

// Jack's outline filling with colour is the reward; the points sit beside him. `hero` puts something else in his place.
export default function Celebration({ title, text, button, hero, onDone, second, onSecond, children }) {
  return (
    <Full label={title} className="flex flex-col" onEscape={onDone}>
      {hero || <div className="relative h-[46dvh] min-h-[250px] shrink-0 overflow-hidden" aria-hidden="true">
        <span className="absolute left-1/2 top-[14%] w-[260px] h-[260px] -ml-[130px] rounded-full bg-acc animate-[burst_.7s_cubic-bezier(.2,.9,.2,1)_both]" />
        <Jack face className="absolute left-1/2 bottom-0 h-[92%] w-[300px] -translate-x-1/2 grayscale opacity-40" />
        <Jack face className="absolute left-1/2 bottom-0 h-[92%] w-[300px] -translate-x-1/2 animate-[fillup_1.1s_cubic-bezier(.3,.8,.2,1)_.15s_both]" />
      </div>}
      <div className="relative -mt-5 flex-1 rounded-t-[22px] bg-zinc-950 px-4 pt-5">
        <h2 className="text-[26px] leading-none font-black text-zinc-50">{title}</h2>
        <p className="mt-2 text-[15px] leading-snug text-zinc-300">{text}</p>
        {children && <div className="pt-4">{children}</div>}
      </div>
      <div className="sticky bottom-0 bg-zinc-950 px-4 pt-3" style={{ paddingBottom: 'calc(18px + env(safe-area-inset-bottom))' }}>
        <button onClick={onDone} className="chunk chunk-acc w-full h-12 rounded-[16px] text-[15px]">{button}</button>
        {second && <button onClick={onSecond} className="tap mt-1.5 w-full h-11 font-bold text-zinc-300">{second}</button>}
      </div>
    </Full>
  )
}
