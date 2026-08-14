/* NexVora Tools — Service Worker
   Caches the app shell so the site keeps working offline for tools that
   don't need the network. Runtime-caches pages as they're visited so a
   second visit to any tool works offline too. */

const CACHE_NAME = 'nexvora-shell-v1';
const PRECACHE = [
  '/index.html',
  '/categories.html',
  '/favorites.html',
  '/about.html',
  '/css/styles.css',
  '/js/tools-data.js',
  '/js/storage.js',
  '/js/i18n.js',
  '/js/app.js',
  '/js/home.js',
  '/js/categories.js',
  '/js/favorites.js',
  '/js/tool-page.js',
  '/manifest.json',
  '/icons/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin && !url.hostname.includes('fonts.googleapis.com') && !url.hostname.includes('fonts.gstatic.com')) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if(res && res.status === 200 && url.origin === location.origin){
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
