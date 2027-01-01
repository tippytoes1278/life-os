// What a person told the app about themselves (get-to-know-you questions), and how the AI and messages use it.
const { supabase } = require('./supabase')
const { noNumbers } = require('./setup/limits')

async function getProfile() {
  const { data, error } = await supabase.from('user_profile').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  return { answers: data?.answers || {}, completed: !!data?.completed_at }
}

// For prompts and crons: never let a missing profile break them
const answersOrEmpty = () => getProfile().then((p) => (p.completed ? p.answers : {})).catch(() => ({}))

const list = (v) => (Array.isArray(v) ? v.join(', ') : '')
const heavy = (a) => a.stress >= 4 || (a.sleep && a.sleep <= 2) || (a.energy && a.energy <= 2)

// Plain lines for an AI prompt. Empty string when nothing is answered.
function promptLines(a) {
  const quiet = a.setup && noNumbers(a)
  return [
    a.setup && `Age: ${a.age}.`,
    quiet && 'FIXED RULE for this person: never mention weight, kilos, calories, body fat, body shape or dieting, and never suggest eating less. Talk about energy, strength, skill and how they feel.',
    a.setup && a.area && `Their own third area, beside mind and body: ${a.area === 'Something else' ? a.areaOwn : a.area}${a.areaGoal ? `, working towards: "${a.areaGoal}"` : ''}.`,
    list(a.goal) && `Body goal: ${list(a.goal)}${a.target && !quiet ? `, goal weight ${a.target} kg` : ''}`,
    list(a.goal) === 'Build, then cut' && `The cut starts in ${list(a.cutFrom) || 'a later month'}${a.bodyFat ? `, aiming for ${a.bodyFat}% body fat` : ''}. Until then they are building: do not push them to lose weight.`,
    list(a.injury) && list(a.injury) !== 'None' && `Injury to respect: ${list(a.injury)}. Never suggest training through pain.`,
    list(a.focus) && `Main focus for the next 90 days: ${list(a.focus)}`,
    a.win && `What success looks like to them: "${String(a.win).slice(0, 300)}"`,
    list(a.slip) && `What usually knocks them off track: ${list(a.slip)}`,
    list(a.style) && `Coaching tone they asked for: ${list(a.style)}. Tough means direct, never insulting.`,
    list(a.miss) && `After a missed day they want: ${list(a.miss)}`,
    heavy(a) && 'The last two weeks were heavy for them: keep what you ask small.',
    a.note && `They also said: "${String(a.note).slice(0, 300)}"`,
  ].filter(Boolean).join('\n')
}

// Which scheduled messages a person wants. No answer = both, as before.
function wantsMessage(a, moment, gapDays) {
  const when = Array.isArray(a.when) ? a.when : []
  if (!when.length || when.includes(moment)) return true
  return when.includes('Only if I go quiet') && gapDays >= 2
}

module.exports = { getProfile, answersOrEmpty, promptLines, wantsMessage }
