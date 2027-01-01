// Portions (as in the diet plan PDF) and the drawing for each planned meal, by name.
// art: kind plate | bowl | cup, bg card colour, a/b/d the food on it.
const DARK = ['#2F5BFF', '#E0186C', '#8C4DF0', '#7B22D9']
export const textOn = (bg) => (DARK.includes(bg) ? '#fff' : '#1B1020')

const DETAILS = {
  'Yakult + protein + black coffee': { art: { kind: 'cup', bg: '#FFC53D', a: '#F7C9A8', b: '#3B1D12', d: '#E0186C' },
    items: [['Yakult', '1 bottle'], ['Protein powder', '1 scoop'], ['Black coffee', '1 cup']] },
  'Chocolate blueberry cheesecake oats': { art: { kind: 'bowl', bg: '#8C4DF0', a: '#6B3A24', b: '#3346C8', d: '#F7E3C4' },
    items: [['Yoga Bar chocolate oats', '70 g'], ['Toned milk', '220 ml'], ['Blueberry yogurt', '50 g'], ['Greek yogurt', '50 g'], ['Blueberries', '50 g'], ['Biscoff, chia, dark chocolate', 'to finish']] },
  '2 eggs, buttered toast + banana': { art: { kind: 'plate', bg: '#2F5BFF', a: '#FFC53D', b: '#FFF3C2', d: '#D98A45' },
    items: [['Eggs', '2'], ['Brown bread', '1 slice'], ['Butter', '1 tsp'], ['Banana', '1']] },
  'Cinnamon French toast + banana': { art: { kind: 'plate', bg: '#2F5BFF', a: '#D98A45', b: '#FFF3C2', d: '#B5652B' },
    items: [['Eggs', '2'], ['Milk', '50 ml'], ['Brown bread', '1 slice'], ['Butter', '1 tsp'], ['Banana', '1'], ['Cinnamon, pinch of salt', 'to taste']] },
  'Home lunch: 2 rotis, dal, sabzi, yogurt': { art: { kind: 'plate', bg: '#3DE0A6', a: '#F2A71B', b: '#4FA83D', d: '#E8BE85' },
    items: [['Rotis', '2'], ['Dry dal', '40 g'], ['Sabzi vegetables', '150 g'], ['Oil in total', '1 tsp'], ['Yogurt', '100 g']] },
  'Burrito bowl: rice, rajma, peppers, yogurt': { art: { kind: 'bowl', bg: '#FF7A45', a: '#F7EBD0', b: '#A32B2B', d: '#4FA83D' },
    items: [['Dry rajma', '50 g'], ['Cooked rice', '150 g'], ['Capsicum and onion', '1 and ½'], ['Greek yogurt', '100 g'], ['Oil', '1 tsp']] },
  'After HIIT: glass of milk + banana': { art: { kind: 'cup', bg: '#3DE0A6', a: '#FFF8EC', b: '#FFE08A', d: '#FFC53D' },
    items: [['Milk', '1 glass'], ['Banana', '1']] },
  'Training-day treat': { art: { kind: 'bowl', bg: '#FFC53D', a: '#6B3A24', b: '#E0186C', d: '#F7E3C4' }, items: [] },
  'Paneer steak, McCain fries, corn + veg': { art: { kind: 'plate', bg: '#E0186C', a: '#FFF1DC', b: '#FFC53D', d: '#4FA83D' },
    items: [['Paneer', '100 g'], ['McCain fries, frozen, no oil', '200 g'], ['Mushroom sauce', '60 g mushrooms'], ['Corn on the cob', '1'], ['Vegetables', '150 g']] },
  'Peri-peri paneer, McCain fries, corn + slaw': { art: { kind: 'plate', bg: '#E0186C', a: '#E8552B', b: '#FFC53D', d: '#9BE15D' },
    items: [['Paneer', '100 g'], ['Yogurt for the marinade', '2 tbsp'], ['Oil', '1 tsp'], ['McCain fries, frozen, no oil', '200 g'], ['Corn on the cob', '1'], ['Cabbage and carrot slaw, lemon', '150 g']] },
}

const BGS = ['#FF7A45', '#2F5BFF', '#3DE0A6', '#8C4DF0', '#FFC53D', '#E0186C']
// Meals that aren't on the plan get a plate in a colour of their own (the same one every time)
export function detailsFor(name = '') {
  if (DETAILS[name]) return DETAILS[name]
  const n = [...name].reduce((s, c) => s + c.charCodeAt(0), 0)
  return { art: { kind: 'plate', bg: BGS[n % BGS.length], a: '#F2A71B', b: '#FFF3C2', d: '#4FA83D' }, items: [] }
}
