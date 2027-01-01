// Every exercise Jack may put in a plan. Names match frontend/src/data/exerciseGuide.js, which holds the drawing and
// tips. no: injuries that rule it out. Each list ends with one that suits any injury. No barbell bench, no overhead press
// and no knee bend past 90 degrees for anyone.
const m = (name, sets, low, high, no = []) => ({ name, sets, low, high, no })

const MOVES = {
  Gym: {
    squat: [m('Leg Press', 3, 8, 12, ['Knee', 'Lower back']), m('Leg Extensions', 3, 10, 15, ['Knee']), m('Leg Curl', 3, 10, 12)],
    hinge: [m('Romanian Deadlift', 3, 8, 10, ['Lower back', 'Wrist']), m('Hip Thrust', 3, 8, 12)],
    push: [m('Incline DB Press', 3, 8, 10, ['Shoulder', 'Wrist']), m('Machine Chest Press', 3, 8, 12, ['Shoulder', 'Wrist']), m('Rope Pushdown', 3, 10, 12)],
    pull: [m('Lat pull down', 3, 8, 10, ['Shoulder']), m('Neutral-Grip Pulldown', 3, 8, 10)],
    row: [m('Chest Supported Row', 3, 8, 10), m('Seated Cable Rows', 3, 10, 12, ['Lower back'])],
    shoulder: [m('Cable Lateral Raise', 3, 12, 15, ['Shoulder']), m('Lateral Raises', 3, 12, 15, ['Shoulder']), m('Face Pulls', 3, 12, 15)],
    arms: [m('EZ Bar Curl', 3, 8, 12, ['Wrist']), m('Hammer Curl', 3, 10, 12)],
    core: [m('Cable Crunch', 3, 10, 15, ['Lower back', 'Shoulder']), m('Reverse Crunch', 3, 10, 15, ['Lower back']), m('Dead Bug', 3, 8, 12)],
    calf: [m('Calf Raises', 3, 12, 15)],
  },
  Home: {
    squat: [m('Chair Squat', 3, 10, 15, ['Knee']), m('Band Kickback', 3, 12, 15)],
    hinge: [m('Backpack Deadlift', 3, 10, 12, ['Lower back', 'Wrist']), m('Glute Bridge', 3, 12, 20)],
    push: [m('Table Push-Up', 3, 6, 12, ['Shoulder', 'Wrist']), m('Band Pushdown', 3, 12, 15)],
    pull: [m('Band Pulldown', 3, 10, 15, ['Shoulder']), m('Band Straight-Arm Pull', 3, 12, 15)],
    row: [m('Band Row', 3, 10, 15)],
    shoulder: [m('Band Lateral Raise', 3, 12, 15, ['Shoulder']), m('Band Pull-Apart', 3, 12, 15)],
    arms: [m('Backpack Curl', 3, 10, 12, ['Wrist']), m('Band Hammer Curl', 3, 12, 15)],
    core: [m('Reverse Crunch', 3, 10, 15, ['Lower back']), m('Dead Bug', 3, 8, 12)],
    calf: [m('Bodyweight Calf Raise', 3, 12, 20)],
  },
}
const WEEK = {
  A: ['Full body A', ['squat', 'push', 'row', 'core']], B: ['Full body B', ['hinge', 'shoulder', 'pull', 'arms']], C: ['Full body C', ['squat', 'row', 'push', 'calf']],
  U: ['Upper body', ['pull', 'push', 'row', 'shoulder', 'arms']], L: ['Lower body', ['hinge', 'squat', 'calf', 'core']],
}
const WEEKS = { 2: 'AB', 3: 'ABC', 4: 'ULAB', 5: 'ULABC' }
const PATTERNS = { push: 'Push', shoulder: 'Push', arms: 'Pull', pull: 'Pull', row: 'Pull', core: 'Pull', squat: 'Legs', hinge: 'Legs', calf: 'Legs' } // the type a log is saved under

module.exports = { MOVES, WEEK, WEEKS, PATTERNS }
