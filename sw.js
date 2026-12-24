// Service Worker — Ambedo (v3.9.1)
// Network-first for the app shell so JS/CSS/i18n always update together; falls back to cache offline.
const CACHE_NAME = 'ambedo-v3.9.11';
const ASSETS = ['./', './index.html', './library.html', './manifest.json', './assets/css/app.css',
  './assets/images/bg-ghibli-forest.jpg', './assets/images/bg-misty-hills.jpg', './assets/images/bg-night-canopy.jpg', './assets/images/forest-bg.jpg',
  './assets/icons/logo-orange.svg',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png',
  './src/core/i18n.js', './src/core/store.js', './src/core/ui.js', './src/core/sync.js', './src/data/spanish.js', './src/data/toeic.js',
  './src/modules/home.js', './src/modules/finance.js', './src/modules/timesheet.js', './src/modules/goals.js', './src/modules/schedule.js', './src/modules/diary.js',
  './src/modules/gym.js', './src/modules/wardrobe.js', './src/modules/books.js', './src/modules/spanish.js', './src/modules/toeic.js', './src/modules/settings.js'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only the app's own files and Google Fonts. Never cache GitHub API (sync must always be live).
  if (url.origin !== location.origin && !FONT_HOSTS.includes(url.hostname)) return;
  e.respondWith(caches.open(CACHE_NAME).then(async cache => {
    try {
      const fresh = await fetch(req);
      if (fresh && (fresh.ok || fresh.type === 'opaque')) cache.put(req, fresh.clone());
      return fresh;
    } catch (_) {
      const cached = await cache.match(req, { ignoreSearch: url.origin === location.origin });
      return cached || Response.error();
    }
  }));
});
