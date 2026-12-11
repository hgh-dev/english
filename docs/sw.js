const cachePrefix = 'english-garden-shell-';
const cacheName = cachePrefix + '73bce7e08f078b9b';
const root = self.registration.scope;
const shellUrls = new Set(["./", "./index.html", "./manifest.webmanifest", "./assets/index-C8rcXD1V.css", "./assets/index-DQp46Sp6.js", "./icons/apple-192.png", "./icons/apple-512.png"].map(path => new URL(path, root).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...shellUrls].map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(root)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return cache.match(root);
    }));
  } else if (shellUrls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(request, {ignoreVary: true})) || fetch(request)
    ));
  }
});
