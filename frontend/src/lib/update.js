// Keeps an installed app on the newest version. Looks for one on opening, on coming back to the app and every
// 20 minutes, then reloads as soon as nothing is open or being typed, so a check-in or a workout is never cut off.
// Older versions without this file are reloaded by public/push-sw.js.
const busy = () => document.querySelector('[role="dialog"]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)

export function keepUpdated() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  const sw = navigator.serviceWorker
  let waiting = false, had = !!sw.controller
  sw.addEventListener('message', (e) => e.data === 'updates-itself?' && e.ports[0]?.postMessage('yes'))
  sw.startMessages?.()
  sw.addEventListener('controllerchange', () => {
    if (!had) { had = true; return } // first ever visit: already the newest
    if (waiting) return
    waiting = true
    const go = () => (busy() ? setTimeout(go, 2000) : location.reload())
    go()
  })
  sw.register('/sw.js', { scope: '/' }).then((reg) => {
    const look = () => document.visibilityState === 'visible' && reg.update().catch(() => {})
    look()
    document.addEventListener('visibilitychange', look)
    setInterval(look, 20 * 60 * 1000)
  }).catch(() => {})
}
