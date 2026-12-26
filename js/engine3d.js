/* =========================================================
   v22 KIDS 3D ENGINE — Laddu ka ASAL engine (Ritesh ka diya
   hua engine, kids-3d-engine html se port). Saaf WebGL, koi
   CDN/library nahi: third-person camera character ke peeche,
   smooth daudna (haath-pair hilte hain), ungli drag steering,
   mod wali sadak, ped-pahad-baadal-phool endless duniya,
   slide par page refresh band (touchmove preventDefault).

   API:  var eng = KidsEngine.create(canvas, opts)
         opts: { steerEl, speed, sky, keyboard }
         eng.setTurn(-1..1)   bahar se mod (steering button)
         eng.setPose(name)    'dance'|'wave'|'point'|null pose
         eng.setSpeed(n)      raftaar (0 = ruka)
         eng.setSky(css)      aasmaan ka gradient badlo
         eng.pause() / eng.resume() / eng.destroy()
         eng.state            {x,z,heading,phase,speed}
   Drag steering steerEl par lagta hai (default: canvas khud);
   game mein upar wala 2D canvas steerEl banta hai taaki tap
   choices bhi wahi lagein aur drag engine ko bhi ghumaye.
   Keyboard: ArrowLeft/ArrowRight (aur a/d).
   ========================================================= */
(function(){
'use strict';

/* Sadak ka mod: z par sadak ka beech kahan hai */
const roadX = z => Math.sin(z * 0.035) * 5 + Math.sin(z * 0.013) * 4;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) throw new Error('Is device par WebGL nahi chal raha');

  const vs = `attribute vec3 p,n;uniform mat4 VP,M;uniform vec3 S;varying vec3 N,W;
  void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=mat3(M)*(n/(S*S));gl_Position=VP*w;}`;
  const fs = `precision highp float;uniform vec3 C,E;varying vec3 N,W;
  void main(){vec3 n=normalize(N),v=normalize(E-W);
  float d=dot(n,normalize(vec3(.5,.8,-.4)));
  float t=.66+.2*smoothstep(-.1,.1,d)+.18*smoothstep(.5,.65,d);
  float rim=pow(1.-max(dot(n,v),0.),3.)*.22;
  vec3 c=C*t+vec3(1.,.9,.7)*rim;
  float f=smoothstep(45.,110.,length(E-W));
  gl_FragColor=vec4(mix(c,vec3(.80,.94,1.),f),1.);}`;

  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const loc = {
    p: gl.getAttribLocation(prog, 'p'), n: gl.getAttribLocation(prog, 'n')
  };
  ['VP', 'M', 'S', 'C', 'E'].forEach(k => loc[k] = gl.getUniformLocation(prog, k));
  gl.enableVertexAttribArray(loc.p);
  gl.enableVertexAttribArray(loc.n);
  gl.enable(gl.DEPTH_TEST);

  /* data = [x,y,z,nx,ny,nz, ...] */
  function mesh(data) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return { buf, count: data.length / 6 };
  }

  /* u,v (0..1) se surface banata hai */
  function surface(nu, nv, fn) {
    const out = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++)
      [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].forEach(([a, b]) =>
        out.push(...fn((i + a) / nu, (j + b) / nv)));
    return out;
  }

  const sphere = surface(16, 12, (u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI;
    const x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a);
    return [x / 2, y / 2, z / 2, x, y, z];
  });
  const cone = surface(12, 1, (u, v) => {
    const a = u * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), r = (1 - v) / 2;
    return [x * r, v - .5, z * r, x, .5, z];
  });
  const box = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1])
    box.push(...surface(1, 1, (u, v) => {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[axis] = side / 2; n[axis] = side;
      p[(axis + 1) % 3] = u - .5; p[(axis + 2) % 3] = v - .5;
      return [...p, ...n];
    }));

  const meshes = { sphere: mesh(sphere), cone: mesh(cone), box: mesh(box) };

  /* position + ghumav (ry = daaye-baaye, rx = aage-peeche) */
  function at(x, y, z, ry = 0, rx = 0) {
    const c = Math.cos(ry), s = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    return [c,0,-s,0, s*sx,cx,c*sx,0, s*cx,-sx,c*cx,0, x,y,z,1];
  }
  function mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  }

  function draw(shape, matrix, scale, color) {
    const m = meshes[shape], M = matrix.slice();
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c*4+r] *= scale[c];
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(loc.n, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(loc.M, false, M);
    gl.uniform3fv(loc.S, scale);
    gl.uniform3fv(loc.C, color);
    gl.drawArrays(gl.TRIANGLES, 0, m.count);
  }

  function begin(cam) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); /* paar-darshi: peeche canvas ka sky gradient */
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const vp=mul(...cam.matrices(w / h));
    gl.uniformMatrix4fv(loc.VP, false, vp);
    begin._vp=vp;
    gl.uniform3fv(loc.E, cam.eye);
  }

  return { begin, draw, at, mul, gl,
    project:function(x,y,z){
      const m=begin._vp; if(!m)return null;
      const cx=m[0]*x+m[4]*y+m[8]*z+m[12];
      const cy=m[1]*x+m[5]*y+m[9]*z+m[13];
      const cw=m[3]*x+m[7]*y+m[11]*z+m[15];
      if(cw<=0.1)return null;
      return {x:(cx/cw+1)/2, y:(1-cy/cw)/2, w:cw};
    } };
}

