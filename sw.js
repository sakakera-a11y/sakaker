const CACHE = 'sakaker-static-v40-20261228-new-year-only';
const CORE = [...new Set([
  '/', '/index.html', '/live.html', '/manifest.json',
  '/favicon.svg', '/ic_launcher.png', '/ic_launcher_round.png',
  '/sakaker-zamrud-icon-192.png', '/sakaker-zamrud-icon-512.png',
  '/assets/live-media-refresh.css', '/assets/live-media-refresh.js', '/assets/live-channel-reliability.js',
  '/assets/responsive-compatibility.css',
  '/assets/login-castle/home-video-poster-v1.webp'
])];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request('/index.html', {cache: 'no-cache'}));
    await Promise.allSettled(CORE.filter(path => path !== '/index.html' && path !== '/')
      .map(path => cache.add(new Request(path, {
        // Reuse fresh HTTP cache entries for the exact artwork already displayed.
        cache: path === '/assets/login-castle/home-video-poster-v1.webp' ? 'default' : 'no-cache',
        priority: 'low'
      }))));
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

// A healthy network response needs no Cache Storage lookup. Keep the
// last good release for offline visits and temporary server failures.
async function networkFirst(event, indexFallback, tvEntry) {
  const request = event.request;
  let response;
  try {
    response = await fetch(request, {cache: 'no-cache'});
  } catch (_) { /* offline */ }
  if (response && response.status < 500) return tvEntry ? response : store(event, response);
  try {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request) || (indexFallback && await cache.match('/index.html'));
    if (cached) return cached;
  } catch (_) { /* Cache Storage may be unavailable in private browsing. */ }
  return response || Response.error();
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('Range') || request.headers.has('Authorization')) return;
  // Revalidate TV entry links too. Never cache arbitrary query strings or auth callbacks.
  const tvEntry = (url.pathname === '/' || url.pathname === '/index.html') &&
    /^\?tv=1(?:&v=[0-9]{1,12})?$/.test(url.search);
  const isCore = (CORE.includes(url.pathname) && !url.search) || tvEntry;
  const isStatic = ['style', 'script', 'image', 'font', 'manifest', 'video'].includes(request.destination);
  if (request.mode === 'navigate') {
    if (!isCore) return;
    event.respondWith(networkFirst(event, url.pathname === '/' || url.pathname === '/index.html', tvEntry));
    return;
  }
  if (!isStatic) return;
  if (['style', 'script', 'manifest'].includes(request.destination)) {
    event.respondWith(networkFirst(event, false, false));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    // Versioned login artwork is cached on demand for the visitor's orientation; no background network on repeat visits.
    if (cached && request.destination === 'image' && /^\/assets\/login-nature\/[^/]+\.webp$/.test(url.pathname) && !url.search) return cached;
    // This artwork is versioned in its filename. The next release can change the URL.
    if (cached && request.destination === 'image' && !url.search &&
        url.pathname === '/assets/login-castle/home-video-poster-v1.webp') return cached;
    const fresh = fetch(request, {cache: 'no-cache'}).then(response => store(event, response));
    if (cached) {
      event.waitUntil(fresh.catch(() => {}));
      return cached;
    }
    return fresh;
  })());
});
