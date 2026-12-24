const CACHE_VERSION = 'smd-iso-v23';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/styles.css?v=18',
  '/app.js?v=20',
  '/config.json',
  '/firebase-applet-config.json',
  '/manifest.json',
  '/documents.html',
  '/service-register.html',
  '/vercel.gs',
  '/assets/css/documents.css?v=14',
  '/assets/js/auth-rbac.js?v=1',
  '/assets/js/pdf-export.js?v=1',
  '/assets/data/company.json',
  '/assets/data/products.json',
  '/assets/smd-logo.png',
  '/assets/arramex-logo.png',
  '/assets/pwa-192x192.png',
  '/assets/pwa-512x512.png',
  '/assets/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(SHELL_ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Images: Cache-first with network fallback
  if (/\.(png|jpg|jpeg|svg|webp|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // App shell HTML/CSS/JS/JSON: Network-first (bypass HTTP cache) with offline cache fallback
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
  );
});
