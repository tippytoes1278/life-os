// Writes one chapter of Jack's story per day from real process data.
const { generateText, jsonFrom } = require('../ai')

// Sun..Sat, matches todayPlanId() in frontend workoutTemplates.js (Saturday HIIT starts 23 Jan 2027)
const planFor = (date) => ['Rest', 'Upper: heavy', 'Lower: quads', 'Easy cardio', 'Upper: width', 'Lower: glutes',
  date >= '2027-01-23' ? 'HIIT' : 'Easy cardio'][new Date(`${date}T12:00:00Z`).getUTCDay()]

const STORY_BIBLE = `You are the narrator of "JACK — The Inside", a serialized, never-ending story told one short chapter per day.

THE HERO: Jack, 32, from Agra. He is the avatar of the real person reading this, so the story mirrors his real life.
Jack runs his family's footwear workshop (200 workers, big clients) through a storm: debts, slow people, money pressure.
He is reviving his own brand, Rebel, whose belief is "The good stuff was always inside."
He is rebuilding his body (lean, strong, 6am training) and his mind (5am wake-ups, phone down by 9:45pm, calm decisions).
His strengths: sharp instincts, attack mode on problems, builder. His enemies are internal: overthinking, late-night scrolling,
carrying everyone else's work, letting food and training slide when stressed.

THREE TRACKS that grow with his REAL actions yesterday: GYM (training, eating enough), BUSINESS (clear priorities, wins, handing work off),
LIFESTYLE (morning check-in, evening shutdown before 9:45pm).

RULES:
- Base the plot strictly on YESTERDAY's data you are given. Did it → a gain in the story. Missed it → a setback in the story.
- Setbacks are never humiliating and never erase progress. They are plot: a rival gains ground, a machine jams, fog rolls in.
- A return after days away is a COMEBACK arc — the best kind of chapter. Never scold.
- If the user listed real priorities or wins, weave them in as Jack's (lightly, no invented facts about real people or money).
- Tone: cinematic, grounded, like a sports/founder documentary. Some humour. Second person is NOT used — always "Jack".
- 120–180 words. Short paragraphs. End on a hook.
- Continuity: build on the recent chapters' threads.

Respond ONLY with JSON: {"title":"3-6 words","body":"...","mission":"one line: today's concrete mission, using today's planned workout"}`

function describe(s) {
  if (!s) return 'No data at all yesterday (he did not show up).'
  return [
    `Gym ${s.gym}/3 — trained: ${s.trained ? 'yes' : 'no'}, meals logged: ${s.meals}, protein: ${s.protein}g`,
    `Business ${s.business}/3 — priorities: ${s.priorities.join('; ') || 'none set'}, wins: ${s.wins.join('; ') || 'none logged'}, day rating: ${s.day_rating ?? 'n/a'}/10`,
    `Lifestyle ${s.lifestyle}/3 — morning check-in: ${s.morning ? 'yes' : 'no'}, evening shutdown: ${s.evening ? `yes at ${s.evening_at}` : 'no'}, on time (≤21:45): ${s.shutdownOnTime ? 'yes' : 'no'}`,
    `Energy ${s.energy ?? 'n/a'}/5, mood ${s.mood ?? 'n/a'}/5`,
  ].join('\n')
}

async function writeChapter({ episode, yesterday, gapDays, avatar, recent, todayDate, about }) {
  const levels = Object.entries(avatar.tracks).map(([t, v]) => `${t}: level ${v.level}, form ${v.form}%`).join(', ')
  const prompt = [
    `Episode ${episode} (Season 1). Today is ${todayDate}; today's planned training: ${planFor(todayDate)} + 15 min mobility.`,
    gapDays && gapDays > 2 ? `COMEBACK: he was away for ${gapDays} days and is back.` : '',
    `Avatar now — ${levels}.`,
    about ? `WHAT HE TOLD US ABOUT HIMSELF (let it shape Jack's struggles, the tone and the mission; do not quote it or reveal private details):\n${about}` : '',
    `YESTERDAY:\n${describe(yesterday)}`,
    recent.length ? `RECENT CHAPTERS (oldest first):\n${recent.map((c) => `#${c.episode} ${c.title}: ${c.body.slice(0, 280)}…`).join('\n')}` : 'This is the FIRST chapter: introduce Jack, his world and the storm.',
  ].filter(Boolean).join('\n\n')

  try {
    const text = await generateText({ max_tokens: 1500, system: STORY_BIBLE, messages: [{ role: 'user', content: prompt }] })
    const ch = jsonFrom(text)
    if (!ch.title || !ch.body) throw new Error('chapter missing title or body')
    return ch
  } catch (err) {
    console.error('[narrator] falling back to a plain chapter:', err.message)
    return fallbackChapter({ yesterday, todayDate })
  }
}

// If the AI is unavailable, still give a short, honest chapter built from the real data
function fallbackChapter({ yesterday: s, todayDate }) {
  const plan = planFor(todayDate)
  const lines = !s
    ? ['The workshop was quiet yesterday. No logs, no noise.', 'Jack unlocks the door anyway. Every comeback starts with turning on one light.']
    : [
        s.trained ? 'Yesterday Jack trained. His shoulders still remember it.' : 'Yesterday the gym waited. Jack knows it is still there.',
        s.wins.length ? `On the floor, a win: ${s.wins[0]}.` : s.priorities.length ? `On the bench, the list: ${s.priorities.slice(0, 2).join(', ')}.` : 'The ledger had no wins written in it. Today it gets one.',
        s.shutdownOnTime ? 'He switched the lights off on time. The morning feels clearer for it.' : 'The lights stayed on late. The fog is thicker this morning, but it lifts with the first task.',
      ]
  return { title: s ? 'The Bench at Dawn' : 'One Light On', body: lines.join('\n\n'), mission: `${plan} + 15 min mobility. Protein at every meal. Phone down by 9:45.` }
}

module.exports = { writeChapter, planFor }
