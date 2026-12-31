// Jack's body: rules decide what changes, so the same logs always give the same body.
// Muscle grows only from training that is fuelled (food logged that day). Training without food
// still earns gym points, but its body change stays pending. Body fat follows the real weight trend,
// nudged a little by logged calories. Everything starts from the Day 1 photo baseline.
const { scoreDay } = require('./score')
const { istDateStr } = require('../time')

// Same rules as targetsFor() in frontend nutritionTargets.js, judged on what was actually trained that day.
// The lifting-day treat (230 kcal) is back from 1 Feb 2027; HIIT days add milk and a banana (250 kcal).
const BASE_KCAL = 2495
function kcalTarget(s, date) {
  if (s.session === 'HIIT') return BASE_KCAL + 250
  const lifted = s.trained && !/cardio|walk/i.test(s.session || '')
  return lifted && date >= '2027-02-01' ? BASE_KCAL + 230 : BASE_KCAL
}
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v * 10) / 10))
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length

function computePhysique(profile, days, today = istDateStr()) {
  const dates = Object.keys(days).filter((d) => d >= profile.baseline_date && d <= today).sort()
  let fed = 0, pending = 0, onPlan = 0, over = 0, lastTrained = null
  const weights = []
  for (const d of dates) {
    const s = scoreDay(days[d])
    if (s.weight) weights.push(s.weight)
    if (s.trained) {
      lastTrained = d
      s.meals > 0 ? fed++ : pending++
    }
    if (s.meals >= 3 && d < today) { // judge food days once they're over
      const target = kcalTarget(s, d)
      s.calories > target * 1.15 ? over++ : onPlan++
    }
  }
  const idle = lastTrained ? Math.round((new Date(today) - new Date(lastTrained)) / 864e5) : 0
  const detrain = Math.max(0, idle - 10) * 0.2

  const recent = weights.slice(-3)
  const deltaKg = profile.baseline_weight && recent.length ? Math.round((avg(recent) - Number(profile.baseline_weight)) * 10) / 10 : 0
  const fatFromWeight = Math.max(-25, Math.min(25, deltaKg * 5))

  const muscle = clamp(profile.muscle_base + fed * 0.8 - detrain)
  const fat = clamp(profile.fat_base + fatFromWeight + over * 0.3 - onPlan * 0.1)
  return {
    muscle, fat, goal: profile.goal, baseline: { muscle: profile.muscle_base, fat: profile.fat_base, date: profile.baseline_date, weight: Number(profile.baseline_weight) || null },
    fedSessions: fed, pendingSessions: pending, onPlanDays: onPlan, overDays: over, deltaKg, idleDays: idle,
    rules: [
      'Each workout earns gym points straight away.',
      'Muscle grows +0.8 per workout on a day you also logged food. Without food, the change stays pending.',
      'Body fat follows your weight: each kg down from Day 1 is −5, each kg up is +5 (average of your last 3 weigh-ins).',
      'Finished food days (3+ meals) over target by 15% add +0.3 fat; on-target days take off 0.1.',
      'After 10 days without training, muscle slowly fades (−0.2 a day).',
    ],
  }
}

module.exports = { computePhysique, kcalTarget }
