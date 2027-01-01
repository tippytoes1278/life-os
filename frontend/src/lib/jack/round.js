// Wraps Jack's picture round a rounded body, so he can turn. Depths are shares of his height.
import { AR, CX, along, mix, ss } from './shape'

const tab = (t, v) => {
  let i = 1
  while (i < t.length - 1 && v > t[i][0]) i++
  const [a, b] = [t[i - 1], t[i]],
    k = ss(a[0], b[0], v)
  return mix(a[1], b[1], k)
}
// How deep he is at each height, as a share of his height
const ZF = [
    [0, 0.006],
    [0.014, 0.04],
    [0.05, 0.07],
    [0.09, 0.066],
    [0.16, 0.062],
    [0.178, 0.034],
    [0.2, 0.036],
    [0.225, 0.042],
    [0.25, 0.056],
    [0.275, 0.068],
    [0.33, 0.062],
    [0.4, 0.052],
    [0.45, 0.055],
    [0.52, 0.058],
    [0.55, 0.058],
    [0.59, 0.03],
  ],
  ZB = [
    [0, 0.006],
    [0.014, 0.042],
    [0.05, 0.074],
    [0.11, 0.076],
    [0.155, 0.048],
    [0.19, 0.042],
    [0.225, 0.046],
    [0.255, 0.056],
    [0.285, 0.064],
    [0.33, 0.06],
    [0.4, 0.044],
    [0.46, 0.05],
    [0.52, 0.068],
    [0.55, 0.06],
    [0.59, 0.03],
  ]
const AZ = [
    [0.208, 0.006],
    [0.222, 0.028],
    [0.245, 0.042],
    [0.3, 0.039],
    [0.36, 0.034],
    [0.42, 0.033],
    [0.5, 0.021],
    [0.56, 0.016],
    [0.62, 0.011],
  ],
  AC = [
    [0.2, -0.004],
    [0.36, -0.004],
    [0.45, 0.01],
    [0.6, 0.022],
  ],
  LZ = [
    [0.53, 0.04],
    [0.57, 0.061],
    [0.62, 0.06],
    [0.69, 0.041],
    [0.76, 0.04],
    [0.885, 0.024],
  ],
  LC = [
    [0.53, 0],
    [0.62, 0.002],
    [0.69, 0.004],
    [0.76, -0.01],
    [0.885, -0.008],
  ]
const FF = [
    [0.87, 0.018],
    [0.9, 0.032],
    [0.93, 0.075],
    [0.96, 0.108],
    [0.985, 0.118],
    [1, 0.11],
  ],
  FB = [
    [0.87, 0.034],
    [0.92, 0.042],
    [0.97, 0.05],
    [1, 0.046],
  ]
