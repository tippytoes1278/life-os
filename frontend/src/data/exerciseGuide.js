import { getPlan } from '../lib/plan'

// What the guided workout knows about each exercise.
//   demo    the drawing in modules/fitness-log/demo/poses.js
//   reps    the range used when it comes in as a swap
//   step    how much one tap on + or − changes the weight
//   v       a YouTube video id; without one, the button opens a YouTube search
//   why     the line shown when it is offered as a swap
//   free    fine without any weight
const g = (demo, muscle, reps, tip, more = {}) => ({ demo, muscle, reps, tip, step: 2.5, ...more })

export const GUIDE = {
  // Upper days
  'Incline DB Press': g('incline', 'Upper chest', [6, 10], 'Low bench, palms facing in. Stop if the shoulder pinches.', { v: 'XjWh03MVWAw' }),
  'Lat pull down': g('pulldown', 'Back', [6, 10], 'Chest up. Pull your elbows to your pockets, not the bar to your belly.', { v: 'U3Y_NsyDq60', why: 'Both arms, steady and heavy' }),
  'Chest Supported Row': g('csrow', 'Upper back', [8, 10], 'Chest stays on the pad. Squeeze for one second at the top.', { v: 'f0bFCVXB8hc', why: 'The bench holds you, so your lower back rests' }),
  'Cable Lateral Raise': g('cablelat', 'Side shoulder', [12, 15], 'Arm slightly in front of you. Shoulder height, never higher.', { v: 'qghfvzcoS2I', why: 'Smoother pull than dumbbells' }),
  'EZ Bar Curl': g('curl', 'Biceps', [8, 12], 'Elbows stay still. If you have to swing it, it is too heavy.', { v: 'SDFZBaJcTsU', why: 'Both arms on one bar' }),
  'Rope Pushdown': g('pushdown', 'Triceps', [10, 12], 'Elbows locked at your sides. Spread the rope at the bottom.', { v: 'qS_aDZe6Qos', step: 4 }),
  'Low-to-High Cable Fly': g('fly', 'Upper chest', [10, 15], 'Hands finish at shoulder height, not above. Soft elbows.', { v: 'Jiz0Vzdwx_Y', why: 'No pressing at all' }),
  'Seated Cable Rows': g('cablerow', 'Back', [10, 12], 'Sit tall. Elbows go past your ribs, then let them go slowly.', { v: 'EU7bOadUsNI', step: 4, why: 'Nothing overhead' }),
  'Single Arm Pulldown': g('onepull', 'Lats', [10, 12], 'Palm facing in. Drive the elbow down to your hip.', { v: 'eM162KNncD8' }),
  'Lateral Raises': g('dblat', 'Side shoulder', [12, 20], 'Lead with the elbows. Shoulder height, no higher.', { v: 'OK1k6NdNo1I', why: 'Dumbbells, if the cables are busy' }),
  'Face Pulls': g('facepull', 'Rear shoulder', [12, 15], 'Pull to your face, hands wide at the end.', { v: 'kAuljBwxJ3s', why: 'Kindest choice if raising your arm hurts' }),
  'Hammer Curl': g('hammer', 'Biceps', [10, 15], 'Thumbs up all the way. No swinging.', { v: '3nqezx8BEv0', why: 'Dumbbells, palms facing in' }),
  // Lower days
  'Leg Press': g('legpress', 'Quads', [8, 10], 'Stop when your knees reach 90 degrees. Hips stay on the seat.', { v: 'FciBR6C1knw', step: 5, why: 'The machine keeps you steady' }),
  'Romanian Deadlift': g('rdl', 'Hamstrings', [8, 10], 'Push your hips back, flat back, weights close to your legs.', { v: 'hQgFixeXdZo', why: 'Stretches the back of your legs under load' }),
  'Leg Extensions': g('legext', 'Quads', [10, 15], 'Squeeze for one second at the top. Lower it slowly.', { v: 'nKfLrPQD_-I', step: 4 }),
  'Calf Raises': g('calf', 'Calves', [10, 15], 'All the way up, pause, all the way down. No bouncing.', { v: 'hPA98_r-6e4' }),
  'Cable Crunch': g('cablecrunch', 'Abs', [10, 15], 'Hips stay still. Curl your ribs down to your hips.', { v: '0KEP6A1deBE', why: 'You can add weight over time' }),
  'DB Split Squat 90°': g('splitsquat', 'Quads and glutes', [8, 10], 'Front knee stops at 90 degrees. Push through the front heel.', { v: 'Ca9P1Te6vvA', why: 'One leg at a time, only needs dumbbells' }),
  'Hip Thrust': g('hipthrust', 'Glutes', [8, 12], 'Chin tucked. Squeeze hard at the top, ribs down.', { v: '50P-9zM24RE', step: 5, why: 'Easy on the lower back' }),
  'Leg Curl': g('legcurl', 'Hamstrings', [10, 12], 'Hips pressed into the pad. Slow on the way back.', { v: 'SbSNUXPRkc8', step: 4 }),
  'Reverse Crunch': g('reversecrunch', 'Abs', [10, 15], 'Roll your hips off the floor. Slow, no swinging.', { v: 'tuTC6pE2l9c', free: true, why: 'No machine needed' }),
  // Only as swaps
  'Machine Chest Press': g('chestpress', 'Chest', [8, 10], 'Use the handles that let your palms face in.', { why: 'Fixed path, palms facing in' }),
  'Flat DB Press': g('flat', 'Chest', [8, 10], 'Palms facing in, elbows close to your body.', { why: 'Palms in, if the other station is taken' }),
  'Neutral-Grip Pulldown': g('pulldown', 'Back', [8, 10], 'Palms facing each other. Elbows drive down.', { why: 'Easier on the shoulder than a wide bar' }),
  'Single Arm DB Row': g('dbrow', 'Upper back', [8, 10], 'Flat back. Pull the elbow towards your hip.', { why: 'Only needs a bench and one dumbbell' }),
  'Cable Curl': g('cablecurl', 'Biceps', [10, 12], 'Elbows stay still, all the way down each time.', { why: 'Steady pull from start to finish' }),
  'Single Arm Cable Pushdown': g('pushdown', 'Triceps', [10, 12], 'Elbow locked at your side.', { why: 'One side at a time' }),
  'Rear Delt Cable Fly': g('reardelt', 'Rear shoulder', [12, 15], 'Arms wide at shoulder height. Light and slow.', { why: 'Works the back of the shoulder, no pressing' }),
  'Squat 90°': g('squat', 'Quads', [8, 10], 'Hold one dumbbell at your chest. Stop at 90 degrees.', { why: 'Only needs one dumbbell' }),
  'Back extension': g('backext', 'Hamstrings and lower back', [10, 15], 'Come up until your body is straight, no further.', { free: true, why: 'Your own weight is enough' }),
  'Seated Calf Raise': g('seatcalf', 'Calves', [10, 15], 'Pause for one second at the top.', { why: 'Sitting down, if standing is uncomfortable' }),
  // At home: a chair, a table, a backpack and bands
  'Table Push-Up': g('tablepush', 'Chest', [6, 12], 'Hands on a table that can\u2019t slide. Body straight, chest to the edge.', { free: true, why: 'No weights needed' }),
  'Chair Squat': g('chairsquat', 'Quads', [10, 15], 'Sit back until you touch the chair, then stand. No dropping.', { free: true, why: 'The chair stops you going too deep' }),
  'Band Kickback': g('kickback', 'Glutes', [12, 15], 'Hold the chair. Push your heel back, hips still.', { free: true, why: 'No knee bend under load' }),
  'Backpack Deadlift': g('bagdeadlift', 'Hamstrings and glutes', [10, 12], 'Hips back, back flat. Stop when the bag reaches your shins.', { free: true, why: 'Fill the bag with books' }),
  'Glute Bridge': g('bridge', 'Glutes', [12, 20], 'Push through your heels. Squeeze at the top for one second.', { free: true, why: 'Lying down, kind to your back' }),
  'Band Pushdown': g('bandpushdown', 'Triceps', [12, 15], 'Band over a closed door. Elbows stay at your sides.', { free: true, why: 'No pressing' }),
  'Band Pulldown': g('bandpulldown', 'Back', [10, 15], 'Band over a closed door. Elbows to your pockets.', { free: true, why: 'Works the same muscles as a pull-up' }),
  'Band Straight-Arm Pull': g('straightarm', 'Lats', [12, 15], 'Arms long. Sweep the band down to your thighs.', { free: true, why: 'Nothing held overhead' }),
  'Band Row': g('bandrow', 'Upper back', [10, 15], 'Band round a fixed post. Squeeze your shoulder blades.', { free: true, why: 'Steady pull, no weights' }),
  'Band Lateral Raise': g('bandlat', 'Side shoulder', [12, 15], 'Stand on the band. Shoulder height, no higher.', { free: true, why: 'Stand on the band and lift' }),
  'Band Pull-Apart': g('pullapart', 'Rear shoulder', [12, 15], 'Arms at chest height. Pull the band wide, slowly.', { free: true, why: 'Kind to sore shoulders' }),
  'Backpack Curl': g('bagcurl', 'Biceps', [10, 12], 'Hold the top strap. Elbows still, no swinging.', { free: true, why: 'Fill the bag with books' }),
  'Band Hammer Curl': g('bandcurl', 'Biceps', [12, 15], 'Stand on the band, thumbs up all the way.', { free: true, why: 'Straight wrists' }),
  'Dead Bug': g('deadbug', 'Abs', [8, 12], 'Lower back stays on the floor. One arm and the other leg, slowly.', { free: true, why: 'Lying down, kind to your back' }),
  'Bodyweight Calf Raise': g('calffree', 'Calves', [12, 20], 'All the way up, pause, slowly down. Hold a chair for balance.', { free: true, why: 'No machine needed' }),
}

