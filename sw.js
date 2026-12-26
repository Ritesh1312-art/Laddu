/* Laddu service worker — app jaisi feel, offline bhi khule.
   HTML/CSS/JS: network-first (naya version turant mile),
   photo/awaaz: cache-first (tez khule, data bache). */
importScripts('./js/version.js'); /* version EK jagah: js/version.js */
var V = self.LADDU_VERSION || 33;
var CACHE = 'laddu-v' + V;
var CORE = [
  './', './index.html', './manifest.webmanifest', './icon.svg',
  './css/style.css?v=' + V, './css/peak.css?v=' + V, './css/world.css?v=' + V, './css/tablet.css?v=' + V,
  './js/version.js?v=' + V,'./js/app-shell.js?v=' + V,'./js/voice-first.js?v=' + V,'./css/voice-first.css?v=' + V,
  './js/dora-live.js?v=' + V,'./css/dora-live.css?v=' + V,
  './js/temple.js?v=' + V,'./css/temple.css?v=' + V,
  './js/castle.js?v=' + V,'./css/castle.css?v=' + V,
  './js/vendor/three.min.js?v=' + V,'./js/engine3d.js?v=' + V,'./js/scene3d.js?v=' + V,
  './js/scene-games.js?v=' + V,'./css/scene-games.css?v=' + V,
  './js/all-world.js?v=' + V,'./css/all-world.css?v=' + V,
  './js/teach-flow.js?v=' + V,'./js/janvika-games.js?v=' + V,'./css/janvika-games.css?v=' + V,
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
