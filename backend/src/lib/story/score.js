// Turns raw logs into daily process points for the avatar's three tracks.
// Points reward process (what you did), never outcomes you can't control.
const { supabase } = require('../supabase')
const { istDateStr } = require('../time')
const { getPlan } = require('../plan')

const SHUTDOWN = '21:45' // IST phone cut-off
const istTime  = (iso) => new Date(new Date(iso).getTime() + 5.5 * 3600e3).toISOString().slice(11, 16)
const istDay   = (iso) => istDateStr(new Date(iso))

// area: which of the three steps in this person's own third area are done. null for the owner's business track, which
// counts priorities, wins and the day's rating instead.
// Each track: 0–3 points per day
// proteinPoint: grams that earn the food point, from the personal plan. Without one, three logged meals earn it.
function scoreDay({ checkins = [], workouts = [], meals = [], area = null, proteinPoint }) {
  const morning = checkins.find((c) => c.log_type === 'morning')
  const evening = checkins.find((c) => c.log_type === 'evening')
  const protein = meals.reduce((s, m) => s + Number(m.protein_g || 0), 0)
  const trained = workouts.some((w) => w.type !== 'Rest')
  const calories = meals.reduce((s, m) => s + Number(m.calories || 0), 0)
  // what the day counts as, when there is more than one: HIIT, then weights, then cardio
  const rank = (w) => (w.notes === 'HIIT' ? 0 : w.type === 'Cardio' ? 2 : 1)
  const session = workouts.filter((w) => w.type !== 'Rest').sort((a, b) => rank(a) - rank(b))[0]

  const gym = (trained ? 2 : 0) + ((proteinPoint && protein >= proteinPoint) || meals.length >= 3 ? 1 : 0)
  const lifestyle = (morning ? 1 : 0) + (evening ? 1 : 0) + (evening && istTime(evening.logged_at) <= SHUTDOWN ? 1 : 0)
  const business = area ? area.length : (morning?.todos?.length ? 1 : 0) + (evening?.wins?.length ? 1 : 0) + ((evening?.day_rating || 0) >= 7 ? 1 : 0)
  return {
    gym, business, lifestyle, area,
    trained, protein: Math.round(protein), meals: meals.length, calories: Math.round(calories),
    session: session ? (session.notes || session.type) : null,
    weight: Number(morning?.weight_kg || checkins.find((c) => c.log_type === 'weight')?.weight_kg) || null,
    morning: !!morning, evening: !!evening,
    shutdownOnTime: !!evening && istTime(evening.logged_at) <= SHUTDOWN,
    evening_at: evening ? istTime(evening.logged_at) : null,
    priorities: morning?.todos || [], wins: evening?.wins || [],
    energy: morning?.energy ?? null, mood: morning?.mood ?? null, day_rating: evening?.day_rating ?? null,
  }
}

// Load everything since `since` (ISO) and bucket it by IST day
async function loadDays(since) {
  const plan = await getPlan(), { proteinPoint } = plan
  const [c, f, d, a] = await Promise.all([
    supabase.from('checkins').select('log_type,logged_at,todos,wins,day_rating,energy,mood,weight_kg').gte('logged_at', since),
    supabase.from('fitness_logs').select('type,notes,logged_at').gte('logged_at', since),
    supabase.from('diet_logs').select('protein_g,calories,logged_at').gte('logged_at', since),
    plan.area ? supabase.from('area_logs').select('day,done').gte('day', istDay(since)) : { data: [] },
  ])
  const err = c.error || f.error || d.error || a.error
  if (err) throw new Error(err.message)
  const days = {}
  const put = (key, rows) => rows.forEach((r) => {
    const day = istDay(r.logged_at)
    ;(days[day] ||= { checkins: [], workouts: [], meals: [], area: plan.area ? [] : null, proteinPoint })[key].push(r)
  })
  put('checkins', c.data); put('workouts', f.data); put('meals', d.data)
  a.data.filter((r) => r.done.length).forEach((r) => { (days[r.day] ||= { checkins: [], workouts: [], meals: [], proteinPoint }).area = r.done })
  return days
}

const LEVEL_XP = (lvl) => 30 * lvl * lvl // XP needed to reach the next level grows gently

function levelFrom(xp) {
  let lvl = 1
  while (xp >= LEVEL_XP(lvl)) lvl++
  const floor = lvl === 1 ? 0 : LEVEL_XP(lvl - 1)
  return { level: lvl, xp, progress: Math.round(((xp - floor) / (LEVEL_XP(lvl) - floor)) * 100) }
}

// Level = all-time points (only goes up). Form = last 14 days, recent days weigh more (goes up and down).
async function avatarState() {
  const days = await loadDays('2026-01-01T00:00:00Z')
  const today = istDateStr()
  const tracks = ['gym', 'business', 'lifestyle']
  const totals = { gym: 0, business: 0, lifestyle: 0 }
  Object.values(days).forEach((d) => { const s = scoreDay(d); tracks.forEach((t) => (totals[t] += s[t])) })

  const form = {}
  tracks.forEach((t) => {
    let num = 0, den = 0
    for (let i = 1; i <= 14; i++) {
      const day = istDateStr(new Date(Date.now() - i * 864e5))
      const w = 15 - i
      num += (days[day] ? scoreDay(days[day])[t] : 0) * w
      den += 3 * w
    }
    form[t] = Math.round((num / den) * 100)
  })

  const lastActive = Object.keys(days).sort().pop() || null
  const gapDays = lastActive ? Math.round((new Date(today) - new Date(lastActive)) / 864e5) : null
  const result = {}
  tracks.forEach((t) => (result[t] = { ...levelFrom(totals[t] * 10), form: form[t] }))
  return { tracks: result, lastActive, gapDays, today: days[today] ? scoreDay(days[today]) : scoreDay({}) }
}

module.exports = { scoreDay, loadDays, avatarState, SHUTDOWN }
