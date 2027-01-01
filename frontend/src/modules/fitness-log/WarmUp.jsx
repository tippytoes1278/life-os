import Icon from '../../components/Icon'
import DemoStage from './demo/DemoStage'
import JackLine from './JackLine'
import BottomBar from './BottomBar'

// A short checklist before the first lift. Nothing here is logged.
export default function WarmUp({ s }) {
  const { warmUp, warm, setWarm } = s
  const now = warm.findIndex((d) => !d)
  const next = s.exercises.findIndex((e) => !e.skipped && e.sets.some((x) => !x.done))
  const tick = (i) => { navigator.vibrate?.(8); setWarm(warm.map((d, j) => (warm[i] ? (j === i ? false : d) : j <= i || d))) }
  return (
    <>
      <DemoStage name="Warm-up" demo={warmUp.demo} muscle={warmUp.muscle} video={warmUp.video} />
      <h1 className="px-1 mt-3 text-[17px] leading-tight font-black text-zinc-50">Warm-up</h1>
      <p className="px-1 text-sm font-semibold text-zinc-400">{warmUp.line}</p>
      <JackLine text={warmUp.tip} />
      <div className="mt-3.5 flex flex-col gap-2">
        {warmUp.steps.map(([title, text], i) => (
          <button key={i} aria-pressed={warm[i]} onClick={() => tick(i)}
            className={`tap min-h-[48px] rounded-[18px] border-[3px] px-3.5 py-2 flex items-center gap-3 text-left ${warm[i] ? 'bg-deep/15' : 'bg-tint'} ${i === now ? 'border-deep' : 'border-transparent'}`}>
            <span className="flex-1"><span className="block font-black leading-tight text-zinc-50">{title}</span><span className="text-sm text-zinc-400">{text}</span></span>
            <span className={`w-8 h-8 shrink-0 rounded-full border-[3px] border-deep grid place-items-center ${warm[i] ? 'bg-deep text-white' : 'text-transparent'}`}><Icon name="check" className="w-4 h-4" weight={4.5} /></span>
          </button>
        ))}
      </div>
      {now >= 0 ? <BottomBar onClick={() => tick(now)}>Done, next one</BottomBar>
        : <BottomBar color="acc" onClick={() => (next < 0 ? s.setView('list') : s.goTo(next))}>{next < 0 ? 'Back to the list' : `Start ${s.exercises[next].name}`}</BottomBar>}
    </>
  )
}
