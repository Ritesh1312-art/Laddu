/* =========================================================
   लड़्डू का खेल घर — Core V2: state, router, win overlay
   V2 नियम: सितारे "प्रदर्शन" पर मिलते हैं (1–3), पक्षी जीत
   नहीं। हर activity का सबसे अच्छा score याद रहता है।
   ========================================================= */
(function () {
  const KEY = 'laddu_khel_ghar_v2';
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  };

  /* Ek hi khel ke purane/doosre naam ek hi asal sticker par
     jayein — album mein duplicate/phantom sticker na bane.
     STICKERS mein na ho to award nahi (ginati jhoothi na ho). */
  const STICKER_ALIAS = {
    temple: 'khazana', castle: 'hansi-kila', 'peak-bolo': 'bolo',
    'peak-animals': 'suno', 'peak-rang': 'color', 'peak-ginti': 'ginti',
    'peak-aadat': 'manners', 'peak-yaad': 'dhundho'
  };
  function canonicalSticker(id) { return STICKER_ALIAS[id] || id; }

  const State = {
    data: Object.assign({ stars: {}, stickers: {}, sound: true }, store.load()),
    save() { store.save(this.data); if (window.App) App.updateHUD(); },
    best(id) { return this.data.stars[id] || 0; },
    recordStars(id, n) {
      if (!id) return;
      n = Math.max(1, Math.min(3, n | 0));
      if (n > (this.data.stars[id] || 0)) this.data.stars[id] = n;
      this.save();
      this.maybeKamra();
    },
    /* Sitaare do hisso se bante hain, wajah saaf rahe:
       (1) har khel ke sabse achhe 1-3 sitaare, (2) sahi jawab
       par mile bonus sitaare. Naya khiladi 0 se shuru karta hai;
       purane ke sitaare kabhi ghataaye nahi jaate. */
    starBreakdown() {
      const game = Object.values(this.data.stars || {})
        .reduce((a, b) => a + (Number(b) || 0), 0);
      const bonus = Number(this.data.bonusStars) || 0;
      return { game: game, bonus: bonus, total: game + bonus };
    },
    total() { return this.starBreakdown().total; },
    addBonus(n) {
      this.data.bonusStars = (Number(this.data.bonusStars) || 0) + (n || 1);
      this.save();
      this.maybeKamra();
    },
    /* Kamra sticker kamre mein ghusne se nahi — 60 sitaare
       poore hone ke pal (asal completion) par khulta hai. */
    maybeKamra() {
      if (this.total() >= 60 && !this.data.stickers.kamra) this.award('kamra');
    },
    award(id) {
      id = canonicalSticker(id);
      if (!id || !STICKERS.some(s => s.id === id)) return false;
      if (!this.data.stickers[id]) { this.data.stickers[id] = Date.now(); this.save(); return true; }
      return false;
    },
    stickerCount() {
      return STICKERS.filter(s => this.data.stickers[s.id]).length;
    },
    done(id) { return (this.data.stars[id] || 0) >= 1; },
    setSound(on) {
      this.data.sound = on;
      if (on && !(Number(this.data.volume) > 0)) this.data.volume = 100;
      if (!on) this.data.volume = 0;
      try { window.__ladduVolume = on ? (Number(this.data.volume) || 100) : 0; } catch (e) {}
      this.save();
    },
    resetProgress() {
      this.data.stars = {}; this.data.stickers = {}; this.data.bonusStars = 0;
      this.save();
    }
  };
  /* Purane phantom/alias sticker asal sticker mein badlo,
     taaki album ginati duplicate na dikhaye. Kamaaya hua
     sticker mit-ta nahi — sirf uska sahi naam ho jata hai. */
  (function migrateStickers() {
    const st = State.data.stickers || {};
    let changed = false;
    Object.keys(st).forEach(id => {
      const canon = canonicalSticker(id);
      if (canon !== id) {
        if (!st[canon]) st[canon] = st[id];
        delete st[id]; changed = true;
      }
    });
    State.data.stickers = st;
    if (changed) store.save(State.data);
  })();
  /* Doosre tab mein sitaare/sticker badle to yahan bhi taaza:
     storage event se sync, stale ginati (153 vs 154) nahi. */
  window.addEventListener('storage', function (e) {
    if (!e || e.key !== KEY || !e.newValue) return;
    try {
      const fresh = JSON.parse(e.newValue);
      if (!fresh || typeof fresh !== 'object') return;
      State.data = Object.assign({ stars: {}, stickers: {}, sound: true }, fresh);
      if (window.SFX && SFX.setMuted) SFX.setMuted(!State.data.sound);
      try {
        window.__ladduVolume = typeof State.data.volume === 'number'
          ? State.data.volume : (State.data.sound ? 100 : 0);
      } catch (err) {}
      if (window.App) App.updateHUD();
      try { window.dispatchEvent(new CustomEvent('laddu-state-sync')); } catch (err) {}
    } catch (err) {}
  });

  const STICKERS = [
    { id: 'prank',   emoji: '😄', name: 'हँसी हीरो',        skill: 'ध्यान से देखना और ढूँढना', zone: 'कॉमेडी और प्रैंक' },
    { id: 'vlog',    emoji: '🎥', name: 'छोटा व्लॉगर',      skill: 'योजना बनाना और बात करना', zone: 'परिवार और व्लॉग' },
    { id: 'color',   emoji: '🌈', name: 'रंग चैम्पियन',     skill: 'रंग, आकार और गिनती', zone: 'कार्टून दुनिया' },
    { id: 'mystery', emoji: '🔍', name: 'रहस्य तोड़',       skill: 'सोचना और सुराग समझना', zone: 'रहस्य' },
    { id: 'craft',   emoji: '🖌️', name: 'कला उस्ताद',       skill: 'हाथों की कला', zone: 'चित्रकला और कला' },
    { id: 'music',   emoji: '🎵', name: 'सुर सेना',         skill: 'सुर, ताल और याद', zone: 'संगीत और नृत्य' },
    { id: 'dance',   emoji: '💃', name: 'नाचा नाची',        skill: 'ताल और तालमेल', zone: 'संगीत और नृत्य' },
    { id: 's1', emoji: '😜', name: 'हँसी की कहानी',   skill: 'दोस्ती और अच्छाई', zone: 'कहानी वाड़ी' },
    { id: 's2', emoji: '🏠', name: 'परिवार की यादें',  skill: 'परिवार का प्यार', zone: 'कहानी वाड़ी' },
    { id: 's3', emoji: '📺', name: 'मेरा कार्टून',       skill: 'अपनी कहानी बनाना', zone: 'कहानी वाड़ी' },
    { id: 's4', emoji: '🗝️', name: 'चाबी का रहस्य',    skill: 'सुराग से सोचना', zone: 'कहानी वाड़ी' },
    { id: 's5', emoji: '✂️', name: 'तोहफ़े का दिन',     skill: 'रीसायकल और कला', zone: 'कहानी वाड़ी' },
    { id: 's6', emoji: '🎂', name: 'जन्मदिन का जादू',  skill: 'साथ में गाना-नाचना', zone: 'कहानी वाड़ी' },
    { id: 'abc',     emoji: '🔤', name: 'ABC हीरो',        skill: 'English अक्षर पहचानना', zone: 'पढ़ाई वाड़ी' },
    { id: 'varn',    emoji: '✍️', name: 'अक्षर उस्ताद',     skill: 'स्वर और व्यंजन पहचानना', zone: 'पढ़ाई वाड़ी' },
    { id: 'ginti',   emoji: '🔢', name: 'गिनती बादशाह',    skill: 'छूकर गिनना, 1 से 20 तक', zone: 'पढ़ाई वाड़ी' },
    { id: 'manners', emoji: '🙏', name: 'संस्कार सितारा',   skill: 'अच्छी आदतें और शिष्टाचार', zone: 'पढ़ाई वाड़ी' },
    { id: 'istory',  emoji: '🪄', name: 'जादुई कहानी मास्टर', skill: 'खुद रास्ता चुनकर कहानी बनाना', zone: 'कहानी वाड़ी' },
    { id: 'puzzle',  emoji: '🧩', name: 'पहेली प्रो',        skill: 'tukde जोड़कर पूरी तस्वीर', zone: 'परिवार और व्लॉग' },
    { id: 'dhundho', emoji: '🫣', name: 'तेज़ नज़र',         skill: 'थोड़े में पहचानना', zone: 'परिवार और व्लॉग' },
    { id: 'kamra',   emoji: '👑', name: 'कमरा सजावट राजा',   skill: 'सारे सितारे इकट्ठे करके कमरा सजाना', zone: 'मस्ती वाड़ी' },
    { id: 'k1', emoji: '🎁', name: 'खज़ाना सितारा',  skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'k2', emoji: '🦄', name: 'जादुई दोस्त',    skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'k3', emoji: '🌈', name: 'इंद्रधनुष',      skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'k4', emoji: '🪁', name: 'पतंग बाज़',       skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'k5', emoji: '🍭', name: 'मीठा दिन',       skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'k6', emoji: '🦋', name: 'तितली दोस्त',    skill: 'रोज़ का surprise', zone: 'मस्ती वाड़ी' },
    { id: 'kavita', emoji: '🎶', name: 'कविता प्रेमी',    skill: 'पाँच कविताएँ सुनना', zone: 'कविता वाड़ी' },
    { id: 'suno',   emoji: '🎧', name: 'सुनने के उस्ताद', skill: 'सिर्फ़ सुनकर पहचानना', zone: 'पढ़ाई वाड़ी' },
    { id: 'bolo',   emoji: '🗣️', name: 'बोलने के हीरो',   skill: 'सुनकर खुद बोलना और दोहराना', zone: 'पढ़ाई वाड़ी' },
    { id: 'yatra', emoji: '🗺️', name: 'यात्रा हीरो', skill: 'साथ चलना, नक्शा, झोला', zone: 'लड़्डू की यात्रा' },
    { id: 'khazana', emoji: '🏛️', name: 'ख़ज़ाना हीरो', skill: 'टीम, कहानी, ख़ज़ाना', zone: 'ख़ज़ाना मंदिर' },
    { id: 'hansi-kila', emoji: '🏰', name: 'किला हीरो', skill: 'रुकावटें पार करना', zone: 'हँसी किला' },
    { id: 'guru',  emoji: '📚', name: 'कहानी गुरु',       skill: 'सारी 6 कहानियाँ (ख़ास!)', zone: 'कहानी वाड़ी' }
  ];

  const App = {
    screen: document.getElementById('screen'),
    overlay: document.getElementById('overlay'),
    screens: {},
    games: {},
    lastNav: { name: 'home', arg: null },
    greeted: false,

    nav(name, arg) {
      Speech.stop();
      if (window.StoryNarrator) window.StoryNarrator.stop();
      if (window.PoemPlayer) window.PoemPlayer.stop();
      if (window.SFX) SFX.stopBeat();
      this.lastNav = { name: name, arg: arg == null ? null : arg };
      /* Refresh par wahi screen wapas: current screen save karo.
         Parents gate refresh par nahi khulta (bachha seedha
         setting par na pahunche) — woh home jata hai. */
      try {
        const safeArg = (typeof arg === 'string' || typeof arg === 'number') ? arg : null;
        localStorage.setItem('laddu-last-screen', JSON.stringify({
          name: name === 'parents' ? 'home' : name, arg: safeArg, ts: Date.now()
        }));
      } catch (e) {}
      this.screen.innerHTML = '';
      const fn = this.screens[name];
      if (fn) fn(this.screen, arg);
      window.scrollTo(0, 0);
      this.updateHUD();
    },

    updateHUD() {
      const elx = document.getElementById('starCount');
      const bd = State.starBreakdown();
      if (elx) elx.textContent = bd.total;
      const bs = document.getElementById('btnStars');
      if (bs) bs.title = '⭐ ' + bd.total + ' = खेल के ' + bd.game +
        ' + सही जवाब के ' + bd.bonus + ' बोनस सितारे';
      const b = document.getElementById('btnSound');
      if (b) b.textContent = State.data.sound ? '🔊' : '🔇';
    },

    /* सितारे खेल के प्रदर्शन से आते हैं — opt.stars (1..3) */
    win(opt) {
      opt = opt || {};
      const earned = Math.max(1, Math.min(3, opt.stars || 1));
      const st = opt.sticker ? STICKERS.find(s => s.id === opt.sticker) : null;
      const first = st && !State.data.stickers[st.id];
      if (st) State.award(st.id);
      if (st && /^s[1-6]$/.test(st.id)) {
        const all = ['s1', 's2', 's3', 's4', 's5', 's6'].every(id => State.data.stickers[id]);
        if (all) State.award('guru');
      }
      if (opt.doneId) State.recordStars(opt.doneId, earned);
      FX.rain();
      SFX.chord();
      setTimeout(() => SFX.jingle(), 350);
      const o = this.overlay;
      o.className = 'overlay';
      o.innerHTML =
        '<div class="win-card pop-in">' +
          '<div class="win-trophy">🏆</div>' +
          '<div class="win-title">' + (opt.title || 'वाह!') + '</div>' +
          '<div class="win-sub">' + (opt.sub || 'बहुत बढ़िया खेले!') + '</div>' +
          (st
            ? '<div class="win-sticker pop-in"><span class="ws-emoji">' + st.emoji + '</span>' +
              '<span class="ws-name">' + (first ? '🎁 नया स्टिकर: ' : '') + st.name + '</span>' +
              '<span class="ws-skill">' + st.skill + '</span></div>'
            : '') +
          '<div class="win-stars">' + '⭐'.repeat(earned) + '☆'.repeat(3 - earned) + '</div>' +
          (earned < 3 ? '<div class="win-hint">और अच्छे से खेलो — 3 सितारे पाओ! 🌟</div>' : '') +
          '<div class="win-btns">' +
            '<button class="btn btn-primary" id="wAgain">🔁 फिर से</button>' +
            '<button class="btn btn-primary" id="wHome">🏡 घर</button>' +
          '</div>' +
        '</div>';
      o.querySelector('#wAgain').onclick = () => {
        SFX.pop();
        o.classList.add('hidden'); o.innerHTML = '';
        this.nav(opt.againName || this.lastNav.name, opt.againArg != null ? opt.againArg : this.lastNav.arg);
      };
      o.querySelector('#wHome').onclick = () => {
        SFX.pop();
        o.classList.add('hidden'); o.innerHTML = '';
        this.nav('home');
      };
      if (opt.say) Speech.say(opt.say, { stop: false });
    }
  };

  window.State = State;
  window.STICKERS = STICKERS;
  window.App = App;

  window.el = function (tag, cls, html) {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  };

  document.addEventListener('pointerdown', function (e) {
    SFX.unlock();
    if (!App.greeted) {
      App.greeted = true;
      Speech.say('नमस्ते लड़्डू! आज क्या खेलेंगे?');
    }
    if (e.target.closest('[data-notap]')) return;
    if (e.target.closest('button, .tap')) SFX.tap();
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    App.updateHUD();
    SFX.setMuted(!State.data.sound);
    document.getElementById('btnSound').onclick = function () {
      State.setSound(!State.data.sound);
      SFX.setMuted(!State.data.sound);
      if (State.data.sound) SFX.ding();
    };
    /* v27 home tap turant bahar nahi: khel ke beech pehla tap
       poochhe, doosra tap hi ghar. Home par ho to kuch nahi. */
    var _homeArm=0, _btnHome=document.getElementById('btnHome');
    _btnHome.onclick = function () {
      if (App.lastNav && App.lastNav.name === 'home') { SFX.pop(); return; }
      if (Date.now() - _homeArm < 2500) { _btnHome.textContent='🏡'; SFX.pop(); App.nav('home'); return; }
      _homeArm = Date.now(); _btnHome.textContent = '🏡 घर? फिर छुओ'; SFX.pop();
      setTimeout(function(){ _btnHome.textContent='🏡'; }, 2500);
    };
    document.getElementById('btnStars').onclick = function () { SFX.pop(); App.nav('album'); };
    /* Refresh ke baad wahi khel/screen (12 ghante ke andar ki
       haalat). Screen ab maujood na ho ya arg kharab ho to home. */
    let restored = false;
    try {
      const saved = JSON.parse(localStorage.getItem('laddu-last-screen') || 'null');
      if (saved && saved.name && saved.name !== 'home' && saved.name !== 'parents' &&
          App.screens[saved.name] && Date.now() - (saved.ts || 0) < 12 * 3600 * 1000) {
        App.nav(saved.name, saved.arg == null ? undefined : saved.arg);
        restored = true;
      }
    } catch (e) {}
    if (!restored) App.nav('home');
  });
})();
