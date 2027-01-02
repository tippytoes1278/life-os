// How big a difference has to be before it can be trusted. Plain sums, no AI: a change is "clear" when it is at least
// twice its own measuring error, "maybe" from half of that, and "small" below it, which means it may be no change at all.
const DAY = 864e5
const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY)
const round = (n, d = 1) => Number(n.toFixed(d))
const verdict = (diff, need) => (Math.abs(diff) >= need ? 'clear' : Math.abs(diff) >= need / 2 ? 'maybe' : 'small')

// Waist: people measuring themselves carefully are about 0.75 cm apart between tries (PMC4855335), so two readings need
// 2 cm between them. At home it can be worse. The other three are our own estimates.
const TAPE = { waist_cm: 2, arm_cm: 1, chest_cm: 3, thigh_cm: 2 }
const LIFT = 5 // per cent: how much one lift's best set moves from a good or bad day (our estimate)
const PROTEIN_DAY_MEALS = 3 // a day with fewer meals logged says nothing about protein

// His own day-to-day swing, from weigh-ins at most two days apart, so a real trend doesn't count as noise
function swing(points) {
  const steps = points.slice(1).map((p, i) => [gap(points[i].date, p.date), p.kg - points[i].kg]).filter(([d]) => d > 0 && d <= 2).map(([, kg]) => kg * kg)
  return steps.length < 5 ? 0.7 : Math.min(1.2, Math.max(0.3, Math.sqrt(steps.reduce((a, b) => a + b, 0) / steps.length / 2)))
}

// A steady line through many readings finds changes that two readings can't. `sd` is one reading's error.
function trend(points, sd, least) {
  if (points.length < least) return null
  const x = points.map((p) => gap(points[0].date, p.date)), y = points.map((p) => p.v), n = x.length
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n, sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0)
  if (x[n - 1] < 14) return null
  const slope = x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / sxx, need = (2 * sd) / Math.sqrt(sxx)
  return { perWeek: round(slope * 7, 2), need: round(need * 7, 2), verdict: verdict(slope, need), days: x[n - 1], readings: n }
}

const upTo = (points, date, days) => points.filter((p) => { const d = gap(p.date, date); return d >= 0 && d < days })

// One side of a comparison needs three mornings before a change can be called clear. Readings in one week that are more
// than 5% apart can't both be right, so nothing is compared with them.
const ENOUGH = 3, ODD = 0.05

// points: [{ date, kg }], oldest first. Each side is the average of the seven mornings up to that day.
function weight(points, date, before) {
  const sd = swing(points.filter((p) => gap(p.date, date) < 90)), week = (d) => upTo(points, d, 7)
  const mean = (l) => l.reduce((s, p) => s + p.kg, 0) / l.length, now = week(date), then = before ? week(before) : []
  // neighbouring mornings move together, so seven of them count for fewer
  const pace = trend(upTo(points, date, 28).map((p) => ({ date: p.date, v: p.kg })), sd * 1.3, 8)
  if (!now.length) return { now: null, readings: 0, pace }
  const out = { now: round(mean(now)), readings: now.length, swing: round(sd), pace }
  if (!then.length) return out
  const odd = (l) => { const kg = l.map((p) => p.kg); return Math.max(...kg) - Math.min(...kg) > mean(l) * ODD }
  if (odd(now) || odd(then)) return { ...out, odd: odd(now) ? 'now' : 'before' }
  const diff = mean(now) - mean(then), need = Math.max(0.3, 2 * sd * Math.sqrt(1.5 / now.length + 1.5 / then.length))
  const v = verdict(diff, need), few = Math.min(now.length, then.length) < ENOUGH
  return { ...out, before: round(mean(then)), diff: round(diff), need: round(need), few, verdict: few && v === 'clear' ? 'maybe' : v }
}

