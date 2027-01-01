// Jack's three tracks, and what moves each one
export const TRACKS = [
  { id: 'gym',       label: 'Gym',       color: '#2F5BFF', on: '#fff' },
  { id: 'business',  label: 'Business',  color: '#FFC53D', on: '#1B1020' },
  { id: 'lifestyle', label: 'Lifestyle', color: '#3DE0A6', on: '#1B1020' },
]

export const MOVES = {
  gym:       [['trained', 'Train (walks count)'], ['fed', 'Eat 3+ meals or 120 g protein']],
  business:  [['priorities', 'Set priorities at morning check-in'], ['wins', 'Log a win tonight'], ['rated', 'Rate the day 7+ out of 10']],
  lifestyle: [['morning', 'Morning check-in'], ['evening', 'Evening check-in'], ['shutdownOnTime', 'Phone down by 9:45pm']],
}

export function moveDone(key, s) {
  if (!s) return false
  if (key === 'fed') return s.meals >= 3 || s.protein >= 120
  if (key === 'priorities') return s.priorities?.length > 0
  if (key === 'wins') return s.wins?.length > 0
  if (key === 'rated') return (s.day_rating || 0) >= 7
  return !!s[key]
}
