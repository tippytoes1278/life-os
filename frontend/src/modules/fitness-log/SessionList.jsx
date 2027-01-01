import Icon from '../../components/Icon'
import { Thumb } from './demo/DemoStage'
import { rampFor } from '../../lib/ramp'
import { needsWeight } from './jackSays'
import { minutesFor } from './planSession'
import { isDone } from './useSession'
import BottomBar from './BottomBar'

function Row({ name, demo, text, done, tag, onOpen }) {
  return (
    <button onClick={onOpen} className="w-full py-1.5 pr-1 flex items-center gap-3 text-left border-b border-line">
      <Thumb name={name} demo={demo} className="w-[58px] h-[44px]" />
      <span className="flex-1 min-w-0"><span className="block text-[14px] leading-tight font-black text-zinc-50">{tag && <span className="text-acc">{tag} </span>}{name}</span>
        <span className="block mt-0.5 text-sm font-medium text-zinc-400">{text}</span></span>
      {done && <span className="w-[30px] h-[30px] shrink-0 rounded-full bg-deep text-white grid place-items-center"><Icon name="check" className="w-[17px] h-[17px]" weight={4} label="Done" /></span>}
    </button>
  )
}

function describe(ex) {
  const done = ex.sets.filter((s) => s.done).length, next = ex.sets.find((s) => !s.done) || ex.sets[0]
  if (ex.skipped) return done ? `Stopped after ${done} ${done === 1 ? 'set' : 'sets'}` : 'Skipped today'
  const load = Number(next.weight_kg) > 0 ? `, ${next.weight_kg} kg` : needsWeight(ex, next) ? ', you pick the weight' : ''
  return `${done && done < ex.sets.length ? `${done} of ` : ''}${ex.sets.length} ${ex.sets.length === 1 ? 'set' : 'sets'} of ${next.reps}${load}`
}

// The whole workout at a glance. Tap any exercise to jump to it.
export default function SessionList({ plan, s, onAdd, onClose }) {
  const ramp = rampFor(), started = !!s.startedAt
  const first = s.exercises.findIndex((e) => !isDone(e))
  const go = () => (!started || (s.warm.some((d) => !d) && !s.done) ? s.goTo('warm') : s.goTo(isDone(s.exercises[s.idx]) && first >= 0 ? first : s.idx))
  const chips = [`${s.exercises.length} exercises`, `About ${minutesFor(plan, ramp)} min`]
  return (
    <div className="max-w-md mx-auto pb-[130px]">
      <header className="px-4 text-zinc-50" style={{ paddingTop: 'calc(8px + env(safe-area-inset-top))' }}>
        <div className="flex items-center gap-2"><h1 className="title flex-1">{plan.label}</h1><span>{chips.join(', ')}</span>
          <button onClick={onClose} aria-label={started ? 'End workout' : 'Close'} className="tap w-11 h-11 -mr-3 grid place-items-center"><Icon name="close" className="w-5 h-5" /></button></div>
        {ramp && <p className="text-[12px] text-zinc-400"><b className="text-acc">{ramp.chip}.</b> {ramp.text}</p>}
      </header>
      <div className="mx-3.5 mt-2.5 panel px-2.5 py-1">
        <Row name="Warm-up" demo={s.warmUp.demo} text={s.warmUp.line} done={s.warm.every(Boolean)} onOpen={() => s.goTo('warm')} />
        {s.exercises.map((e, i) => <Row key={e.name} name={e.name} tag={e.superset} text={describe(e)} done={isDone(e) && !e.skipped} onOpen={() => s.goTo(i)} />)}
        <button onClick={onAdd} className="tap w-full h-11 font-bold text-acc">+ Add exercise</button>
      </div>
      <BottomBar color="acc" onClick={go}>{started ? 'Continue' : 'Start workout'}</BottomBar>
    </div>
  )
}
