import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { account, setAccount, wipeDevice } from '../../lib/account'
import AccountForm from './AccountForm'

const code = new URLSearchParams(window.location.search).get('join') // from a one-time link

// Jack above every way in: the built-in one, because nothing private loads before signing in
const Scene = () => (
  <div className="relative shrink-0 -mx-6 h-[38dvh] min-h-[200px] overflow-hidden" aria-hidden="true">
    <span className="absolute left-1/2 bottom-[-30px] w-[270px] h-[270px] -ml-[135px] rounded-full bg-acc" />
    <img src="/jack/bust.webp" alt="" className="absolute left-1/2 bottom-0 h-[94%] max-w-none -translate-x-1/2" />
  </div>
)

// Nothing in the app loads until someone is signed in. A known device opens straight away (also offline) and is re-checked behind.
export default function AccountGate({ children }) {
  const [state, setState] = useState(account() && !code ? 'open' : 'checking') // checking | open | offline | badlink | claim | signin | join | password
  const [info, setInfo]   = useState({})

  function enter(user, keepDevice) {
    const before = account()
    if (before?.id === user.id) { setAccount(user); return setState('open') }
    if (!keepDevice) wipeDevice() // someone else's drafts, plan or chat
    if (!setAccount(user)) return setState('open') // can't be remembered here, and then nothing old is either
    window.location.replace('/') // start clean: screens hold what they loaded for the last person
  }

  async function check() {
    try {
      if (code) {
        const { email } = await api(`account/invite/${encodeURIComponent(code)}`)
        setInfo({ email }); return setState(email ? 'password' : 'join')
      }
      const a = await api('account')
      if (a.user) return enter(a.user, !account())
      setInfo({ askPasscode: a.setup && !a.unlocked }); setState(a.setup ? 'claim' : 'signin')
    } catch (e) {
      if (code && /link/.test(e.message)) return setState('badlink')
      setState((s) => (s === 'open' ? s : 'offline'))
    }
  }
  useEffect(() => {
    check()
    // Another tab signed out or changed person: this one must not go on showing the old one
    const other = (e) => { if (e.key === null || e.key === 'account') window.location.reload() }
    window.addEventListener('storage', other)
    return () => window.removeEventListener('storage', other)
  }, [])

  async function submit({ email, password, passcode }) {
    const [path, body] = { claim: ['claim', { email, password, passcode }], signin: ['sign-in', { email, password }] }[state] || ['join', { code, email, password }]
    await api(`account/${path}`, { method: 'POST', body })
    const { user } = await api('account')
    if (!user) throw new Error("This browser didn't keep you signed in. Allow cookies for Life OS, then try again.")
    enter(user, state === 'claim')
  }

  if (state === 'open') return children
  if (state === 'checking') return <div className="min-h-screen" aria-label="Opening Life OS" />
  const note = { offline: ["Can't reach Life OS", 'Check your connection, then try again.'], badlink: ["This link doesn't work", 'It was already used or is too old. Ask for a new one, or sign in if you have an account.'] }[state]
  return (
    <main className="min-h-screen max-w-md mx-auto px-6 flex flex-col pb-10">
      <Scene />
      {note ? (
        <div className="mt-7 flex flex-col gap-4">
          <h1 className="text-[20px] leading-none font-black text-zinc-50">{note[0]}</h1>
          <p className="text-zinc-300">{note[1]}</p>
          <button onClick={() => window.location.replace(state === 'badlink' ? '/' : window.location.href)} className="chunk chunk-acc h-12 rounded-[18px] text-xl">{state === 'badlink' ? 'Go to sign in' : 'Try again'}</button>
        </div>
      ) : <AccountForm key={state} mode={state} {...info} onSubmit={submit} />}
    </main>
  )
}
