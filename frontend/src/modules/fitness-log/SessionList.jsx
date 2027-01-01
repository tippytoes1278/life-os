import Icon from '../../components/Icon'
import { Thumb } from './demo/DemoStage'
import { rampFor } from '../../lib/ramp'
import { needsWeight } from './jackSays'
import { minutesFor } from './planSession'
import { isDone } from './useSession'
import BottomBar from './BottomBar'

function Row({ name, demo, text, done, tag, onOpen }) {
  return (
    <button onClick={onOpen} className="tap w-full rounded-3xl bg-tint p-2 pr-3 flex items-center gap-3.5 text-left">
      <Thumb name={name} demo={demo} />
      <span className="flex-1 min-w-0"><span className="block text-[17px] leading-tight font-black text-zinc-50">{tag && <span className="text-pink">{tag} </span>}{name}</span>
        <span className="block mt-0.5 text-sm font-medium text-zinc-400">{text}</span></span>
      {done && <span className="w-[30px] h-[30px] shrink-0 rounded-full bg-gym text-white grid place-items-center"><Icon name="check" className="w-[17px] h-[17px]" weight={4} label="Done" /></span>}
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
      <section className="bg-gymday text-white px-5 pb-6 rounded-b-[34px]" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
        <div className="flex items-center justify-between -mr-2">
          <p className="text-[15px] font-bold">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <button onClick={onClose} aria-label={started ? 'End workout' : 'Close'} className="tap w-11 h-11 grid place-items-center"><Icon name="close" weight={3} /></button>
        </div>
        <h1 className="mt-0.5 text-[44px] leading-none font-black">{plan.label}</h1>
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-sm font-extrabold">
          {chips.map((c) => <span key={c} className="rounded-2xl bg-[#3A25A8] px-3 py-1.5">{c}</span>)}
          {ramp && <span className="rounded-2xl bg-sun text-ink px-3 py-1.5">{ramp.chip}</span>}
        </div>
        {ramp && <p className="mt-3.5 text-[15px] font-semibold">{ramp.text}</p>}
      </section>
      <div className="px-4 pt-4 flex flex-col gap-2.5">
        <Row name="Warm-up" demo={s.warmUp.demo} text={s.warmUp.line} done={s.warm.every(Boolean)} onOpen={() => s.goTo('warm')} />
        {s.exercises.map((e, i) => <Row key={e.name} name={e.name} tag={e.superset} text={describe(e)} done={isDone(e) && !e.skipped} onOpen={() => s.goTo(i)} />)}
        <button onClick={onAdd} className="tap h-12 rounded-[20px] text-[15px] font-extrabold text-gym">+ Add exercise</button>
      </div>
      <BottomBar color="sun" onClick={go}>{started ? 'Continue' : 'Start workout'}</BottomBar>
    </div>
  )
}
