// Ask Jack: short coaching replies built on today's real logs. He can also open a recipe or suggest a change to the plan,
// which waits for the person's tap. What is said here is not stored on the server.
const { generateText, jsonFrom } = require('../lib/ai')
const { getProfile, promptLines } = require('../lib/profile')
const { scoreDay, loadDays } = require('../lib/story/score')
const { planFor } = require('../lib/rotation')
const { getPlan } = require('../lib/plan')
const { noNumbers } = require('../lib/setup/limits')
const { planRules } = require('../lib/setup/chatRules')
const { applyChange } = require('../lib/setup/change')
const { recipeFor, newDraft } = require('./setupController')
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
function dayLines(s, context, plan, quiet = false) {
  const exercises = names(context.exercises, 12, 60), swaps = names(context.swaps, 6, 160)
  return [
    `Time now in India: ${new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(11, 16)}, ${new Date().toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' })}.`,
    `${plan === 'Rest' ? 'Today is a rest day: the gym is closed' : `The session for today: ${plan}. They choose which days they train`}${exercises.length ? ` (${exercises.join(', ')})` : ''}.`,
    `Trained today: ${s.trained ? `yes, ${s.session}` : 'not yet'}.`,
    `Food logged today: ${s.meals} meals${quiet ? '' : `, ${s.protein} g protein, ${s.calories} kcal`}.`,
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

// His reply is JSON; if it ever isn't, the words still reach the person, without a change
function read(text) {
  try { const r = jsonFrom(text); if (typeof r.reply === 'string') return { reply: r.reply.trim(), change: r.change || null } } catch { /* plain words */ }
  return { reply: text.includes('"reply"') ? '' : text, change: null }
}
const NUMBERS = /\d[\d.,]*\s*(kcal|calories|cals?|kgs?|kilos?)\b/i

// Turns what Jack asked for into a card: a recipe, or the old and new side by side. Returns { card, reply } or { problem }.
async function cardFor(change, plan, answers) {
  if (change.kind === 'recipe') {
    try { return { card: { kind: 'recipe', recipe: await recipeFor(change.meal) } } } catch (e) { return e.status ? { problem: `"${String(change.meal).slice(0, 60)}" is not a meal in their plan. Use an exact name from the plan.` } : Promise.reject(e) }
  }
  if (!plan.content || !answers.setup) return { problem: 'You cannot change this person\u2019s plan from the chat.' }
  const r = applyChange(change, { answers, content: plan.content })
  if (r.problem) return r
  if (r.refuse) return { reply: r.refuse }
  const d = await newDraft(r.draft.answers, r.draft.content)
  return { card: { kind: 'change', id: d.id, rows: r.rows }, reply: r.reply }
}

async function chat(req, res) {
  const message = clip(req.body?.message, 600)
  if (!message) return res.status(400).json({ error: 'Say something first.' })
  try {
    const today = istDateStr()
    const [days, { answers, completed }, session, plan] = await Promise.all([loadDays(istDayRange(today).start), getProfile().catch(() => ({ answers: {} })), planFor(today), getPlan({ fresh: true })])
    const about = completed ? promptLines(answers) : '', quiet = !!answers.setup && noNumbers(answers)
    const system = [RULES, about && `WHAT THEY TOLD YOU ABOUT THEMSELVES:\n${about}`, `TODAY:\n${dayLines(scoreDay(days[today] || {}), req.body.context || {}, session, quiet)}`, planRules(plan, answers)].filter(Boolean).join('\n\n')
    const messages = turns(req.body.history, message)
    let { reply, change } = read(await generateText({ max_tokens: 4000, system, messages })), card = null
    for (let round = 0; change && round < 2; round++) {
      const r = await cardFor(change, plan, answers)
      if (!r.problem) { card = r.card || null; reply = r.reply || reply; break }
      // one chance to put it right, then he says so plainly
      const again = round ? null : read(await generateText({ max_tokens: 4000, system, messages: [...messages, { role: 'assistant', content: JSON.stringify({ reply, change }) }, { role: 'user', content: `(From the app, not the person) That change was refused: ${r.problem} Reply again in the same JSON, with a change that fits the rules, or with no change and an honest answer.` }] }))
      if (!again) { reply = 'I couldn\u2019t make that one fit your plan, so nothing changed. Tell me another way you\u2019d like it.'; break }
      ({ reply, change } = again)
    }
    if (quiet && NUMBERS.test(reply)) reply = 'I don\u2019t coach you by numbers. Eat your meals, train, sleep, and tell me how you feel.'
    res.json({ reply: reply || 'Say that once more?', card })
  } catch (err) {
    console.error('[chat]', err.message)
    res.status(502).json({ error: "Jack couldn't answer. Try again in a moment." })
  }
}

module.exports = { chat, turns, dayLines, read }
