/* =========================================================
   v22 LIVE 3D DUNIYA — ASAL engine KidsEngine (js/engine3d.js,
   saaf WebGL): duniya + character + third-person camera wahi
   deta hai, base layer bankar. Three.js sirf props/sprites/
   choices ka paar-darshi (transparent) overlay hai — uska apna
   ground/path/ped/baadal/pahad/hero BAND hai, taaki do duniya
   dohra na lagein. Engine na chale to purani Three duniya
   fallback bankar wapas aa jati hai (atakna nahi); THREE na
   mile to engine akela chalta hai; dono na milein to 2D canvas
   fallback. Home + teeno bade game + saare module yahi se
   engine duniya mein chalte hain.
   ========================================================= */
(function(){
'use strict';
var texCache={};
function emojiTexture(e){
  if(texCache[e])return texCache[e];
  var cv=document.createElement('canvas');cv.width=cv.height=256;
  var c=cv.getContext('2d');
  c.font='190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillText(e,128,140);
  var tex=new THREE.CanvasTexture(cv);
  tex.encoding=THREE.sRGBEncoding;
  texCache[e]=tex;return tex;
}
/* ABC/varnamala/ginti: bada akshar/ank + neeche chhota emoji,
   safed gole + sunehri ring mein (2D overlay jaisa hi) */
var bigTexCache={};
function bigTexture(big,emoji){
  var key=String(big)+'|'+(emoji||'');
  if(bigTexCache[key])return bigTexCache[key];
  var cv=document.createElement('canvas');cv.width=cv.height=256;
  var c=cv.getContext('2d');
  c.fillStyle='rgba(255,255,255,.96)';
  c.beginPath();c.arc(128,128,116,0,7);c.fill();
  c.strokeStyle='#ffd93d';c.lineWidth=11;c.stroke();
  var txt=String(big),fs=emoji?116:138;
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7a3b00';
  function setFont(){c.font='900 '+fs+'px "Baloo 2","Noto Sans Devanagari",sans-serif';}
  setFont();
  while(fs>38&&c.measureText(txt).width>196){fs-=8;setFont();}
  c.fillText(txt,128,emoji?100:130);
  if(emoji){
    c.font=(emoji.length>4?42:64)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.fillText(emoji,128,194);
  }
  var tex=new THREE.CanvasTexture(cv);
  tex.encoding=THREE.sRGBEncoding;
  bigTexCache[key]=tex;return tex;
}
/* phool ka asal rang: 🌸 emoji hamesha gulabi hota hai, isliye
   rang wala phool canvas se banta hai — jo rang bola, wahi dikhe */
var flowerTexCache={};
function flowerTexture(color){
  var key=String(color||'#ff5e62');
  if(flowerTexCache[key])return flowerTexCache[key];
  var cv=document.createElement('canvas');cv.width=cv.height=256;
  var c=cv.getContext('2d');
  c.strokeStyle='#2e9e4f';c.lineWidth=13;c.lineCap='round';
  c.beginPath();c.moveTo(128,248);c.lineTo(128,150);c.stroke();
  c.fillStyle='#37b45c';
  c.beginPath();c.ellipse(96,205,36,16,-0.6,0,7);c.fill();
  c.beginPath();c.ellipse(160,218,36,16,0.6,0,7);c.fill();
  c.fillStyle=key;
  for(var i=0;i<6;i++){var a=i*Math.PI/3-Math.PI/2;
    c.beginPath();c.arc(128+Math.cos(a)*52,102+Math.sin(a)*52,44,0,7);c.fill();}
  c.fillStyle='#ffd93d';c.beginPath();c.arc(128,102,36,0,7);c.fill();
  c.fillStyle='#e85d2f';c.beginPath();c.arc(128,102,14,0,7);c.fill();
  var tex=new THREE.CanvasTexture(cv);
  tex.encoding=THREE.sRGBEncoding;
  flowerTexCache[key]=tex;return tex;
}
function mat(color,rough){return new THREE.MeshStandardMaterial(
  {color:color,roughness:rough==null?0.6:rough,metalness:0.02});}
function ball(r,color,x,y,z,sx,sy,sz){
  var m=new THREE.Mesh(new THREE.SphereGeometry(r,28,22),mat(color,0.55));
  m.position.set(x||0,y||0,z||0);
  if(sx)m.scale.set(sx,sy||sx,sz||sx);
  m.castShadow=true;return m;
}
function limb(r,len,color){
  var g=new THREE.Group();
  var cyl=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.85,len,14),mat(color,0.6));
  cyl.position.y=-len/2;cyl.castShadow=true;g.add(cyl);
  var hand=ball(r*1.25,color,0,-len,0);g.add(hand);
  return g;
}
function makeLaddu(){
  var g=new THREE.Group();
  var body=ball(0.62,0xff5e9c,0,0.95,0,1,1.08,0.92);g.add(body); /* Janvika gulabi shirt */
  g.add(ball(0.44,0x7d3ff2,0,1.05,-0.55,1,1.1,0.55)); /* Pithu basta */
  g.add(ball(0.42,0xffe3b3,0,0.82,0.42,1,1.05,0.55)); /* pet */
  var head=new THREE.Group();head.position.set(0,1.95,0);g.add(head);
  head.add(ball(0.72,0xffd9b0,0,0,0,1,0.96,0.94));
  head.add(ball(0.2,0xffd9b0,-0.66,0.42,0)); /* kaan */
  head.add(ball(0.2,0xffd9b0,0.66,0.42,0));
  head.add(ball(0.11,0xffd9b0,-0.66,0.42,0.12));
  head.add(ball(0.11,0xffd9b0,0.66,0.42,0.12));
  /* topi */
  var cap=new THREE.Mesh(new THREE.SphereGeometry(0.74,28,14,0,Math.PI*2,0,Math.PI*0.52),
    mat(0x4a2a14,0.65)); /* bob baal */
  cap.position.y=0.14;cap.castShadow=true;head.add(cap);
  head.add(ball(0.3,0x4a2a14,-0.62,-0.25,-0.05,0.7,1.5,0.9));
  head.add(ball(0.3,0x4a2a14,0.62,-0.25,-0.05,0.7,1.5,0.9));
  /* badi aankhein */
  [-0.27,0.27].forEach(function(x){
    head.add(ball(0.19,0xffffff,x,0.08,0.6,1,1.25,0.55));
    head.add(ball(0.095,0x26221f,x,0.06,0.76,1,1.2,0.5));
    head.add(ball(0.035,0xffffff,x+0.04,0.14,0.84));
  });
  head.add(ball(0.09,0xe85d2f,0,-0.14,0.68)); /* naak */
  head.add(ball(0.15,0xff9db0,-0.5,-0.22,0.52,1,0.75,0.4)); /* gaal */
  head.add(ball(0.15,0xff9db0,0.5,-0.22,0.52,1,0.75,0.4));
  var mouth=ball(0.13,0x8a3b12,0,-0.34,0.62,1.25,0.55,0.4);head.add(mouth);
  var armL=limb(0.14,0.72,0xff5e9c);armL.position.set(-0.58,1.32,0);g.add(armL);
  var armR=limb(0.14,0.72,0xff5e9c);armR.position.set(0.58,1.32,0);g.add(armR);
  var legL=limb(0.17,0.62,0xff8c1a);legL.position.set(-0.3,0.52,0);g.add(legL);
  var legR=limb(0.17,0.62,0xff8c1a);legR.position.set(0.3,0.52,0);g.add(legR);
  /* joote */
  [legL,legR].forEach(function(l){l.add(ball(0.2,0xffffff,0,-0.66,0.1,1,0.6,1.35));});
  return {group:g,head:head,mouth:mouth,armL:armL,armR:armR,legL:legL,legR:legR};
}
function makeChunnu(){
  var g=new THREE.Group();
  g.add(ball(0.42,0xd98e4a,0,0.62,0,1,1.05,0.92));
  g.add(ball(0.27,0xffe9c9,0,0.52,0.3,1,1.05,0.55));
  var head=new THREE.Group();head.position.set(0,1.28,0);g.add(head);
  head.add(ball(0.46,0xe09a52,0,0,0));
  [-0.28,0.28].forEach(function(x){
    var ear=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.5,14),mat(0xc97c38,0.6));
    ear.position.set(x,0.52,0);ear.rotation.z=x<0?0.25:-0.25;ear.castShadow=true;head.add(ear);
    head.add(ball(0.12,0xffffff,x*0.62,0.05,0.4,1,1.25,0.55));
    head.add(ball(0.06,0x26221f,x*0.62,0.03,0.5));
  });
  head.add(ball(0.07,0x8a3b12,0,-0.12,0.44));
  /* poonchh */
  var tail=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.17,12,20,Math.PI*1.15),mat(0xb06a2c,0.7));
  tail.position.set(-0.5,0.75,-0.25);tail.rotation.set(0.4,0.5,1.9);tail.castShadow=true;g.add(tail);
  var armR=limb(0.1,0.45,0xc97c38);armR.position.set(0.4,0.88,0);g.add(armR);
  var armL=limb(0.1,0.45,0xc97c38);armL.position.set(-0.4,0.88,0);g.add(armL);
  return {group:g,head:head,armL:armL,armR:armR};
}
function makeTree(s){
  var g=new THREE.Group();
  var trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.16*s,0.24*s,1.5*s,12),mat(0x8a5a2b,0.8));
  trunk.position.y=0.75*s;trunk.castShadow=true;g.add(trunk);
  g.add(ball(0.95*s,0x2e9e4f,0,2.15*s,0));
  g.add(ball(0.68*s,0x37b45c,-0.65*s,1.65*s,0.15*s));
  g.add(ball(0.68*s,0x27a04b,0.65*s,1.7*s,-0.1*s));
  for(var i=0;i<5;i++)g.add(ball(0.11*s,0xff5e62,
    Math.sin(i*2.4)*0.75*s,(1.8+((i*37)%3)*0.35)*s,0.72*s));
  return g;
}
function makeCloud(){
  var g=new THREE.Group(),m=mat(0xffffff,0.95);
  [[0,0,0.85],[0.85,-0.08,0.62],[-0.85,-0.05,0.58],[0.3,0.32,0.6]].forEach(function(p){
    var s=new THREE.Mesh(new THREE.SphereGeometry(p[2],20,16),m);
    s.position.set(p[0],p[1],0);s.scale.y=0.72;g.add(s);});
  return g;
}
function makeCastle(){
  var g=new THREE.Group();
  var wall=new THREE.Mesh(new THREE.BoxGeometry(4.6,3.2,1.2),mat(0xf2d8b3,0.8));
  wall.position.y=1.6;wall.castShadow=true;g.add(wall);
  [-2.1,2.1].forEach(function(x){
    var tw=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.95,4.6,18),mat(0xf7e3c2,0.8));
    tw.position.set(x,2.3,0.2);tw.castShadow=true;g.add(tw);
    var roof=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.7,18),mat(0xff5e62,0.55));
    roof.position.set(x,5.4,0.2);roof.castShadow=true;g.add(roof);
  });
  var mid=new THREE.Mesh(new THREE.CylinderGeometry(0.95,1.05,5.4,18),mat(0xf7e3c2,0.8));
  mid.position.set(0,2.7,0);mid.castShadow=true;g.add(mid);
  var mroof=new THREE.Mesh(new THREE.ConeGeometry(1.3,2,18),mat(0x7b4fd0,0.55));
  mroof.position.set(0,6.4,0);g.add(mroof);
  var door=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.9,0.18),mat(0x8a5a2b,0.8));
  door.position.set(0,0.95,0.68);g.add(door);
  return g;
}
function makeTemple(){
  var g=new THREE.Group();
  var base=new THREE.Mesh(new THREE.BoxGeometry(5.4,0.7,2.4),mat(0xd9c39a,0.85));
  base.position.y=0.35;base.castShadow=true;g.add(base);
  for(var i=0;i<5;i++){
    var col=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.36,3.6,16),mat(0xf2e2c4,0.8));
    col.position.set(-2.2+i*1.1,2.5,0.7);col.castShadow=true;g.add(col);
  }
  var roof=new THREE.Mesh(new THREE.ConeGeometry(3.6,1.9,4),mat(0xd35400,0.6));
  roof.position.y=5.2;roof.rotation.y=Math.PI/4;roof.scale.z=0.62;roof.castShadow=true;g.add(roof);
  var back=new THREE.Mesh(new THREE.BoxGeometry(5,3.6,0.4),mat(0xc9a86a,0.85));
  back.position.set(0,2.5,-0.8);g.add(back);
  return g;
}
function makeDada(){
  var g=new THREE.Group();
  var head=new THREE.Mesh(new THREE.BoxGeometry(1.9,2.4,1.1),mat(0x9a938c,0.9));
  head.position.y=1.5;head.castShadow=true;g.add(head);
  var brow=new THREE.Mesh(new THREE.BoxGeometry(2.05,0.42,1.2),mat(0xb5aea6,0.9));
  brow.position.y=2.62;g.add(brow);
  [-0.42,0.42].forEach(function(x){g.add(ball(0.15,0x3d3833,x,1.95,0.56));});
  var nose=new THREE.Mesh(new THREE.ConeGeometry(0.24,0.8,4),mat(0x6e675f,0.9));
  nose.position.set(0,1.45,0.62);nose.rotation.x=Math.PI;g.add(nose);
  var mouth=ball(0.3,0x463f38,0,0.82,0.56,1.25,0.5,0.35);g.add(mouth);
  g.userData.mouth=mouth;
  return g;
}

