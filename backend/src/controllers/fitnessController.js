const { supabase } = require('../lib/supabase')
const { getSchedule } = require('../lib/rotation')

// GET /api/fitness?limit=60, newest first
async function list(req, res) {
  const limit = Math.min(Number(req.query.limit) || 1000, 1000)
  const { data, error } = await supabase
    .from('fitness_logs')
    .select('*, workout_exercises(*)')
    .order('logged_at', { ascending: false })
    .limit(limit)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function create(req, res) {
  const { type, duration, weight, notes, exercises = [] } = req.body
  if (!type) return res.status(400).json({ error: 'type is required' })

  const { data, error } = await supabase
    .from('fitness_logs')
    .insert({ type, duration_minutes: duration ?? null, body_weight_kg: weight ?? null, notes: notes ?? null })
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })

  if (exercises.length) {
    const rows = exercises.map((ex, i) => ({
      fitness_log_id: data.id,
      name:           ex.name,
      sets:           ex.sets      ?? null,
      reps:           ex.reps      ?? null,
      weight_kg:      ex.weight_kg ?? null,
      order_index:    i,
    }))
    const { error: exError } = await supabase.from('workout_exercises').insert(rows)
    if (exError) return res.status(500).json({ error: exError.message })
  }

  res.status(201).json(data)
}

// { [fitness_log_id]: { date, sets: [{weight_kg, reps}] } }
function groupBySession(rows) {
  const map = {}
  for (const row of (rows || [])) {
    if (!map[row.fitness_log_id]) map[row.fitness_log_id] = { date: row.created_at, sets: [] }
    map[row.fitness_log_id].sets.push({ weight_kg: row.weight_kg, reps: row.reps })
  }
  return map
}

// [{date, best_weight, best_reps}] last 5 desc
function toSessionSummaries(sessionMap) {
  return Object.values(sessionMap)
    .map((s) => {
      const best = s.sets.reduce(
        (b, cur) => (Number(cur.weight_kg) || 0) > (Number(b.weight_kg) || 0) ? cur : b,
        s.sets[0] || {}
      )
      return { date: s.date, best_weight: Number(best.weight_kg) || null, best_reps: Number(best.reps) || null }
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
}

// Compute all-time PBs from raw rows
// pbWeight = heaviest set ever  |  pbReps = most reps ever
function computePBs(rows) {
  let pbWeight = null
  let pbReps   = null
  for (const row of (rows || [])) {
    const w = Number(row.weight_kg) || 0
    const r = Number(row.reps)      || 0
    if (w > 0 && (!pbWeight || w > Number(pbWeight.weight_kg))) {
      pbWeight = { weight_kg: w, reps: r || null, date: row.created_at }
    }
    if (r > 0 && (!pbReps || r > Number(pbReps.reps))) {
      pbReps = { reps: r, weight_kg: w || null, date: row.created_at }
    }
  }
  return { pbWeight, pbReps }
}

// GET /api/fitness/history — { exerciseName: { sessions, pbWeight, pbReps } }
async function allHistory(req, res) {
  const { data, error } = await supabase
    .from('workout_sets')
    .select('exercise_name, weight_kg, reps, created_at, fitness_log_id, kind')
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) return res.status(500).json({ error: error.message })

  const byExercise = {}
  // Drop sets are extra volume, not a measure of strength: they never count for bests or history
  for (const row of (data || []).filter((r) => r.kind !== 'drop')) {
    if (!byExercise[row.exercise_name]) byExercise[row.exercise_name] = { sessionMap: {}, rows: [] }
    const e = byExercise[row.exercise_name]
    e.rows.push(row)
    if (!e.sessionMap[row.fitness_log_id])
      e.sessionMap[row.fitness_log_id] = { date: row.created_at, sets: [] }
    e.sessionMap[row.fitness_log_id].sets.push({ weight_kg: row.weight_kg, reps: row.reps })
  }

  const result = {}
  for (const [name, { sessionMap, rows }] of Object.entries(byExercise)) {
    const { pbWeight, pbReps } = computePBs(rows)
    result[name] = { sessions: toSessionSummaries(sessionMap), pbWeight, pbReps }
  }
  res.json(result)
}

// GET /api/fitness/history/:exerciseName — { sessions, pbWeight, pbReps, lastSession }
async function exerciseHistory(req, res) {
  const name = decodeURIComponent(req.params.exerciseName)
  const { data, error } = await supabase
    .from('workout_sets')
    .select('exercise_name, set_number, weight_kg, reps, created_at, fitness_log_id, kind')
    .eq('exercise_name', name)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) return res.status(500).json({ error: error.message })

  const rows = (data || []).filter((r) => r.kind !== 'drop')
  const { pbWeight, pbReps } = computePBs(rows)
  const sessions = toSessionSummaries(groupBySession(rows))

  // Build lastSession: { setNumber: { weight_kg, reps } } from most recent log
  let lastSession = null
  if (rows.length) {
    const latestId = rows[0].fitness_log_id
    lastSession = {}
    for (const row of rows) {
      if (row.fitness_log_id !== latestId) break
      if (row.set_number != null)
        lastSession[row.set_number] = { weight_kg: row.weight_kg, reps: row.reps }
    }
  }

  res.json({ sessions, pbWeight, pbReps, lastSession })
}

const pick = (row, keys) => Object.fromEntries(keys.map((k) => [k, row[k] ?? null]))
const LOG_KEYS = ['type', 'duration_minutes', 'body_weight_kg', 'notes']
const EXERCISE_KEYS = ['name', 'sets', 'reps', 'weight_kg', 'order_index', 'superset_group', 'feel']
const SET_KEYS = ['exercise_name', 'set_number', 'weight_kg', 'reps', 'superset_group', 'drop_index']

// POST /api/fitness/workout: one finished session with its exercises and sets. All of it saves, or none of it.
async function saveWorkout(req, res) {
  const { log, exercises = [], sets = [] } = req.body || {}
  if (!log?.type) return res.status(400).json({ error: 'type is required' })
  const { data, error } = await supabase.from('fitness_logs').insert(pick(log, LOG_KEYS)).select().single()
  if (error) return res.status(500).json({ error: error.message })

  const link = { fitness_log_id: data.id }
  const steps = [
    ['workout_exercises', exercises.map((e) => ({ ...pick(e, EXERCISE_KEYS), ...link }))],
    ['workout_sets', sets.map((s) => ({ ...pick(s, SET_KEYS), kind: s.kind === 'drop' ? 'drop' : 'main', ...link }))],
  ]
  for (const [table, rows] of steps) {
    if (!rows.length) continue
    const { error: err } = await supabase.from(table).insert(rows)
    if (err) {
      await supabase.from('fitness_logs').delete().eq('id', data.id)
      return res.status(500).json({ error: err.message })
    }
  }
  res.status(201).json(data)
}

// GET /api/fitness/sets: recent sets, newest first, to show "last time" in a session
async function recentSets(req, res) {
  const { data, error } = await supabase
    .from('workout_sets')
    .select('exercise_name, set_number, weight_kg, reps, created_at, kind')
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function remove(req, res) {
  const { error } = await supabase.from('fitness_logs').delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
}

// GET /api/fitness/next: { date, done, upcoming }, see lib/rotation.js
async function next(req, res) {
  try { res.json(await getSchedule()) } catch (err) { res.status(500).json({ error: err.message }) }
}

module.exports = { next, list, create, saveWorkout, recentSets, remove, allHistory, exerciseHistory }
