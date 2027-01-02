import { useState, useEffect } from 'react'
import { API_URL } from '../../lib/api'
import { shrink } from '../../lib/photo'
import { JACK_SHOTS, JACK_ROUND } from '../camera/poses'
import PoseStrip from '../camera/PoseStrip'
import PoseCamera from '../camera/PoseCamera'
import StyleCompare from './StyleCompare'
import TurnReview from './TurnReview'

const post = (path, body) => fetch(`${API_URL}/api/avatar/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j })

// Make Jack look like you: four photos → realistic and cartoon side by side → you pick one.
// The server can also draw 16 body states from it (POST /render kind 'body'); nothing here starts that.
export default function AvatarStudio({ onClose, onDone }) {
  const [s, setS]         = useState(null)
  const [busy, setBusy]   = useState('')
  const [error, setError] = useState('')
  const [shots, setShots] = useState([])
  const [shot, setShot]   = useState(null) // the pose the camera is open on

  const load = () => fetch(`${API_URL}/api/avatar/status`).then((r) => r.json()).then(setS).catch(() => setError("Couldn't reach the server."))
  useEffect(() => { load() }, [])
  useEffect(() => { // show the existing master when reopening
    if (s && !s.missing.some((m) => m.kind === 'master') && !shots.length)
      fetch(`${API_URL}/api/avatar`).then((r) => r.json()).then((d) => setShots((d.renders || []).filter((r) => r.kind === 'master'))).catch(() => {})
  }, [s]) // eslint-disable-line react-hooks/exhaustive-deps

  async function savePhoto(file, shot) {
    await post('photo', { mime: 'image/jpeg', data: await shrink(file), face: shot.face, pose: shot.pose })
    load()
  }

  async function compare(looks, trial, again) {
    setError(''); setBusy(looks.length > 1 ? 'Drawing both versions of you… (up to a minute)' : 'Drawing you… (up to a minute)')
    const made = await Promise.allSettled(looks.map((style) => post('render', { kind: 'style', style, trial, again })))
    const bad = made.find((m) => m.status === 'rejected')
    if (bad) setError(bad.reason.message)
    await load(); setBusy('')
  }

  async function tryOld(file) { // one picture, kept large because it can be a sheet of several views
    setError(''); setBusy('Uploading your old photo…')
    try { await post('photo', { mime: 'image/jpeg', data: await shrink(file, 2600), trial: true }) } catch (e) { setError(e.message); setBusy(''); return }
    await compare(['real', 'cartoon'], true)
  }

  async function pick(style, trial) {
    setError(''); setBusy('Saving your Jack…')
    try { await post('style', { style, trial }); setShots([]); await load() } catch (e) { setError(e.message) }
    setBusy(''); onDone?.()
  }

  async function drawSides(sides, again) { // his back and sides, from the chosen front picture
    setError(''); setBusy(sides.length > 1 ? 'Drawing your back and sides… (up to a minute)' : 'Drawing… (up to a minute)')
    const made = await Promise.allSettled(sides.map((side) => post('render', { kind: 'turn', side, again })))
    const bad = made.find((m) => m.status === 'rejected')
    if (bad) setError(bad.reason.message)
    await load(); setBusy('')
  }

  async function useSides() {
    setError(''); setBusy('Saving…')
    try { await post('turn', {}); await load() } catch (e) { setError(e.message) }
    setBusy(''); onDone?.()
  }

  async function redoMaster() { setError(''); setBusy('Redrawing… (up to a minute)'); try { const r = await post('render', { kind: 'master' }); setShots([r]); await load() } catch (e) { setError(e.message) } setBusy(''); onDone?.() }

  const masterDone = s && !s.missing.some((m) => m.kind === 'master')
  const done = s ? [...(s.faces || []).map((f) => `face${f}`), ...(s.photo && s.recent ? ['body'] : []), ...(s.round || [])] : []
  const left = JACK_SHOTS.filter((x) => !done.includes(x.id)).length
  const btn = 'w-full h-12 rounded-2xl font-black disabled:opacity-50'

  return (
    <div className="fixed inset-0 !m-0 z-50 overflow-y-auto bg-zinc-950 px-5 pt-8 pb-12 animate-page-in" role="dialog" aria-modal="true" aria-label="Make Jack look like you">
      <div className="max-w-md mx-auto space-y-5">
        <header className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-zinc-50">Make Jack look like you</h2>
          <button onClick={onClose} className="h-11 px-3 text-sm font-semibold text-zinc-400">Close</button>
        </header>
        {!s && !error && <div className="h-40 rounded-2xl bg-zinc-900 animate-pulse" />}
        {error && <p role="alert" className="alert">{error}</p>}

        {s && !s.hasKey && <p className="text-zinc-300">The image key isn't set yet. Add <code>GEMINI_API_KEY</code> in Vercel → Settings → Environment Variables, then reopen this.</p>}
        {s?.keyError && <p className="text-danger text-sm">Gemini refused the key: {s.keyError}</p>}

        {s?.model && (
          <>
            <p className="text-sm text-zinc-500">Gemini key works · {s.model}</p>
            <div className="space-y-2">
              <PoseStrip shots={JACK_SHOTS} done={done} busy={busy} onPick={setShot} />
              <PoseStrip shots={JACK_ROUND} done={done} busy={busy} onPick={setShot} />
            </div>
            <p className="text-xs text-zinc-500">Tap a pose, line up with the outline, take the photo. The top row draws Jack; the bottom row draws his back and sides. Face a window, plain wall, shorts on, no filters. Photos stay private in your app and go to Google only to draw Jack.</p>

            {!s.style && <StyleCompare urls={s.styles || {}} trialUrls={s.trial || {}} onOld={tryOld} left={left} busy={!!busy} onMake={compare} onPick={pick} />}
            {s.style && masterDone && <TurnReview urls={s.turnNew || {}} waiting={s.turnWaiting} used={s.turnUsed} photos={s.round || []} busy={!!busy} onDraw={drawSides} onUse={useSides} />}
            {s.style && masterDone && (
              <div className="space-y-2">
                <p className="text-zinc-300">{left ? `This is your Jack for now. Take the top four photos (${left} to go) for the final one.` : s.stale ? 'You have new photos. Draw Jack again from them.' : 'This is your Jack now. New photos or a redraw change him everywhere in the app.'}</p>
                {!left && <button onClick={redoMaster} disabled={!!busy} className={`${btn} ${s.stale ? 'chunk chunk-acc' : 'bg-zinc-800 text-zinc-200'}`}>{s.stale ? 'Draw Jack from these photos' : 'Redraw the front picture'}</button>}
              </div>
            )}
          </>
        )}

        {busy && <p className="text-sm text-zinc-300 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-acc animate-pulse" />{busy}</p>}
        {s?.style && shots.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {shots.map((r) => r.url && <img key={r.url} src={r.url} alt={`Jack, muscle ${r.muscle}, body fat ${r.fat}`} className="w-full rounded-xl bg-zinc-900 animate-pop" />)}
          </div>
        )}
      </div>
      {shot && <PoseCamera shots={[...JACK_SHOTS, ...JACK_ROUND]} first={shot} done={done} onSave={savePhoto} onClose={() => setShot(null)} />}
    </div>
  )
}
