import { Title, Check, Note } from '../parts'
import { HEALTH } from '../words'

export const healthReady = (a) => a.health?.length > 0 || a.well

export default function Health({ a, set }) {
  const list = a.health || [], flip = (k) => set({ well: false, doctorOk: false, health: list.includes(k) ? list.filter((x) => x !== k) : [...list, k] })
  return (
    <>
      <Title sub="Tick anything that’s true for you. It stays in your own account and is never sent to the AI.">Is it safe to start?</Title>
      <div className="panel mt-4 px-3.5">{HEALTH.map(([k, t]) => <Check key={k} on={list.includes(k)} onTap={() => flip(k)}>{t}</Check>)}</div>
      <div className="panel mt-2.5 px-3.5"><Check on={!!a.well} onTap={() => set({ well: !a.well, health: [] })}><b>None of these</b></Check></div>
      {list.length > 0 && <Note title="Thanks for telling me.">I’ll hold food and training until your doctor has advised you. Everything else can start today.</Note>}
    </>
  )
}
