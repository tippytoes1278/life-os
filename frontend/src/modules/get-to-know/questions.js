// The eight screens. Answers are stored by question id; backend/src/lib/profile.js turns them into coaching.
// No personal answers in this file: it is public code. His answers live only in the database.
const chips = (id, label, items, max = 99, extra) => ({ id, label, kind: 'chips', items, max, ...extra })
const BUILD_CUT = 'Build, then cut'
export const buildsThenCuts = (a) => !!a.goal?.includes(BUILD_CUT)
const CHECK = "Already filled in. Change anything that's off."

export const SCREENS = [
  { title: "What's your goal?", hint: CHECK, known: true, fields: [
    { id: 'goal', label: 'Goal', quiet: true, kind: 'cards', max: 1, items: [BUILD_CUT, 'Build muscle', 'Lose fat', 'Overall health'], subs: ['Muscle, then lean', 'Slow and steady', 'Keep the muscle', 'Energy and joints'] },
    { id: 'now', label: 'Weight now', kind: 'step', by: 0.5, min: 35, max: 200, start: 65, unit: 'kg' },
    { id: 'target', label: 'Goal weight', labelFor: (a) => (buildsThenCuts(a) ? 'Weight to build up to' : 'Goal weight'), kind: 'step', by: 0.5, min: 35, max: 200, startAt: 'now', start: 65, unit: 'kg' },
    chips('cutFrom', 'Start the cut in', ['March', 'April', 'May', 'June'], 1, { when: buildsThenCuts }),
    { id: 'bodyFat', label: 'Body fat after the cut', kind: 'step', by: 1, min: 8, max: 30, start: 12, unit: '%', when: buildsThenCuts }] },
  { title: 'How do you train?', hint: CHECK, known: true, fields: [
    chips('level', 'Experience', ['Beginner', 'Intermediate', 'Advanced'], 1),
    { id: 'days', label: 'Weight training days a week', kind: 'step', by: 1, min: 1, max: 7, start: 3, unit: 'days' },
    chips('place', 'Where', ['Gym', 'Home', 'Outdoors'], 1),
    chips('time', 'When', ['Early morning', 'Daytime', 'Evening'], 1)] },
  { title: 'What do you like to eat?', hint: CHECK, known: true, fields: [
    chips('foods', 'Foods you enjoy', ['Paneer', 'Eggs', 'Dairy', 'Tofu', 'Dal', 'Rice', 'Roti', 'Pasta', 'Oats', 'Potatoes', 'Vegetables', 'Fruit', 'Nuts', 'Chocolate']),
    chips('diet', 'Diet style', ['Vegetarian', 'Vegan', 'No rules'], 1)] },
  { title: 'Anything to work around?', hint: CHECK, known: true, fields: [
    chips('allergy', 'Allergies', ['None', 'Nuts', 'Lactose', 'Gluten', 'Soy']),
    chips('injury', 'Injuries', ['None', 'Shoulder', 'Knee', 'Lower back', 'Wrist', 'Hip']),
    { id: 'note', label: 'Anything else', kind: 'text', rows: 3, placeholder: "Foods that don't suit you, busy days…" }] },
  { title: 'What matters most in the next 90 days?', hint: 'Pick up to two. The rest can wait.', fields: [
    chips('focus', 'Focus', ['Body', 'Business', 'Mind', 'Money', 'Personal life'], 2, { quiet: true }),
    { id: 'win', label: "It's 90 days from now and it worked. What's different?", kind: 'text', rows: 4, placeholder: 'I wake up and…' }] },
  { title: 'What usually knocks you off track?', hint: 'Pick all that fit.', fields: [
    chips('slip', 'What knocks you off', ['Phone late at night', 'Overthinking', 'A bad day at the factory', 'Stress eating', 'Poor sleep', 'Money worry', 'Skipping one day, then a week', 'Something private'], 99, { quiet: true })] },
  { title: 'How should I coach you?', hint: 'You can switch this any day.', fields: [
    chips('style', 'Style', ['Supportive', 'Balanced', 'Tough love'], 1),
    chips('miss', 'After a missed day', ['Push me hard', 'Ask what happened', 'Make tomorrow smaller'], 1),
    chips('when', 'When to message you', ['On waking', 'Before phone-down', 'Only if I go quiet'])] },
  { title: 'How have the last two weeks been?', hint: 'This sets how much I ask of you at the start.', fields: [
    { id: 'sleep', label: 'Sleep', kind: 'dial', words: ['Terrible', 'Poor', 'Okay', 'Good', 'Great'] },
    { id: 'energy', label: 'Energy', kind: 'dial', words: ['Empty', 'Low', 'Okay', 'Good', 'Full'] },
    { id: 'stress', label: 'Stress', kind: 'dial', words: ['Calm', 'Mild', 'Busy', 'Heavy', 'Too much'] }] },
]

