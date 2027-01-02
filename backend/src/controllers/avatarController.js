// Jack's rendered look: the Day 1 photo, a master render, and the muscle × body-fat grid.
// Renders are made one per request (each takes ~10–30s), so the app drives the batch and can resume it.
const { supabase } = require('../lib/supabase')
const { imageModel, generateImage, hasKey } = require('../lib/avatar/gemini')
const { STYLES, GRID, TURNS, masterPrompt, sheetPrompt, bodyPrompt, turnPrompt } = require('../lib/avatar/prompts')

const BUCKET = 'avatar'
const PHOTO = 'day1.jpg'
const FACES = ['face1.jpg', 'face2.jpg', 'face3.jpg']
const store = () => supabase.storage.from(BUCKET)

async function readImage(path) {
  const { data, error } = await store().download(path)
  if (error) return null
  return { mime: data.type || 'image/jpeg', data: Buffer.from(await data.arrayBuffer()).toString('base64') }
}

async function signed(rows) {
  if (!rows.length) return []
  const { data } = await store().createSignedUrls(rows.map((r) => r.path), 60 * 60 * 24)
  return rows.map((r, i) => ({ kind: r.kind, muscle: r.muscle, fat: r.fat, url: data?.[i]?.signedUrl || null }))
}

const TRIAL = 'trial.jpg' // one sheet of old photos, only for trying both looks
const ROUND = ['back', 'left', 'right', 'flex'] // saved as round_<pose>.jpg; back, left and right are drawn as turn_<side>
const SIDES = Object.keys(TURNS) // turn_<side>_new.png waits for his yes, turn_<side>.png is in use

// When each file was last saved, and what that means for the next step
async function shelf() {
  const { data: files } = await store().list('')
  const at = (name) => { const f = (files || []).find((x) => x.name === name); return f ? new Date(f.updated_at || f.created_at).getTime() : 0 }
  const photos = Math.max(...[PHOTO, ...FACES].map(at)), week = Date.now() - 7 * 864e5
  return {
    photo: !!at(PHOTO), recent: at(PHOTO) > week, faces: [0, 1, 2].filter((i) => at(FACES[i])),
    round: ROUND.filter((p) => at(`round_${p}.jpg`)),
    // both only count while they are newer than the front picture they were drawn from
    turnNew: SIDES.filter((k) => at(`turn_${k}_new.png`) > at('master.png')),
    turnUsed: SIDES.every((k) => at(`turn_${k}.png`) > at('master.png')),
    turnWaiting: SIDES.some((k) => at(`turn_${k}_new.png`) > Math.max(at('master.png'), at(`turn_${k}.png`))),
    stale: !!at('master.png') && photos > at('master.png'), // photos newer than the picture
    trial: Object.keys(STYLES).filter((k) => at(TRIAL) && at(`trial_${k}.png`) > at(TRIAL)),
    styles: Object.keys(STYLES).filter((k) => at(`style_${k}.png`) > photos), // comparison pictures made from these photos
  }
}
const chosen = async () => (await supabase.from('avatar_profile').select('style').eq('id', 1).maybeSingle()).data?.style || null

async function status(req, res) {
  let model = null, keyError = null
  if (hasKey()) { try { model = await imageModel() } catch (e) { keyError = e.message } }
  const [{ data: rows }, saved, style] = await Promise.all([
    supabase.from('avatar_renders').select('kind,muscle,fat'),
    shelf(), chosen(),
  ])
  const have = new Set((rows || []).map((r) => `${r.kind}:${r.muscle}:${r.fat}`))
  const missing = [{ kind: 'master', muscle: 50, fat: 40 }, ...GRID.map((g) => ({ kind: 'body', ...g }))].filter((r) => !have.has(`${r.kind}:${r.muscle}:${r.fat}`))
  const urls = async (looks, pre) => Object.fromEntries((await signed(looks.map((k) => ({ kind: k, path: `${pre}_${k}.png` })))).map((p) => [p.kind, p.url]))
  const [styles, trial, turn] = await Promise.all([urls(saved.styles, 'style'), urls(saved.trial, 'trial'), urls(saved.turnNew.map((k) => `${k}_new`), 'turn')])
  res.json({ ...saved, style, styles, trial, turnNew: Object.fromEntries(saved.turnNew.map((k) => [k, turn[`${k}_new`]])), hasKey: hasKey(), model, keyError, done: (rows || []).length, total: GRID.length + 1, missing })
}

async function list(req, res) {
  const [{ data, error }, style] = await Promise.all([supabase.from('avatar_renders').select('kind,muscle,fat,path').order('kind'), chosen()])
  if (error) return res.status(500).json({ error: error.message })
  const sides = (await shelf()).turnUsed ? await signed(SIDES.map((k) => ({ kind: k, path: `turn_${k}.png` }))) : []
  // style: where his shoulders, waist and so on sit (frontend lib/jack/pose.js)
  // turn: his back and sides, only once he has said yes to all three
  res.json({ renders: await signed(data || []), turn: sides.length ? Object.fromEntries(sides.map((p) => [p.kind, p.url])) : null, style })
}

