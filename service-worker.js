const scope = self.registration.scope;
const prefix = `carga-horaria-${scope}-`;
const cacheName = `${prefix}${VERSION}`;
const assets = new Set(FILES.map((file) => new URL(file, scope).href));
const appShell = new URL('index.html', scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll([...assets])));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith(prefix) && name !== cacheName)
        .map((name) => caches.delete(name)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const page = new URL(url.pathname, url.origin).href;
  const isAppNavigation = event.request.mode === 'navigate'
    && (page === scope || page === appShell);
  if (!isAppNavigation && !assets.has(url.href)) return;

  const key = isAppNavigation ? appShell : url.href;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(event.request);
  })());
});
