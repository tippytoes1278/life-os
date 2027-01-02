import { useState } from 'react'
import Changes from './Changes'
import { short } from './PathGraph'

const SCALE = [5, 40], at = (n) => `${((Math.min(SCALE[1], Math.max(SCALE[0], n)) - SCALE[0]) / (SCALE[1] - SCALE[0])) * 100}%`

// Always a band, never one number
const FatRange = ({ range: [lo, hi], measured }) => (
  <div className="border-t border-line py-2">
    <div className="flex items-baseline"><b className="flex-1">Body fat, from the photos</b><span className="num text-[15px]">{lo} to {hi}%</span></div>
    <span className="relative block h-[10px] mt-1.5 rounded-full bg-card" aria-hidden="true"><span className="absolute inset-y-0 rounded-full bg-acc" style={{ left: at(lo), width: `calc(${at(hi)} - ${at(lo)})` }} />{measured && <span className="absolute -inset-y-1 w-[3px] bg-zinc-50" style={{ left: at(measured.value) }} />}</span>
    <p className="mt-1 text-[12px] text-zinc-400">{measured ? `Measured ${measured.value}% on ${short(measured.date)}. ` : ''}A photo can’t see under the skin, so this stays a range. Your waist shows the change better.</p>
  </div>
)

const List = ({ title, items }) => items.length > 0 && <div className="border-t border-line py-2"><b>{title}</b>{items.map((t) => <p key={t} className="mt-1">{t}</p>)}</div>

function Next({ r, onAnswer }) {
  if (!r.words.next.length) return null
  const yes = Object.values(r.answers).includes('yes')
  return (
    <div className="border-t border-line py-2">
      <b>What I’d do next</b>
      {r.words.next.map((n, i) => (
        <div key={i} className="mt-2 rounded-2xl bg-card p-3">
          <p className="font-bold">{n.do}</p>{n.why && <p className="text-[12px] text-zinc-400">{n.why}</p>}
          <div role="group" aria-label={`Your answer: ${n.do}`} className="mt-2 flex gap-2">{[['yes', 'Yes'], ['no', 'Not now']].map(([v, name]) => <button key={v} aria-pressed={r.answers[i] === v} onClick={() => onAnswer(i, r.answers[i] === v ? null : v)} className={`tap h-9 px-4 rounded-full text-[12px] font-bold ${r.answers[i] === v ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>{name}</button>)}</div>
        </div>
      ))}
      <p className="mt-2 text-[12px] text-zinc-400">{yes ? 'Your yes is saved. It doesn’t change your plan by itself.' : 'Only suggestions. Your plan stays as it is.'}</p>
    </div>
  )
}

// The photos Jack was drawn from can be the first set, so the next one has something to stand against
function UseJacks({ date, onFirst }) {
  const [day, setDay] = useState(date), [busy, setBusy] = useState(false)
  const go = async () => { setBusy(true); await onFirst(day); setBusy(false) }
  return (
    <div className="mt-2.5 rounded-2xl bg-card p-3">
      <p>You already took front, side and back photos for your Jack. Use them as your first set?</p>
      <label className="mt-2 flex items-center gap-2"><span className="flex-1 text-zinc-400">Taken on</span><input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="h-11 rounded-xl bg-tint px-2 text-[16px] text-zinc-50" /></label>
      <button onClick={go} disabled={busy || !day} className="quiet mt-2 w-full h-11 rounded-[14px]">{busy ? 'Adding…' : 'Use those photos'}</button>
    </div>
  )
}

export default function Review({ v }) {
  const { data, busy, error, run, answer, first } = v, r = data?.review, f = r?.facts
  if (!data && !error) return <div className="panel mt-2 h-[120px] animate-pulse" />
  return (
    <section aria-label="Jack’s review" aria-busy={busy} className="panel mt-2 px-3.5 py-3 text-zinc-50">
      <p className="text-zinc-400">Jack’s review{f && ` · ${short(f.date)}${f.against ? ` against ${short(f.against)}` : ', your first set'}`}</p>
      {error && <p role="alert" className="alert mt-2">{error}</p>}
      {busy && <p role="status" className="py-3 font-bold animate-pulse">Looking at your photos twice, so he doesn’t fool himself. About a minute.</p>}
      {!busy && data?.waiting && <button onClick={run} className="chunk chunk-acc mt-2 w-full h-12 rounded-[16px] text-[15px]">{r ? 'Review what’s new' : 'Ask Jack to review my photos'}</button>}
      {!r && !busy && <p className="mt-2 text-zinc-400">{data?.set ? 'He compares your photos with an earlier set, then checks them against your weight, waist and lifts.' : 'Take your three photos above and Jack tells you what changed, what’s behind and what to do next.'}</p>}
      {data?.jack && !busy && <UseJacks date={data.jack} onFirst={first} />}
      {r && !busy && (
        <div className="mt-2">
          <h3 className="pb-2 text-[17px] leading-snug font-black">{r.words.headline}</h3>
          <List title={f.against ? 'What changed' : 'Where you stand'} items={r.words.changed} />
          <List title={f.against ? 'What’s behind' : 'Where to start'} items={r.words.behind} />
          <Next r={r} onAnswer={answer} />
          {f.photos.bodyFat && <FatRange range={f.photos.bodyFat} measured={f.measuredFat} />}
          {f.against && <details className="border-t border-line pt-2"><summary className="tap min-h-[36px] flex items-center font-bold text-acc">Every change, and how sure it is</summary><Changes f={f} /></details>}
        </div>
      )}
    </section>
  )
}
