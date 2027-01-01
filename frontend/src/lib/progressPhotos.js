// Progress photos: shrunk on the phone, then kept in the person's own private folder.
import { api } from './api'
import { shrink } from './photo'

export async function savePhoto(file, type, weight) {
  try {
    return await api('photos', { method: 'POST', body: { data: await shrink(file, 1600), photo_type: type, weight_kg: weight || null } })
  } catch (e) { throw new Error(`That photo didn't save (${e.message}). Try again.`) }
}
