const CACHE_NAME = 'dc-connect-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/visitor-form.html',
  '/thank-you.html',
  '/leader-login.html',
  '/leader-dashboard.html',
  '/main-admin-login.html',
  '/admin-dashboard.html',
  '/analytics.html',
  '/styles.css',
  '/app.js',
  '/firebase.js',
  '/manifest.json',
  '/assets/dc-logo.png'
];

// Install SW and cache files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

// Activate SW
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

// Fetch cached files when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
