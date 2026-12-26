/* =========================================================
   लड़्डू WORLD — immersive Pixar-style world + voice engine
   Pure CSS/SVG/JS, NO binary images (text-only publish).
   Needs css/world.css. Mascot reuses the EXISTING photo
   assets/pixar/pose-wave.webp (already in the repo).

   Wiring (parent app — this file edits nothing else):
     <link rel="stylesheet" href="css/world.css"/>   (in <head>,
                                                     after style/peak)
     <script src="js/world.js"></script>            (end of <body>,
                                                     after peak.js)
   The world auto-enables on load. Voice does NOT auto-start
   (mic needs a user gesture + permission): call
   VoiceWorld.start() from a tap handler.

   API
     World.say(text[, opts])      bubble only (no TTS);
                                  opts: {ms, sticky, tag}
     World.showHeard(text)        green "🎤 suna" bubble
     World.react(type)            happy|jump|think|wave
     World.setListening(bool)     mic ring pulse
     World.enable() / disable()   build / fully remove world
     World.isEnabled()

     VoiceWorld.start() -> bool   true सिर्फ़ सचमुच सुन रहे हों तब;
                                  micState()/onState() = असली हालत
     VoiceWorld.stop()
     VoiceWorld.onCommand(fn)     fn(finalText, parsed);
                                  returns unsubscribe()
     VoiceWorld.onInterim(fn)     fn(interimText)  [extra]
     VoiceWorld.onError(fn)       fn({error})      [extra]
     VoiceWorld.parse(text[, animals]) -> {action, animalId?, screen?}
     VoiceWorld.supported / .active

   parse actions: animal | home | animals | suno-bolo | rang |
     ginti | aadat | yaad | next | back | again | sound | unknown
   `animals` may be window.PeakAnimals ({id,hi,en,alias}) or
   Characters.ANIMALS ({id,name,hindi}); defaults to whichever
   global exists, else a built-in alias table.
   ========================================================= */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.World && window.VoiceWorld) return; // double-load guard

  var hasDOM = typeof document !== 'undefined' && !!document.createElement;
  var reduced = false;
  try {
    reduced = !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { /* ignore */ }

  /* =====================================================
     1) ANIMATED WORLD (background layers + mascot)
     ===================================================== */

  /* --- inline SVG scenery (text only, scales to any screen) --- */
  var HILLS_SVG =
    '<svg viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0,250 C180,150 320,120 520,190 C700,252 820,120 1040,140 C1220,156 1340,210 1440,180 L1440,420 L0,420 Z" fill="#9fd8b4" opacity=".65"/>' +
    '<path d="M0,320 C200,225 380,205 580,272 C760,332 900,215 1120,238 C1260,252 1360,292 1440,272 L1440,420 L0,420 Z" fill="#6fce8b" opacity=".8"/>' +
    '<path d="M0,378 C240,300 460,292 700,345 C940,398 1160,305 1440,345 L1440,420 L0,420 Z" fill="#43b968"/>' +
    '<path d="M640,420 C680,368 720,348 770,340 C740,368 730,394 735,420 Z" fill="#ffe3ae" opacity=".85"/>' +
    '<g fill="#ffffff" opacity=".5">' +
    '<circle cx="240" cy="300" r="7"/><circle cx="980" cy="282" r="6"/><circle cx="1240" cy="322" r="8"/><circle cx="480" cy="340" r="5"/></g>' +
    '</svg>';

  function tree(x, y, s, cls, c1, c2) {
    return '<g class="world-tree-sway ' + cls + '" style="transform-box:fill-box" ' +
      'transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-7,0 C-5,-34 -4,-58 -3,-84 L5,-84 C6,-56 7,-30 9,0 Z" fill="#8a5a33"/>' +
      '<path d="M0,-62 C-20,-76 -34,-82 -48,-84 M1,-74 C18,-88 30,-94 44,-96" stroke="#8a5a33" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-42" cy="-104" r="34" fill="' + c2 + '"/>' +
      '<circle cx="42" cy="-108" r="36" fill="' + c2 + '"/>' +
      '<circle cx="0" cy="-136" r="46" fill="' + c1 + '"/>' +
      '<circle cx="-16" cy="-118" r="30" fill="' + c1 + '"/>' +
      '<circle cx="20" cy="-122" r="28" fill="' + c2 + '"/>' +
      '<g fill="#ff8fab"><circle cx="-30" cy="-128" r="5"/><circle cx="14" cy="-148" r="5"/><circle cx="38" cy="-104" r="5"/><circle cx="-48" cy="-96" r="4"/></g>' +
      '<g fill="#ffd166"><circle cx="-6" cy="-106" r="4"/><circle cx="28" cy="-132" r="4"/></g>' +
      '</g>';
  }
  var TREES_SVG =
    '<svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    tree(120, 356, 1.15, '', '#2fbf71', '#27a35f') +
    tree(330, 360, 0.72, 's2', '#57cc7a', '#3cb371') +
    tree(1130, 360, 0.8, 's3', '#57cc7a', '#3cb371') +
    tree(1335, 356, 1.25, 's2', '#2fbf71', '#23985a') +
    '<g><rect x="700" y="286" width="86" height="62" rx="10" fill="#fff3d6"/>' +
    '<path d="M688,292 L743,246 L798,292 Z" fill="#ff7043"/>' +
    '<rect x="730" y="310" width="26" height="38" rx="12" fill="#8a5a33"/>' +
    '<circle cx="714" cy="308" r="9" fill="#a8e4ff"/><circle cx="772" cy="308" r="9" fill="#a8e4ff"/></g>' +
    '</svg>';

  function grassSVG() {
    var blades = '', flowers = '', seed = 42;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var cols = ['#ff7bac', '#ffd166', '#c77dff', '#ff9e6d', '#ffffff'];
    for (var i = 0; i < 90; i++) {
      var x = Math.round(rnd() * 1440), h = 16 + Math.round(rnd() * 30);
      var lean = Math.round(rnd() * 14 - 7);
      blades += '<path class="world-blade" style="transform-box:fill-box;animation-delay:-' +
        (rnd() * 3).toFixed(1) + 's" d="M' + x + ',120 Q' + (x + lean) + ',' +
        (120 - h * 0.6) + ' ' + (x + lean * 2) + ',' + (120 - h) +
        '" stroke="' + (i % 3 ? '#2e9e57' : '#43c46e') +
        '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }
    for (var j = 0; j < 26; j++) {
      var fx = Math.round(rnd() * 1440), fy = 62 + Math.round(rnd() * 46);
      var c = cols[j % cols.length];
      flowers += '<g class="world-flower" style="transform-box:fill-box;animation-delay:-' +
        (rnd() * 3).toFixed(1) + 's">' +
        '<path d="M' + fx + ',120 L' + fx + ',' + fy + '" stroke="#2e9e57" stroke-width="3"/>' +
        '<g fill="' + c + '"><circle cx="' + (fx - 6) + '" cy="' + fy + '" r="5"/>' +
        '<circle cx="' + (fx + 6) + '" cy="' + fy + '" r="5"/>' +
        '<circle cx="' + fx + '" cy="' + (fy - 6) + '" r="5"/>' +
        '<circle cx="' + fx + '" cy="' + (fy + 6) + '" r="5"/></g>' +
        '<circle cx="' + fx + '" cy="' + fy + '" r="4" fill="#ffb703"/></g>';
    }
    return '<svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0,52 C220,18 460,30 720,46 C980,62 1220,26 1440,44 L1440,120 L0,120 Z" fill="#35b45f"/>' +
      '<path d="M0,78 C260,50 560,58 860,72 C1120,84 1300,60 1440,70 L1440,120 L0,120 Z" fill="#27934c"/>' +
      blades + flowers + '</svg>';
  }

  var bg = null, mascot = null, bubble = null, bubbleTag = null, bubbleText = null;
  var layers = [];           // {el, depth}
  var enabled = false;
  var bubbleTimer = null, reactTimer = null, talkTimer = null;
  var targetX = 0, targetY = 0, curX = 0, curY = 0, rafId = null;
  var orientAsked = false;

  function makeLayer(cls, depth, html) {
    var d = document.createElement('div');
    d.className = 'world-layer ' + cls;
    if (html) d.innerHTML = html;
    layers.push({ el: d, depth: depth });
    return d;
  }

  function buildWorld() {
    bg = document.createElement('div');
    bg.className = 'world-bg';
    bg.setAttribute('aria-hidden', 'true');
    layers = [];

    bg.appendChild(makeLayer('world-sky', 4));

    var sunLayer = makeLayer('world-sun-layer', 7,
      '<div class="world-sun"><div class="sun-rays"></div><div class="sun-core"></div>' +
      '<div class="sun-face"><span class="sun-eye l"></span><span class="sun-eye r"></span>' +
      '<span class="sun-smile"></span><span class="sun-cheek l"></span><span class="sun-cheek r"></span></div></div>');
    bg.appendChild(sunLayer);

    bg.appendChild(makeLayer('world-clouds', 12,
      '<div class="world-cloud c1"></div><div class="world-cloud c2"></div>' +
      '<div class="world-cloud c3"></div><div class="world-cloud c4"></div>' +
      '<div class="world-cloud c5"></div>'));

    bg.appendChild(makeLayer('world-hills', 9, HILLS_SVG));
    bg.appendChild(makeLayer('world-trees', 16, TREES_SVG));

    /* floating life */
    var life = '', bfCols = ['#ff7bac', '#c77dff', '#4cc9f0', '#ffb703', '#ff9e6d'];
    var bfPos = [[12, 46], [72, 38], [44, 58], [86, 55], [26, 66]];
    for (var i = 0; i < bfPos.length; i++) {
      life += '<div class="world-butterfly" style="left:' + bfPos[i][0] + '%;top:' + bfPos[i][1] +
        '%;--bf:' + bfCols[i] + ';--fly-dur:' + (15 + i * 3) + 's;--fly-delay:-' + (i * 3.4) + 's">' +
        '<span class="wing l"></span><span class="wing r"></span><span class="bf-body"></span></div>';
    }
    for (var s = 0; s < 22; s++) {
      var sx = (s * 41 + 13) % 97, sy = (s * 29 + 7) % 62;
      life += (s % 3 === 0)
        ? '<span class="world-star" style="left:' + sx + '%;top:' + sy + '%;--tw-delay:-' + (s * 0.37).toFixed(2) + 's">✦</span>'
        : '<span class="world-sparkle" style="left:' + sx + '%;top:' + sy + '%;--tw-delay:-' + (s * 0.37).toFixed(2) + 's"></span>';
    }
    bg.appendChild(makeLayer('world-life', 22, life));
    bg.appendChild(makeLayer('world-grass', 26, grassSVG()));

    var vig = document.createElement('div');
    vig.className = 'world-vignette';
    bg.appendChild(vig);

    /* mascot companion */
    mascot = document.createElement('div');
    mascot.className = 'world-mascot';
    mascot.setAttribute('aria-hidden', 'true');
    mascot.innerHTML =
      '<div class="world-mascot-frame">' +
        '<div class="world-mascot-ring"></div>' +
        '<div class="world-mascot-photo">' +
          '<span class="world-mascot-fallback">👧</span>' +
          '<img src="assets/pixar/pose-wave.webp" alt=""/>' +
          '<span class="world-mascot-mouth"></span>' +
        '</div>' +
        '<div class="world-mascot-mic">🎤</div>' +
      '</div>' +
      '<div class="world-bubble"><span class="world-bubble-tag"></span>' +
      '<span class="world-bubble-text"></span></div>';
    /* keep refs without querySelector (also keeps the DOM-stub test simple) */
    bubble = mascot.children[1];
    bubbleTag = bubble.children[0];
    bubbleText = bubble.children[1];
    var img = mascot.children[0].children[1].children[1];
    img.onerror = function () { img.style.display = 'none'; }; // emoji fallback shows

    if (document.body.firstChild) document.body.insertBefore(bg, document.body.firstChild);
    else document.body.appendChild(bg);
    document.body.appendChild(mascot);
    if (document.body.classList) document.body.classList.add('world-on');
  }

  /* --- parallax: pointer / touch / device tilt, lerped in rAF --- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function onPointer(e) {
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    targetX = clamp(((e.clientX || 0) / w) * 2 - 1, -1, 1);
    targetY = clamp(((e.clientY || 0) / h) * 2 - 1, -1, 1);
  }
  function onTouch(e) {
    var t = e.touches && e.touches[0];
    if (t) onPointer(t);
  }
  function onOrient(e) {
    if (e.gamma == null && e.beta == null) return;
    targetX = clamp((e.gamma || 0) / 26, -1, 1);
    targetY = clamp(((e.beta || 45) - 45) / 26, -1, 1);
  }
  function parallaxLoop() {
    rafId = null;
    if (!enabled || reduced) return;
    curX += (targetX - curX) * 0.055;
    curY += (targetY - curY) * 0.055;
    for (var i = 0; i < layers.length; i++) {
      var d = layers[i].depth;
      layers[i].el.style.transform =
        'translate3d(' + (-curX * d).toFixed(2) + 'px,' + (-curY * d * 0.62).toFixed(2) + 'px,0)';
    }
    if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
      rafId = window.requestAnimationFrame(parallaxLoop);
    }
  }
  function kickParallax() {
    if (!reduced && enabled && rafId == null && window.requestAnimationFrame) {
      rafId = window.requestAnimationFrame(parallaxLoop);
    }
  }
  function onPointerKick(e) { onPointer(e); kickParallax(); }
  function onTouchKick(e) { onTouch(e); kickParallax(); }
  function onOrientKick(e) { onOrient(e); kickParallax(); }

  /* --- talking state: poll the real TTS engine --- */
  function pollTalking() {
    if (!mascot) return;
    var speaking = false;
    try {
      speaking = !!(window.speechSynthesis &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending));
    } catch (e) { speaking = false; }
    if (mascot.classList) mascot.classList.toggle('is-talking', speaking);
  }

  function showBubble(text, opts) {
    if (!enabled || !bubble || text == null || text === '') return;
    opts = opts || {};
    bubbleText.textContent = String(text);
    bubbleTag.textContent = opts.tag || '';
    bubbleTag.style.display = opts.tag ? 'block' : 'none';
    if (bubble.classList) {
      bubble.classList.toggle('heard', !!opts.heard);
      bubble.classList.add('show');
    }
    if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
    if (!opts.sticky) {
      var ms = opts.ms || clamp(2600 + String(text).length * 85, 2800, 7500);
      bubbleTimer = setTimeout(function () {
        if (bubble && bubble.classList) bubble.classList.remove('show');
      }, ms);
    }
  }

  var World = {
    say: function (text, opts) { showBubble(text, opts); },
    showHeard: function (text) {
      showBubble(text, { heard: true, tag: '🎤 सुना', ms: 3200 });
    },
    react: function (type) {
      if (!enabled || !mascot || !mascot.classList) return;
      var ok = { happy: 1, jump: 1, think: 1, wave: 1 };
      if (!ok[type]) return;
      ['happy', 'jump', 'think', 'wave'].forEach(function (t) {
        mascot.classList.remove('react-' + t);
      });
      void mascot.offsetWidth; // restart the one-shot animation
      mascot.classList.add('react-' + type);
      if (reactTimer) clearTimeout(reactTimer);
      reactTimer = setTimeout(function () {
        if (mascot && mascot.classList) mascot.classList.remove('react-' + type);
      }, 1250);
    },
    setListening: function (on) {
      /* ईमानदार ring: बाहर से true कह देने से नहीं जलेगी —
         सिर्फ़ तब, जब recognition सचमुच चालू (running) हो।
         running नीचे voice engine में है (var, load के बाद तय)। */
      var really = !!on && typeof running !== 'undefined' && !!running;
      if (mascot && mascot.classList) mascot.classList.toggle('is-listening', really);
    },
    isEnabled: function () { return enabled; },
    enable: function () {
      if (enabled || !hasDOM || !document.body) return enabled;
      enabled = true;
      buildWorld();
      if (!reduced && window.addEventListener) {
        window.addEventListener('mousemove', onPointerKick, { passive: true });
        window.addEventListener('touchmove', onTouchKick, { passive: true });
        window.addEventListener('deviceorientation', onOrientKick, { passive: true });
        /* iOS 13+ tilt needs permission from a user gesture; if this
           enable() came from a tap it may grant, on auto-load it
           simply rejects and tilt stays off. Asked at most once. */
        try {
          if (!orientAsked && typeof DeviceOrientationEvent !== 'undefined' &&
              typeof DeviceOrientationEvent.requestPermission === 'function') {
            orientAsked = true;
            var p = DeviceOrientationEvent.requestPermission();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (e) { /* tilt is a bonus, never a blocker */ }
      }
      pollTalking();
      talkTimer = setInterval(pollTalking, 180);
      return true;
    },
    disable: function () {
      if (!enabled) return;
      enabled = false;
      if (window.removeEventListener) {
        window.removeEventListener('mousemove', onPointerKick);
        window.removeEventListener('touchmove', onTouchKick);
        window.removeEventListener('deviceorientation', onOrientKick);
      }
      if (rafId != null && window.cancelAnimationFrame) window.cancelAnimationFrame(rafId);
      rafId = null;
      if (talkTimer) { clearInterval(talkTimer); talkTimer = null; }
      if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
      if (reactTimer) { clearTimeout(reactTimer); reactTimer = null; }
      if (bg && bg.parentNode) bg.parentNode.removeChild(bg);
      if (mascot && mascot.parentNode) mascot.parentNode.removeChild(mascot);
      if (document.body && document.body.classList) document.body.classList.remove('world-on');
      bg = mascot = bubble = bubbleTag = bubbleText = null;
      layers = [];
    }
  };

  /* =====================================================
     2) VOICE COMMAND PARSER (Hindi / roman / English)
     ===================================================== */

  /* Built-in aliases keyed by the app's animal ids — enriches
     whichever list is passed (PeakAnimals already carries
     alias[]; Characters.ANIMALS does not) and lets parse()
     work standalone. */
  var BUILTIN = {
    dog: 'कुत्ता|kutta|dog|भौं|bhonk', cat: 'बिल्ली|billi|cat|म्याऊ|म्याऊँ|mittu|मिट्टू',
    cow: 'गाय|gaay|gay|cow', lion: 'शेर|sher|lion', elephant: 'हाथी|haathi|hathi|elephant',
    monkey: 'बंदर|bandar|monkey', horse: 'घोड़ा|ghoda|horse', duck: 'बत्तख|battakh|duck',
    frog: 'मेंढक|mendhak|frog', owl: 'उल्लू|ullu|owl', parrot: 'तोता|tota|parrot',
    peacock: 'मोर|mor|peacock', snake: 'साँप|सांप|saanp|sanp|snake',
    goat: 'बकरी|bakri|goat', pig: 'सूअर|सुअर|suar|pig', hen: 'मुर्गी|murgi|hen|chicken',
    bee: 'मधुमक्खी|madhumakkhi|bee', mouse: 'चूहा|chuha|mouse|rat',
    tiger: 'बाघ|baagh|bagh|tiger', wolf: 'भेड़िया|bhediya|wolf',
    donkey: 'गधा|gadha|donkey', bear: 'भालू|bhalu|bear', zebra: 'जेब्रा|zebra',
    giraffe: 'जिराफ|giraffe', kangaroo: 'कंगारू|kangaroo', panda: 'पांडा|panda',
    penguin: 'पेंगुइन|penguin', dolphin: 'डॉल्फिन|dolphin', whale: 'व्हेल|whale',
    squirrel: 'गिलहरी|gilhari|squirrel', buffalo: 'भैंस|bhains|buffalo',
    sheep: 'भेड़|bhed|sheep', rabbit: 'खरगोश|khargosh|rabbit|bunny',
    deer: 'हिरण|hiran|deer', fox: 'लोमड़ी|lomdi|fox', camel: 'ऊँट|ऊंट|oont|unt|camel',
    hippo: 'दरियाई घोड़ा|dariyai ghoda|hippo|hippopotamus',
    rhino: 'गैंडा|gainda|rhino|rhinoceros',
    crocodile: 'मगरमच्छ|magarmachh|crocodile|croc',
    turtle: 'कछुआ|kachhua|turtle', octopus: 'ऑक्टोपस|octopus',
    shark: 'शार्क|shark', bat: 'चमगादड़|chamgadad|bat',
    butterfly: 'तितली|titli|butterfly', ant: 'चींटी|cheenti|chinti|ant',
    spider: 'मकड़ी|makdi|spider', crab: 'केकड़ा|kekda|crab',
    jellyfish: 'जेलीफिश|jellyfish', seal: 'सील|seal', koala: 'कोआला|koala',
    sloth: 'स्लॉथ|sloth', flamingo: 'फ्लेमिंगो|flamingo|गुलाबी पक्षी',
    eagle: 'बाज|baaz|eagle|गरुड़|garud', crow: 'कौआ|kauwa|kaua|crow',
    lizard: 'छिपकली|chipkali|lizard'
  };

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try { s = s.normalize('NFC'); } catch (e) { /* old engine */ }
    s = s.replace(/[\u200c\u200d]/g, '')          // ZWNJ/ZWJ
         .replace(/\u093c/g, '')                   // nukta: आवाज़→आवाज, ज़ेब्रा→जेब्रा
         .replace(/\u0901/g, '\u0902')             // chandrabindu→anusvara: साँप→सांप
         .replace(/[.,!?।;:"'()\[\]{}<>/\\|@#$%^&*_+=~`\-–—]/g, ' ')
         .replace(/\s+/g, ' ')
         .trim();
    /* strip latin accents only (é→e); Devanagari marks are outside 0300–036F */
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); } catch (e) {}
    return s;
  }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hasPhrase(normText, phrase) {
    var p = norm(phrase);
    if (!p || !normText) return false;
    if (/^[a-z0-9 ]+$/.test(p)) {
      return new RegExp('(^| )' + escRe(p) + '( |$)').test(normText);
    }
    return normText.indexOf(p) !== -1;
  }
  function hasAny(normText, phrases) {
    for (var i = 0; i < phrases.length; i++) {
      if (hasPhrase(normText, phrases[i])) return true;
    }
    return false;
  }

  function animalCandidates(animals) {
    var list = null;
    if (animals && animals.length) list = animals;
    else if (window.PeakAnimals && window.PeakAnimals.length) list = window.PeakAnimals;
    else if (window.Characters && window.Characters.ANIMALS) list = window.Characters.ANIMALS;
    var out = [], seen = {};
    function add(id, alias) {
      if (!id || !alias) return;
      var key = id + '::' + norm(alias);
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ id: id, alias: alias, len: norm(alias).length });
    }
    if (list) {
      list.forEach(function (a) {
        if (!a || !a.id) return;
        add(a.id, a.hi); add(a.id, a.name); add(a.id, a.hindi); add(a.id, a.en);
        add(a.id, a.id);
        (a.alias || []).forEach(function (al) { add(a.id, al); });
        if (BUILTIN[a.id]) BUILTIN[a.id].split('|').forEach(function (al) { add(a.id, al); });
      });
    } else {
      Object.keys(BUILTIN).forEach(function (id) {
        add(id, id);
        BUILTIN[id].split('|').forEach(function (al) { add(id, al); });
      });
    }
    /* longest alias first: "dariyai ghoda" (hippo) beats "ghoda" (horse) */
    out.sort(function (x, y) { return y.len - x.len; });
    return out;
  }

  function findAnimal(normText, animals) {
    var cands = animalCandidates(animals);
    for (var i = 0; i < cands.length; i++) {
      if (hasPhrase(normText, cands[i].alias)) return cands[i].id;
    }
    return null;
  }

  var SCREENS = {
    home: 'home', animals: 'peakAnimals', animal: 'peakAnimal',
    'suno-bolo': 'peakBolo', rang: 'peakRang', ginti: 'peakGinti',
    aadat: 'peakAadat', yaad: 'peakYaad'
  };
  function result(action, animalId) {
    var r = { action: action };
    if (animalId) r.animalId = animalId;
    if (SCREENS[action]) r.screen = SCREENS[action];
    return r;
  }

  function parse(text, animals) {
    var t = norm(text);
    if (!t) return result('unknown');

    /* navigation first: "agla jaanwar", "peeche jao", "phir se sunao" */
    if (hasAny(t, ['फिर से', 'फिरसे', 'phir se', 'fir se', 'phirse', 'again', 'repeat',
                   'दोबारा', 'dobara', 'एक बार और', 'ek baar aur'])) return result('again');
    if (hasAny(t, ['अगला', 'अगली', 'agla', 'agli', 'agala', 'next', 'आगे', 'aage'])) return result('next');
    if (hasAny(t, ['पीछे', 'peeche', 'piche', 'pichhe', 'back', 'वापस', 'wapas', 'vapas'])) return result('back');

    /* animal sound: "sher ki awaaz sunao", "boli sunao", "play sound" */
    if (hasAny(t, ['आवाज सुनाओ', 'awaaz sunao', 'awaz sunao', 'aawaz sunao',
                   'बोली सुनाओ', 'boli sunao', 'sunao', 'सुनाओ',
                   'play sound', 'sound sunao', 'awaaz', 'awaz', 'आवाज'])) {
      return result('sound', findAnimal(t, animals));
    }

    /* named sections (multi-word / specific before bare animal names) */
    if (hasAny(t, ['सुनो बोलो', 'suno bolo', 'suno-bolo', 'listen and speak',
                   'listen speak', 'बोलना सीखो', 'bolna seekho'])) return result('suno-bolo');
    if (hasAny(t, ['जानवर दुनिया', 'जानवार दुनिया', 'jaanwar duniya', 'janwar duniya',
                   'jaanvar duniya', 'animal world', 'animals world'])) return result('animals');
    if (hasAny(t, ['रंग आकार', 'रंग', 'rang aakaar', 'rang aakar', 'rang',
                   'color', 'colour', 'colors', 'colours', 'आकार', 'aakaar', 'aakar', 'shape'])) return result('rang');
    if (hasAny(t, ['गिनती', 'ginti', 'gintee', 'counting', 'count', 'numbers', 'number'])) return result('ginti');
    if (hasAny(t, ['अच्छी आदत', 'अच्छी आदतें', 'आदत', 'आदतें', 'achhi aadat', 'aadat', 'adat',
                   'habit', 'habits', 'good habits'])) return result('aadat');
    if (hasAny(t, ['याद खेल', 'याद', 'yaad khel', 'yaad', 'yad', 'memory', 'memory game'])) return result('yaad');
    if (hasAny(t, ['घर', 'ghar', 'home', 'घर जाओ', 'ghar jao', 'go home'])) return result('home');

    var animalId = findAnimal(t, animals);
    if (animalId) return result('animal', animalId);

    if (hasAny(t, ['जानवर', 'जानवार', 'jaanwar', 'janwar', 'jaanvar', 'animal', 'animals'])) {
      return result('animals');
    }
    return result('unknown');
  }

  /* =====================================================
     3) ALWAYS-LISTENING VOICE ENGINE
     Chrome/Android webkitSpeechRecognition. Continuous +
     interim, hi-IN, auto-restart with backoff, pauses while
     TTS speaks so Laddu never hears herself.
     ===================================================== */
  var RecCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var commandHandlers = [], interimHandlers = [], errorHandlers = [];
  var rec = null, wanted = false, running = false, blocked = false;
  /* ईमानदार mic हालत: off|unsupported|idle|asking|granted|
     listening|denied|error। 'listening' सिर्फ़ recognition के
     onstart से onend/onerror के बीच। बड़ों की setting
     localStorage 'laddu-mic-enabled' ('off' = माइक कभी नहीं)। */
  var micPermission = 'unknown'; /* unknown|granted|denied */
  var stateHandlers = [];
  function parentsMicOn() {
    try { return localStorage.getItem('laddu-mic-enabled') !== 'off'; }
    catch (e) { return true; }
  }
  function micStateNow() {
    if (!parentsMicOn()) return 'off';
    if (!RecCtor) return 'unsupported';
    if (running) return 'listening';
    if (blocked || micPermission === 'denied') return 'denied';
    if (wanted) return micPermission === 'granted' ? 'granted' : 'asking';
    return micPermission === 'granted' ? 'granted' : 'idle';
  }
  function emitMicState() {
    var st = micStateNow();
    try { window.__ladduMicState = st; } catch (e) {}
    emit(stateHandlers, st);
    return st;
  }
  var ttsPaused = false, expectEnd = false;
  var restartTimer = null, ttsTimer = null, listenGraceTimer = null;
  var backoff = 350;

  function emit(list, a, b) {
    list.slice().forEach(function (fn) {
      try { fn(a, b); } catch (e) { /* a bad handler never kills listening */ }
    });
  }
  function ttsSpeaking() {
    try {
      return !!(window.speechSynthesis &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending));
    } catch (e) { return false; }
  }
  function syncListening(on) {
    if (listenGraceTimer) { clearTimeout(listenGraceTimer); listenGraceTimer = null; }
    World.setListening(!!on);
    emitMicState();
  }
  function listeningGraceOff() {
    /* कोई grace नहीं: recognition रुका तो ring उसी पल बंद —
       'सुन रहा हूँ' का दावा एक पल भी झूठा न रहे। */
    syncListening(false);
  }
  function scheduleRestart(delay) {
    if (!wanted || blocked || ttsPaused) return;
    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = setTimeout(function () {
      restartTimer = null;
      tryStart();
    }, delay);
  }
  function tryStart() {
    if (!wanted || blocked || running || ttsPaused || !RecCtor) return;
    if (ttsSpeaking()) { ttsPaused = true; return; } // tts watcher resumes us
    try {
      if (!rec) rec = buildRec();
      rec.start();
    } catch (e) {
      /* InvalidStateError = already running; anything else: back off */
      if (e && e.name === 'InvalidStateError') { running = true; return; }
      backoff = Math.min(backoff * 2, 5000);
      scheduleRestart(backoff);
    }
  }
  function buildRec() {
    var r = new RecCtor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = 'hi-IN';
    r.maxAlternatives = 1;

    r.onstart = function () {
      running = true;
      micPermission = 'granted';
      backoff = 350;
      syncListening(true);
    };
    r.onresult = function (e) {
      backoff = 350;
      var interim = '';
      for (var i = e.resultIndex || 0; i < e.results.length; i++) {
        var res = e.results[i];
        var transcript = res && res[0] ? String(res[0].transcript || '').trim() : '';
        if (!transcript) continue;
        if (res.isFinal) {
          if (ttsSpeaking()) continue; // late echo of our own TTS: drop it
          World.showHeard(transcript);
          emit(commandHandlers, transcript, parse(transcript));
        } else {
          interim += transcript;
        }
      }
      if (interim) emit(interimHandlers, interim.trim());
    };
    r.onerror = function (e) {
      var err = (e && e.error) || 'unknown';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        /* mic permission denied: retrying would just re-prompt/fail */
        blocked = true;
        micPermission = 'denied';
        running = false;
        wanted = false;
        VoiceWorld.active = false;
        syncListening(false);
        World.say('🎤 माइक की इजाज़त नहीं मिली। बड़ों से कहो, माइक चालू करें।');
        emit(errorHandlers, { error: err });
        return;
      }
      if (err === 'aborted' && expectEnd) return; // we paused/stopped on purpose
      emit(errorHandlers, { error: err });
      /* no-speech / network / audio-capture / aborted: onend restarts
         us with backoff; network gets a longer first wait. */
      if (err === 'network') backoff = Math.max(backoff, 2500);
    };
    r.onend = function () {
      running = false;
      expectEnd = false;
      if (!wanted || blocked) { syncListening(false); return; }
      if (ttsPaused) { syncListening(false); return; } // watcher resumes
      listeningGraceOff(); /* ring band + हालत 'granted/asking' */
      scheduleRestart(backoff);
      backoff = Math.min(backoff * 1.6, 5000);
    };
    return r;
  }

  /* Pause recognition while TTS speaks (self-hearing), resume after. */
  function watchTts() {
    if (!wanted) return;
    if (ttsSpeaking()) {
      if (!ttsPaused) {
        ttsPaused = true;
        syncListening(false);
        if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
        if (rec && running) {
          expectEnd = true;
          try { rec.abort(); } catch (e) { /* already ended */ }
        }
      }
    } else if (ttsPaused) {
      /* small grace: speaker echo + speaking flag can lag the end */
      ttsPaused = false;
      scheduleRestart(450);
    }
  }
  function onVisibility() {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      if (rec && running) {
        expectEnd = true;
        try { rec.abort(); } catch (e) { /* ignore */ }
      }
    } else if (wanted && !blocked && !ttsPaused) {
      scheduleRestart(300);
    }
  }

  var VoiceWorld = {
    supported: !!RecCtor,
    active: false,
    parse: parse,
    onCommand: function (fn) {
      if (typeof fn === 'function') commandHandlers.push(fn);
      return function () {
        var i = commandHandlers.indexOf(fn);
        if (i >= 0) commandHandlers.splice(i, 1);
      };
    },
    onInterim: function (fn) {
      if (typeof fn === 'function') interimHandlers.push(fn);
      return function () {
        var i = interimHandlers.indexOf(fn);
        if (i >= 0) interimHandlers.splice(i, 1);
      };
    },
    onError: function (fn) {
      if (typeof fn === 'function') errorHandlers.push(fn);
      return function () {
        var i = errorHandlers.indexOf(fn);
        if (i >= 0) errorHandlers.splice(i, 1);
      };
    },
    start: function () {
      if (!parentsMicOn()) {
        /* बड़ों ने माइक बंद रखा है — permission भी नहीं माँगेंगे */
        wanted = false;
        VoiceWorld.active = false;
        syncListening(false);
        return false;
      }
      if (!RecCtor) {
        World.say('🎤 इसमें बोलकर खेलना नहीं चलता। तस्वीर छुओ!');
        emit(errorHandlers, { error: 'unsupported' });
        emitMicState();
        return false;
      }
      if (wanted) { if (!running && !ttsPaused) tryStart(); emitMicState(); return running; }
      wanted = true;
      blocked = false;
      ttsPaused = false;
      backoff = 350;
      VoiceWorld.active = true;
      if (!ttsTimer) ttsTimer = setInterval(watchTts, 200);
      if (hasDOM && document.addEventListener) {
        document.addEventListener('visibilitychange', onVisibility);
      }
      tryStart();
      emitMicState();
      /* ईमानदार return: true तभी जब सचमुच सुन रहे हों।
         इजाज़त माँगी जा रही हो तो false — caller 'माइक चालू'
         का दावा न करे; हालत micState()/onState() से मिलेगी। */
      return running;
    },
    stop: function () {
      wanted = false;
      VoiceWorld.active = false;
      ttsPaused = false;
      if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
      if (ttsTimer) { clearInterval(ttsTimer); ttsTimer = null; }
      if (hasDOM && document.removeEventListener) {
        document.removeEventListener('visibilitychange', onVisibility);
      }
      if (rec && running) {
        expectEnd = true;
        try { rec.abort(); } catch (e) { /* ignore */ }
      }
      running = false;
      syncListening(false);
    },
    isListening: function () { return running; },
    micState: function () { return micStateNow(); },
    permission: function () { return micPermission; },
    parentsMicOn: parentsMicOn,
    onState: function (fn) {
      if (typeof fn === 'function') stateHandlers.push(fn);
      return function () {
        var i = stateHandlers.indexOf(fn);
        if (i >= 0) stateHandlers.splice(i, 1);
      };
    }
  };

  window.World = World;
  window.VoiceWorld = VoiceWorld;
  emitMicState(); /* शुरू से ही ईमानदार हालत (idle/off/unsupported) */

  /* Auto-enable the visual world (voice stays off until start()
     is called from a user gesture — mic permission rule). */
  if (hasDOM) {
    if (document.readyState === 'loading' && document.addEventListener) {
      document.addEventListener('DOMContentLoaded', function () { World.enable(); });
    } else {
      World.enable();
    }
  }
})();
