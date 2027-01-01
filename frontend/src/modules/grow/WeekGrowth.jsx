import Icon from '../../components/Icon'
import { weekDays } from '../../lib/date'
import { SESSIONS, dayShare, potential } from './model'

// This week's sessions as four blocks that fill: training starts one, food and sleep finish it
export default function WeekGrowth({ g, onNavigate }) {
  const pot = potential(g.now.lean, g.level), each = pot / SESSIONS, days = g.body.days
  const done = weekDays().filter((d) => !d.future && days[d.key]?.lift).map((d) => dayShare(days[d.key], g.now.w, d.key < g.today).bank)
  const blocks = Array.from({ length: Math.max(SESSIONS, done.length) }, (_, i) => done[i] ?? 0), grams = Math.round(done.slice(0, SESSIONS).reduce((n, b) => n + b, 0) * each)
  const t = days[g.today] || {}, now = dayShare(t, g.now.w), left = Math.round((1 - now.bank) * each)
  const say = !t.lift ? (done.length ? 'Food and sleep finish what training starts.' : 'Your first session this week starts the first block.')
    : now.food < 0.9 ? `Trained. ${left} g of growth is waiting for food and sleep.` : !now.sleep ? `Fed. ${left} g left, and sleep finishes it.` : 'Full day. All of today’s growth is banked.'
  const items = [['Trained', t.lift, 'train'], ['Protein', now.food >= 0.9 || (!t.lift && t.protein >= 1.6 * g.now.w), 'fuel', `${t.protein || 0} g`], ['Lights out', t.onTime, 'today:evening', 'by 9:45']]
  return (
    <section className="panel mt-2 px-3.5 py-3 text-zinc-50">
      <p className="flex justify-between"><b>This week’s growth</b><span><b>{grams}</b> of about {Math.round(pot)} g</span></p>
      <div className="mt-2 flex gap-[3px]" role="img" aria-label={`${done.length} of ${SESSIONS} sessions this week`}>{blocks.map((b, i) => <span key={i} className="relative flex-1 h-3 rounded bg-card overflow-hidden"><span className="absolute inset-y-0 left-0 bg-acc transition-[width] duration-500" style={{ width: `${b * 100}%` }} /></span>)}</div>
      <p className="mt-2 text-zinc-400">{say}</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {items.map(([name, ok, to, sub]) => <button key={name} onClick={() => onNavigate(to)} className={`tap h-12 rounded-[14px] px-1 leading-tight ${ok ? 'bg-deep text-white' : 'bg-card'}`}><b className="flex items-center justify-center gap-1">{name}{ok && <Icon name="check" className="w-3.5 h-3.5" weight={3.5} label="done" />}</b><span className={`block text-[12px] ${ok ? '' : 'text-zinc-400'}`}>{sub || (ok ? 'logged' : 'today')}</span></button>)}
      </div>
    </section>
  )
}
