// Writes one chapter of Jack's story per day from real process data.
const { generateText, jsonFrom } = require('../ai')

// Who Jack is when the plan has no story background of its own. A person's own background is private: it lives in
// personal_plan.story.hero, never here.
const HERO = `THE HERO: Jack. He is the avatar of the real person reading this, so the story mirrors his real life.
Nothing is known yet about his work, family, past or struggles: never invent them. Build the plot only from the data and answers you are given.
His enemies are internal: distraction, doubt, and the day that gets away from him.`

// area: a person's own third area, { label, acts }. Without one the track is the owner's business.
const storyBible = ({ hero = HERO, area }) => `You are the narrator of "JACK — The Inside", a serialized, never-ending story told one short chapter per day.

${hero}

THREE TRACKS that grow with his REAL actions yesterday: GYM (training, eating enough), ${area ? `${area.label.toUpperCase()} (three daily steps: ${area.acts.join('; ')})` : 'BUSINESS (clear priorities, wins, handing work off)'},
LIFESTYLE (morning check-in, evening shutdown before 9:45pm).

RULES:
- Base the plot strictly on YESTERDAY's data you are given. Did it → a gain in the story. Missed it → a setback in the story.
- Setbacks are never humiliating and never erase progress. They are plot: a rival gains ground, a machine jams, fog rolls in.
- A return after days away is a COMEBACK arc — the best kind of chapter. Never scold.
- If the user listed real priorities or wins, weave them in as Jack's (lightly, no invented facts about real people or money).
- Tone: cinematic, grounded, like a sports/founder documentary. Some humour. Second person is NOT used — always "Jack".
- 120–180 words. Short paragraphs. End on a hook.
- Continuity: build on the recent chapters' threads.

Respond ONLY with JSON: {"title":"3-6 words","body":"...","mission":"one line: today's concrete mission, using the next session in his plan"}`

function describe(s, area) {
  if (!s) return 'No data at all yesterday (they did not show up).'
  return [
    `Gym ${s.gym}/3 — trained: ${s.trained ? 'yes' : 'no'}, meals logged: ${s.meals}, protein: ${s.protein}g`,
    area ? `${area.label} ${s.business}/3 — steps done: ${(s.area || []).map((i) => area.acts[i]).join('; ') || 'none'}. Moves they planned: ${s.priorities.join('; ') || 'none'}, wins: ${s.wins.join('; ') || 'none logged'}`
      : `Business ${s.business}/3 — priorities: ${s.priorities.join('; ') || 'none set'}, wins: ${s.wins.join('; ') || 'none logged'}, day rating: ${s.day_rating ?? 'n/a'}/10`,
    `Lifestyle ${s.lifestyle}/3 — morning check-in: ${s.morning ? 'yes' : 'no'}, evening shutdown: ${s.evening ? `yes at ${s.evening_at}` : 'no'}, on time (≤21:45): ${s.shutdownOnTime ? 'yes' : 'no'}`,
    `Energy ${s.energy ?? 'n/a'}/5, mood ${s.mood ?? 'n/a'}/5`,
  ].join('\n')
}

async function writeChapter({ episode, yesterday, gapDays, avatar, recent, todayDate, plan, about, story = {} }) {
  const levels = Object.entries(avatar.tracks).map(([t, v]) => `${t === 'business' && story.area ? story.area.label : t}: level ${v.level}, form ${v.form}%`).join(', ')
  const prompt = [
    `Episode ${episode} (Season 1). Today is ${todayDate}; the next session in his plan: ${plan}${plan === 'Rest' ? ' (the gym is closed today)' : ', if he trains today (he picks his days)'}${story.daily ? ` + ${story.daily}` : ''}.`,
    gapDays && gapDays > 2 ? `COMEBACK: he was away for ${gapDays} days and is back.` : '',
    `Avatar now — ${levels}.`,
    about ? `WHAT HE TOLD US ABOUT HIMSELF (let it shape Jack's struggles, the tone and the mission; do not quote it or reveal private details):\n${about}` : '',
    `YESTERDAY:\n${describe(yesterday, story.area)}`,
    recent.length ? `RECENT CHAPTERS (oldest first):\n${recent.map((c) => `#${c.episode} ${c.title}: ${c.body.slice(0, 280)}…`).join('\n')}` : 'This is the FIRST chapter: introduce Jack, his world and the storm.',
  ].filter(Boolean).join('\n\n')

  try {
    const text = await generateText({ max_tokens: 1500, system: storyBible(story), messages: [{ role: 'user', content: prompt }] })
    const ch = jsonFrom(text)
    if (!ch.title || !ch.body) throw new Error('chapter missing title or body')
    return ch
  } catch (err) {
    console.error('[narrator] falling back to a plain chapter:', err.message)
    return fallbackChapter({ yesterday, plan, story })
  }
}

// If the AI is unavailable, still give a short, honest chapter built from the real data
function fallbackChapter({ yesterday: s, plan, story }) {
  const lines = !s
    ? [`${story.place || 'The house'} was quiet yesterday. No logs, no noise.`, 'Jack unlocks the door anyway. Every comeback starts with turning on one light.']
    : [
        s.trained ? 'Yesterday Jack trained. His shoulders still remember it.' : 'Yesterday the gym waited. Jack knows it is still there.',
        s.wins.length ? `On the floor, a win: ${s.wins[0]}.` : s.priorities.length ? `On the bench, the list: ${s.priorities.slice(0, 2).join(', ')}.` : 'The ledger had no wins written in it. Today it gets one.',
        s.shutdownOnTime ? 'He switched the lights off on time. The morning feels clearer for it.' : 'The lights stayed on late. The fog is thicker this morning, but it lifts with the first task.',
      ]
  return { title: s ? 'The Bench at Dawn' : 'One Light On', body: lines.join('\n\n'), mission: `${plan}${story.daily ? ` + ${story.daily}` : ''}. Protein at every meal. Phone down by 9:45.` }
}

module.exports = { writeChapter }
