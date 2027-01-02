// The person's own foods, added from a label when the search has no match. Saving the same name again corrects it.
const { supabase } = require('../lib/supabase')

const amount = (v, max) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? n : null }

// The row to save, or null when the numbers can't be right
function foodRow(b = {}) {
  const name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ').slice(0, 80) : ''
  const size = b.size == null ? null : amount(b.size, 2000)
  const calories = b.calories == null ? null : amount(b.calories, 5000)
  const [protein_g, carbs_g, fat_g] = [b.protein_g, b.carbs_g, b.fat_g].map((v) => amount(v ?? 0, 1000))
  if (!name || (b.size != null && !size) || (b.calories != null && calories === null)) return null
  if ([protein_g, carbs_g, fat_g].includes(null)) return null
  if (size && protein_g + carbs_g + fat_g > size * 1.05) return null // more inside than it weighs
  return { name, size, measure: b.measure === 'ml' ? 'ml' : 'g', calories, protein_g, carbs_g, fat_g }
}

async function listFoods(req, res) {
  const { data, error } = await supabase.from('my_foods').select('id,name,size,measure,calories,protein_g,carbs_g,fat_g').order('made_at', { ascending: false }).limit(500)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function saveFood(req, res) {
  const row = foodRow(req.body)
  if (!row) return res.status(400).json({ error: 'Check the name and the numbers' })
  const { data, error } = await supabase.from('my_foods').upsert(row, { onConflict: 'user_id,name' }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
}

module.exports = { listFoods, saveFood, foodRow }
