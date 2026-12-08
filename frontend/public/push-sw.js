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
