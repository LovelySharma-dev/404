const CACHE_NAME = 'last-transmission-v2';

const PRECACHE_URLS = ['/', '/schedule', '/weather', '/archive', '/about'];

function buildOffline404Html(pathname) {
  const safePath = String(pathname || '/missing').replace(/[<>&"']/g, '');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 · Carrier Silent Offline — Station K-404</title>
  <style>
    body { margin: 0; background: #070709; color: #ede6d6; font-family: system-ui, sans-serif; padding: 2rem 1rem; }
    main { max-width: 680px; margin: 0 auto; background: #14151a; border: 1px solid rgba(237,230,214,0.16); border-radius: 8px; padding: 1.5rem; }
    .home { display: inline-flex; align-items: center; min-height: 44px; padding: 0.45rem 1rem; background: #ede6d6; color: #070709; border-radius: 4px; font-family: monospace; font-weight: 700; text-decoration: none; margin-bottom: 1rem; }
    .badge { font-family: monospace; color: #d9382e; font-size: 0.82rem; letter-spacing: 0.08em; }
    .log { margin-top: 1rem; padding: 0.85rem; background: #0b0b0e; border-left: 3px solid #d9382e; }
    code { font-family: monospace; color: #e2a44b; }
  </style>
</head>
<body>
  <main>
    <a class="home" href="/">Return to Live Signal &rarr; Home</a>
    <p class="badge">HTTP 404 · OFFLINE EMERGENCY RECEIVER</p>
    <h1>Silent Address: <code>${safePath}</code></h1>
    <p>No broadcast exists at this address. Even without a network line, this frequency returns 404.</p>
    <div class="log">
      <strong>03:17 UTC · NIGHT OPERATOR</strong>
      <p>The line dropped offline, yet the carrier remains open at 404.</p>
    </div>
  </main>
</body>
</html>`;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(url.pathname);
          if (cached) return cached;
          return new Response(buildOffline404Html(url.pathname), {
            status: 404,
            statusText: 'Not Found',
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'X-Last-Transmission': 'Offline carrier silent',
            },
          });
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        }),
    ),
  );
});
