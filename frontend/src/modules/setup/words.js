// The words of the setup. What the answers do is decided on the server (backend/src/lib/setup).
export const HEALTH = [['heart', 'Heart condition or high blood pressure'], ['chest', 'Chest pain, fainting or dizzy spells'], ['long', 'Diabetes, kidney or another long-term condition'], ['meds', 'Regular prescription medicine'], ['preg', 'Pregnant, or gave birth this year'], ['eat', 'An eating disorder, now or before']]
export const DIETS = ['Vegetarian', 'Veg + eggs', 'Vegan', 'Eat everything']
export const ALLERGIES = ['None', 'Nuts', 'Lactose', 'Gluten', 'Soy', 'Egg', 'Another allergy']
export const INJURIES = ['None', 'Shoulder', 'Knee', 'Lower back', 'Wrist', 'Another injury']
export const GOALS = ['Lose fat', 'Build muscle', 'Get fit']
export const STYLES = { 'Heavy and simple': 'Few exercises, real weight, long rests.', 'Fast and sweaty': 'Higher reps, short rests.', 'Bit of both': 'Strength first, then faster work.' }
// Food to love, and who won't be offered it
const MEAT = ['Vegetarian', 'Veg + eggs', 'Vegan'], MILK = ['Vegan', 'Lactose']
const LOVES = { Paneer: MILK, Eggs: ['Vegetarian', 'Vegan', 'Egg'], Chicken: MEAT, Fish: MEAT, Tofu: ['Soy'], 'Rajma and chole': [], Dal: [], Oats: ['Gluten'], Chilla: [], Rice: [], Roti: ['Gluten'], Potatoes: [], Pasta: ['Gluten'], Yogurt: MILK, Fruit: [] }
export const lovesFor = (a) => Object.keys(LOVES).filter((k) => !LOVES[k].some((x) => x === a.diet || a.allergy?.includes(x)))

export const MINDS = { Calm: 'Two minutes of slow breathing', Focus: 'First hour with no phone', 'Better sleep': 'Lights out at the same time', Confidence: 'Write down one thing you did well' }
export const TONES = { Supportive: 'You missed yesterday. That’s fine. What’s the smallest thing we can do now?', Balanced: 'You missed yesterday. Today’s session is 40 minutes. Let’s get it done.', 'Tough love': 'Yesterday’s gone. Shoes on. You’re training today.' }

// The third area: a question, and the line its story opens with. The daily steps come with the plan.
export const AREAS = {
  Business: { icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', ask: 'What would help most?', goals: ['More customers', 'Less chaos', 'Something new'], eg: 'Contact one customer', story: 'The phone had been ringing in Jack’s head all night. At ten he picked it up himself.' },
  Studies: { icon: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14', ask: 'What is it for?', goals: ['An exam', 'College', 'A new skill'], eg: 'Test yourself on yesterday', story: 'The page had beaten Jack twice. This time he closed the book and wrote it from memory.' },
  Work: { icon: 'M4 5h16v11H4zM2 20h20', ask: 'What would help most?', goals: ['Do better work', 'A new job', 'Leave on time'], eg: 'Finish the hardest task first', story: 'Forty messages waited. Jack left them there and opened the one file that mattered.' },
  Money: { icon: 'M4 7h16v11H4zM12 15.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6', ask: 'What is the aim?', goals: ['Save', 'Clear a debt', 'Know where it goes'], eg: 'Write down what you spent', story: 'The number in the notebook was smaller than Jack feared. He wrote the next one under it.' },
  Relationships: { icon: 'M12 20C6 16 3 12.5 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-3 7-9 11z', ask: 'Who is it about?', goals: ['Family', 'My partner', 'Friends'], eg: 'Ten minutes with no phone', story: 'Jack put his phone face down on the table. The conversation took a minute to warm up.' },
  Creative: { icon: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3', ask: 'What do you make?', goals: ['Music', 'Writing', 'Art or film'], eg: '25 minutes making, no judging', story: 'The first line was bad. Jack wrote the second anyway, and the third began to sing.' },
  'Something else': { icon: 'M12 5v14M5 12h14', ask: 'How often?', goals: ['Every day', 'Most days', 'Weekends'], eg: 'Give it 25 minutes', story: 'No one had asked Jack to do this one. That was why it mattered.' },
}
export const areaName = (a) => (a.area === 'Something else' ? a.areaOwn?.trim() || 'My own' : a.area)

const some = (l) => (l || []).filter((x) => x !== 'None')
export const quietFor = (a) => a.age < 18 || a.health?.length > 0 // no numbers and no weight goal for them
const list = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()
const lower = (l) => l.join(' and ').toLowerCase()
// What Jack says above the plan
export const foodSays = (a, quiet) => `${a.foods.length ? `You love ${list(a.foods)}, so I built around that where it fits.` : 'I picked meals that are quick and filling.'} ${quiet ? 'Three proper meals and a snack, no cutting.' : a.goal[0] === 'Lose fat' ? 'Protein stays high so you lose fat, not muscle.' : 'Enough food to train hard and recover.'}`
export const trainSays = (a, days) => `${STYLES[a.trainStyle[0]]} ${days} sessions a week, in order, on any day. The first two weeks are lighter.${some(a.injury).length ? ` I left out what loads your ${lower(some(a.injury).filter((x) => x !== 'Another injury')) || 'injury'}.` : ''}`
export const foodRules = (a) => [a.diet[0], ...some(a.allergy).map((x) => `no ${x.toLowerCase()}`)].join(', ')
export const kcalWhy = (a, perWeek) => (a.goal[0] === 'Lose fat' ? `A little under what you burn. About ${perWeek.toFixed(1)} kg a week.` : a.goal[0] === 'Build muscle' ? 'About 200 above what you burn, for slow muscle.' : 'About what you burn, to hold steady.')
export const HOLDS = {
  parent: { title: 'A parent says yes first', text: 'You’re under 18, so a parent needs to agree before you train. It is body weight and bands, at most 3 days a week.', asks: ['Is it okay for me to train at home?', 'Will you be around the first few times?'], yes: 'My parent said yes' },
  food: { title: 'Your doctor comes first', text: 'Because of your health answers, I won’t plan food until a doctor has said what’s safe for you.', asks: ['Are there foods I should avoid or limit?', 'Should anyone set me a calorie or protein number?', 'Does my medicine change what I can eat?'], yes: 'My doctor has advised me' },
  train: { title: 'Your doctor comes first', text: 'Because of your answers, I won’t plan training until a doctor or physio has said what’s safe for you.', asks: ['Is strength training safe for me now?', 'How hard may I push, and what should I avoid?', 'Which signs mean I should stop?'], yes: 'My doctor has advised me' },
  allergy: { title: 'I can’t plan your food safely', text: 'I only check for nuts, lactose, gluten, soy and egg. With another allergy, get your meals from a dietitian. Everything else here still works.', asks: [] },
}
export const holdFor = (hold, part) => { const who = hold[part]; return who && { who, ...(HOLDS[who] || HOLDS[part]) } }
