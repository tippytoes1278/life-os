import { useCutout } from '../../lib/cutout'

const LOOKS = [{ id: 'real', label: 'Realistic' }, { id: 'cartoon', label: '3D cartoon' }]

function Look({ look, url, busy, onPick, onAgain }) {
  const cut = useCutout(url)
  return (
    <figure className="rounded-[20px] bg-tint p-2 pb-2.5">
      <div className="h-[330px] rounded-2xl bg-card overflow-hidden">{url && <img src={cut || url} alt={`${look.label} Jack`} className="w-full h-full object-contain animate-pop" />}</div>
      <figcaption className="py-2 text-center text-[14px] font-extrabold text-zinc-50">{look.label}</figcaption>
      <button onClick={() => onPick(look.id)} disabled={busy || !url} className="chunk chunk-acc w-full h-11 rounded-2xl text-[13px]">Use this one</button>
      {url && <button onClick={() => onAgain(look.id)} disabled={busy} className="tap mt-1 w-full h-10 text-[12px] font-bold text-zinc-400">Redraw, about ₹12</button>}
    </figure>
  )
}

// The same photos drawn both ways, next to each other. Picking one sets Jack's look.
// Until the new photos are in, old photos can be tried instead: `trial` marks those pictures.
export default function StyleCompare({ urls, trialUrls, left, busy, onMake, onPick, onOld }) {
  const trial = left > 0, have = trial ? trialUrls : urls
  const made = LOOKS.filter((l) => have[l.id]).length
  const rest = LOOKS.filter((l) => !have[l.id]).map((l) => l.id)
  const big = 'chunk chunk-acc w-full h-12 rounded-2xl grid place-items-center'
  return (
    <section className="space-y-3">
      {trial && <p className="text-zinc-300">{made ? 'Drawn from your old photos. Pick the look you like; the final Jack comes from your new photos.' : `Take the top four photos (${left} to go), or try both looks now with an old photo.`}</p>}
      {made > 0 && <div className="grid grid-cols-2 gap-2">{LOOKS.map((l) => <Look key={l.id} look={l} url={have[l.id]} busy={busy} onPick={(id) => onPick(id, trial)} onAgain={(id) => onMake([id], trial, true)} />)}</div>}
      {made === 1 && <button onClick={() => onMake(rest, trial)} disabled={busy} className={big}>Draw the missing one</button>}
      {!made && (trial
        ? <label className={`${big} cursor-pointer ${busy ? 'opacity-50 pointer-events-none' : ''}`}>Compare with an old photo<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onOld(f) }} /></label>
        : <button onClick={() => onMake(rest)} disabled={busy} className={big}>Compare realistic and cartoon</button>)}
      {!made && <p className="text-xs text-zinc-500 text-center">Makes two pictures, about ₹24 of your Google credit.</p>}
    </section>
  )
}
