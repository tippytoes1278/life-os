// Foods, amounts and search: plain functions, no React. A food is
// { id, kind, name, brand, unit, size, m, kcal, p, c, f, parts, more, pop }: numbers are for one serving (`unit`),
// `size` is that serving in g or ml (`m`), null when its weight isn't known. kind: own, mine, basic, dish, label, indb, scan.
export const r1 = (n) => Math.round(n * 10) / 10
const num = (v) => Number(v) || 0

const PART = { atta: 'wheat flour', maida: 'white flour', suji: 'semolina', gobi: 'cauliflower', palak: 'spinach', anar: 'pomegranate', bhindi: 'okra', baingan: 'aubergine', lauki: 'bottle gourd', karela: 'bitter gourd', sarson: 'mustard greens', milk: 'toned milk', whole_milk: 'full cream milk', soya: 'dry soya chunks', goat: 'mutton', chicken: 'chicken thigh', chicken_cooked: 'cooked chicken', dark_choc: 'dark chocolate', makki: 'maize flour', pasta: 'dry pasta or noodles', puri_shell: 'fried shells', bun: 'bun or pav', puffed_rice: 'puffed rice' }
const RAW = new Set(['rice', 'rajma', 'masoor', 'moong', 'urad', 'toor', 'chana'])
const partName = (k) => `${PART[k] || k.replace(/_/g, ' ')}${RAW.has(k) ? ' (uncooked)' : ''}`

// '1 glass, 250 ml' -> 250 ml. Only a weight at the very end is the whole serving's.
function weighed(unit) {
  const m = unit.match(/(\d+(?:\.\d+)?)\s*(g|ml)(?: cooked|, shelled)?$/)
  return m ? { size: Number(m[1]), m: m[2] } : { size: null, m: 'g' }
}

export const fromBasics = (rows) => rows.map(([name, unit, kcal, p, c, f, src], i) => ({ id: `i${i}`, kind: src === 'b' ? 'basic' : 'indb', name, unit, ...weighed(unit), kcal, p, c, f }))

export const fromRecipes = ({ ingredients, recipes }) => recipes.map(([name, unit, more, parts], i) => {
  const sum = (n) => Object.entries(parts).reduce((s, [k, g]) => s + (ingredients[k][n] * g) / 100, 0)
  return { id: `r${i}`, kind: 'dish', name, unit, more, ...weighed(unit), kcal: sum(0), p: sum(1), c: sum(2), f: sum(3), parts: Object.entries(parts).map(([k, g]) => [partName(k), g]) }
})

export const fromLabels = ({ rows }) => rows.map(([name, brand, size, ml, kcal, p, c, f, pop], i) => {
  const x = size / 100, m = ml ? 'ml' : 'g'
  return { id: `b${i}`, kind: 'label', name, brand, unit: `${size} ${m}`, size, m, kcal: kcal * x, p: p * x, c: c * x, f: f * x, pop }
})

export const fromOwn = (rows) => rows.map((r) => ({ id: `o${r.id}`, kind: 'own', name: r.name, unit: r.size ? `${Number(r.size)} ${r.measure}` : '1 portion', size: Number(r.size) || null, m: r.measure, kcal: r.calories == null ? null : Number(r.calories), p: num(r.protein_g), c: num(r.carbs_g), f: num(r.fat_g) }))

export function fromMeals(meals) {
  const seen = new Set()
  return meals.filter((m) => m.meal_name && !seen.has(m.meal_name) && seen.add(m.meal_name))
    .map((m, i) => ({ id: `m${i}`, kind: 'mine', name: m.meal_name, unit: 'as you had it', size: null, m: 'g', kcal: m.calories == null ? null : Number(m.calories), p: num(m.protein_g), c: num(m.carbs_g), f: num(m.fat_g) }))
}

// ---- search ----
const SYN = { roti: 'chapati', chapati: 'roti', chawal: 'rice', dahi: 'curd', anda: 'egg', chole: 'chickpea', chana: 'chickpea', bhurji: 'scrambled', doodh: 'milk', aloo: 'potato', yogurt: 'curd', yoghurt: 'yogurt', choco: 'chocolate', veg: 'vegetable', pav: 'pao', paratha: 'parantha', laddu: 'ladoo', chilla: 'cheela', biriyani: 'biryani', briyani: 'biryani' }
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '')
const words = (s) => plain(s).replace(/\b\d+(\.\d+)?\s?(g|gm|gms|kg|ml|l|pc|pcs)\b/g, ' ').match(/[a-z]+|\d+/g) || [] // pack sizes say nothing
const WEIGHT = { own: 5, mine: 3, basic: 5, dish: 3.5, label: 1, indb: 0, scan: 0 }

