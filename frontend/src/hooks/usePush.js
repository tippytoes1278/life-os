import { useState, useEffect } from 'react'
import { API_URL } from '../lib/api'

const toBytes = (b64) => Uint8Array.from(atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

// Phone notifications for the 5am chapter and the 9:45pm shutdown
export function usePush() {
  const supported = typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window
  const [status, setStatus] = useState(supported ? 'checking' : 'unsupported')

  useEffect(() => {
    if (!supported) return
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setStatus(sub ? 'on' : Notification.permission === 'denied' ? 'blocked' : 'off'))
      .catch(() => setStatus('off'))
  }, [supported])

  async function enable() {
    try {
      if ((await Notification.requestPermission()) !== 'granted') return setStatus('blocked')
      const { key } = await fetch(`${API_URL}/api/story/push-key`).then((r) => r.json())
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) })
      await fetch(`${API_URL}/api/story/subscribe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) })
      setStatus('on')
    } catch {
      setStatus('error')
    }
  }

  return { status, enable }
}
