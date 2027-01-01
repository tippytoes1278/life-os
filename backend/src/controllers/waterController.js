// Glasses of water today (IST). The app sends the new count, so a repeated request can't double it.
const { supabase } = require('../lib/supabase')
const { istDateStr } = require('../lib/time')

async function getWater(req, res) {
  const { data, error } = await supabase.from('water_logs').select('glasses').eq('day', istDateStr()).maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ glasses: data?.glasses || 0 })
}

async function setWater(req, res) {
  const glasses = Number(req.body?.glasses)
  if (!Number.isInteger(glasses) || glasses < 0 || glasses > 40) return res.status(400).json({ error: 'glasses must be 0 to 40' })
  const { error } = await supabase.from('water_logs').upsert({ day: istDateStr(), glasses, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' })
  if (error) return res.status(500).json({ error: error.message })
  res.json({ glasses })
}

module.exports = { getWater, setWater }
