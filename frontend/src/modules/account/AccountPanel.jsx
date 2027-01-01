import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { account, signOut } from '../../lib/account'

// Who is signed in, signing out, and (for the owner) links for other people
export default function AccountPanel() {
  const me = account()
  const [people, setPeople] = useState([])
  const [link, setLink]     = useState(null) // { url, email }
  const [copied, setCopied] = useState(false)
  const [error, setError]   = useState('')
  useEffect(() => { if (me?.owner) api('account/people').then(setPeople).catch(() => {}) }, [me?.owner])
  if (!me) return null

  async function make(person) {
    setError(''); setCopied(false)
    try {
      const { code } = await api('account/links', { method: 'POST', body: { user: person?.id } })
      setLink({ url: `${window.location.origin}/?join=${code}`, email: person?.email })
    } catch (e) { setError(e.message) }
  }
  async function send() {
    try {
      if (navigator.share) return await navigator.share({ url: link.url })
      await navigator.clipboard.writeText(link.url); setCopied(true)
    } catch (e) { if (e.name !== 'AbortError') setError('Press and hold the link to copy it.') }
  }
  const leave = () => { if (window.confirm('Sign out on this device? An unfinished workout or check-in on it is lost.')) signOut().catch((e) => setError(e.message)) }
  const small = 'tap h-11 px-3 text-[13px] font-extrabold text-acc'

  return (
    <section className="panel mt-3 px-3.5 py-2" aria-label="Account">
      <div className="flex items-center min-h-[44px]">
        <span className="flex-1 min-w-0"><b className="block text-[14px] text-zinc-50">Account</b><span className="block truncate text-[12px] text-zinc-400">{me.email}</span></span>
        <button onClick={leave} className={small}>Sign out</button>
      </div>
      {me.owner && people.filter((p) => p.id !== me.id).map((p) => (
        <div key={p.id} className="flex items-center min-h-[44px]">
          <span className="flex-1 min-w-0 truncate text-[13px] text-zinc-300">{p.email}</span>
          <button onClick={() => make(p)} className={small}>New password link</button>
        </div>
      ))}
      {me.owner && <button onClick={() => make()} className={`${small} -ml-3`}>Invite someone</button>}
      {link && (
        <div className="mb-2 rounded-2xl bg-card p-3">
          <p className="text-[12px] text-zinc-400">{link.email ? `Lets ${link.email} choose a new password.` : 'Lets one person make their own account.'} Works once, for 7 days.</p>
          <p className="mt-1 break-all select-all text-[12px] text-zinc-50">{link.url}</p>
          <button onClick={send} className={`${small} -ml-3`}>{copied ? 'Copied' : navigator.share ? 'Share link' : 'Copy link'}</button>
        </div>
      )}
      {error && <p role="alert" className="alert mb-2">{error}</p>}
    </section>
  )
}