export function makeIndex(foods) {
  return foods.map((food) => {
    const name = words(food.name), brand = words(food.brand || '')
    const head = words(food.name.split(/[,(]/)[0]) // 'Rice' in 'Rice, white, cooked'
    return { food, name, head: head.length ? head : name, brand, all: [...brand, ...name, ...words(food.more || '')] }
  })
}

const starts = (list, w) => list.some((x) => x.startsWith(w))
// 'yogabar' finds 'Yoga Bar': words run together, the last one may be cut short
function joined(list, w) {
  if (w.length < 5) return false
  return list.some((_, i) => {
    let s = list[i], n = i + 1
    while (n < list.length && s.length < w.length && w.startsWith(s)) s += list[n++]
    return n > i + 1 && s.startsWith(w) && w.length - (s.length - list[n - 1].length) >= Math.min(3, list[n - 1].length)
  })
}
const has = (row, w) => starts(row.all, w) || joined(row.all, w) || (w.length > 3 && w.endsWith('s') && starts(row.all, w.slice(0, -1)))

// Words that are foods in themselves: 'milk' asks for milk, not for a brand called Milky
const foodWords = new WeakMap()
function generic(index) {
  if (!foodWords.has(index)) foodWords.set(index, new Set(index.filter((r) => r.food.kind !== 'label' && r.food.kind !== 'mine').flatMap((r) => [...r.name, ...words(r.food.more || '')])))
  return foodWords.get(index)
}

function rank(index, q) {
  const common = generic(index)
  const out = []
  for (const row of index) {
    const hit = (w, i) => has(row, w) || (SYN[w] && has(row, SYN[w]))
      || (i > 0 && starts(row.all, q[i - 1] + w)) || (i < q.length - 1 && starts(row.all, w + q[i + 1])) // 'yoga bar' finds 'Yogabar'
    if (!q.every(hit)) continue
    const fits = (n, w) => (n === w || n === `${w}s` || `${n}s` === w ? 1 : n.startsWith(w) ? 0.6 : 0)
    const covered = row.head.reduce((s, n) => s + Math.max(...q.map((w) => Math.max(fits(n, w), SYN[w] ? fits(n, SYN[w]) : 0))), 0) / row.head.length
    const branded = row.brand.length && q.some((w, i) => (row.brand.includes(w) && !common.has(w)) || row.brand.includes(w + (q[i + 1] || ' ')))
    const first = row.head[0]?.startsWith(q[0]) ? 1 : 0
    out.push([covered * 8 + WEIGHT[row.food.kind] + (branded ? 9 : row.food.kind === 'label' ? 0 : 5) + first + Math.min(2, Math.log10(1 + (row.food.pop || 0))), row.food])
  }
  return out.sort((a, b) => b[0] - a[0]).map((x) => x[1])
}

function near(a, b, max) { // letters to change to get from a to b, if at most max
  if (Math.abs(a.length - b.length) > max) return max + 1
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

// { list, close }: close is true when these are near misses (a spelling fixed or a word dropped), not exact finds
export function searchFoods(index, text, max = 30) {
  const q = words(text).filter((w, i, all) => !(/^\d+$/.test(w) && (i === 0 || all.length === 1)) && w !== 'x' && w !== 'with' && w !== 'and') // '2 roti' -> 'roti'
  if (!q.length || q.join('').length < 2) return { list: [], close: false }
  const exact = rank(index, q)
  if (exact.length) return { list: exact.slice(0, max), close: false }
  const count = new Map()
  for (const row of index) for (const w of row.all) count.set(w, (count.get(w) || 0) + 1)
  const fixed = q.map((w) => {
    if (w.length < 4 || index.some((row) => has(row, w))) return w
    let best = null
    for (const [v, n] of count) { if (v[0] !== w[0]) continue; const max = w.length > 7 ? 2 : 1, d = near(w, v, max); if (d <= max && (!best || d < best[1] || (d === best[1] && n > best[2]))) best = [v, d, n] }
    return best ? best[0] : w
  })
  const known = fixed.filter((w) => index.some((row) => has(row, w)))
  let list = known.length ? rank(index, known) : []
  for (let i = known.length - 1; !list.length && known.length > 1 && i >= 0; i--) list = rank(index, known.filter((_, j) => j !== i))
  return { list: list.slice(0, max), close: true }
}

// ---- a meal made of foods ----
// by 'm' counts grams or ml, by 'serving' counts servings
export const addItem = (food) => { const label = food.kind === 'label' && food.size; return { ...food, by: label ? 'm' : 'serving', amount: String(label || food.have || 1) } }
export const times = (it) => (it.by === 'm' ? num(it.amount) / (it.size || 1) : num(it.amount))
export const macros = (it) => { const x = times(it); return { kcal: it.kcal == null ? null : it.kcal * x, p: it.p * x, c: it.c * x, f: it.f * x } }
export function total(items) {
  const all = items.map(macros), sum = (k) => all.reduce((s, m) => s + (m[k] || 0), 0)
  return { kcal: all.every((m) => m.kcal == null) ? null : sum('kcal'), p: sum('p'), c: sum('c'), f: sum('f') }
}
export const switchBy = (it, by) => (by === it.by ? it : { ...it, by, amount: String(r1(by === 'm' ? num(it.amount) * it.size : num(it.amount) / it.size) || '') })
export const step = (it, dir) => { const s = it.by === 'm' ? (num(it.amount) < 20 || (num(it.amount) === 20 && dir < 0) ? 5 : 10) : 0.5; return { ...it, amount: String(Math.max(s, r1(num(it.amount) + dir * s))) } }

const amountText = (it) => (it.by === 'm' ? `${num(it.amount)} ${it.m}` : num(it.amount) === 1 ? it.unit : `${num(it.amount)} × ${it.unit}`)
const fullName = (f) => (f.brand && !words(f.name).join('').includes(words(f.brand).join('')) ? `${f.brand} ${f.name}` : f.name)
export const itemName = (it) => (it.kind === 'mine' && num(it.amount) === 1 ? it.name : `${fullName(it)} (${it.kind === 'mine' ? `${num(it.amount)}×` : amountText(it)})`)
export const mealName = (items) => items.map(itemName).join(' + ')
