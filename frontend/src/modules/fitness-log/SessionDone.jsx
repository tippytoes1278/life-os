import Celebration from '../../components/Celebration'
import { FEELS } from '../../data/exerciseGuide'
import PumpHero from '../grow/PumpHero'
import { pumpFrom } from '../grow/pump'

const kgReps = (x) => `${Number(x.weight_kg) > 0 ? `${x.weight_kg} × ` : ''}${x.reps || '?'}`

// Finish line: what you did, any new bests, and the way to the next step
export default function SessionDone({ result, onClose, onUndo }) {
  const { label, minutes, sets, volume, pbs = [], exercises = [] } = result
  const rest = label === 'Rest', pump = pumpFrom(exercises, result.type)
  const stats = [[minutes, 'minutes'], ...(sets ? [[sets, 'sets'], [Math.round(volume).toLocaleString('en-IN'), 'kg moved']] : [])].filter(([v]) => v)
  return (
    <Celebration title={rest ? 'Rest day saved' : pbs.length ? 'New best!' : 'Session earned'} onDone={onClose} button="Back to Train"
      text={rest ? 'Recovery counts. Eat well and sleep early.' : '+2 gym points. Eat next, and it turns into muscle.'}
      second={onUndo ? "Undo, I didn't do this" : null} onSecond={onUndo}
      hero={exercises.length > 0 && Object.keys(pump).length > 0 && <PumpHero pump={pump} before note="Gone in an hour or two. What you build stays." className="h-[50dvh] min-h-[290px] shrink-0 pb-5" />}>
      {stats.length > 0 && <dl className="grid grid-flow-col gap-2">{stats.map(([v, k]) => <div key={k} className="rounded-[16px] bg-tint text-zinc-50 px-3 py-2.5 text-center"><dd className="text-2xl leading-tight font-black">{v}</dd><dt className="text-[11.5px] font-bold">{k}</dt></div>)}</dl>}
      {pbs.length > 0 && <ul className="mt-2.5 flex flex-col gap-2">{pbs.map((p) => <li key={p} className="rounded-[18px] bg-acc text-ink font-bold px-4 py-2">{p}</li>)}</ul>}
      {exercises.length > 0 && (
        <ul className="mt-2.5 rounded-3xl bg-tint text-zinc-50 px-4 py-1">
          {exercises.map((e) => (
            <li key={e.name} className="min-h-[48px] py-2 flex items-center gap-2.5 border-b border-line last:border-0">
              <span className="flex-1 min-w-0"><span className="block leading-tight font-black">{e.name}</span><span className="text-sm text-zinc-400">{e.sets.map(kgReps).join(', ')}</span></span>
              {e.feel && <span className="rounded-full px-2.5 py-1 text-[12px] font-bold text-ink" style={{ background: FEELS[e.feel - 1].color }}>{FEELS[e.feel - 1].word}</span>}
            </li>
          ))}
        </ul>
      )}
    </Celebration>
  )
}
