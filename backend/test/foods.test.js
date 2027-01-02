const assert = require('node:assert/strict')
process.env.SUPABASE_URL ||= 'http://localhost'; process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'x'
const { foodRow } = require('../src/controllers/foodsController')
const ok = { name: '  Zz   bar ', size: 100, measure: 'g', calories: 400, protein_g: 20, carbs_g: 50, fat_g: 12 }
assert.deepEqual(foodRow(ok), { ...ok, name: 'Zz bar' })
assert.equal(foodRow({ name: 'Plate' }).calories, null)
for (const bad of [{}, { ...ok, name: ' ' }, { ...ok, size: 0 }, { ...ok, size: 'x' }, { ...ok, protein_g: -1 }, { ...ok, carbs_g: 90 }, { ...ok, calories: 1e9 }, { ...ok, fat_g: 'abc' }]) assert.equal(foodRow(bad), null, JSON.stringify(bad))
console.log('foods tests passed')