function createWorld(r, theme) {
  const rand = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
  const put = (shape, x, y, z, scale, color, ry) => r.draw(shape, r.at(x, y, z, ry), scale, color);
  const leaves = [[.18,.68,.25], [.35,.75,.2], [.08,.55,.35], [1,.55,.65]];

  return { draw(pz, time) {
    put('box', 0, -.6, pz + 60, [300, 1, 260], theme==='castle'?[.76,.62,.38]:theme==='temple'?[.32,.27,.38]:[.16,.55,.24]);

    /* Sab kuch z number se banta hai, isliye duniya kabhi khatam nahi hoti */
    const first = Math.floor(pz / 4) - 4;
    for (let i = first; i < first + 34; i++) {
      const z = i * 4, x = roadX(z), slope = roadX(z + 2) - roadX(z - 2);
      const ry = Math.atan2(slope, 4), len = Math.hypot(4, slope) + .2;
      put('box', x, -.1, z, [9.4, .1 + (i & 1) * .004, len], theme==='temple'?[.55,.48,.58]:theme==='castle'?[.85,.68,.42]:[.62,.45,.26], ry);
      if (i & 1) put('box', x, -.02, z, [.25, .03, 2], [1,.96,.8], ry);

      for (const side of [-1, 1]) {
        const k = i * 2 + side, tx = x + side * (8 + rand(k) * 7), h = 1 + rand(k + 7);
        const col = leaves[Math.floor(rand(k + 3) * 4)];
        put('box', tx, h / 2, z, [.45, h, .45], [.55,.33,.18]);
        if (rand(k + 5) > .5) {
          put('sphere', tx, h + 1, z, [2.6, 2.4, 2.6], col);
          put('sphere', tx + .5, h + 2, z, [1.6, 1.5, 1.6], col);
        } else {
          put('cone', tx, h + .8, z, [2.8, 2, 2.8], col);
          put('cone', tx, h + 1.9, z, [2, 1.8, 2], col);
        }
        put('sphere', x + side * (5.4 + rand(k + 9)), .1, z + 2, [.4, .4, .4],
            rand(k + 11) > .5 ? [1,.85,.1] : [1,.35,.5]);
        if(theme==='castle'){ /* mahal maidan: jhande + rang-birange khambhe */
          put('box', x+side*6.2, 2.2, z, [.28,4.4,.28],[.95,.95,.95]);
          put('box', x+side*6.2-side*.75, 4.15, z, [1.5,.75,.12], leaves[Math.floor(rand(k+13)*4)]);
          put('sphere', x+side*6.2, 4.65, z, [.55,.55,.55],[1,.78,.1]);
        }else if(theme==='temple'){ /* mandir andar: patthar khambhe + mashaal */
          put('box', x+side*6.4, 2.6, z, [1.0,5.2,1.0],[.62,.54,.48]);
          put('box', x+side*6.4, 5.35, z, [1.5,.5,1.5],[.78,.64,.4]);
          put('sphere', x+side*5.7, 3.4+Math.sin(time*7+k)*.08, z, [.55,.8,.55],[1,.55,.1]);
        }else if(theme==='jungle'){ /* ghana jungle: extra bade ped + bel */
          put('sphere', tx+side*1.6, h+1.7, z+1.5, [3.4,3,3.4],[.08,.5,.22]);
          put('box', x+side*5.1, 2.4, z+1, [.16,4.8,.16],[.2,.65,.3]);
        }
      }
    }

    for (let i = Math.floor(pz / 22) - 1, n = 0; n < 7; i++, n++) {
      const z = i * 22, side = i & 1 ? -1 : 1, h = 14 + rand(i) * 14;
      put('cone', side * (38 + rand(i + 2) * 18), h / 2 - 1, z, [30, h, 30], [.5,.55,.85]);
      const cx = -side * (10 + rand(i + 4) * 22) + Math.sin(time * .2 + i) * 3;
      for (let j = -1; j <= 1; j++)
        put('sphere', cx + j * 2.2, 16 + rand(i + 6) * 6 - Math.abs(j) * .5, z + 8,
            [4 - Math.abs(j), 2.8 - Math.abs(j), 3], [1,1,1]);
    }
  } };
}

