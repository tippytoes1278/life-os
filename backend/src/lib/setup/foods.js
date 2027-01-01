// Every food Jack may put in a plan, per 100 g, rounded from standard food tables. Macros are always added up from
// here, never taken from the AI. kind: main = the protein of the meal, veg, or side (starch, fat, fruit).
// has: what rules it out. max: the most one plate may hold, in grams. word: how a recipe would mention it.
const f = (name, kcal, protein, carbs, fat, kind, max, word, more = {}) => ({ name, kcal, protein, carbs, fat, kind, max, word, has: [], ...more })

const FOODS = {
  eggs: f('Eggs', 143, 12.6, 1, 9.5, 'main', 200, /\beggs?\b/i, { each: 50, has: ['egg'] }),
  chicken: f('Chicken breast', 120, 22.5, 0, 2.6, 'main', 300, /\bchicken\b/i, { has: ['meat'] }),
  fish: f('White fish fillet', 90, 19, 0, 1.2, 'main', 320, /\b(fish|fillets?)\b/i, { has: ['meat'] }),
  paneer: f('Paneer', 290, 18, 4, 22, 'main', 220, /\bpaneer\b/i, { has: ['Lactose'] }),
  tofu: f('Firm tofu', 120, 13, 3, 7, 'main', 420, /\btofu\b/i, { has: ['Soy'] }),
  yogurt: f('Greek yogurt', 75, 8, 4, 3, 'main', 400, /\b(greek )?yogh?urt\b/i, { has: ['Lactose'] }),
  curd: f('Curd', 62, 3.5, 4.7, 3.3, 'main', 350, /\bcurd\b/i, { has: ['Lactose'] }),
  besan: f('Besan', 370, 22, 58, 6.5, 'main', 170, /\bbesan\b/i),
  rajma: f('Rajma, cooked', 127, 8.7, 23, 0.5, 'main', 420, /\brajma\b(?! masala)/i),
  chickpeas: f('Chickpeas, cooked', 150, 8.5, 25, 2.6, 'main', 420, /\bchick ?peas?\b/i),
  dal: f('Masoor dal, uncooked', 340, 24, 60, 1.5, 'main', 170, /\bmasoor\b/i),
  moong: f('Moong dal, uncooked', 345, 24, 60, 1.2, 'main', 170, /\bmoong\b/i),
  chana: f('Roasted chana', 370, 20, 60, 6, 'main', 120, /\bchana\b/i),
  oats: f('Oats', 380, 13, 66, 7, 'side', 130, /\boats\b/i, { has: ['Gluten'] }),
  bread: f('Whole wheat bread', 250, 10, 43, 4, 'side', 180, /\bbread\b|\b(on|with|your|of|buttered) toast\b/i, { each: 30, unit: 'slice', has: ['Gluten'] }),
  atta: f('Atta for roti', 340, 12, 71, 1.7, 'side', 160, /\b(atta|rotis?|chapatis?)\b/i, { has: ['Gluten'] }),
  rice: f('Rice, uncooked', 355, 7, 79, 0.7, 'side', 170, /\brice\b/i),
  quinoa: f('Quinoa, uncooked', 368, 14, 64, 6, 'side', 150, /\bquinoa\b/i),
  poha: f('Poha', 350, 7, 77, 1, 'side', 150, /\bpoha\b/i),
  pasta: f('Pasta, uncooked', 355, 12.5, 72, 1.5, 'side', 160, /\b(pasta|spaghetti|penne)\b/i, { has: ['Gluten'] }),
  potato: f('Potato', 77, 2, 17, 0.1, 'side', 550, /\b(potato(es)?|fries)\b/i),
  corn: f('Sweetcorn', 90, 3.3, 19, 1.3, 'side', 250, /\b(corn|sweetcorn)\b/i),
  milk: f('Toned milk', 58, 3.2, 5, 3, 'side', 450, /\bmilk\b/i, { unit: 'ml', has: ['Lactose'] }),
  banana: f('Banana', 90, 1.1, 23, 0.3, 'side', 200, /\bbananas?\b/i, { each: 100 }),
  fruit: f('Any fruit', 60, 0.6, 15, 0.2, 'side', 350, /\bfruits?\b/i),
  peanut: f('Peanut butter', 600, 25, 20, 50, 'side', 40, /\bpeanut\b/i, { has: ['Nuts'] }),
  almonds: f('Almonds', 580, 21, 22, 50, 'side', 40, /\balmonds?\b/i, { has: ['Nuts'] }),
  seeds: f('Pumpkin seeds', 560, 30, 11, 49, 'side', 40, /\bseeds\b/i),
  oil: f('Oil', 884, 0, 0, 100, 'side', 22, /\boil\b/i, { least: 3 }),
  peas: f('Green peas', 81, 5, 14, 0.4, 'side', 200, /\bpeas\b(?<!chick ?peas)/i),
  onion: f('Onion', 40, 1, 9, 0.1, 'veg', 200, /\bonions?\b/i),
  tomato: f('Tomato', 20, 1, 4, 0.2, 'veg', 300, /\btomato(es)?\b/i),
  capsicum: f('Capsicum', 25, 1, 6, 0.2, 'veg', 250, /\bcapsicum\b/i),
  spinach: f('Spinach', 23, 2.9, 3.6, 0.4, 'veg', 250, /\bspinach\b/i),
  cucumber: f('Cucumber', 15, 0.7, 3.6, 0.1, 'veg', 250, /\bcucumber\b/i),
  carrot: f('Carrot', 41, 1, 10, 0.2, 'veg', 200, /\bcarrots?\b/i),
  cauliflower: f('Cauliflower', 25, 2, 5, 0.3, 'veg', 300, /\bcauliflower\b/i),
  broccoli: f('Broccoli', 34, 2.8, 7, 0.4, 'veg', 300, /\bbroccoli\b/i),
  mushroom: f('Mushrooms', 22, 3, 3.3, 0.3, 'veg', 250, /\bmushrooms?\b/i),
  beans: f('Green beans', 31, 1.8, 7, 0.2, 'veg', 250, /\bgreen beans\b/i),
}

