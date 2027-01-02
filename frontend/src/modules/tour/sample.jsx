// What the practice day shows. Made-up numbers; the names of meals and exercises come from the person's own plan when
// there is one, so nobody sees a food or a move they can't have.
import { getPlan, quiet } from '../../lib/plan'
import { GUIDE } from '../../data/exerciseGuide'
import { PLANS } from '../../data/workoutTemplates'
import { Bars, Dots } from '../../components/Charts'
import { MUSCLES, muscleOf } from '../body/model'

const plan = getPlan(), hold = plan.setup?.hold || {}
export const STEPS = ['today', !hold.food && 'fuel', !hold.train && 'train', 'jack', 'night'].filter(Boolean)
export const canDo = (step) => STEPS.includes(step)

const SLOTS = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
export const MEALS = plan.meals.length ? plan.meals.slice(0, 4).map((m) => ({ slot: m.category, name: m.name })) : SLOTS.map((slot) => ({ slot, name: `Your ${slot.toLowerCase()}` }))
const dinner = plan.meals.find((m) => m.category === 'Dinner') || plan.meals[plan.meals.length - 1]
export const SWAP = { from: dinner?.name || 'Your dinner', to: dinner?.swap?.name || 'Another one that fits your plan' }

const first = PLANS.find((p) => p.kind === 'lift'), move = first?.exercises.find((e) => muscleOf(e.name, first.type)) || { name: 'Incline DB Press', range: '8–10', sets: [1, 2, 3] }
const guide = GUIDE[move.name] || {}
export const MOVE = { name: move.name, sets: move.sets.length, reps: parseInt(move.range, 10) || 10, muscle: muscleOf(move.name, first?.type) || 'chest', step: guide.step || 2.5, weight: !guide.free && !quiet() }

const WEEK = [0, 3, 0, 0, 2, 0, 0]
const sets = { chest: 6, back: 5, shoulders: 3, arms: 3, legs: 0, abs: 2 }
export const PINS = {
  mind: { value: 4, unit: '/5', chart: <Bars values={[3, 4, 3, null, 4, 5, 4]} hi={5} /> },
  fuel: { value: 1, unit: '/4 meals', chart: <Dots values={[true, false, false, false]} /> },
  lights: { value: '9:40', unit: ' pm', chart: <Dots round values={[true, false, true, true, null, true, true]} /> },
  habits: { value: 2, unit: '/4', chart: <Dots values={[true, true, false, false]} /> },
  moves: { value: 1, unit: '/3', chart: <Dots values={[true, false, false]} /> },
  ...Object.fromEntries(MUSCLES.map((m) => [m.id, { value: sets[m.id], unit: ' sets', chart: <Bars values={WEEK.map((n) => (sets[m.id] ? n : 0))} /> }])),
}
const MUSCLE = 'Each muscle counts its sets from the last seven days.'
export const SAYS = {
  mind: 'Your mood, from the morning check-in.', fuel: 'What you’ve eaten today. Tick meals here or in Fuel.', lights: 'When your day ended. Before 9:45 pm earns a point.',
  habits: 'The small daily things you choose. Tick them off here.', moves: plan.area ? 'The area you picked. Three small steps a day.' : 'Your three most important things today.',
  legs: 'Nothing yet this week. Your sessions fill it in.', chest: MUSCLE, back: MUSCLE, shoulders: MUSCLE, arms: MUSCLE, abs: MUSCLE,
}