// checks: body_checks rows, oldest first. The check nearest each day, at most four days away.
function tape(checks, date, before) {
  const near = (k, d) => checks.filter((c) => c[k] && Math.abs(gap(c.check_date, d)) <= 4).sort((a, b) => Math.abs(gap(a.check_date, d)) - Math.abs(gap(b.check_date, d)))[0]
  const out = {}
  for (const [k, need] of Object.entries(TAPE)) {
    const now = near(k, date), then = before && near(k, before)
    if (!now) continue
    const line = trend(checks.filter((c) => c[k] && gap(c.check_date, date) >= -4 && gap(c.check_date, date) < 84).map((c) => ({ date: c.check_date, v: Number(c[k]) })), need / 2.8, 4)
    out[k] = { now: Number(now[k]), need, pace: line }
    if (then && then.check_date !== now.check_date) { const diff = round(now[k] - then[k]); Object.assign(out[k], { before: Number(then[k]), diff, verdict: verdict(diff, need) }) }
  }
  return out
}

const e1rm = (w, r) => w * (1 + Math.min(r, 20) / 30)

// sets: [{ date, name, kg, reps }]. Best set of each lift in the two weeks up to each day. Weeks that are lighter on purpose aren't judged.
function lifts(sets, date, before, ramp) {
  const best = (d) => { const m = {}; for (const s of upTo(sets, d, 14)) if (s.kg > 0 && s.reps > 0) m[s.name] = Math.max(m[s.name] || 0, e1rm(s.kg, s.reps)); return m }
  const now = best(date)
  if (!Object.keys(now).length) return { state: 'none' }
  if (ramp?.start && gap(ramp.start, date) >= 0 && gap(ramp.end, date) < 14) return { state: 'lighter' }
  const then = before ? best(before) : {}, shared = Object.keys(now).filter((k) => then[k])
  if (!shared.length) return { state: 'first' }
  const list = shared.map((name) => { const diff = round((now[name] / then[name] - 1) * 100); return { name, diff, verdict: verdict(diff, LIFT) } }).sort((a, b) => b.diff - a.diff)
  const diff = round(list.reduce((s, l) => s + l.diff, 0) / list.length), need = round(Math.max(2, LIFT / Math.sqrt(list.length)))
  return { state: 'judged', diff, need, verdict: verdict(diff, need), list }
}

// Scale and tape together say more than either one
function together(w, waist) {
  if (!w.verdict || !waist?.verdict) return w.verdict ? 'Without a waist measurement on both dates, muscle and fat can’t be told apart.' : null
  const up = (m) => (m.verdict === 'clear' ? Math.sign(m.diff) : 0), a = up(w), b = up(waist)
  if (!a && !b) return 'Neither the scale nor the waist has moved by more than its own error.'
  if (a > 0 && b > 0) return 'Weight and waist are both up, so part of the gain is fat.'
  if (a > 0) return b < 0 ? 'Weight is up and the waist is down: the best sign of muscle.' : 'Weight is up and the waist has not clearly moved: more likely muscle, food and water than fat.'
  if (a < 0) return b < 0 ? 'Weight and waist are both down, so fat is coming off.' : b > 0 ? 'Weight is down but the waist is up. Measure the waist again before reading anything into it.' : 'Weight is down and the waist has not clearly moved: it may be water, food or some muscle.'
  return b < 0 ? 'The waist is down at the same weight: a good sign.' : 'The waist is up at the same weight. Measure again next week before acting on it.'
}

// What was done between the two sets, or in the last four weeks
function habits(days, date, before) {
  const span = Math.max(7, Math.min(28, before ? gap(before, date) : 28)), list = Object.entries(days).filter(([d]) => { const g = gap(d, date); return g >= 0 && g < span }).map(([, d]) => d)
  const fed = list.filter((d) => d.meals >= PROTEIN_DAY_MEALS), nights = list.filter((d) => d.evening)
  return {
    days: span, liftsPerWeek: round((list.filter((d) => d.lift).length / span) * 7), foodDays: fed.length,
    protein: fed.length ? Math.round(fed.reduce((s, d) => s + d.protein, 0) / fed.length) : null,
    nights: nights.length, onTime: nights.filter((d) => d.onTime).length,
  }
}

module.exports = { gap, verdict, swing, trend, weight, tape, lifts, together, habits }
