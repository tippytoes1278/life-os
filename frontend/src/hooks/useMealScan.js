import { useState } from 'react'
import { API_URL } from '../lib/api'

// Shrink phone photos (often 4–8 MB) to ~1280px JPEG: faster upload, under Vercel's 4.5 MB body limit
function toResizedBase64(file, maxSide = 1280) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale  = Math.min(1, maxSide / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width  = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/jpeg', 0.85).split(',')[1])
    }
    img.onerror = () => reject(new Error('Could not read that image'))
    img.src = URL.createObjectURL(file)
  })
}

/**
 * useMealScan() → { scan(file, hint), scanning, error }
 * scan resolves to { meal_name, portion, calories, protein_g, carbs_g, fat_g } or null on failure.
 * hint: whatever the user already typed as the meal name, so the AI can trust it.
 */
export function useMealScan() {
  const [scanning, setScanning] = useState(false)
  const [error, setError]       = useState('')

  async function scan(file, hint = '') {
    setScanning(true); setError('')
    try {
      const image = await toResizedBase64(file)
      const res = await fetch(`${API_URL}/api/diet/scan-photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, media_type: 'image/jpeg', hint }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || result.error) throw new Error(result.error || `Scan error ${res.status}`)
      return result
    } catch (err) {
      setError(err.message || 'Scan failed')
      return null
    } finally {
      setScanning(false)
    }
  }

  return { scan, scanning, error, setError }
}
