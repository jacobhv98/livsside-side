// Kun notifikationer. Ingen cache, så siden altid hentes frisk.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data.json() } catch { /* tom besked */ }
  e.waitUntil(self.registration.showNotification(d.titel || 'Livsside', {
    body: d.tekst || '', tag: d.id, silent: !!d.lydloes, requireInteraction: true, icon: 'ikon-192.png', data: { id: d.id },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(`./#/paamindelser/${e.notification.data?.id ?? ''}`, self.registration.scope).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (vinduer) => {
    const v = vinduer.find((w) => w.url.startsWith(self.registration.scope))
    if (!v) return self.clients.openWindow(url)
    await v.focus()
    return v.navigate(url).catch(() => self.clients.openWindow(url))
  }))
})
