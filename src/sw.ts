/// <reference lib="webworker" />
// Offline support: stale-while-revalidate for the same-origin app shell.
// Document content lives only in the URL and is never cached separately.

declare const self: ServiceWorkerGlobalScope;

const CACHE = 'sharedit-v1';
const SHELL = ['./', './main.js', './styles.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  // All navigations (whatever ?md=... they carry) are served by the same shell page,
  // cached under the bare scope URL so document data never ends up in cache keys.
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(key, { ignoreSearch: request.mode === 'navigate' });
      const network = fetch(request)
        .then((res) => {
          if (res.ok) void cache.put(key, res.clone());
          return res;
        })
        .catch(() => cached ?? Response.error());
      if (cached) {
        event.waitUntil(network.then(() => undefined));
        return cached;
      }
      return network;
    }),
  );
});

export {};
