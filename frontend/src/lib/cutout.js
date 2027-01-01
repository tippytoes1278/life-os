// Jack's own pictures arrive on a plain background. This lifts him off it and trims the edges,
// so a picture stands in the same place as the built-in one. Worked out once per picture.
import { useEffect, useState } from 'react'

const done = new Map()

function cut(img) {
  const k = Math.min(1, 1300 / img.height), W = Math.round(img.width * k), H = Math.round(img.height * k)
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H)
  const d = g.getImageData(0, 0, W, H), px = d.data
  const bg = [0, 1, 2].map((i) => (px[i] + px[(W - 1) * 4 + i]) / 2) // the two top corners
  const far = (i) => Math.hypot(px[i] - bg[0], px[i + 1] - bg[1], px[i + 2] - bg[2])
  const seen = new Uint8Array(W * H), todo = []
  const push = (x, y) => { const p = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && !seen[p] && far(p * 4) < 46) { seen[p] = 1; todo.push(p) } }
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1) }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y) }
  while (todo.length) { const p = todo.pop(), x = p % W, y = (p / W) | 0; px[p * 4 + 3] = 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1) }
  // soften the rim, where the background still shows through
  for (let p = 0; p < W * H; p++) if (!seen[p] && far(p * 4) < 120 && (seen[p - 1] || seen[p + 1] || seen[p - W] || seen[p + W])) px[p * 4 + 3] = 70
  let l = W, r = 0, t = H, b = 0
  for (let p = 0; p < W * H; p++) if (!seen[p]) { const x = p % W, y = (p / W) | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y }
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