function createCharacter(r) {
  const skin = [1,.8,.62], shirt = [1,.37,.61], pant = [.98,.55,.1], red = [.29,.16,.08]; /* Janvika: gulabi shirt, narangi shorts, bob baal */
  const state = { x: roadX(0), z: 0, heading: 0, phase: 0, speed: 7, t: 0, pose: null,
    talking: false, faceBlend: 0, swim: false };

  return {
    state,
    update(dt, turn, runFactor) {
      const s = state;
      s.t += dt; /* pose animation raftaar se alag chalti hai */
      /* screen par daaye = heading ghatana */
      /* v27 steering HALKA: mod dheere, heading ki had chhoti —
         halki ungli par Laddu ghaas par nahi bhaagega */
      s.heading -= turn * 1.15 * dt;
      const mid0 = roadX(s.z), off0 = s.x - mid0;
      /* sadak kinare ke paas naram kheench beech ki ore —
         kinara deewar nahi, par ghaas par jaana mushkil */
      if (Math.abs(off0) > 2.1)
        s.heading += (-Math.sign(off0) * 0.32 - s.heading) * Math.min(1, dt * 2.4);
      /* ungli hatne par sadak ki disha mein wapas (tez) */
      if (!turn) s.heading += (Math.atan2(roadX(s.z + 4) - s.x, 8) - s.heading) * Math.min(1, dt * 2.2);
      s.heading = Math.max(-0.55, Math.min(0.55, s.heading));
      const effSpeed = s.speed * (runFactor == null ? 1 : runFactor) * (s.talking ? 0.25 : 1);
      s.x += Math.sin(s.heading) * effSpeed * dt;
      s.z += Math.cos(s.heading) * effSpeed * dt;
      const mid = roadX(s.z);
      /* sadak chaudi 7 hai: kinara +-3.2, ghaas par nahi */
      s.x = Math.max(mid - 3.2, Math.min(mid + 3.2, s.x));
      s.phase += effSpeed * dt * 1.6;
    },
    draw() {
      const s = state, swing = Math.sin(s.phase) * .9;
      const dance = s.pose === 'dance', wave = s.pose === 'wave';
      const bob = dance ? Math.abs(Math.sin(s.t * 9)) * .22
                        : Math.abs(Math.cos(s.phase)) * .12;
      r.draw('sphere', r.at(s.x, 0, s.z), [1.4, .08, 1.4], [.55,.42,.3]); /* parchhai */
      /* naach mein shareer idhar-udhar jhoome, aage ka raasta khula rahe */
      /* v30 lip icon nahi: bolte waqt character camera ki ore
         mudta hai aur uska asal munh hilta hai. Daud/gate ke
         waqt (tez raftaar) peeche hi rehta hai taaki raasta dikhe. */
      const wantFace = s.talking ? 1 : 0; /* v31 munh hamesha camera ore */
      s.faceBlend += (wantFace - s.faceBlend) * 0.22;
      const base = r.at(s.x, bob - (s.swim ? .42 : 0), s.z,
        s.heading + s.faceBlend * Math.PI +
        (dance ? Math.sin(s.t * 4.5) * .35 : 0), .08);
      const part = (m, shape, x, y, z, scale, color) =>
        r.draw(shape, r.mul(m, r.at(x, y, z)), scale, color);

      part(base, 'sphere', 0, 1.15, 0, [1, 1, .8], shirt);
      /* v26 basta ALAG dikhe: bada baingani basta, peela flap,
         gulabi jeb, safed taara, kandhe ki patti — peeche se
         camera ko shareer se saaf alag pehchana jaye */
      const packBob = Math.abs(Math.sin(s.phase)) * .05;
      part(base, 'sphere', 0, 1.22 + packBob, -.52, [.82, .95, .46], [.45,.2,.85]);
      part(base, 'sphere', 0, 1.62 + packBob, -.55, [.7, .34, .4], [1,.78,.1]);
      part(base, 'sphere', 0, 1.02 + packBob, -.78, [.48, .5, .18], [1,.4,.65]);
      part(base, 'sphere', 0, 1.34 + packBob, -.8, [.22, .22, .1], [1,1,1]);
      part(base, 'box', -.34, 1.5, -.28, [.16, .5, .5], [.45,.2,.85]);
      part(base, 'box', .34, 1.5, -.28, [.16, .5, .5], [.45,.2,.85]);
      part(base, 'sphere', -.48, 1.05 + packBob, -.5, [.2, .34, .3], [.1,.75,.7]);
      part(base, 'sphere', .48, 1.05 + packBob, -.5, [.2, .34, .3], [.1,.75,.7]);
      part(base, 'sphere', 0, 2.05, 0, [1, .95, .95], skin);
      /* asal munh: bolte waqt khulta-band hota hai (lip-sync) */
      const mouthOpen = s.talking
        ? .1 + Math.abs(Math.sin(s.t * 11)) * .22 : .07;
      part(base, 'sphere', 0, 1.86, .46, [.3, mouthOpen, .12], [.55,.16,.1]);
      part(base, 'sphere', -.3, 1.94, .42, [.16,.1,.08], [1,.62,.62]);
      part(base, 'sphere', .3, 1.94, .42, [.16,.1,.08], [1,.62,.62]);
      part(base, 'sphere', 0, 2.32, -.03, [1.06, .65, 1.02], red);     /* topi */
      part(base, 'sphere', -.46, 1.98, -.02, [.28, .72, .5], red); /* bob baal baayein */
      part(base, 'sphere', .46, 1.98, -.02, [.28, .72, .5], red); /* bob baal daayein */
      /* naach mein pair bhi taal par: raftaar kam hai, isliye
         chalne wala swing lagbhag ruka dikhta tha */
      const legSwing = dance ? Math.sin(s.t * 9) * .9 : swing;
      for (const side of [-1, 1]) {
        part(base, 'sphere', side * .2, 2.07, .43, [.2, .25, .12], [1,1,1]);
        part(base, 'sphere', side * .2, 2.06, .49, [.1, .13, .06], [.1,.08,.08]);

        const leg = r.mul(base, r.at(side * .23, .8, 0, 0, legSwing * side));
        part(leg, 'sphere', 0, -.32, 0, [.32, .7, .32], pant);
        part(leg, 'sphere', 0, -.65, .1, [.38, .24, .55], [1,1,1]); /* safed joote */

        /* pose: naach = dono haath upar baari-baari, wave = ek haath
           upar hilta hua, point = ek haath aage (rx negative = aage) */
        let armRx = -swing * side;
        if (dance) armRx = -Math.PI + Math.sin(s.t * 9) * .7 * side;
        else if (wave && side > 0) armRx = -Math.PI + Math.sin(s.t * 7) * .45;
        else if (s.pose === 'point' && side > 0) armRx = -1.35;
        const arm = r.mul(base, r.at(side * .57, 1.45, 0, 0, armRx));
        part(arm, 'sphere', 0, -.28, 0, [.26, .65, .26], shirt);
        part(arm, 'sphere', 0, -.62, 0, [.25, .25, .25], skin);
      }
    }
  };
}

