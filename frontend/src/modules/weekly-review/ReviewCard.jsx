import { useState } from 'react'
import { api } from '../../lib/api'
import { account } from '../../lib/account'

// The review uses *bold* headers (WhatsApp style); show them as real headings
function ReviewText({ text }) {
  return (
    <div className="space-y-3 text-[14px] leading-relaxed text-zinc-200">
      {text.split(/\n+/).filter(Boolean).map((line, i) => {
        const head = line.match(/^\*([^*]+)\*:?$/)
        if (head) return <h3 key={i} className="pt-2 text-lg font-black text-acc">{head[1]}</h3>
        const bullet = /^\s*[-•]\s+/.test(line)
        const parts = line.replace(/^\s*[-•]\s+/, '').split(/(\*[^*]+\*)/g)
        return <p key={i} className={bullet ? 'relative pl-5 before:content-[""] before:absolute before:left-0 before:top-[0.55em] before:w-2.5 before:h-2.5 before:rounded-full before:bg-peach' : undefined}>{parts.map((p, j) => (/^\*.+\*$/.test(p) ? <strong key={j} className="text-zinc-50">{p.slice(1, -1)}</strong> : p))}</p>
      })}
    </div>
  )
}

export default function ReviewCard() {
  const [review, setReview] = useState('')
  const [busy, setBusy]     = useState(false)
  const [error, setError]   = useState('')
  const [wa, setWa]         = useState({ state: '', msg: '' })

  async function generate() {
    setBusy(true); setError('')
    try { setReview((await api('review/generate', { method: 'POST' })).review) }
    catch { setError("Couldn't write the review. Try again in a minute.") }
    setBusy(false)
  }
  async function send() {
    setWa({ state: 'sending', msg: '' })
    try { const d = await api('review/whatsapp', { method: 'POST' }); setWa({ state: 'sent', msg: d.message }) }
    catch (e) { setWa({ state: 'error', msg: e.message }) }
  }

  return (
    <div className="mt-4">
      {!review && <button onClick={generate} disabled={busy} className="chunk chunk-acc w-full h-12 rounded-[18px] text-[14px]">{busy ? 'Reading your week…' : 'Write my weekly review'}</button>}
      {error && <p role="alert" className="alert mt-3">{error}</p>}
      {review && (
        <article className="panel p-5 animate-page-in">
          <ReviewText text={review} />
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button onClick={generate} disabled={busy} className="tap h-11 rounded-[16px] bg-card font-extrabold text-zinc-50">{busy ? 'Rewriting…' : 'Rewrite'}</button>
            {account()?.whatsapp && <button onClick={send} disabled={wa.state === 'sending' || wa.state === 'sent'} className="tap h-11 rounded-[16px] bg-sage text-ink font-black">{wa.state === 'sending' ? 'Sending…' : wa.state === 'sent' ? 'Sent' : 'Send to WhatsApp'}</button>}
          </div>
          {wa.msg && <p className={`mt-3 text-sm ${wa.state === 'error' ? 'text-danger' : 'text-zinc-400'}`}>{wa.msg}</p>}
        </article>
      )}
    </div>
  )
}
