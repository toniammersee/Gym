/* Offline-Speicher für die Web-App (PWA). In der Android-App wird er nicht benutzt.
   Seiten zuerst aus dem Netz (damit Updates sofort ankommen), ohne Netz aus dem Speicher. */
const CACHE = 'gt-v2.20.0';
const CORE = ['./', 'index.html', 'js/boot.js', 'lang-en.js', 'firebase-config.js', 'manifest.webmanifest', 'css/app.css',
  'js/core.js', 'js/home.js', 'js/training.js', 'js/food.js', 'js/sheets.js', 'js/social.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'fonts/inter.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2', 'fonts/barlow-800.woff2'];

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
  const big = u.pathname.includes('/vendor/') || u.pathname.includes('/icons/') || u.pathname.includes('/fonts/');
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

/* 2.18 Web-Push: Nachrichten vom Worker anzeigen (iPhone ab iOS 16.4 als Home-Bildschirm-App) */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const vis = cs.some(c => c.visibilityState === 'visible');
    return self.registration.showNotification(d.title || 'Upcurve', {
      body: d.body || '', tag: d.tag || 'upc', icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', data: { url: d.url || '' }, silent: vis,
    }).then(() => {
      /* Ist die App gerade offen, meldet sich die Pause dort schon selbst */
      if (vis && d.tag === 'rest') return self.registration.getNotifications({ tag: 'rest' }).then(ns => ns.forEach(n => n.close()));
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./' + ((e.notification.data && e.notification.data.url) || ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => 'focus' in x);
    return c ? c.focus() : self.clients.openWindow(url);
  }));
});
