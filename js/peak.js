/* =========================================================
   लड़्डू PEAK — 3 saal ke bachhon ke liye
   Jaanwar Duniya (54 jaanwar, asal-jaisi synthesized awaazein),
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
    { id:'cat', e:'🐱', hi:'बिल्ली', en:'Cat', boli:'म्याऊँ', fact:'बिल्ली दूध पीती है और चूहे पकड़ती है!', snd:'meow', img:'assets/pixar/animals.webp', alias:['बिल्ली','billi','cat','म्याऊँ','म्याऊ'] },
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
    { id:'squirrel', e:'🐿️', hi:'गिलहरी', en:'Squirrel', boli:'किचि किचि', fact:'गिलहरी की पूँछ झबरीली होती है!', snd:'squirrel', img:'assets/characters/squirrel.png', alias:['गिलहरी','gilhari','squirrel'] },
  { id:'buffalo',   e:'🐃', hi:'भैंस',        en:'Buffalo',   boli:'मूऊँ-मूऊँ',   fact:'भैंस हमें दूध देती है।',                              snd:'moo',     alias:['भैंस','bhains','buffalo'] },
  { id:'sheep',     e:'🐑', hi:'भेड़',        en:'Sheep',     boli:'में-में',     fact:'भेड़ की ऊन बहुत नरम होती है।',                        snd:'bleat',   alias:['भेड़','bhed','sheep'] },
  { id:'rabbit',    e:'🐰', hi:'खरगोश',       en:'Rabbit',    boli:'चीं-चीं',     fact:'खरगोश के कान लंबे होते हैं, वह गाजर खाता है।',        snd:'squeak',  alias:['खरगोश','khargosh','rabbit','bunny'] },
  { id:'deer',      e:'🦌', hi:'हिरण',        en:'Deer',      boli:'हूँ-हूँ',     fact:'हिरण बहुत तेज़ दौड़ता है।',                           snd:'bleat',   alias:['हिरण','hiran','deer'] },
  { id:'fox',       e:'🦊', hi:'लोमड़ी',      en:'Fox',       boli:'यिप-यिप',     fact:'लोमड़ी की पूँछ बड़ी और झबरीली होती है।',               snd:'yip',     alias:['लोमड़ी','lomdi','fox'] },
  { id:'camel',     e:'🐫', hi:'ऊँट',         en:'Camel',     boli:'घुर्र-घुर्र',  fact:'ऊँट रेगिस्तान में चलता है, उसकी पीठ पर कूबड़ होता है।', snd:'grunt',   alias:['ऊँट','oont','camel'] },
  { id:'hippo',     e:'🦛', hi:'दरियाई घोड़ा', en:'Hippo',     boli:'हूँफ-हूँफ',   fact:'दरियाई घोड़ा पानी में रहता है, उसका मुँह बहुत बड़ा होता है।', snd:'grunt', alias:['दरियाई घोड़ा','dariyai ghoda','hippo','hippopotamus'] },
  { id:'rhino',     e:'🦏', hi:'गैंडा',       en:'Rhino',     boli:'फुफ्फ-फुफ्फ', fact:'गैंडे की नाक पर एक सींग होता है।',                     snd:'snort',   alias:['गैंडा','gainda','rhino','rhinoceros'] },
  { id:'crocodile', e:'🐊', hi:'मगरमच्छ',     en:'Crocodile', boli:'गुर्र-गुर्र',  fact:'मगरमच्छ के दाँत बड़े और तेज़ होते हैं।',               snd:'growl',   alias:['मगरमच्छ','magarmachh','crocodile','croc'] },
  { id:'turtle',    e:'🐢', hi:'कछुआ',        en:'Turtle',    boli:'हूँ-हूँ',     fact:'कछुआ धीरे चलता है, उसका घर उसकी पीठ पर होता है।',      snd:'hum',     alias:['कछुआ','kachhua','turtle'] },
  { id:'octopus',   e:'🐙', hi:'ऑक्टोपस',     en:'Octopus',   boli:'बुल-बुल',     fact:'ऑक्टोपस की आठ बाँहें होती हैं।',                      snd:'bubble',  alias:['ऑक्टोपस','octopus'] },
  { id:'shark',     e:'🦈', hi:'शार्क',       en:'Shark',     boli:'छप-छप',       fact:'शार्क समुद्र में तैरती है, उसके दाँत बहुत तेज़ होते हैं।', snd:'bubble', alias:['शार्क','shark'] },
  { id:'bat',       e:'🦇', hi:'चमगादड़',     en:'Bat',       boli:'चीं-चीं',     fact:'चमगादड़ रात में उड़ता है और उल्टा लटकता है।',          snd:'squeak',  alias:['चमगादड़','chamgadad','bat'] },
  { id:'butterfly', e:'🦋', hi:'तितली',       en:'Butterfly', boli:'फड़-फड़',     fact:'तितली के पंख रंग-बिरंगे होते हैं, वह फूलों पर बैठती है।', snd:'flutter', alias:['तितली','titli','butterfly'] },
  { id:'ant',       e:'🐜', hi:'चींटी',       en:'Ant',       boli:'चिट-चिट',     fact:'चींटी छोटी होती है, पर अपने से बड़ा खाना उठा लेती है।', snd:'squeak',  alias:['चींटी','cheenti','ant'] },
  { id:'spider',    e:'🕷️', hi:'मकड़ी',       en:'Spider',    boli:'टिप-टिप',     fact:'मकड़ी अपना जाला खुद बुनती है।',                       snd:'hum',     alias:['मकड़ी','makdi','spider'] },
  { id:'crab',      e:'🦀', hi:'केकड़ा',      en:'Crab',      boli:'कट-कट',       fact:'केकड़ा तिरछा चलता है, उसके दो बड़े पंजे होते हैं।',    snd:'click',   alias:['केकड़ा','kekda','crab'] },
  { id:'jellyfish', e:'🪼', hi:'जेलीफ़िश',    en:'Jellyfish', boli:'झप-झप',       fact:'जेलीफ़िश बहुत नरम होती है, उसकी हड्डियाँ नहीं होतीं।',  snd:'bubble',  alias:['जेलीफ़िश','jellyfish'] },
  { id:'seal',      e:'🦭', hi:'सील',         en:'Seal',      boli:'अर्फ-अर्फ',   fact:'सील पानी में तैरती है और ताली बजाती है।',              snd:'bark',    alias:['सील','seal'] },
  { id:'koala',     e:'🐨', hi:'कोआला',       en:'Koala',     boli:'ऊँ-ऊँ',       fact:'कोआला पेड़ पर रहता है और बहुत सोता है।',               snd:'hum',     alias:['कोआला','koala'] },
  { id:'sloth',     e:'🦥', hi:'स्लॉथ',       en:'Sloth',     boli:'हूँऊँ-हूँऊँ', fact:'स्लॉथ पेड़ पर बहुत धीरे-धीरे चलता है।',                snd:'hum',     alias:['स्लॉथ','sloth'] },
  { id:'flamingo',  e:'🦩', hi:'फ्लेमिंगो',   en:'Flamingo',  boli:'होंक-होंक',   fact:'फ्लेमिंगो गुलाबी होता है और एक टाँग पर खड़ा होता है।', snd:'honk',    alias:['फ्लेमिंगो','flamingo','गुलाबी पक्षी'] },
  { id:'eagle',     e:'🦅', hi:'बाज़',        en:'Eagle',     boli:'क्रीं-क्रीं',  fact:'बाज़ बहुत ऊँचा उड़ता है, उसकी आँखें बहुत तेज़ होती हैं।', snd:'screech', alias:['बाज़','baaz','eagle','गरुड़'] },
  { id:'crow',      e:'🐦', hi:'कौआ',         en:'Crow',      boli:'काँव-काँव',   fact:'कौआ काला होता है और बहुत चालाक होता है।',             snd:'caw',     alias:['कौआ','kauwa','crow'] }
  ];

  /* Asal recordings (Wikimedia Commons, free license) — sounds-data.js se */
  if (window.RealSounds) ANIMALS.forEach(function (a) { if (RealSounds[a.id]) a.real = RealSounds[a.id]; });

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
    squirrel: function (c, t) { for (var i = 0; i < 6; i++) tone(c, t + i * .11, .07, 2200 + Math.random() * 600, 1700, 'square', .09); },
    yip: function (c, t) { [0,.18,.36].forEach(function(d){ tone(c,t+d,.1,900,1500,'triangle',.2); }); },
    grunt: function (c, t) { [0,.45].forEach(function(d){ vib(c,t+d,.35,110,80,18,25,'sawtooth',.28); noise(c,t+d,.3,'lowpass',500,200,.25); }); },
    snort: function (c, t) { [0,.3].forEach(function(d){ noise(c,t+d,.18,'bandpass',700,300,.5,1.5); }); },
    bubble: function (c, t) { for(var i=0;i<6;i++) tone(c,t+i*.16,.12,300+Math.random()*300,900,'sine',.16); },
    flutter: function (c, t) { for(var i=0;i<8;i++) noise(c,t+i*.09,.06,'highpass',2500,3500,.12); },
    click: function (c, t) { [0,.15,.3,.5].forEach(function(d){ noise(c,t+d,.03,'highpass',2200,3000,.4); }); },
    honk: function (c, t) { [0,.32].forEach(function(d){ vib(c,t+d,.24,380,320,30,40,'sawtooth',.18); }); },
    screech: function (c, t) { vib(c,t,.55,2200,900,25,120,'sine',.22); },
    caw: function (c, t) { [0,.3].forEach(function(d){ noise(c,t+d,.18,'bandpass',900,500,.45,2); tone(c,t+d,.16,620,400,'sawtooth',.14); }); }
  };
  var realAudio = null;
  function playSynth(a) {
    var c = ctx(); if (!c) return;
    (RECIPES[a.snd] || RECIPES.bark)(c, c.currentTime + 0.03);
  }
  function playAnimal(a) {
    if (window.State && !State.data.sound) return;
    if (a.real) {
      try {
        if (realAudio) { realAudio.pause(); }
        realAudio = new Audio(a.real);
        realAudio.volume = 1;
        var thisAudio = realAudio;
        setTimeout(function () { try { thisAudio.pause(); } catch (e) {} }, 5000);
        var pr = realAudio.play();
        if (pr && pr.catch) pr.catch(function () { playSynth(a); });
        realAudio.onerror = function () { playSynth(a); };
        return;
      } catch (e) { /* fallback neeche */ }
    }
    playSynth(a);
  }
  function realCount() { return ANIMALS.filter(function (a) { return !!a.real; }).length; }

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
  [['peak-animals','🦁','जानवर दोस्त','54 जानवरों की बोली पहचानना','जानवर दुनिया'],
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
      ['🌍', 'जादुई दुनिया', 'बिना बटन! बोलो और खेलो!', 'peakWorld', 'linear-gradient(135deg,#00c9ff,#92fe9d)'],
      ['🗺️', 'लड़्डू की यात्रा', 'लड़्डू तुमसे बात करेगा, साथ चलो!', 'peakAdventure', 'linear-gradient(135deg,#f953c6,#b91d73)'],
      ['🦁', 'जानवर दुनिया', '54 जानवर, बोली सुनो!', 'peakAnimals', 'linear-gradient(135deg,#f7971e,#ffd200)'],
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
    stage.append(el('div', 'peak-note', '🔊 ' + realCount() + '/' + ANIMALS.length + ' जानवरों की असली recording है (Wikimedia Commons, free license)। बाकी की बोली app live बनाता है।'));
    var cred = el('button', 'btn peak-bigbtn', '📜 आवाज़ों के श्रेय (Credits)');
    cred.onclick = function () { App.nav('peakCredits'); };
    stage.append(cred);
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
    var b1 = el('button', 'btn btn-primary peak-bigbtn', (a.real ? '🔊 असली बोली सुनो — "' : '🔊 बोली सुनो — "') + a.boli + '"');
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

  /* ---------- MIC permission + AUTO-LISTEN ----------
     Sach: browser bina permission mic NAHI dega, aur bina user tap ke
     awaaz (speaker/TTS) bhi block karta hai. Isliye: pehli baar ek bada
     button -> permission + speaker unlock ek saath. Uske baad speaking
     game mein mic KHUD chalu ho jata hai (auto-listen), button dabana
     nahi padta. Permission yaad browser rakhta hai (site settings). */
  var MicState = {
    granted: false, denied: false,
    supported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    auto: true,
    load: function () {
      try {
        this.auto = localStorage.getItem('laddu-auto-listen') !== '0';
        this.granted = localStorage.getItem('laddu-mic-ok') === '1';
      } catch (e) {}
    },
    save: function () {
      try {
        localStorage.setItem('laddu-auto-listen', this.auto ? '1' : '0');
        if (this.granted) localStorage.setItem('laddu-mic-ok', '1');
      } catch (e) {}
    },
    /* getUserMedia se permission pakki karo, stream turant band */
    request: function (cb) {
      var self = this;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        /* purana browser: recognition start karke hi pata chalega */
        cb(self.supported); return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        self.granted = true; self.denied = false; self.save(); cb(true);
      }).catch(function () {
        self.denied = true; cb(false);
      });
    },
    check: function (cb) {
      var self = this;
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'microphone' }).then(function (st) {
          self.granted = st.state === 'granted';
          self.denied = st.state === 'denied';
          if (self.granted) self.save();
          cb(st.state);
        }).catch(function () { cb(self.granted ? 'granted' : 'prompt'); });
      } else cb(this.granted ? 'granted' : 'prompt');
    }
  };
  MicState.load();

  /* Speaker unlock: pehle tap par TTS + AudioContext dono jagao */
  document.addEventListener('pointerdown', function unlockOnce() {
    ctx();
    if (window.Speech && Speech.unlock) Speech.unlock();
    document.removeEventListener('pointerdown', unlockOnce, true);
  }, true);


  /* Auto-listen: permission mili ho to mic khud chalu.
     TTS prompt khatm hone ka andaaza ~1.6s, phir sunna shuru.
     Screen badal jaye to mic button DOM se hat jata hai — tab ruk jao. */
  function autoListen(mic, msg) {
    if (!MicState.supported || !MicState.auto) return;
    MicState.check(function (state) {
      if (state !== 'granted') {
        if (msg && document.body.contains(msg))
          msg.textContent = '🎤 पहली बार माइक वाला बड़ा बटन सुनो-बोलो पेज पर दबाओ, फिर माइक खुद चालू होगा!';
        return;
      }
      setTimeout(function () {
        if (document.body.contains(mic) && !mic.classList.contains('listening')) mic.onclick();
      }, 1700);
    });
  }

  App.screens.peakSpeakOne = function (stage, id) {
    var a = ANIMALS.find(function (x) { return x.id === id; }) || ANIMALS[0];
    stage.innerHTML = '';
    backBtn(stage, 'peakAnimal');
    stage.append(el('div', 'peak-q', '🎤 बोलो — ये कौन है?'));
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
          Speech.say('तुमने "' + texts[0] + '" कहा। ये ' + a.hi + ' है, क्योंकि इसकी बोली "' + a.boli + '" होती है। मेरे साथ बोलो — ' + a.hi + '! वही फिर बोलो!');
          if (window.World) World.react('think');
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
    Speech.say('बोलो, ये कौन है?');
    autoListen(mic, msg);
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
    var micBox = el('div', 'peak-note', '');
    stage.append(micBox);
    function micUI(state) {
      micBox.innerHTML = '';
      if (!MicState.supported) {
        micBox.textContent = '🎤 इस browser में माइक-बोलना नहीं चलता (Chrome में सबसे अच्छा चलता है) — फिर भी ज़ोर से बोलकर हरा बटन दबा सकते हो!';
        return;
      }
      if (state === 'granted') {
        var t = el('button', 'btn peak-bigbtn', MicState.auto ? '👂 अपने-आप सुनना: चालू ✅ (बंद करो)' : '👂 अपने-आप सुनना: बंद (चालू करो)');
        t.onclick = function () { MicState.auto = !MicState.auto; MicState.save(); micUI('granted'); };
        micBox.append(el('div', '', '🎤 माइक तैयार है! बोलने वाले खेल में माइक खुद चालू होगा, बटन नहीं दबाना पड़ेगा।'), t);
      } else if (state === 'denied') {
        micBox.textContent = '🎤 माइक की permission बंद है। Browser की site-settings में microphone Allow करो, फिर यहाँ आओ। तब तक ज़ोर से बोलकर हरा बटन दबाओ!';
      } else {
        var b = el('button', 'btn btn-primary peak-bigbtn', '🎤🔊 पहली बार: माइक + आवाज़ चालू करो');
        b.onclick = function () {
          ctx(); if (window.Speech && Speech.unlock) Speech.unlock();
          Speech.say('माइक चालू हो रहा है!');
          MicState.request(function (ok) { micUI(ok ? 'granted' : 'denied'); if (ok) Speech.say('शाबाश! माइक तैयार है!'); });
        };
        micBox.append(el('div', '', 'मम्मी-पापा के लिए: एक बार ये बड़ा बटन दबाओ और Allow करो — फिर हर बार माइक खुद चालू होगा।'), b);
      }
    }
    MicState.check(micUI);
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
            /* galat par samjhao kyun, wahi step dobara — restart nahi */
            Speech.say('ये ' + o.hi + ' है, इसकी बोली "' + o.boli + '" होती है। जो बोली तुमने सुनी वो ' + a.hi + ' की है — "' + a.boli + '"! फिर सुनो और वही वाला छुओ!');
            if (window.World) World.react('think');
            setTimeout(function(){ playAnimal(o); }, 2600);
            setTimeout(function(){ playAnimal(a); }, 4600);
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
      stage.append(el('div', 'peak-q', '🎤 नाम बोलो — ये कौन है?'));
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
            Speech.say('तुमने "' + texts[0] + '" कहा। सही नाम है ' + a.hi + ', इसकी बोली "' + a.boli + '" होती है। मेरे साथ बोलो — ' + a.hi + '!');
            if (window.World) World.react('think');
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
      Speech.say('ये कौन है? नाम बोलो!');
      autoListen(mic, msg);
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
            Speech.say('ये ' + o.hi + ' है' + (r.kind === 'color' ? ' रंग' : ' आकार') + '। हमें ' + r.item.hi + ' चाहिए था। ' + r.item.hi + ' वाला ढूँढकर छुओ, वही खेल फिर से!');
            if (window.World) World.react('think');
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
          } else { b.classList.add('wrong'); SFX.boing();
            Speech.say('तुमने ' + NUM_HI[o] + ' कहा, पर गिनकर देखो मेरे साथ — ' +
              NUM_HI.slice(1, n + 1).join(', ') + '! कुल ' + NUM_HI[n] + ' हैं। अब ' + NUM_HI[n] + ' वाला छुओ!');
            if (window.World) World.react('think'); }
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
        } else { SFX.boing();
          Speech.say('रुको रुको! पहले ' + h.steps[next][1] + ' करना होता है, तभी ' + s[1] + ' होगा। क्रम से करो, वही कदम फिर छुओ!');
          if (window.World) World.react('think'); }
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
              rounds++;
              setTimeout(round, 1800);
            } else {
              b.classList.add('wrong'); SFX.boing();
              /* galat par wahi step dobara: phir dikhao, phir puchho */
              Speech.say('ये ' + o.hi + ' है, ' + ask.hi + ' नहीं। कोई बात नहीं! फिर से देखो और याद करो!');
              if (window.World) World.react('think');
              setTimeout(function () {
                stage.innerHTML = '';
                backBtn(stage, 'peakYaad');
                progress(stage, score, 3);
                stage.append(el('div', 'peak-q', '👀 फिर देखो — ' + ask.hi + ' कहाँ है?'));
                var g3 = el('div', 'peak-opts');
                opts.forEach(function (o2) {
                  var b2 = el('button', 'peak-opt', '<span class="oe">' + o2.e + '</span>' + o2.hi);
                  b2.onclick = function () {
                    if (o2.id === ask.id) {
                      b2.classList.add('right'); score++; SFX.jingle(); FX.rain();
                      Speech.say(praise() + ' अब याद आ गया!');
                      rounds++; setTimeout(round, 1800);
                    } else {
                      b2.classList.add('wrong'); SFX.boing();
                      Speech.say('ये भी ' + o2.hi + ' है। ' + ask.hi + ' वाला चमक रहा है, वही छुओ!');
                      g3.querySelectorAll('.peak-opt').forEach(function (x, xi) { if (opts[xi].id === ask.id) x.classList.add('hint'); });
                    }
                  };
                  g3.append(b2);
                });
                stage.append(g3);
              }, 3000);
            }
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


  /* ---------- 🌍 JAADUI DUNIYA (no-button, always-listening) ----------
     Bachha duniya ke andar hai: jaanwar saamne aata hai, bachha naam
     bolta hai, duniya react karti hai. Button nahi — sirf awaaz.
     Sach: pehli baar parent ko ek tap + mic Allow karna hoga (browser
     ka niyam). Uske baad mic hamesha khula, khud restart hota hai. */
  App.screens.peakWorld = function (stage) {
    stage.innerHTML = '';
    if (window.World) World.enable();
    var order = shuffle(ANIMALS), idx = 0, score = 0, alive = true;
    var scene = el('div', 'peak-world-scene');
    var bubble = el('div', 'peak-world-bubble', '🌍 जादुई दुनिया में स्वागत है!');
    var hero = el('div', 'peak-world-hero', '');
    var nameEl = el('div', 'peak-world-name', '');
    var heard = el('div', 'peak-world-heard', '👂 सुन रहा हूँ... बोलो!');
    var exit = el('button', 'peak-world-exit', '✕');
    exit.title = 'मम्मी-पापा के लिए: बाहर';
    exit.onclick = function () { stopAll(); App.nav('peak'); };
    scene.append(bubble, hero, nameEl, heard, exit);
    stage.append(scene);

    function stopAll() {
      alive = false;
      if (window.VoiceWorld) VoiceWorld.stop();
      if (window.World) { World.setListening(false); }
      Speech.stop();
    }
    /* screen badalte hi band karo (router stage saaf karta hai) */
    var watch = setInterval(function () {
      if (!document.body.contains(scene)) { clearInterval(watch); stopAll(); if (window.World) World.disable(); }
    }, 800);

    function show(a, ask) {
      hero.innerHTML = a.img
        ? '<img src="' + a.img + '" alt="' + a.hi + '" onerror="this.outerHTML=\'<span>' + a.e + '</span>\'"/>'
        : '<span>' + a.e + '</span>';
      hero.classList.remove('peak-world-pop'); void hero.offsetWidth; hero.classList.add('peak-world-pop');
      nameEl.textContent = ask ? '❓ ये कौन है? नाम बोलो!' : a.hi + ' • ' + a.en;
      bubble.textContent = ask ? '👀 देखो... ये कौन है? बोलो!' : '💡 ' + a.fact;
      if (window.World) { World.react('wave'); World.say(bubble.textContent); }
    }
    function celebrate(a) {
      score++; SFX.jingle(); FX.rain(); playAnimal(a);
      show(a, false);
      if (window.World) World.react('jump');
      Speech.say(praise() + ' ये है ' + a.hi + '! ' + a.fact);
      State.recordStars('peak-bolo', Math.min(3, 1 + ((score / 3) | 0)));
      if (score >= 3) State.award('peak-bolo');
      setTimeout(function () { if (alive) next(); }, 3400);
    }
    function next() {
      idx = (idx + 1) % order.length;
      show(order[idx], true);
      Speech.say('ये कौन है? नाम बोलो!');
      heard.textContent = '👂 सुन रहा हूँ... बोलो!';
    }
    function handle(text) {
      if (!alive || !text) return;
      heard.textContent = '🗣️ तुमने कहा: "' + text + '"';
      if (window.World) World.showHeard(text);
      var cmd = (window.VoiceWorld && VoiceWorld.parse) ? VoiceWorld.parse(text, ANIMALS) : null;
      var a = order[idx];
      if (matchAnimal([text], a)) { celebrate(a); return; }
      if (cmd) {
        if (cmd.action === 'animal' && cmd.animalId) {
          var t = ANIMALS.find(function (x) { return x.id === cmd.animalId; });
          if (t) { order[idx] = t; celebrate(t); return; }
        }
        if (cmd.action === 'next') { next(); return; }
        if (cmd.action === 'sound') { playAnimal(a); return; }
        if (cmd.action === 'back' || cmd.action === 'home') { stopAll(); App.nav(cmd.action === 'home' ? 'home' : 'peak'); return; }
        if (cmd.action === 'animals') { stopAll(); App.nav('peakAnimals'); return; }
        if (cmd.action === 'rang') { stopAll(); App.nav('peakRang'); return; }
        if (cmd.action === 'ginti') { stopAll(); App.nav('peakGinti'); return; }
        if (cmd.action === 'aadat') { stopAll(); App.nav('peakAadat'); return; }
        if (cmd.action === 'yaad') { stopAll(); App.nav('peakYaad'); return; }
      }
      /* galat/aur kuch: pyaar se ishara, duniya react kare */
      if (window.World) World.react('think');
      bubble.textContent = '🤔 ये ' + a.hi + ' है, बोली "' + a.boli + '"! वही बोलो!';
      Speech.say('तुमने "' + text + '" कहा। ये ' + a.hi + ' है, क्योंकि इसकी बोली "' + a.boli + '" होती है। मेरे साथ बोलो — ' + a.hi + '! वही कदम फिर!');
      if (window.World) World.react('think');
      setTimeout(function () { if (alive) playAnimal(a); }, 1600);
    }

    /* pehla tap (parent) — permission + speaker unlock, phir hamesha khula */
    function begin() {
      show(order[idx], true);
      Speech.say('जादुई दुनिया में स्वागत है! ये कौन है? नाम बोलो!');
      if (window.VoiceWorld) {
        VoiceWorld.onCommand(handle);
        VoiceWorld.start();
        if (window.World) World.setListening(true);
      } else {
        heard.textContent = '👆 जानवर को छुओ, बोली सुनो!';
        hero.onclick = function () { celebrate(order[idx]); };
      }
    }
    MicState.check(function (state) {
      if (state === 'granted' || !MicState.supported) { begin(); return; }
      bubble.textContent = '🎤 मम्मी-पापा: एक बार यहाँ छुओ और Allow करो — फिर बटन कभी नहीं दबाना!';
      heard.textContent = '👆 एक बार छुओ';
      show(order[idx], true);
      scene.onclick = function () {
        scene.onclick = null;
        ctx(); if (window.Speech && Speech.unlock) Speech.unlock();
        MicState.request(function () { begin(); });
      };
    });
  };


  /* ---------- 🗺️ LADDU KI YATRA (live interactive adventure) ----------
     Original character/world, Explorer-jaisi LIVE feel: Laddu seedha bachhe
     se baat karta hai, sawal puchta hai, RUK kar jawab ka intezaar karta
     hai, bachha bole to react karta hai. Map par 3 padaav, jhola
     (backpack) mein cheezein, call-and-response, har kadam shabashi.
     Button nahi — awaaz hi raasta hai. */
  App.screens.peakAdventure = function (stage) {
    stage.innerHTML = '';
    if (window.World) World.enable();
    var alive = true, step = 0, tries = 0;
    var animals = pick(ANIMALS, 2);
    var colorQ = COLORS[(Math.random() * COLORS.length) | 0];
    var countN = 2 + ((Math.random() * 4) | 0);
    var STOPS = [
      { icon:'🌳', name:'बगीचा', item:'🍎', itemName:'सेब' },
      { icon:'🌈', name:'इंद्रधनुष पुल', item:'⭐', itemName:'सितारा' },
      { icon:'🏰', name:'खिलौना किला', item:'🏆', itemName:'ट्रॉफ़ी' }
    ];
    var scene = el('div', 'peak-world-scene');
    var map = el('div', 'peak-map', '');
    var bubble = el('div', 'peak-world-bubble', '');
    var hero = el('div', 'peak-world-hero', '');
    var nameEl = el('div', 'peak-world-name', '');
    var heard = el('div', 'peak-world-heard', '👂 सुन रहा हूँ...');
    var bag = el('div', 'peak-bag', '🎒 झोला: ');
    var exit = el('button', 'peak-world-exit', '✕');
    exit.onclick = function () { stopAll(); App.nav('peak'); };
    scene.append(map, bubble, hero, nameEl, heard, bag, exit);
    stage.append(scene);

    function stopAll() {
      alive = false;
      if (window.VoiceWorld) VoiceWorld.stop();
      if (window.World) World.setListening(false);
      Speech.stop();
    }
    var watch = setInterval(function () {
      if (!document.body.contains(scene)) { clearInterval(watch); stopAll(); if (window.World) World.disable(); }
    }, 800);

    function drawMap() {
      map.innerHTML = STOPS.map(function (st, i) {
        var cls = i < step ? 'done' : i === step ? 'now' : '';
        return '<span class="peak-map-stop ' + cls + '">' + st.icon + '<small>' + st.name + '</small></span>' +
          (i < STOPS.length - 1 ? '<span class="peak-map-path">➖➖➖</span>' : '');
      }).join('');
      bag.textContent = '🎒 झोला: ' + (step === 0 ? '(खाली है, चलो भरें!)' :
        STOPS.slice(0, step).map(function (st) { return st.item; }).join(' '));
    }
    function ladduSay(text, react) {
      bubble.textContent = '🍬 लड़्डू: ' + text;
      if (window.World) { World.say(text); World.react(react || 'wave'); }
      Speech.say(text);
    }
    function showHero(html, name) {
      hero.innerHTML = html;
      hero.classList.remove('peak-world-pop'); void hero.offsetWidth; hero.classList.add('peak-world-pop');
      nameEl.textContent = name || '';
    }
    function animalHtml(a) {
      return a.img ? '<img src="' + a.img + '" alt="' + a.hi + '" onerror="this.outerHTML=\'<span>' + a.e + '</span>\'"/>' : '<span>' + a.e + '</span>';
    }

    /* Har padaav ka sawal + sahi jawab check */
    var TASKS = [
      {
        ask: function () {
          var a = animals[0];
          showHero(animalHtml(a), '❓ ये कौन है?');
          ladduSay('देखो देखो! बगीचे में कोई छिपा है! ये कौन है? ज़ोर से बोलो, मैं सुन रहा हूँ!', 'wave');
          setTimeout(function () { if (alive) playAnimal(a); }, 3200);
        },
        check: function (text) { return matchAnimal([text], animals[0]); },
        hint: function () { return 'इसकी बोली है "' + animals[0].boli + '"! बोलो ' + animals[0].hi + '!'; },
        win: function () { return 'तुमने पहचान लिया — ' + animals[0].hi + '! ' + animals[0].fact; }
      },
      {
        ask: function () {
          showHero('<span style="display:block;width:220px;height:220px;margin:0 auto;border-radius:50%;background:' + colorQ.hex + ';border:8px solid #fff;box-shadow:0 24px 40px rgba(0,0,0,.3)"></span>', '🎨 ये कौन-सा रंग है?');
          ladduSay('वाह! इंद्रधनुष पुल! पुल पार करने के लिए बताओ — ये कौन-सा रंग है? बोलो!', 'wave');
        },
        check: function (text) {
          var t = text.toLowerCase();
          return t.indexOf(colorQ.hi.toLowerCase()) !== -1 || t.indexOf(colorQ.en.toLowerCase()) !== -1;
        },
        hint: function () { return 'सोचो सोचो... ये रंग है ' + colorQ.hi + '! बोलो ' + colorQ.hi + '!'; },
        win: function () { return 'सही! ये है ' + colorQ.hi + ' रंग! पुल पार हो गया!'; }
      },
      {
        ask: function () {
          var a = animals[1];
          showHero('<span>' + a.e.repeat(countN) + '</span>', '🔢 कितने ' + a.hi + ' हैं?');
          ladduSay('खिलौना किला आ गया! दरवाज़ा खोलने के लिए गिनो — कितने ' + a.hi + ' हैं? गिनकर बोलो!', 'wave');
        },
        check: function (text) {
          var t = text.toLowerCase();
          var words = [NUM_HI[countN].toLowerCase(), String(countN),
            ['zero','one','two','three','four','five'][countN],
            ['shunya','ek','do','teen','char','paanch'][countN]];
          return words.some(function (w) { return w && t.indexOf(w) !== -1; });
        },
        hint: function () { return 'मेरे साथ गिनो — एक, दो' + (countN > 2 ? ', तीन' : '') + (countN > 3 ? ', चार' : '') + (countN > 4 ? ', पाँच' : '') + '! कुल ' + NUM_HI[countN] + '! बोलो ' + NUM_HI[countN] + '!'; },
        win: function () { return 'हाँ! कुल ' + NUM_HI[countN] + ' हैं! दरवाज़ा खुल गया!'; }
      }
    ];

    function askStep() {
      if (!alive) return;
      drawMap();
      if (step >= STOPS.length) { finale(); return; }
      tries = 0;
      var st = STOPS[step];
      ladduSay('चलो चलो! अगला पड़ाव — ' + st.name + '! ' + st.icon, 'jump');
      setTimeout(function () { if (alive) TASKS[step].ask(); }, 2600);
      heard.textContent = '👂 लड़्डू सुन रहा है... बोलो!';
    }
    function finale() {
      drawMap();
      showHero('<span>🏆🎉🍬</span>', 'यात्रा पूरी!');
      SFX.jingle(); FX.rain();
      ladduSay('हुर्रे! तुमने यात्रा पूरी कर ली! झोले में सेब, सितारा और ट्रॉफ़ी! तुम मेरे सबसे अच्छे दोस्त हो! फिर खेलने के लिए बोलो — फिर से!', 'jump');
      State.recordStars('peak-yaad', 3); State.award('peak-yaad');
      heard.textContent = '🗣️ बोलो "फिर से" या "घर"';
    }
    function handle(text) {
      if (!alive || !text) return;
      heard.textContent = '🗣️ तुमने कहा: "' + text + '"';
      if (window.World) World.showHeard(text);
      var cmd = (window.VoiceWorld && VoiceWorld.parse) ? VoiceWorld.parse(text, ANIMALS) : null;
      if (cmd && (cmd.action === 'home' || cmd.action === 'back')) { stopAll(); App.nav(cmd.action === 'home' ? 'home' : 'peak'); return; }
      if (step >= STOPS.length) {
        if (/फिर|again|phir/i.test(text)) { step = 0; animals = pick(ANIMALS, 2); askStep(); }
        return;
      }
      if (TASKS[step].check(text)) {
        var st = STOPS[step];
        SFX.jingle(); FX.rain();
        ladduSay(praise() + ' ' + TASKS[step].win() + ' झोले में ' + st.itemName + ' ' + st.item + ' रख लिया!', 'jump');
        step++; drawMap();
        setTimeout(askStep, 4200);
      } else {
        tries++;
        if (window.World) World.react('think');
        if (tries === 1) ladduSay('तुमने "' + text + '" कहा — कोशिश बहुत अच्छी! पर ये सही नहीं है। ' + TASKS[step].hint() + ' वही कदम फिर करो, यात्रा वहीं से आगे बढ़ेगी!', 'think');
        else ladduSay(TASKS[step].hint() + ' तुम कर सकते हो!', 'think');
      }
    }

    function begin() {
      drawMap();
      showHero('<img src="assets/pixar/pose-wave.webp" alt="लड़्डू" onerror="this.outerHTML=\'<span>🍬</span>\'"/>', '🍬 लड़्डू');
      ladduSay('नमस्ते दोस्त! मैं हूँ लड़्डू! आज हम खिलौना किले की यात्रा पर चलेंगे! मेरे साथ बोलो — चलो चलो!', 'wave');
      if (window.VoiceWorld) {
        VoiceWorld.onCommand(handle);
        VoiceWorld.start();
        if (window.World) World.setListening(true);
      } else {
        heard.textContent = '👆 छूकर आगे बढ़ो!';
        scene.onclick = function () { handle(''); step = Math.min(step + 1, STOPS.length); askStep(); };
      }
      setTimeout(askStep, 5200);
    }
    MicState.check(function (state) {
      if (state === 'granted' || !MicState.supported) { begin(); return; }
      drawMap();
      showHero('<img src="assets/pixar/pose-wave.webp" alt="लड़्डू" onerror="this.outerHTML=\'<span>🍬</span>\'"/>', '🍬 लड़्डू');
      bubble.textContent = '🎤 मम्मी-पापा: एक बार छुओ और Allow करो — फिर लड़्डू हमेशा सुनेगा, बटन नहीं दबाना!';
      heard.textContent = '👆 एक बार छुओ';
      scene.onclick = function () {
        scene.onclick = null;
        ctx(); if (window.Speech && Speech.unlock) Speech.unlock();
        MicState.request(function () { begin(); });
      };
    });
  };


  App.screens.peakCredits = function (stage) {
    stage.innerHTML = '';
    backBtn(stage, 'peakAnimals');
    stage.append(el('div', 'album-head', '📜 आवाज़ों के श्रेय'));
    stage.append(el('div', 'hint', 'असली जानवर आवाज़ें Wikimedia Commons से, free license के साथ। धन्यवाद सभी recording करने वालों को!'));
    var list = el('div', 'peak-credits');
    (window.SoundCredits || []).forEach(function (c) {
      var a = ANIMALS.find(function (x) { return x.id === c.id; });
      var row = el('div', 'peak-credit-row');
      row.innerHTML = '<b>' + (a ? a.e + ' ' + a.hi + ' (' + a.en + ')' : c.id) + '</b> — ' +
        (c.author || 'Unknown') + ' • <a href="' + (c.license_url || '#') + '" target="_blank" rel="noopener">' + (c.license || '') + '</a>' +
        (c.source ? ' • <a href="' + c.source + '" target="_blank" rel="noopener">source</a>' : '') +
        (c.note ? '<br><small>' + c.note + '</small>' : '');
      list.append(row);
    });
    stage.append(list);
  };

  window.PeakAnimals = ANIMALS;
  window.PeakPlayAnimal = playAnimal;
})();
