const { generateText, jsonFrom } = require('../lib/ai')
const { supabase } = require('../lib/supabase')
const { answersOrEmpty } = require('../lib/profile')
const { istDateStr, istDayRange } = require('../lib/time')

async function list(req, res) {
  // Default to today in IST; optionally pass ?date=YYYY-MM-DD
  const date = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '') ? req.query.date : istDateStr()
  const { start, end } = istDayRange(date)

  const { data, error } = await supabase
    .from('diet_logs')
    .select('*')
    .gte('logged_at', start)
    .lte('logged_at', end)
    .order('logged_at', { ascending: true })
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

// GET /api/diet/recent: the last 60 days of meals, to suggest the usual ones
async function recent(req, res) {
  const { data, error } = await supabase
    .from('diet_logs')
    .select('meal_name,protein_g,calories,carbs_g,fat_g,logged_at')
    .gte('logged_at', new Date(Date.now() - 60 * 864e5).toISOString())
    .order('logged_at', { ascending: false })
    .limit(500)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
}

async function create(req, res) {
  const { meal_name, protein_g, calories, carbs_g, fat_g, category } = req.body
  if (!meal_name?.trim()) return res.status(400).json({ error: 'meal_name is required' })
  if (protein_g == null || Number(protein_g) < 0) return res.status(400).json({ error: 'protein_g must be >= 0' })

  const { data, error } = await supabase
    .from('diet_logs')
    .insert({
      meal_name: meal_name.trim(),
      protein_g: Number(protein_g),
      calories:  calories  != null ? Number(calories)  : null,
      carbs_g:   carbs_g   != null ? Number(carbs_g)   : null,
      fat_g:     fat_g     != null ? Number(fat_g)     : null,
      category:  category  || null,
    })
    .select()
    .single()
  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
}

async function remove(req, res) {
  const { id } = req.params
  const { error } = await supabase.from('diet_logs').delete().eq('id', id)
  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
}

const eats = (a) => {
  const avoid = (a.allergy || []).filter((x) => x !== 'None')
  return `${a.diet?.length ? a.diet.join(', ').toLowerCase() : 'all kinds of'} food${a.foods?.length ? ` and enjoys ${a.foods.join(', ').toLowerCase()}` : ''}${avoid.length ? `. Allergies: ${avoid.join(', ').toLowerCase()}` : ''}`
}
const SCAN_PROMPT = (hint, a) => `You are a nutrition assistant for a user in India who eats ${eats(a)}.
Most meals are Indian home cooking, street food or sweets (e.g. dal, roti, paneer, poha, chole, idli, gulab jamun, jalebi, samosa).
Identify the food in this photo, judge the portion size from the plate/bowl, and estimate macros for the portion shown.
Look closely before deciding: syrup-soaked brown balls are gulab jamun, not chips; flat golden discs may be puri, not crackers.${hint ? `\nThe user says this is: "${hint}". Trust that name and estimate macros for it.` : ''}
If the photo shows a packaged product, put its brand and exact product name in "product" (otherwise ""). If its nutrition table is readable, copy those numbers for one serving and set "from_label" to true; never set it when you are estimating.
"grams" is the weight of the portion the numbers are for, in g (in ml for a drink, with "ml": true).
Respond ONLY with one JSON object, no markdown:
{"meal_name":"short name, no portion in it","portion":"e.g. 2 pieces / 1 bowl","grams":0,"ml":false,"product":"","from_label":false,"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0}`

async function scanPhoto(req, res) {
  const { image, media_type = 'image/jpeg', hint } = req.body
  if (!image) return res.status(400).json({ error: 'No image provided' })

  try {
    const about = await answersOrEmpty()
    const text = await generateText({
      max_tokens: 1200,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type, data: image } },
          { type: 'text', text: SCAN_PROMPT(typeof hint === 'string' ? hint.trim().slice(0, 80) : '', about) },
        ],
      }],
    })
    res.json(jsonFrom(text))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { list, recent, create, remove, scanPhoto }
