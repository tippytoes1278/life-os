import { useState } from 'react'

const WORDS = {
  claim:    { title: 'Make your account', text: 'Life OS now has accounts. Everything you logged so far becomes yours, and only you can see it.', go: 'Make my account' },
  signin:   { title: 'Sign in', text: 'Once on this device, and it stays open after that.', go: 'Sign in' },
  join:     { title: 'Welcome to Life OS', text: 'Choose an email and a password. What you log is only for you.', go: 'Make my account' },
  password: { title: 'Choose a new password', go: 'Save and open' },
}

// One form for every way in. mode: claim | signin | join | password
export default function AccountForm({ mode, email: fixed, askPasscode, onSubmit }) {
  const [v, setV]       = useState({ email: fixed || '', password: '', passcode: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const w = WORDS[mode], fresh = mode !== 'signin', type = show ? 'text' : 'password'

  async function submit(e) {
    e.preventDefault()
    if (fresh && v.password.length < 8) return setError('Use a password of at least 8 characters.')
    setBusy(true); setError('')
    try { await onSubmit(v) } catch (err) { setError(err.message); setBusy(false) }
  }

  return (
    <>
      <h1 className="mt-7 text-[20px] leading-none font-black text-zinc-50">{w.title}</h1>
      <p className="mt-3 text-zinc-300">{w.text || `For ${fixed}.`}</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        {askPasscode && <input aria-label="Your Life OS passcode" type={type} required value={v.passcode} onChange={set('passcode')} placeholder="Your passcode so far" autoComplete="off" className="field h-12" />}
        <input aria-label="Email" type="email" required readOnly={!!fixed} hidden={!!fixed} value={v.email} onChange={set('email')} placeholder="Email" autoComplete="username" autoCapitalize="none" className="field h-12" />
        <input aria-label="Password" type={type} required value={v.password} onChange={set('password')} placeholder={fresh ? 'Password, at least 8 characters' : 'Password'}
          autoComplete={fresh ? 'new-password' : 'current-password'} className="field h-12" />
        <button type="button" onClick={() => setShow(!show)} className="h-11 px-1 text-[13px] font-extrabold text-acc">{show ? 'Hide password' : 'Show password'}</button>
        {error && <p role="alert" className="alert">{error}</p>}
        <button type="submit" disabled={busy} className="chunk chunk-acc w-full h-12 rounded-[18px] text-xl">{busy ? 'One moment…' : w.go}</button>
      </form>
      {mode === 'signin' && <p className="mt-4 text-[12px] text-zinc-400">Forgot it? Ask the person who invited you for a new password link.</p>}
    </>
  )
}
