// node scripts/food/food.test.mjs (from frontend/)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as F from '../../src/lib/food.js'
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../public/data/${f}.json`, import.meta.url)))
const dishes = F.fromRecipes(read('recipes')), labels = F.fromLabels(read('brands')), index = F.makeIndex([...F.fromBasics(read('foods')), ...dishes, ...labels])
const find = (q) => F.searchFoods(index, q), first = (q) => find(q).list[0]

// what Ayush typed, in any order and however the brand is written
for (const q of ['yoga bar chocolate oats high protein', 'yogabar high protein dark chocolate oats', 'High Protein Oats yoga bar chocolate', 'yogabr chocolate oats']) assert.match(first(q).name, /High Protein Oats Dark Chocolate/, q)
for (const [q, name] of [['milk', /^Toned milk/], ['2 roti', /^Roti/], ['eggs', /^Egg, whole/], ['dahi', /^Curd/], ['paner bhurji', /^Paneer bhurji/], ['veg biriyani', /^Veg biryani/], ['poha', /^Poha/], ['rice', /rice/i], ['rajma chawal', /^Rajma rice/]]) assert.match(first(q).name, name, q)
assert.match(first('amul butter').brand, /amul/i); assert.match(first('parle g').brand, /parle/i)
assert.equal(find('zzzz').list.length, 0); assert.equal(find('').list.length, 0); assert.equal(find('2').list.length, 0)

// oats with 150 ml milk: 40 g of the label's 364 kcal and 26 g, and milk at 58 kcal and 3.1 g per 100 ml
let oats = F.addItem(first('yogabar high protein dark chocolate oats')), milk = F.switchBy(F.addItem(first('toned milk')), 'm')
assert.equal(oats.amount, '50'); assert.equal(milk.amount, '250'); assert.equal(milk.m, 'ml')
oats = { ...oats, amount: '40' }; milk = { ...milk, amount: '150' }
const t = F.total([oats, milk])
assert.ok(Math.abs(t.kcal - (364 * 0.4 + 145 * 0.6)) < 0.5 && Math.abs(t.p - (10.4 + 4.68)) < 0.1, JSON.stringify(t))
assert.equal(F.mealName([oats, milk]), 'Yogabar 26g High Protein Oats Dark Chocolate (40 g) + Toned milk (150 ml)')
assert.equal(F.switchBy(milk, 'serving').amount, '0.6')
assert.equal(F.step({ ...oats, amount: '5' }, -1).amount, '5')
assert.equal(F.itemName(F.addItem(F.fromMeals([{ meal_name: 'My lunch', calories: 500, protein_g: 20 }])[0])), 'My lunch') // the plan's tick goes by this exact name
assert.equal(F.total([F.addItem(F.fromMeals([{ meal_name: 'x', calories: null }])[0])]).kcal, null)

// no impossible numbers in what we ship
for (const f of [...dishes, ...labels]) { assert.ok([f.kcal, f.p, f.c, f.f].every((n) => Number.isFinite(n) && n >= 0), f.name); if (f.size) assert.ok(f.p + f.c + f.f <= f.size * 1.03, `${f.name} is heavier inside than out`) }
console.log('food tests passed:', dishes.length, 'recipes,', labels.length, 'labels')
