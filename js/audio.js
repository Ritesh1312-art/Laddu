/* =========================================================
   लड़्डू का खेल घर — SFX + Music engine (Web Audio API)
   कोई audio file नहीं — सारी आवाज़ें live बनती हैं।
   V2 FIX: playMelody अब हर note को सही समय (t0 offset) पर
   बजाती है — पहले सारे notes एक साथ बज जाते थे।
   ========================================================= */
(function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, muted = false;

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function env(g, t0, a, d, peak) {
    peak = peak == null ? 1 : peak;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }

  function tone(o) {
    const c = ensure(); if (!c) return;
    const off = o.t0 || 0, t = c.currentTime + off;
    const osc = c.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.glide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.freq + o.glide), t + (o.dur || 0.2));
    const g = c.createGain();
    env(g, t, o.attack || 0.012, o.dur || 0.25, o.vol == null ? 0.4 : o.vol);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + (o.dur || 0.25) + 0.15);
  }

  function noise(o) {
    const c = ensure(); if (!c) return;
    const dur = (o && o.dur) || 0.2, t0 = (o && o.t0) || 0;
    const t = c.currentTime + t0;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = (o && o.type) || 'bandpass';
    f.frequency.value = (o && o.freq) || 1000;
    f.Q.value = (o && o.q) || 1;
    const g = c.createGain(); g.gain.value = (o && o.vol) || 0.25;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  const N = {
    C4: 261.63, 'C#4': 277.18, D4: 293.66, 'D#4': 311.13, E4: 329.63, F4: 349.23,
    'F#4': 369.99, G4: 392.0, 'G#4': 415.3, A4: 440.0, 'A#4': 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0
  };

  const sfx = {
    ensure: ensure,
    unlock() { ensure(); },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; if (m) this.stopAnimal(); },

    tap() { tone({ freq: 520, type: 'sine', dur: 0.06, vol: 0.22, glide: 220 }); },
    pop() { tone({ freq: 620, type: 'triangle', dur: 0.09, vol: 0.35, glide: 320 }); },
    popBig() {
      tone({ freq: 300, type: 'square', dur: 0.12, vol: 0.2, glide: 500 });
      noise({ dur: 0.12, vol: 0.25, freq: 2000, type: 'highpass' });
    },
    ding() { tone({ freq: 880, dur: 0.3, vol: 0.3 }); tone({ freq: 1318.5, t0: 0.06, dur: 0.4, vol: 0.2 }); },
    good() { [523.25, 659.25, 783.99].forEach((f, i) => tone({ freq: f, type: 'triangle', t0: i * 0.09, dur: 0.22, vol: 0.35 })); },
    chord() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ freq: f, type: 'triangle', t0: i * 0.05, dur: 0.75, vol: 0.28 })); },
    jingle() { [1046.5, 1318.5, 1567.98].forEach((f, i) => tone({ freq: f, type: 'triangle', t0: i * 0.07, dur: 0.18, vol: 0.28 })); },

    boing() { tone({ freq: 160, type: 'sine', dur: 0.4, vol: 0.5, glide: 560 }); },
    honk() {
      tone({ freq: 220, type: 'square', dur: 0.22, vol: 0.16 });
      tone({ freq: 277, type: 'square', t0: 0.02, dur: 0.25, vol: 0.13 });
    },
    squeak() { tone({ freq: 900, type: 'square', dur: 0.15, vol: 0.15, glide: 700 }); },
    whoosh() { noise({ dur: 0.35, vol: 0.22, freq: 700 }); tone({ freq: 280, dur: 0.3, vol: 0.12, glide: 520 }); },

    tick() { tone({ freq: 1200, type: 'square', dur: 0.04, vol: 0.14 }); },
    step() { noise({ dur: 0.09, vol: 0.16, freq: 320, type: 'lowpass' }); },
    whisper() { noise({ dur: 0.55, vol: 0.1, freq: 850, q: 5 }); },
    ching() { tone({ freq: 2093, type: 'sine', dur: 0.5, vol: 0.18 }); tone({ freq: 2637, t0: 0.03, dur: 0.4, vol: 0.1 }); },
    warm() { tone({ freq: 740, type: 'sine', dur: 0.16, vol: 0.3, glide: 260 }); },

    shutter() { noise({ dur: 0.12, vol: 0.35, freq: 2600, type: 'highpass' }); tone({ freq: 900, type: 'square', dur: 0.05, vol: 0.14 }); },
    record() { tone({ freq: 660, type: 'square', dur: 0.14, vol: 0.18 }); },
    like() { tone({ freq: 987.77, dur: 0.12, vol: 0.3 }); tone({ freq: 1318.5, t0: 0.08, dur: 0.2, vol: 0.22 }); },

    key(freq, vol, dur, t0) {
      vol = vol == null ? 0.4 : vol; dur = dur == null ? 0.5 : dur;
      tone({ freq: freq, type: 'triangle', dur: dur, vol: vol, t0: t0 || 0 });
      tone({ freq: freq * 2, type: 'sine', dur: dur * 0.8, vol: vol * 0.25, t0: t0 || 0 });
    },
    drum() { tone({ freq: 120, type: 'sine', dur: 0.28, vol: 0.55, glide: -70 }); noise({ dur: 0.06, vol: 0.18, freq: 420, type: 'lowpass' }); },
    clap() { noise({ dur: 0.1, vol: 0.32, freq: 1800, q: 1.5 }); },
    bell() { tone({ freq: 1567.98, dur: 0.9, vol: 0.28 }); tone({ freq: 2093, t0: 0.02, dur: 0.7, vol: 0.12 }); },
    tambourine() { noise({ dur: 0.12, vol: 0.3, freq: 5000, type: 'highpass' }); tone({ freq: 3200, dur: 0.15, vol: 0.1 }); },

    /* --- Happy Birthday (C major: सोल सोल ला सोल दो ति...) --- */
    BPM: 118,
    MELODY: [
      ['G4', 0.5], ['G4', 0.5], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.5], ['G4', 0.5], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.5], ['G4', 0.5], ['G5', 1.5], ['E5', 0.5], ['C5', 1], ['B4', 1], ['A4', 3],
      ['F5', 0.5], ['F5', 0.5], ['E5', 1.5], ['C5', 0.5], ['D5', 1], ['C5', 2]
    ],
    /* V2 FIX: हर note अपने समय पर बजता है; onStep उसी पल चलता है। */
    playMelody(onStep, vol) {
      const c = ensure(); if (!c) return Promise.resolve();
      const step = 60 / this.BPM;
      return new Promise(res => {
        let acc = 0.15;
        this.MELODY.forEach((n, i) => {
          const f = N[n[0]], d = n[1] * step;
          this.key(f, vol == null ? 0.4 : vol, Math.min(0.62, d * 0.92), acc);
          const at = acc;
          setTimeout(() => { if (onStep) onStep(i, f); }, at * 1000);
          acc += d;
        });
        setTimeout(res, acc * 1000 + 350);
      });
    },

    /* --- असली जानवर recording (assets/sounds/<id>.mp3, local) ---
       sounds-data.js का RealSounds ही सूची है। पहली छुअन पर सारी
       छोटी files preload होती हैं ताकि बोली देर/अटक के बिना बजे।
       playAnimal(id) → Promise<boolean>: true = असली recording
       सचमुच बजी; false = file नहीं/नहीं बजी (caller तभी synth
       fallback ले, और आवाज़ बंद हो तो कुछ भी न बजाए)। */
    _animalCache: {},
    _animalNow: null,
    _animalsPreloaded: false,
    preloadAnimals() {
      if (this._animalsPreloaded || !window.RealSounds) return;
      this._animalsPreloaded = true;
      Object.keys(window.RealSounds).forEach(id => {
        try {
          const a = new Audio(window.RealSounds[id]);
          a.preload = 'auto';
          a.volume = 1;
          this._animalCache[id] = a;
          a.load();
        } catch (e) { /* एक file fail हो तो बाकी चलती रहें */ }
      });
    },
    stopAnimal() {
      if (this._animalNow) {
        try { this._animalNow.pause(); this._animalNow.currentTime = 0; } catch (e) {}
        this._animalNow = null;
      }
    },
    playAnimal(id) {
      const self = this;
      if (muted || (window.State && window.State.data && !window.State.data.sound)) {
        return Promise.resolve(false);
      }
      const src = window.RealSounds && window.RealSounds[id];
      if (!src) return Promise.resolve(false);
      ensure();
      this.preloadAnimals();
      this.stopAnimal();
      let a = this._animalCache[id];
      if (!a) {
        try { a = new Audio(src); a.preload = 'auto'; this._animalCache[id] = a; }
        catch (e) { return Promise.resolve(false); }
      }
      a.volume = 1;
      try { a.currentTime = 0; } catch (e) {}
      this._animalNow = a;
      /* recording छोटी (≤~5s) है; फिर भी लंबी अटके तो 6s पर रोको */
      if (this._animalTimer) clearTimeout(this._animalTimer);
      this._animalTimer = setTimeout(() => { if (self._animalNow === a) self.stopAnimal(); }, 6000);
      const attempt = (retried) => {
        let pr;
        try { pr = a.play(); } catch (e) { pr = Promise.reject(e); }
        if (!pr || !pr.then) return Promise.resolve(true);
        return pr.then(() => true).catch(() => {
          if (retried) return false;
          /* पहली कोशिश अटकी हो तो file फिर load करके एक बार और */
          try { a.load(); } catch (e) {}
          return attempt(true);
        });
      };
      return attempt(false);
    },

    startBeat(onBeat) {
      this.stopBeat();
      ensure(); if (!ctx) return;
      let i = 0;
      sfx._beatTimer = setInterval(() => {
        if (i % 4 === 0) sfx.drum();
        if (i % 4 === 2) sfx.clap();
        if (onBeat) onBeat(i % 4);
        i++;
      }, 380);
    },
    stopBeat() { if (sfx._beatTimer) { clearInterval(sfx._beatTimer); sfx._beatTimer = null; } }
  };

  window.SFX = sfx;

  /* पहली छुअन = audio unlock + जानवर recordings preload,
     ताकि बाद में setTimeout से बजने वाली बोली भी न अटके। */
  document.addEventListener('pointerdown', function () {
    ensure();
    sfx.preloadAnimals();
  }, { once: true, capture: true });
})();