/* engine ki raftaar + aasmaan game ki haalat se: chalte waqt
   tez daud, jawab ka intezaar ho to halki jog (duniya jeevant
   rahe), kamre mein dheere, naach par lagbhag ruka. */
function engineSpeed(kind,S,phase){
  if(S.gateRun)return 11; /* v26: pakde rakho to tez daud, chhodo to jog (engine holdRun) */
  if(S.gateWait)return 0.7; /* samjhate waqt dheere, duniya jeevant */
  if(kind==='home')return 5;
  if(phase==='rooms')return 1.6;
  if(S.action==='dance'||S.dance||S.moduleKind==='naach')return 1.1;
  /* vlog/kavita/paheli entry par dheere: props/scene pehchana jaaye */
  if(S.moduleKind==='vlog'||S.moduleKind==='kavita'||S.moduleKind==='paheli')return 1.4;
  if(S.walking)return 8.5;
  if(S.finale)return 3;
  return 3.4;
}
var MODULE_SKY={vlog:'linear-gradient(#ff9a8b,#ffe3d3 70%)',
  naach:'linear-gradient(#7b4fd0,#ffb3d9 72%)',
  sangeet:'linear-gradient(#0f766e,#a7f3ea 72%)',
  kavita:'linear-gradient(#f59e0b,#ffedd5 72%)',
  paheli:'linear-gradient(#3730a3,#c7d2fe 72%)',
  kahani:'linear-gradient(#1e3a8a,#bfdbfe 72%)',
  rahasya:'linear-gradient(#334155,#cbd5e1 72%)'};
