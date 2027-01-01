// checkin controller: morning + evening log_types
const { supabase } = require('../lib/supabase')
const { istDayRange } = require('../lib/time')

const todayRange = () => istDayRange()

async function list(req, res) {
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .order('logged_at', { ascending: false })
    .limit(90) // last ~30 days of morning+evening
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function getTodayMorning(req, res) {
  const { start, end } = todayRange()
  const { data, error } = await supabase
    .from('checkins').select('*')
    .eq('log_type', 'morning')
    .gte('logged_at', start).lte('logged_at', end)
    .order('logged_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function getTodayEvening(req, res) {
  const { start, end } = todayRange()
  const { data, error } = await supabase
    .from('checkins').select('*')
    .eq('log_type', 'evening')
    .gte('logged_at', start).lte('logged_at', end)
    .order('logged_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function createMorning(req, res) {
  const { mood, energy, todos, weight_kg } = req.body
  if (!mood || !energy) return res.status(400).json({ error: 'mood and energy are required' })
  const { data, error } = await supabase
    .from('checkins')
    .insert({ mood, energy, todos: todos || [], weight_kg: weight_kg || null, log_type: 'morning' })
    .select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
}

async function createEvening(req, res) {
  const { todos, wins, day_rating, improvement } = req.body
  const { data, error } = await supabase
    .from('checkins')
    .insert({
      todos:       todos      || [],
      wins:        wins       || [],
      day_rating:  day_rating || null,
      improvement: improvement || null,
      log_type: 'evening',
    })
    .select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
}

// A weigh-in on its own (You tab). Goes on this morning's check-in if there is one, else on its own row for today.
async function logWeight(req, res) {
  const weight_kg = Number(req.body?.weight_kg)
  if (!(weight_kg >= 30 && weight_kg <= 250)) return res.status(400).json({ error: 'weight_kg must be 30 to 250' })
  const { start, end } = todayRange()
  const { data: rows, error } = await supabase
    .from('checkins').select('id,log_type')
    .in('log_type', ['morning', 'weight'])
    .gte('logged_at', start).lte('logged_at', end)
    .order('logged_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  const row = rows.find((r) => r.log_type === 'morning') || rows[0]
  const q = row
    ? supabase.from('checkins').update({ weight_kg }).eq('id', row.id)
    : supabase.from('checkins').insert({ weight_kg, log_type: 'weight' })
  const { data, error: err } = await q.select().single()
  if (err) return res.status(500).json({ error: err.message })
  res.status(201).json(data)
}

module.exports = { list, getTodayMorning, getTodayEvening, createMorning, createEvening, logWeight }