// The full-length photo, or a face photo: `face` is 0 straight on, 1 turned left, 2 turned right. Already resized by the app.
async function photo(req, res) {
  const { mime, data, face, pose, trial } = req.body || {}
  const isFace = face !== undefined
  if (pose !== undefined && !ROUND.includes(pose)) return res.status(400).json({ error: 'Unknown pose.' })
  if (isFace && !FACES[face]) return res.status(400).json({ error: 'Face photos are 0, 1 or 2.' })
  if (!data || !/^image\//.test(mime || '')) return res.status(400).json({ error: 'Send a photo (JPEG or PNG).' })
  const { error } = await store().upload(trial ? TRIAL : pose ? `round_${pose}.jpg` : isFace ? FACES[face] : PHOTO, Buffer.from(data, 'base64'), { contentType: mime, upsert: true })
  if (error) return res.status(500).json({ error: error.message })
  if (!isFace && !pose && !trial) await supabase.from('avatar_profile').update({ photo_path: `${BUCKET}/${PHOTO}` }).eq('id', 1)
  res.status(201).json({ ok: true })
}

async function render(req, res) {
  try {
    if (!hasKey()) return res.status(400).json({ error: 'GEMINI_API_KEY is not set in Vercel yet.' })
    const { kind = 'body', muscle = 50, fat = 40 } = req.body || {}
    const ref = await readImage(PHOTO)
    if (!ref) return res.status(400).json({ error: 'Add your full-length photo first.' })
    const faces = (await Promise.all(FACES.map(readImage))).filter(Boolean)

    const style = await chosen()

    if (kind === 'style') { // one of each look per set of photos; `again` is his own tap on Redraw
      const { style: look, trial, again } = req.body, file = `${trial ? 'trial' : 'style'}_${look}.png`, saved = await shelf()
      if (!STYLES[look]) return res.status(400).json({ error: 'Pick realistic or cartoon.' })
      const sheet = trial && await readImage(TRIAL)
      if (trial && !sheet) return res.status(400).json({ error: 'Add the old photos first.' })
      if (!trial && (!saved.recent || saved.faces.length < 3)) return res.status(400).json({ error: 'Take all four photos first.' })
      if (again || !saved[trial ? 'trial' : 'styles'].includes(look)) {
        const made = trial ? await generateImage(sheetPrompt(look), [sheet]) : await generateImage(masterPrompt(faces.length, look), [ref, ...faces])
        if (again) await store().copy(file, `old_${Date.now()}_${file}`) // in case the last one was better
        const { error } = await store().upload(file, Buffer.from(made.data, 'base64'), { contentType: made.mime, upsert: true })
        if (error) throw new Error(error.message)
      }
      return res.json({ ok: true })
    }

    if (kind === 'turn') { // one of each side per front picture; `again` is his own tap on Redraw
      const { side, again } = req.body, file = `turn_${side}_new.png`
      if (!TURNS[side]) return res.status(400).json({ error: 'Pick back, left or right.' })
      const [front, seen, saved] = await Promise.all([readImage('master.png'), readImage(`round_${side}.jpg`), shelf()])
      if (!front) return res.status(400).json({ error: 'Choose your Jack first.' })
      if (!seen) return res.status(400).json({ error: `Take the ${side === 'back' ? 'back' : `${side} side`} photo first.` })
      if (again || !saved.turnNew.includes(side)) {
        const made = await generateImage(turnPrompt(side, style || undefined), [front, seen])
        if (again) await store().copy(file, `old_${Date.now()}_${file}`)
        const { error } = await store().upload(file, Buffer.from(made.data, 'base64'), { contentType: made.mime, upsert: true })
        if (error) throw new Error(error.message)
      }
      return res.json({ ok: true })
    }

    let img
    if (kind === 'master') img = await generateImage(masterPrompt(faces.length, style || undefined), [ref, ...faces])
    else {
      const master = await readImage('master.png')
      if (!master) return res.status(400).json({ error: 'Make the master render first.' })
      img = await generateImage(bodyPrompt(muscle, fat, faces.length, style || undefined), [master, ref, ...faces])
    }
    const path = kind === 'master' ? 'master.png' : `body_m${muscle}_f${fat}.png`
    const up = await store().upload(path, Buffer.from(img.data, 'base64'), { contentType: img.mime, upsert: true })
    if (up.error) throw new Error(up.error.message)
    const { error } = await supabase.from('avatar_renders').upsert({ kind, muscle: kind === 'master' ? 50 : muscle, fat: kind === 'master' ? 40 : fat, path, model: img.model }, { onConflict: 'user_id,kind,muscle,fat' })
    if (error) throw new Error(error.message)
    const [one] = await signed([{ kind, muscle, fat, path }])
    res.json({ ok: true, ...one })
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}

// Keep one of the two comparison pictures: it becomes the master that the 16 bodies copy
async function choose(req, res) {
  const look = req.body?.style
  const pic = STYLES[look] && await readImage(`${req.body.trial ? 'trial' : 'style'}_${look}.png`)
  if (!pic) return res.status(400).json({ error: 'Make the comparison first.' })
  const up = await store().upload('master.png', Buffer.from(pic.data, 'base64'), { contentType: pic.mime, upsert: true })
  const row = up.error ? up : await supabase.from('avatar_renders').upsert({ kind: 'master', muscle: 50, fat: 40, path: 'master.png' }, { onConflict: 'user_id,kind,muscle,fat' })
  const { error } = row.error ? row : await supabase.from('avatar_profile').update({ style: look }).eq('id', 1)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ ok: true })
}

// He has seen his back and sides and wants them: from now on GET /api/avatar hands them out
async function useTurn(req, res) {
  const pics = (await shelf()).turnNew.length === SIDES.length ? await Promise.all(SIDES.map((k) => readImage(`turn_${k}_new.png`))) : []
  if (!pics.length || pics.some((p) => !p)) return res.status(400).json({ error: 'Draw all three first.' })
  const saved = await Promise.all(pics.map((p, i) => store().upload(`turn_${SIDES[i]}.png`, Buffer.from(p.data, 'base64'), { contentType: p.mime, upsert: true })))
  const bad = saved.find((s) => s.error)
  if (bad) return res.status(500).json({ error: bad.error.message })
  res.json({ ok: true })
}

module.exports = { status, list, photo, render, choose, useTurn }
