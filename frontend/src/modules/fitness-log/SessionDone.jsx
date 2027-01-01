import Celebration from '../../components/Celebration'

// Finish line: what you did, any new bests, and the way to the next step
export default function SessionDone({ result, onClose, onUndo }) {
  const { label, minutes, sets, volume, pbs = [] } = result
  const rest = label === 'Rest'
  const stats = [[minutes, 'minutes'], ...(sets ? [[sets, 'sets'], [Math.round(volume).toLocaleString('en-IN'), 'kg moved']] : [])].filter(([v]) => v)
  return (
    <Celebration kind="train" title={rest ? 'Rest day saved' : pbs.length ? 'New best!' : 'Session earned'} onDone={onClose} button="Back to Train"
      text={rest ? 'Recovery counts. Eat well and sleep early.' : '+2 gym points. Eat next, and it turns into muscle.'}
      second={onUndo ? "Undo, I didn't do this" : null} onSecond={onUndo}>
      {stats.length > 0 && <dl className="flex justify-center gap-2">{stats.map(([v, k]) => <div key={k} className="min-w-[100px] rounded-[20px] bg-white text-ink px-3 py-2.5 text-center"><dd className="text-2xl leading-tight font-black">{v}</dd><dt className="text-[13px] font-bold">{k}</dt></div>)}</dl>}
      {pbs.length > 0 && <ul className="mt-2.5 flex flex-col gap-2">{pbs.map((p) => <li key={p} className="rounded-[18px] bg-sun text-ink font-extrabold px-4 py-2.5 text-center">{p}</li>)}</ul>}
    </Celebration>
  )
}
