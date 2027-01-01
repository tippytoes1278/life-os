import { Bars, Dots, Meter } from '../../components/Charts'
import { quiet } from '../../lib/plan'
import { MUSCLES, clock } from './model'

export const total = (a) => a.reduce((s, n) => s + n, 0)
const time = (iso) => { const [t, half] = clock(iso).split(' '); return [t, half?.toLowerCase() || ''] }

// The number and tiny chart beside each part of Jack
export function buildPins({ notes, sets, fuel, habits, area }) {
  const today = notes[6], lastNight = [...notes].reverse().find((d) => d.lightsAt), mood = [...notes].reverse().find((d) => d.mood)
  const [at, half] = lastNight ? time(lastNight.lightsAt) : ['–', '']
  const ticked = habits.done.filter(Boolean).length, protein = Math.round(fuel.totals.protein)
  const moves = today.set.length ? today.set.map((t) => today.did.includes(t)) : [false, false, false]
  const ate = fuel.planned.filter((m) => m.plan), had = ate.filter((m) => fuel.had(m).length).length
  return {
    mind: { value: today.mood ?? mood?.mood ?? '–', unit: '/5', chart: <Bars values={notes.map((d) => d.mood)} hi={5} /> },
    fuel: quiet() ? { value: ate.length ? had : fuel.meals.length, unit: ate.length ? `/${ate.length} meals` : ' meals', chart: <Dots values={ate.length ? ate.map((m) => fuel.had(m).length > 0) : [fuel.meals.length > 0]} /> } : { value: protein, unit: fuel.targets.protein ? `/${fuel.targets.protein} g` : ' g', chart: <Meter value={fuel.targets.protein ? protein / fuel.targets.protein : 0} color="#FF4A1C" className="h-[5px]" /> },
    lights: { value: at, unit: half && ` ${half}`, chart: <Dots round values={notes.map((d) => d.onTime)} /> },
    habits: { value: ticked, unit: `/${habits.habits.length}`, chart: <Dots values={habits.done.length ? habits.done : [false]} /> },
    moves: area ? { value: area.done.length, unit: '/3', chart: <Dots values={[0, 1, 2].map((i) => area.done.includes(i))} /> } : { value: today.closed ? moves.filter(Boolean).length : today.set.length, unit: today.closed ? `/${today.set.length} done` : ' planned', chart: <Dots values={moves} /> },
    ...Object.fromEntries(MUSCLES.map((m) => [m.id, { value: total(sets[m.id]), unit: ' sets', chart: <Bars values={sets[m.id]} /> }])),
  }
}
