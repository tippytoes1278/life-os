import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { account } from '../../lib/account'
import { KINDS } from './Message'

const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const reply = (m) => `mailto:${m.email}?subject=${encodeURIComponent('Your Life OS message')}&body=${encodeURIComponent(`\n\n> ${m.text}`)}`

// For the owner, at the top of You: messages people sent from Help, until they are done
export default function Inbox() {
  const [list, setList] = useState([]), [error, setError] = useState(''), owner = account()?.owner
  useEffect(() => { if (owner) api('support').then(setList).catch(() => {}) }, [owner])
  async function done(id) {
    setError('')
    try { await api(`support/${id}/done`, { method: 'POST' }); setList((l) => l.filter((m) => m.id !== id)) } catch { setError('That didn’t save. Try again in a moment.') }
  }
  if (!list.length) return null
  const btn = 'tap h-11 inline-flex items-center px-3 text-[13px] font-extrabold text-acc'
  return (
    <section aria-label="Messages" className="panel mt-3 px-3.5 text-zinc-50">
      {error && <p role="alert" className="alert mt-2">{error}</p>}
      {list.map((m) => (
        <article key={m.id} className="pt-2.5 border-t border-line first:border-0">
          <p className="text-[12px] text-zinc-400 break-words">{KINDS[m.kind]}, {m.email}, {when(m.made_at)}</p>
          <p className="mt-0.5 text-[14px] leading-snug whitespace-pre-line break-words">{m.text}</p>
          <p className="-ml-3">{m.email && <a href={reply(m)} className={btn}>Reply by email</a>}<button onClick={() => done(m.id)} className={btn}>Done</button></p>
        </article>
      ))}
    </section>
  )
}
