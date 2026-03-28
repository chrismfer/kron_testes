
// service-worker.js — Lógica principal do PWA Kronos Arq (Organizado em assets/)

const BUILD_TIMESTAMP = '1774663045311';
const CACHE_NAME = (BUILD_TIMESTAMP === '__BUILD_TIMESTAMP__') 
  ? 'kronos-arq-cache-dev-env' 
  : 'kronos-arq-cache-v' + BUILD_TIMESTAMP;

const APP_SHELL_URLS = [
  '../',
  '../index.html',
  './manifest.json',
  './KRONOS_ARQ.svg',
  './fundo.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        await cache.addAll(APP_SHELL_URLS);
      } catch (error) {
        console.error('Falha ao armazenar recursos:', error);
      }
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      clients.claim(),
      caches.keys().then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        )
      )
    ])
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            return caches.match('../index.html');
          }
          return null;
        });
      })
  );
});
