// Draws Jack at any build and from any side, from one picture: bends a grid over it when he faces you, and wraps it
// round a rounded body while he turns. One hidden WebGL canvas does the work for every Jack on the screen.
// look = { sh, ch, la, ar, fo, wa, be, hi, th, ca, fa, ne: how much wider each part is; def, abs, soft, vein: skin; heat: { chest: 0 to 1, … } }
import { AR, CX, PAD, SPOT, bend, g, ss } from './shape'
import { POSES, bendOwn, toOwn, toStand } from './pose'
import { FS, VS, marks } from './shaders'
import { build } from './round'
import { bendSide, between, blend, edges } from './views'

const NX = 44, NY = 130, W0 = 477, H0 = 1300, WIDE = 1 + 2 * PAD
const BUILT_IN = ['/jack/body.webp', '/jack/back.webp', '/jack/headside.webp']
const SIZES = ['sh', 'ch', 'la', 'ar', 'fo', 'wa', 'be', 'hi', 'th', 'ca', 'fa', 'ne']
const ZERO = Object.fromEntries([...SIZES, 'def', 'abs', 'soft', 'vein'].map((k) => [k, 0]))
const NAMES = Object.keys(SPOT)

let cv, gl, prog, flat, body, pics, ok = false, started = null
const loc = {}, shapes = new Map(), views = new Map(), watching = new Set()
// bends: he can change shape. turns: there are pictures to turn him with.
// pose: how his own picture is built, null for the built-in one.
// own: it is their picture, so he stops at front, sides and back.
const info = { bends: false, turns: false, pose: null, own: false }
export const figure = () => info
// Where a spot set on the built-in picture sits on the one being shown
export const place = (at) => toOwn(info.pose, at)
export const onFigure = (fn) => { watching.add(fn); return () => watching.delete(fn) }
const tell = () => watching.forEach((fn) => fn())

const load = (src) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src })

// `own` is his cut-out picture, or null for the built-in man; `style` says how it was drawn,
// `sides` are the cut-outs { right, back, left } once there are all three
let wanted = null
export async function showPicture(own = null, style = null, sides = null) {
  const key = own && [style, own, sides && [sides.right, sides.back, sides.left]].join('|')
  if (started && wanted === key) return started
  wanted = key
  started = (async () => {
    const [front, back, head] = await Promise.all([load(own || BUILT_IN[0]), load(BUILT_IN[1]), load(BUILT_IN[2])])
    if (wanted !== key) return
    const round = own && sides ? await Promise.all([sides.right, sides.back, sides.left].map(load)).catch(() => null) : null
    if (wanted !== key) return
    pics = { front, back, head, round, own: !!own, pose: own ? POSES[style] || POSES.realistic : null }
    begin()
  })().catch(() => { started = null })
  return started
}

function begin() {
  ok = false; shapes.clear(); views.clear()
  const wide = pics.front.width / pics.front.height, near = wide > 0.26 && wide <= AR * 1.03 // standing straight, arms by his sides
  info.pose = pics.pose
  try { if (near) setup() } catch (e) { console.error('[jack]', e) }
  info.bends = ok; info.turns = ok && (!pics.own || !!pics.round); info.own = pics.own // his own picture needs its own side and back before it can turn
  tell()
}

const buf = (data, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b }
const compile = (type, src) => {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s))
  return s
}
// The picture at its true proportions. His own is set on the same middle line as the built-in one.
const still = (w, h, img, own) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), iw = own ? (img.width / img.height) * h : w; k.imageSmoothingQuality = 'high'; k.drawImage(img, own ? CX * w - iw / 2 : 0, 0, iw, h); return c }

function texture(unit, src) {
  const t = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  return t
}

