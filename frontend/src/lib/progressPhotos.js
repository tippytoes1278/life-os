// Progress photos: the picture goes to Cloudinary, its record to our own database.
import { api } from './api'

const CLOUD  = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export async function savePhoto(file, type, weight) {
  if (!CLOUD || CLOUD === 'your_cloud_name') throw new Error('Photo uploads need Cloudinary settings in Vercel (VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET).')
  try {
    const fd = new FormData()
    fd.append('file', file); fd.append('upload_preset', PRESET); fd.append('folder', 'life-os/progress')
    const cloud = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body: fd }).then((r) => r.json())
    if (!cloud.secure_url) throw new Error(cloud.error?.message || 'upload failed')
    return await api('photos', { method: 'POST', body: { photo_url: cloud.secure_url, photo_type: type, weight_kg: weight || null } })
  } catch (e) { throw new Error(`That photo didn't save (${e.message}). Try again.`) }
}
