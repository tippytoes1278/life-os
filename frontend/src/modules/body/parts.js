import { getPlan } from '../../lib/plan'

// Where each part of the day sits on Jack. `at` is a point on his picture (0 to 1), `z` how far the camera moves in,
// `side` and `y` where its label stands on the stage (percent from the top).
export const PARTS = {
  mind:      { label: 'Mind',       side: 'l', y: 2,  at: [0.5, 0.1],    z: 2 },
  chest:     { label: 'Chest',      side: 'l', y: 21, at: [0.36, 0.265], z: 1.6 },
  back:      { label: 'Back',       side: 'l', y: 40, at: [0.25, 0.34],  z: 1.6 },
  fuel:      { label: 'Fuel',       side: 'l', y: 59, at: [0.43, 0.42],  z: 1.7 },
  legs:      { label: 'Legs',       side: 'l', y: 78, at: [0.3, 0.69],   z: 1.6 },
  lights:    { label: 'Lights out', side: 'r', y: 2,  at: [0.66, 0.075], z: 2 },
  shoulders: { label: 'Shoulders',  side: 'r', y: 18, at: [0.83, 0.245], z: 1.7 },
  arms:      { label: 'Arms',       side: 'r', y: 34, at: [0.88, 0.33],  z: 1.7 },
  abs:       { label: 'Abs',        side: 'r', y: 50, at: [0.57, 0.39],  z: 1.7 },
  habits:    { label: 'Habits',     side: 'r', y: 66, at: [0.93, 0.56],  z: 1.7 },
  moves:     { label: getPlan().area?.label || 'Moves',      side: 'r', y: 82, at: [0.68, 0.9],   z: 1.5 },
}

// Spots that glow on the Train tab, and how far down to look
export const SPOTS = {
  chest: { look: 0, at: [[0.35, 0.265], [0.62, 0.265]] },
  back: { look: 0, at: [[0.24, 0.33], [0.75, 0.33]] },
  shoulders: { look: 0, at: [[0.17, 0.235], [0.83, 0.235]] },
  arms: { look: 0.04, at: [[0.12, 0.33], [0.88, 0.33]] },
  abs: { look: 0.14, at: [[0.5, 0.38], [0.5, 0.44]] },
  legs: { look: 0.55, at: [[0.3, 0.66], [0.69, 0.66]] },
}
