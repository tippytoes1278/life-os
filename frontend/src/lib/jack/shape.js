// The shape of Jack's picture, and how each part of it widens. Positions are shares of the picture (0 to 1).
// Measured on the built-in picture, 477 by 1300.
export const CX = 0.508,
  AR = 477 / 1300,
  PAD = 0.14 // PAD: room beside the picture so he can get wider
export const mix = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const ss = (a, b, x) => {
    x = cl((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  },
  g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s))
export const along = (pts, v) => {
  for (let i = 1; i < pts.length; i++)
    if (v <= pts[i][0]) {
      const [a, b] = [pts[i - 1], pts[i]]
      return mix(a[1], b[1], cl((v - a[0]) / (b[0] - a[0])))
    }
  return pts.at(-1)[1]
}
// distances from the middle of the picture, as a share of its width
const TORSO = [
  [0.2, 0.17],
  [0.24, 0.24],
  [0.33, 0.245],
  [0.36, 0.225],
  [0.39, 0.205],
  [0.44, 0.228],
  [0.5, 0.27],
  [0.58, 0.31],
  [0.62, 0.32],
]
const ARM = [
    [0.22, 0.315],
    [0.27, 0.318],
    [0.33, 0.345],
    [0.38, 0.383],
    [0.45, 0.42],
    [0.5, 0.45],
    [0.58, 0.45],
  ],
  LEG = [
    [0.55, 0.17],
    [0.62, 0.175],
    [0.68, 0.19],
    [0.76, 0.225],
    [0.86, 0.255],
    [0.95, 0.28],
  ]
export function bend(u, v, p) {
  const s = u < CX ? -1 : 1,
    x = Math.abs(u - CX)
  let d = 0,
    dv = 0
  const T = along(TORSO, v),
    wide =
      p.sh * g(v, 0.235, 0.03) + p.ch * g(v, 0.275, 0.04) + p.la * g(v, 0.325, 0.032) + p.wa * g(v, 0.395, 0.045) + p.be * g(v, 0.44, 0.035) + p.hi * g(v, 0.52, 0.045)
  const on = ss(0.185, 0.215, v) * (1 - ss(0.56, 0.64, v)),
    shift = 0.24 * (p.sh * 0.8 + p.la * 0.35) * ss(0.2, 0.24, v) * (1 - ss(0.6, 0.66, v))
  d += x <= T ? x * wide * on : mix(T * wide * on, shift, ss(T, T + 0.05 + 0.05 * ss(0.3, 0.38, v), x))
  // arms: widen around the line of each arm
  const a = x - along(ARM, v),
    k = p.ar * ss(0.2, 0.25, v) * (1 - ss(0.35, 0.4, v)) + p.fo * ss(0.36, 0.41, v) * (1 - ss(0.47, 0.52, v))
  d += a * k * (1 - ss(0.085, 0.15, Math.abs(a)))
  // legs
  const l = x - along(LEG, v),
    q = p.th * ss(0.5, 0.58, v) * (1 - ss(0.67, 0.72, v)) + p.ca * ss(0.7, 0.75, v) * (1 - ss(0.82, 0.88, v))
  d += l * q * (1 - ss(0.12, 0.17, Math.abs(l))) * ss(0, 0.05, x)
  // cheeks and neck
  d += x * p.fa * g(v, 0.145, 0.02) * (1 - ss(0.12, 0.17, x)) + x * p.ne * g(v, 0.195, 0.013)
  dv -= 0.006 * p.ne * 8 * g(v, 0.215, 0.014) * g(x, 0.14, 0.06)
  return [u + s * d, v + dv]
}
// Where a muscle warms up when it is pumped
export const SPOT = {
  chest: [
    [0.37, 0.262],
    [0.64, 0.262],
  ],
  back: [
    [0.33, 0.3],
    [0.68, 0.3],
  ],
  shoulders: [
    [0.185, 0.235],
    [0.83, 0.235],
  ],
  biceps: [
    [0.165, 0.315],
    [0.85, 0.315],
  ],
  forearms: [
    [0.1, 0.43],
    [0.915, 0.43],
  ],
  legs: [
    [0.3, 0.72],
    [0.71, 0.72],
  ],
  abs: [
    [0.508, 0.385],
    [0.508, 0.435],
  ],
}
