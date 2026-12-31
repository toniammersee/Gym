/* Offline-Speicher für die Web-App (PWA). In der Android-App wird er nicht benutzt.
   Seiten zuerst aus dem Netz (damit Updates sofort ankommen), ohne Netz aus dem Speicher. */
const CACHE = 'gt-v2.15.1';
const CORE = ['./', 'index.html', 'js/boot.js', 'lang-en.js', 'firebase-config.js', 'manifest.webmanifest', 'css/app.css',
  'js/core.js', 'js/home.js', 'js/training.js', 'js/food.js', 'js/sheets.js', 'js/social.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gt-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Firebase, Open Food Facts usw. direkt
  const big = u.pathname.includes('/vendor/') || u.pathname.includes('/icons/');
  if (big) {
    // Selten geändert: aus dem Speicher, sonst laden und merken
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
      return res;
    })));
    return;
  }
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
