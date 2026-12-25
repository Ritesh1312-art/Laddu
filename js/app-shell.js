/* Laddu app-shell — PWA feel: fullscreen button + service worker.
   Bachhe ke liye bada ⛶ button topbar mein; parent ek baar dabaye,
   poori screen tab par app jaisi ho jati hai. */
(function () {
  'use strict';

  function addFullscreenButton() {
    var actions = document.querySelector('.top-actions');
    if (!actions || document.getElementById('btnFull')) return;
    var b = document.createElement('button');
    b.className = 'btn btn-pill btn-full';
    b.id = 'btnFull';
    b.title = 'Poori screen';
    b.setAttribute('aria-label', 'Poori screen');
    b.textContent = '⛶';
    b.addEventListener('click', function () {
      try {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
          var p = document.documentElement.requestFullscreen({ navigationUI: 'hide' });
          if (p && p.catch) p.catch(function () {
            document.documentElement.requestFullscreen().catch(function () {});
          });
        }
      } catch (e) { /* kuch browser (iOS Safari) fullscreen nahi dete — app waise hi chalegi */ }
    });
    actions.appendChild(b);
    document.addEventListener('fullscreenchange', function () {
      b.textContent = document.fullscreenElement ? '✕' : '⛶';
      b.title = document.fullscreenElement ? 'Chhoti screen' : 'Poori screen';
    });
  }

  /* ---- Pull-to-refresh guard ----
     Drawing/game khelte hue bachha ungli upar se neeche kheenche
     to browser/WebView page refresh kar deta tha. CSS
     overscroll-behavior har jagah kaam nahi karta (purana
     WebView, bani hui app), isliye JS se bhi roko:
     - Page sabse upar (scrollY=0) ho aur ungli neeche kheenche
       -> refresh wala pull roko.
     - Drawing/game drag surface par hamesha roko.
     - Normal scroll bilkul chalega: neeche jaana (ungli upar),
       upar wapas aana jab page scrolled ho, aur andar wale
       scroll dabbe (scrollTop>0) — sab allowed. */
  function noPullRefresh() {
    var startX = 0, startY = 0, tracking = false;
    var DRAG = 'canvas,.craft-wrap,.craft-cv,.play-area,' +
               '.peak-world-scene,.vlog-frame,.piano2,.dance-grid,.dpad';

    function closest(el, sel) {
      while (el && el !== document) {
        if (el.matches && el.matches(sel)) return el;
        el = el.parentElement;
      }
      return null;
    }
    function innerScrollerCanMove(el) {
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && el.scrollTop > 0) {
          var oy = '';
          try { oy = window.getComputedStyle(el).overflowY; } catch (e) {}
          if (oy === 'auto' || oy === 'scroll') return true;
        }
        el = el.parentElement;
      }
      return false;
    }

    document.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        tracking = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      } else {
        tracking = false;
      }
    }, { passive: true });

    document.addEventListener('touchmove', function (e) {
      if (!tracking || !e.touches || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - startX;
      var dy = e.touches[0].clientY - startY;
      if (dy <= 6 || dy <= Math.abs(dx)) return; // sirf neeche wala pull
      var t = e.target;
      if (closest(t, 'input,textarea,select,[contenteditable="true"]')) return;
      if (closest(t, DRAG)) { e.preventDefault(); return; }
      if (innerScrollerCanMove(t)) return;
      var y = Math.max(window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body ? document.body.scrollTop || 0 : 0);
      if (y <= 0) e.preventDefault();
    }, { passive: false });

    ['touchend', 'touchcancel'].forEach(function (ev) {
      document.addEventListener(ev, function () { tracking = false; },
        { passive: true });
    });
    window.__ladduNoPullRefresh = true;
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        if (reg.update) reg.update().catch(function () {});
      }).catch(function () { /* offline cache na bane to bhi app chalegi */ });
      /* Naya version aate hi ek baar khud refresh — purana cache
         atka na rahe (Ritesh ko change dikha hi nahi tha). */
      var reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (reloaded) return;
        try {
          if (sessionStorage.getItem('laddu-sw-reloaded')) return;
          sessionStorage.setItem('laddu-sw-reloaded', '1');
        } catch (e) {}
        reloaded = true;
        location.reload();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addFullscreenButton);
  } else {
    addFullscreenButton();
  }
  noPullRefresh();
  registerSW();
})();
