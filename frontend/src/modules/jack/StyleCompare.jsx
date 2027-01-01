import { useCutout } from '../../lib/cutout'

const LOOKS = [{ id: 'real', label: 'Realistic' }, { id: 'cartoon', label: '3D cartoon' }]

function Look({ look, url, busy, onPick }) {
  const cut = useCutout(url)
  return (
    <figure className="rounded-[20px] bg-tint p-2 pb-2.5">
      <div className="h-[330px] rounded-2xl bg-card overflow-hidden">{url && <img src={cut || url} alt={`${look.label} Jack`} className="w-full h-full object-contain animate-pop" />}</div>
      <figcaption className="py-2 text-center text-[14px] font-extrabold text-zinc-50">{look.label}</figcaption>
      <button onClick={() => onPick(look.id)} disabled={busy || !url} className="chunk chunk-acc w-full h-11 rounded-2xl text-[13px]">Use this one</button>
    </figure>
  )
}

// The same photos drawn both ways, next to each other. Picking one sets Jack's look.
export default function StyleCompare({ urls, left, busy, onMake, onPick }) {
  const made = LOOKS.filter((l) => urls[l.id]).length
  return (
    <section className="space-y-3">
      {left > 0 ? <p className="text-zinc-300">Take the top four photos first: {left} to go. Then see yourself realistic and as a cartoon, side by side.</p> : (
        <>
          {made > 0 && <div className="grid grid-cols-2 gap-2">{LOOKS.map((l) => <Look key={l.id} look={l} url={urls[l.id]} busy={busy} onPick={onPick} />)}</div>}
          {made < 2 && <button onClick={() => onMake(LOOKS.filter((l) => !urls[l.id]).map((l) => l.id))} disabled={busy} className="chunk chunk-acc w-full h-12 rounded-2xl">{made ? 'Draw the missing one' : 'Compare realistic and cartoon'}</button>}
          {!made && <p className="text-xs text-zinc-500 text-center">Makes two pictures, about ₹24 of your Google credit.</p>}
        </>
      )}
    </section>
  )
}
