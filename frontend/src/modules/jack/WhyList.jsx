// "Why Jack changed": each line is a real event, with the rule behind it
const DOT = { good: '#3DE0A6', info: '#2F5BFF', pending: '#FFC53D' }

export default function WhyList({ items, fresh = [] }) {
  const list = items.length ? items : [{ key: 'none', title: 'Nothing logged yet', detail: 'Jack moves when you do.' }]
  return (
    <section>
      <h2 className="head">Why Jack changed today</h2>
      <ul className="panel px-[18px] py-1.5">
        {list.map((e) => (
          <li key={e.key} className={`flex gap-3.5 py-3 ${fresh.includes(e.key) ? 'animate-pop' : ''}`}>
            <span className="w-3.5 h-3.5 mt-1 shrink-0 rounded-full bg-zinc-700" style={{ background: DOT[e.tone] }} aria-hidden="true" />
            <span><span className="block font-extrabold text-zinc-50">{e.title}</span><span className="block text-sm text-zinc-400">{e.detail}</span></span>
          </li>
        ))}
      </ul>
    </section>
  )
}
