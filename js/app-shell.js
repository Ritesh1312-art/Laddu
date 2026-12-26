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

  /* ---- parents extras + timer ----
     Final parents screen all-world ki hai (mic/volume/reset
     wahan hain), par timer, progress ki wajah/detail aur
     Hindi voice ka pakka jawab wahan nahi tha. Gate khulne ke
     baad hi ye panel judta hai — bachha gate ke bina setting
     tak nahi pahuncha sakta. Timer engine bhi yahin hai:
     parents ne samay rakha ho to poora hone par aaram wali
     screen; bade button 3 second dabakar 10 minute aur dein
     ya timer band karein. Default band hai. */
  function timerMin() {
    try { return parseInt(localStorage.getItem('laddu-timer-min') || '0', 10) || 0; }
    catch (e) { return 0; }
  }
  function setTimer(m) {
    try {
      localStorage.setItem('laddu-timer-min', String(m));
      localStorage.setItem('laddu-timer-start', String(Date.now()));
      localStorage.removeItem('laddu-timer-snooze-until');
    } catch (e) {}
  }
  function parentsExtras() {
    if (!document.querySelector || !document.body) return;
    /* sirf gate khula ho tab: all-world unlocked body, ya
       scene settings box, ya main parents card */
    var host = document.querySelector('.aw-parents-body.aw-parents-unlocked') ||
      document.querySelector('.sg-settings');
    if (!host || host.querySelector('#laddu-parents-extras')) {
      updateExtrasVoice();
      return;
    }
    var panel = document.createElement('div');
    panel.id = 'laddu-parents-extras';
    panel.style.cssText = 'margin-top:14px;border-top:2px dashed #b0bec5;padding-top:10px';
    var bd = (window.State && State.starBreakdown) ? State.starBreakdown()
      : { game: 0, bonus: 0, total: window.State ? State.total() : 0 };
    var stickerGot = (window.State && State.stickerCount) ? State.stickerCount() : 0;
    var stickerAll = (window.STICKERS || []).length;
    var gamesDone = window.State ? Object.keys(State.data.stars || {}).length : 0;
    var rows = window.State ? Object.keys(State.data.stars || {}).sort().map(function (id) {
      return '<tr><td>' + id + '</td><td>' + '⭐'.repeat(State.data.stars[id] || 0) + '</td></tr>';
    }).join('') : '';
    panel.innerHTML =
      '<p class="lx-voice"><b>हिंदी आवाज़:</b> जाँच हो रही है…</p>' +
      '<p><b>सितारों की वजह:</b> ⭐ ' + bd.total + ' = खेल के ' + bd.game +
      ' + सही जवाब के ' + bd.bonus + ' बोनस (नया खिलाड़ी 0 से शुरू करता है)<br>' +
      '<b>स्टिकर:</b> ' + stickerGot + '/' + stickerAll +
      ' &nbsp; <b>खेल पूरे:</b> ' + gamesDone + '</p>' +
      '<details><summary>प्रगति की पूरी जानकारी</summary>' +
      (rows ? '<table>' + rows + '</table>'
            : '<p>अभी कोई खेल पूरा नहीं हुआ।</p>') + '</details>' +
      '<p><b>खेल का समय (timer):</b> <span class="lx-timer-val"></span><br>' +
      [0, 10, 20, 30].map(function (m) {
        return '<button type="button" class="lx-timer" data-min="' + m + '" ' +
          'style="font:inherit;font-weight:800;padding:8px 14px;margin:2px;border-radius:999px;cursor:pointer">' +
          (m ? m + ' मिनट' : 'बंद') + '</button>';
      }).join('') +
      '<br><span style="font-size:13px">समय पूरा होने पर आराम वाली स्क्रीन आएगी।</span></p>';
    host.appendChild(panel);
    var val = panel.querySelector('.lx-timer-val');
    function syncTimer() {
      var m = timerMin();
      if (val) val.textContent = m ? m + ' मिनट चालू है' : 'बंद है';
    }
    panel.querySelectorAll('.lx-timer').forEach(function (b) {
      b.addEventListener('click', function () {
        setTimer(parseInt(b.dataset.min, 10) || 0);
        syncTimer();
      });
    });
    syncTimer();
    updateExtrasVoice();
  }
  /* Hindi voice ka pakka jawab: Speech.hindiStatus 4 second
     jaanch ke baad 'no-hindi' deta hai, isliye yahan bhi
     'checking…' atka nahi rehta — har 700ms wali jaanch se
     ye line taaza hoti hai jab tak pakka jawab na mile. */
  function updateExtrasVoice() {
    var elx = document.querySelector('#laddu-parents-extras .lx-voice');
    if (!elx) return;
    var st = (window.Speech && Speech.hindiStatus) ? Speech.hindiStatus() : 'no-tts';
    var txt = st === 'hindi'
      ? '<b>हिंदी आवाज़:</b> ✅ है' +
        (Speech.hindiVoiceName && Speech.hindiVoiceName()
          ? ' (' + Speech.hindiVoiceName() + ')' : '') + ' — बोली हिंदी में सुनाई देगी।'
      : st === 'unknown'
      ? '<b>हिंदी आवाज़:</b> जाँच हो रही है…'
      : st === 'no-tts'
      ? '<b>हिंदी आवाज़:</b> ❌ इस browser में बोलने की सुविधा नहीं है। सवाल लिखा दिखेगा।'
      : '<b>हिंदी आवाज़:</b> ❌ नहीं मिली (जाँच पूरी)। ग़लत आवाज़ न सुनाई दे, इसलिए बोली बंद है और सवाल लिखा दिखता है। डिवाइस की सेटिंग में हिंदी आवाज़ जोड़ दें।';
    if (elx.innerHTML !== txt) elx.innerHTML = txt;
  }
  var timerOverlay = null;
  function timerEngine() {
    var m = timerMin();
    if (!m) { hideTimerOverlay(); return; }
    var start = 0, snooze = 0;
    try {
      start = parseInt(localStorage.getItem('laddu-timer-start') || '0', 10) || 0;
      snooze = parseInt(localStorage.getItem('laddu-timer-snooze-until') || '0', 10) || 0;
    } catch (e) {}
    if (!start) { setTimer(m); return; }
    if (Date.now() < snooze) { hideTimerOverlay(); return; }
    if (Date.now() - start >= m * 60000) showTimerOverlay();
    else hideTimerOverlay();
  }
  function hideTimerOverlay() {
    if (timerOverlay && timerOverlay.parentNode) timerOverlay.remove();
    timerOverlay = null;
  }
  function showTimerOverlay() {
    if (timerOverlay && timerOverlay.parentNode) return;
    if (!document.body) return;
    if (window.Speech && Speech.stop) Speech.stop();
    var o = document.createElement('div');
    o.id = 'laddu-timer-overlay';
    o.setAttribute('role', 'alertdialog');
    o.setAttribute('aria-label', 'आराम का समय');
    o.style.cssText = 'position:fixed;inset:0;z-index:9800;background:linear-gradient(180deg,#1a237e,#4a148c);' +
      'color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'gap:14px;text-align:center;padding:24px;font-family:sans-serif';
    o.innerHTML = '<div style="font-size:84px">🌙</div>' +
      '<div style="font-size:34px;font-weight:900">आराम का समय!</div>' +
      '<div style="font-size:19px;font-weight:700">खेल का समय पूरा हुआ। आँखों को आराम दो, पानी पियो! 💧</div>';
    var hold = document.createElement('button');
    hold.type = 'button';
    hold.textContent = 'बड़ों के लिए: 10 मिनट और (3 सेकंड दबाकर रखो)';
    hold.style.cssText = 'font:800 16px sans-serif;padding:14px 20px;border:none;border-radius:999px;cursor:pointer';
    var holdTimer = null;
    function armHold() {
      holdTimer = setTimeout(function () {
        try {
          localStorage.setItem('laddu-timer-snooze-until', String(Date.now() + 10 * 60000));
        } catch (e) {}
        hideTimerOverlay();
      }, 3000);
    }
    function disarmHold() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
    hold.addEventListener('pointerdown', armHold);
    hold.addEventListener('pointerup', disarmHold);
    hold.addEventListener('pointerleave', disarmHold);
    hold.addEventListener('pointercancel', disarmHold);
    o.appendChild(hold);
    document.body.appendChild(o);
    timerOverlay = o;
  }
  setInterval(function () { parentsExtras(); timerEngine(); }, 700);

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js?v='+(window.LADDU_VERSION||33),{updateViaCache:'none'}).then(function (reg) {
        if (reg.update) reg.update().catch(function () {});
      }).catch(function () { /* offline cache na bane to bhi app chalegi */ });
      /* Naya version aate hi ek baar khud refresh — purana cache
         atka na rahe (Ritesh ko change dikha hi nahi tha). */
      var reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (reloaded) return;
        try {
          if (sessionStorage.getItem('laddu-sw-reloaded-v'+(window.LADDU_VERSION||33))) return;
          sessionStorage.setItem('laddu-sw-reloaded-v'+(window.LADDU_VERSION||33), '1');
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
