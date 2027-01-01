import { FEELS, GUIDE } from '../../data/exerciseGuide'

// Jack's one line during an exercise. `drop` is how many kg he offers to take off, when that makes sense.
export function jackSays({ ex, now, resting, ramp }) {
  const guide = GUIDE[ex.name], feel = FEELS[ex.feel - 1], step = guide?.step || 2.5
  const tooMuch = ex.feel >= (ramp ? 4 : 5)
  if (feel && tooMuch && ex.dropped && now) return { text: 'Lighter it is. Smart, not soft.' }
  if (feel) {
    const drop = tooMuch && now && Number(now.weight_kg) > step ? step : null
    return { text: (ramp ? feel.ramp : feel.full) + (drop ? ' Go lighter next set?' : ''), drop }
  }
  if (resting) return { text: now ? 'Good set. Breathe, then go again.' : 'Done with that one. Breathe.' }
  if (needsWeight(ex, now)) return { text: 'No weight saved for this one yet. Pick one you could lift 15 times or more.' }
  return { text: guide?.tip || 'Slow and controlled. Stop two reps before your form breaks.' }
}

// Planned lifts need a number before the first set counts; bodyweight moves and his own additions don't
export const needsWeight = (ex, now) => !!now && !!GUIDE[ex.name] && !GUIDE[ex.name].free && !(Number(now.weight_kg) > 0)
