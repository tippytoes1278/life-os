import { Title, Label, Chips, Note } from '../parts'
import { DIETS, ALLERGIES, INJURIES, lovesFor } from '../words'

export const likesReady = (a) => a.diet && a.allergy?.length && a.injury?.length

export default function Likes({ a, set }) {
  const loves = lovesFor(a)
  const keep = (more) => set({ ...more, foods: (a.foods || []).filter((f) => lovesFor({ ...a, ...more }).includes(f)) }) // nothing loved that can't be eaten
  return (
    <>
      <Title>What do you like, and what’s off limits?</Title>
      <Label>How you eat</Label><Chips label="How you eat" items={DIETS} value={a.diet} onChange={(diet) => keep({ diet })} />
      <Label>Allergies</Label><Chips many label="Allergies" items={ALLERGIES} value={a.allergy} onChange={(allergy) => keep({ allergy })} />
      {a.allergy?.includes('Another allergy') && <Note title="I can’t check for that one.">So I won’t plan your meals. A dietitian can. Everything else here still works.</Note>}
      <Label>Food you love</Label><Chips many label="Food you love" items={loves} value={a.foods} onChange={(foods) => set({ foods })} />
      <Label>Injuries</Label><Chips many label="Injuries" items={INJURIES} value={a.injury} onChange={(injury) => set({ injury, doctorOk: false })} />
      {a.injury?.includes('Another injury') && <Note>Training waits until a doctor or physio says what’s safe.</Note>}
      <p className="mt-4 text-zinc-400">What you pick stays out of every meal and session, even if you ask me for it later.</p>
    </>
  )
}