const DIETS = { Vegetarian: ['meat', 'egg'], 'Veg + eggs': ['meat'], Vegan: ['meat', 'egg', 'Lactose', 'honey'], 'Eat everything': [] }
// Words that give away a forbidden food in a recipe's name or steps, whatever its ingredient list says
const WORDS = {
  meat: /\b(chicken|mutton|lamb|beef|pork|bacon|ham|meat|keema|fish|tuna|salmon|prawns?|shrimps?|gelatine?|anchov\w+|oyster sauce|fish sauce|bone broth)\b/i,
  egg: /\b(eggs?|mayo(nnaise)?|omelett?es?)\b/i,
  Lactose: /\b(milk|curd|yogh?urt|cheese|paneer|butter|ghee|cream|khoya|whey|raita|dahi|buttermilk|lassi)\b/i,
  Nuts: /\b(peanuts?|almonds?|cashews?|walnuts?|pistachios?|hazelnuts?|pecans?|nuts?|praline|satay)\b/i,
  Gluten: /\b(on|with|your|of|buttered) toast\b|\b(wheat|bread|rotis?|chapatis?|parathas?|naan|atta|maida|suji|semolina|sooji|pasta|noodles?|oats|barley|couscous|soy sauce|soya sauce|seitan|breadcrumbs|hing|asafoetida)\b/i,
  Soy: /\b(soy|soya|tofu|tempeh|miso|edamame)\b/i,
  honey: /\bhoney\b/i,
}
const SAFE = /\b(coconut|almond|soy|oat|peanut|nut) (milk|butter|cream|yogurt)\b/gi // the first word still counts, the dairy one doesn't
const ALLERGIES = ['Nuts', 'Lactose', 'Gluten', 'Soy', 'Egg']

const some = (list) => (list || []).filter((x) => x !== 'None')
// Everything this person must not be given
const banned = (a) => [...new Set([...DIETS[a.diet[0]], ...some(a.allergy).map((x) => (x === 'Egg' ? 'egg' : x))])]
const allowedFoods = (a) => { const no = banned(a); return Object.keys(FOODS).filter((k) => !FOODS[k].has.some((h) => no.includes(h))) }

// The forbidden word found in this text, or null
function forbiddenWord(text, a) {
  for (const k of banned(a)) {
    const m = (k === 'Lactose' ? text.replace(SAFE, '$1') : text).match(WORDS[k])
    if (m) return m[0]
  }
  return null
}
// A food the steps use that isn't on the ingredient list, or null: it would be missing from the sums
const unlistedFood = (text, keys) => Object.keys(FOODS).find((k) => !keys.includes(k) && FOODS[k].word.test(text)) || null

module.exports = { FOODS, DIETS, ALLERGIES, some, banned, allowedFoods, forbiddenWord, unlistedFood }
