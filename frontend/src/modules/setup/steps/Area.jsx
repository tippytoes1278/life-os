import { Title, Label, Chips } from '../parts'
import { AREAS, areaName } from '../words'

export const areaReady = (a) => a.area && (a.area !== 'Something else' || a.areaOwn?.trim())

export default function Area({ a, set }) {
  const A = AREAS[a.area]
  return (
    <>
      <Title sub="Everyone gets the first two. The third is yours. Pick the one that would change your life most this year.">Mind, body and what else?</Title>
      <div role="group" aria-label="Third area" className="mt-4 grid grid-cols-2 gap-2">
        {Object.entries(AREAS).map(([t, { icon }]) => (
          <button key={t} type="button" aria-pressed={a.area === t} onClick={() => { navigator.vibrate?.(6); set({ area: t, areaGoal: '' }) }} className={`tap h-[52px] rounded-[16px] px-3.5 flex items-center gap-2.5 text-left text-[14px] font-extrabold ${a.area === t ? 'bg-deep text-white' : 'bg-tint text-zinc-50'}`}>
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>{t}</button>
        ))}
      </div>
      {A && (
        <>
          {a.area === 'Something else' && <label className="block"><Label>What is it?</Label><input value={a.areaOwn || ''} onChange={(e) => set({ areaOwn: e.target.value.slice(0, 24) })} placeholder="Faith, cricket, a garden" className="field" /></label>}
          <Label>{A.ask}</Label><Chips label={A.ask} items={A.goals} value={a.areaGoal} onChange={(areaGoal) => set({ areaGoal })} />
          <div className="mt-4 rounded-[18px] bg-deep p-4 text-[14px] leading-snug text-white">
            <b className="text-[15px]">{areaName(a)} in your app</b>
            <p className="mt-1">Three small steps a day, a point each. One could be: {A.eg.toLowerCase()}.</p>
            <b className="block mt-3">Your story opens like this</b><p className="mt-0.5">{A.story}</p>
          </div>
        </>
      )}
    </>
  )
}
