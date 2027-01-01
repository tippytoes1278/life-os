// Gemini image generation over plain REST (no SDK). Picks the best image model the key can use,
// unless GEMINI_IMAGE_MODEL pins one.
const BASE = 'https://generativelanguage.googleapis.com/v1beta'
const key = () => process.env.GEMINI_API_KEY
const { admin, currentUser } = require('../supabase')

let cachedModel = null

async function imageModel() {
  if (process.env.GEMINI_IMAGE_MODEL) return process.env.GEMINI_IMAGE_MODEL
  if (cachedModel) return cachedModel
  const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': key() } })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error?.message || `Gemini key check failed (${r.status})`)
  const names = (j.models || [])
    .filter((m) => /image/i.test(m.name) && !/imagen/i.test(m.name) && (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
  // Prefer pro over flash, newest-looking version first
  const score = (n) => (/pro/.test(n) ? 100 : 0) + (/preview/.test(n) ? -1 : 0) + Number((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]) * 10
  names.sort((a, b) => score(b) - score(a))
  if (!names.length) throw new Error('This Gemini key has no image model available.')
  cachedModel = names[0]
  return cachedModel
}

// images: [{ mime, data(base64) }]. Returns { mime, data } of the first image in the reply.
async function generateImage(prompt, images = [], aspectRatio = '2:3') {
  // Each picture costs the owner money, so everyone else has an allowance (members.pictures_left)
  const { data: allowed, error } = await admin.rpc('take_picture', { who: currentUser().id })
  if (error) throw new Error(error.message)
  if (!allowed) throw new Error('Pictures of Jack are not switched on for your account yet.')
  const model = await imageModel()
  const body = {
    contents: [{ parts: [{ text: prompt }, ...images.map((i) => ({ inline_data: { mime_type: i.mime, data: i.data } }))] }],
    generationConfig: { responseModalities: ['IMAGE', 'TEXT'], imageConfig: { aspectRatio } },
  }
  const r = await fetch(`${BASE}/models/${model}:generateContent`, {
    method: 'POST', headers: { 'x-goog-api-key': key(), 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error?.message || `Gemini error ${r.status}`)
  const parts = j.candidates?.[0]?.content?.parts || []
  const img = parts.map((p) => p.inlineData || p.inline_data).find(Boolean)
  if (!img) throw new Error(parts.find((p) => p.text)?.text || j.candidates?.[0]?.finishReason || 'No image came back. Try again.')
  return { mime: img.mimeType || img.mime_type || 'image/png', data: img.data, model }
}

module.exports = { imageModel, generateImage, hasKey: () => !!key() }
