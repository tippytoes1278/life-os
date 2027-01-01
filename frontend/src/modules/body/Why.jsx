import Icon from '../../components/Icon'
import { signed } from '../grow/GrowView'

const DOT = { good: 'bg-sage', info: 'bg-zinc-50', pending: 'bg-acc' }
const Fact = ({ name, value, sub }) => <span className="flex-1 min-w-0 leading-tight text-zinc-50"><span className="block text-[12px] text-zinc-400">{name}</span><b className="num text-[17px]">{value}</b> <span className="text-[12px] text-zinc-400">{sub}</span></span>

// Jack's body in two numbers. Open it for what moved him today; the Grow screen has the rest.
export default function Why({ g, items, onOpen }) {
  if (!g?.now) return null
  return (
    <details className="group panel mt-2 px-3.5">
      <summary className="min-h-[52px] py-2 flex items-center gap-4">
        <Fact name="Lean mass" value={`${signed(g.now.lean - g.from.lean, 2)} kg`} sub="so far" /><Fact name="Body fat" value={`~${Math.round(g.now.bf)}%`} sub={`${Math.round(g.now.bf - 2)} to ${Math.round(g.now.bf + 2)}`} />
        <Icon name="right" className="w-4 h-4 text-zinc-400 transition-transform group-open:rotate-90" />
      </summary>
      <ul className="border-t border-line py-1.5">
        {(items.length ? items : [{ key: 'none', title: 'Nothing logged yet', detail: 'Jack moves when you do.' }]).map((e) => (
          <li key={e.key} className="flex gap-2.5 py-1.5"><span className={`w-2 h-2 mt-[5px] shrink-0 rounded-full ${DOT[e.tone] || 'bg-zinc-700'}`} aria-hidden="true" /><span><b className="block text-zinc-50">{e.title}</b><span className="text-zinc-400">{e.detail}</span></span></li>
        ))}
      </ul>
      <button onClick={onOpen} className="tap w-full h-11 border-t border-line text-left font-bold text-acc">See how he grows from here</button>
    </details>
  )
}
