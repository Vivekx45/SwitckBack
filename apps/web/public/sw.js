const cache = 'switchback-static-v1';
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(cache).then((c) => c.addAll(['/icon-192.png', '/icon-512.png']))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('switchback-static-') && k !== cache).map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== 'GET' ||
    url.origin !== location.origin ||
    req.headers.has('Authorization') ||
    url.pathname.startsWith('/api/')
  )
    return;
  if (req.mode === 'navigate')
    event.respondWith(
      fetch(req).catch(
        () =>
          new Response(
            '<h1>Switchback is offline</h1><p>Reconnect to access your private workspace.</p><button onclick="location.reload()">Retry</button>',
            { headers: { 'Content-Type': 'text/html' } },
          ),
      ),
    );
  else if (/^\/assets\/[\w.-]+\.(js|css)$/.test(url.pathname))
    event.respondWith(
      caches.open(cache).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const response = await fetch(req);
        if (response.ok) await c.put(req, response.clone());
        return response;
      }),
    );
});
