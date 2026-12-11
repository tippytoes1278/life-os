// Finish line: what you did, any new bests, and the Gym track nudge.
export default function SessionDone({ result, onClose, onUndo }) {
  const { label, minutes, sets, volume, pbs = [] } = result
  return (
    <div className="fixed inset-0 !m-0 z-50 overflow-y-auto bg-zinc-950 px-6 pt-16 pb-10 text-center animate-page-in" role="dialog" aria-modal="true">
      <div className="mx-auto w-28 h-28 rounded-full grid place-items-center text-6xl bg-gym/20 ring-4 ring-gym/40">{pbs.length ? '🏆' : '💪'}</div>
      <h2 className="mt-8 text-[38px] leading-tight font-extrabold text-zinc-50">{pbs.length ? 'New best. Jack felt that.' : `${label} done.`}</h2>
      <p className="mt-2 text-zinc-400">Your Gym ring just got thicker. It'll show in tomorrow's chapter.</p>
      <dl className="mt-8 grid grid-cols-3 gap-2">
        {[['Minutes', minutes], ['Sets', sets], ['Kg moved', Math.round(volume).toLocaleString('en-IN')]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-zinc-900 py-4">
            <dd className="text-2xl font-extrabold tabular-nums text-zinc-50">{v}</dd>
            <dt className="text-xs text-zinc-500 mt-1">{k}</dt>
          </div>
        ))}
      </dl>
      {pbs.length > 0 && (
        <ul className="mt-6 space-y-2 text-left">
          {pbs.map((p) => <li key={p} className="rounded-2xl bg-business/15 text-business font-semibold px-4 py-3">🏆 {p}</li>)}
        </ul>
      )}
      <button onClick={onClose} className="mt-10 w-full h-14 rounded-2xl bg-zinc-50 text-zinc-950 font-bold">Back to Train</button>
      {onUndo && <button onClick={onUndo} className="mt-3 w-full h-12 text-sm font-bold text-zinc-400">Undo, I didn't do this</button>}
    </div>
  )
}
