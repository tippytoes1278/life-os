// Who is signed in on this device. The sign-in itself is a cookie only the server can read; this just remembers whose
// drafts, plan and chat are on the phone, so they are wiped before anyone else uses it.
import { api } from './api'

const KEY = 'account'
let current = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } })() // { id, email, owner, whatsapp, pictures }

export const account = () => current
export function setAccount(user) {
  current = user
  try { localStorage.setItem(KEY, JSON.stringify(user)); return true } catch { return false } // private mode
}
export function wipeDevice() { current = null; try { localStorage.clear() } catch { /* private mode */ } }

export async function signOut() {
  const sub = await navigator.serviceWorker?.getRegistration().then((r) => r?.pushManager?.getSubscription()).catch(() => null)
  await api('account/sign-out', { method: 'POST', body: { endpoint: sub?.endpoint } })
  await sub?.unsubscribe().catch(() => {})
  wipeDevice(); window.location.replace('/')
}