function setup() {
  if (!cv) {
    cv = document.createElement('canvas')
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ok = false; prog = null })
    cv.addEventListener('webglcontextrestored', () => pics && begin()) // phones drop it in the background
  }
  gl = gl || cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl || gl.isContextLost()) return
  if (!prog) {
    prog = gl.createProgram()
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog)
    for (const n of ['def', 'abs_', 'soft', 'vein', 'hot', 'im', 'bl', 'mk', 'bk', 'hs', 'turn', 'solid', 'away']) loc[n] = gl.getUniformLocation(prog, n)
    for (const n of ['p', 'n', 't', 'e']) { loc[`a${n}`] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(loc[`a${n}`]) }
  }
  gl.useProgram(prog)
  const front = still(W0, H0, pics.front, pics.own)
  const tex = [['im', front], ['bl', still(40, 109, front)], ['mk', marks()], ['bk', pics.back], ['hs', pics.head]].map(([n, src], i) => { gl.uniform1i(loc[n], i); return texture(i, src) })
  pics.backTex = tex[3]
  // his own four pictures, each with its soft copy, in the order he turns
  pics.skin = pics.round && [pics.front, ...pics.round].map((img) => { const s = still(W0, H0, img, true); return [texture(0, s), texture(1, still(40, 109, s))] })
  if (pics.skin) use(0)

  const t = [], ix = []
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) t.push(i / NX, j / NY)
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b) }
  const n = t.length / 2, none = new Float32Array(n * 4), EL = gl.ELEMENT_ARRAY_BUFFER
  flat = { p: gl.createBuffer(), n: buf(new Float32Array(Array.from({ length: n }, (_, i) => [...toStand(pics.pose, t[i * 2], t[i * 2 + 1]), 0]).flat())), t: buf(new Float32Array(t)), e: [ // n: the same spot on the built-in picture
    buf(none), buf(none.map((_, i) => (i % 4 ? 0 : 1)))], ix: buf(new Uint16Array(ix), EL), count: ix.length }
  const B = build(front)
  body = { size: B.n, src: B.src, p: gl.createBuffer(), n: buf(new Float32Array(B.nn)), t: buf(new Float32Array(B.t)), e: [buf(new Float32Array(B.e))], ix: buf(new Uint16Array(B.ix), EL), count: B.ix.length }
  ok = true
}

function use(k) {
  pics.skin[k].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) })
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, k === 2 ? pics.skin[2][0] : pics.backTex)
}

// Where every point goes for this build. The last few are kept, so turning him doesn't work them out again.
function shapeOf(p, solid, way = 0) {
  const key = (solid ? 's' : 'f') + way + SIZES.map((k) => p[k].toFixed(4)).join()
  let a = shapes.get(key)
  if (a) return a
  if (solid) {
    const s = body.src; a = new Float32Array(body.size * 3)
    let v0 = -1, c0 = -1, fx = 1
    for (let i = 0; i < body.size; i++) {
      const o = i * 7, u = s[o], v = s[o + 1], z0 = s[o + 2], c = s[o + 3], w = s[o + 4], zc = s[o + 5], front = s[o + 6]
      if (v !== v0 || c !== c0) { v0 = v; c0 = c; fx = (bend(c + w, v, p)[0] - bend(c - w, v, p)[0]) / (2 * w) }
      const q = bend(u, v, p)
      let z = (z0 - zc) * fx
      if (front && Math.abs(c - CX) < 0.05 && v > 0.3) z *= 1 + 0.9 * p.be * g(v, 0.435, 0.045)
      a[i * 3] = q[0]; a[i * 3 + 1] = q[1]; a[i * 3 + 2] = z + zc
    }
  } else {
    a = new Float32Array((NX + 1) * (NY + 1) * 3)
    let n = 0
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = way ? bendSide(pics.pose, i / NX, j / NY, p, way) : bendOwn(pics.pose, i / NX, j / NY, p); a[n] = q[0]; a[n + 1] = q[1]; n += 3 }
  }
  if (shapes.size > 7) shapes.delete(shapes.keys().next().value)
  shapes.set(key, a)
  return a
}

