import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Full from '../../components/Full'
import Icon from '../../components/Icon'
import PoseOutline from './PoseOutline'
import { useCamera, beeper } from './useCamera'

const TIMERS = [0, 3, 10]
const round = 'tap w-12 h-12 rounded-full bg-white/15 grid place-items-center'

// Take a photo inside an outline. Opens on the back camera, for someone else to hold the phone; the selfie camera adds a timer.
// onSave(file, shot) stores it; then the next pose that isn't done comes up.
export default function PoseCamera({ shots, first, done = [], onSave, onClose }) {
  const [shot, setShot]     = useState(first)
  const [facing, setFacing] = useState('environment')
  const [timer, setTimer]   = useState(0)
  const [count, setCount]   = useState(null)
  const [pic, setPic]       = useState(null) // { file, url } waiting for a yes
  const [busy, setBusy]     = useState(false)
  const [error, setError]   = useState('')
  const taken = useRef(new Set(done))
  const sound = useRef(null)
  const { video, state, snap } = useCamera(facing)
  const mirrored = facing === 'user'

  useEffect(() => () => pic && URL.revokeObjectURL(pic.url), [pic])
  useEffect(() => () => sound.current?.close(), [])
  useEffect(() => {
    if (count === null) return
    if (count > 0) { sound.current?.beep(count === 1); const t = setTimeout(() => setCount(count - 1), 1000); return () => clearTimeout(t) }
    setCount(null)
    snap().then(show).catch((e) => setError(e.message))
  }, [count]) // eslint-disable-line react-hooks/exhaustive-deps

  const show = (file) => { setError(''); setPic({ file, url: URL.createObjectURL(file) }) }
  const shoot = () => { setError(''); if (timer && !sound.current) sound.current = beeper(); setCount(count === null ? timer : null) }

  async function use() {
    setBusy(true); setError('')
    try {
      await onSave(pic.file, shot)
      navigator.vibrate?.(20); taken.current.add(shot.id)
      const next = shots.find((s) => !taken.current.has(s.id))
      if (!next) return onClose()
      setShot(next); setTimer(mirrored ? next.timer : 0); setPic(null)
    } catch (e) { setError(e.message) }
    setBusy(false)
  }

  return createPortal(
    <Full label={`${shot.label} photo`} bg="#0B100D" color="#fff" className="h-full flex flex-col" onEscape={onClose}>
      <header className="flex items-center gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <div className="flex-1 min-w-0"><h2 className="text-[17px] font-extrabold">{shot.label}</h2><p className="text-[13px] leading-snug text-white/75">{shot.tip}</p></div>
        <button onClick={onClose} aria-label="Close camera" className={round}><Icon name="close" className="w-5 h-5" /></button>
      </header>

      <div className="relative flex-1 min-h-0 mx-2 rounded-[22px] overflow-hidden bg-white/5">
        <video ref={video} playsInline muted autoPlay className={`absolute inset-0 w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`} />
        {pic ? <img src={pic.url} alt={`Your ${shot.label.toLowerCase()} photo`} className="absolute inset-0 w-full h-full object-contain bg-[#0B100D]" />
          : <PoseOutline shot={shot} mirrored={mirrored} className="absolute inset-0 m-auto w-full h-full p-3 drop-shadow-[0_0_3px_#000]" />}
        {count > 0 && <p aria-live="assertive" className="absolute inset-0 grid place-items-center text-[150px] font-black drop-shadow-[0_0_12px_#000]">{count}</p>}
        {!pic && state === 'off' && <p className="absolute inset-x-4 bottom-4 rounded-2xl bg-black/70 p-3 text-center text-[13px]">The camera is off. Allow it in your phone's settings, or pick a photo from your gallery.</p>}
        {error && <p role="alert" className="absolute inset-x-4 top-4 rounded-2xl bg-acc p-3 text-center text-[13px] font-bold text-ink">{error}</p>}
      </div>

      <footer className="px-6 pt-4 pb-[max(18px,env(safe-area-inset-bottom))]">
        {pic ? (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { setPic(null); setError('') }} disabled={busy} className="tap h-14 rounded-[18px] bg-white/15 text-[15px] font-bold">Retake</button>
            <button onClick={use} disabled={busy} className="chunk chunk-acc h-14 rounded-[18px] text-[15px]">{busy ? 'Saving…' : 'Use this photo'}</button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <label className={`${round} cursor-pointer focus-within:ring-2 ring-acc`}><Icon name="image" className="w-5 h-5" label="Pick from gallery" />
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { setCount(null); show(f) } }} /></label>
            <button onClick={() => setTimer(TIMERS[(TIMERS.indexOf(timer) + 1) % 3])} disabled={count !== null} aria-label={timer ? `Timer: ${timer} seconds` : 'Timer: off'} className={`${round} text-[13px] font-extrabold`}>{timer ? `${timer}s` : 'Off'}</button>
            <button onClick={shoot} disabled={state !== 'on'} aria-label={count === null ? 'Take photo' : 'Stop the timer'} className="tap w-[72px] h-[72px] rounded-full border-4 border-white p-1"><span className={`block w-full h-full bg-acc ${count === null ? 'rounded-full' : 'rounded-2xl scale-75'}`} /></button>
            <span className="w-12" aria-hidden="true" />
            <button onClick={() => { setFacing(mirrored ? 'environment' : 'user'); setTimer(mirrored ? 0 : shot.timer) }} disabled={count !== null} aria-label={mirrored ? 'Use back camera' : 'Use selfie camera'} className={round}><Icon name="swap" className="w-5 h-5" /></button>
          </div>
        )}
      </footer>
    </Full>, document.body)
}