function createCamera(camDist) {
  const eye = [0, 4, -8], look = [0, 1.5, 4];
  let ready = false;
  return {
    eye,
    follow(s, dt) {
      const fx = Math.sin(s.heading), fz = Math.cos(s.heading);
      /* camera thoda door/uncha: character neeche-beech mein chhota,
         sir-shareer cards/dialog ke peeche nahi chhupta, raasta aage khula */
      const d = camDist || 8.6;
      const want = [s.x - fx * d, 4.8 * d / 8.6, s.z - fz * d], aim = [s.x + fx * 4.5, 1.3, s.z + fz * 4.5];
      const k = ready ? 1 - Math.exp(-6 * dt) : 1;
      for (let i = 0; i < 3; i++) {
        eye[i] += (want[i] - eye[i]) * k;
        look[i] += (aim[i] - look[i]) * k;
      }
      ready = true;
    },
    matrices(aspect) {
      const norm = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
      const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
      const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
      const z = norm(eye.map((a, i) => a - look[i])), x = norm(cross([0,1,0], z)), y = cross(z, x);
      const view = [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
                    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
      const f = 1 / Math.tan((aspect < 1 ? 1.15 : .9) / 2), near = .5, far = 250;
      const proj = [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)/(near-far),-1,
                    0,0,2*far*near/(near-far),0];
      return [proj, view];
    }
  };
}

