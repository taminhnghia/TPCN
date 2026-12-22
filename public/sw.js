const CACHE_NAME = 'ginseng-static-v1';
const STATIC_ASSETS = ['/', '/icon.svg', '/manifest.webmanifest'];

// Routes and patterns that must NEVER be cached (personal data, admin, APIs, auth)
const BYPASS_PATTERNS = [
  '/admin',
  '/account',
  '/checkout',
  '/order-tracking',
  '/cart',
  '/api/',
  'supabase.co',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const shouldBypass = BYPASS_PATTERNS.some((pattern) => url.pathname.startsWith(pattern));
  if (shouldBypass) return;

  // Network-first for HTML navigation so content stays fresh
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/'))
    );
    return;
  }

  // Cache-first for immutable public images/fonts/icons only
  if (
    request.destination === 'image' ||
    request.destination === 'style' ||
    request.destination === 'font'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
      })
    );
  }
});
