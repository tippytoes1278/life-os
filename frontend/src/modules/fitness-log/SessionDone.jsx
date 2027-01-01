import Celebration from '../../components/Celebration'
import { FEELS } from '../../data/exerciseGuide'

const kgReps = (x) => `${Number(x.weight_kg) > 0 ? `${x.weight_kg} × ` : ''}${x.reps || '?'}`

// Finish line: what you did, any new bests, and the way to the next step
export default function SessionDone({ result, onClose, onUndo }) {
  const { label, minutes, sets, volume, pbs = [], exercises = [] } = result
  const rest = label === 'Rest'
  const stats = [[minutes, 'minutes'], ...(sets ? [[sets, 'sets'], [Math.round(volume).toLocaleString('en-IN'), 'kg moved']] : [])].filter(([v]) => v)
  return (
    <Celebration kind="train" title={rest ? 'Rest day saved' : pbs.length ? 'New best!' : 'Session earned'} onDone={onClose} button="Back to Train"
      text={rest ? 'Recovery counts. Eat well and sleep early.' : '+2 gym points. Eat next, and it turns into muscle.'}
      second={onUndo ? "Undo, I didn't do this" : null} onSecond={onUndo}>
      {stats.length > 0 && <dl className="flex justify-center gap-2">{stats.map(([v, k]) => <div key={k} className="min-w-[100px] rounded-[20px] bg-white text-ink px-3 py-2.5 text-center"><dd className="text-2xl leading-tight font-black">{v}</dd><dt className="text-[13px] font-bold">{k}</dt></div>)}</dl>}
      {pbs.length > 0 && <ul className="mt-2.5 flex flex-col gap-2">{pbs.map((p) => <li key={p} className="rounded-[18px] bg-sun text-ink font-extrabold px-4 py-2.5 text-center">{p}</li>)}</ul>}
      {exercises.length > 0 && (
        <ul className="mt-2.5 rounded-3xl bg-white text-ink px-4 py-1">
          {exercises.map((e) => (
            <li key={e.name} className="min-h-[54px] py-2 flex items-center gap-2.5 border-b-2 border-[#F0E2EA] last:border-0">
              <span className="flex-1 min-w-0"><span className="block leading-tight font-black">{e.name}</span><span className="text-sm text-[#625A6B]">{e.sets.map(kgReps).join(', ')}</span></span>
              {e.feel && <span className="rounded-[14px] px-3 py-1.5 text-sm font-extrabold" style={{ background: FEELS[e.feel - 1].color }}>{FEELS[e.feel - 1].word}</span>}
            </li>
          ))}
        </ul>
      )}
    </Celebration>
  )
}
