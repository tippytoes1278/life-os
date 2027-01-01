import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { localDateStr } from '../lib/date'
import { savePhoto } from '../lib/progressPhotos'
import { PROGRESS_SHOTS } from '../modules/camera/poses'
import PoseStrip from '../modules/camera/PoseStrip'
import PoseCamera from '../modules/camera/PoseCamera'
import CompareSlider from '../modules/progress/CompareSlider'

const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export default function Progress() {
  const [photos, setPhotos]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [view, setView]           = useState('front')
  const [weight, setWeight]       = useState('')
  const [shot, setShot]           = useState(null) // the pose the camera is open on

  useEffect(() => {
    api('photos').then(setPhotos).catch(() => {}).finally(() => setLoading(false))
  }, [])

  async function save(file, { id: type }) {
    const data = await savePhoto(file, type, weight)
    setPhotos((p) => [data, ...p]); setView(type)
  }

  const today = photos.filter((p) => localDateStr(new Date(p.logged_at)) === localDateStr()).map((p) => p.photo_type)
  const ofType = photos.filter((p) => p.photo_type === view)
  const pair = ofType.length >= 2 ? { before: ofType[ofType.length - 1], after: ofType[0] } : null

  return (
    <div className="mt-4 space-y-5">
      <div role="tablist" className="flex gap-2">
        {['front', 'side', 'back'].map((t) => (
          <button key={t} role="tab" aria-selected={view === t} onClick={() => setView(t)}
            className={`tap h-11 px-5 rounded-full text-[13px] font-extrabold capitalize ${view === t ? 'bg-zinc-50 text-zinc-950' : 'bg-tint text-zinc-50'}`}>{t}</button>
        ))}
      </div>

      {loading ? <div className="aspect-[3/4] rounded-[18px] bg-tint animate-pulse" />
        : pair ? <CompareSlider before={pair.before} after={pair.after} />
        : (
          <div className="aspect-[4/3] rounded-[18px] border-2 border-dashed border-zinc-700 grid place-items-center text-center px-8">
            <p className="text-zinc-300">{ofType.length ? 'One more ' : 'Two '}{view} photo{ofType.length ? '' : 's'} and you'll get a before/after slider here.</p>
          </div>
        )}

      <section className="rounded-[18px] bg-tint p-4 space-y-3">
        <label className="flex items-center justify-between rounded-2xl bg-card px-4 py-3">
          <span className="text-sm text-zinc-400">Weight today <span className="text-zinc-500">· optional</span></span>
          <span className="flex items-baseline gap-1"><input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="66.0"
            className="w-16 bg-transparent text-right text-xl font-extrabold tabular-nums text-zinc-50 placeholder:text-zinc-600 focus:outline-none" /><span className="text-[11.5px] text-zinc-500">kg</span></span>
        </label>
        <PoseStrip shots={PROGRESS_SHOTS} done={today} onPick={setShot} />
        <p className="text-[11.5px] text-zinc-400">Tap a pose, line up with the outline, take the photo. Same spot, light and distance each time, so the change is you.</p>
      </section>

      {ofType.length > 0 && (
        <section>
          <h2 className="head">All {view} photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {ofType.map((p) => (
              <figure key={p.id} className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-zinc-900">
                <img src={p.photo_url} alt={`${view} photo, ${fmt(p.logged_at)}`} className="w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 px-2 pb-1.5 pt-4 text-[11.5px] font-semibold text-white">{fmt(p.logged_at)}{p.weight_kg ? ` · ${p.weight_kg}kg` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {shot && <PoseCamera shots={PROGRESS_SHOTS} first={shot} done={today} onSave={save} onClose={() => setShot(null)} />}
    </div>
  )
}
