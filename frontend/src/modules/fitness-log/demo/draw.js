import { POSES } from './poses'

const BLUE = '#5A6660', INK = '#14211A', SKIN = '#C08052', SHADE = '#A0673E', GEAR = '#5F7466', HOT = '#FF4A1C'

const at = (p, a, r) => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)]
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const n1 = (n) => n.toFixed(1)
const line = (...p) => `M${p.map((q) => `${n1(q[0])} ${n1(q[1])}`).join('L')}`
const disc = (c, r) => `M${n1(c[0] - r)} ${n1(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const mirror = (p) => [300 - p[0], p[1]]
const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }

// The middle joint (elbow or knee) between `s` and `w`, for two bones of length l1 and l2
function joint(s, w, l1, l2, bend) {
  const d = Math.min(l1 + l2 - 0.3, Math.max(6, Math.hypot(w[0] - s[0], w[1] - s[1])))
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  return at(s, Math.atan2(w[1] - s[1], w[0] - s[0]) + bend * Math.acos(Math.max(-1, Math.min(1, c))), l1)
}

// Where every joint is at time t (0 = start, 1 = end)
function body(p, t) {
  const where = (k) => (p.to?.[k] ? mix(p[k], p.to[k], t) : p[k])
  const hip = p.front ? [159, 116] : where('hip')
  let sh = p.front ? [170, 62] : where('sh')
  if (p.to) { const u = unit(hip, sh); sh = [hip[0] + u[0] * 58, hip[1] + u[1] * 58] } // the back keeps its length while it swings
  const foot = p.front ? [164, 196] : where('foot')
  let hand = p.h ? (() => { const o = mix(p.h[0], p.h[1], t); return [sh[0] + o[0], sh[1] + o[1]] })() : p.a && mix(p.a, p.b, t)
  let elbow
  if (p.e) {
    elbow = mix(p.e[0], p.e[1], t)
    if (p.ang) hand = at(elbow, ((p.ang[0] + (p.ang[1] - p.ang[0]) * t) * Math.PI) / 180, 32)
  } else {
    elbow = joint(sh, hand, 34, 32, p.ab)
    const u = unit(elbow, hand); hand = [elbow[0] + u[0] * 32, elbow[1] + u[1] * 32]
  }
  return { hip, sh, foot, hand, elbow }
}

// The whole picture as a fixed-length list of paths { d, s: stroke, w: width, f: fill }, back to front.
// Same exercise, same number of paths, whatever t is: DemoFigure relies on that.
export function draw(name, t) {
  const p = POSES[name], out = []
  const add = (d, s, w = 0, f = 'none') => out.push({ d: d || 'M0 0', s: d ? s : 'none', w, f })
  const fill = (d, f) => add(d, 'none', 0, d ? f : 'none')
  const { hip, sh, foot, hand, elbow } = body(p, t)
  const shB = p.front ? [130, 62] : [sh[0] + 3, sh[1] - 1]
  const handB = p.front ? (p.both ? mirror(hand) : p.hold) : p.rest || [hand[0] + 4, hand[1] - 3]
  const elbowB = p.front ? (p.both ? mirror(elbow) : joint(shB, handB, 34, 32, 1)) : p.rest ? joint(shB, p.rest, 34, 32, -1) : [elbow[0] + 4, elbow[1] - 3]

  add('M14 202H286', '#14211A40', 5)
  add(p.gear, GEAR, 8)
  add(p.behind ? line(p.cable, hand) : '', INK, 2.5)
  add(line(shB, elbowB, handB), p.front ? SKIN : SHADE, 12)
  add(line(shB, mix(shB, elbowB, 0.55)), p.front ? BLUE : '#47514B', 16)

  const bone = p.front ? 40.4 : p.leg || 46
  const leg = (h, f, back) => {
    const knee = joint(h, f, bone, bone, p.lb || -1), u = unit(knee, f), side = p.front ? (back ? -5 : 5) : 11
    add(line(knee, f), back ? SHADE : SKIN, 13)
    add(line(h, mix(h, knee, 0.92)), back ? '#2B362F' : INK, p.front ? 19 : 22)
    const toe = p.tiptoe || (p.toe ? [f[0] + u[1] * 11, f[1] - u[0] * 11] : [f[0] + side, f[1] + 1])
    add(line([f[0] - (p.toe || p.tiptoe ? 0 : 3), f[1] + (p.toe ? 0 : 1)], toe), '#fff', 10)
    return { knee, u }
  }
  leg(p.front ? [141, 116] : hip, p.front ? [136, 196] : p.back || [foot[0] - (p.toe || p.tiptoe ? 3 : 7), foot[1]], true)
  const { knee, u: shin } = leg(hip, foot, false)

  // torso and head share one set of axes: `u` runs hip to head, `n` points to his front
  const s0 = p.front ? [150, 58] : sh, h0 = p.front ? [150, 114] : hip, u = unit(h0, s0), n = [-u[1], u[0]]
  const loc = (c, x, y) => [c[0] + n[0] * x + u[0] * y, c[1] + n[1] * x + u[1] * y]
  const head = loc(s0, p.up ? -2 : 0, 32)
  add(line(s0, mix(s0, head, 0.6)), SHADE, 12)
  add(p.front ? 'M132 62H168L160 112H140Z' : line(s0, h0), BLUE, p.front ? 20 : 30, p.front ? BLUE : 'none')

  const thigh = (k0, k1, off) => { const v = unit(hip, knee), q = (k) => { const m = mix(hip, knee, k); return [m[0] + v[1] * off, m[1] - v[0] * off] }; return line(q(k0), q(k1)) }
  const glow = {
    chest: () => line(loc(s0, 11, -6), loc(s0, 11, -20)), back: () => line(loc(s0, -11, -4), loc(s0, -10, -32)), abs: () => line(loc(s0, 11, -26), loc(s0, 11, -48)),
    quad: () => thigh(0.25, 0.8, 5), ham: () => thigh(0.25, 0.8, -5), glute: () => line(loc(h0, -7, -4), loc(h0, -7, 5)),
    calf: () => line(mix(knee, foot, 0.2), mix(knee, foot, 0.55)),
  }[p.hot]
  add(glow?.(), HOT, 11)

  fill(disc(head, 15), SKIN)
  const [from, to] = p.front ? [8, 172] : [28, 215]
  const hair = Array.from({ length: 13 }, (_, i) => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return loc(head, 17.5 * Math.cos(a), 17.5 * Math.sin(a)) })
  add(`${line(...hair, loc(head, p.front ? -9 : -6, p.front ? 4 : 0), loc(head, p.front ? 0 : -2, p.front ? 7 : 6), loc(head, 9, p.front ? 4 : 7))}Z`, INK, 2, INK)
  fill(disc(loc(head, p.front ? 5 : 8, 0), 1.9), INK)
  fill(p.front ? disc(loc(head, -5, 0), 1.9) : '', INK)

  // moving machine parts
  add(p.cable && !p.behind ? line(p.cable, hand) + (p.both ? line(mirror(p.cable), handB) : '') : '', INK, 2.5)
  add(p.arm ? line(p.arm, hand) : p.sled ? line(at(foot, -2.356, 26), at(foot, 0.785, 20)).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${n1(+x + 6)} ${n1(+y - 6)}`) : '', p.sled ? GEAR : '#7D9284', 8)
  const shinTop = [foot[0] - shin[0] * 9 + shin[1] * 12, foot[1] - shin[1] * 9 - shin[0] * 12]
  fill(p.pad ? disc(shinTop, 7) : '', GEAR)

  const hold = (w) => {
    if (p.w === 'db') {
      add(line([w[0] - 13, w[1]], [w[0] + 13, w[1]]), GEAR, 5)
      add(line([w[0] - 13, w[1] - 5], [w[0] - 13, w[1] + 5]) + line([w[0] + 13, w[1] - 5], [w[0] + 13, w[1] + 5]), GEAR, 9)
    } else if (p.w === 'dbv') {
      const a = p.ang ? Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) + Math.PI / 2 : Math.PI / 2, x = at(w, a, 13), y = at(w, a, -13)
      add(line(x, y), GEAR, 5); fill(disc(x, 7) + disc(y, 7), GEAR)
    } else if (p.w === 'plate') { add(disc(w, 17), '#0C1611', 3, GEAR); fill(disc(w, 5), '#DCE5CC')
    } else if (p.w === 'bar') add(line([w[0] - 15, w[1] + 5], [w[0] - 8, w[1]], [w[0] + 8, w[1]], [w[0] + 15, w[1] + 5]), GEAR, 7)
    else if (p.w === 'bag') { add(line([w[0], w[1] + 12], [w[0], w[1] + 30]), GEAR, 26); add(line([w[0] - 5, w[1] + 27], [w[0] + 5, w[1] + 27]), '#0C1611', 5) }
    else if (p.w === 'rope') add(line(w, [w[0], w[1] + 11]), '#fff', 6)
    else if (p.w === 'grip') add(line([w[0], w[1] - 7], [w[0], w[1] + 7]), GEAR, 7)
  }
  if (p.both) hold(handB)
  hold(hand)

  add(line(sh, elbow, hand), SKIN, 13)
  add(line(sh, mix(sh, elbow, 0.5)), '#7A8880', 17)
  add(p.hot === 'upper' ? line(mix(sh, elbow, 0.5), mix(sh, elbow, 0.88)) : p.hot === 'delt' ? line(mix(sh, elbow, 0.02), mix(sh, elbow, 0.24)) : '', HOT, p.hot === 'delt' ? 17 : 14)
  add(p.both && p.hot === 'delt' ? line(mix(shB, elbowB, 0.02), mix(shB, elbowB, 0.24)) : '', HOT, 17)
  fill(disc(hand, 6.5), SHADE)
  return out
}
