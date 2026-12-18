const CACHE_NAME = 'gaibby-pwa-v2.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './style.css',
  './app.js',
  './icons/gaibby_logo_blue.png',
  './icons/gaibby_logo_black.webp',
  './icons/gaibby_logo_green.webp',
  './icons/gaibby_logo_orange.webp',
  './icons/gaibby_logo_pink.webp',
  './icons/gaibby_logo_purple.webp',
  './icons/gaibby_logo_rainbow.webp',
  './icons/gaibby_logo_red.webp',
  './icons/gaibby_logo_white.webp',
  './icons/gaibby_logo_yellow.webp'
];

// Install: pre-cache core UI shell and all logo variants
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );
});

// Activate: purge only outdated gaibby caches, preserving IndexedDB and localStorage completely
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key.startsWith('gaibby-pwa-') && key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Stale-While-Revalidate for app shell and cache-first for assets
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Ignore browser extensions or non-http protocols
  if (!url.protocol.startsWith('http')) return;

  // Stale-While-Revalidate for local resources
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => {
          if (request.mode === 'navigate') {
            return cache.match('./index.html').then((fallback) => fallback || cachedResponse);
          }
          return cachedResponse;
        });

        return cachedResponse || fetchPromise;
      });
    })
  );
});

// Message listener for skipWaiting trigger from update banner
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
