import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

const SEEN = 'passcode_ok' // this device got in before: open straight away (also offline), and re-check in the background
const seen = () => { try { return localStorage.getItem(SEEN) === '1' } catch { return false } }
const remember = (ok) => { try { ok ? localStorage.setItem(SEEN, '1') : localStorage.removeItem(SEEN) } catch { /* private mode */ } }

const field = 'w-full h-14 rounded-2xl bg-zinc-900 border border-zinc-600 px-4 text-lg text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-violet-400'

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
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col justify-center gap-5">
      <h1 className="text-[32px] leading-tight font-extrabold text-zinc-50">Can't reach Life OS</h1>
      <p className="text-zinc-300">Check your connection, then try again.</p>
      <button onClick={() => { setState('checking'); check() }} className="h-14 rounded-2xl bg-zinc-50 text-zinc-950 font-bold">Try again</button>
    </main>
  )

  const choosing = state === 'choose'
  const type = show ? 'text' : 'password'
  return (
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col justify-center">
      <h1 className="text-[34px] leading-tight font-extrabold text-zinc-50">{choosing ? 'Choose your passcode' : 'Enter your passcode'}</h1>
      <p className="mt-3 text-zinc-300">{choosing ? "Only someone with this passcode can open Life OS. You'll enter it once on each phone or laptop." : "Once on this device, and it stays open after that."}</p>
      <form onSubmit={submit} className="mt-8 space-y-3">
        <input aria-label="Passcode" type={type} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={choosing ? 'At least 6 characters' : 'Passcode'}
          autoComplete={choosing ? 'new-password' : 'current-password'} className={field} />
        {choosing && <input aria-label="Passcode again" type={type} value={again} onChange={(e) => setAgain(e.target.value)} placeholder="Type it again" autoComplete="new-password" className={field} />}
        <button type="button" onClick={() => setShow(!show)} className="h-11 px-1 text-sm font-semibold text-violet-300">{show ? 'Hide passcode' : 'Show passcode'}</button>
        {error && <p role="alert" className="rounded-2xl bg-red-500/10 text-red-300 text-sm px-4 py-3">{error}</p>}
        <button type="submit" disabled={busy} className="w-full h-14 rounded-2xl bg-zinc-50 text-zinc-950 text-lg font-bold disabled:opacity-60 active:scale-[.98] transition">{busy ? 'One moment…' : choosing ? 'Lock Life OS' : 'Open Life OS'}</button>
      </form>
    </main>
  )
}
