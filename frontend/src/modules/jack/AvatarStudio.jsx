import { useState, useEffect, useRef } from 'react'
import { API_URL } from '../../lib/api'

const post = (path, body) => fetch(`${API_URL}/api/avatar/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j })

// Resize on the phone so the upload stays small (longest side 1280px, JPEG)
function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height))
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.88).split(',')[1])
    }
    img.onerror = () => reject(new Error("That file isn't an image this phone can read."))
    img.src = URL.createObjectURL(file)
  })
}

function PhotoSlot({ title, hint, ...input }) {
  return (
    <label className="block rounded-2xl border border-dashed border-zinc-600 p-3 cursor-pointer focus-within:border-acc">
      <span className="block font-bold text-zinc-100">{title}</span>
      <span className="block text-xs text-zinc-400">{hint}</span>
      <input type="file" accept="image/*" className="sr-only" {...input} />
    </label>
  )
}

// Make Jack look like you: a full-length photo and up to 3 of your face → master render (you approve it) → the 16 body states.
export default function AvatarStudio({ onClose, onDone }) {
  const [s, setS]         = useState(null)
  const [busy, setBusy]   = useState('')
  const [error, setError] = useState('')
  const [shots, setShots] = useState([])
  const stop = useRef(false)

  const load = () => fetch(`${API_URL}/api/avatar/status`).then((r) => r.json()).then(setS).catch(() => setError("Couldn't reach the server."))
  useEffect(() => { load() }, [])
  useEffect(() => { // show the existing master when reopening
    if (s && !s.missing.some((m) => m.kind === 'master') && !shots.length)
      fetch(`${API_URL}/api/avatar`).then((r) => r.json()).then((d) => setShots((d.renders || []).filter((r) => r.kind === 'master'))).catch(() => {})
  }, [s]) // eslint-disable-line react-hooks/exhaustive-deps

  async function addPhoto(e) {
    const files = [...(e.target.files || [])], face = e.target.multiple
    e.target.value = '' // so the same photo can be picked again
    if (!files.length) return
    if (files.length > 3) return setError('Pick up to three face photos.')
    setError(''); setBusy(files.length > 1 ? 'Uploading your photos…' : 'Uploading your photo…')
    try {
      const ready = await Promise.all(files.map(shrink)) // check they all open before replacing the old ones
      for (let i = 0; i < ready.length; i++) await post('photo', { mime: 'image/jpeg', data: ready[i], ...(face && { face: i }) })
    } catch (err) { setError(err.message) }
    await load(); setBusy('')
  }

  async function run(onlyMaster) {
    setError(''); stop.current = false
    const queue = (s?.missing || []).filter((m) => (onlyMaster ? m.kind === 'master' : m.kind === 'body'))
    for (let i = 0; i < queue.length && !stop.current; i++) {
      const m = queue[i]
      setBusy(m.kind === 'master' ? 'Drawing you in the movie style… (up to a minute)' : `Rendering body ${i + 1} of ${queue.length}…`)
      try { const r = await post('render', m); setShots((x) => [...x, r]) } catch (err) { setError(err.message); break }
    }
    setBusy(''); await load(); onDone?.()
  }

  async function redoMaster() { setError(''); setBusy('Redrawing… (up to a minute)'); try { const r = await post('render', { kind: 'master' }); setShots([r]) } catch (e) { setError(e.message) } setBusy(''); onDone?.() }

  const masterDone = s && !s.missing.some((m) => m.kind === 'master')
  const bodyLeft = s ? s.missing.filter((m) => m.kind === 'body').length : 0
  const btn = 'w-full h-12 rounded-2xl font-black disabled:opacity-50'

  return (
    <div className="fixed inset-0 !m-0 z-50 overflow-y-auto bg-zinc-950 px-5 pt-8 pb-12 animate-page-in" role="dialog" aria-modal="true" aria-label="Make Jack look like you">
      <div className="max-w-md mx-auto space-y-5">
        <header className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-zinc-50">Make Jack look like you</h2>
          <button onClick={() => { stop.current = true; onClose() }} className="h-11 px-3 text-sm font-semibold text-zinc-400">Close</button>
        </header>
        {!s && !error && <div className="h-40 rounded-2xl bg-zinc-900 animate-pulse" />}
        {error && <p role="alert" className="alert">{error}</p>}

        {s && !s.hasKey && <p className="text-zinc-300">The image key isn't set yet. Add <code>GEMINI_API_KEY</code> in Vercel → Settings → Environment Variables, then reopen this.</p>}
        {s?.keyError && <p className="text-danger text-sm">Gemini refused the key: {s.keyError}</p>}

        {s?.model && (
          <>
            <p className="text-sm text-zinc-500">Gemini key works · {s.model} · {s.done} of {s.total} renders made</p>
            <div className="grid grid-cols-2 gap-2">
              <PhotoSlot title={s.photo ? 'Full-length photo saved' : 'Add a full-length photo'} hint={s.photo ? 'Tap to replace it.' : 'Front-facing, good light.'} onChange={addPhoto} disabled={!!busy} />
              <PhotoSlot multiple title={s.faces ? `${s.faces} face photo${s.faces > 1 ? 's' : ''} saved` : 'Add face photos'} hint={s.faces ? 'Tap to replace them.' : 'Up to 3: front, left, right.'} onChange={addPhoto} disabled={!!busy} />
            </div>
            <p className="text-xs text-zinc-500">Kept privately in your app. Sent to Google only to draw Jack.</p>

            {s.photo && !masterDone && <button onClick={() => run(true)} disabled={!!busy} className={`${btn} chunk chunk-acc`}>Draw my Jack</button>}
            {masterDone && bodyLeft > 0 && (
              <div className="space-y-2">
                <p className="text-zinc-300">Is this you? The other 16 pictures copy it. If you added new photos or the face is off, redraw it first.</p>
                <button onClick={() => run(false)} disabled={!!busy} className={`${btn} chunk chunk-acc`}>Looks like me. Render all {bodyLeft} bodies</button>
                <button onClick={redoMaster} disabled={!!busy} className={`${btn} bg-zinc-800 text-zinc-200`}>Redraw this one</button>
              </div>
            )}
            {masterDone && bodyLeft === 0 && <p className="text-sage font-semibold">All done. Jack now changes with your logs.</p>}
          </>
        )}

        {busy && <p className="text-sm text-zinc-300 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-acc animate-pulse" />{busy}</p>}
        {busy && bodyLeft > 0 && masterDone && <button onClick={() => { stop.current = true }} className="text-sm font-semibold text-zinc-400">Pause after this one</button>}
        {shots.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {shots.map((r) => r.url && <img key={r.url} src={r.url} alt={`Jack, muscle ${r.muscle}, body fat ${r.fat}`} className="w-full rounded-xl bg-zinc-900 animate-pop" />)}
          </div>
        )}
      </div>
    </div>
  )
}
