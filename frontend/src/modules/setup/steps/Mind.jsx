import { Title, Label, Chips, Says } from '../parts'
import { MINDS, TONES } from '../words'

export const mindReady = (a) => a.mind && a.style

export default function Mind({ a, set }) {
  return (
    <>
      <Title>And your mind?</Title>
      <Label>I want more</Label><Chips label="I want more" items={Object.keys(MINDS)} value={a.mind} onChange={(mind) => set({ mind })} />
      {a.mind && <p className="panel mt-3 px-3.5 py-3 text-[14px] text-zinc-50"><b className="block">Your daily habit</b>{MINDS[a.mind]}</p>}
      <Label>How should I talk to you?</Label><Chips label="How should I talk to you?" items={Object.keys(TONES)} value={a.style} onChange={(style) => set({ style })} />
      {a.style && <div className="mt-4"><Says>“{TONES[a.style]}”</Says></div>}
    </>
  )
}
