// Service Worker — Ambedo (v3.1.0)
const CACHE_NAME = 'ambedo-v3.1.0';
const ASSETS = ['./', './index.html', './assets/css/app.css', './assets/icons/logo-orange.svg',
  './src/core/i18n.js', './src/core/store.js', './src/core/ui.js', './src/data/spanish.js', './src/data/toeic.js',
  './src/modules/home.js', './src/modules/finance.js', './src/modules/timesheet.js', './src/modules/goals.js',
  './src/modules/gym.js', './src/modules/spanish.js', './src/modules/toeic.js', './src/modules/settings.js'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE_NAME).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
