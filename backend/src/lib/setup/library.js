// Jack's own tested meals: used when the AI can't answer, or when its meal breaks a rule. Amounts are a starting point;
// plan.js works out each person's portions. Listed best fit first; what a person can't eat is filtered out by food.
const MEALS = [
  { slot: 'Breakfast', name: 'Masala egg bhurji on toast', minutes: 15, items: { eggs: 150, bread: 60, onion: 50, tomato: 60, capsicum: 40, oil: 5 },
    steps: ['Chop the onion, tomato and capsicum small.', 'Heat the oil. Cook the onion for 3 minutes, then add the tomato, capsicum, turmeric, chilli and salt for 4 minutes.', 'Beat the eggs, pour them in and stir on low heat until just set, about 2 minutes.', 'Toast the bread and pile the eggs on top.'] },
  { slot: 'Breakfast', name: 'Peanut butter banana oats', minutes: 8, items: { oats: 60, milk: 250, yogurt: 120, banana: 100, peanut: 15 },
    steps: ['Simmer the oats and milk for 5 minutes, stirring, until thick.', 'Mash in half the banana.', 'Take it off the heat and stir in the yogurt.', 'Top with the rest of the banana and the peanut butter.'] },
  { slot: 'Breakfast', name: 'Spinach besan chilla with curd', minutes: 20, items: { besan: 75, onion: 40, tomato: 40, spinach: 30, oil: 7, curd: 150 },
    steps: ['Whisk the besan with water, salt, ajwain and chilli until smooth.', 'Stir in the chopped onion, tomato and spinach. Rest for 5 minutes.', 'Oil a hot pan, spread the batter thin and cook for 3 minutes a side.', 'Serve hot with the curd.'] },
  { slot: 'Breakfast', name: 'Green pea chilla with fruit', minutes: 20, items: { besan: 85, peas: 60, onion: 40, tomato: 40, oil: 7, fruit: 120 },
    steps: ['Crush the peas with a fork.', 'Whisk the besan with water, salt and cumin. Stir in the peas, onion and tomato.', 'Oil a hot pan, spread the batter thin and cook for 3 minutes a side.', 'Serve with the fruit.'] },
  { slot: 'Lunch', name: 'Lemon chicken rice bowl', minutes: 25, items: { chicken: 150, rice: 75, cucumber: 80, tomato: 60, capsicum: 60, oil: 8 },
    steps: ['Cook the rice.', 'Coat the chicken in lemon, garlic, pepper, salt and half the oil.', 'Pan-fry for 5 to 6 minutes a side until no pink is left. Rest it, then slice.', 'Toss the vegetables with lemon and the rest of the oil. Serve over the rice.'] },
  { slot: 'Lunch', name: 'Rajma rice with curd', minutes: 30, items: { rajma: 200, rice: 65, onion: 60, tomato: 100, oil: 8, curd: 150 },
    steps: ['Cook the rice.', 'Brown the onion in the oil for 6 minutes with ginger and garlic.', 'Add the tomato, rajma masala and salt. Cook for 8 minutes.', 'Add the rajma and a splash of water. Simmer for 10 minutes. Serve with rice and curd.'] },
  { slot: 'Lunch', name: 'Crisp chickpea rice bowl', minutes: 25, items: { chickpeas: 200, rice: 60, cucumber: 80, tomato: 80, oil: 8, seeds: 15 },
    steps: ['Cook the rice.', 'Dry the chickpeas. Fry in the oil with cumin, chilli and salt for 8 minutes until crisp.', 'Chop the cucumber and tomato. Dress with lemon and salt.', 'Build the bowl and scatter the seeds on top.'] },
  { slot: 'Snack', name: 'Yogurt, fruit and seeds', minutes: 3, items: { yogurt: 200, fruit: 120, seeds: 10 },
    steps: ['Chop the fruit.', 'Spoon it over the yogurt and add the seeds.'] },
  { slot: 'Snack', name: 'Roasted chana and fruit', minutes: 2, items: { chana: 45, fruit: 150 },
    steps: ['Toss the chana with lemon and chaat masala.', 'Eat with the fruit.'] },
  { slot: 'Dinner', name: 'Pepper chicken, crisp potatoes', minutes: 35, items: { chicken: 180, potato: 260, capsicum: 100, carrot: 80, oil: 11 },
    steps: ['Cut the potatoes into wedges, toss in half the oil and salt. Roast at 210°C for 30 minutes.', 'Rub the chicken with crushed pepper, garlic and salt.', 'Pan-fry in the rest of the oil for 5 to 6 minutes a side until no pink is left.', 'Cook the capsicum and carrot in the same pan for 4 minutes.'] },
  { slot: 'Dinner', name: 'Paneer tikka rice bowl', minutes: 30, items: { paneer: 120, curd: 50, capsicum: 100, onion: 60, rice: 60, oil: 5 },
    steps: ['Mix the curd with tikka masala, lemon and salt. Coat the paneer, capsicum and onion. Rest for 10 minutes.', 'Cook the rice.', 'Oil a hot pan. Char the paneer and vegetables for 8 minutes, turning once.', 'Serve over the rice with lemon.'] },
  { slot: 'Dinner', name: 'Garlic tofu fried rice', minutes: 25, items: { tofu: 200, rice: 65, capsicum: 80, carrot: 60, peas: 40, oil: 11 },
    steps: ['Cook the rice and let it cool a little.', 'Press the tofu dry, cube it and fry in half the oil for 8 minutes until golden.', 'Fry garlic, carrot, capsicum and peas in the rest of the oil for 4 minutes.', 'Add the rice, tofu and a tablespoon of soy sauce. Toss on high heat for 2 minutes.'] },
  { slot: 'Dinner', name: 'Egg curry and rice', minutes: 30, items: { eggs: 150, tomato: 150, onion: 100, rice: 60, oil: 10 },
    steps: ['Boil the eggs for 9 minutes, cool and peel.', 'Brown the onion in the oil for 8 minutes with ginger and garlic.', 'Add the tomato, turmeric, coriander powder, chilli and salt. Cook for 8 minutes.', 'Add a cup of water and the eggs. Simmer for 5 minutes. Serve with the rice.'] },
  { slot: 'Dinner', name: 'Spinach masoor dal and rice', minutes: 30, items: { dal: 80, rice: 50, spinach: 100, tomato: 80, oil: 10 },
    steps: ['Rinse the dal. Simmer with turmeric and plenty of water for 18 minutes.', 'Cook the rice.', 'Fry cumin and garlic in the oil, add the tomato and cook for 4 minutes.', 'Stir it into the dal with the spinach and salt. Cook for 2 minutes more.'] },
  { slot: 'Dinner', name: 'Chickpea and potato curry', minutes: 30, items: { chickpeas: 220, potato: 150, tomato: 120, onion: 60, rice: 40, oil: 9 },
    steps: ['Cook the rice.', 'Brown the onion in the oil for 6 minutes with ginger and garlic.', 'Add the tomato, chole masala and salt. Cook for 6 minutes.', 'Add the potato and a cup of water. Cover for 12 minutes, add the chickpeas and cook for 5 more.'] },
]

// Which meals go with a food someone loves
const LOVED = { Paneer: /paneer/i, Eggs: /egg/i, Chicken: /chicken/i, Tofu: /tofu/i, 'Rajma and chole': /rajma|chickpea/i, Dal: /dal/i, Oats: /oats/i, Chilla: /chilla/i, Rice: /rice/i, Potatoes: /potato/i, Yogurt: /yogurt|curd/i, Fruit: /fruit/i }

module.exports = { MEALS, LOVED }
