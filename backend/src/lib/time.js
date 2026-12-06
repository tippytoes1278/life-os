// All "today" logic runs on India time, regardless of where the server lives.
// Railway runs in UTC, so new Date().setHours(0) would give a 05:30 IST day boundary.
const IST_OFFSET = '+05:30'
const IST_MS = 5.5 * 60 * 60 * 1000

// YYYY-MM-DD for the current day in IST
function istDateStr(d = new Date()) {
  return new Date(d.getTime() + IST_MS).toISOString().split('T')[0]
}

// UTC ISO bounds for an IST calendar day (defaults to today)
function istDayRange(dateStr = istDateStr()) {
  const start = new Date(`${dateStr}T00:00:00.000${IST_OFFSET}`)
  const end   = new Date(`${dateStr}T23:59:59.999${IST_OFFSET}`)
  return { start: start.toISOString(), end: end.toISOString() }
}

module.exports = { istDateStr, istDayRange }
