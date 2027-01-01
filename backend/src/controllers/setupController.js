// Setting yourself up: answers in, a draft plan out, and one yes that puts it live. The fixed limits run at every step.
const { supabase, admin, currentUser } = require('../lib/supabase')
const { getPlan, forgetPlan, forScreen } = require('../lib/plan')
const { getProfile } = require('../lib/profile')
const { clean, limit, numbers, holds, noNumbers, MINDS } = require('../lib/setup/limits')
const { buildPlan } = require('../lib/setup/build')
const { writeContent, writeRecipe } = require('../lib/setup/jack')
const { istDateStr } = require('../lib/time')

const TRIES = 8 // drafts a day, each one costs money
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data }
const no = (status, error, more) => Object.assign(new Error(error), { status, body: { error, ...more } })
const route = (fn) => async (req, res) => {
  try { res.json(await fn(req)) } catch (e) {
    if (e.status || e.plain) return res.status(e.status || 400).json(e.body || { error: e.message })
    console.error('[setup]', e.message)
    res.status(500).json({ error: 'That didn’t save. Try again in a moment.' })
  }
}

const myDraft = () => supabase.from('plan_drafts').select('*').maybeSingle().then(ok)
const keepDraft = (row) => admin.from('plan_drafts').upsert({ user_id: currentUser().id, open: true, updated_at: new Date().toISOString(), ...row }, { onConflict: 'user_id' }).select().single().then(ok)
// A new id each time, so a screen showing an older draft can't approve this one
const newDraft = (answers, content, more) => keepDraft({ id: crypto.randomUUID(), answers, content, ...more })
const shown = (d) => ({ id: d.id, plan: forScreen(buildPlan(d.answers, d.content)), answers: d.answers, by: d.content.by, numbers: noNumbers(d.answers) ? null : numbers(d.answers) })

const state = route(async () => {
  const [profile, draft, plan, history] = await Promise.all([getProfile(), myDraft(), getPlan({ fresh: true }), supabase.from('plan_history').select('id', { head: true, count: 'exact' })])
  if (history.error) throw new Error(history.error.message)
  return { answers: profile.answers.setup ? profile.answers : null, live: !!plan.content, undo: history.count > 0, draft: draft?.open ? shown(draft) : null }
})

const check = route(async (req) => { const a = clean(req.body?.answers); return { limit: limit(a), numbers: noNumbers(a) ? null : numbers(a), holds: holds(a) } })

const draft = route(async (req) => {
  const a = clean(req.body?.answers), over = limit(a)
  if (over) throw no(422, over.title, { limit: over })
  const was = await myDraft(), day = istDateStr(), tries = was?.day === day ? was.tries : 0
  if (tries >= TRIES) throw no(429, 'Jack has written a lot of plans for you today. Come back tomorrow, or start the last one.')
  await keepDraft({ day, tries: tries + 1, ...(!was && { answers: a, open: false }) }) // counted before the work, so many at once can't slip past
  return shown(await newDraft(a, await writeContent(a)))
})

async function goLive(answers, content, from, habit) {
  const { id } = currentUser(), plan = buildPlan(answers, content)
  const saved = ok(await admin.rpc('save_plan', { who: id, new_plan: plan, new_answers: answers, from_draft: from, habit }))
  forgetPlan(id)
  if (!saved) throw no(409, 'That plan changed. Look at the newest one.')
  if (!noNumbers(answers)) ok(await admin.from('avatar_profile').update({ baseline_weight: answers.now }).eq('user_id', id).is('baseline_weight', null))
  return { plan: forScreen(await getPlan({ fresh: true })), answers } // as stored, so the phone sees no difference later
}

const approve = route(async (req) => {
  const d = await myDraft()
  if (!d?.open || d.id !== req.body?.id) throw no(409, 'That plan changed. Look at the newest one.')
  const a = clean(d.answers)
  return goLive(a, d.content, d.id, MINDS[a.mind])
})

// A doctor's or a parent's yes: lets the part that was waiting into the plan
const said = route(async (req) => {
  const key = { doctor: 'doctorOk', parent: 'parentOk' }[req.body?.who]
  if (!key) throw no(400, 'Who said yes?')
  const [d, plan, profile] = await Promise.all([myDraft(), getPlan({ fresh: true }), getProfile()])
  const live = plan.content && profile.answers.setup ? await goLive(clean({ ...profile.answers, [key]: true }), plan.content, null, null) : null
  const open = d?.open ? shown(await newDraft(clean({ ...d.answers, [key]: true }), d.content)) : null
  if (!live && !open) throw no(409, 'There is no plan yet.')
  return { ...live, draft: open }
})

const undo = route(async () => {
  const { id } = currentUser(), done = ok(await admin.rpc('undo_plan', { who: id }))
  forgetPlan(id)
  if (!done) throw no(409, 'Nothing to undo.')
  return { plan: forScreen(await getPlan({ fresh: true })) }
})

// The full recipe for a meal in this person's plan or open draft. Written once, then kept beside the plan.
async function recipeFor(name, draftFirst) {
  const plan = await getPlan({ fresh: true }), key = typeof name === 'string' ? name : ''
  const own = Object.hasOwn(plan.portions, key) && plan.portions[key]
  if (!own?.items || draftFirst) {
    const d = await myDraft(), p = d?.open ? buildPlan(d.answers, d.content) : null
    if (p && Object.hasOwn(p.recipes, key)) return { name: key, ...p.recipes[key], items: p.portions[key].items }
    if (!own?.items) throw no(404, 'That meal isn’t in your plan.')
  }
  const now = JSON.stringify(own.items), kept = plan.recipes?.[key]
  if (kept && (plan.content || kept.for === now)) return { name: key, minutes: kept.minutes, steps: kept.steps, items: own.items }
  const { answers } = await getProfile(), made = await writeRecipe(key, own.items, [].concat(answers.diet || []).join(', '))
  const { id } = currentUser(), row = ok(await admin.from('personal_plan').select('plan').eq('user_id', id).eq('id', 1).single())
  ok(await admin.from('personal_plan').update({ plan: { ...row.plan, recipes: { ...row.plan.recipes, [key]: { ...made, for: now } } } }).eq('user_id', id).eq('id', 1))
  forgetPlan(id)
  return { name: key, ...made, items: own.items }
}
const recipe = route((req) => recipeFor(req.query.meal, !!req.query.draft))

// The third area: today's steps and the last seven days
const area = route(async () => {
  const today = istDateStr(), from = istDateStr(new Date(Date.now() - 6 * 864e5))
  const rows = ok(await supabase.from('area_logs').select('day,done').gte('day', from).order('day'))
  return { today: rows.find((r) => r.day === today)?.done || [], week: rows }
})
const tickArea = route(async (req) => {
  const done = [...new Set(Array.isArray(req.body?.done) ? req.body.done : [])].filter((i) => [0, 1, 2].includes(i)).sort()
  ok(await supabase.from('area_logs').upsert({ user_id: currentUser().id, day: istDateStr(), done }, { onConflict: 'user_id,day' }))
  return { today: done }
})

module.exports = { state, check, draft, approve, said, undo, recipe, area, tickArea, recipeFor, newDraft, myDraft }