/* value(): -1 (baayein) se +1 (daayein). Drag steerEl par,
   keyboard window par; setTurn() bahar wala mod (button) isme
   judta hai. touchmove preventDefault = slide par refresh band. */
function createSteering(el, canvas, useKeyboard) {
  let id = null, startX = 0, touch = 0, external = 0, extHold = false;
  const keys = {}, off = new AbortController(), opt = { signal: off.signal, passive: false };
  const end = e => { if (e.pointerId === id) { id = null; touch = 0; } };

  el.addEventListener('pointerdown', e => {
    if (id !== null) return;
    id = e.pointerId; startX = e.clientX;
    try { el.setPointerCapture(id); } catch (err) {}
  }, opt);
  el.addEventListener('pointermove', e => {
    if (e.pointerId === id) {
      const dx = e.clientX - startX;
      /* v27: bada deadzone + naram curve — chhota drag = halka mod,
         poora mod sirf lambe drag par */
      const raw = Math.abs(dx) < 16 ? 0 : Math.max(-1, Math.min(1, (dx - Math.sign(dx) * 16) / 150));
      touch = Math.sign(raw) * Math.pow(Math.abs(raw), 1.35);
    }
  }, opt);
  el.addEventListener('pointerup', end, opt);
  el.addEventListener('pointercancel', end, opt);
  /* upar se neeche slide par page refresh band — steerEl aur
     canvas dono par (home par canvas khud steerEl hai) */
  const noRefresh = e => e.preventDefault();
  el.addEventListener('touchstart', noRefresh, opt);
  el.addEventListener('touchmove', noRefresh, opt);
  if (canvas && canvas !== el) {
    canvas.addEventListener('touchstart', noRefresh, opt);
    canvas.addEventListener('touchmove', noRefresh, opt);
  }
  if (useKeyboard !== false) {
    addEventListener('keydown', e => { keys[e.key] = 1; }, opt);
    addEventListener('keyup', e => { keys[e.key] = 0; }, opt);
    addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }, opt);
  }

  return {
    value: () => Math.max(-1, Math.min(1,
      (touch || ((keys.ArrowRight || keys.d || keys.D || 0) -
                 (keys.ArrowLeft || keys.a || keys.A || 0))) + external)),
    setExternal: v => { external = Math.max(-1, Math.min(1, +v || 0)); },
    setHold: v => { extHold = !!v; },
    holding: () => id !== null || extHold ||
      !!(keys.ArrowLeft || keys.ArrowRight || keys.a || keys.d || keys.A || keys.D),
    destroy: () => off.abort()
  };
}

