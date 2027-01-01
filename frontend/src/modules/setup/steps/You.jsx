import { Title, Label, Num, Chips, Note } from '../parts'

const AGE = { min: 10, max: 100 }
export const youReady = (a) => a.name?.trim() && a.age >= 13 && a.age <= 100 && a.cm >= 120 && a.cm <= 230 && a.now >= 30 && a.now <= 250 && a.sex

export default function You({ a, set }) {
  const typed = String(a.age ?? '').length > 1
  return (
    <>
      <Title>First, you</Title>
      <label className="block"><Label>What should I call you?</Label><input value={a.name || ''} onChange={(e) => set({ name: e.target.value.slice(0, 20) })} autoComplete="given-name" className="field" /></label>
      <div className="panel mt-3 px-3.5"><Num label="Age" unit="years" from={25} {...AGE} value={a.age} onChange={(age) => set({ age })} /></div>
      {typed && a.age < 13 && <Note title="Life OS starts at 13.">Come back then. Until that day, play outside and sleep a lot.</Note>}
      {typed && a.age >= 13 && a.age < 18 && <Note title="Under 18, the plan is different.">No calorie numbers, no weight goal and no diet. Proper meals, good habits, and light training once a parent agrees.</Note>}
      <div className="panel mt-3 px-3.5">
        <Num label="Height" unit="cm" from={165} min={120} max={230} value={a.cm} onChange={(cm) => set({ cm })} />
        <Num label="Weight now" unit="kg" from={65} by={0.5} min={30} max={250} value={a.now} onChange={(now) => set({ now })} />
      </div>
      <Label>Work out my energy needs as a</Label>
      <Chips label="Work out my energy needs as a" items={['Man', 'Woman']} value={a.sex} onChange={(sex) => set({ sex })} />
    </>
  )
}