// "None" clears the others, and the oldest pick drops out past the limit
export function toggle(field, picked = [], item) {
  if (picked.includes(item)) return picked.filter((x) => x !== item)
  if (item === 'None') return ['None']
  return [...picked.filter((x) => x !== 'None'), item].slice(-field.max)
}

const list = (v) => (v || []).join(', ')

function goalLine(a) {
  if (!a.goal?.length) return ''
  if (!buildsThenCuts(a)) return `${list(a.goal)}${a.target ? `, goal ${a.target} kg` : ''}`
  return `Build${a.target ? ` to ${a.target} kg` : ''}, then cut${a.cutFrom?.length ? ` from ${list(a.cutFrom)}` : ''}${a.bodyFat ? ` to ${a.bodyFat}% body fat` : ''}`
}

// What each answer really does in the app. Only promise what the code does.
export function summary(a) {
  const hurt = (a.injury || []).filter((x) => x !== 'None')
  const rated = a.sleep || a.energy || a.stress
  const heavy = a.stress >= 4 || (a.sleep && a.sleep <= 2) || (a.energy && a.energy <= 2)
  return [
    { screen: 0, answer: goalLine(a), effect: a.target ? 'Your weight graph shows the goal weight.' : 'Your story and weekly review aim for this.' },
    { screen: 3, answer: hurt.length ? `Careful with: ${list(hurt).toLowerCase()}` : list(a.injury) && 'No injuries', effect: hurt.length ? 'Exercises that load it show a reminder.' : 'No reminders while you train.' },
    { screen: 2, answer: list(a.diet), effect: 'Meal photo scans know what you eat.' },
    { screen: 4, answer: list(a.focus), effect: 'Your story and weekly review put this first.' },
    { screen: 5, answer: a.slip?.length > 2 ? `${a.slip.length} things to watch for` : list(a.slip), effect: 'Your story and weekly review watch for it.' },
    { screen: 6, answer: list(a.style), effect: 'This sets the tone of your weekly review.' },
    { screen: 6, answer: list(a.when), effect: 'You only get messages at these times.' },
    { screen: 7, answer: rated ? (heavy ? 'A heavy two weeks' : 'A steady two weeks') : '', effect: heavy ? "Your story's daily mission starts small." : 'Your daily mission starts at full size.' },
  ]
}

const LOADS = {
  Shoulder: /press(?!down)|push.?up|raise|fly|dip|upright|overhead/i, Knee: /squat|lunge|leg press|leg extension|step.?up|split/i,
  'Lower back': /deadlift|back extension|bent|t.?bar|good morning|squat/i, Wrist: /curl|push.?up|press(?!down)/i, Hip: /squat|lunge|hip|deadlift|split/i,
}
const NOT_SHOULDER = /leg press|calf|leg raise|knee raise/i

// The injury an exercise loads, if he named one: 'Shoulder' | null
export function loadsInjury(name, injuries = []) {
  return injuries.find((i) => LOADS[i]?.test(name) && !((i === 'Shoulder' || i === 'Wrist') && NOT_SHOULDER.test(name))) || null
}
