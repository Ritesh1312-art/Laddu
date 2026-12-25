/* =========================================================
   लड़्डू PEAK — 3 saal ke bachhon ke liye
   Jaanwar Duniya (30 jaanwar, asal-jaisi synthesized awaazein),
   Suno-Bolo (listening + mic speaking), Rang-Aakaar, Ginti 1-10,
   Achhi Aadatein, Yaad Khel.
   NOTE: jaanwar awaazein Web Audio se live synthesize hoti hain
   (koi audio file nahi, copyright-safe) — asal recording nahi,
   par har jaanwar ki pehchan-wali boli ki nakal.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 30 JAANWAR ---------- */
  var ANIMALS = [
    { id:'dog', e:'🐶', hi:'कुत्ता', en:'Dog', boli:'भौं भौं', fact:'कुत्ता हमारा सबसे वफ़ादार दोस्त है!', snd:'bark', img:'assets/characters/dog.png', alias:['कुत्ता','kutta','dog','भौं'] },
    { id:'cat', e:'🐱', hi:'बिल्ली', en:'Cat', boli:'म्याऊँ', fact:'बिल्ली दूध पीती है और चूहे पकड़ती है!', snd:'meow', img:'assets/characters/mittu.jpg', alias:['बिल्ली','billi','cat','म्याऊँ','म्याऊ'] },
    { id:'cow', e:'🐮', hi:'गाय', en:'Cow', boli:'मूऊऊ', fact:'गाय हमें दूध देती है!', snd:'moo', alias:['गाय','gaay','cow'] },
    { id:'lion', e:'🦁', hi:'शेर', en:'Lion', boli:'दहाड़', fact:'शेर जंगल का राजा है!', snd:'roar', img:'assets/characters/lion.png', alias:['शेर','sher','lion'] },
    { id:'elephant', e:'🐘', hi:'हाथी', en:'Elephant', boli:'पाऊँ', fact:'हाथी की सूँड़ बहुत लंबी होती है!', snd:'trumpet', img:'assets/characters/elephant.png', alias:['हाथी','haathi','elephant'] },
    { id:'monkey', e:'🐵', hi:'बंदर', en:'Monkey', boli:'खुए खुए', fact:'बंदर पेड़ पर झूलता है और केला खाता है!', snd:'chatter', img:'assets/characters/monkey.png', alias:['बंदर','bandar','monkey'] },
    { id:'horse', e:'🐴', hi:'घोड़ा', en:'Horse', boli:'हिनहिनाहट', fact:'घोड़ा बहुत तेज़ दौड़ता है!', snd:'neigh', alias:['घोड़ा','ghoda','horse'] },
    { id:'duck', e:'🦆', hi:'बत्तख', en:'Duck', boli:'क्वैक क्वैक', fact:'बत्तख पानी में तैरती है!', snd:'quack', alias:['बत्तख','battakh','duck'] },
    { id:'frog', e:'🐸', hi:'मेंढक', en:'Frog', boli:'टर्ं टर्ं', fact:'मेंढक उछल-उछल कर चलता है!', snd:'croak', alias:['मेंढक','mendhak','frog'] },
    { id:'owl', e:'🦉', hi:'उल्लू', en:'Owl', boli:'हू हू', fact:'उल्लू रात में जागता है!', snd:'hoot', alias:['उल्लू','ullu','owl'] },
    { id:'parrot', e:'🦜', hi:'तोता', en:'Parrot', boli:'टैं टैं', fact:'तोता हमारी बोली दोहराता है!', snd:'parrot', img:'assets/characters/parrot.png', alias:['तोता','tota','parrot'] },
    { id:'peacock', e:'🦚', hi:'मोर', en:'Peacock', boli:'पीहू पीहू', fact:'मोर भारत का राष्ट्रीय पक्षी है!', snd:'peacock', img:'assets/characters/peacock.png', alias:['मोर','mor','peacock'] },
    { id:'snake', e:'🐍', hi:'साँप', en:'Snake', boli:'हिस्स', fact:'साँप के पैर नहीं होते, वह रेंगता है!', snd:'hiss', img:'assets/characters/snake.png', alias:['साँप','saanp','snake'] },
    { id:'goat', e:'🐐', hi:'बकरी', en:'Goat', boli:'मेँ मेँ', fact:'बकरी घास और पत्ते खाती है!', snd:'bleat', alias:['बकरी','bakri','goat'] },
    { id:'pig', e:'🐷', hi:'सूअर', en:'Pig', boli:'घुर्र घुर्र', fact:'सूअर की नाक गोल होती है!', snd:'oink', alias:['सूअर','suar','pig'] },
    { id:'hen', e:'🐔', hi:'मुर्गी', en:'Hen', boli:'कुकड़ू कूँ', fact:'मुर्गी अंडा देती है!', snd:'cluck', alias:['मुर्गी','murgi','hen','chicken'] },
    { id:'bee', e:'🐝', hi:'मधुमक्खी', en:'Bee', boli:'भिनभिन', fact:'मधुमक्खी फूलों से शहद बनाती है!', snd:'buzz', alias:['मधुमक्खी','madhumakkhi','bee'] },
    { id:'mouse', e:'🐭', hi:'चूहा', en:'Mouse', boli:'चूँ चूँ', fact:'चूहा बहुत छोटा और तेज़ होता है!', snd:'squeak', img:'assets/characters/rat.png', alias:['चूहा','chuha','mouse','rat'] },
    { id:'tiger', e:'🐯', hi:'बाघ', en:'Tiger', boli:'गरज', fact:'बाघ के शरीर पर काली धारियाँ होती हैं!', snd:'growl', alias:['बाघ','baagh','tiger'] },
    { id:'wolf', e:'🐺', hi:'भेड़िया', en:'Wolf', boli:'हूऊऊ', fact:'भेड़िया चाँद देखकर हूकता है!', snd:'howl', alias:['भेड़िया','bhediya','wolf'] },
    { id:'donkey', e:'🫏', hi:'गधा', en:'Donkey', boli:'ढेंचू ढेंचू', fact:'गधा बहुत मेहनती होता है!', snd:'bray', alias:['गधा','gadha','donkey'] },
    { id:'bear', e:'🐻', hi:'भालू', en:'Bear', boli:'घुर्राहट', fact:'भालू को शहद बहुत पसंद है!', snd:'bear', alias:['भालू','bhalu','bear'] },
    { id:'zebra', e:'🦓', hi:'ज़ेब्रा', en:'Zebra', boli:'हिनहिनाहट', fact:'ज़ेब्रा काला-सफ़ेद धारीदार होता है!', snd:'zebra', alias:['ज़ेब्रा','zebra'] },
    { id:'giraffe', e:'🦒', hi:'जिराफ़', en:'Giraffe', boli:'हम्म', fact:'जिराफ़ की गर्दन सबसे लंबी होती है!', snd:'hum', alias:['जिराफ़','giraffe'] },
    { id:'kangaroo', e:'🦘', hi:'कंगारू', en:'Kangaroo', boli:'धम धम', fact:'कंगारू के पेट पर थैली होती है!', snd:'thump', alias:['कंगारू','kangaroo'] },
    { id:'panda', e:'🐼', hi:'पांडा', en:'Panda', boli:'चीं चीं', fact:'पांडा बाँस खाता है!', snd:'panda', alias:['पांडा','panda'] },
    { id:'penguin', e:'🐧', hi:'पेंगुइन', en:'Penguin', boli:'क्वाँ क्वाँ', fact:'पेंगुइन बर्फ़ में रहता है!', snd:'penguin', alias:['पेंगुइन','penguin'] },
    { id:'dolphin', e:'🐬', hi:'डॉल्फ़िन', en:'Dolphin', boli:'सीटी', fact:'डॉल्फ़िन समुद्र में कूदती-खेलती है!', snd:'dolphin', alias:['डॉल्फ़िन','dolphin'] },
    { id:'whale', e:'🐳', hi:'व्हेल', en:'Whale', boli:'गाना', fact:'व्हेल समुद्र का सबसे बड़ा जानवर है!', snd:'whale', alias:['व्हेल','whale'] },
    { id:'squirrel', e:'🐿️', hi:'गिलहरी', en:'Squirrel', boli:'किचि किचि', fact:'गिलहरी की पूँछ झबरीली होती है!', snd:'squirrel', img:'assets/characters/squirrel.png', alias:['गिलहरी','gilhari','squirrel'] }
  ];

  /* ---------- JAANWAR AWAAZ SYNTH ---------- */
  var AC = null;
  function ctx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(c, t, dur, f0, f1, type, vol, dest) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || c.destination);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(c, t, dur, fType, f0, f1, vol, q) {
    var len = Math.max(1, (dur * c.sampleRate) | 0);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource(); src.buffer = buf;
    var flt = c.createBiquadFilter(); flt.type = fType || 'bandpass'; flt.Q.value = q || 1;
    flt.frequency.setValueAtTime(f0, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + dur + 0.05);
  }
  function vib(c, t, dur, f0, f1, rate, depth, type, vol) {
    var o = tone(c, t, dur, f0, f1, type, vol);
    var lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = rate; lg.gain.value = depth;
    lfo.connect(lg); lg.connect(o.frequency);
    lfo.start(t); lfo.stop(t + dur + 0.05);
  }

  var RECIPES = {
    bark: function (c, t) { [0, .28, .56].forEach(function (d) { noise(c, t + d, .16, 'bandpass', 900, 400, .5, 2); tone(c, t + d, .15, 420, 180, 'sawtooth', .18); }); },
    meow: function (c, t) { tone(c, t, .7, 620, 980, 'sine', .3); tone(c, t + .35, .55, 980, 520, 'sine', .28); tone(c, t, .7, 1240, 1960, 'triangle', .06); },
    moo: function (c, t) { vib(c, t, 1.1, 140, 95, 22, 18, 'sawtooth', .22); tone(c, t, 1.1, 280, 190, 'triangle', .12); },
    roar: function (c, t) { noise(c, t, 1.4, 'lowpass', 900, 300, .55, .7); vib(c, t, 1.4, 75, 55, 28, 22, 'sawtooth', .35); },
    growl: function (c, t) { noise(c, t, 1.0, 'lowpass', 700, 250, .45, .8); vib(c, t, 1.0, 65, 50, 32, 20, 'sawtooth', .3); },
    bear: function (c, t) { noise(c, t, 1.1, 'lowpass', 600, 220, .5, .7); vib(c, t, 1.1, 58, 45, 24, 16, 'sawtooth', .32); },
    trumpet: function (c, t) { vib(c, t, .9, 520, 880, 30, 60, 'sawtooth', .2); tone(c, t, .9, 1040, 1760, 'square', .05); },
    chatter: function (c, t) { for (var i = 0; i < 7; i++) tone(c, t + i * .13, .1, 1400 + Math.random() * 700, 900, 'square', .1); },
    neigh: function (c, t) { vib(c, t, .9, 900, 480, 38, 180, 'sawtooth', .16); },
    zebra: function (c, t) { vib(c, t, .7, 1100, 650, 34, 150, 'sawtooth', .14); tone(c, t + .75, .4, 900, 600, 'sawtooth', .1); },
    quack: function (c, t) { [0, .3, .6].forEach(function (d) { noise(c, t + d, .18, 'bandpass', 1100, 500, .45, 3); tone(c, t + d, .16, 320, 200, 'sawtooth', .12); }); },
    croak: function (c, t) { [0, .45].forEach(function (d) { vib(c, t + d, .35, 130, 90, 45, 45, 'square', .2); }); },
    hoot: function (c, t) { tone(c, t, .35, 380, 340, 'sine', .3); tone(c, t + .5, .55, 360, 300, 'sine', .3); },
    parrot: function (c, t) { [0, .25].forEach(function (d) { noise(c, t + d, .2, 'bandpass', 2600, 1800, .35, 4); tone(c, t + d, .18, 1800, 1300, 'square', .07); }); },
    peacock: function (c, t) { tone(c, t, .5, 1500, 2100, 'sine', .22); tone(c, t + .55, .6, 2100, 1400, 'sine', .22); },
    hiss: function (c, t) { noise(c, t, 1.3, 'highpass', 4500, 6000, .28, .7); },
    bleat: function (c, t) { vib(c, t, .8, 620, 520, 26, 90, 'sawtooth', .16); },
    oink: function (c, t) { [0, .35].forEach(function (d) { noise(c, t + d, .2, 'bandpass', 600, 300, .5, 2); tone(c, t + d, .18, 160, 90, 'square', .2); }); },
    cluck: function (c, t) { for (var i = 0; i < 4; i++) tone(c, t + i * .16, .1, 900, 500, 'square', .12); tone(c, t + .7, .7, 700, 1300, 'sawtooth', .12); },
    buzz: function (c, t) { vib(c, t, 1.4, 190, 230, 9, 35, 'sawtooth', .14); },
    squeak: function (c, t) { [0, .22, .44].forEach(function (d) { tone(c, t + d, .12, 2600, 3400, 'sine', .16); }); },
    howl: function (c, t) { tone(c, t, 1.6, 480, 760, 'sine', .28); tone(c, t + .8, 1.2, 760, 520, 'sine', .24); },
    bray: function (c, t) { vib(c, t, .5, 800, 1100, 30, 140, 'sawtooth', .16); vib(c, t + .55, .7, 1100, 600, 30, 140, 'sawtooth', .16); },
    hum: function (c, t) { tone(c, t, 1.2, 180, 150, 'sine', .3); tone(c, t, 1.2, 360, 300, 'triangle', .1); },
    thump: function (c, t) { [0, .4, .8].forEach(function (d) { tone(c, t + d, .22, 110, 45, 'sine', .5); noise(c, t + d, .12, 'lowpass', 400, 150, .25); }); },
    panda: function (c, t) { [0, .3].forEach(function (d) { tone(c, t + d, .22, 1500, 2100, 'sine', .18); }); },
    penguin: function (c, t) { [0, .3, .6].forEach(function (d) { noise(c, t + d, .2, 'bandpass', 1500, 900, .35, 3); tone(c, t + d, .18, 700, 500, 'square', .08); }); },
    dolphin: function (c, t) { for (var i = 0; i < 5; i++) tone(c, t + i * .14, .09, 3200, 4200, 'sine', .14); tone(c, t + .8, .5, 2400, 3600, 'sine', .16); },
    whale: function (c, t) { tone(c, t, 1.4, 320, 520, 'sine', .3); tone(c, t + 1.0, 1.4, 520, 260, 'sine', .28); },
    squirrel: function (c, t) { for (var i = 0; i < 6; i++) tone(c, t + i * .11, .07, 2200 + Math.random() * 600, 1700, 'square', .09); }
  };
  function playAnimal(a) {
    var c = ctx(); if (!c) return;
    if (window.State && !State.data.sound) return;
    (RECIPES[a.snd] || RECIPES.bark)(c, c.currentTime + 0.03);
  }

  /* ---------- helpers ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0; var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  function backBtn(stage, to) {
    var b = el('button', 'btn btn-back', '← पीछे');
    b.onclick = function () { SFX.pop(); App.nav(to || 'peak'); };
    stage.append(b);
  }
  function progress(stage, done, total) {
    var p = el('div', 'peak-progress', '⭐'.repeat(done) + '☆'.repeat(Math.max(0, total - done)));
    stage.append(p); return p;
  }
  var PRAISE = ['शाबाश! 🎉', 'वाह वाह! 🌟', 'बहुत बढ़िया! 🏆', 'तुम तो हीरो हो! 💪', 'क्या बात है! 🎈'];
  function praise() { return PRAISE[(Math.random() * PRAISE.length) | 0]; }

  /* stickers jodo (core ke STICKERS me) */
  [['peak-animals','🦁','जानवर दोस्त','30 जानवरों की बोली पहचानना','जानवर दुनिया'],
   ['peak-bolo','🎤','बोलने के चैम्पियन','माइक में बोलकर नाम बताना','सुनो-बोलो'],
   ['peak-rang','🌈','रंग-आकार हीरो','रंग और आकार पहचानना','रंग-आकार'],
   ['peak-ginti','🔢','गिनती स्टार','1 से 10 तक गिनना','गिनती'],
   ['peak-aadat','🙏','अच्छी आदत सितारा','हाथ धोना, ब्रश, सफ़ाई, धन्यवाद','अच्छी आदतें'],
   ['peak-yaad','🧠','याद के उस्ताद','देखकर याद रखना','याद खेल']
  ].forEach(function (s) {
    if (!STICKERS.find(function (x) { return x.id === s[0]; }))
      STICKERS.push({ id: s[0], emoji: s[1], name: s[2], skill: s[3], zone: s[4] });
  });

  /* ---------- PEAK HOME ---------- */
  App.screens.peak = function (stage) {
    stage.innerHTML = '';
    backBtn(stage, 'home');
    var hero = el('div', 'peak-hero pop-in');
    hero.innerHTML = '<h2>🌟 लड़्डू PEAK 🌟</h2><p>सुनो • बोलो • खेलो • सीखो!</p>';
    stage.append(hero);
    var cards = [
      ['🦁', 'जानवर दुनिया', '30 जानवर, असली जैसी बोली!', 'peakAnimals', 'linear-gradient(135deg,#f7971e,#ffd200)'],
      ['🎤', 'सुनो-बोलो', 'सुनो, पहचानो, माइक में बोलो!', 'peakBolo', 'linear-gradient(135deg,#ff416c,#ff4b2b)'],
      ['🌈', 'रंग-आकार', 'रंग ढूँढो, आकार मिलाओ!', 'peakRang', 'linear-gradient(135deg,#11998e,#38ef7d)'],
      ['🔢', 'गिनती 1-10', 'छू-छूकर गिनो!', 'peakGinti', 'linear-gradient(135deg,#43cea2,#185a9d)'],
      ['🙏', 'अच्छी आदतें', 'हाथ धोना, ब्रश, सफ़ाई!', 'peakAadat', 'linear-gradient(135deg,#ee5396,#f6d365)'],
      ['🧠', 'याद खेल', 'देखो, याद करो, बताओ!', 'peakYaad', 'linear-gradient(135deg,#7b2ff7,#f107a3)']
    ];
    var grid = el('div', 'peak-grid');
    cards.forEach(function (cd) {
      var b = el('button', 'peak-card pop-in');
      b.style.background = cd[4];
      b.innerHTML = '<span class="pe">' + cd[0] + '</span><span class="pn">' + cd[1] + '</span><span class="ps">' + cd[2] + '</span>';
      b.onclick = function () { SFX.ding(); App.nav(cd[3]); };
      grid.append(b);
    });
    stage.append(grid);
    Speech.say('लड़्डू पीक में स्वागत है! कोई एक खेल चुनो!');
  };

  /* ---------- 1) JAANWAR DUNIYA ---------- */
  App.screens.peakAnimals = function (stage) {
    stage.innerHTML = '';
    backBtn(stage);
    stage.append(el('div', 'album-head', '🦁 जानवर दुनिया'));
    stage.append(el('div', 'hint', 'किसी जानवर को छुओ — उसकी बोली सुनो, नाम सीखो! 🔊'));
    var grid = el('div', 'peak-animal-grid');
    ANIMALS.forEach(function (a) {
      var b = el('button', 'peak-animal pop-in');
      b.innerHTML = (a.img ? '<img src="' + a.img + '" alt="' + a.hi + '" loading="lazy" onerror="this.outerHTML=\'<span class=ae>' + a.e + '</span>\'"/>' : '<span class="ae">' + a.e + '</span>') +
        '<span class="an">' + a.hi + '</span><span class="aen">' + a.en + '</span>';
      b.onclick = function () { App.nav('peakAnimal', a.id); };
      grid.append(b);
    });
    stage.append(grid);
    stage.append(el('div', 'peak-note', 'आवाज़ें app के अंदर live बनती हैं (कोई file नहीं) — हर जानवर की पहचान-वाली बोली की नकल।'));
    Speech.say('जानवर दुनिया! किसी जानवर को छुओ!');
  };

  App.screens.peakAnimal = function (stage, id) {
    var a = ANIMALS.find(function (x) { return x.id === id; }) || ANIMALS[0];
    stage.innerHTML = '';
    backBtn(stage, 'peakAnimals');
    var st = el('div', 'peak-stage pop-in');
    st.innerHTML = (a.img ? '<img class="big-photo" src="' + a.img + '" alt="' + a.hi + '" onerror="this.outerHTML=\'<span class=big-emoji>' + a.e + '</span>\'"/>' : '<span class="big-emoji">' + a.e + '</span>') +
      '<div class="peak-name">' + a.hi + '</div><div class="peak-en">' + a.en + '</div>' +
      '<div class="peak-fact">💡 ' + a.fact + '</div>';
    stage.append(st);
    var b1 = el('button', 'btn btn-primary peak-bigbtn', '🔊 बोली सुनो — "' + a.boli + '"');
    b1.onclick = function () { playAnimal(a); FX.rain(); };
    var b2 = el('button', 'btn btn-primary peak-bigbtn', '🗣️ नाम सुनो');
    b2.onclick = function () {
      Speech.say(a.hi + '! ' + a.fact);
      setTimeout(function () { Speech.sayEn(a.en + '!'); }, 2600);
    };
    var b3 = el('button', 'btn btn-primary peak-bigbtn', '🎤 अब तुम बोलो — ये कौन है?');
    b3.onclick = function () { App.nav('peakSpeakOne', a.id); };
    var idx = ANIMALS.indexOf(a);
    var b4 = el('button', 'btn peak-bigbtn', '➡️ अगला जानवर');
    b4.onclick = function () { App.nav('peakAnimal', ANIMALS[(idx + 1) % ANIMALS.length].id); };
    stage.append(b1, b2, b3, b4);
    setTimeout(function () { playAnimal(a); }, 350);
    Speech.say(a.hi + '!');
  };

  /* ---------- mic speaking (ek jaanwar) ---------- */
  function listenOnce(onText, onFail) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { onFail('unsupported'); return null; }
    var r;
    try { r = new SR(); } catch (e) { onFail('unsupported'); return null; }
    r.lang = 'hi-IN'; r.interimResults = false; r.maxAlternatives = 5;
    var done = false;
    r.onresult = function (ev) {
      if (done) return; done = true;
      var texts = [];
      for (var i = 0; i < ev.results[0].length; i++) texts.push(ev.results[0][i].transcript);
      onText(texts);
    };
    r.onerror = function (ev) { if (!done) { done = true; onFail(ev.error || 'error'); } };
    r.onend = function () { if (!done) { done = true; onFail('no-speech'); } };
    try { r.start(); } catch (e) { onFail('error'); return null; }
    return r;
  }
  function matchAnimal(texts, a) {
    var joined = texts.join(' ').toLowerCase();
    return a.alias.some(function (al) { return joined.indexOf(al.toLowerCase()) !== -1; });
  }

  App.screens.peakSpeakOne = function (stage, id) {
    var a = ANIMALS.find(function (x) { return x.id === id; }) || ANIMALS[0];
    stage.innerHTML = '';
    backBtn(stage, 'peakAnimal');
    stage.append(el('div', 'peak-q', '🎤 माइक दबाओ और बोलो — ये कौन है?'));
    var st = el('div', 'peak-stage');
    st.innerHTML = '<span class="big-emoji">' + a.e + '</span>';
    stage.append(st);
    var msg = el('div', 'peak-q', '');
    var mic = el('button', 'peak-mic', '🎤');
    var said = el('button', 'btn btn-primary peak-bigbtn', '✅ मैंने बोल दिया!');
    said.style.display = 'none';
    function winIt() {
      SFX.jingle(); FX.rain();
      msg.textContent = praise() + ' ये है ' + a.hi + '!';
      Speech.say(praise() + ' ये है ' + a.hi + '!');
      State.recordStars('peak-bolo', 2); State.award('peak-bolo');
      setTimeout(function () { App.nav('peakAnimal', a.id); }, 2600);
    }
    mic.onclick = function () {
      Speech.stop();
      mic.classList.add('listening'); mic.textContent = '👂';
      msg.textContent = 'सुन रहा हूँ... बोलो!';
      listenOnce(function (texts) {
        mic.classList.remove('listening'); mic.textContent = '🎤';
        if (matchAnimal(texts, a)) winIt();
        else {
          msg.textContent = 'तुमने कहा: "' + texts[0] + '" — एक बार फिर बोलो! 💪';
          Speech.say('एक बार फिर बोलो! ये है ' + a.hi + ', बोलो ' + a.hi + '!');
          said.style.display = '';
        }
      }, function (err) {
        mic.classList.remove('listening'); mic.textContent = '🎤';
        msg.textContent = err === 'unsupported' || err === 'not-allowed'
          ? 'इसमें माइक नहीं चलता — मुँह से ज़ोर से बोलो, फिर हरा बटन दबाओ!'
          : 'आवाज़ नहीं आई — फिर से माइक दबाकर बोलो!';
        said.style.display = '';
      });
    };
    said.onclick = winIt;
    stage.append(mic, msg, said);
    Speech.say('माइक दबाओ और बोलो, ये कौन है?');
  };

  /* ---------- 2) SUNO-BOLO (listening quiz + speaking rounds) ---------- */
  App.screens.peakBolo = function (stage) {
    stage.innerHTML = '';
    backBtn(stage);
    stage.append(el('div', 'album-head', '🎤 सुनो-बोलो'));
    var b1 = el('button', 'btn btn-primary peak-bigbtn', '👂 बोली सुनो, जानवर पहचानो');
    b1.onclick = function () { App.nav('peakListen'); };
    var b2 = el('button', 'btn btn-primary peak-bigbtn', '🎤 तस्वीर देखो, नाम बोलो');
    b2.onclick = function () { App.nav('peakSpeak'); };
    stage.append(b1, b2);
    Speech.say('सुनो बोलो! बोली सुनकर पहचानो, या तस्वीर देखकर नाम बोलो!');
  };

  App.screens.peakListen = function (stage) {
    var rounds = pick(ANIMALS, 5), ri = 0, score = 0;
    function round() {
      stage.innerHTML = '';
      backBtn(stage, 'peakBolo');
      progress(stage, score, 5);
      if (ri >= rounds.length) {
        App.win({ title: '👂 सुनने के उस्ताद!', sub: score + '/5 सही पहचाने!', stars: score >= 5 ? 3 : score >= 3 ? 2 : 1,
          sticker: 'peak-animals', doneId: 'peak-listen', againName: 'peakListen', say: 'शाबाश! तुमने बोली सुनकर जानवर पहचाने!' });
        return;
      }
      var a = rounds[ri];
      var opts = shuffle([a].concat(pick(ANIMALS.filter(function (x) { return x.id !== a.id; }), 2)));
      stage.append(el('div', 'peak-q', '👂 बोली सुनो — कौन बोल रहा है?'));
      var hear = el('button', 'btn btn-primary peak-bigbtn', '🔊 बोली फिर सुनो');
      hear.onclick = function () { playAnimal(a); };
      stage.append(hear);
      var wrongs = 0;
      var grid = el('div', 'peak-opts');
      opts.forEach(function (o) {
        var b = el('button', 'peak-opt', '<span class="oe">' + o.e + '</span>' + o.hi);
        b.onclick = function () {
          if (o.id === a.id) {
            b.classList.add('right'); score++; SFX.jingle(); FX.rain();
            Speech.say(praise() + ' ये है ' + a.hi + '!');
            playAnimal(a);
            setTimeout(function () { ri++; round(); }, 1700);
          } else {
            b.classList.add('wrong'); wrongs++; SFX.boing();
            Speech.say('अरे नहीं! फिर सुनो!');
            playAnimal(a);
            if (wrongs >= 2) {
              grid.querySelectorAll('.peak-opt').forEach(function (x, xi) { if (opts[xi].id === a.id) x.classList.add('hint'); });
            }
          }
        };
        grid.append(b);
      });
      stage.append(grid);
      setTimeout(function () { playAnimal(a); }, 400);
      Speech.say('बोली सुनो, कौन बोल रहा है?');
    }
    round();
  };

  App.screens.peakSpeak = function (stage) {
    var rounds = pick(ANIMALS, 5), ri = 0, score = 0;
    function round() {
      stage.innerHTML = '';
      backBtn(stage, 'peakBolo');
      progress(stage, score, 5);
      if (ri >= rounds.length) {
        App.win({ title: '🎤 बोलने के चैम्पियन!', sub: score + '/5 नाम बोले!', stars: score >= 5 ? 3 : score >= 3 ? 2 : 1,
          sticker: 'peak-bolo', doneId: 'peak-speak', againName: 'peakSpeak', say: 'शाबाश! तुम बहुत अच्छा बोलते हो!' });
        return;
      }
      var a = rounds[ri];
      stage.append(el('div', 'peak-q', '🎤 माइक दबाओ, नाम बोलो — ये कौन है?'));
      var st = el('div', 'peak-stage'); st.innerHTML = '<span class="big-emoji">' + a.e + '</span>';
      stage.append(st);
      var msg = el('div', 'peak-q', '');
      var mic = el('button', 'peak-mic', '🎤');
      var said = el('button', 'btn btn-primary peak-bigbtn', '✅ मैंने बोल दिया!');
      said.style.display = 'none';
      var hint = el('button', 'btn peak-bigbtn', '💡 इशारा दो');
      hint.onclick = function () { playAnimal(a); Speech.say('इसकी बोली है ' + a.boli + '!'); };
      function winIt() {
        score++; SFX.jingle(); FX.rain();
        msg.textContent = praise() + ' ' + a.hi + '!';
        Speech.say(praise() + ' ये है ' + a.hi + '!');
        setTimeout(function () { ri++; round(); }, 1800);
      }
      mic.onclick = function () {
        Speech.stop();
        mic.classList.add('listening'); mic.textContent = '👂';
        msg.textContent = 'सुन रहा हूँ... बोलो!';
        listenOnce(function (texts) {
          mic.classList.remove('listening'); mic.textContent = '🎤';
          if (matchAnimal(texts, a)) winIt();
          else {
            msg.textContent = 'तुमने कहा: "' + texts[0] + '" — फिर बोलो! 💪';
            Speech.say('फिर बोलो! बोलो ' + a.hi + '!');
            said.style.display = '';
          }
        }, function (err) {
          mic.classList.remove('listening'); mic.textContent = '🎤';
          msg.textContent = (err === 'unsupported' || err === 'not-allowed')
            ? 'माइक नहीं चलता — ज़ोर से बोलो, फिर हरा बटन दबाओ!' : 'आवाज़ नहीं आई — फिर बोलो!';
          said.style.display = '';
        });
      };
      said.onclick = winIt;
      stage.append(mic, msg, said, hint);
      Speech.say('ये कौन है? माइक दबाकर नाम बोलो!');
    }
    round();
  };

  /* ---------- 3) RANG-AAKAAR ---------- */
  var COLORS = [
    { hi:'लाल', en:'Red', hex:'#ff3b30', e:'🍎' }, { hi:'नीला', en:'Blue', hex:'#0a84ff', e:'🐳' },
    { hi:'पीला', en:'Yellow', hex:'#ffd60a', e:'🍌' }, { hi:'हरा', en:'Green', hex:'#30d158', e:'🍏' },
    { hi:'नारंगी', en:'Orange', hex:'#ff9500', e:'🍊' }, { hi:'बैंगनी', en:'Purple', hex:'#bf5af2', e:'🍇' },
    { hi:'गुलाबी', en:'Pink', hex:'#ff6482', e:'🌸' }, { hi:'काला', en:'Black', hex:'#2c2c2e', e:'🐈‍⬛' },
    { hi:'सफ़ेद', en:'White', hex:'#ffffff', e:'☁️' }, { hi:'भूरा', en:'Brown', hex:'#a2845e', e:'🐻' }
  ];
  var SHAPES = [
    { hi:'गोल', en:'Circle', e:'⭕' }, { hi:'चौकोर', en:'Square', e:'🟦' },
    { hi:'त्रिकोण', en:'Triangle', e:'🔺' }, { hi:'सितारा', en:'Star', e:'⭐' },
    { hi:'दिल', en:'Heart', e:'❤️' }, { hi:'अंडाकार', en:'Oval', e:'🥚' }
  ];
  App.screens.peakRang = function (stage) {
    var rounds = pick(COLORS, 3).map(function (c) { return { kind:'color', item:c }; })
      .concat(pick(SHAPES, 2).map(function (s) { return { kind:'shape', item:s }; }));
    rounds = shuffle(rounds);
    var ri = 0, score = 0;
    function round() {
      stage.innerHTML = '';
      backBtn(stage);
      progress(stage, score, 5);
      if (ri >= rounds.length) {
        App.win({ title: '🌈 रंग-आकार हीरो!', sub: score + '/5 सही!', stars: score >= 5 ? 3 : score >= 3 ? 2 : 1,
          sticker: 'peak-rang', doneId: 'peak-rang', againName: 'peakRang', say: 'शाबाश! रंग और आकार सब पहचान लिए!' });
        return;
      }
      var r = rounds[ri], pool = r.kind === 'color' ? COLORS : SHAPES;
      var opts = shuffle([r.item].concat(pick(pool.filter(function (x) { return x.hi !== r.item.hi; }), 2)));
      stage.append(el('div', 'peak-q', r.kind === 'color' ? '🎨 "' + r.item.hi + '" रंग कौन-सा है?' : '🔷 "' + r.item.hi + '" आकार कौन-सा है?'));
      var wrongs = 0;
      var grid = el('div', 'peak-opts');
      opts.forEach(function (o) {
        var b = el('button', 'peak-opt');
        if (r.kind === 'color') {
          b.innerHTML = '<span class="oe" style="display:block;width:90px;height:90px;margin:0 auto;border-radius:50%;background:' + o.hex + ';border:4px solid #ddd"></span>' + o.e;
        } else b.innerHTML = '<span class="oe">' + o.e + '</span>';
        b.onclick = function () {
          if (o.hi === r.item.hi) {
            b.classList.add('right'); score++; SFX.jingle(); FX.rain();
            Speech.say(praise() + ' ये है ' + r.item.hi + '!');
            setTimeout(function () { ri++; round(); }, 1600);
          } else {
            b.classList.add('wrong'); wrongs++; SFX.boing();
            Speech.say('फिर देखो! ' + r.item.hi + ' ढूँढो!');
            if (wrongs >= 2) grid.querySelectorAll('.peak-opt').forEach(function (x, xi) { if (opts[xi].hi === r.item.hi) x.classList.add('hint'); });
          }
        };
        grid.append(b);
      });
      stage.append(grid);
      Speech.say((r.kind === 'color' ? r.item.hi + ' रंग' : r.item.hi + ' आकार') + ' कौन-सा है? छुओ!');
    }
    round();
  };

  /* ---------- 4) GINTI 1-10 ---------- */
  var NUM_HI = ['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस'];
  App.screens.peakGinti = function (stage) {
    stage.innerHTML = '';
    backBtn(stage);
    stage.append(el('div', 'album-head', '🔢 गिनती 1-10'));
    var b1 = el('button', 'btn btn-primary peak-bigbtn', '👆 छू-छूकर गिनो');
    b1.onclick = function () { App.nav('peakCount'); };
    var b2 = el('button', 'btn btn-primary peak-bigbtn', '❓ कितने हैं? बताओ');
    b2.onclick = function () { App.nav('peakHowMany'); };
    stage.append(b1, b2);
    Speech.say('गिनती खेल! छू छूकर गिनो, या बताओ कितने हैं!');
  };
  App.screens.peakCount = function (stage) {
    var n = 1 + ((Math.random() * 10) | 0);
    var things = ['🍎','⭐','🦋','🌸','🍊','🐦','🎈','🍓'];
    var thing = things[(Math.random() * things.length) | 0];
    var counted = 0;
    stage.innerHTML = '';
    backBtn(stage, 'peakGinti');
    stage.append(el('div', 'peak-q', '👆 हर एक को छुओ और गिनो!'));
    var num = el('div', 'peak-num', '0');
    var wrap = el('div', 'peak-count');
    for (var i = 0; i < n; i++) {
      (function () {
        var b = el('button', '', thing);
        b.style.cssText = 'font-size:76px;background:none;border:none;cursor:pointer;padding:4px';
        b.onclick = function () {
          if (b.disabled) return;
          b.disabled = true; b.style.opacity = '.35'; b.style.transform = 'scale(1.25)';
          counted++; num.textContent = counted;
          SFX.ding(); Speech.say(NUM_HI[counted] + '!');
          if (counted >= n) {
            setTimeout(function () {
              App.win({ title: '🔢 गिनती स्टार!', sub: 'कुल ' + n + ' गिने — ' + NUM_HI[n] + '!', stars: 3,
                sticker: 'peak-ginti', doneId: 'peak-count', againName: 'peakCount', say: 'शाबाश! कुल ' + NUM_HI[n] + ' हैं!' });
            }, 900);
          }
        };
        wrap.append(b);
      })();
    }
    stage.append(num, wrap);
    Speech.say('हर एक को छुओ और गिनो!');
  };
  App.screens.peakHowMany = function (stage) {
    var rounds = pick([1,2,3,4,5,6,7,8,9,10], 5), ri = 0, score = 0;
    function round() {
      stage.innerHTML = '';
      backBtn(stage, 'peakGinti');
      progress(stage, score, 5);
      if (ri >= rounds.length) {
        App.win({ title: '🔢 गिनती स्टार!', sub: score + '/5 सही गिने!', stars: score >= 5 ? 3 : score >= 3 ? 2 : 1,
          sticker: 'peak-ginti', doneId: 'peak-howmany', againName: 'peakHowMany', say: 'शाबाश! गिनती पक्की हो गई!' });
        return;
      }
      var n = rounds[ri];
      var things = ['🍎','⭐','🦋','🌸','🎈'];
      var thing = things[(Math.random() * things.length) | 0];
      stage.append(el('div', 'peak-q', '❓ कितने हैं? गिनकर बताओ!'));
      stage.append(el('div', 'peak-count', thing.repeat(n)));
      var opts = shuffle([n, n === 10 ? 9 : n + 1, n === 1 ? 2 : n - 1]);
      var grid = el('div', 'peak-opts');
      opts.forEach(function (o) {
        var b = el('button', 'peak-opt', '<span class="oe">' + o + '</span>' + NUM_HI[o]);
        b.onclick = function () {
          if (o === n) {
            b.classList.add('right'); score++; SFX.jingle(); FX.rain();
            Speech.say(praise() + ' ' + NUM_HI[n] + ' हैं!');
            setTimeout(function () { ri++; round(); }, 1600);
          } else { b.classList.add('wrong'); SFX.boing(); Speech.say('फिर गिनो! एक, दो, तीन...'); }
        };
        grid.append(b);
      });
      stage.append(grid);
      Speech.say('कितने हैं? गिनकर बताओ!');
    }
    round();
  };

  /* ---------- 5) ACHHI AADATEIN ---------- */
  var HABITS = [
    { id:'haath', e:'🧼', name:'हाथ धोना', steps:[['🚰','नल खोलो'],['🧼','साबुन लगाओ'],['👐','रगड़ो-रगड़ो'],['💧','धो लो'],['🧻','पोंछ लो']], say:'खाना खाने से पहले हाथ धोना चाहिए! क्रम से छुओ!' },
    { id:'brush', e:'🪥', name:'ब्रश करना', steps:[['🪥','ब्रश लो'],['🦷','दाँत रगड़ो'],['😁','ऊपर-नीचे'],['💧','कुल्ला करो'],['😀','मुस्कुराओ']], say:'सुबह उठकर ब्रश करना चाहिए! क्रम से छुओ!' },
    { id:'sametna', e:'🧸', name:'खिलौने समेटना', steps:[['🧸','टेडी उठाओ'],['🚗','गाड़ी उठाओ'],['⚽','गेंद उठाओ'],['📦','डिब्बे में डालो'],['👏','शाबाश']], say:'खेलने के बाद खिलौने समेटने चाहिए! क्रम से छुओ!' },
    { id:'dhanyavaad', e:'🙏', name:'धन्यवाद बोलना', steps:[['🎁','तोहफ़ा मिला'],['😊','मुस्कुराओ'],['🙏','धन्यवाद बोलो'],['❤️','प्यार बाँटो'],['🌟','अच्छे बच्चे']], say:'कुछ मिले तो धन्यवाद बोलना चाहिए! क्रम से छुओ!' },
    { id:'kripya', e:'🤲', name:'कृपया बोलना', steps:[['🍎','सेब चाहिए'],['🤲','कृपया बोलो'],['😊','प्यार से माँगो'],['🍎','सेब मिला'],['🙏','धन्यवाद']], say:'कुछ माँगना हो तो कृपया बोलना चाहिए! क्रम से छुओ!' },
    { id:'namaste', e:'👋', name:'नमस्ते करना', steps:[['👴','दादा जी आए'],['🙏','हाथ जोड़ो'],['😊','नमस्ते बोलो'],['👵','दादी खुश'],['❤️','आशीर्वाद']], say:'बड़ों को नमस्ते करना चाहिए! क्रम से छुओ!' }
  ];
  App.screens.peakAadat = function (stage) {
    stage.innerHTML = '';
    backBtn(stage);
    stage.append(el('div', 'album-head', '🙏 अच्छी आदतें'));
    stage.append(el('div', 'hint', 'एक आदत चुनो और क्रम से खेलो!'));
    var grid = el('div', 'peak-grid');
    HABITS.forEach(function (h) {
      var b = el('button', 'peak-card pop-in');
      b.style.background = 'linear-gradient(135deg,#ee5396,#f6d365)';
      b.innerHTML = '<span class="pe">' + h.e + '</span><span class="pn">' + h.name + '</span>';
      b.onclick = function () { App.nav('peakHabit', h.id); };
      grid.append(b);
    });
    stage.append(grid);
    Speech.say('अच्छी आदतें! एक आदत चुनो!');
  };
  App.screens.peakHabit = function (stage, id) {
    var h = HABITS.find(function (x) { return x.id === id; }) || HABITS[0];
    var next = 0;
    stage.innerHTML = '';
    backBtn(stage, 'peakAadat');
    stage.append(el('div', 'peak-q', h.e + ' ' + h.name + ' — क्रम से छुओ!'));
    var wrap = el('div', 'peak-steps');
    var btns = h.steps.map(function (s, i) {
      var b = el('button', 'peak-step', s[0] + '<span>' + s[1] + '</span>');
      b.onclick = function () {
        if (i === next) {
          b.classList.add('on'); next++; SFX.ding();
          Speech.say(s[1] + '!');
          if (next >= h.steps.length) {
            setTimeout(function () {
              App.win({ title: '🙏 ' + h.name + ' सीख गए!', sub: 'तुम बहुत अच्छे बच्चे हो!', stars: 3,
                sticker: 'peak-aadat', doneId: 'peak-habit-' + h.id, againName: 'peakAadat', say: 'शाबाश! ' + h.name + ' सीख गए!' });
            }, 800);
          }
        } else { SFX.boing(); Speech.say('पहले ' + h.steps[next][1] + '!'); }
      };
      wrap.append(b);
      return b;
    });
    stage.append(wrap);
    Speech.say(h.say);
  };

  /* ---------- 6) YAAD KHEL ---------- */
  App.screens.peakYaad = function (stage) {
    stage.innerHTML = '';
    backBtn(stage);
    stage.append(el('div', 'album-head', '🧠 याद खेल'));
    var b1 = el('button', 'btn btn-primary peak-bigbtn', '🫣 देखो, छिपेगा, बताओ');
    b1.onclick = function () { App.nav('peakYaad1'); };
    var b2 = el('button', 'btn btn-primary peak-bigbtn', '🃏 जोड़ी मिलाओ');
    b2.onclick = function () { App.nav('peakYaad2'); };
    stage.append(b1, b2);
    Speech.say('याद खेल! देखो और याद करो!');
  };
  App.screens.peakYaad1 = function (stage) {
    var rounds = 0, score = 0;
    function round() {
      stage.innerHTML = '';
      backBtn(stage, 'peakYaad');
      progress(stage, score, 3);
      if (rounds >= 3) {
        App.win({ title: '🧠 याद के उस्ताद!', sub: score + '/3 याद रखा!', stars: score >= 3 ? 3 : score >= 2 ? 2 : 1,
          sticker: 'peak-yaad', doneId: 'peak-yaad1', againName: 'peakYaad1', say: 'शाबाश! तुम्हारी याद बहुत तेज़ है!' });
        return;
      }
      var shown = pick(ANIMALS, 3);
      var ask = shown[(Math.random() * 3) | 0];
      stage.append(el('div', 'peak-q', '👀 अच्छे से देखो और याद करो!'));
      var grid = el('div', 'peak-opts');
      shown.forEach(function (a) { grid.append(el('div', 'peak-opt', '<span class="oe">' + a.e + '</span>' + a.hi)); });
      stage.append(grid);
      Speech.say('देखो! ' + shown.map(function (a) { return a.hi; }).join(', ') + '! याद करो!');
      setTimeout(function () {
        stage.innerHTML = '';
        backBtn(stage, 'peakYaad');
        progress(stage, score, 3);
        stage.append(el('div', 'peak-q', '🫣 छिप गए! इनमें "' + ask.hi + '" कौन-सा था?'));
        var opts = shuffle(shown.concat(pick(ANIMALS.filter(function (x) { return shown.indexOf(x) === -1; }), 1)));
        var g2 = el('div', 'peak-opts');
        opts.forEach(function (o) {
          var b = el('button', 'peak-opt', '<span class="oe">' + o.e + '</span>' + o.hi);
          b.onclick = function () {
            if (o.id === ask.id) {
              b.classList.add('right'); score++; SFX.jingle(); FX.rain();
              Speech.say(praise() + ' याद था!');
            } else { b.classList.add('wrong'); SFX.boing(); Speech.say('अरे! वो ' + ask.hi + ' था! अगली बार याद रखना!'); }
            rounds++;
            setTimeout(round, 1800);
          };
          g2.append(b);
        });
        stage.append(g2);
        Speech.say('छिप गए! इनमें ' + ask.hi + ' कौन सा था?');
      }, 4200);
    }
    round();
  };
  App.screens.peakYaad2 = function (stage) {
    var pairs = pick(ANIMALS, 3);
    var cards = shuffle(pairs.concat(pairs));
    var open = [], doneCount = 0, lock = false;
    stage.innerHTML = '';
    backBtn(stage, 'peakYaad');
    stage.append(el('div', 'peak-q', '🃏 पत्ते पलटो, एक जैसी जोड़ी मिलाओ!'));
    var grid = el('div', 'peak-mem');
    cards.forEach(function (a) {
      var b = el('button', 'peak-memcard', '❓');
      b.onclick = function () {
        if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
        b.textContent = a.e; b.classList.add('open'); SFX.pop();
        Speech.say(a.hi + '!');
        open.push({ b: b, a: a });
        if (open.length === 2) {
          if (open[0].a.id === open[1].a.id) {
            open.forEach(function (o) { o.b.classList.add('done'); });
            doneCount++; open = []; SFX.jingle(); FX.rain();
            Speech.say(praise() + ' जोड़ी मिल गई!');
            if (doneCount >= 3) setTimeout(function () {
              App.win({ title: '🧠 याद के उस्ताद!', sub: 'सारी जोड़ियाँ मिल गईं!', stars: 3,
                sticker: 'peak-yaad', doneId: 'peak-yaad2', againName: 'peakYaad2', say: 'शाबाश! सारी जोड़ियाँ मिल गईं!' });
            }, 900);
          } else {
            lock = true;
            var tmp = open; open = [];
            setTimeout(function () {
              tmp.forEach(function (o) { o.b.textContent = '❓'; o.b.classList.remove('open'); });
              lock = false;
            }, 1100);
          }
        }
      };
      grid.append(b);
    });
    stage.append(grid);
    Speech.say('पत्ते पलटो और एक जैसी जोड़ी मिलाओ!');
  };

  window.PeakAnimals = ANIMALS;
  window.PeakPlayAnimal = playAnimal;
})();
