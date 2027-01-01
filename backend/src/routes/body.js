const express = require('express')
const { supabase } = require('../lib/supabase')
const { istDateStr, istDayRange } = require('../lib/time')
const { scoreDay, loadDays } = require('../lib/story/score')

const router = express.Router()
// Sensible limits for each measure, so a slip of the thumb can't bend Jack
const MEASURES = { waist_cm: [40, 200], arm_cm: [15, 70], chest_cm: [50, 200], thigh_cm: [25, 120], body_fat: [3, 60] }

// What Jack's body is worked out from: where he started, each day's logs and the weekly checks.
// The sums themselves are in the app (modules/grow/model.js), so the planner and Jack always agree.
router.get('/', async (req, res) => {
  try {
    const { data: p, error } = await supabase.from('avatar_profile').select('*').eq('id', 1).maybeSingle()
    if (error) throw new Error(error.message)
    const start = p?.baseline_date || istDateStr()
    const [days, checks] = await Promise.all([loadDays(istDayRange(start).start), supabase.from('body_checks').select('*').order('check_date')])
    if (checks.error) throw new Error(checks.error.message)
    const out = {}
    for (const [date, raw] of Object.entries(days)) {
      const s = scoreDay(raw), kinds = raw.workouts.filter((w) => w.type !== 'Rest').map((w) => w.type)
      out[date] = { lift: kinds.some((k) => k !== 'Cardio'), cardio: kinds.includes('Cardio'), meals: s.meals, protein: s.protein, kcal: s.calories, weight: s.weight, evening: s.evening, onTime: s.shutdownOnTime }
    }
    res.json({
      today: istDateStr(), start: { date: start, weight: Number(p?.baseline_weight) || null, bodyFat: Number(p?.body_fat) || (p ? 10 + p.fat_base * 0.22 : null) },
      days: out, checks: checks.data.map((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, k in MEASURES && v !== null ? Number(v) : v]))),
    })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Save this week's check. Only what was sent changes; null clears a measure.
router.post('/check', async (req, res) => {
  const row = {}
  for (const [k, [lo, hi]] of Object.entries(MEASURES)) {
    const v = req.body?.[k]
    if (v === undefined) continue
    if (v !== null && !(Number(v) >= lo && Number(v) <= hi)) return res.status(400).json({ error: `${k} must be ${lo} to ${hi}` })
    row[k] = v === null ? null : Number(v)
  }
  const { data, error } = await supabase.from('body_checks').upsert({ check_date: istDateStr(), ...row }, { onConflict: 'user_id,check_date' }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

module.exports = router