// Paints Jack into canvas `out`, `h` pixels tall. The canvas is wider than he is, by PAD on both sides.
export function draw(out, look, h, turn = 0) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), H = Math.round(h * dpr), W = Math.round(H * AR * WIDE)
  if (!(h > 0) || !pics) return
  if (out.width !== W || out.height !== H) { out.width = W; out.height = H }
  const c = out.getContext('2d')
  c.clearRect(0, 0, W, H)
  if (!ok) { // no WebGL, or a picture that stands differently: just the picture
    const k = Math.min(W / WIDE / pics.front.width, H / pics.front.height), w = pics.front.width * k, t = pics.front.height * k
    c.drawImage(pics.front, (W - w) / 2, H - t, w, t); return
  }
  const p = { ...ZERO, ...look }
  if (!info.turns) turn = 0
  if (!pics.skin) { paint(p, W, H, turn); if (Math.cos(turn) < 0 && Math.abs(Math.sin(turn)) <= 0.03) flip(c, W); c.drawImage(cv, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); return }
  const { a, b, t } = between(turn)
  if (!t) { const V = view(p, W, H, a); c.drawImage(V.canvas, 0, 0) } else blend(c, W, H, view(p, W, H, a), view(p, W, H, b), t)
}
const flip = (c, W) => { c.translate(W, 0); c.scale(-1, 1) }

// One of his own four pictures at this build, kept while he turns
function view(p, W, H, k) {
  const key = `${k}|${W}|${JSON.stringify(p)}`
  let v = views.get(key)
  if (v) { views.delete(key); views.set(key, v); return v }
  v = views.size > 11 ? views.values().next().value : { canvas: document.createElement('canvas') }
  if (views.size > 11) views.delete(views.keys().next().value)
  v.canvas.width = W; v.canvas.height = H
  paint(p, W, H, 0, k); v.canvas.getContext('2d').drawImage(cv, 0, 0); v.edges = edges(v.canvas)
  views.set(key, v)
  return v
}

// Draws him on the hidden canvas. `side`: 0 front, 1 right, 2 back, 3 left, for his own pictures.
function paint(p, W, H, turn, side = 0) {
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
  if (pics.skin) use(side)
  const s = Math.sin(turn), isBack = side === 2 || Math.cos(turn) < 0, way = side === 1 ? 1 : side === 3 ? -1 : 0
  const solid = Math.abs(s) > 0.03, G = solid ? body : flat // face on or from behind he is simply the picture
  gl.viewport(0, 0, W, H)
  const point = (b, at, size) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0) }
  gl.bindBuffer(gl.ARRAY_BUFFER, G.p); gl.bufferData(gl.ARRAY_BUFFER, shapeOf(p, solid, way), gl.DYNAMIC_DRAW)
  point(G.p, loc.ap, 3); point(G.n, loc.an, 3); point(G.t, loc.at, 2); point(G.e[!solid && isBack ? 1 : 0], loc.ae, 4)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ix)
  for (const [k, v] of [['def', p.def], ['abs_', way ? 0 : p.abs], ['soft', way ? 0 : p.soft], ['vein', way ? 0 : p.vein], ['turn', turn], ['solid', solid ? 1 : 0], ['away', ss(0.03, 0.4, Math.abs(s))]]) gl.uniform1f(loc[k], v)
  // from the side the near arm and leg are in the middle, and the chest, back and belly can't be seen head on
  gl.uniform3fv(loc.hot, NAMES.flatMap((k) => SPOT[k].flatMap(([x, y]) => [way ? CX : x, y, way && ['chest', 'back', 'abs'].includes(k) ? 0 : (p.heat?.[k] || 0) * (way ? 0.6 : 1)])))
  gl[solid ? 'enable' : 'disable'](gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES, G.count, gl.UNSIGNED_SHORT, 0)
}

// Just his edge, for "where you started"
export function outline(out, look, h, color, turn = 0) {
  draw(out, look, h, turn)
  if (!pics || !out.width) return
  const c = out.getContext('2d'), W = out.width, H = out.height, r = 1.4 * Math.min(2, window.devicePixelRatio || 1)
  const t = document.createElement('canvas'); t.width = W; t.height = H
  const k = t.getContext('2d')
  c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 12; i++) k.drawImage(out, Math.cos((i * Math.PI) / 6) * r, Math.sin((i * Math.PI) / 6) * r)
  k.globalCompositeOperation = 'destination-out'; k.drawImage(out, 0, 0)
  c.clearRect(0, 0, W, H); c.drawImage(t, 0, 0)
}
