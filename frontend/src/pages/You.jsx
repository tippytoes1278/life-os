import { useState } from 'react'
import Progress from './Progress'
import WeeklyReview from './WeeklyReview'
import GetToKnow from '../modules/get-to-know/GetToKnow'
import { useProfile } from '../lib/profile'

const VIEWS = [{ id: 'review', label: 'Your week' }, { id: 'progress', label: 'Progress photos' }]

export default function You() {
  const [view, setView] = useState('review')
  const [asking, setAsking] = useState(false)
  const profile = useProfile()
  return (
    <>
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5">
        <h1 className="text-[34px] leading-tight font-extrabold text-zinc-50">You</h1>
        {profile && (
          <button onClick={() => setAsking(true)} className="w-full flex items-center justify-between rounded-2xl bg-zinc-900 border border-white/5 px-5 py-4 text-left">
            <span><span className="block font-bold text-zinc-50">About you</span><span className="block text-sm text-zinc-300">{profile.completed ? 'See or change your answers' : 'Eight short questions'}</span></span>
            <svg viewBox="0 0 24 24" className="w-5 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        )}
        {asking && <GetToKnow initial={profile.answers} redo={profile.completed} onClose={() => setAsking(false)} />}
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
