// The common questions. Short, and true of the app as it is: change them when a feature changes.
// more: other words someone might search for. when: leave it out for people it doesn't fit.
import { account } from '../../lib/account'
import { getPlan, quiet } from '../../lib/plan'

const owner = () => !!account()?.owner, byJack = () => !!getPlan().setup || !getPlan().meals.length
const ALL = [
  { q: 'I missed a day. Did I lose anything?', a: 'No. There are no streaks, and levels never drop. Form follows your last 14 days, so it climbs back as you log.', more: 'streak skip break level form points' },
  { q: 'Why is my chapter locked?', a: 'Do your morning check-in and it opens. Do the evening one by 9:45 pm and the next chapter is open when you wake.', more: 'story unlock episode read' },
  { q: 'How do I change my plan?', a: 'Ask Jack. He shows the old and the new, and nothing changes until you tap Change it. You can undo it. For bigger changes: You, then Change my setup.', more: 'edit meal workout diet goal swap undo', when: byJack },
  { q: 'I can’t find a food', a: 'In Fuel, tap Snap a meal and check what it reads. Or tap Search food and add your own.', more: 'search log eat scan photo' },
  { q: 'Something hurts', a: 'In a session, tap Something hurts. That exercise stops, and you get a gentler one where there is one. If it keeps hurting, see a doctor or physio.', more: 'pain injury knee shoulder' },
  { q: 'Why is my food or training waiting?', a: 'Something in your setup needs a doctor’s or parent’s yes first. Tap the note on Today to see what to ask. Everything else works.', more: 'hold doctor parent health', when: () => Object.values(getPlan().setup?.hold || {}).some(Boolean) },
  { q: 'Will Jack look like me?', a: 'He starts as the standard Jack. His body still follows your food, training and sleep.', more: 'photo face avatar picture', when: () => !account()?.pictures },
  { q: 'What are Grow, Plan and Weekly?', a: 'They sit at the top of the Jack tab. Grow shows how your logs change his body. Plan lets you try habits without changing anything. Weekly is your photo and tape check.', more: 'body future photo measure tape progress', when: () => !quiet() },
  { q: 'How do I get reminders?', a: 'Open Jack and tap Turn on 5am chapters and the 9:45 nudge. If it says blocked, allow notifications for Life OS in your phone’s settings.', more: 'notification nudge alarm' },
  { q: 'How do I put it on my home screen?', a: 'On Android, open Life OS in Chrome, tap the three dots, then Add to Home screen.', more: 'install app icon phone download' },
  { q: 'Who can see what I log?', a: 'Other people on Life OS can’t. The person who runs it looks after the database. Chats and meal photos go to an AI service, so Jack can answer.', more: 'privacy private data secure' },
  { q: 'I forgot my password', a: 'Ask the person who invited you for a new password link.', more: 'login sign in account', when: () => !owner() },
]

// Questions that fit this person, narrowed to what they typed
export function questions(typed = '') {
  const words = typed.toLowerCase().split(/\s+/).filter((w) => w.length > 2), list = ALL.filter((x) => !x.when || x.when())
  return words.length ? list.filter((x) => { const all = `${x.q} ${x.a} ${x.more}`.toLowerCase(); return words.some((w) => all.includes(w)) }) : list
}
