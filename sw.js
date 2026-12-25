/* Laddu service worker — app jaisi feel, offline bhi khule.
   HTML/CSS/JS: network-first (naya version turant mile),
   photo/awaaz: cache-first (tez khule, data bache). */
var CACHE = 'laddu-v4-yatra-scroll';
var CORE = [
  './', './index.html', './manifest.webmanifest', './icon.svg',
  './css/style.css?v=4', './css/peak.css?v=4', './css/world.css?v=4', './css/tablet.css?v=4',
  './js/app-shell.js?v=4'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts/awaaz bahar se seedha

  var isCode = /\.(html|css|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    // network-first: naya UI turant, offline par cache
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) { /* HTTP cache bhi bypass: naya version turant */
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
  } else {
    // cache-first: photo / mp3 / svg
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req, { cache: 'no-store' }).then(function (res) { /* HTTP cache bhi bypass: naya version turant */
          if (res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
  }
});
