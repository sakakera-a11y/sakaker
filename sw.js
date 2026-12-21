const CACHE = 'sakaker-static-v18-20261218-zamrud-icon';
const CORE = [...new Set([
  '/', '/index.html', '/live.html', '/assets/login-nature/anime-mountain-lake.webp', '/manifest.json',
  '/favicon.svg', '/ic_launcher.png', '/ic_launcher_round.png',
  '/sakaker-zamrud-icon-192.png', '/sakaker-zamrud-icon-512.png', '/ic_launcher_round.png',
  '/sakaker-zamrud-icon-192.png', '/sakaker-zamrud-icon-512.png',
  '/assets/live-media-refresh.css', '/assets/live-media-refresh.js',
  '/assets/responsive-compatibility.css'
])];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request('/index.html', {cache: 'reload'}));
    await Promise.allSettled(CORE.filter(path => path !== '/index.html' && path !== '/')
      .map(path => cache.add(new Request(path, {cache: 'reload'}))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('sakaker-static-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function store(event, response) {
  if (response.ok && response.status === 200 && !response.redirected &&
      !/private|no-store/i.test(response.headers.get('Cache-Control') || '')) {
    const copy = response.clone();
    event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {}));
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('Range') || request.headers.has('Authorization')) return;
  const isCore = CORE.includes(url.pathname) && !url.search;
  const isStatic = ['style', 'script', 'image', 'font', 'manifest'].includes(request.destination);
  if (request.mode === 'navigate') {
    if (!isCore) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request)
        || ((url.pathname === '/' || url.pathname === '/index.html')
          ? await cache.match('/index.html')
          : undefined);
      // Online visits must see the current release; retain offline navigation and
      // avoid replacing a valid cached page with a transient server error.
      try {
        const response = await fetch(request, {cache: 'no-cache'});
        if (response.status >= 500 && cached) return cached;
        return store(event, response);
      } catch (_) {
        return cached || Response.error();
      }
    })());
    return;
  }
  if (!isStatic) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    // Nature backgrounds are immutable within each release. Avoid a background network request on repeat visits.
    if (cached && request.destination === 'image' && /^\/assets\/login-nature\/[^/]+\.webp$/.test(url.pathname) && !url.search) return cached;
    const fresh = fetch(request, {cache: 'no-cache'}).then(response => store(event, response));
    // Revalidate all code, even when a URL has no version or reuses a version.
    // This prevents mixing a new HTML release with stale scripts and styles.
    if (['style', 'script', 'manifest'].includes(request.destination)) {
      try {
        const response = await fresh;
        return response.status >= 500 && cached ? cached : response;
      }
      catch (_) { return cached || Response.error(); }
    }
    if (cached) {
      event.waitUntil(fresh.catch(() => {}));
      return cached;
    }
    return fresh;
  })());
});