const DEFAULT_SKY = 'linear-gradient(#4aa8ff,#cdefff 55%)';

function create(canvas, opts) {
  opts = opts || {};
  const r = createRenderer(canvas);
  const world = createWorld(r, opts.theme), character = createCharacter(r);
  const camera = createCamera(opts.camDist);
  const steering = createSteering(opts.steerEl || canvas, canvas, opts.keyboard);
  if (opts.speed != null) character.state.speed = Math.max(0, Math.min(14, +opts.speed || 0));
  if (opts.pose) character.state.pose = opts.pose;
  /* v25 GATES: jawab card nahi — sadak par bade darwaze/gubbare.
     setGates([{id,lane,color}], onHit): lane -1.5..1.5, darwaza
     aage khada hota hai, Laddu daudkar takraye to onHit(gate). */
  let gates=null, gateZ=0, gateHit=null, gateBaseX=0;
  const GATE_COLORS=[[.95,.2,.25],[.1,.5,1],[1,.75,.1],[.2,.8,.35],[.65,.3,.95],[1,.45,.7]];
  function drawGates(time){
    if(!gates)return;
    gates.forEach(function(g,i){
      const x=gateBaseX+g.lane*3.7, col=g.color||GATE_COLORS[i%6];
      const bob=Math.sin(time*3+i*1.7)*0.15;
      const put=(sh,px,py,pz,sc,cl,ry,rx)=>r.draw(sh,r.at(px,py,pz,ry||0,rx||0),sc,cl);
      /* v26 asal khula darwaza: beech khaali, Laddu andar se
         daudkar nikle aur dikhta rahe — bada gubbara beech mein
         character ko gayab kar deta tha, woh hata diya.
         Darwaze door-door (3.7) aur khambhe patle, taaki do
         darwaze aapas mein chipke/clip na hon. */
      put('sphere',x,0.06,gateZ,[2.9,0.12,2.9],col);
      put('sphere',x,0.1,gateZ,[2.1,0.12,2.1],[1,1,1]);
      put('box',x-1.15,2.0,gateZ,[0.5,4.0,0.5],col);
      put('box',x+1.15,2.0,gateZ,[0.5,4.0,0.5],col);
      put('box',x-1.15,0.25,gateZ,[0.85,0.5,0.85],[1,1,1]);
      put('box',x+1.15,0.25,gateZ,[0.85,0.5,0.85],[1,1,1]);
      put('box',x,4.15,gateZ,[2.9,0.6,0.55],col);
      put('sphere',x-1.15,4.15,gateZ,[0.8,0.8,0.8],[1,1,1]);
      put('sphere',x+1.15,4.15,gateZ,[0.8,0.8,0.8],[1,1,1]);
      /* upar latka chhota sign-gola: emoji ispar baithega,
         raasta aur character poora khula */
      put('box',x,3.72,gateZ,[0.14,0.35,0.14],[1,1,1]);
      put('sphere',x,3.28+bob,gateZ,[1.25,1.25,0.55],col);
      put('sphere',x-0.28,3.55+bob,gateZ-0.3,[0.4,0.45,0.25],[1,1,1]);
      g._x=x; g._y=3.28+bob; g._z=gateZ;
    });
  }
  function checkGates(){
    if(!gates||!gateHit)return;
    const s=character.state;
    if(s.z>=gateZ-0.4){
      let best=gates[0],bd=1e9;
      gates.forEach(function(g){
        const d=Math.abs(s.x-(gateBaseX+g.lane*3.7));
        if(d<bd){bd=d;best=g;}
      });
      const cb=gateHit; gates=null; gateHit=null;
      cb(best);
    }
  }
  canvas.style.background = opts.sky || DEFAULT_SKY;
  let frame = 0, last = 0, running = false, manualPause = false, destroyed = false, holdRun = false;

  function loop(now) {
    if (!running) return;
    const dt = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    /* v26 hold-anywhere daud: pakde rakho to tez daud,
       chhodo to halki jog — bachha khud raftaar chalata hai */
    character.update(dt, steering.value(),
      holdRun && !steering.holding() ? 0.5 : 1);
    camera.follow(character.state, dt);
    r.begin(camera);
    world.draw(character.state.z, now / 1000);
    drawGates(now / 1000);
    character.draw();
    checkGates();
    frame = requestAnimationFrame(loop);
  }
  function start() {
    if (destroyed || running) return;
    running = true; last = 0;
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame); frame = 0;
  }
  /* tab/app chhupa to engine ruke, wapas aaye to khud chale —
     lekin haath se pause kiya ho to waisa hi rahe */
  function onVis() {
    if (document.hidden) stop();
    else if (!manualPause) start();
  }
  document.addEventListener('visibilitychange', onVis);

  start();
  return {
    canvas: canvas,
    state: character.state,
    setTurn: v => steering.setExternal(v),
    setHold: v => steering.setHold(v),
    setHoldRun: v => { holdRun = !!v; },
    holding: () => steering.holding(),
    setPose: v => { character.state.pose = v || null; },
    setTalking: v => { character.state.talking = !!v; },
    setSwim: v => { character.state.swim = !!v; },
    setSpeed: v => { character.state.speed = Math.max(0, Math.min(14, +v || 0)); },
    setSky: css => { if (css) canvas.style.background = css; },
    setGates: (list, onHit, dist) => {
      gates=(list||[]).slice(); gateHit=onHit||null;
      gateZ=character.state.z+(dist||22);
      /* darwaze seedhe saamne: sadak ke mod par screen se bahar nahi */
      gateBaseX=character.state.x;
      gates.forEach(function(g){g._x=gateBaseX+g.lane*3.7;g._y=3.28;g._z=gateZ;});
    },
    clearGates: () => { gates=null; gateHit=null; },
    gateInfo: () => {
      if(!gates)return [];
      return gates.map(function(g){
        const p=r.project(g._x,g._y,g._z);
        return {id:g.id, x:p?p.x:0.5, y:p?p.y:0.4,
          scale:p?Math.max(0.35,Math.min(1.35,14/p.w)):0.5,
          dist:Math.max(0,gateZ-character.state.z)};
      });
    },
    pause: () => { manualPause = true; stop(); },
    resume: () => { manualPause = false; start(); },
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      stop();
      steering.destroy();
      document.removeEventListener('visibilitychange', onVis);
      try {
        const ext = r.gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      } catch (e) {}
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
  };
}

window.KidsEngine = { create: create, roadX: roadX, DEFAULT_SKY: DEFAULT_SKY, version: 'v27' };
})();
