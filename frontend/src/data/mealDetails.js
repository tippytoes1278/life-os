import { getPlan } from '../lib/plan'

// Portions for each planned meal, by name: { [name]: { items: [[food, amount]] } }
export const detailsFor = (name = '') => getPlan().portions[name] || { items: [] }
