// Jack's own pictures arrive on a plain background. This lifts him off it and trims the edges,
// so a picture stands in the same place as the built-in one. Worked out once per picture.
import { useEffect, useState } from 'react'

const done = new Map()

// How much of a colour is pure green, 0 to 1. Skin, hair and grey shorts are all near 0.
const greenness = (r, g, b) => (g > 0 ? Math.max(0, (g - Math.max(r, b)) / g) * Math.min(1, g / 40) : 0)
const green = (bg) => greenness(...bg) > 0.25

// Joined-up areas of a mask that are smaller than `least` points are switched off
function dropSpecks(mask, W, least) {
  const seen = new Uint8Array(mask.length)
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue
    const area = [s]; seen[s] = 1
    for (let n = 0; n < area.length; n++) for (const q of [area[n] - 1, area[n] + 1, area[n] - W, area[n] + W]) if (mask[q] && !seen[q]) { seen[q] = 1; area.push(q) }
    if (area.length < least) for (const q of area) mask[q] = 0
  }
}

// Green screen: takes out green wherever it is, so also between an arm and the body and in shadows on the floor.
// Edges fade within 4 points of real background, so a green tint on grey shorts leaves no holes, and the tint comes off.
function keyGreen(px, bg, W) {
  const n = px.length / 4, full = greenness(...bg), lo = full * 0.22, hi = full * 0.7
  const g = new Float32Array(n), back = new Uint8Array(n), body = new Uint8Array(n)
  for (let p = 0; p < n; p++) { g[p] = greenness(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]); back[p] = g[p] > hi ? 1 : 0 }
  dropSpecks(back, W, n / 8000)
  let near = back
  for (let step = 0; step < 4; step++) { const wider = near.slice(); for (let p = 0; p < n; p++) if (near[p]) { wider[p - 1] = wider[p + 1] = wider[p - W] = wider[p + W] = 1 } near = wider }
  for (let p = 0; p < n; p++) body[p] = !near[p] || g[p] < (lo + hi) / 2 ? 1 : 0
  dropSpecks(body, W, n / 100) // scraps of shadow on the floor
  for (let p = 0, i = 0; p < n; p++, i += 4) {
    px[i + 1] = Math.min(px[i + 1], Math.max(px[i], px[i + 2]))
    const touches = body[p] || body[p - 1] || body[p + 1] || body[p - W] || body[p + W]
    if (near[p]) px[i + 3] = touches ? Math.round(255 * (1 - Math.min(1, Math.max(0, (g[p] - lo) / (hi - lo))))) : 0
  }
  return body.map((v) => 1 - v)
}

// Any other plain background: removed from the edges of the picture inwards
function flood(px, W, H, far) {
  const seen = new Uint8Array(W * H), todo = []
  const push = (x, y) => { const p = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && !seen[p] && far(p * 4) < 46) { seen[p] = 1; todo.push(p) } }
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1) }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y) }
  while (todo.length) { const p = todo.pop(), x = p % W, y = (p / W) | 0; px[p * 4 + 3] = 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1) }
  // soften the rim, where the background still shows through
  for (let p = 0; p < W * H; p++) if (!seen[p] && far(p * 4) < 120 && (seen[p - 1] || seen[p + 1] || seen[p - W] || seen[p + W])) px[p * 4 + 3] = 70
  return seen
}

function cut(img) {
  const k = Math.min(1, 1300 / img.height), W = Math.round(img.width * k), H = Math.round(img.height * k)
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H)
  const d = g.getImageData(0, 0, W, H), px = d.data
  const bg = [0, 1, 2].map((i) => (px[i] + px[(W - 1) * 4 + i]) / 2) // the two top corners
  const far = (i) => Math.hypot(px[i] - bg[0], px[i + 1] - bg[1], px[i + 2] - bg[2])
  const gone = green(bg) ? keyGreen(px, bg, W) : flood(px, W, H, far)
  let l = W, r = 0, t = H, b = 0
  for (let p = 0; p < W * H; p++) if (!gone[p]) { const x = p % W, y = (p / W) | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y }
  if (r - l < W * 0.1 || b - t < H * 0.3) return null // nothing sensible left
  g.putImageData(d, 0, 0)
  const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1
  o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height)
  return o.toDataURL('image/webp', 0.9)
}

const load = (url) => new Promise((ok) => {
  const img = new Image(); img.crossOrigin = 'anonymous'
  img.onload = () => { try { ok(cut(img)) } catch { ok(null) } }
  img.onerror = () => ok(null); img.src = url
})

// The cut-out picture, or null while it is being made or if it can't be
export function useCutout(url) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let on = true; setSrc(null)
    if (url) { if (!done.has(url)) done.set(url, load(url)); done.get(url).then((s) => on && setSrc(s)) }
    return () => { on = false }
  }, [url])
  return src
}
