// Offline fallback only: if the page can't be loaded because the server is unreachable, show a friendly screen.
// (Browsers only allow service workers on HTTPS or localhost.)
var CACHE = 'np-offline-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['/offline.html', '/brand/mark-dark.svg', '/brand/mark.svg']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () { return caches.match('/offline.html'); }));
});
