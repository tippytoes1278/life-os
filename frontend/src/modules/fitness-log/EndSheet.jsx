import { useState } from 'react'

// Leaving a session. Nothing ticked: quit (nothing saved). Something ticked: save it, pause it, or discard it.
export default function EndSheet({ done, saving, onSave, onPause, onDiscard, onClose }) {
  const [confirm, setConfirm] = useState(false)
  const btn = 'w-full h-14 rounded-2xl font-extrabold active:scale-[.98] transition disabled:opacity-50'

  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label="End workout">
      <button aria-label="Keep going" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto rounded-t-[28px] bg-zinc-900 border-t border-white/10 p-6 pb-10 space-y-3 animate-sheet-up">
        {done === 0 ? (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">Quit this workout?</h2>
            <p className="text-zinc-400 pb-2">Nothing has been logged, so nothing will be saved and it won't count as a session.</p>
            <button onClick={onDiscard} className={`${btn} bg-zinc-50 text-zinc-950`}>Quit</button>
            <button onClick={onClose} className={`${btn} bg-zinc-800 text-zinc-200`}>Keep going</button>
          </>
        ) : confirm ? (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">Discard {done} set{done === 1 ? '' : 's'}?</h2>
            <p className="text-zinc-400 pb-2">They'll be deleted from this phone and won't be saved. This can't be undone.</p>
            <button onClick={onDiscard} className={`${btn} bg-red-500 text-white`}>Discard workout</button>
            <button onClick={() => setConfirm(false)} className={`${btn} bg-zinc-800 text-zinc-200`}>Go back</button>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">End workout</h2>
            <p className="text-zinc-400 pb-2">You've done {done} set{done === 1 ? '' : 's'}.</p>
            <button onClick={onSave} disabled={saving} className={`${btn} bg-business text-zinc-950`}>{saving ? 'Saving…' : `Finish and save ${done} set${done === 1 ? '' : 's'}`}</button>
            <button onClick={onPause} className={`${btn} bg-zinc-800 text-zinc-200`}>Pause for later</button>
            <button onClick={() => setConfirm(true)} className="w-full h-12 text-sm font-bold text-red-300">Discard workout</button>
          </>
        )}
      </div>
    </div>
  )
}
