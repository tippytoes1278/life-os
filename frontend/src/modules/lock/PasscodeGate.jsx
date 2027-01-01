import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { Drawn } from '../../components/Jack'
import Workshop from '../../components/Workshop'

const SEEN = 'passcode_ok' // this device got in before: open straight away (also offline), and re-check in the background
const seen = () => { try { return localStorage.getItem(SEEN) === '1' } catch { return false } }
const remember = (ok) => { try { ok ? localStorage.setItem(SEEN, '1') : localStorage.removeItem(SEEN) } catch { /* private mode */ } }

const field = 'field h-[60px] text-lg'

// The workshop at sunrise, above every lock screen
const Scene = () => (
  <div className="relative shrink-0 -mx-6 h-[38dvh] min-h-[230px] rounded-b-[40px] overflow-hidden bg-sunset" aria-hidden="true">
    <span className="absolute left-1/2 bottom-6 w-[210px] h-[210px] -ml-[105px] rounded-full bg-[#FFD45C]" /><Workshop className="h-[120px]" />
    <div className="absolute left-1/2 bottom-0 w-[220px] h-[220px] -ml-[110px] animate-breathe"><Drawn className="w-full h-full" /></div>
  </div>
)

// Nothing in the app loads until this device has the passcode
export default function PasscodeGate({ children }) {
  const [state, setState] = useState(seen() ? 'open' : 'checking') // checking | choose | enter | open | offline
  const [pass, setPass]   = useState('')
  const [again, setAgain] = useState('')
  const [show, setShow]   = useState(false)
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState('')

  function check() {
    api('lock').then((l) => { remember(l.open); setState(l.open ? 'open' : l.set ? 'enter' : 'choose') })
      .catch(() => setState((s) => (s === 'open' ? s : 'offline')))
  }
  useEffect(check, [])

  async function submit(e) {
    e.preventDefault()
    if (pass.length < 6) return setError('Use at least 6 characters.')
    if (state === 'choose' && pass !== again) return setError("Those two don't match. Type the same passcode twice.")
    setBusy(true); setError('')
    try {
      await api(state === 'choose' ? 'lock' : 'lock/open', { method: 'POST', body: { passcode: pass } })
      remember(true); setState('open')
    } catch (err) { setError(err.message) }
    setBusy(false)
  }

  if (state === 'open') return children
  if (state === 'checking') return <div className="min-h-screen" aria-label="Opening Life OS" />
  if (state === 'offline') return (
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col gap-5">
      <Scene />
      <h1 className="mt-4 text-[38px] leading-none font-black text-zinc-50">Can't reach Life OS</h1>
      <p className="text-zinc-300">Check your connection, then try again.</p>
      <button onClick={() => { setState('checking'); check() }} className="chunk chunk-pink h-16 rounded-[22px] text-xl">Try again</button>
    </main>
  )

  const choosing = state === 'choose'
  const type = show ? 'text' : 'password'
  return (
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col pb-10">
      <Scene />
      <h1 className="mt-7 text-[38px] leading-none font-black text-zinc-50">{choosing ? 'Choose your passcode' : 'Enter your passcode'}</h1>
      <p className="mt-3 text-zinc-300">{choosing ? "Only someone with this passcode can open Life OS. You'll enter it once on each phone or laptop." : "Once on this device, and it stays open after that."}</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input aria-label="Passcode" type={type} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={choosing ? 'At least 6 characters' : 'Passcode'}
          autoComplete={choosing ? 'new-password' : 'current-password'} className={field} />
        {choosing && <input aria-label="Passcode again" type={type} value={again} onChange={(e) => setAgain(e.target.value)} placeholder="Type it again" autoComplete="new-password" className={field} />}
        <button type="button" onClick={() => setShow(!show)} className="h-11 px-1 text-[15px] font-extrabold text-pink">{show ? 'Hide passcode' : 'Show passcode'}</button>
        {error && <p role="alert" className="alert">{error}</p>}
        <button type="submit" disabled={busy} className="chunk chunk-pink w-full h-16 rounded-[22px] text-xl">{busy ? 'One moment…' : choosing ? 'Lock Life OS' : 'Open Life OS'}</button>
      </form>
    </main>
  )
}
