// How someone's own Jack is built, next to the built-in picture. The bends, muscles and labels are all set on the
// built-in one; this moves them to where they sit on his. x and y are shares of his height, x from his middle.
import { AR, CX, along, bend, mix, ss } from './shape'

const H = 657
const at = (list) => list.map(([y, x]) => [(y - 1) / H, x / H / AR])
// Measured on the pictures: [height down him, distance from his middle], in points of a 657 point tall man
const made = (marks, torso, arm, leg) => ({ v: marks.map((y) => (y - 1) / H), torso: at(torso), arm: at(arm), leg: at(leg) })
const LINES = [0, 0.165, 0.195, 0.235, 0.275, 0.325, 0.395, 0.44, 0.47, 0.52, 0.62, 0.695, 0.76, 0.9, 1] // the same places on the built-in one
export const POSES = {
  cartoon: made([1, 148, 156, 185, 215, 250, 285, 312, 333, 370, 440, 485, 530, 612, 658],
    [[156, 48], [185, 60], [215, 60], [250, 59], [285, 50], [312, 51], [333, 51.5], [370, 60], [405, 65], [440, 66]],
    [[185, 76], [215, 78], [250, 78], [285, 88], [312, 91], [365, 96], [437, 90]], [[420, 35], [485, 36], [530, 38], [612, 40], [650, 55]]),
  realistic: made([1, 110, 114, 135, 180, 205, 245, 270, 292, 330, 418, 460, 520, 610, 658],
    [[114, 45], [135, 62], [180, 63], [205, 63], [245, 53], [270, 56], [292, 57], [330, 66], [385, 70], [418, 72]],
    [[135, 78], [180, 78], [205, 79], [245, 88], [270, 89], [300, 92], [335, 94], [393, 88]], [[400, 35], [460, 36], [520, 44], [610, 47], [650, 61]]),
}
const STAND = { torso: [[0.2, 0.17], [0.24, 0.24], [0.33, 0.245], [0.36, 0.225], [0.39, 0.205], [0.44, 0.228], [0.5, 0.27], [0.58, 0.31], [0.62, 0.32]] }
STAND.arm = [[0.22, 0.315], [0.27, 0.318], [0.33, 0.345], [0.38, 0.383], [0.45, 0.42], [0.5, 0.45], [0.58, 0.45]]
STAND.leg = [[0.55, 0.17], [0.62, 0.175], [0.68, 0.19], [0.76, 0.225], [0.86, 0.255], [0.95, 0.28]]
const NONE = { sh: 0, ch: 0, la: 0, ar: 0, fo: 0, wa: 0, be: 0, hi: 0, th: 0, ca: 0, fa: 0, ne: 0 }
const line = (pose, v) => along(pose.v.map((y, i) => [y, LINES[i]]), v)

// His body's own widths at one height, and the built-in one's
function widths(pose, y, v) {
  const T = along(pose.torso, y), A = Math.max(along(pose.arm, y), T + 0.03), Tc = along(STAND.torso, v), Ac = along(STAND.arm, v)
  return { T, Tc, out: (Ac - Tc) / (A - T), leg: along(STAND.leg, v) / along(pose.leg, y) }
}

// A point on his picture, as the same point on the built-in one
export function toStand(pose, u, y) {
  if (!pose) return [u, y]
  const v = line(pose, y), s = u < CX ? -1 : 1, x = Math.abs(u - CX), w = widths(pose, y, v)
  return [CX + s * mix(x <= w.T ? (x * w.Tc) / w.T : w.Tc + (x - w.T) * w.out, x * w.leg, ss(0.6, 0.66, v)), v]
}

// And back: where a spot on the built-in one sits on him
export function toOwn(pose, [u, v]) {
  if (!pose) return [u, v]
  const y = along(LINES.map((l, i) => [l, pose.v[i]]), v), s = u < CX ? -1 : 1, x = Math.abs(u - CX), w = widths(pose, y, v)
  return [CX + s * (v > 0.63 ? x / w.leg : x <= w.Tc ? (x * w.T) / w.Tc : w.T + (x - w.Tc) / w.out), y]
}

// Where a point of his picture goes for this build
export function bendOwn(pose, u, y, p) {
  if (!pose) return bend(u, y, p)
  const v = line(pose, y), s = u < CX ? -1 : 1, x = Math.abs(u - CX), w = widths(pose, y, v), inside = x <= w.T
  const a = CX + s * (inside ? (x * w.Tc) / w.T : w.Tc + (x - w.T) * w.out), b = CX + s * x * w.leg, low = ss(0.6, 0.66, v)
  const up = bend(a, v, { ...p, th: 0, ca: 0 }), down = bend(b, v, { ...NONE, th: p.th, ca: p.ca })
  return [u + ((up[0] - a) / (inside ? w.Tc / w.T : w.out)) * (1 - low) + (down[0] - b) / w.leg, y + up[1] - v]
}
