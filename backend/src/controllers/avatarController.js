// Jack's rendered look: the Day 1 photo, a master render, and the muscle × body-fat grid.
// Renders are made one per request (each takes ~10–30s), so the app drives the batch and can resume it.
const { supabase } = require('../lib/supabase')
const { imageModel, generateImage, hasKey } = require('../lib/avatar/gemini')
const { GRID, masterPrompt, bodyPrompt } = require('../lib/avatar/prompts')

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

async function status(req, res) {
  let model = null, keyError = null
  if (hasKey()) { try { model = await imageModel() } catch (e) { keyError = e.message } }
  const [{ data: rows }, { data: files }] = await Promise.all([
    supabase.from('avatar_renders').select('kind,muscle,fat'),
    store().list(''),
  ])
  const have = new Set((rows || []).map((r) => `${r.kind}:${r.muscle}:${r.fat}`))
  const missing = [{ kind: 'master', muscle: 50, fat: 40 }, ...GRID.map((g) => ({ kind: 'body', ...g }))].filter((r) => !have.has(`${r.kind}:${r.muscle}:${r.fat}`))
  const at = (name) => { const f = (files || []).find((x) => x.name === name); return f ? new Date(f.updated_at || f.created_at).getTime() : 0 }
  const master = at('master.png')
  res.json({ recent: at(PHOTO) > Date.now() - 30 * 864e5, stale: !!master && [PHOTO, ...FACES].some((n) => at(n) > master), // stale: photos newer than the picture
    hasKey: hasKey(), model, keyError, photo: (files || []).some((f) => f.name === PHOTO), faces: [0, 1, 2].filter((i) => (files || []).some((f) => f.name === FACES[i])), done: (rows || []).length, total: GRID.length + 1, missing })
}

async function list(req, res) {
  const { data, error } = await supabase.from('avatar_renders').select('kind,muscle,fat,path').order('kind')
  if (error) return res.status(500).json({ error: error.message })
  res.json({ renders: await signed(data || []) })
}

// The full-length photo, or a face photo: `face` is 0 straight on, 1 turned left, 2 turned right. Already resized by the app.
async function photo(req, res) {
  const { mime, data, face } = req.body || {}
  const isFace = face !== undefined
  if (isFace && !FACES[face]) return res.status(400).json({ error: 'Face photos are 0, 1 or 2.' })
  if (!data || !/^image\//.test(mime || '')) return res.status(400).json({ error: 'Send a photo (JPEG or PNG).' })
  const { error } = await store().upload(isFace ? FACES[face] : PHOTO, Buffer.from(data, 'base64'), { contentType: mime, upsert: true })
  if (error) return res.status(500).json({ error: error.message })
  if (!isFace) await supabase.from('avatar_profile').update({ photo_path: `${BUCKET}/${PHOTO}` }).eq('id', 1)
  res.status(201).json({ ok: true })
}

async function render(req, res) {
  try {
    if (!hasKey()) return res.status(400).json({ error: 'GEMINI_API_KEY is not set in Vercel yet.' })
    const { kind = 'body', muscle = 50, fat = 40 } = req.body || {}
    const ref = await readImage(PHOTO)
    if (!ref) return res.status(400).json({ error: 'Add your full-length photo first.' })
    const faces = (await Promise.all(FACES.map(readImage))).filter(Boolean)

    let img
    if (kind === 'master') img = await generateImage(masterPrompt(faces.length), [ref, ...faces])
    else {
      const master = await readImage('master.png')
      if (!master) return res.status(400).json({ error: 'Make the master render first.' })
      img = await generateImage(bodyPrompt(muscle, fat, faces.length), [master, ref, ...faces])
    }
    const path = kind === 'master' ? 'master.png' : `body_m${muscle}_f${fat}.png`
    const up = await store().upload(path, Buffer.from(img.data, 'base64'), { contentType: img.mime, upsert: true })
    if (up.error) throw new Error(up.error.message)
    const { error } = await supabase.from('avatar_renders').upsert({ kind, muscle: kind === 'master' ? 50 : muscle, fat: kind === 'master' ? 40 : fat, path, model: img.model }, { onConflict: 'kind,muscle,fat' })
    if (error) throw new Error(error.message)
    const [one] = await signed([{ kind, muscle, fat, path }])
    res.json({ ok: true, ...one })
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}

module.exports = { status, list, photo, render }
