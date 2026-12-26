/* Laddu service worker — app jaisi feel, offline bhi khule.
   HTML/CSS/JS: network-first (naya version turant mile),
   photo/awaaz: cache-first (tez khule, data bache). */
var CACHE = 'laddu-v32';
var CORE = [
  './', './index.html', './manifest.webmanifest', './icon.svg',
  './css/style.css?v=32', './css/peak.css?v=32', './css/world.css?v=32', './css/tablet.css?v=32',
  './js/app-shell.js?v=32','./js/voice-first.js?v=32','./css/voice-first.css?v=32',
  './js/dora-live.js?v=32','./css/dora-live.css?v=32',
  './js/temple.js?v=32','./css/temple.css?v=32',
  './js/castle.js?v=32','./css/castle.css?v=32',
  './js/vendor/three.min.js?v=32','./js/engine3d.js?v=32','./js/scene3d.js?v=32',
  './js/scene-games.js?v=32','./css/scene-games.css?v=32',
  './js/pixar-data.js?v=32','./js/all-world.js?v=32','./css/all-world.css?v=32',
  './js/teach-flow.js?v=32','./js/janvika-games.js?v=32','./css/janvika-games.css?v=32',
  './assets/pixar/world-jungle.webp','./assets/pixar/world-temple-castle.webp',
  './assets/pixar/animals.webp','./assets/pixar/pose-walk.webp','./assets/pixar/pose-wave.webp',
  './assets/pixar/pose-point.webp','./assets/pixar/pose-jump.webp'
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
