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

  /* ---- parents settings: scroll + hint ----
     Gate/settings screen doosri files mein hai, par scroll ka
     malik ye file hai (upar touchmove/wheel rok + parents
     selectors ki chhoot). Scene parents ka inner CSS mein
     overflow:hidden hai, isliye lambi settings kat jati thi aur
     bado ko pata bhi nahi chalta tha ki neeche aur hai. Yahan
     use scrollable banakar, jab tak neeche content bacha ho,
     'नीचे और है ↓' hint dikhaya jata hai. Gate ko ye chhoota
     nahi — hint sirf scroll ki jaankari hai, setting nahi. */
  function parentsScrollHint() {
    var hint = null;
    function check() {
      if (!document.querySelectorAll || !document.body) return;
      var list = document.querySelectorAll('.aw-parents-body,.sg-parents-inner');
      var target = null;
      for (var i = 0; i < list.length; i++) {
        if (document.body.contains(list[i])) { target = list[i]; break; }
      }
      if (!target) {
        if (hint) hint.style.display = 'none';
        return;
      }
      if (target.style.overflowY !== 'auto') {
        target.style.overflowY = 'auto';
        target.style.touchAction = 'pan-y';
        target.style.overscrollBehavior = 'contain';
        if (!target.__ladduScrollWatch && target.addEventListener) {
          target.__ladduScrollWatch = true;
          target.addEventListener('scroll', check, { passive: true });
        }
      }
      var canScroll = target.scrollHeight > target.clientHeight + 8;
      var atBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 8;
      if (canScroll && !atBottom) {
        if (!hint) {
          hint = document.createElement('div');
          hint.id = 'laddu-scroll-hint';
          hint.textContent = 'नीचे और है ↓';
          hint.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' +
            'bottom:14px;z-index:9000;background:rgba(55,71,79,.92);color:#fff;' +
            'border-radius:999px;padding:8px 18px;font:700 15px/1.3 sans-serif;' +
            'pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.3)';
          document.body.appendChild(hint);
        }
        hint.style.display = 'block';
      } else if (hint) {
        hint.style.display = 'none';
      }
    }
    setInterval(check, 700);
    window.addEventListener('resize', check);
    check();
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
  parentsScrollHint();
  registerSW();
})();