function engineSky(S,phase,inRooms,kind){
  if(kind==='castle'&&!inRooms)return 'linear-gradient(#ffd98a,#fff3d6 72%)';
  if(kind==='temple'&&!inRooms)return 'linear-gradient(#3b2a5e,#7a5a3a 78%)';
  if(inRooms)return 'linear-gradient(#2c1e4a,#4a3566 60%,#5d4780)';
  if(S.moduleKind&&MODULE_SKY[S.moduleKind])return MODULE_SKY[S.moduleKind];
  if(S.theme&&S.theme.sky)
    return 'linear-gradient('+S.theme.sky[0]+','+S.theme.sky[1]+' 70%)';
  return window.KidsEngine?window.KidsEngine.DEFAULT_SKY:null;
}

function create(wrap,kind){
  /* 1) ASAL engine base layer: duniya+character+camera.
     Steering drag upar wale 2D canvas (.sg-canvas) par lagta
     hai — wahi tap choices bhi leta hai; home/backdrop par
     engine canvas khud drag leta hai. */
  var engine=null;
  if(window.KidsEngine){
    try{
      var ecv=document.createElement('canvas');
      ecv.className='sg-engine';
      wrap.insertBefore(ecv,wrap.firstChild);
      engine=window.KidsEngine.create(ecv,{
        steerEl:wrap.querySelector('.sg-canvas')||ecv,
        speed:kind==='home'?5:2.2, theme:kind==='castle'?'castle':kind==='temple'?'temple':'jungle',
        camDist:kind==='home'?6.0:8.6});
    }catch(e){
      engine=null;
      if(ecv&&ecv.parentNode)ecv.parentNode.removeChild(ecv);
    }
  }
  var lastSky=null;
  function applyEngine(S){
    if(!engine)return;
    S=S||{};
    var phase=S.phase||'';
    engine.setSpeed(engineSpeed(kind,S,phase));
    if(engine.setTalking)engine.setTalking(!!S.talking);
    if(engine.setHoldRun)engine.setHoldRun(!!S.gateRun||kind==='home');
    if(engine.setPose)engine.setPose(
      (S.action==='dance'||S.dance||S.moduleKind==='naach')?'dance'
      :S.moduleKind==='vlog'?'wave'
      :S.point?'point':null);
    var sky=engineSky(S,phase,phase==='rooms'||phase==='run',kind);
    if(sky&&sky!==lastSky){lastSky=sky;engine.setSky(sky);}
  }
  var hasThree=false;
  function engineApi(extra){
    extra=extra||{};
    extra.engine=engine;
    extra.hasThree=hasThree;
    extra.setTurn=function(v){if(engine)engine.setTurn(v);};
    extra.setHold=function(v){if(engine&&engine.setHold)engine.setHold(v);};
    extra.setSpeed=function(v){if(engine)engine.setSpeed(v);};
    extra.setGates=function(list,onHit,dist){if(engine&&engine.setGates)engine.setGates(list,onHit,dist);};
    extra.clearGates=function(){if(engine&&engine.clearGates)engine.clearGates();};
    extra.gateInfo=function(){return engine&&engine.gateInfo?engine.gateInfo():[];};
    extra.hasGates=!!(engine&&engine.setGates);
    extra.pause=function(){if(engine)engine.pause();};
    extra.resume=function(){if(engine)engine.resume();};
    return extra;
  }
  if(kind==='home'&&engine){ return engineApi({render:function(S){applyEngine(S);},destroy:function(){engine.destroy();}}); }
  if(!window.THREE){
    /* THREE na mile to engine akela duniya chalaye */
    if(!engine)return null;
    return engineApi({
      render:function(S){applyEngine(S);},
      destroy:function(){engine.destroy();}
    });
  }
  var renderer;
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:!!engine});
  }catch(e){
    if(engine)return engineApi({
      render:function(S){applyEngine(S);},
      destroy:function(){engine.destroy();}
    });
    return null;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  if(engine)renderer.setClearColor(0x000000,0); /* paar-darshi overlay */
  renderer.domElement.className='sg-3d';
  /* engine canvas ke turant upar, 2D canvas se neeche */
  if(engine&&engine.canvas.parentNode===wrap)
    wrap.insertBefore(renderer.domElement,engine.canvas.nextSibling);
  else wrap.insertBefore(renderer.domElement,wrap.firstChild);
  var scene=new THREE.Scene();
  scene.background=engine?null:new THREE.Color(0x87ceeb);
  scene.fog=engine?null:new THREE.Fog(0xbfe8ff,30,95);
  var camera=new THREE.PerspectiveCamera(56,1.6,0.1,160);
  camera.position.set(0,3.6,11.5);
  var hemi=new THREE.HemisphereLight(0xcfefff,0x6fbf4a,0.85);scene.add(hemi);
  var sunLight=new THREE.DirectionalLight(0xfff2d9,1.35);
  sunLight.position.set(6,11,7);sunLight.castShadow=true;
  sunLight.shadow.mapSize.set(1024,1024);
  sunLight.shadow.camera.left=-14;sunLight.shadow.camera.right=14;
  sunLight.shadow.camera.top=14;sunLight.shadow.camera.bottom=-8;
  scene.add(sunLight);scene.add(sunLight.target);
  var sunBall=ball(2.6,0xffd93d,27,16,-72); /* side-uncha: banner/sir se katta nahi */
  sunBall.material=new THREE.MeshBasicMaterial({color:0xffd93d});
  scene.add(sunBall);
  /* zameen + rasta */
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(120,140),mat(0x58b84d,0.95));
  ground.rotation.x=-Math.PI/2;ground.position.z=-45;ground.receiveShadow=true;scene.add(ground);
  var path=new THREE.Mesh(new THREE.PlaneGeometry(4.6,140),mat(0xe8c98a,0.95));
  path.rotation.x=-Math.PI/2;path.position.set(0,0.02,-45);path.receiveShadow=true;scene.add(path);
  /* paani hero ke neeche se mandir tak: z +12 (camera ke neeche)
     se -32 tak, taaki swim scene mein hero paani mein dikhe */
  var water=new THREE.Mesh(new THREE.PlaneGeometry(90,44),
    new THREE.MeshStandardMaterial({color:0x1f9fd8,roughness:0.25,transparent:true,opacity:0.42}));
  water.rotation.x=-Math.PI/2;water.position.set(0,0.06,-10);water.visible=false;scene.add(water);
  /* hero ke aas-paas lehar ke gole (tairna dikhe) */
  var ripples=[];
  for(var rpi=0;rpi<2;rpi++){
    var rip=new THREE.Mesh(new THREE.RingGeometry(0.85,1,36),
      new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,side:THREE.DoubleSide}));
    rip.rotation.x=-Math.PI/2;rip.position.y=0.1;rip.visible=false;
    scene.add(rip);ripples.push(rip);
  }
  /* pahad */
  var hills=[];
  for(var hi=0;hi<6;hi++){
    var hill=ball(6+(hi%3)*2.4,hi%2?0x7ed491:0x8fd0a8,-30+hi*12,0,-22-(hi%2)*5,1,0.52,0.7);
    hill.castShadow=false;scene.add(hill);hills.push(hill);
  }
  /* ped + phool + baadal (recycle hote hain, duniya guzarti hai) */
  var trees=[],flowers=[],clouds=[],dashes=[];
  for(var ti=0;ti<16;ti++){
    var tr=makeTree(0.85+((ti*37)%4)*0.22);
    tr.position.z=ti%2?-5.4:-3.4;scene.add(tr);trees.push(tr);
  }
  var flowerColors=[0xff5e62,0xffd93d,0xff8fab,0xb388ff,0xff9500];
  for(var fi=0;fi<36;fi++){
    var fl=ball(0.14,flowerColors[fi%5],0,0.22,0);
    fl.castShadow=false;scene.add(fl);flowers.push(fl);
  }
  for(var ci=0;ci<7;ci++){
    var cl=makeCloud();cl.position.set(-26+ci*8.5,6.6+(ci%3)*1.1,-17);
    scene.add(cl);clouds.push(cl);
  }
  for(var di=0;di<18;di++){
    var dash=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.05,0.34),mat(0xfff3d6,0.9));
    dash.position.set(0,0.06,1.4);scene.add(dash);dashes.push(dash);
  }
  /* v22: building character ke sir par nahi — door, side-horizon par
     lakshya bankar dikhe, aage ka raasta/view hamesha khula rahe */
  var castle=makeCastle();castle.position.set(14.5,0,-64);castle.scale.set(1.8,1.8,1.8);scene.add(castle);
  var temple=makeTemple();temple.position.set(-14.5,0,-62);temple.scale.set(1.75,1.75,1.75);scene.add(temple);
  var dada=makeDada();dada.position.set(-7.5,0,-18);dada.scale.set(1.25,1.25,1.25);dada.visible=false;scene.add(dada);
  /* mandir kamre: 3 mehrab + darwaze */
  var rooms=new THREE.Group();rooms.visible=false;rooms.position.z=-6;scene.add(rooms); /* darwaze peeche, sir nahi dhakte */
  var roomDoors=[];
  for(var ri=0;ri<3;ri++){
    var rx=-5.6+ri*5.6;
    [-1.55,1.55].forEach(function(off){
      var pil=new THREE.Mesh(new THREE.BoxGeometry(0.65,5.6,0.8),mat(0xc9a86a,0.8));
      pil.position.set(rx+off,2.8,-3.4);pil.castShadow=true;rooms.add(pil);
    });
    var lintel=new THREE.Mesh(new THREE.BoxGeometry(3.8,0.7,0.85),mat(0xa9743f,0.8));
    lintel.position.set(rx,5.75,-3.4);rooms.add(lintel);
    var doorL=new THREE.Mesh(new THREE.BoxGeometry(1.45,4.9,0.22),mat(0x8a5a2b,0.8));
    doorL.position.set(rx-0.74,2.45,-3.35);rooms.add(doorL);
    var doorR=doorL.clone();doorR.position.x=rx+0.74;rooms.add(doorR);
    roomDoors.push([doorL,doorR,rx]);
  }
  /* seedhiyan */
  var steps=new THREE.Group();steps.visible=false;scene.add(steps);
  var stepMeshes=[];
  for(var si=0;si<4;si++){
    var st=new THREE.Mesh(new THREE.BoxGeometry(2.1,0.55+si*0.12,1.7),mat(0xc9b8a3,0.85));
    st.position.set(-1.2+si*2.15,0.3+si*0.06,-2.6);st.castShadow=true;st.receiveShadow=true;
    steps.add(st);stepMeshes.push(st);
  }
  /* kila diwaar / pahadi / pul */
  var wall=new THREE.Group();wall.visible=false;scene.add(wall);
  var wallMesh=new THREE.Mesh(new THREE.BoxGeometry(2.6,6.4,1.1),mat(0xc97b4a,0.9));
  wallMesh.position.set(5.6,3.2,-6.5);wallMesh.castShadow=true;wall.add(wallMesh);
  for(var bi=0;bi<8;bi++){
    var brick=new THREE.Mesh(new THREE.BoxGeometry(2.64,0.1,1.14),mat(0xa85f33,0.9));
    brick.position.set(5.6,0.7+bi*0.78,-6.5);wall.add(brick);
  }
  var hillCone=new THREE.Mesh(new THREE.ConeGeometry(3.6,5.6,26),mat(0x8a6bb5,0.65));
  hillCone.position.set(5,2.4,-9.5);hillCone.scale.set(0.85,0.85,0.85);
  hillCone.castShadow=true;hillCone.visible=false;scene.add(hillCone);
  var bridge=new THREE.Group();bridge.visible=false;bridge.position.z=-3.5;scene.add(bridge);
  var deck=new THREE.Mesh(new THREE.BoxGeometry(15,0.32,2.2),mat(0xa9743f,0.85));
  deck.position.set(0,1.55,0.4);deck.castShadow=true;bridge.add(deck);
  for(var pi=0;pi<8;pi++){
    var post=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,1.7,10),mat(0x8a5a2b,0.85));
    post.position.set(-6.3+pi*1.8,0.75,0.4);bridge.add(post);
  }
  /* bheed: instanced 100 khiladi — sir + shareer + topi + pair,
     sadak ke dono kinaro ki kataar mein (raaste par kaaleen nahi) */
  var crowdBody=new THREE.InstancedMesh(new THREE.SphereGeometry(0.34,14,12),
    new THREE.MeshStandardMaterial({roughness:0.65}),100);
  var crowdHead=new THREE.InstancedMesh(new THREE.SphereGeometry(0.25,14,12),
    mat(0xffe0bd,0.65),100);
  var crowdCap=new THREE.InstancedMesh(new THREE.SphereGeometry(0.27,14,10),
    new THREE.MeshStandardMaterial({roughness:0.6}),100);
  var crowdLegs=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09,0.11,0.55,8),
    mat(0x33415c,0.7),200);
  crowdBody.castShadow=true;
  var crowdPalette=[0xff5e62,0xffd93d,0x4da3ff,0x6bcb77,0xb388ff,0xff8fab,0xffa94d];
  for(var ki=0;ki<100;ki++){
    crowdBody.setColorAt(ki,new THREE.Color(crowdPalette[ki%7]));
    crowdCap.setColorAt(ki,new THREE.Color(crowdPalette[(ki+3)%7]));
  }
  if(crowdBody.instanceColor)crowdBody.instanceColor.needsUpdate=true;
  if(crowdCap.instanceColor)crowdCap.instanceColor.needsUpdate=true;
  crowdBody.visible=crowdHead.visible=crowdCap.visible=crowdLegs.visible=false;
  scene.add(crowdBody);scene.add(crowdHead);scene.add(crowdCap);scene.add(crowdLegs);
  /* kinare ki kataar: pehle paas wali kataar dono taraf, phir door —
     winner ke 14 bhi paas kinaro par dikhein, beech raasta khaali */
  var crowdSlots=[];
  for(var crow=0;crow<13&&crowdSlots.length<100;crow++)
    [-1,1].forEach(function(cside){
      for(var ccol=0;ccol<4&&crowdSlots.length<100;ccol++)
        crowdSlots.push({x:cside*(3.9+ccol*0.95),z:-3.5-crow*1.75});
    });
  /* baarish */
  var rainGeo=new THREE.BufferGeometry();
  var rainPos=new Float32Array(300*3);
  for(var rni=0;rni<300;rni++){
    rainPos[rni*3]=(Math.random()-0.5)*26;
    rainPos[rni*3+1]=Math.random()*10;
    rainPos[rni*3+2]=-3+Math.random()*6;
  }
  rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
  var rain=new THREE.Points(rainGeo,new THREE.PointsMaterial(
    {color:0x5aa7e8,size:0.14,transparent:true,opacity:0.85}));
  rain.visible=false;scene.add(rain);
  /* hero + saathi */
  var laddu=makeLaddu();scene.add(laddu.group);
  var chunnu=makeChunnu();scene.add(chunnu.group);
  /* sprite pool (choices/landmark/cheezein) */
  var sprites=[];
  for(var spi=0;spi<16;spi++){
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));
    sp.visible=false;scene.add(sp);sprites.push(sp);
  }
  /* door/stone/flag mesh pool */
  var propMeshes=[];
  for(var pmi=0;pmi<6;pmi++){
    /* rang wala card (team jhanda/darwaza/patthar): bina roshni
       ke asal rang, taaki bola gaya rang screen par wahi dikhe */
    var pm=new THREE.Mesh(new THREE.BoxGeometry(1,1,0.4),
      new THREE.MeshBasicMaterial({color:0xffffff}));
    pm.visible=false;pm.castShadow=true;scene.add(pm);propMeshes.push(pm);
  }
  var shield=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.11,12,28,Math.PI),
    new THREE.MeshStandardMaterial({color:0x4db8ff,roughness:0.3,transparent:true,opacity:0.9}));
  shield.visible=false;scene.add(shield);
  var flagPole=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.2,8),mat(0x8a5a2b,0.8));
  var flagCloth=new THREE.Mesh(new THREE.BoxGeometry(1.05,0.62,0.05),mat(0xff3b30,0.6));
  flagPole.visible=flagCloth.visible=false;scene.add(flagPole);scene.add(flagCloth);

  var dummy=new THREE.Object3D();
  var camX=0,lastW=0,lastH=0,alive=true;
  function resize(){
    var r=wrap.getBoundingClientRect();
    var w=Math.max(320,r.width),h=Math.max(320,r.height);
    if(Math.abs(w-lastW)>2||Math.abs(h-lastH)>2){
      lastW=w;lastH=h;
      renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
      renderer.setSize(w,h);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
  }
  function screenToWorld(x,y,z){
    /* camera isi frame mein hila hai; matrixWorld purana (pichhle
       frame ka, pehle frame mein identity) hota hai — update kiye
       bina sprite hotspot se hatkar dikhta hai */
    camera.updateMatrixWorld();
    var v=new THREE.Vector3(x*2-1,-(y*2-1),0.5).unproject(camera);
    var dir=v.sub(camera.position).normalize();
    var dist=((z==null?1.2:z)-camera.position.z)/dir.z;
    return camera.position.clone().add(dir.multiplyScalar(dist));
  }
  function placeSprite(sp,emoji,x,y,size,z){
    sp.material.map=emojiTexture(emoji);
    sp.material.needsUpdate=true;
    var p=screenToWorld(x,y,z);
    sp.position.copy(p);
    var s=size||1.7;sp.scale.set(s,s,1);
    sp.visible=true;
  }
  function placeFlowerSprite(sp,color,x,y,size,z){
    sp.material.map=flowerTexture(color);
    sp.material.needsUpdate=true;
    var p=screenToWorld(x,y,z);
    sp.position.copy(p);
    var s=size||1.9;sp.scale.set(s,s,1);
    sp.visible=true;
  }
  function placeBigSprite(sp,big,emoji,x,y,size,z){
    sp.material.map=bigTexture(big,emoji);
    sp.material.needsUpdate=true;
    var p=screenToWorld(x,y,z);
    sp.position.copy(p);
    var s=size||1.4;sp.scale.set(s,s,1);
    sp.visible=true;
  }
  function render(S,t){
    if(!alive)return;
    resize();
    S=S||{};
    applyEngine(S); /* engine raftaar/aasmaan game ki haalat se */
    var phase=S.phase||'';
    var heroX=(S.heroX!=null?S.heroX:0.34);
    var heroY=(S.heroY!=null?S.heroY:0.72);
    var hx=Math.max(-2.5,Math.min(3.3,(heroX-0.5)*11));
    var hy=Math.max(0,(0.74-heroY))*6.4;
    var walking=!!S.walking;
    var walkPhase=S.walk||0;
    /* camera smooth follow */
    var targetCamX=hx*0.55;
    camX+=(targetCamX-camX)*0.07;
    /* THIRD-PERSON: camera Laddu ke peeche-upar, duniya saamne */
    camera.position.set(camX,4.7,9.2);
    camera.lookAt(camX*1.15,1.7,-14);
    camera.updateMatrixWorld();
    sunLight.position.set(hx+6,11,7);
    sunLight.target.position.set(hx,0,0);
    /* duniya ka rang phase se */
    var inRooms=(phase==='rooms'||phase==='run');
    var inMoat=(phase==='moat');
    var inWater=inMoat||phase==='stones'||phase==='bridge';
    if(engine){
      /* duniya engine ki hai: Three ka ground/path band, rang
         badlav engine ke aasmaan se (applyEngine mein) */
      ground.visible=false;path.visible=false;
    }
    else if(inRooms){scene.background.set(0x4a3566);scene.fog.color.set(0x4a3566);
      ground.material.color.set(0x5d4780);path.visible=false;}
    else if(inMoat){scene.background.set(0x87ceeb);scene.fog.color.set(0xbfe8ff);
      /* kinare ki ret paani ke neeche, rasta gayab — poori khaai */
      ground.material.color.set(0xdcc08a);path.visible=false;}
    else if(S.theme&&S.theme.sky){scene.background.set(S.theme.sky[0]);
      scene.fog.color.set(S.theme.sky[1]);
      ground.material.color.set(S.theme.ground);path.visible=true;}
    else{scene.background.set(0x87ceeb);scene.fog.color.set(0xbfe8ff);
      ground.material.color.set(inWater?0xdcc08a:0x58b84d);
      path.visible=!inWater;}
    water.visible=inWater; if(engine&&engine.setSwim&&!inWater)engine.setSwim(false);
    if(inWater)water.position.set(0,0.02+Math.sin(t*2.2)*0.01,-14); if(engine&&engine.setSwim)engine.setSwim(inMoat);
    ripples.forEach(function(rip,i){
      rip.visible=inMoat;
      if(inMoat){
        var rp=((t*0.55+i*0.5)%1);
        rip.position.x=hx*0.8;rip.position.z=0;
        var rs=0.9+rp*1.7;rip.scale.set(rs,rs,1);
        rip.material.opacity=0.55*(1-rp);
      }
    });
    /* scroll offset: yatra cam + chalte waqt duniya guzre */
    var offset=((S.cam||0)*0.012)+(walking?t*1.6:0)+(kind==='home'?t*2.2:0);
    var showNature=!engine&&!inRooms; /* ped/phool/baadal/pahad engine ke hain */
    sunBall.visible=!engine;
    trees.forEach(function(tr,i){
      tr.visible=showNature&&!inMoat; /* khaai ke paani mein ped nahi */
      var span=78;
      tr.position.z=9-(((i*6.3+offset*2.6)%span)+span)%span;
      tr.position.x=(i%2?1:-1)*(4.6+(i%3)*2.4);
    });
    flowers.forEach(function(fl,i){
      fl.visible=showNature&&!inMoat;
      var span=70;
      fl.position.z=8-(((i*2.1+offset*2.6)%span)+span)%span;
      fl.position.x=(i%2?1:-1)*(2.7+(i%4)*0.9);
      fl.position.y=0.2+Math.sin(t*3+i)*0.04;
    });
    dashes.forEach(function(d,i){
      d.visible=showNature&&!inMoat;
      var span=72;
      d.position.x=0;
      d.position.z=8-(((i*4.2+offset*2.6)%span)+span)%span;
      d.scale.set(0.5,1,3.2);
    });
    hills.forEach(function(h,i){
      h.visible=showNature;
      /* pahadi ka rang theme se mile (samudra=ret, baarish=hara...) */
      h.material.color.set(S.theme&&S.theme.hill?S.theme.hill:
        (i%2?0x7ed491:0x8fd0a8));
      h.position.x=-42+i*16;
      h.position.z=-52-(i%2)*8;
    });
    clouds.forEach(function(cl,i){
      cl.visible=showNature;
      cl.position.x=-30+i*10+Math.sin(t*0.2+i)*1.5;
      cl.position.y=10+(i%3)*2;
      cl.position.z=-48;
    });
    castle.position.set(14.5,0,-64);temple.position.set(-14.5,0,-62);
    castle.visible=(kind==='castle'||kind==='home'||!!S.finale)&&!inRooms;
    temple.visible=(kind==='temple')&&!inRooms; /* moat mein bhi: dusre kinare ka lakshya, side par */
    dada.visible=(kind==='temple'&&(phase==='steps'||phase==='games'));
    if(dada.visible)dada.userData.mouth.scale.y=S.talking?0.5+Math.abs(Math.sin(t*9))*0.9:0.5;
    rooms.visible=inRooms;
    if(inRooms){
      roomDoors.forEach(function(rd,i){
        var open=(i<S.room||phase==='run')?1:(i===S.room?(S.doorOpen||0):0);
        rd[0].position.x=rd[2]-0.74-open*1.25;
        rd[1].position.x=rd[2]+0.74+open*1.25;
      });
    }
    steps.visible=(kind==='temple'&&(phase==='steps'||phase==='games'));
    if(steps.visible)stepMeshes.forEach(function(st,i){
      st.material.color.set(i<=(S.step||0)?0xffd93d:0xc9b8a3);});
    wall.visible=(kind==='castle'&&phase==='wall');
    hillCone.visible=(kind==='castle'&&phase==='hill');
    bridge.visible=(kind==='castle'&&phase==='bridge');
    rain.visible=!!(S.rain>0);
    if(rain.visible){
      var pos=rainGeo.attributes.position;
      for(var i2=0;i2<300;i2++){
        var y=pos.getY(i2)-0.32;
        if(y<0)y=10;
        pos.setY(i2,y);
      }
      pos.needsUpdate=true;
    }
    /* bheed daudti hui; winner par 14 finalist taaliyan bajate
       hue dikhein (2D manch jaisa), ginti pill mein 1 hi rahega */
    var crowdN=(kind==='castle')
      ?(phase==='winner'?14:Math.min(100,S.crowd||0)):0;
    crowdBody.visible=crowdHead.visible=crowdCap.visible=crowdLegs.visible=crowdN>0;
    if(crowdN>0){
      for(var k=0;k<100;k++){
        var slot=crowdSlots[k];
        if(k>=crowdN||!slot){
          dummy.position.set(0,-10,0);dummy.scale.set(0.001,0.001,0.001);
          dummy.rotation.set(0,0,0);dummy.updateMatrix();
          crowdBody.setMatrixAt(k,dummy.matrix);
          crowdHead.setMatrixAt(k,dummy.matrix);
          crowdCap.setMatrixAt(k,dummy.matrix);
          crowdLegs.setMatrixAt(k*2,dummy.matrix);
          crowdLegs.setMatrixAt(k*2+1,dummy.matrix);
          continue;
        }
        var bob=Math.abs(Math.sin(t*8+k*0.8))*0.14;
        var sway=Math.sin(t*7+k)*0.05;
        /* shareer */
        dummy.position.set(slot.x+sway,0.68+bob,slot.z);
        dummy.scale.set(0.95,1.3,0.9);dummy.rotation.set(0,0,0);dummy.updateMatrix();
        crowdBody.setMatrixAt(k,dummy.matrix);
        /* sir */
        dummy.position.y=1.38+bob;dummy.scale.set(1,1,1);dummy.updateMatrix();
        crowdHead.setMatrixAt(k,dummy.matrix);
        /* topi */
        dummy.position.y=1.56+bob;dummy.scale.set(1.05,0.45,1.05);dummy.updateMatrix();
        crowdCap.setMatrixAt(k,dummy.matrix);
        /* pair daudte hue baari-baari */
        for(var leg=0;leg<2;leg++){
          dummy.position.set(slot.x+sway+(leg?0.15:-0.15),0.28+bob*0.5,slot.z);
          dummy.scale.set(1,1,1);
          dummy.rotation.set(Math.sin(t*8+k*0.8)*(leg?0.7:-0.7),0,0);
          dummy.updateMatrix();
          crowdLegs.setMatrixAt(k*2+leg,dummy.matrix);
        }
      }
      crowdBody.instanceMatrix.needsUpdate=true;
      crowdHead.instanceMatrix.needsUpdate=true;
      crowdCap.instanceMatrix.needsUpdate=true;
      crowdLegs.instanceMatrix.needsUpdate=true;
    }
    /* hero animation — naach ki ek hi pehchan: action, dance flag
       ya module, teeno se. Pehle THREE character sirf action dekhta
       tha, isliye naach mein khada rehta tha. */
    var dancing=S.action==='dance'||S.dance||S.moduleKind==='naach';
    var bob=dancing?Math.abs(Math.sin(t*9))*0.22
      :walking?Math.abs(Math.sin(walkPhase))*0.14:Math.sin(t*2)*0.03;
    /* moat mein shareer paani ke andar: kamar tak dooba, sir aur
       kandhe upar, lehar par upar-neeche (pehle shareer paani ke
       upar khada lagta tha) */
    var swimDip=inMoat?(-1.02+Math.sin(t*3.2)*0.07):0;
    laddu.group.visible=!engine; /* hero engine ka character hai */
    laddu.group.position.set(hx*0.8,hy+bob+swimDip,0);
    var targetRot=(S.point||S.talking||S.finale)?0:Math.PI;
    if(laddu.group.userData.rot==null)laddu.group.userData.rot=Math.PI;
    var rd=targetRot-laddu.group.userData.rot;
    laddu.group.userData.rot+=rd*0.09;
    laddu.group.rotation.y=laddu.group.userData.rot;
    laddu.group.rotation.z=(S.tilt||0)+(dancing?Math.sin(t*9)*0.22:0);
    laddu.group.rotation.x=(phase==='moat'||S.action==='swim')?-0.55:0;
    if(dancing)laddu.group.position.y+=Math.abs(Math.sin(t*9))*0.35;
    if(S.action==='climb')laddu.group.position.y+=Math.abs(Math.sin(t*7))*0.18;
    if(S.action==='swim')laddu.group.position.y+=Math.sin(t*7)*0.12;
    laddu.group.scale.set(1,S.duck?0.78:1,1);
    var swing=walking?Math.sin(walkPhase)*0.85:Math.sin(t*2)*0.07;
    if(S.armUp||S.finale||S.carrying){
      laddu.armL.rotation.x=Math.PI*0.92;laddu.armR.rotation.x=Math.PI*0.92;
      laddu.armL.rotation.z=0.5;laddu.armR.rotation.z=-0.5;
    }else if(dancing){ /* naach point se upar: S.point hamesha on rehta hai */
      laddu.armL.rotation.x=Math.PI+Math.sin(t*9)*0.7;
      laddu.armR.rotation.x=Math.PI-Math.sin(t*9)*0.7;
      laddu.armL.rotation.z=0.6;laddu.armR.rotation.z=-0.6;
    }else if(S.point){
      laddu.armR.rotation.x=-1.35;laddu.armR.rotation.z=-0.25;
      laddu.armL.rotation.x=swing*0.5;laddu.armL.rotation.z=0.22;
    }else if(S.action==='climb'){
      laddu.armL.rotation.x=Math.PI+Math.sin(t*7)*0.8;
      laddu.armR.rotation.x=Math.PI-Math.sin(t*7)*0.8;
    }else if(phase==='moat'||S.action==='swim'){
      laddu.armL.rotation.x=Math.sin(t*7)*1.5;
      laddu.armR.rotation.x=-Math.sin(t*7)*1.5;
      laddu.armL.rotation.z=0.7;laddu.armR.rotation.z=-0.7;
    }else if(phase==='wall'&&(S.climbP>0&&S.climbP<1)){
      laddu.armL.rotation.x=Math.PI+Math.sin(walkPhase)*0.6;
      laddu.armR.rotation.x=Math.PI-Math.sin(walkPhase)*0.6;
    }else{
      laddu.armL.rotation.x=swing;laddu.armR.rotation.x=-swing;
      laddu.armL.rotation.z=0.22;laddu.armR.rotation.z=-0.22;
    }
    laddu.legL.rotation.x=(walking||S.action==='run')?-swing:((phase==='moat'||S.action==='swim')?Math.sin(t*7)*0.7:(dancing?Math.sin(t*9)*0.6:(S.action==='climb'?Math.sin(t*7)*0.7:0)));
    laddu.legR.rotation.x=(walking||S.action==='run')?swing:((phase==='moat'||S.action==='swim')?-Math.sin(t*7)*0.7:(dancing?-Math.sin(t*9)*0.6:(S.action==='climb'?-Math.sin(t*7)*0.7:0)));
    laddu.head.rotation.y=S.point?0.38:Math.sin(t*0.9)*0.1;
    laddu.mouth.scale.y=S.talking?0.55+Math.abs(Math.sin(t*11))*1.15:0.55;
    /* saathi */
    var showChunnu=!engine&&(kind==='yatra'||kind==='home'); /* character engine ka hai */
    chunnu.group.visible=showChunnu;
    if(showChunnu){
      chunnu.group.position.set(hx*0.8-1.7,hy+Math.abs(Math.sin(walkPhase*1.35))*0.12,-0.6);chunnu.group.rotation.y=(S.point||S.talking)?0:Math.PI;
      chunnu.armR.rotation.x=S.point?-1.4:Math.sin(t*3)*0.25;
      chunnu.head.rotation.y=S.point?0.4:0;
    }
    /* sprites + props */
    var si=0,pmi2=0;
    sprites.forEach(function(sp){sp.visible=false;});
    propMeshes.forEach(function(pm){pm.visible=false;});
    function sprite(emoji,x,y,size,z){
      if(si>=sprites.length||!emoji)return;
      placeSprite(sprites[si++],emoji,x,y,size,z);
    }
    function bigSprite(ch,x,y,size,z){
      if(si>=sprites.length)return;
      placeBigSprite(sprites[si++],ch.big,ch.emoji,x,y,size,z);
    }
    /* choice screen ke andar rakho — visual aur hotspot ek hi jagah
       (ch.x/ch.y hi clamp hote hain, isliye tap wahi lagega jahan
       cheez dikhti hai; portrait mein sprite chauda padta hai) */
    function clampChoice(ch){
      var w,h;
      if(ch.door){w=1.35;h=2.5;}
      else if(ch.flag){w=1.2;h=1.85;}
      else if(ch.stone){w=1.7;h=0.7;}
      else if(ch.big){w=h=1.4;}
      else if(ch.kind==='flower'){w=h=1.6;}
      else{w=h=(ch.size||0.17)*5.4;}
      var visH=2*7.9*Math.tan(camera.fov*Math.PI/360);
      var visW=visH*(camera.aspect||1.6);
      var mx=Math.min(0.22,(w/2)/visW), my=Math.min(0.22,(h/2)/visH);
      ch.x=Math.max(mx,Math.min(1-mx,ch.x));
      ch.y=Math.max(my,Math.min(1-my,ch.y));
    }
    function choiceVisual(ch){
      clampChoice(ch);
      var bounce=Math.sin(t*3+ch.x*9)*0.012;
      if(ch.door||ch.flag){
        if(pmi2<propMeshes.length){
          var pm=propMeshes[pmi2++];
          var p=screenToWorld(ch.x,ch.y,0.6);
          pm.position.copy(p);
          pm.scale.set(ch.door?1.35:1.2,ch.door?2.5:1.85,1);
          pm.material.color.set(ch.door||ch.flag);
          pm.visible=true;
        }
        if(ch.big)bigSprite(ch,ch.x,ch.y+bounce,1.1,1.3);
        else sprite(ch.emoji||'⭐',ch.x,ch.y+bounce,0.95,1.3);
      }else if(ch.stone){
        if(pmi2<propMeshes.length){
          var sm=propMeshes[pmi2++];
          var p2=screenToWorld(ch.x,ch.y,0.8);
          sm.position.copy(p2);sm.scale.set(1.7,0.5,1.1);
          sm.material.color.set(ch.right?0xffd93d:0x9a938c);
          sm.visible=true;
        }
        if(ch.big)bigSprite(ch,ch.x,ch.y-0.07,1,1.4);
        else if(ch.right)sprite('✨',ch.x,ch.y-0.07,0.9,1.4);
      }else if(ch.big){
        /* akshar/ank bada dikhe; size 2D overlay gole ke barabar
           rakha hai taaki all-world mein dohra na lage */
        var bs=ch.size?(ch.size*5.4)
          :Math.max(0.85,Math.min(1.55,1.5*(camera.aspect||1.6)));
        bigSprite(ch,ch.x,ch.y+bounce,bs,1.3);
      }else if(ch.kind==='flower'){
        if(si<sprites.length)
          placeFlowerSprite(sprites[si++],ch.color,ch.x,ch.y+bounce,1.6,1.3);
      }else{
        sprite(ch.emoji,ch.x,ch.y+bounce,(ch.size||0.17)*5.4,1.3);
      }
    }
    var choices=S.sceneChoices||S.choices||null;
    if(choices)choices.forEach(choiceVisual);
    /* module pehchan props: vlog=camera, naach=disco, sangeet=baje,
       kavita=kitaab, paheli=sawaal — sab kinare par, beech khula */
    var MODULE_PROPS={
      vlog:[['🎥',0.86,0.42,2.1],['🎬',0.14,0.34,1.6],['🔴',0.86,0.25,0.8]],
      naach:[['🪩',0.14,0.22,1.5],['💃',0.14,0.44,1.8],['🎵',0.86,0.34,1.5],['⭐',0.86,0.52,1.1]],
      sangeet:[['🥁',0.14,0.5,1.8],['🎹',0.86,0.44,1.8],['🎸',0.14,0.3,1.5],['🎵',0.86,0.25,1.2]],
      kavita:[['📜',0.14,0.4,1.8],['📖',0.86,0.52,1.6],['🌸',0.86,0.33,1.2]],
      paheli:[['🤔',0.14,0.36,1.7],['❓',0.86,0.38,1.6],['🧩',0.86,0.56,1.3]],
      kahani:[['📖',0.14,0.4,1.8],['🌙',0.86,0.28,1.3],['🏰',0.86,0.52,1.6]],
      jaanwar:[['🌳',0.13,0.42,1.9],['🦋',0.87,0.32,1.2]],
      rang:[['🌈',0.86,0.3,1.7],['🎨',0.14,0.44,1.5]],
      /* ginti mein seb prop NAHI: tray ke bahar ek aur seb dikha
         to 6 ki jagah 7 gin liye jaate the. Sirf ank wala prop. */
      ginti:[['🔢',0.86,0.36,1.5],['🧺',0.14,0.44,1.4]],
      abc:[['🔤',0.14,0.38,1.6],['🍎',0.86,0.44,1.4]],
      varnmala:[['✍️',0.14,0.38,1.5],['🪔',0.86,0.44,1.4]],
      sanskar:[['🙏',0.14,0.42,1.6],['💛',0.86,0.36,1.3]],
      rahasya:[['🔍',0.14,0.4,1.6],['🗝️',0.86,0.42,1.5]],
      chhupa:[['🌿',0.13,0.44,1.8],['👀',0.87,0.34,1.3]],
      parivaar:[['🏡',0.14,0.42,1.7],['💛',0.86,0.36,1.3]],
      kamra:[['🛏️',0.14,0.46,1.6],['🪟',0.86,0.36,1.5]],
      chitra:[['🎨',0.14,0.42,1.7],['🖼️',0.86,0.4,1.6]],
      aadat:[['🪥',0.14,0.44,1.4],['🧼',0.86,0.4,1.4]],
      yaad:[['🧠',0.14,0.38,1.5],['⭐',0.86,0.4,1.3]],
      sunoBolo:[['👂',0.14,0.4,1.5],['🎤',0.86,0.42,1.5]],
      /* prank mein bhootu/ped prop NAHI: peeche bada bhootu-ped
         dikha to bachha wahi jawab samajhta tha, jabki sahi
         jagah card par jhaankta bhootu hai. Prop jawab wali
         cheez se alag rakho. */
      prank:[['🔦',0.14,0.4,1.4],['😜',0.86,0.36,1.4]]
    };
    var modProps=MODULE_PROPS[S.moduleKind||kind];
    if(modProps)modProps.forEach(function(mp){sprite(mp[0],mp[1],mp[2],mp[3],0.4);});
    if(kind==='yatra'){
      if(S.stop>=0&&S.stop<3&&S.theme)
        sprite(S.theme.stops[S.stop][0],S.landX!=null?S.landX:0.8,0.58,2.1,-1);
      if(S.finale)sprite('🏠',0.82,0.58,2.3,-1);
      if(S.fly)sprite(S.fly.e,S.fly.x,S.fly.y,1.35,1.6);
    }
    if(kind==='temple'){
      if(phase==='moat'&&S.team){
        var rivals=['🦁','🐠','🦋','🐢','🦉','🦩'];
        rivals.forEach(function(e,i){
          if(S.team[1]===e)return;
          /* portrait mein sprite chauda hai — kinare se andar clamp */
          var rx=Math.max(0.17,Math.min(0.83,
            0.16+(S.swimP||0)*0.28+(i%2)*0.09));
          var ry=Math.max(0.2,Math.min(0.8,0.56+((i*37)%3)*0.11));
          sprite(e,rx,ry,1.3,0.8);
          sprite('💦',rx,Math.min(0.86,ry+0.09),0.85,0.85);
        });
        /* hero ke aas-paas chheente — tairna paani mein dikhe */
        sprite('💦',Math.max(0.1,Math.min(0.9,heroX-0.1)),
          Math.min(0.88,heroY+0.1),1.05,1.7);
        sprite('💦',Math.max(0.1,Math.min(0.9,heroX+0.1)),
          Math.min(0.88,heroY+0.1),1.05,1.7);
      }
      if(inRooms){
        sprite(S.chestOpen>0.5?'🎁':'🧰',0.865,0.72,1.25,1);
        if(S.chestOpen>0&&!S.carrying&&S.treasureEmoji)sprite(S.treasureEmoji,0.865,0.6,1.4,1.2);
        if(!S.guardGone&&S.guardX<1.15)sprite('💂',S.guardX,0.62,1.9,1.1);
        [0.2,0.52,0.84].forEach(function(x,i){sprite(['🍃','🦁','⭐'][i],x,0.24,1.25,0.4);});
      }
      /* saathi/tamga/khazana sprite bhi kinare se andar rahein */
      var heroSprX=Math.max(0.12,Math.min(0.88,heroX));
      if(S.team&&phase!=='team')sprite(S.team[1],
        Math.max(0.11,Math.min(0.89,heroX-0.055)),
        /* swim mein saathi bhi paani ki satah par, sir ke upar nahi */
        Math.max(0.1,Math.min(0.9,heroY+(inMoat?0.04:-0.13))),0.95,1.8);
      if(S.pendant)sprite('🏅',heroSprX,heroY+0.03,0.9,1.9);
      if(S.carrying&&S.treasureEmoji)sprite(S.treasureEmoji,heroSprX,heroY-0.2,1.25,1.9);
    }
    if(kind==='castle'){
      if(phase==='wall')sprite('🚩',0.66,0.16,1.05,0.8);
      if(phase==='doors')sprite('🌀',0.7,0.24,1.3,0.6);
      if(S.ball)sprite(phase==='cart'?'🎾':'⚽',S.ball.x,S.ball.y,1.25,1.5);
      if(phase==='cart'){
        sprite('🛒',S.cartX,0.72,1.6,1.15);
        sprite('🎯',S.cartX+0.055,0.6,0.95,1.7);
        sprite('💂',0.82,0.6,1.7,0.9);
      }
      if(S.splashAt)sprite('💦',S.splashAt.x,S.splashAt.y,1.7,1.6);
      if(S.replay>0){sprite('⏪',0.46,0.16,1.25,1.8);sprite('😆',0.56,0.16,1.1,1.8);}
    }
    shield.visible=!!(S.shield>0);
    if(shield.visible){
      var sp2=screenToWorld(S.cartX||0.2,0.6,1.6);
      shield.position.copy(sp2);shield.rotation.z=-Math.PI/2;
    }
    flagPole.visible=flagCloth.visible=!!(S.flag>0);
    if(S.flag>0){
      flagPole.position.set(7.8,3.4+S.flag*0.7,-15);
      flagPole.scale.y=S.flag;
      flagCloth.position.set(8.35,4.1+S.flag*0.7,-15);
      flagCloth.scale.x=S.flag;
    }
    renderer.render(scene,camera);
  }
  hasThree=true;
  return engineApi({
    render:render,
    destroy:function(){
      alive=false;
      if(engine)engine.destroy();
      try{renderer.dispose();}catch(e){}
      try{renderer.forceContextLoss();}catch(e){}
      if(renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  });
}
window.Scene3D={create:create};
})();
