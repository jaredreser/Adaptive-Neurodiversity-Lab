// tools/offline.mjs supplies files and version. Isolate caches by scope on shared hosts.
const scope = self.registration.scope
const prefix = 'adaptive-neurodiversity:' + scope + ':'
const cacheName = prefix + version
const assets = new Set(files.map(path => new URL(path, scope).href))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  url.hash = ''
  url.search = ''
  const key = url.href === scope ? new URL('index.html', scope).href : url.href
  if (!assets.has(key)) return
  event.respondWith((async () => {
    // Get the current HTML on return visits, even before the next worker activates.
    // Keep the last complete release together for slow or offline connections.
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request, { cache: 'no-cache', signal: AbortSignal.timeout(3000) })
        if (response.ok) return response
      } catch { /* Use the precached page. */ }
    }
    const cache = await caches.open(cacheName)
    const saved = await cache.match(key)
    if (!saved) return fetch(request)
    // Static hosts can redirect /index.html to /. Browsers reject a response
    // with a redirect history for a manual-redirect navigation, even offline.
    // Return the final cached body and headers without the intermediate hop.
    if (request.mode === 'navigate' && saved.redirected) {
      return new Response(saved.body, {
        status: saved.status, statusText: saved.statusText, headers: saved.headers,
      })
    }
    return saved
  })())
})
