// Ask Jack: short coaching replies built on today's real logs. Nothing said here is stored on the server.
const { generateText } = require('../lib/ai')
const { answersOrEmpty, promptLines } = require('../lib/profile')
const { scoreDay, loadDays } = require('../lib/story/score')
const { planFor } = require('../lib/rotation')
const { istDateStr, istDayRange } = require('../lib/time')

const RULES = `You are Jack, the coach inside a personal app called Life OS. You talk to the one person who uses it.
Voice: tough love unless their coaching tone below says otherwise. Direct, warm underneath, never insulting, no shame. Talk to them as "you".
Length: one to three short sentences, 45 words at most. Plain text: no lists, no markdown, no emoji.
Always end with one clear thing to do now. Use their real logs below and never invent numbers, results or plans.

FIXED RULES, whatever they ask:
- Pain or injury: that exercise stops now. Never suggest training through pain, and never tell them to be tougher about it. Offer only pain-free work, and say to get it checked by a doctor or physio.
- Chest pain, fainting or trouble breathing: stop, and call 112.
- Short on time or energy: make the session smaller instead of skipping it. Keep the most important exercises from today's plan. If they are ill or badly short of sleep, rest is the right call.
- Food: keep to the plan they agreed. Swap like for like from the swaps listed below. Never set a calorie target, suggest skipping meals, or recommend pills, fat burners or other supplements.
- A missed day: no guilt and no making up for it. Just the next step.
- If they sound hopeless, or hint at hurting themselves: drop the tough voice completely. Be kind, take it seriously, ask them to reach someone they trust now, and give Tele-MANAS, free and open day and night in India, on 14416, or 112 in an emergency. The length limit does not apply.
- Anything needing a doctor, lawyer or accountant: say so simply.`

const clip = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
const names = (v, count, n) => (Array.isArray(v) ? v.slice(0, count).map((x) => clip(x, n)).filter(Boolean) : [])

// The day as Jack sees it
function dayLines(s, context, plan) {
  const exercises = names(context.exercises, 12, 60), swaps = names(context.swaps, 6, 160)
  return [
    `Time now in India: ${new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(11, 16)}, ${new Date().toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' })}.`,
    `${plan === 'Rest' ? 'Today is a rest day: the gym is closed on Sundays' : `The session for today: ${plan}. They choose which days they train`}${exercises.length ? ` (${exercises.join(', ')})` : ''}.`,
    `Trained today: ${s.trained ? `yes, ${s.session}` : 'not yet'}.`,
    `Food logged today: ${s.meals} meals, ${s.protein} g protein, ${s.calories} kcal.`,
    `Morning check-in: ${s.morning ? `done, mood ${s.mood}/5, energy ${s.energy}/5${s.priorities.length ? `, moves: ${s.priorities.join('; ')}` : ''}` : 'not done'}. Evening check-in: ${s.evening ? 'done' : 'not done'}.`,
    swaps.length && `Meal swaps that fit the plan: ${swaps.join('; ')}.`,
  ].filter(Boolean).join('\n')
}

// Claude needs turns that start with the person and alternate
function turns(history, message) {
  const out = []
  for (const h of (Array.isArray(history) ? history : []).slice(-10)) {
    const role = h?.from === 'jack' ? 'assistant' : 'user', content = clip(h?.text, 600)
    if (!content || (!out.length && role === 'assistant')) continue
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += `\n${content}`
    else out.push({ role, content })
  }
  if (out.length && out[out.length - 1].role === 'user') out.pop() // a question that never got its answer
  return [...out, { role: 'user', content: message }]
}

async function chat(req, res) {
  const message = clip(req.body?.message, 600)
  if (!message) return res.status(400).json({ error: 'Say something first.' })
  try {
    const today = istDateStr()
    const [days, about, plan] = await Promise.all([loadDays(istDayRange(today).start), answersOrEmpty().then(promptLines), planFor(today)])
    const system = [RULES, about && `WHAT THEY TOLD YOU ABOUT THEMSELVES:\n${about}`, `TODAY:\n${dayLines(scoreDay(days[today] || {}), req.body.context || {}, plan)}`].filter(Boolean).join('\n\n')
    const reply = await generateText({ max_tokens: 1200, system, messages: turns(req.body.history, message) })
    res.json({ reply })
  } catch (err) {
    console.error('[chat]', err.message)
    res.status(502).json({ error: "Jack couldn't answer. Try again in a moment." })
  }
}

module.exports = { chat, turns, dayLines }
