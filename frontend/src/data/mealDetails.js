// Portions (as in the diet plan PDF) for each planned meal, by name.
const DETAILS = {
  'Yakult + protein + black coffee': { items: [['Yakult', '1 bottle'], ['Protein powder', '1 scoop'], ['Black coffee', '1 cup']] },
  'Chocolate blueberry cheesecake oats': { items: [['Yoga Bar chocolate oats', '70 g'], ['Toned milk', '220 ml'], ['Blueberry yogurt', '50 g'], ['Greek yogurt', '50 g'], ['Blueberries', '50 g'], ['Biscoff, chia, dark chocolate', 'to finish']] },
  '2 eggs, buttered toast + banana': { items: [['Eggs', '2'], ['Brown bread', '1 slice'], ['Butter', '1 tsp'], ['Banana', '1']] },
  'Cinnamon French toast + banana': { items: [['Eggs', '2'], ['Milk', '50 ml'], ['Brown bread', '1 slice'], ['Butter', '1 tsp'], ['Banana', '1'], ['Cinnamon, pinch of salt', 'to taste']] },
  'Home lunch: 2 rotis, dal, sabzi, yogurt': { items: [['Rotis', '2'], ['Dry dal', '40 g'], ['Sabzi vegetables', '150 g'], ['Oil in total', '1 tsp'], ['Yogurt', '100 g']] },
  'Burrito bowl: rice, rajma, peppers, yogurt': { items: [['Dry rajma', '50 g'], ['Cooked rice', '150 g'], ['Capsicum and onion', '1 and ½'], ['Greek yogurt', '100 g'], ['Oil', '1 tsp']] },
  'After HIIT: glass of milk + banana': { items: [['Milk', '1 glass'], ['Banana', '1']] },
  'Training-day treat': { items: [] },
  'Paneer steak, McCain fries, corn + veg': { items: [['Paneer', '100 g'], ['McCain fries, frozen, no oil', '200 g'], ['Mushroom sauce', '60 g mushrooms'], ['Corn on the cob', '1'], ['Vegetables', '150 g']] },
  'Peri-peri paneer, McCain fries, corn + slaw': { items: [['Paneer', '100 g'], ['Yogurt for the marinade', '2 tbsp'], ['Oil', '1 tsp'], ['McCain fries, frozen, no oil', '200 g'], ['Corn on the cob', '1'], ['Cabbage and carrot slaw, lemon', '150 g']] },
}

export const detailsFor = (name = '') => DETAILS[name] || { items: [] }
