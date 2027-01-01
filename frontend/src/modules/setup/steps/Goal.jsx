import { Title, Label, Chips, Num, Note } from '../parts'
import { GOALS, STYLES, quietFor } from '../words'

export const needsTarget = (a) => !quietFor(a) && a.goal && a.goal !== 'Get fit'
export const goalReady = (a, check) => a.goal && !(quietFor(a) && a.goal === 'Lose fat') && a.trainStyle && (a.place || a.age < 18) && (!needsTarget(a) || (a.target && check && !check.limit && !check.error))

// `check` is the server's answer to this goal: { limit } when Jack won't plan it, { error } when it couldn't be checked
export default function Goal({ a, set, check }) {
  const quiet = quietFor(a), teen = a.age < 18, L = check?.limit, gap = Math.abs(a.now - a.target)
  function fix() { const f = L.fix; set({ ...(f.target && { target: f.target }), ...(f.months && { months: f.months }), ...(f.goal && { goal: [].concat(f.goal)[0] }) }) }
  return (
    <>
      <Title>What should your body do?</Title>
      <div className="mt-4"><Chips label="Goal" items={quiet ? GOALS.slice(1) : GOALS} value={a.goal} onChange={(goal) => set({ goal, target: '' })} /></div>
      {quiet && <Note>No weight goal for you. We’ll aim for stronger, fitter and well fed.</Note>}
      {needsTarget(a) && (
        <div className="panel mt-3 px-3.5">
          <Num label="Goal weight" unit="kg" from={Number(a.now)} by={0.5} min={25} max={250} value={a.target} onChange={(target) => set({ target })} />
          <Num label="By when" unit={a.months > 1 ? 'months' : 'month'} from={6} min={1} max={12} value={a.months} onChange={(months) => set({ months })} />
          {a.target && check && !L && <p className="py-2.5 border-t border-line text-zinc-50">{check.error || (gap ? `Realistic. That’s about ${(gap / (a.months * 4.345)).toFixed(1)} kg a week.` : 'You’re there. We’ll hold it.')}</p>}
        </div>
      )}
      {L && needsTarget(a) && a.target && (
        <div role="alert" className="mt-3 rounded-[16px] bg-acc/15 p-3.5 text-[14px] leading-snug text-zinc-50">
          <b className="text-[16px]">{L.title}</b><p className="mt-1 mb-3">{L.why}</p>
          <button type="button" onClick={fix} className="chunk chunk-deep w-full h-12 rounded-[14px] text-[15px]">{L.fix.text}</button>
        </div>
      )}
      <Label>How you like to train</Label><Chips label="How you like to train" items={Object.keys(STYLES)} value={a.trainStyle} onChange={(trainStyle) => set({ trainStyle })} />
      {teen ? <Note>At home, with body weight and bands, until you’re 18.</Note> : <><Label>Where you train</Label><Chips label="Where you train" items={['Gym', 'Home']} value={a.place} onChange={(place) => set({ place })} /></>}
      <div className="panel mt-4 px-3.5"><Num label="Training days" unit="a week" from={3} min={2} max={teen ? 3 : 5} value={teen ? Math.min(3, a.days) : a.days} onChange={(days) => set({ days })} /></div>
    </>
  )
}
