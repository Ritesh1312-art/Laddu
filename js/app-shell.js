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
    var lastX = 0, lastY = 0, tracking = false;
    var DRAG = 'canvas,.craft-wrap,.craft-cv,.play-area,' +
               '.peak-world-scene,.vf-scene,.dl-scene,.tm-scene,.ct-scene,.vlog-frame,.piano2,.dance-grid,.dpad,.topbar';

    function closest(el, sel) {
      while (el && el !== document) {
        if (el.matches && el.matches(sel)) return el;
        el = el.parentElement;
      }
      return null;
    }
    /* Pure decision (testable): pull-down (dy>0) tab roko jab
       drag surface ho, ya scroll container sabse upar ho.
       Finger upar (content neeche slide) hamesha allowed. */
    function pullDecision(o) {
      if (o.dy <= 0) return 'allow';
      if (o.input) return 'allow';
      if (o.drag) return 'block';
      if (o.scrollerTop <= 0) return 'block';
      return 'allow';
    }
    window.__ladduPullDecision = pullDecision;

    document.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        tracking = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      } else tracking = false;
    }, { passive: true });

    document.addEventListener('touchmove', function (e) {
      if (!tracking || !e.touches || e.touches.length !== 1) return;
      var x = e.touches[0].clientX, y = e.touches[0].clientY;
      var dy = y - lastY; lastX = x; lastY = y;
      var t = e.target;
      var screen = document.getElementById('screen');
      var d = pullDecision({
        dy: dy,
        input: !!closest(t, 'input,textarea,select,[contenteditable="true"]'),
        drag: !!closest(t, DRAG),
        scrollerTop: screen ? screen.scrollTop : 0
      });
      if (d === 'block' && e.cancelable) e.preventDefault();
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
