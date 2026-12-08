import { useState } from 'react'
import Progress from './Progress'
import WeeklyReview from './WeeklyReview'

const VIEWS = [{ id: 'review', label: 'Weekly review' }, { id: 'progress', label: 'Progress photos' }]

export default function You() {
  const [view, setView] = useState('review')
  return (
    <>
      <div className="max-w-md mx-auto px-4 pt-6">
        <div role="tablist" className="grid grid-cols-2 rounded-full bg-zinc-900 border border-white/5 p-1">
          {VIEWS.map((v) => (
            <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}
              className={`h-9 rounded-full text-sm font-semibold transition-colors ${view === v.id ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>
              {v.label}
            </button>
          ))}
        </div>
      </div>
      <div key={view} className="animate-page-in">{view === 'review' ? <WeeklyReview /> : <Progress />}</div>
    </>
  )
}
