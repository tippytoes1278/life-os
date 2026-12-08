import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import CompareSlider from '../modules/progress/CompareSlider'

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const configured    = CLOUD_NAME && CLOUD_NAME !== 'your_cloud_name'
const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export default function Progress() {
  const [photos, setPhotos]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [view, setView]           = useState('front')
  const [weight, setWeight]       = useState('')
  const [uploading, setUploading] = useState(null)
  const [error, setError]         = useState('')
  const fileRef = useRef(null)
  const typeRef = useRef('front')

  useEffect(() => {
    supabase.from('progress_photos').select('*').order('logged_at', { ascending: false })
      .then(({ data }) => setPhotos(data || [])).finally(() => setLoading(false))
  }, [])

  async function upload(file) {
    const type = typeRef.current
    if (!file) return
    if (!configured) return setError('Photo uploads need Cloudinary settings in Vercel (VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET).')
    setUploading(type); setError('')
    try {
      const fd = new FormData()
      fd.append('file', file); fd.append('upload_preset', UPLOAD_PRESET); fd.append('folder', 'life-os/progress')
      const cloud = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: fd }).then((r) => r.json())
      if (!cloud.secure_url) throw new Error(cloud.error?.message || 'upload failed')
      const { data, error: dbErr } = await supabase.from('progress_photos')
        .insert({ photo_url: cloud.secure_url, photo_type: type, weight_kg: weight || null }).select().single()
      if (dbErr) throw new Error(dbErr.message)
      setPhotos((p) => [data, ...p]); setView(type); navigator.vibrate?.([10, 40, 20])
    } catch (e) { setError(`That photo didn't save (${e.message}). Try again.`) }
    setUploading(null)
  }

  const ofType = photos.filter((p) => p.photo_type === view)
  const pair = ofType.length >= 2 ? { before: ofType[ofType.length - 1], after: ofType[0] } : null

  return (
    <div className="max-w-md mx-auto px-5 pt-6 space-y-6">
      <div role="tablist" className="flex gap-2">
        {['front', 'side'].map((t) => (
          <button key={t} role="tab" aria-selected={view === t} onClick={() => setView(t)}
            className={`h-9 px-4 rounded-full text-sm font-semibold capitalize ${view === t ? 'bg-zinc-50 text-zinc-950' : 'bg-zinc-900 text-zinc-300'}`}>{t}</button>
        ))}
      </div>

      {loading ? <div className="aspect-[3/4] rounded-[26px] bg-zinc-900/60 animate-pulse" />
        : pair ? <CompareSlider before={pair.before} after={pair.after} />
        : (
          <div className="aspect-[4/3] rounded-[26px] border-2 border-dashed border-zinc-700 grid place-items-center text-center px-8">
            <p className="text-zinc-300">{ofType.length ? 'One more ' : 'Two '}{view} photo{ofType.length ? '' : 's'} and you'll get a before/after slider here.</p>
          </div>
        )}

      <section className="rounded-[24px] bg-zinc-900/70 border border-white/5 p-4 space-y-3">
        <label className="flex items-center justify-between rounded-2xl bg-zinc-950/60 px-4 py-3">
          <span className="text-sm text-zinc-400">Weight today <span className="text-zinc-500">· optional</span></span>
          <span className="flex items-baseline gap-1"><input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="66.0"
            className="w-16 bg-transparent text-right text-xl font-extrabold tabular-nums text-zinc-50 placeholder:text-zinc-600 focus:outline-none" /><span className="text-xs text-zinc-500">kg</span></span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['front', 'side'].map((t) => (
            <button key={t} disabled={!!uploading} onClick={() => { typeRef.current = t; fileRef.current?.click() }}
              className="h-14 rounded-2xl bg-zinc-50 text-zinc-950 font-extrabold capitalize disabled:opacity-50 active:scale-[.97] transition">
              {uploading === t ? 'Uploading…' : `Add ${t}`}
            </button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      </section>

      {ofType.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-zinc-50 mb-3">All {view} photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {ofType.map((p) => (
              <figure key={p.id} className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-zinc-900">
                <img src={p.photo_url} alt={`${view} photo, ${fmt(p.logged_at)}`} className="w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 px-2 pb-1.5 pt-4 text-[11px] font-semibold text-zinc-50">{fmt(p.logged_at)}{p.weight_kg ? ` · ${p.weight_kg}kg` : ''}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
