import { getPlan } from '../../lib/plan'

const { area, proteinPoint = 120, setup } = getPlan() // someone set up by Jack has their own third area and food point
const SHORT = { Studies: 'Study', Relationships: 'People', 'Something else': 'Mine' }

// Jack's three tracks, and what moves each one
export const TRACKS = [
  { id: 'gym',       label: 'Gym', short: 'Gym' },
  { id: 'business',  label: area?.label || 'Business', short: area ? SHORT[area.id] || area.id : 'Work' },
  { id: 'lifestyle', label: 'Lifestyle', short: 'Life' },
]

export const MOVES = {
  gym:       [['trained', 'Train (walks count)'], ['fed', proteinPoint && !setup?.noNumbers ? `Eat 3+ meals or ${proteinPoint} g protein` : 'Eat 3+ meals']],
  business:  area ? area.acts.map((t, i) => [`area${i}`, t]) : [['priorities', 'Set priorities at morning check-in'], ['wins', 'Log a win tonight'], ['rated', 'Rate the day 7+ out of 10']],
  lifestyle: [['morning', 'Morning check-in'], ['evening', 'Evening check-in'], ['shutdownOnTime', 'Phone down by 9:45pm']],
}

export function moveDone(key, s) {
  if (!s) return false
  if (key === 'fed') return s.meals >= 3 || (proteinPoint && s.protein >= proteinPoint)
  if (key.startsWith('area')) return !!s.area?.includes(Number(key[4]))
  if (key === 'priorities') return s.priorities?.length > 0
  if (key === 'wins') return s.wins?.length > 0
  if (key === 'rated') return (s.day_rating || 0) >= 7
  return !!s[key]
}
