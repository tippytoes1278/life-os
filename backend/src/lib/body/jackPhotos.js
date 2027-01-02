// Photos taken for drawing Jack are progress photos too: front, left side and back also go to the person's progress
// photos, on the day they were taken. Runs whenever those are read, and copies each photo once.
const crypto = require('crypto')
const { supabase, currentUser } = require('../supabase')

const POSES = { front: 'day1.jpg', side: 'round_left.jpg', back: 'round_back.jpg' }

// The same photo always gets the same id, so two requests at once can't add it twice
const idOf = (path) => { const h = crypto.createHash('sha256').update(`${currentUser().id}/${path}`).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` }

async function copyOne(file, photo_type) {
  const taken = new Date(file.updated_at || file.created_at), photo_url = `jack_${taken.getTime()}_${photo_type}.jpg`, id = idOf(photo_url)
  const { data: have, error } = await supabase.from('progress_photos').select('id').eq('id', id).maybeSingle()
  if (have || error) return
  const { data } = await supabase.storage.from('avatar').download(file.name)
  if (!data) return
  const up = await supabase.storage.from('progress').upload(photo_url, Buffer.from(await data.arrayBuffer()), { contentType: data.type || 'image/jpeg', upsert: true })
  if (up.error) throw new Error(up.error.message)
  const { error: bad } = await supabase.from('progress_photos').insert({ id, photo_url, photo_type, logged_at: taken.toISOString() })
  if (bad && bad.code !== '23505') throw new Error(bad.message)
}

// Never stops the photos from loading: what didn't copy is tried again next time
async function bringJacks() {
  try {
    const { data } = await supabase.storage.from('avatar').list('')
    await Promise.all(Object.entries(POSES).map(([type, name]) => { const f = (data || []).find((x) => x.name === name); return f && copyOne(f, type) }))
  } catch (err) { console.warn('[photos]', err.message) }
}

module.exports = { bringJacks }
