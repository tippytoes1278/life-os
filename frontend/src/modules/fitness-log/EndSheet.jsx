import { useState } from 'react'

// Leaving a session. Nothing ticked: quit (nothing saved). Something ticked: save it, pause it, or discard it.
export default function EndSheet({ done, saving, onSave, onPause, onDiscard, onClose }) {
  const [confirm, setConfirm] = useState(false)
  const btn = 'w-full h-12 rounded-2xl text-[15px] font-bold active:scale-[.98] transition disabled:opacity-50'

  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label="End workout">
      <button aria-label="Keep going" className="absolute inset-0 bg-[#14211A]/70" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto rounded-t-[22px] bg-zinc-950 px-4 pt-5 pb-8 space-y-3 animate-sheet-up">
        {done === 0 ? (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">Quit this workout?</h2>
            <p className="text-zinc-400 pb-2">Nothing has been logged, so nothing will be saved and it won't count as a session.</p>
            <button onClick={onDiscard} className={`${btn} chunk chunk-acc`}>Quit</button>
            <button onClick={onClose} className={`${btn} bg-tint text-zinc-50`}>Keep going</button>
          </>
        ) : confirm ? (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">Discard {done} set{done === 1 ? '' : 's'}?</h2>
            <p className="text-zinc-400 pb-2">They'll be deleted from this phone and won't be saved. This can't be undone.</p>
            <button onClick={onDiscard} className={`${btn} bg-[#C81E1E] text-white`}>Discard workout</button>
            <button onClick={() => setConfirm(false)} className={`${btn} bg-tint text-zinc-50`}>Go back</button>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold text-zinc-50">End workout</h2>
            <p className="text-zinc-400 pb-2">You've done {done} set{done === 1 ? '' : 's'}.</p>
            <button onClick={onSave} disabled={saving} className={`${btn} chunk chunk-acc`}>{saving ? 'Saving…' : `Finish and save ${done} set${done === 1 ? '' : 's'}`}</button>
            <button onClick={onPause} className={`${btn} bg-tint text-zinc-50`}>Pause for later</button>
            <button onClick={() => setConfirm(true)} className="w-full h-12 text-sm font-bold text-danger">Discard workout</button>
          </>
        )}
      </div>
    </div>
  )
}
