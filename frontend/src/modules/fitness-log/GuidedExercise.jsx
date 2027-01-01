import { useState } from 'react'
import Icon from '../../components/Icon'
import { GUIDE, FEELS, swapsFor, videoFor } from '../../data/exerciseGuide'
import { rampFor } from '../../lib/ramp'
import { setVerdict } from './progress'
import { stepsOf, changeStep, removeDrop, addDrop } from './setSteps'
import { jackSays, needsWeight } from './jackSays'
import { SetControls, InjuryNote } from './SetControls'
import DemoStage from './demo/DemoStage'
import PumpHero from '../grow/PumpHero'
import { pumpFrom } from '../grow/pump'
import JackLine from './JackLine'
import SetLine from './SetLine'
import FeelPicker from './FeelPicker'
import BottomBar from './BottomBar'
import RestDock, { mmss } from './RestDock'

// One exercise: how it's done, the set to do now, then rest
export default function GuidedExercise({ s, log, history, lastFeel, onSheet, onward, nextLabel }) {
  const [move, setMove] = useState(false) // between sets Jack shows the pump, unless he asked for the move
  const ex = s.exercises[s.idx], guide = GUIDE[ex.name], ramp = rampFor()
  const steps = stepsOf(ex), now = steps.find((x) => !x.set.done), resting = !!s.rest && s.left > 0
  const step = guide?.step || 2.5, rest = ex.rest || 75
  const says = jackSays({ ex, now: now?.set, resting, ramp }), blocked = needsWeight(ex, now?.set)
  const update = (o) => s.patch(s.idx, o)
  const change = (x, o) => update({ sets: changeStep(ex, x, o) })

  function tick() {
    navigator.vibrate?.([8, 30, 12])
    change(now, { done: true })
    const last = steps.filter((x) => !x.set.done).length === 1
    if (!last || s.after >= 0) s.startRest(rest)
  }
  const top = log?.top, lastLine = top ? `Last time ${top.weight_kg} kg × ${top.reps ?? '?'}${lastFeel ? `, it felt ${FEELS[lastFeel - 1].word}` : ''}` : 'First time with weights logged'
  const setName = now && (now.k !== null ? 'Drop set' : `Set ${now.i + 1}`)

  return (
    <>
      {resting && !move ? (
        <PumpHero pump={pumpFrom(s.exercises, s.type)} className="h-[240px] short:h-[200px] rounded-[18px] bg-tint">
          <button onClick={() => setMove(true)} className="tap absolute left-3 bottom-3 h-[42px] px-4 rounded-full bg-tint text-[12px] font-bold">Show the move</button>
        </PumpHero>
      ) : <DemoStage name={ex.name} video={videoFor(ex.name)} />}
      <div className="mt-3 pl-1 flex items-center gap-2.5">
        <div className="flex-1 min-w-0">
          <h1 className="text-[17px] leading-[1.08] font-black text-zinc-50">{ex.name}</h1>
          <p className="mt-0.5 text-sm font-semibold text-zinc-400">{ex.sets.length} {ex.sets.length === 1 ? 'set' : 'sets'}{ex.range ? `, ${ex.range} reps` : ''}, rest {mmss(rest)}</p>
        </div>
        {swapsFor(ex, s.exercises).length > 0 && <button onClick={() => onSheet('swap')} className="quiet shrink-0 h-[46px] px-4 rounded-full text-[13px] flex items-center gap-1.5"><Icon name="swap" className="w-[18px] h-[18px]" weight={2.8} />Swap</button>}
      </div>
      <JackLine {...says} onDrop={() => update({ dropped: true, sets: changeStep(ex, now, { weight_kg: String(Math.max(0, Number(now.set.weight_kg) - step)) }) })} />

      <p className="px-1 pt-3 pb-2 text-sm font-bold text-zinc-50">{lastLine}</p>
      <div className="flex flex-col gap-2">
        {steps.map((x) => (
          <SetLine key={`${x.i}-${x.k}`} n={x.i + 1} drop={x.k !== null} set={x.set} active={x === now} step={step}
            verdict={x.set.done && x.k === null ? setVerdict(x.set, log?.sets[x.i + 1], history) : null}
            onChange={(o) => change(x, o)} onRemove={() => update({ sets: removeDrop(ex, x) })}
            onUndo={() => { s.setRest(null); change(x, { done: false }) }} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <SetControls ex={ex} onChange={update} />
        {ex.sets.some((x) => x.done) && now?.k == null && <button onClick={() => { s.setRest(null); update({ sets: addDrop(ex) }) }} className="h-11 text-sm font-bold text-danger">Drop set</button>}
        {s.exercises.length > 1 && !ex.sets.some((x) => x.done) && <button onClick={() => onSheet('pair')} className="h-11 text-sm font-bold text-acc">Superset</button>}
      </div>
      <InjuryNote name={ex.name} />
      {ex.sets.some((x) => x.done) && <FeelPicker value={ex.feel} onPick={(feel) => update({ feel, dropped: false })} />}
      <button onClick={() => onSheet('hurt')} className="tap block mx-auto mt-2 h-11 px-4 text-[13px] font-extrabold text-zinc-400 underline underline-offset-4">Something hurts</button>

      {resting ? <RestDock left={s.left} len={s.rest.len} next={now ? `Then ${setName.toLowerCase()}` : nextLabel.replace('Next:', 'Then')} skip={now ? 'Skip' : 'Next'}
        onMore={() => s.setRest({ end: s.rest.end + 30000, len: Math.max(s.rest.len, s.left + 30) })} onSkip={() => (now ? s.setRest(null) : onward())} />
        : now ? <BottomBar disabled={blocked} onClick={tick}>{blocked ? 'Set your weight first' : `${setName} done`}</BottomBar>
          : <BottomBar color="acc" onClick={onward}>{nextLabel}</BottomBar>}
    </>
  )
}
