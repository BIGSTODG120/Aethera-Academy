/* Aethera Academy service worker.
 *
 * Keeps the app shell and every built asset on the device so the academy
 * opens, runs a mission and prints with the network off. It only ever sees GET
 * requests: this app writes nothing to a server, and the worker never steps in
 * front of a request that could change something.
 *
 * `scripts/postbuild.mjs` stamps the build id and the precache list into
 * `self.__AETHERA__` at the top of this file, so every deploy gets a new cache
 * name and the old one is dropped on activate.
 */
const STAMP = self.__AETHERA__ || { build: 'dev', precache: [] }
const CACHE = 'aethera-' + STAMP.build
const SHELL = new URL('./', self.location).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const urls = [...new Set([SHELL].concat(STAMP.precache).map((url) => new URL(url, SHELL).href))]
      // Bound both downloads and cache writes. A complete illustrated library
      // is large; starting every transfer together floods modest devices and
      // local servers without making the academy ready for offline use sooner.
      let next = 0
      const workers = Array.from({ length: Math.min(6, urls.length) }, async () => {
        while (next < urls.length) {
          const url = urls[next++]
          try {
            const response = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }))
            if (response.ok) await cache.put(url, response)
          } catch {
            /* one asset that will not load now is fetched again on first use */
          }
        }
      })
      await Promise.all(workers)
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith('aethera-') && name !== CACHE)
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  // The public product tour is a separate document and video, not the app shell.
  // Leave it to the browser, including native video range requests.
  if (url.pathname.startsWith(new URL('tour/', SHELL).pathname)) return

  // A page load: network first, so a new deploy is picked up the moment it is
  // live, and the cached shell when there is no network. Deep links are then
  // resolved by the router from the same shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        try {
          const response = await fetch(request)
          if (response.ok) {
            await cache.put(SHELL, response.clone())
            return response
          }
          return (await cache.match(SHELL)) || response
        } catch {
          const shell = await cache.match(SHELL)
          return shell || new Response('', { status: 504, statusText: 'Offline' })
        }
      })(),
    )
    return
  }

  // Everything else is a built asset with a content hash in its name, so the
  // cached copy can never be stale: serve it first and fill the gap on use.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const hit = await cache.match(request)
      if (hit) return hit
      try {
        const response = await fetch(request)
        if (response.status === 200) await cache.put(request, response.clone())
        return response
      } catch {
        return new Response('', { status: 504, statusText: 'Offline' })
      }
    })(),
  )
})
