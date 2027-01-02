// Turning someone's own Jack: four pictures (front, right, back, left), and the steps between two of them.
// Row by row both pictures are stretched to the same width, as a round body would show, and one fades into the other.
import { CX, cl, g, mix, ss } from './shape'
import { toStand } from './pose'

const QUARTER = Math.PI / 2, ROWS = 220

// What to show at this turn: from picture `a` to picture `b`, `t` of the way
export function between(turn) {
  const q = (((turn / QUARTER) % 4) + 4) % 4, a = Math.floor(q) % 4, t = q - Math.floor(q)
  return t < 0.02 ? { a, b: a, t: 0 } : t > 0.98 ? { a: (a + 1) % 4, b: (a + 1) % 4, t: 0 } : { a, b: (a + 1) % 4, t }
}

// From the side he gets deeper, not wider. `way`: 1 when he faces the right edge, -1 the left. The belly only grows forwards.
export function bendSide(pose, u, y, p, way) {
  const v = toStand(pose, u, y)[1], x = u - CX, ahead = ss(-0.04, 0.08, x * way)
  const k = p.sh * 0.6 * g(v, 0.235, 0.03) + (p.ch * 1.1 + p.la * 0.4) * g(v, 0.28, 0.04) + (p.ar * 0.5) * g(v, 0.32, 0.05) + p.wa * g(v, 0.395, 0.045) + p.be * 1.5 * ahead * g(v, 0.44, 0.04) + p.hi * g(v, 0.52, 0.045)
    + p.th * g(v, 0.62, 0.05) + p.ca * g(v, 0.77, 0.045) + p.fa * 0.5 * g(v, 0.145, 0.02) + p.ne * g(v, 0.195, 0.013)
  return [u + x * k, y]
}

// Where he starts and ends on each row, as shares of the canvas width, smoothed so the outline has no steps
export function edges(view) {
  const w = 320, c = document.createElement('canvas'); c.width = w; c.height = ROWS
  const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(view, 0, 0, w, ROWS)
  const d = k.getImageData(0, 0, w, ROWS).data, out = []
  for (let y = 0; y < ROWS; y++) {
    let l = -1, r = -1
    for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) { if (l < 0) l = x; r = x + 1 }
    out.push(l < 0 ? null : [l / w, r / w])
  }
  return out.map((e, y) => { const near = out.slice(Math.max(0, y - 1), y + 2); return e && near.every(Boolean) ? [0, 1].map((i) => near.reduce((n, o) => n + o[i], 0) / near.length) : e })
}

let top // the second picture is put together here first, so it fades in as a whole
// Paints the step between two views into `c`. Each view is { canvas, edges }.
export function blend(c, W, H, A, B, t) {
  const cos = Math.cos(t * QUARTER), sin = Math.sin(t * QUARTER), fade = ss(0.42, 0.58, t), pad = 1.5 / W
  const row = (V, y) => { const q = cl((y / H) * ROWS - 0.5, 0, ROWS - 1), i = Math.floor(q), a = V.edges[i], b = V.edges[Math.min(ROWS - 1, i + 1)]; return a && b ? [mix(a[0], b[0], q - i), mix(a[1], b[1], q - i)] : a || b }
  const lay = (to, V) => {
    for (let y = 0; y < H; y += 2) {
      const e = row(V, y), a = row(A, y) || e, b = row(B, y) || e
      if (!e) continue
      const wide = Math.hypot((a[1] - a[0]) * cos, (b[1] - b[0]) * sin), l = mix(a[0] + a[1], b[0] + b[1], t) / 2 - wide / 2, h = Math.min(2, H - y)
      to.drawImage(V.canvas, (e[0] - pad) * W, y, (e[1] - e[0] + 2 * pad) * W, h, (l - pad) * W, y, (wide + 2 * pad) * W, h)
    }
  }
  if (fade < 1) lay(c, A)
  if (!fade) return
  top = top || document.createElement('canvas'); top.width = W; top.height = H
  lay(top.getContext('2d'), B)
  c.globalAlpha = fade; c.drawImage(top, 0, 0); c.globalAlpha = 1
}
