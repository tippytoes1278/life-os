// "Why Jack changed": each line is a real event, and tapping it shows the rule behind it.
const DOT = { good: 'bg-lifestyle', info: 'bg-gym', pending: 'bg-business' }

export default function WhyList({ items, fresh = [] }) {
  if (!items.length) {
    return <p className="text-sm text-zinc-400 px-1">Nothing logged yet today. Jack moves when you do.</p>
  }
  return (
    <ul className="rounded-[22px] bg-zinc-900/70 border border-white/5 divide-y divide-white/5">
      {items.map((e) => (
        <li key={e.key} className={fresh.includes(e.key) ? 'animate-pop' : ''}>
          <details className="group">
            <summary className="list-none cursor-pointer flex items-center gap-3 px-4 min-h-[52px] py-2">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${DOT[e.tone]}`} aria-hidden="true" />
              <span className={`flex-1 text-[15px] font-semibold ${e.tone === 'pending' ? 'text-business' : 'text-zinc-100'}`}>{e.title}</span>
              {fresh.includes(e.key) && <span className="text-[11px] font-bold text-lifestyle">New</span>}
              <span className="text-zinc-500 text-lg leading-none group-open:rotate-45 transition" aria-hidden="true">+</span>
            </summary>
            <p className="px-4 pb-3 -mt-1 pl-9 text-sm text-zinc-400 leading-snug">{e.detail}</p>
          </details>
        </li>
      ))}
    </ul>
  )
}
