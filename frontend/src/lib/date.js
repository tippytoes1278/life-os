// Calendar dates in the phone's local time (IST), never UTC.
// toISOString() returns the UTC date, which is still "yesterday" before 05:30 IST.
export function localDateStr(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// This week, Monday first
export function weekDays(now = new Date()) {
  const today = localDateStr(now)
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => {
    const date = new Date(now); date.setDate(now.getDate() - ((now.getDay() + 6) % 7) + i)
    const key = localDateStr(date)
    return { letter, date, key, n: date.getDate(), today: key === today, future: key > today }
  })
}
