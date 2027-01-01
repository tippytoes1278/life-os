// What he told the app about himself (get-to-know-you questions), and how the AI and messages use it.
const { supabase } = require('./supabase')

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
  return [
    list(a.goal) && `Body goal: ${list(a.goal)}${a.target ? `, goal weight ${a.target} kg` : ''}`,
    list(a.goal) === 'Build, then cut' && `The cut starts in ${list(a.cutFrom) || 'a later month'}${a.bodyFat ? `, aiming for ${a.bodyFat}% body fat` : ''}. Until then he is building: do not push him to lose weight.`,
    list(a.injury) && list(a.injury) !== 'None' && `Injury to respect: ${list(a.injury)}. Never suggest training through pain.`,
    list(a.focus) && `Main focus for the next 90 days: ${list(a.focus)}`,
    a.win && `What success looks like to him: "${String(a.win).slice(0, 300)}"`,
    list(a.slip) && `What usually knocks him off track: ${list(a.slip)}`,
    list(a.style) && `Coaching tone he asked for: ${list(a.style)}. Tough means direct, never insulting.`,
    list(a.miss) && `After a missed day he wants: ${list(a.miss)}`,
    heavy(a) && 'The last two weeks were heavy for him: keep what you ask of him small.',
    a.note && `He also said: "${String(a.note).slice(0, 300)}"`,
  ].filter(Boolean).join('\n')
}

// Which scheduled messages he wants. No answer = both, as before.
function wantsMessage(a, moment, gapDays) {
  const when = Array.isArray(a.when) ? a.when : []
  if (!when.length || when.includes(moment)) return true
  return when.includes('Only if I go quiet') && gapDays >= 2
}

module.exports = { getProfile, answersOrEmpty, promptLines, wantsMessage }
