import { useCutout } from '../../lib/cutout'

const SIDES = [{ id: 'left', label: 'Left' }, { id: 'back', label: 'Back' }, { id: 'right', label: 'Right' }]

function Side({ side, url, busy, onAgain }) {
  const cut = useCutout(url)
  return (
    <figure className="min-w-0 rounded-[18px] bg-tint p-1.5">
      <div className="h-[230px] rounded-2xl bg-card overflow-hidden">{url && <img src={cut || url} alt={`Jack, ${side.label.toLowerCase()}`} className="w-full h-full object-contain animate-pop" />}</div>
      <figcaption className="pt-2 text-center text-[13px] font-extrabold text-zinc-50">{side.label}</figcaption>
      {url && <button onClick={() => onAgain([side.id], true)} disabled={busy} className="tap w-full min-h-[44px] text-[11px] leading-tight font-bold text-zinc-400">Redraw, about ₹12</button>}
    </figure>
  )
}

// Jack's back and sides, so he can turn round. Nothing is used in the app until he has seen all three and says yes.
export default function TurnReview({ urls, waiting, used, photos, busy, onDraw, onUse }) {
  const rest = SIDES.filter((s) => !urls[s.id]).map((s) => s.id), made = SIDES.length - rest.length
  const need = SIDES.filter((s) => !photos.includes(s.id))
  const big = 'chunk chunk-acc w-full h-12 rounded-2xl'
  if (used && !waiting) return <p className="text-[13px] text-zinc-400">Jack's back and sides are saved.</p>
  return (
    <section className="space-y-3" aria-label="Jack's back and sides">
      <p className="text-zinc-300">{made ? 'Does he match your front picture? He only turns in the app once you say yes.' : 'Draw your back and sides, so Jack can turn round.'}</p>
      {made > 0 && <div className="grid grid-cols-3 gap-1.5">{SIDES.map((s) => <Side key={s.id} side={s} url={urls[s.id]} busy={busy} onAgain={onDraw} />)}</div>}
      {need.length > 0 && rest.length > 0 && <p className="text-[12px] text-zinc-400">Take these photos first: {need.map((s) => s.label.toLowerCase()).join(', ')}.</p>}
      {rest.length > 0 && <button onClick={() => onDraw(rest)} disabled={busy || need.length > 0} className={`${big} disabled:opacity-50`}>{made ? 'Draw the missing one' + (rest.length > 1 ? 's' : '') : 'Draw all three'}, about ₹{rest.length * 12}</button>}
      {!rest.length && <button onClick={onUse} disabled={busy} className={big}>Use all three</button>}
    </section>
  )
}