const MID = [
  [0.19, 0.13],
  [0.205, 0.15],
  [0.225, 0.185],
  [0.25, 0.212],
  [0.28, 0.236],
  [0.33, 0.245],
  [0.36, 0.225],
  [0.39, 0.205],
  [0.44, 0.228],
  [0.5, 0.27],
  [0.58, 0.31],
]
const VE = [
  [0.2, 0.3],
  [0.212, 0.285],
  [0.25, 0.255],
  [0.28, 0.245],
  [0.35, 0.238],
]
function rows(img) {
  // his edges, read from the picture: [left, right] runs for each row
  const k = document.createElement('canvas')
  k.width = 477
  k.height = 1300
  const c = k.getContext('2d')
  c.drawImage(img, 0, 0)
  const d = c.getImageData(0, 0, 477, 1300).data
  return (v) => {
    const y = Math.min(1299, Math.max(0, Math.round(v * 1300))),
      o = []
    let s = -1
    for (let x = 0; x <= 477; x++) {
      const on = x < 477 && d[(y * 477 + x) * 4 + 3] > 120
      if (on && s < 0) s = x
      if (!on && s >= 0) {
        if (x - s > 3) o.push([s / 477, x / 477])
        s = -1
      }
    }
    return o
  }
}
// Every point of the rounded body: its place, its spot on the picture and the way it faces
export function build(img) {
  const at = rows(img),
    R = 32,
    parts = []
  const tube = (v0, v1, n, edge, zf, zb, zc, head, arm) => {
    let a = []
    for (let i = 0; i <= n; i++) {
      const v = mix(v0, v1, i / n),
        e = edge(v)
      a.push(e ? [v, ...e] : null)
    }
    const good = a.filter(Boolean)
    a = a.map((r, i) => r || (i < n / 2 ? [mix(v0, v1, i / n), ...good[0].slice(1)] : [mix(v0, v1, i / n), ...good.at(-1).slice(1)]))
    parts.push(
      a.map((r, i) => {
        let l = 0,
          q = 0,
          c = 0
        for (let j = -2; j <= 2; j++) {
          const o = a[Math.max(0, Math.min(n, i + j))]
          l += o[1]
          q += o[2]
          c++
        }
        l /= c
        q /= c
        return { v: r[0], c: (l + q) / 2, w: Math.max(0.002, (q - l) / 2 + 0.004), f: zf(r[0]), b: zb(r[0]), z: zc(r[0]), head, arm }
      }),
    )
  }
  const big = (s, lo, hi) => {
    const k = s.filter(([a, b]) => (a + b) / 2 > lo && (a + b) / 2 < hi)
    return k.length ? [Math.min(...k.map((x) => x[0])), Math.max(...k.map((x) => x[1]))] : null
  }
  tube(
    0.001,
    0.585,
    150,
    (v) => {
      const s = at(v)
      if (!s.length) return null
      const T = along(MID, v) + 0.012,
        e = v < 0.5 ? big(s, 0.3, 0.7) || s[0] : [CX - T, CX + T]
      return v < 0.2 ? e : [Math.max(e[0], CX - T), Math.min(e[1], CX + T)]
    },
    (v) => tab(ZF, v),
    (v) => tab(ZB, v),
    () => 0,
    1,
  )
  for (const s of [0, 1]) {
    const fl = (e) => e && (s ? [1 - e[1], 1 - e[0]] : e),
      side = (v) =>
        at(v)
          .map(([a, b]) => (s ? [1 - b, 1 - a] : [a, b]))
          .sort((a, b) => a[0] - b[0])
    tube(
      0.21,
      0.606,
      90,
      (v) => {
        const q = side(v),
          o = q[0]?.[0]
        if (o == null) return null
        const T = (s ? 1 - CX : CX) - along(MID, v) + 0.045
        if (v < 0.345 || q[0][1] - o > 0.22) return o < T - 0.02 ? fl([o, T]) : fl([T - 0.03, T])
        return fl(big(q, -1, 0.215))
      },
      (v) => tab(AZ, v),
      (v) => tab(AZ, v),
      (v) => tab(AC, v),
      0,
      s + 1,
    )
    tube(
      0.535,
      0.893,
      80,
      (v) => {
        const q = big(side(v), 0.2, 0.5)
        if (v < 0.562 || !q) {
          const o = side(Math.max(v, 0.5)).filter((x) => x[1] - x[0] > 0.2)[0] || [0.2, 0.5]
          return fl([Math.max(0.19, o[0]), 0.5])
        }
        return fl(q)
      },
      (v) => tab(LZ, v),
      (v) => tab(LZ, v),
      (v) => tab(LC, v),
    )
    tube(
      0.872,
      0.999,
      34,
      (v) => fl(big(side(v), 0, 0.5)),
      (v) => tab(FF, v),
      (v) => tab(FB, v),
      () => -0.006,
    )
  }
  let N = 0
  const t = [],
    e = [],
    n = [],
    ix = [],
    src = []
  for (const P of parts) {
    const first = N
    P.forEach((r, j) => {
      for (let i = 0; i <= R; i++) {
        const a = (i / R) * Math.PI * 2,
          x = Math.cos(a),
          z = Math.sin(a),
          f = z >= 0,
          d = f ? r.f : r.b
        let Z = d * Math.abs(z) ** 0.85 * (f ? 1 : -1),
          k = 1
        if (r.head && r.v < 0.15 && (!f || r.v < 0.06)) k = 1 + 0.035 * Math.sin(i * 2.9 + j * 1.7) * Math.sin(j * 1.1 + i)
        if (r.head && f) Z += 0.011 * Math.exp(-(((x * r.w) / 0.03) ** 2) - ((r.v - 0.119) / 0.011) ** 2)
        const u = r.c + r.w * x
        src.push(u, r.v, Z * k + r.z, r.c, r.w, r.z, f ? 1 : 0) // an arm never borrows the vest's colour
        const ve = r.arm && r.v < 0.35 ? along(VE, r.v) : 9,
          keep = (u) => (r.arm === 1 ? Math.min(u, ve) : r.arm === 2 ? Math.max(u, 1 - ve) : u)
        t.push(keep(u), r.v)
        const nx = x / (r.w * AR),
          nz = z / d,
          l = Math.hypot(nx, nz)
        n.push(nx / l, 0, nz / l)
        const zn = (Z > 0 ? Z / r.f : Z / r.b) || 0
        e.push(
          f ? 0 : 1,
          keep(r.c + (r.head ? 0.3 : 0.5) * r.w * Math.max(-1, Math.min(1, zn)) * (x > 0 ? 1 : -1)),
          r.head ? Math.max(-1, Math.min(1, (Z * k) / 0.078)) : zn,
          r.head ? 1 : 0,
        )
        N++
      }
      if (j)
        for (let i = 0; i < R; i++) {
          const a = N - (R + 1) * 2 + i,
            b = a + R + 1
          ix.push(a, a + 1, b, a + 1, b + 1, b)
        }
    })
  }
  return { n: N, src, t, e, nn: n, ix }
}
