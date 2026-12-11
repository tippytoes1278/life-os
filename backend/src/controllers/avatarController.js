// Jack's rendered look: the Day 1 photo, a master render, and the muscle × body-fat grid.
// Renders are made one per request (each takes ~10–30s), so the app drives the batch and can resume it.
const { supabase } = require('../lib/supabase')
const { imageModel, generateImage, hasKey } = require('../lib/avatar/gemini')
const { GRID, masterPrompt, bodyPrompt } = require('../lib/avatar/prompts')

const BUCKET = 'avatar'
const PHOTO = 'day1.jpg'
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
    store().list('', { search: PHOTO }),
  ])
  const have = new Set((rows || []).map((r) => `${r.kind}:${r.muscle}:${r.fat}`))
  const missing = [{ kind: 'master', muscle: 50, fat: 40 }, ...GRID.map((g) => ({ kind: 'body', ...g }))].filter((r) => !have.has(`${r.kind}:${r.muscle}:${r.fat}`))
  res.json({ hasKey: hasKey(), model, keyError, photo: (files || []).some((f) => f.name === PHOTO), done: (rows || []).length, total: GRID.length + 1, missing })
}

async function list(req, res) {
  const { data, error } = await supabase.from('avatar_renders').select('kind,muscle,fat,path').order('kind')
  if (error) return res.status(500).json({ error: error.message })
  res.json({ renders: await signed(data || []) })
}

// Day 1 photo, sent by the app already resized to ~1024px
async function photo(req, res) {
  const { mime, data } = req.body || {}
  if (!data || !/^image\//.test(mime || '')) return res.status(400).json({ error: 'Send a photo (JPEG or PNG).' })
  const { error } = await store().upload(PHOTO, Buffer.from(data, 'base64'), { contentType: mime, upsert: true })
  if (error) return res.status(500).json({ error: error.message })
  await supabase.from('avatar_profile').update({ photo_path: `${BUCKET}/${PHOTO}` }).eq('id', 1)
  res.status(201).json({ ok: true })
}

async function render(req, res) {
  try {
    if (!hasKey()) return res.status(400).json({ error: 'GEMINI_API_KEY is not set in Vercel yet.' })
    const { kind = 'body', muscle = 50, fat = 40 } = req.body || {}
    const ref = await readImage(PHOTO)
    if (!ref) return res.status(400).json({ error: 'Add your Day 1 photo first.' })

    let img
    if (kind === 'master') img = await generateImage(masterPrompt(), [ref])
    else {
      const master = await readImage('master.png')
      if (!master) return res.status(400).json({ error: 'Make the master render first.' })
      img = await generateImage(bodyPrompt(muscle, fat), [master, ref])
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