// Same muscle, and none is a barbell bench, an overhead press or a knee bend past 90 degrees
const SWAPS = {
  'Incline DB Press': ['Machine Chest Press', 'Flat DB Press', 'Low-to-High Cable Fly'],
  'Lat pull down': ['Neutral-Grip Pulldown', 'Seated Cable Rows'],
  'Chest Supported Row': ['Seated Cable Rows', 'Single Arm DB Row'],
  'Cable Lateral Raise': ['Lateral Raises', 'Face Pulls'],
  'EZ Bar Curl': ['Hammer Curl', 'Cable Curl'],
  'Rope Pushdown': ['Single Arm Cable Pushdown'],
  'Low-to-High Cable Fly': ['Machine Chest Press', 'Flat DB Press'],
  'Seated Cable Rows': ['Chest Supported Row', 'Single Arm DB Row'],
  'Single Arm Pulldown': ['Neutral-Grip Pulldown', 'Lat pull down'],
  'Lateral Raises': ['Cable Lateral Raise'],
  'Face Pulls': ['Rear Delt Cable Fly'],
  'Hammer Curl': ['Cable Curl', 'EZ Bar Curl'],
  'Leg Press': ['Squat 90°', 'DB Split Squat 90°'],
  'Romanian Deadlift': ['Back extension', 'Hip Thrust'],
  'Leg Extensions': ['Squat 90°', 'DB Split Squat 90°'],
  'Calf Raises': ['Seated Calf Raise'],
  'Cable Crunch': ['Reverse Crunch'],
  'DB Split Squat 90°': ['Leg Press', 'Squat 90°'],
  'Hip Thrust': ['Romanian Deadlift', 'Back extension'],
  'Leg Curl': ['Romanian Deadlift', 'Back extension'],
  'Reverse Crunch': ['Cable Crunch', 'Dead Bug'],
  'Machine Chest Press': ['Incline DB Press', 'Low-to-High Cable Fly'],
  'Neutral-Grip Pulldown': ['Lat pull down', 'Seated Cable Rows'],
  'Table Push-Up': ['Band Pushdown'],
  'Chair Squat': ['Band Kickback', 'Glute Bridge'],
  'Band Kickback': ['Glute Bridge', 'Chair Squat'],
  'Backpack Deadlift': ['Glute Bridge'],
  'Glute Bridge': ['Backpack Deadlift', 'Band Kickback'],
  'Band Pulldown': ['Band Straight-Arm Pull', 'Band Row'],
  'Band Straight-Arm Pull': ['Band Pulldown', 'Band Row'],
  'Band Row': ['Band Straight-Arm Pull', 'Band Pull-Apart'],
  'Band Lateral Raise': ['Band Pull-Apart'],
  'Band Pull-Apart': ['Band Lateral Raise', 'Band Row'],
  'Backpack Curl': ['Band Hammer Curl'],
  'Band Hammer Curl': ['Backpack Curl'],
  'Dead Bug': ['Reverse Crunch'],
}

