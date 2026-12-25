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
    b.title = 'पूरी स्क्रीन';
    b.setAttribute('aria-label', 'पूरी स्क्रीन');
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
      b.title = document.fullscreenElement ? 'छोटी स्क्रीन' : 'पूरी स्क्रीन';
    });
  }

  /* ---- v9 NO-SCROLL: pull-to-refresh jad se band ----
     Poori app ek screen hai (css/scene-games.css: body fixed,
     overflow hidden, touch-action none). Scroll hi nahi hai,
     to refresh wala pull bhi nahi. Upar se JS: har touchmove
     preventDefault (passive:false) — browser ko pull gesture
     milta hi nahi. Sirf input/textarea chhoda hai (parents).
     Limit imaandari se: agar bani hui app ka wrapper native
     pull-refresh kare to web page use nahi rok sakta — uske
     liye PWA install/fullscreen (manifest display:fullscreen)
     sahi rakha hai. */
  function noPullRefresh() {
    function isInput(el) {
      while (el && el !== document) {
        if (el.matches && el.matches('input,textarea,select,[contenteditable="true"],.aw-parents-body,.aw-album-grid,.sg-parents-inner,.sg-album')) return true;
        el = el.parentElement;
      }
      return false;
    }
    document.addEventListener('touchmove', function (e) {
      if (isInput(e.target)) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    document.addEventListener('gesturestart', function (e) {
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    document.addEventListener('wheel', function (e) {
      if (!isInput(e.target) && e.cancelable) e.preventDefault();
    }, { passive: false });
    window.__ladduNoPullRefresh = true;
    window.__ladduNoScroll = true;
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
