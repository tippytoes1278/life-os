// Progress photos: private files in the person's own folder. The app gets links that stop working after a day.
const express = require('express')
const crypto = require('crypto')
const { supabase } = require('../lib/supabase')
const { bringJacks } = require('../lib/body/jackPhotos')

const router = express.Router()
const store = () => supabase.storage.from('progress')
const KINDS = ['front', 'side', 'back', 'other']

// Older photos were kept on Cloudinary, where anyone with the link could open them: move each one over when it is next seen
async function bringHome(row) {
  if (!/^https:\/\/res\.cloudinary\.com\//.test(row.photo_url)) return row
  try {
    const r = await fetch(row.photo_url, { signal: AbortSignal.timeout(20e3) }), type = r.headers.get('content-type') || ''
    if (!r.ok || !type.startsWith('image/')) return row
    const path = `${row.id}.jpg`
    const { error } = await store().upload(path, Buffer.from(await r.arrayBuffer()), { contentType: type, upsert: true })
    if (error) return row
    const { error: notSaved } = await supabase.from('progress_photos').update({ photo_url: path }).eq('id', row.id)
    return notSaved ? row : { ...row, photo_url: path }
  } catch { return row } // still shown from the old place; tried again next time
}

async function withLinks(rows) {
  const ours = rows.filter((r) => !/^https:/.test(r.photo_url))
  if (!ours.length) return rows
  const { data } = await store().createSignedUrls(ours.map((r) => r.photo_url), 60 * 60 * 24)
  const link = new Map(ours.map((r, i) => [r.id, data?.[i]?.signedUrl || null]))
  return rows.map((r) => (link.has(r.id) ? { ...r, photo_url: link.get(r.id) } : r))
}

router.get('/', async (req, res) => {
  await bringJacks()
  const { data, error } = await supabase.from('progress_photos').select('*').order('logged_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json(await withLinks(await Promise.all(data.map(bringHome))))
})

// { data: base64 JPEG, already shrunk by the app, photo_type, weight_kg }
router.post('/', async (req, res) => {
  const { data, photo_type, weight_kg } = req.body || {}
  if (!data || typeof data !== 'string' || !KINDS.includes(photo_type)) return res.status(400).json({ error: 'data and photo_type are required' })
  const id = crypto.randomUUID(), path = `${id}.jpg`
  const up = await store().upload(path, Buffer.from(data, 'base64'), { contentType: 'image/jpeg' })
  if (up.error) return res.status(500).json({ error: up.error.message })
  const { data: row, error } = await supabase.from('progress_photos').insert({ id, photo_url: path, photo_type, weight_kg: weight_kg || null }).select().single()
  if (error) { await store().remove([path]); return res.status(500).json({ error: error.message }) }
  res.status(201).json((await withLinks([row]))[0])
})

module.exports = router
