/* =========================================================
   लड़्डू का खेल घर — आवाज़ (Speech Synthesis) V3
   नियम (पक्के):
   1) आवाज़ हमेशा hi-IN और सिर्फ़ पक्की हिंदी voice से। voices
      सूची अभी खाली हो ('unknown') तो बोली रोकी जाती है जब तक
      हिंदी voice पक्की न हो जाए — बिना voice के utterance
      browser की default (English) voice पकड़ सकता है। हिंदी
      न मिले/पुष्टि न हो तो बोली बंद, warning दिखती है, सवाल
      स्क्रीन पर लिखा रहता है।
   2) English/Roman शब्द बोले नहीं जाते — पहले हिंदी
      (देवनागरी) में बदले जाते हैं: "Thank you" → "धन्यवाद",
      "Dog" → "डॉग", "episode" → "खेल", अज्ञात शब्द भी
      देवनागरी लिप्यंतरण में। sayEn() भी अब हिंदी आवाज़ से
      ही बोलता है, ताकि बच्चा एक ही साफ़ आवाज़ सुने।
   3) लंबी कहानी/कविता कटती नहीं: पाठ वाक्य/उपवाक्य के
      छोटे टुकड़ों (≤120 अक्षर) में बँटकर एक-एक करके
      बोला जाता है; एक टुकड़ा खत्म तभी अगला। Chrome का
      ~15s stall और Android की लंबाई-सीमा दोनों टलते हैं।
      तेज़ी से आए कई say() (कविता की पंक्तियाँ) एक-दूसरे को
      काटते नहीं — कतार में लगते हैं। Speech.stop() कतार
      साफ़ करता है (screen बदलने पर core यही करता है)।
   4) माइक का झूठा दावा नहीं: "मैं सुन रहा हूँ / माइक चालू"
      तभी बोला जाता है जब window.__ladduMicState सचमुच
      'listening' हो (recognition चालू होने पर voice-first/
      world यही set करते हैं); वरना ईमानदार विकल्प बोला
      जाता है ("तस्वीर छुओ" / इजाज़त की असली हालत)।
   TTS की कोई गड़बड़ खेल को कभी नहीं रोकेगी।
   ========================================================= */