// What an injury or the place rules out (personal_plan.avoid) is never offered
const { avoid = [] } = getPlan()

// What `ex` can become: its swaps, and the planned exercise if it was already swapped. Never one that is already in the session.
export function swapsFor(ex, exercises) {
  const slot = ex.slot || ex.name
  return [slot, ...(SWAPS[slot] || [])].filter((n) => GUIDE[n] && !avoid.includes(n) && !exercises.some((e) => e.name === n))
}

export const videoFor = (name) => (GUIDE[name]?.v ? `https://www.youtube.com/watch?v=${GUIDE[name].v}`
  : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise form`)}`)

// The warm-up comes before the first lift and is never saved
export function warmUpFor(plan) {
  const first = plan.exercises[0].name
  const light = GUIDE[first]?.free ? [[`${first}, slow and easy`, '8 reps, half effort']] : [[`${first}, very light`, '10 easy reps'], [`${first}, a bit heavier`, '6 easy reps']]
  // At home there is no cable for the shoulder warm-up
  if (plan.type !== 'Legs' && plan.exercises.every((e) => GUIDE[e.name]?.free)) {
    return { demo: 'pullapart', muscle: 'Shoulders', video: videoFor('Band pull-apart'), line: '4 min, wake the body up', tip: 'Loose and easy. Nothing here should feel like work.',
      steps: [['March on the spot', '2 minutes'], ['Light band pull-aparts', '15 slow reps'], ...light] }
  }
  if (plan.type !== 'Legs') {
    return { demo: 'rotate', muscle: 'Rotator cuff', video: videoFor('Standing cable external rotation'), line: '5 min, shoulders first',
      tip: 'Elbow pinned to your side. Light and slow. This gets your shoulders ready.',
      steps: [['Light external rotations', '15 slow reps each side'], ['Light external rotations', '15 slow reps each side'], ...light] }
  }
  return { demo: GUIDE[first].demo, muscle: GUIDE[first].muscle, video: videoFor(first), line: '8 min, get the legs warm',
    tip: 'Get warm first, then two light sets so your knees know what is coming.',
    steps: [['Easy bike, walk or march', '5 minutes, you can still talk'], ...light] }
}

// 1 to 5, saved with each exercise. `ramp` is what Jack says in the lighter weeks, `full` after them.
export const FEELS = [
  { word: 'Easy', color: '#A9C77F', ramp: 'Good. Easy is the plan this week. Bank it and move on.', full: 'Then there is more in you. Add a rep, or a little weight next time.' },
  { word: 'OK', color: '#CBDCA8', ramp: 'Good. Keep two or three reps in the tank.', full: 'Good. One more rep next set if the form holds.' },
  { word: 'Solid', color: '#FFD0B5', ramp: 'Right on target. Same again.', full: 'Right where muscle is built. Same again.' },
  { word: 'Hard', color: '#FF9466', ramp: 'Too close to the limit for this week.', full: 'That is real work. Rest fully, then match it.' },
  { word: 'Max', color: '#FF4A1C', ramp: 'Not this week. We are rebuilding, not testing.', full: 'You emptied it. Keep your form, or take a little off.' },
]
