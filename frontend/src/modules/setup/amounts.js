// "150 g" for 3 people is "450 g". An amount without a leading number ("to taste") stays as it is.
export function scale(amount, people) {
  const m = String(amount).match(/^(\d+(?:\.\d+)?)(\s*\/\s*(\d+))?(.*)$/s)
  if (!m || people === 1) return amount
  const n = (Number(m[1]) / (m[3] ? Number(m[3]) : 1)) * people, shown = Math.round(n * 10) / 10
  const rest = shown > 1 ? m[4].replace(/^( )(slice|cup|scoop|bowl|glass|piece|tbsp|tsp)\b(?!s)/, (_, s, w) => s + (/^t/.test(w) ? w : w === 'glass' ? 'glasses' : `${w}s`)) : m[4]
  return `${shown}${rest}`
}
