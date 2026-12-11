// Minimal service worker: network first, cached copy when offline.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open('sbs-v1').then((k) => k.put(e.request, c)); return r }).catch(() => caches.match(e.request)))
})
