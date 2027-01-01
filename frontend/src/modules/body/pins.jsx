import { Bars, Dots, Meter } from '../../components/Charts'
import { MUSCLES, clock } from './model'

export const total = (a) => a.reduce((s, n) => s + n, 0)
const time = (iso) => { const [t, half] = clock(iso).split(' '); return [t, half?.toLowerCase() || ''] }

// The number and tiny chart beside each part of Jack
export function buildPins({ notes, sets, fuel, habits }) {
  const today = notes[6], lastNight = [...notes].reverse().find((d) => d.lightsAt), mood = [...notes].reverse().find((d) => d.mood)
  const [at, half] = lastNight ? time(lastNight.lightsAt) : ['–', '']
  const ticked = habits.done.filter(Boolean).length, protein = Math.round(fuel.totals.protein)
  const moves = today.set.length ? today.set.map((t) => today.did.includes(t)) : [false, false, false]
  return {
    mind: { value: today.mood ?? mood?.mood ?? '–', unit: '/5', chart: <Bars values={notes.map((d) => d.mood)} hi={5} /> },
    fuel: { value: protein, unit: fuel.targets.protein ? `/${fuel.targets.protein} g` : ' g', chart: <Meter value={fuel.targets.protein ? protein / fuel.targets.protein : 0} color="#FF4A1C" className="h-[5px]" /> },
    lights: { value: at, unit: half && ` ${half}`, chart: <Dots round values={notes.map((d) => d.onTime)} /> },
    habits: { value: ticked, unit: `/${habits.habits.length}`, chart: <Dots values={habits.done.length ? habits.done : [false]} /> },
    moves: { value: today.closed ? moves.filter(Boolean).length : today.set.length, unit: today.closed ? `/${today.set.length} done` : ' planned', chart: <Dots values={moves} /> },
    ...Object.fromEntries(MUSCLES.map((m) => [m.id, { value: total(sets[m.id]), unit: ' sets', chart: <Bars values={sets[m.id]} /> }])),
  }
}