(function () {
  'use strict';
  var has = 'speechSynthesis' in window;
  var voices = [];
  var unlocked = false;

  /* ---------- English/Roman → हिंदी (देवनागरी) ---------- */
  var WORDS = {
    'thank you': 'धन्यवाद', 'thanks': 'धन्यवाद', 'please': 'कृपया',
    'sorry': 'माफ़ करना', 'hello': 'नमस्ते', 'hi': 'नमस्ते', 'bye': 'अलविदा',
    'good': 'अच्छा', 'very good': 'बहुत बढ़िया', 'well done': 'शाबाश',
    'episode': 'खेल', 'game': 'खेल', 'play': 'खेलो', 'home': 'घर',
    'parents': 'बड़ों के लिए', 'parent': 'बड़े', 'mic': 'माइक',
    'microphone': 'माइक', 'listening': 'सुन रहा हूँ', 'listen': 'सुनो',
    'speak': 'बोलो', 'sound': 'आवाज़', 'voice': 'आवाज़', 'music': 'संगीत',
    'story': 'कहानी', 'poem': 'कविता', 'song': 'गीत', 'picture': 'तस्वीर',
    'photo': 'तस्वीर', 'touch': 'छुओ', 'tap': 'छुओ', 'click': 'छुओ',
    'start': 'शुरू', 'stop': 'रोको', 'next': 'अगला', 'back': 'पीछे',
    'again': 'फिर से', 'yes': 'हाँ', 'no': 'नहीं', 'ok': 'ठीक है',
    'ready': 'तैयार', 'welcome': 'स्वागत है', 'friend': 'दोस्त',
    'animal': 'जानवर', 'animals': 'जानवर', 'color': 'रंग', 'colour': 'रंग',
    'red': 'लाल', 'blue': 'नीला', 'green': 'हरा', 'yellow': 'पीला',
    'pink': 'गुलाबी', 'orange': 'नारंगी', 'black': 'काला', 'white': 'सफ़ेद',
    'one': 'वन', 'two': 'टू', 'three': 'थ्री', 'four': 'फोर', 'five': 'फाइव',
    'six': 'सिक्स', 'seven': 'सेवन', 'eight': 'एट', 'nine': 'नाइन',
    'ten': 'टेन', 'eleven': 'इलेवन', 'twelve': 'ट्वेल्व',
    'apple': 'ऐपल', 'ball': 'बॉल', 'cat': 'कैट', 'dog': 'डॉग',
    'elephant': 'एलिफ़ैंट', 'fish': 'फ़िश', 'grapes': 'ग्रेप्स', 'hen': 'हेन',
    'ice': 'आइस', 'cream': 'क्रीम', 'juice': 'जूस', 'kite': 'काइट',
    'lion': 'लायन', 'mango': 'मैंगो', 'nest': 'नेस्ट', 'parrot': 'पैरट',
    'queen': 'क्वीन', 'rabbit': 'रैबिट', 'sun': 'सन', 'tiger': 'टाइगर',
    'umbrella': 'अम्ब्रेला', 'van': 'वैन', 'watch': 'वॉच', 'x-mas': 'क्रिसमस',
    'yo-yo': 'यो-यो', 'zebra': 'ज़ेब्रा', 'cow': 'काउ', 'monkey': 'मंकी',
    'horse': 'हॉर्स', 'duck': 'डक', 'frog': 'फ़्रॉग', 'owl': 'आउल',
    'peacock': 'पीकॉक', 'snake': 'स्नेक', 'goat': 'गोट', 'pig': 'पिग',
    'bee': 'बी', 'mouse': 'माउस', 'wolf': 'वुल्फ़', 'donkey': 'डंकी',
    'bear': 'बेयर', 'giraffe': 'जिराफ़', 'kangaroo': 'कंगारू',
    'panda': 'पांडा', 'penguin': 'पेंगुइन', 'dolphin': 'डॉल्फ़िन',
    'whale': 'व्हेल', 'squirrel': 'स्क्विरल', 'buffalo': 'बफ़ेलो',
    'sheep': 'शीप', 'deer': 'डियर', 'fox': 'फ़ॉक्स', 'camel': 'कैमल',
    'hippo': 'हिप्पो', 'rhino': 'राइनो', 'crocodile': 'क्रोकोडाइल',
    'turtle': 'टर्टल', 'octopus': 'ऑक्टोपस', 'shark': 'शार्क',
    'bat': 'बैट', 'butterfly': 'बटरफ़्लाई', 'ant': 'ऐंट', 'spider': 'स्पाइडर',
    'crab': 'क्रैब', 'jellyfish': 'जेलीफ़िश', 'seal': 'सील', 'koala': 'कोआला',
    'sloth': 'स्लॉथ', 'flamingo': 'फ़्लेमिंगो', 'eagle': 'ईगल', 'crow': 'क्रो',
    'twinkle': 'ट्विंकल', 'little': 'लिटिल', 'star': 'स्टार', 'how': 'हाउ',
    'wonder': 'वंडर', 'what': 'वॉट', 'you': 'यू', 'are': 'आर', 'up': 'अप',
    'above': 'अबव', 'world': 'वर्ल्ड', 'so': 'सो', 'high': 'हाई',
    'like': 'लाइक', 'diamond': 'डायमंड', 'sky': 'स्काई', 'baa': 'बा',
    'have': 'हैव', 'any': 'एनी', 'wool': 'वूल', 'sir': 'सर', 'bags': 'बैग्स',
    'full': 'फ़ुल', 'master': 'मास्टर', 'dame': 'डेम', 'boy': 'बॉय',
    'who': 'हू', 'lives': 'लिव्ज़', 'down': 'डाउन', 'lane': 'लेन',
    'johny': 'जॉनी', 'papa': 'पापा', 'eating': 'ईटिंग', 'sugar': 'शुगर',
    'telling': 'टेलिंग', 'lies': 'लाइज़', 'open': 'ओपन', 'your': 'योर',
    'mouth': 'माउथ', 'ha': 'हा', 'humpty': 'हम्पटी', 'dumpty': 'डम्पटी',
    'sat': 'सैट', 'wall': 'वॉल', 'had': 'हैड', 'great': 'ग्रेट',
    'fall': 'फ़ॉल', 'all': 'ऑल', 'king': 'किंग', 'horses': 'हॉर्सेज़',
    'men': 'मेन', 'couldn': 'कुडन', 'put': 'पुट', 'together': 'टुगेदर',
    'jack': 'जैक', 'jill': 'जिल', 'went': 'वेंट', 'hill': 'हिल',
    'fetch': 'फ़ेच', 'pail': 'पेल', 'water': 'वॉटर', 'fell': 'फ़ेल',
    'broke': 'ब्रोक', 'his': 'हिज़', 'crown': 'क्राउन', 'came': 'केम',
    'tumbling': 'टम्बलिंग', 'after': 'आफ़्टर', 'mary': 'मैरी',
    'lamb': 'लैम्ब', 'its': 'इट्स', 'fleece': 'फ़्लीस', 'was': 'वॉज़',
    'snow': 'स्नो', 'everywhere': 'एवरीवेयर', 'that': 'दैट', 'sure': 'श्योर',
    'rain': 'रेन', 'go': 'गो', 'away': 'अवे', 'come': 'कम', 'another': 'अनदर',
    'day': 'डे', 'children': 'चिल्ड्रन', 'want': 'वॉन्ट', 'hickory': 'हिकरी',
    'dickory': 'डिकरी', 'dock': 'डॉक', 'ran': 'रैन', 'clock': 'क्लॉक',
    'struck': 'स्ट्रक', 'buckle': 'बकल', 'my': 'माय', 'shoe': 'शू',
    'knock': 'नॉक', 'door': 'डोर', 'pick': 'पिक', 'sticks': 'स्टिक्स',
    'lay': 'ले', 'them': 'देम', 'straight': 'स्ट्रेट', 'big': 'बिग',
    'fat': 'फ़ैट', 'row': 'रो', 'boat': 'बोट', 'gently': 'जेंटली',
    'stream': 'स्ट्रीम', 'merrily': 'मेरिली', 'life': 'लाइफ़',
    'but': 'बट', 'dream': 'ड्रीम', 'old': 'ओल्ड', 'macdonald': 'मैकडॉनल्ड',
    'farm': 'फ़ार्म', 'with': 'विद', 'moo': 'मू', 'here': 'हियर',
    'there': 'देयर', 'wheels': 'व्हील्स', 'bus': 'बस', 'round': 'राउंड',
    'through': 'थ्रू', 'town': 'टाउन', 'wipers': 'वाइपर्स', 'swish': 'स्विश',
    'the': 'द', 'and': 'एंड', 'for': 'फ़ॉर', 'wasn': 'वॉज़न',
    /* Roman Hindi जो कहीं रह गया हो */
    'tasveer': 'तस्वीर', 'chhuo': 'छुओ', 'kya': 'क्या', 'kheloge': 'खेलोगे',
    'yatra': 'यात्रा', 'jaanwar': 'जानवर', 'janwar': 'जानवर',
    'suno': 'सुनो', 'bolo': 'बोलो', 'rang': 'रंग', 'ginti': 'गिनती',
    'achhi': 'अच्छी', 'aadat': 'आदत', 'khazana': 'ख़ज़ाना', 'mandir': 'मंदिर',
    'hansi': 'हँसी', 'kila': 'किला', 'yaad': 'याद', 'khel': 'खेल',
    'jaadui': 'जादुई', 'duniya': 'दुनिया', 'ghar': 'घर', 'naya': 'नया',
    'phir': 'फिर', 'bahut': 'बहुत', 'badhiya': 'बढ़िया', 'li': 'ली'
  };
  var LETTERS = { a: 'ए', b: 'बी', c: 'सी', d: 'डी', e: 'ई', f: 'एफ़', g: 'जी',
    h: 'एच', i: 'आई', j: 'जे', k: 'के', l: 'एल', m: 'एम', n: 'एन', o: 'ओ',
    p: 'पी', q: 'क्यू', r: 'आर', s: 'एस', t: 'टी', u: 'यू', v: 'वी',
    w: 'डब्ल्यू', x: 'एक्स', y: 'वाई', z: 'ज़ेड' };
  var DIGITS = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'];

  /* अज्ञात Roman शब्द का देवनागरी लिप्यंतरण — English आवाज़ में
     कभी न पढ़ा जाए, इसलिए अक्षर-दर-अक्षर हिंदी ध्वनि बनती है। */
  function transliterate(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return '';
    if (w.length === 1) return LETTERS[w] || '';
    var cons = { b: 'ब', c: 'क', d: 'ड', f: 'फ़', g: 'ग', h: 'ह', j: 'ज',
      k: 'क', l: 'ल', m: 'म', n: 'न', p: 'प', q: 'क', r: 'र', s: 'स',
      t: 'ट', v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज़' };
    var digraph = { sh: 'श', ch: 'च', th: 'थ', ph: 'फ़', bh: 'भ', dh: 'ध',
      gh: 'घ', jh: 'झ', kh: 'ख', ng: 'ङ', ck: 'क', qu: 'क्व', wh: 'व्ह' };
    var vow = { a: 'अ', e: 'ए', i: 'इ', o: 'ओ', u: 'उ' };
    var matra = { a: '', e: 'े', i: 'ि', o: 'ो', u: 'ु' };
    var out = '', i = 0, pending = null; /* pending = व्यंजन, मात्रा का इंतज़ार */
    function flush(virama) {
      if (pending) { out += pending + (virama ? '्' : ''); pending = null; }
    }
    while (i < w.length) {
      var two = w.substr(i, 2);
      if (two === 'aa' || two === 'ee' || two === 'oo' || two === 'ai' ||
          two === 'au' || two === 'ei' || two === 'ou') {
        var long = { aa: ['आ', 'ा'], ee: ['ई', 'ी'], oo: ['ऊ', 'ू'],
          ai: ['ऐ', 'ै'], au: ['औ', 'ौ'], ei: ['ए', 'े'], ou: ['आउ', 'ाउ'] }[two];
        if (pending) { out += pending + long[1]; pending = null; }
        else out += long[0];
        i += 2; continue;
      }
      var ch = w[i];
      if (vow[ch]) {
        if (ch === 'e' && i === w.length - 1 && pending && out) { flush(false); i++; continue; }
        if (pending) { out += pending + matra[ch]; pending = null; }
        else out += vow[ch];
        i++; continue;
      }
      if (digraph[two]) { flush(true); pending = digraph[two]; i += 2; continue; }
      if (cons[ch]) { flush(true); pending = cons[ch]; i++; continue; }
      i++;
    }
    flush(false);
    return out;
  }

  function micState() {
    /* माइक की हालत का एक ही मालिक VoiceWorld है — सीधे उसी से
       पढ़ो। __ladduMicState सिर्फ़ तब, जब VoiceWorld ही न हो। */
    try {
      if (window.VoiceWorld && VoiceWorld.micState) return VoiceWorld.micState();
      return window.__ladduMicState || 'idle';
    } catch (e) { return 'idle'; }
  }
  /* माइक के झूठे दावे हटाओ — सचमुच सुन रहे हों तभी रहने दो। */
  function honestMic(text) {
    if (micState() === 'listening') return text;
    var st = micState();
    var alt = st === 'off' ? 'माइक बड़ों की सेटिंग से बंद है। तस्वीर छुओ!'
      : st === 'denied' ? 'माइक की इजाज़त नहीं मिली। तस्वीर छुओ!'
      : st === 'asking' ? 'माइक की इजाज़त माँगी जा रही है। तस्वीर भी छू सकते हो!'
      : st === 'granted' ? 'माइक की इजाज़त मिल गई है। तस्वीर छुओ, या थोड़ा रुककर बोलो!'
      : st === 'unsupported' ? 'इसमें बोलकर खेलना नहीं चलता। तस्वीर छुओ!'
      : 'तस्वीर छुओ!';
    return text
      .replace(/माइक चालू[^।!]*[!।]?/g, alt)
      .replace(/माइक नहीं मिला[^।!]*[!।]?/g, alt)
      .replace(/मैं सुन रह[ाी] हूँ[!।]?/g, 'तस्वीर छुओ!')
      .replace(/सुन रह[ाी] हूँ[!।]?/g, 'तस्वीर छुओ!')
      .replace(/मैं सुनूँगा[!।]?|मैं सुनूँगी[!।]?/g, 'तस्वीर छुओ!')
      .replace(/बोलो, या तस्वीर छुओ/g, 'तस्वीर छुओ');
  }

  /* बोला जाने वाला पाठ हमेशा देवनागरी हिंदी। */
  function hindiText(text) {
    var t = honestMic(String(text == null ? '' : text));
    t = t.replace(/\bthank\s+you\b/gi, 'धन्यवाद')
         .replace(/\bvery\s+good\b/gi, 'बहुत बढ़िया')
         .replace(/\bwell\s+done\b/gi, 'शाबाश');
    t = t.replace(/[0-9]/g, function (d) { return ' ' + DIGITS[+d] + ' '; });
    t = t.replace(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g, function (w) {
      var key = w.toLowerCase().replace(/'s$/, '').replace(/'$/, '');
      if (WORDS[key]) return WORDS[key];
      if (key.indexOf('-') > 0) {
        return key.split('-').map(function (p) {
          return WORDS[p] || transliterate(p);
        }).join(' ');
      }
      return transliterate(key);
    });
    return t.replace(/\s+/g, ' ').replace(/\s+([।!?,\-])/g, '$1').trim();
  }

  /* ---------- hi-IN voice पक्की ---------- */
  function refresh() {
    if (!has) return;
    try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
  }
  function pickHindi() {
    refresh();
    var hindi = voices.filter(function (v) { return /^hi([-_]|$)/i.test(v.lang || ''); });
    if (!hindi.length) return null; /* English voice कभी नहीं */
    hindi.sort(function (a, b) {
      function score(v) {
        var s = 0;
        if (/^hi[-_]IN$/i.test(v.lang)) s += 40;
        if (/hindi|हिंदी|हिन्दी/i.test(v.name || '')) s += 20;
        if (v.localService) s += 10;      /* device की voice = साफ़, बिना रुकावट */
        if (v.default) s += 5;
        return s;
      }
      return score(b) - score(a);
    });
    return hindi[0];
  }
  /* 'unknown' कब से है — इतनी देर बोली रोककर हिंदी voice का
     इंतज़ार होगा; फिर भी पुष्टि न हो तो वह टुकड़ा बिना बोले
     आगे बढ़ेगा (खेल अटकेगा नहीं), और बाद के टुकड़े फिर जाँचेंगे। */
  var unknownSince = 0;
  var UNKNOWN_WAIT_MS = 4000;
  function hindiStatus() {
    if (!has) return 'no-tts';
    refresh();
    if (!voices.length) {
      if (!unknownSince) unknownSince = Date.now();
      return 'unknown';
    }
    unknownSince = 0;
    return pickHindi() ? 'hindi' : 'no-hindi';
  }
  /* warning पट्टी: unknown / no-hindi / no-tts तीनों में दिखे,
     हिंदी पक्की होते ही हट जाए। बड़े एक बार बंद कर दें तो उसी
     हालत के लिए फिर नहीं सताएगी; हालत बदले तो नई जानकारी है। */
  var warnBar = null, warnStatus = '', warnDismissed = '';
  function hideTtsWarning() {
    warnStatus = '';
    if (warnBar && warnBar.parentNode) warnBar.remove();
    warnBar = null;
  }
  function warnTts(status) {
    if (status === 'hindi') { warnDismissed = ''; hideTtsWarning(); return; }
    if (typeof document === 'undefined' || !document.body) return;
    if (warnDismissed === status) return;
    if (warnBar && warnStatus === status && warnBar.parentNode) return;
    hideTtsWarning();
    warnStatus = status;
    var bar = document.createElement('div');
    bar.id = 'laddu-tts-warn';
    bar.setAttribute('role', 'alert');
    bar.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:9999;' +
      'background:#fff3cd;color:#664d03;border:2px solid #ffca2c;border-radius:14px;' +
      'padding:10px 14px;font:700 15px/1.45 sans-serif;text-align:center;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.25)';
    var msg = status === 'unknown'
      ? '⚠️ हिंदी आवाज़ की पुष्टि नहीं हो पाई, इसलिए बोली रोकी है ' +
        'ताकि ग़लत आवाज़ न सुनाई दे। सवाल स्क्रीन पर लिखा दिखेगा — ' +
        'बड़े डिवाइस की सेटिंग में हिंदी आवाज़ जोड़ दें। '
      : status === 'no-tts'
      ? '⚠️ इस ब्राउज़र में बोलने की सुविधा नहीं है। सवाल स्क्रीन पर लिखा दिखेगा। '
      : '⚠️ इस डिवाइस में हिंदी आवाज़ नहीं है, इसलिए बोली बंद रखी है ' +
        'ताकि ग़लत आवाज़ न सुनाई दे। सवाल स्क्रीन पर लिखा दिखेगा — ' +
        'बड़े डिवाइस की सेटिंग में हिंदी आवाज़ जोड़ दें। ';
    bar.innerHTML = msg +
      '<button type="button" style="margin-left:8px;border:0;border-radius:999px;' +
      'padding:6px 14px;background:#664d03;color:#fff;font-weight:800;cursor:pointer">ठीक है</button>';
    bar.querySelector('button').onclick = function () {
      warnDismissed = status; hideTtsWarning();
    };
    document.body.appendChild(bar);
    warnBar = bar;
    /* पट्टी ऊपर के बटन हमेशा न ढके: 20s बाद खुद हटे और उसी
       हालत के लिए फिर न आए (हालत बदले तो नई पट्टी आएगी) */
    setTimeout(function () {
      if (warnBar === bar) { warnDismissed = status; hideTtsWarning(); }
    }, 20000);
  }
  if (has) {
    refresh();
    try {
      speechSynthesis.onvoiceschanged = function () {
        refresh();
        var st = hindiStatus();
        if (st === 'hindi') warnTts('hindi');
        else if (warnBar) warnTts(st); /* पट्टी खुली है तो हालत ताज़ा रखो */
      };
    } catch (e) {}
    setTimeout(refresh, 300);
    setTimeout(function () {
      var st = hindiStatus();
      if (st !== 'hindi') warnTts(st);
    }, 1600);
  } else {
    setTimeout(function () { warnTts('no-tts'); }, 600);
  }

  /* ---------- लंबा पाठ: टुकड़े + कतार, बिना कटे ---------- */
  function chunkText(text) {
    var parts = String(text).match(/[^।.!?\n]+[।.!?]*\s*/g) || [String(text)];
    var chunks = [];
    parts.forEach(function (p) {
      p = p.trim();
      while (p.length > 120) {
        var cut = Math.max(p.lastIndexOf(',', 120), p.lastIndexOf(' ', 120));
        if (cut < 40) cut = 120;
        chunks.push(p.slice(0, cut + 1).trim());
        p = p.slice(cut + 1).trim();
      }
      if (p) chunks.push(p);
    });
    return chunks.filter(Boolean);
  }

  var queue = [];        /* बाकी jobs */
  var current = null;    /* चल रहा job {chunks, idx, opts, gen} */
  var generation = 0;
  var lastSayAt = 0;

  function finishJob(job) {
    if (current === job) current = null;
    if (job.opts && job.opts.onend) { try { job.opts.onend(); } catch (e) {} }
    nextJob();
  }
  function nextJob() {
    if (current || !queue.length) return;
    current = queue.shift();
    speakChunk(current);
  }
  function speakChunk(job) {
    if (job.gen !== generation) { if (current === job) current = null; nextJob(); return; }
    if (job.idx >= job.chunks.length) { finishJob(job); return; }
    var text = job.chunks[job.idx];
    var done = false;
    var watchdog = null;
    function advance() {
      if (done) return;
      done = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      if (job.gen !== generation) { if (current === job) current = null; nextJob(); return; }
      job.idx++;
      speakChunk(job);
    }
    function attempt() {
      if (done || job.gen !== generation) { advance(); return; }
      var status = hindiStatus();
      if (status === 'unknown') {
        /* हिंदी voice पक्की नहीं — बोली रोको। बिना voice के
           utterance browser की default English voice पकड़कर
           देवनागरी ग़लत पढ़ सकता है, इसलिए वह रास्ता बंद है।
           voices आते ही यही टुकड़ा बोला जाएगा; तय समय तक
           पुष्टि न हो तो टुकड़ा बिना बोले आगे बढ़ेगा। */
        var waitedMs = Date.now() - unknownSince;
        if (waitedMs >= 900) warnTts('unknown');
        else setTimeout(function () {
          if (!done && hindiStatus() === 'unknown') warnTts('unknown');
        }, 900 - waitedMs);
        if (waitedMs < UNKNOWN_WAIT_MS) {
          watchdog = setTimeout(attempt, 250);
          return;
        }
        warnTts('unknown');
        setTimeout(advance, Math.min(2600, 700 + text.length * 34));
        return;
      }
      if (status !== 'hindi') { /* no-hindi / no-tts */
        warnTts(status);
        setTimeout(advance, Math.min(2600, 700 + text.length * 34));
        return;
      }
      warnTts('hindi');
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'hi-IN';
      u.voice = pickHindi(); /* पक्की हिंदी voice ही; voiceless कभी नहीं */
      var rate = (job.opts && job.opts.rate) || 0.92;
      u.rate = Math.max(0.7, Math.min(1.15, rate));
      u.pitch = Math.max(0.8, Math.min(1.3, (job.opts && job.opts.pitch) || 1.0));
      u.volume = 1;
      u.onend = advance;
      u.onerror = function (e) {
        var err = (e && e.error) || '';
        if (err === 'interrupted' || err === 'canceled' || err === 'cancelled') {
          if (job.gen !== generation) { advance(); return; }
          /* बिना stop() के interrupted आया तो टुकड़ा फिर बोलो */
          if (!job.retried) { job.retried = true; setTimeout(attempt, 80); return; }
          advance(); return;
        }
        if (!job.retried) {
          /* फिर कोशिश भी पक्की हिंदी voice से ही — voiceless
             retry default English voice पकड़ सकती है */
          job.retried = true;
          setTimeout(attempt, 80);
          return;
        }
        advance(); /* एक टुकड़ा fail हो तो कहानी आगे बढ़े, रुके नहीं */
      };
      try { speechSynthesis.resume(); } catch (e) {}
      try { speechSynthesis.speak(u); } catch (e) { advance(); return; }
      /* onend कभी न आए (कुछ Android) तो अटको मत: अनुमानित समय
         के बाद, अगर सचमुच नहीं बोल रहा, तभी आगे बढ़ो। बोल रहा
         हो तो टुकड़ा पूरा होने दो — काटो मत। */
      var est = 1600 + text.length * 110 / u.rate;
      var checks = 0;
      (function watch() {
        watchdog = setTimeout(function () {
          if (done || job.gen !== generation) return;
          var speaking = false;
          try { speaking = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
          checks++;
          if (!speaking && checks >= 2) { advance(); return; }
          if (speaking && checks > 14) { /* ~est*14 से ज़्यादा अटका = stall */
            try { speechSynthesis.cancel(); } catch (e) {}
            advance(); return;
          }
          watch();
        }, est);
      })();
    }
    job.retried = false;
    attempt(); /* unknown हो तो attempt खुद बोली रोककर इंतज़ार करेगा */
  }

  function sayInternal(text, opts) {
    try {
      opts = opts || {};
      if (!has) {
        warnTts('no-tts');
        if (opts.onend) opts.onend();
        return;
      }
      if (text == null || text === '') {
        if (opts.onend) opts.onend();
        return;
      }
      var clean = hindiText(text);
      if (!clean) { if (opts.onend) opts.onend(); return; }
      var now = Date.now();
      /* कविता की पंक्तियाँ तेज़ी से आती हैं — कतार में लगाओ, काटो मत।
         जानबूझकर रोका गया हो तो caller stop:false नहीं देता और
         पिछला say पुराना होता है, तब नया पाठ पुराने को काटता है। */
      var burst = (now - lastSayAt < 400) && (current || queue.length);
      lastSayAt = now;
      var job = { chunks: chunkText(clean), idx: 0, opts: opts, gen: generation, retried: false };
      if (opts.stop === false || burst) {
        queue.push(job);
        nextJob();
        return;
      }
      /* नया पाठ: पुरानी कतार साफ़, फिर साँस भर की देर से बोलो
         (cancel के तुरंत बाद speak कई Android पर गिर जाता है) */
      generation++;
      job.gen = generation;
      queue = [job];
      current = null;
      var busy = false;
      try { busy = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
      if (busy) {
        try { speechSynthesis.cancel(); } catch (e) {}
        setTimeout(nextJob, 80);
      } else {
        nextJob();
      }
    } catch (e) { /* आवाज़ कभी खेल नहीं रोकेगी */ }
  }

  var Speech = {
    say: function (text, opts) { sayInternal(text, opts); },
    /* English शब्द भी हिंदी आवाज़ में, देवनागरी रूप में */
    sayEn: function (text, opts) { sayInternal(text, opts); },
    sayLong: function (text, opts) { sayInternal(text, opts); },
    stop: function () {
      generation++;
      queue = [];
      current = null;
      lastSayAt = 0;
      if (has) { try { speechSynthesis.cancel(); } catch (e) {} }
    },
    unlock: function () {
      try {
        /* unlock भी सिर्फ़ पक्की हिंदी voice से; unknown में
           voiceless utterance default voice पकड़ेगी। हिंदी
           पक्की होने पर अगली छुअन पर unlock हो जाएगा। */
        if (!has || unlocked || hindiStatus() !== 'hindi') return;
        unlocked = true;
        var u = new SpeechSynthesisUtterance('');
        u.lang = 'hi-IN';
        u.voice = pickHindi();
        u.volume = 0;
        speechSynthesis.speak(u);
      } catch (e) {}
    },
    hasVoice: function () { refresh(); return voices.length > 0; },
    hasHindiVoice: function () { return !!pickHindi(); },
    hindiStatus: hindiStatus,
    hindiText: hindiText,
    isSpeaking: function () {
      return !!(current || queue.length) ||
        (has && (speechSynthesis.speaking || speechSynthesis.pending));
    }
  };
  window.Speech = Speech;

  if (has) {
    /* once नहीं: पहली छुअन पर हिंदी voice पक्की न हो तो unlock
       टलता है, अगली छुअन पर फिर कोशिश होती है */
    document.addEventListener('pointerdown', function () { Speech.unlock(); },
      { capture: true });
  }
})();
