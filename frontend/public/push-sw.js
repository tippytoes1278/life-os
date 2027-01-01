// Imported by the generated service worker. Pushes arrive empty; we fetch what to show.
self.addEventListener('push', (event) => {
  event.waitUntil(
    fetch('/api/story/notification')
      .then((r) => r.json())
      .catch(() => ({ title: 'Life OS', body: 'Your story continues.', url: '/' }))
      .then((n) => self.registration.showNotification(n.title, {
        body: n.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: n.url || '/' },
      }))
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const open = wins.find((w) => 'focus' in w)
      return open ? open.navigate(url).then((w) => w && w.focus()) : self.clients.openWindow(url)
    })
  )
})

// A new version has just taken over. Apps that reload themselves (src/lib/update.js) answer; older ones don't,
// so they are reloaded from here. Otherwise they would show the old screens until opened a second time.
self.addEventListener('activate', (event) => {
  const answers = (win) => new Promise((ok) => {
    const line = new MessageChannel()
    line.port1.onmessage = () => ok(true)
    win.postMessage('updates-itself?', [line.port2])
    setTimeout(() => ok(false), 1500)
  })
  event.waitUntil(
    self.clients.claim()
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((wins) => Promise.all(wins.map(async (w) => { if (!(await answers(w))) w.navigate(w.url).catch(() => {}) })))
  )
})
