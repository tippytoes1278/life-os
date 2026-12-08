import { useState } from 'react'
import Progress from './Progress'
import WeeklyReview from './WeeklyReview'

const VIEWS = [{ id: 'review', label: 'Your week' }, { id: 'progress', label: 'Progress photos' }]

export default function You() {
  const [view, setView] = useState('review')
  return (
    <>
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5">
        <h1 className="text-[34px] leading-tight font-extrabold text-zinc-50">You</h1>
        <div role="tablist" className="grid grid-cols-2 rounded-full bg-zinc-900 border border-white/5 p-1">
          {VIEWS.map((v) => (
            <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}
              className={`h-10 rounded-full text-sm font-bold transition-colors ${view === v.id ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>
              {v.label}
            </button>
          ))}
        </div>
      </div>
      <div key={view} className="animate-page-in">{view === 'review' ? <WeeklyReview /> : <Progress />}</div>
    </>
  )
}
