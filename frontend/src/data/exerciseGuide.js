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
  'Reverse Crunch': ['Cable Crunch'],
}

// What `ex` can become: its swaps, and the planned exercise if it was already swapped. Never one that is already in the session.
export function swapsFor(ex, exercises) {
  const slot = ex.slot || ex.name
  return [slot, ...(SWAPS[slot] || [])].filter((n) => GUIDE[n] && !exercises.some((e) => e.name === n))
}

export const videoFor = (name) => (GUIDE[name]?.v ? `https://www.youtube.com/watch?v=${GUIDE[name].v}`
  : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise form`)}`)

// The warm-up comes before the first lift and is never saved
export function warmUpFor(plan) {
  const first = plan.exercises[0].name
  const light = [[`${first}, very light`, '10 easy reps'], [`${first}, a bit heavier`, '6 easy reps']]
  if (plan.type !== 'Legs') {
    return { demo: 'rotate', muscle: 'Rotator cuff', video: videoFor('Standing cable external rotation'), line: '5 min, shoulders first',
      tip: 'Elbow pinned to your side. Light and slow. This gets your shoulders ready.',
      steps: [['Light external rotations', '15 slow reps each side'], ['Light external rotations', '15 slow reps each side'], ...light] }
  }
  return { demo: GUIDE[first].demo, muscle: GUIDE[first].muscle, video: videoFor(first), line: '8 min, get the legs warm',
    tip: 'Get warm first, then two light sets so your knees know what is coming.',
    steps: [['Easy bike or walk', '5 minutes, you can still talk'], ...light] }
}

// 1 to 5, saved with each exercise. `ramp` is what Jack says in the lighter weeks, `full` after them.
export const FEELS = [
  { word: 'Easy', color: '#A9C77F', ramp: 'Good. Easy is the plan this week. Bank it and move on.', full: 'Then there is more in you. Add a rep, or a little weight next time.' },
  { word: 'OK', color: '#CBDCA8', ramp: 'Good. Keep two or three reps in the tank.', full: 'Good. One more rep next set if the form holds.' },
  { word: 'Solid', color: '#FFD0B5', ramp: 'Right on target. Same again.', full: 'Right where muscle is built. Same again.' },
  { word: 'Hard', color: '#FF9466', ramp: 'Too close to the limit for this week.', full: 'That is real work. Rest fully, then match it.' },
  { word: 'Max', color: '#FF4A1C', ramp: 'Not this week. We are rebuilding, not testing.', full: 'You emptied it. Keep your form, or take a little off.' },
]
