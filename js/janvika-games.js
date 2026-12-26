/* =========================================================
   v32 — Janvika ke 3 BADE game (games.docx ke hisaab se)
   Protagonist teeno mein hamesha Janvika. Saathi: Mithu tota,
   Naksha (jeevit naksha), Pithu (basta), sharaarti Chhupa Chor.
   1) Janvika Explorer  : sikhao -> dohrao -> poochho, Naksha,
      Pithu se vastu, Chhupa Chor roko, We Did It, pasandeeda hissa.
   2) Janvika Castle Challenge: SIRF obstacle, endless, sawal
      NAHI, commentator, 3 dil, stage/score/timer, har 10 stage
      par boss Count (3 hit). Jeet screen nahi — game over hi ant.
   3) Janvika Hidden Temple: team rounds — moat, Steps of
      Knowledge, Temple Games, Temple Run (3 minute timer,
      guard, artifact).
   Web par jitna sambhav hai utna hi: live 3D duniya (engine),
   awaaz + chhoona. Koi studio-film / bade-engine ka daava nahi.
   ========================================================= */
(function () {
'use strict';
if (!window.App || !window.SceneGames) return;
var makeScene = SceneGames._test.makeScene;

function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function rnd(a){return a[(Math.random()*a.length)|0];}
function pick(a,n){return shuffle(a).slice(0,n);}
function micOn(){return !!(window.VoiceWorld&&VoiceWorld.isListening&&VoiceWorld.isListening());}
function sayOrTouch(word){return micOn()?('बोलो — '+word+'! या छुओ!'):('छुओ — '+word+'!');}

function pill(c,text,x,y,u,fill,ink,maxW){
  if(!text)return;text=String(text);
  var limit=maxW||u*0.62,fs=Math.max(12,Math.round(u*0.046));
  c.font='800 '+fs+'px "Baloo 2","Noto Sans Devanagari",sans-serif';
  while(c.measureText(text).width+26>limit&&fs>11){fs--;c.font='800 '+fs+'px "Baloo 2","Noto Sans Devanagari",sans-serif';}
  var w=Math.min(c.measureText(text).width+26,limit),h=fs*1.65;
  var cw=c.canvas.clientWidth||c.canvas.width;x=Math.max(w/2+4,Math.min(cw-w/2-4,x));
  c.fillStyle=fill||'rgba(255,255,255,.97)';
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();
  c.strokeStyle='#d97a16';c.lineWidth=2.5;c.stroke();
  c.fillStyle=ink||'#5b3200';c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,x,y+1,w-14);
}
function emo(c,e,x,y,size){
  c.font=size+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(e,x,y);
}
/* 2D fallback Janvika: gulabi shirt, narangi shorts, bob baal,
   Pithu basta peeche — 3D engine na chale tab bhi wahi Janvika */
function drawJanvika2D(c,x,y,s,t,walking,talking){
  var bob=walking?Math.abs(Math.sin(t*9))*s*0.05:Math.sin(t*2)*s*0.015;
  var yy=y-bob,sw=walking?Math.sin(t*9)*s*0.2:0;
  c.save();c.translate(x,yy);
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,s*0.78,s*0.42,s*0.1,0,0,7);c.fill();
  c.fillStyle='#7d3ff2';c.beginPath();c.roundRect(-s*0.52,-s*0.28,s*0.34,s*0.62,s*0.14);c.fill(); /* Pithu */
  c.strokeStyle='#f2b183';c.lineWidth=s*0.15;c.lineCap='round';
  c.beginPath();c.moveTo(-s*0.16,s*0.34);c.lineTo(-s*0.16+sw,s*0.72);c.stroke();
  c.beginPath();c.moveTo(s*0.16,s*0.34);c.lineTo(s*0.16-sw,s*0.72);c.stroke();
  c.fillStyle='#fff';
  c.beginPath();c.ellipse(-s*0.16+sw,s*0.74,s*0.15,s*0.08,0,0,7);c.fill();
  c.beginPath();c.ellipse(s*0.16-sw,s*0.74,s*0.15,s*0.08,0,0,7);c.fill();
  c.fillStyle='#ff8c1a';c.beginPath();c.roundRect(-s*0.3,s*0.12,s*0.6,s*0.3,s*0.1);c.fill(); /* shorts */
  c.fillStyle='#ff5e9c';c.beginPath();c.roundRect(-s*0.36,-s*0.42,s*0.72,s*0.6,s*0.2);c.fill(); /* shirt */
  c.strokeStyle='#f2b183';c.lineWidth=s*0.14;
  c.beginPath();c.moveTo(-s*0.34,-s*0.3);c.lineTo(-s*0.56+sw*0.6,s*0.12);c.stroke();
  c.beginPath();c.moveTo(s*0.34,-s*0.3);c.lineTo(s*0.56-sw*0.6,s*0.12);c.stroke();
  c.fillStyle='#ffd9b0';c.beginPath();c.arc(0,-s*0.72,s*0.4,0,7);c.fill(); /* chehra */
  c.fillStyle='#4a2a14'; /* bob baal */
  c.beginPath();c.arc(0,-s*0.8,s*0.44,Math.PI*0.95,Math.PI*2.05);c.fill();
  c.beginPath();c.roundRect(-s*0.46,-s*0.92,s*0.18,s*0.62,s*0.09);c.fill();
  c.beginPath();c.roundRect(s*0.28,-s*0.92,s*0.18,s*0.62,s*0.09);c.fill();
  c.fillStyle='#fff';
  c.beginPath();c.arc(-s*0.15,-s*0.72,s*0.11,0,7);c.fill();
  c.beginPath();c.arc(s*0.15,-s*0.72,s*0.11,0,7);c.fill();
  c.fillStyle='#26221f';
  c.beginPath();c.arc(-s*0.15,-s*0.71,s*0.055,0,7);c.fill();
  c.beginPath();c.arc(s*0.15,-s*0.71,s*0.055,0,7);c.fill();
  c.fillStyle='rgba(255,120,140,.6)';
  c.beginPath();c.arc(-s*0.28,-s*0.55,s*0.08,0,7);c.fill();
  c.beginPath();c.arc(s*0.28,-s*0.55,s*0.08,0,7);c.fill();
  if(talking){c.fillStyle='#8a3b12';c.beginPath();
    c.ellipse(0,-s*0.52,s*0.09,s*0.05+Math.abs(Math.sin(t*11))*s*0.05,0,0,7);c.fill();}
  else{c.strokeStyle='#8a3b12';c.lineWidth=s*0.04;
    c.beginPath();c.arc(0,-s*0.58,s*0.14,0.3,Math.PI-0.3);c.stroke();}
  c.restore();
}

/* ---------- shared scene + HUD ---------- */
function makeGame(stage,kind,S,overlay){
  var G=makeScene(stage,kind);
  G.debugState=S;
  G.draw=function(c,W,H,t){
    var u=Math.min(W,H);
    S.talking=G.talking;
    if(S.walking)S.walk=(S.walk||0)+0.16;
    if(G.three){G.three.render(S,t);}
    else{
      var g=c.createLinearGradient(0,0,0,H);
      g.addColorStop(0,S.skyTop||'#7ecbff');g.addColorStop(1,S.skyBot||'#e6f7ff');
      c.fillStyle=g;c.fillRect(0,0,W,H);
      emo(c,'☀️',W*0.88,H*0.16,u*0.11);
      c.fillStyle=S.groundCol||'#58b84d';c.fillRect(0,H*0.82,W,H*0.18);
      c.fillStyle='#e8c98a';c.beginPath();
      c.moveTo(W*0.34,H);c.lineTo(W*0.46,H*0.82);c.lineTo(W*0.58,H*0.82);c.lineTo(W*0.72,H);c.closePath();c.fill();
      if(S.choices)S.choices.forEach(function(ch){
        if(ch.emoji)emo(c,ch.emoji,ch.x*W,ch.y*H,u*0.16);});
      if(S.sceneChoices)S.sceneChoices.forEach(function(ch){
        if(ch.emoji)emo(c,ch.emoji,ch.x*W,ch.y*H,u*0.16);});
      drawJanvika2D(c,(S.heroX!=null?S.heroX:0.5)*W,(S.heroY!=null?S.heroY:0.72)*H,
        u*0.3,t,S.walking,G.talking);
    }
    if(overlay)overlay(c,W,H,t,u);
  };
  return G;
}
function celebrate(G,x,y){
  if(window.SFX)SFX.jingle();
  if(window.FX&&FX.rain)FX.rain();
  if(G.burst)G.burst(x||0.5,y||0.4,['⭐','🎉','✨','🎈'],20);
}
function dance(G){
  G.actionAnim='dance';G.actionUntil=performance.now()+2600;
  if(G.debugState)G.debugState.dance=true;
  setTimeout(function(){if(G.debugState)G.debugState.dance=false;},2600);
}
/* timed action: samay ke andar N baar chhuo/bolo/daudkar darwaza.
   Samay khatam = false (castle mein dil kam, explorer mein wahi
   checkpoint dobara). Teach-lock NAHI — castle mein sawal nahi. */
function timedAction(G,hot,keys,times,timeoutMs,onEach){
  return new Promise(function(resolve){
    if(!G.alive)return resolve(false);
    var done=0,finished=false;
    hot.right=true;hot.keys=keys;
    hot.x=Math.max(0.12,Math.min(0.88,hot.x));hot.y=Math.max(0.2,Math.min(0.85,hot.y));
    function finish(ok){
      if(finished)return;finished=true;
      clearTimeout(timer);G.clearGates();G.waiting=null;G.hotspots=[];G.tapProgress=null;
      resolve(ok);
    }
    var timer=setTimeout(function(){finish(false);},timeoutMs);
    G.hotspots=[hot];
    G.tapProgress={done:0,times:times,label:hot.label};
    G.showPrompt('👆 '+hot.emoji+' '+hot.label+' — '+
      (micOn()?'बोलो या छुओ!':'छुओ!')+(times>1?' ('+times+' बार)':''));
    G.spawnGates([hot],function(ch){if(G.waiting)G.waiting.choose(ch,null,'run');});
    G.waiting={choices:[hot],anyTap:true,hint:false,choose:function(c,said,mode){
      if(finished)return;
      if(!c)return; /* suna par ye shabd nahi — intezaar jaari */
      G.lastInputMode=mode||(said?'voice':'tap');
      done++;G.tapProgress={done:done,times:times,label:hot.label};
      G.actionAnim=/तैर/.test(hot.label)?'swim':/चढ़/.test(hot.label)?'climb'
        :/कूद|नाच/.test(hot.label)?'dance':/दौड़/.test(hot.label)?'run':'tap';
      G.actionUntil=performance.now()+1200;
      if(window.SFX)SFX.pop();
      if(G.burst)G.burst(hot.x,hot.y,['⭐','✨'],8);
      if(onEach)onEach(done);
      if(done>=times)finish(true);
      else G.spawnGates([hot],function(ch){if(G.waiting)G.waiting.choose(ch,null,'run');});
    }};
  });
}
/* bina teach-lock ke chunav (castle darwaza/gend, team, ant) */
function chooseAction(G,choices,timeoutMs){
  return new Promise(function(resolve){
    if(!G.alive)return resolve(null);
    var finished=false;
    choices.forEach(function(ch){
      ch.x=Math.max(0.12,Math.min(0.88,ch.x));ch.y=Math.max(0.2,Math.min(0.85,ch.y));});
    function finish(c){
      if(finished)return;finished=true;
      if(timer)clearTimeout(timer);
      G.clearGates();G.waiting=null;G.hotspots=[];resolve(c);
    }
    var timer=timeoutMs?setTimeout(function(){finish(null);},timeoutMs):null;
    G.hotspots=choices;
    G.spawnGates(choices,function(ch){if(G.waiting)G.waiting.choose(ch,null,'run');});
    G.waiting={choices:choices,hint:false,choose:function(c,said,mode){
      if(!c)return;
      G.lastInputMode=mode||(said?'voice':'tap');
      finish(c);
    }};
  });
}
function finishChoice(G,againName,text,starsId){
  if(G.clearGates)G.clearGates();G.waiting=null;G.hotspots=[];G.finishChoices=null;
  if(G.debugState){G.debugState.sceneChoices=null;G.debugState.choices=null;}
  if(window.LadduTeach&&LadduTeach.badgeOff)LadduTeach.badgeOff();
  return G.say(text).then(function(){
    if(starsId&&window.State)State.recordStars(starsId,3);
    var again={id:'again',label:'फिर खेलो',emoji:'🔁',keys:['फिर','नया','again'],x:0.24,y:0.78,r:0.12,right:true};
    var home={id:'home',label:'घर',emoji:'🏡',keys:['घर','ghar','home'],x:0.76,y:0.78,r:0.12,right:true};
    G.finishChoices=[again,home];
    G.showPrompt('👆 🔁 फिर खेलो या 🏡 घर — '+(micOn()?'बोलो या छुओ!':'छुओ!'));
    return chooseAction(G,[again,home],0);
  }).then(function(c){
    G.finishChoices=null;G.destroy();
    App.nav(c&&c.id==='home'?'home':againName);
  });
}
function timerBar(c,W,H,frac,label,u){
  frac=Math.max(0,Math.min(1,frac));
  c.fillStyle='rgba(255,255,255,.45)';
  c.beginPath();c.roundRect(W*0.22,H*0.13,W*0.56,16,8);c.fill();
  c.fillStyle=frac<0.25?'#ff3b30':'#ffd93d';
  if(frac>0){c.beginPath();c.roundRect(W*0.22,H*0.13,W*0.56*frac,16,8);c.fill();}
  pill(c,label,W*0.5,H*0.13+34,u,'rgba(255,255,255,.95)','#5b3200',u*0.7);
}

/* =========================================================
   GAME 1 — Janvika Explorer
   ========================================================= */
var EXPLORER_THEMES=[
 {title:'जंगल की सैर',stops:[['🌉','लकड़ी का पुल'],['🌸','फूलों का बगीचा'],['🏕️','जंगल का घर']],
  sky:['#7ecbff','#dff6ff'],hill:'#7ed491',ground:'#4caf50'},
 {title:'समुद्र किनारे',stops:[['🌉','पत्थर का पुल'],['🐚','सीपी किनारा'],['🏝️','ख़ज़ाना द्वीप']],
  sky:['#6fd3ff','#e0fbff'],hill:'#ffe3a3',ground:'#f7d774'},
 {title:'पहाड़ की चोटी',stops:[['🌉','रस्सी का पुल'],['🌈','इंद्रधनुष मोड़'],['⛰️','पहाड़ की चोटी']],
  sky:['#8ecbff','#e8f4ff'],hill:'#8fd0a8',ground:'#5cb87a'}
];
var EXPLORER_TOOLS=[
 {need:'अँधेरा हो गया है',right:['🔦','टॉर्च',['टॉर्च','torch']],
  wrong:[['🍪','बिस्कुट',['बिस्कुट']],['🌸','फूल',['फूल']],['🧦','मोज़े',['मोज़े']]],
  why:'टॉर्च अँधेरे में रोशनी करती है'},
 {need:'बारिश आ रही है',right:['☂️','छाता',['छाता','chhata']],
  wrong:[['🧣','मफ़लर',['मफ़लर']],['🍎','सेब',['सेब']],['🎈','गुब्बारा',['गुब्बारा']]],
  why:'छाता बारिश से बचाता है'},
 {need:'नदी पार करनी है',right:['⛵','नाव',['नाव','naav']],
  wrong:[['🚲','साइकिल',['साइकिल']],['🎩','टोपी',['टोपी']],['🍎','सेब',['सेब']]],
  why:'नाव पानी पर तैरती है'}
];
var EXPLORER_COLORS=[['गुलाबी','#ff6482','pink'],['पीला','#ffd60a','yellow'],
 ['नीला','#0a84ff','blue'],['लाल','#ff3b30','red'],['हरा','#30d158','green']];

function gameExplorer(stage){
  var theme=rnd(EXPLORER_THEMES),tool=rnd(EXPLORER_TOOLS),color=rnd(EXPLORER_COLORS);
  var S={cam:0,heroX:0.42,heroY:0.72,walk:0,walking:false,stop:-1,mapOpen:0,bagOpen:0,
    items:[],sceneChoices:null,point:true,finale:false,chor:0,planks:0,hearts:3,
    theme:theme,landX:1.25,mission:'🗝️ सुनहरी चाबी'};
  var G=makeGame(stage,'yatra',S,function(c,W,H,t,u){
    /* Mithu tota hamesha Janvika ke saath */
    emo(c,'🦜',W*0.13,H*0.5+Math.sin(t*3.2)*u*0.02,u*0.15);
    pill(c,'मिट्ठू',W*0.13,H*0.5+u*0.13,u,'#e8ffe8','#1d6b1d',u*0.3);
    /* Pithu basta */
    emo(c,'🎒',W*0.065,H*0.66,u*0.12);
    pill(c,'पीठू',W*0.065,H*0.66+u*0.1,u,'#f3e8ff','#5b21b6',u*0.3);
    S.items.forEach(function(it,i){emo(c,it,W*(0.13+i*0.05),H*0.78,u*0.06);});
    if(window.LadduTeach)LadduTeach.setHearts(S.hearts); pill(c,'🗺️ Janvika Explorer  •  '+S.mission,W*0.5,H*0.235,u,'rgba(255,255,255,.95)','#5b3200',u*0.85);
    if(S.mapOpen>0){
      var mw=Math.min(W*0.7,580)*S.mapOpen,mh=H*0.34*S.mapOpen,mx=W/2-mw/2,my=H*0.17;
      c.fillStyle='#fff3d6';c.strokeStyle='#c98a3d';c.lineWidth=6;
      c.beginPath();c.roundRect(mx,my,mw,mh,26);c.fill();c.stroke();
      if(S.mapOpen>0.7){
        c.strokeStyle='#c98a3d';c.setLineDash([10,10]);c.lineWidth=5;
        c.beginPath();c.moveTo(mx+mw*0.16,my+mh*0.64);
        c.quadraticCurveTo(mx+mw*0.5,my+mh*0.18,mx+mw*0.84,my+mh*0.56);c.stroke();c.setLineDash([]);
        theme.stops.forEach(function(st,i){
          var px=mx+mw*(0.16+i*0.34),py=my+mh*(i===1?0.36:0.62);
          if(i<=S.stop){c.fillStyle='rgba(255,217,61,.9)';c.beginPath();c.arc(px,py,u*0.09,0,7);c.fill();}
          emo(c,st[0],px,py,u*0.15);
          pill(c,st[1],px,py+u*0.13,u,'#fff8e6','#5b3200',u*0.42);
          if(i===S.stop){c.strokeStyle='#ff3b30';c.lineWidth=5;
            c.beginPath();c.arc(px,py,u*0.11,0,7);c.stroke();emo(c,'📍',px,py-u*0.17,u*0.1);}
        });
        pill(c,'🗺️ नक्शा',mx+mw*0.5,my+mh*0.14,u,'#fff3d6','#5b3200',u*0.4);
      }
    }
    if(S.planks>0){
      for(var i=0;i<S.planks;i++){
        c.fillStyle='#a9743f';c.strokeStyle='#7a4a1f';c.lineWidth=3;
        var px=W*0.56+i*W*0.085;
        c.beginPath();c.roundRect(px,H*0.62,W*0.075,H*0.05,8);c.fill();c.stroke();
        pill(c,String(i+1),px+W*0.037,H*0.585,u,'#fff3d6','#5b3200',u*0.16);
      }
    }
    if(S.chor>0){
      var cx=W*(1.05-S.chor*0.3);
      emo(c,'🦊',cx,H*0.56+Math.abs(Math.sin(t*7))*u*0.03,u*0.24);
      pill(c,'छुपा चोर!',cx,H*0.56-u*0.19,u,'#ffe8e0','#8a2a0a',u*0.42);
    }
    if(S.bagOpen>0){
      c.fillStyle='rgba(123,79,208,.92)';
      c.beginPath();c.roundRect(W*0.08,H*0.6,W*0.84,H*0.3,28);c.fill();
      pill(c,'🎒 पीठू खुला!',W*0.5,H*0.635,u,'#fff3d6','#5b3200',u*0.5);
    }
    if(S.finale)emo(c,'🗝️',W*0.82,H*0.5+Math.sin(t*4)*6,u*0.2);
  });
  function walk(dur){
    S.walking=true;var cam0=S.cam;
    return G.animate(dur||2400,function(p){
      S.cam=cam0+p*1700;if(S.landX!=null)S.landX=1.25-p*0.45;
    }).then(function(){S.walking=false;});
  }
  /* sikhao -> dohrao -> poochho: har padaav ka ek hi chakr */
  async function teachRepeatAsk(teachText,repeatWord,repeatEmoji,choices,askText,hint){
    await G.say('📚 सीखो! '+teachText);
    await G.say('अब मेरे साथ दोहराओ! '+sayOrTouch(repeatWord));
    var hot={id:repeatWord,label:repeatWord,emoji:repeatEmoji,x:0.5,y:0.55,r:0.15};
    var _col=EXPLORER_COLORS.filter(function(x){return x[0]===repeatWord;})[0];
    if(repeatEmoji==='🌸'&&_col){hot.kind='flower';hot.color=_col[1];hot.label=repeatWord+' फूल';}
    S.sceneChoices=[hot];
    await timedAction(G,hot,[repeatWord],1,60000,null);
    S.sceneChoices=null;
    if(!G.alive)return null;
    celebrate(G,0.5,0.45);
    await G.say('शाबाश! '+repeatWord+'! अब मैं पूछती हूँ!');
    S.sceneChoices=choices;
    var ans=await G.ask(choices,askText,{hintSay:hint});
    S.sceneChoices=null;
    return ans;
  }
  async function run(){
    G.introPhase(true);
    await G.say('नमस्ते दोस्त! मैं Janvika! ये मेरा दोस्त मिट्ठू तोता है! आज '+theme.title+
      ' है! हमें सुनहरी चाबी ढूँढनी है! क्या तुम मेरी मदद करोगे?');
    G.introPhase(false);
    var help={id:'हाँ चलो',label:'हाँ चलो!',emoji:'🙋',x:0.5,y:0.55,r:0.16};
    S.sceneChoices=[help];
    await timedAction(G,help,['हाँ','चलो','yes'],1,60000,null);
    S.sceneChoices=null;if(!G.alive)return;
    celebrate(G,0.5,0.45);
    /* Naksha: map + kram */
    await G.say('वाह! पहले नक्शा से पूछते हैं! नक्शा! नक्शा! कहाँ जाना है?');
    await G.animate(600,function(p){S.mapOpen=p;});
    await G.say('मैं नक्शा हूँ! पहले '+theme.stops[0][1]+'! फिर '+theme.stops[1][1]+
      '! फिर '+theme.stops[2][1]+'! सुनहरी चाबी वहीं मिलेगी!');
    await G.animate(500,function(p){S.mapOpen=1-p;});
    S.stop=0;G.setProgress(0,3);
    var mapChoices=shuffle(theme.stops.map(function(st,i){
      return {id:st[1],label:st[1],emoji:st[0],x:0.24+i*0.26,y:0.72,r:0.13,
        right:i===0,keys:[st[1].split(' ').pop()],
        why:'नक्शे ने पहले '+theme.stops[0][1]+' बताया था। क्रम याद करो — पहले, फिर, फिर!'};}));
    var mc=await teachRepeatAsk('नक्शा रास्ता बताता है — पहले, फिर, फिर!',
      'नक्शा','🗺️',mapChoices,
      'बताओ, नक्शे के हिसाब से पहले कहाँ जाएँ? '+sayOrTouch(theme.stops[0][1]),
      'इशारा! नक्शे में पहला पड़ाव '+theme.stops[0][1]+' था!');
    if(!G.alive||!mc)return;
    celebrate(G,mc.x,mc.y);
    await G.say('सही! पहले '+theme.stops[0][1]+'! चलो चलो चलो!');
    /* Padaav 1: pul ke takhte ginna */
    S.landX=1.25;await walk(2800);
    S.planks=5;
    var countChoices=shuffle([4,5,6]).map(function(n,i){
      return {id:String(n),label:n+' तख्ते',big:String(n),emoji:'🟫',x:0.24+i*0.26,y:0.78,r:0.13,
        right:n===5,keys:[String(n),['चार','पाँच','छह'][n-4]],
        why:'उँगली रखकर एक-एक करके धीरे गिनो, कोई तख्ता छूटा तो फिर गिनो!'};});
    var cc=await teachRepeatAsk('पुल के तख्ते गिनते हैं — एक, दो, तीन, चार, पाँच!',
      'पाँच','🖐️',countChoices,
      'पुल में कितने तख्ते हैं? गिनकर बताओ!',
      'इशारा! उँगली रखकर गिनो — एक, दो, तीन, चार, पाँच!');
    if(!G.alive||!cc)return;
    S.planks=0;celebrate(G,cc.x,cc.y);S.items.push('⭐');
    await G.say('शाबाश! पाँच तख्ते! पुल पार हो गया!');
    G.setProgress(1,3);S.stop=1;
    /* Chhupa Chor */
    await G.say('चलो चलो! अब '+theme.stops[1][1]+' की ओर!');
    S.landX=1.25;await walk(2400);
    var chorStopped=false;
    while(!chorStopped&&G.alive){
      await G.animate(700,function(p){S.chor=p;});
      await G.say('अरे! छुपा चोर आ गया! वो हमारी चीज़ छुपाने आया है! उसे रोको! तीन बार कहो — रुको! रुको! रुको!');
      var hot={id:'रुको',label:'रुको!',emoji:'✋',x:0.74,y:0.5,r:0.16};
      S.sceneChoices=[hot];
      chorStopped=await timedAction(G,hot,['रुको','रुक','ruko','stop'],3,14000,null);
      S.sceneChoices=null;
      if(!G.alive)return;
      if(!chorStopped){
        await G.say('छुपा चोर भाग गया! कोई बात नहीं, मिट्ठू उसे फिर बुलाएगा। वही कदम फिर करो!');
        await G.animate(600,function(p){S.chor=1-p;});
      }
    }
    celebrate(G,0.74,0.45);
    await G.say('रुक गया छुपा चोर! हा हा! तुमने उसे रोक दिया! शाबाश!');
    await G.animate(700,function(p){S.chor=1-p;});
    /* Padaav 2: rang */
    var colorChoices=shuffle([color].concat(pick(EXPLORER_COLORS.filter(function(x){return x!==color;}),2)))
      .map(function(col,i){
        return {id:col[0],label:col[0]+' फूल',kind:'flower',color:col[1],emoji:'🌸',
          x:0.24+i*0.26,y:0.78,r:0.13,right:col===color,keys:[col[0],col[2]],
          why:'ये '+col[0]+' फूल है, पर दरवाज़ा उसी रंग के फूल से खुलेगा जो हमने सीखा था। रंग याद करो!'};});
    var fc=await teachRepeatAsk('ये फूल '+color[0]+' है! '+color[0]+' रंग!',
      color[0],'🌸',colorChoices,
      theme.stops[1][1]+' का दरवाज़ा खोलने के लिए '+color[0]+' फूल चुनो!',
      'इशारा! '+color[0]+' फूल चमक रहा है!');
    if(!G.alive||!fc)return;
    celebrate(G,fc.x,fc.y);S.items.push('🌸');
    await G.say('शाबाश! '+color[0]+'! दरवाज़ा खुल गया!');
    G.setProgress(2,3);S.stop=2;
    /* Padaav 3: Pithu se vastu */
    await G.say('चलो चलो! आख़िरी पड़ाव — '+theme.stops[2][1]+'!');
    S.landX=1.25;await walk(2600);
    await G.say('अरे! '+tool.need+'! पीठू! पीठू! हमें सही चीज़ दो!');
    await G.animate(600,function(p){S.bagOpen=p;});
    var toolChoices=shuffle([tool.right].concat(tool.wrong)).map(function(it,i){
      return {id:it[1],label:it[1],emoji:it[0],x:0.16+i*0.23,y:0.76,r:0.12,
        right:it===tool.right,keys:it[2],
        why:'ये '+it[1]+' है, पर '+tool.need+' — काम की चीज़ सोचकर चुनो!'};});
    var tc=await teachRepeatAsk('पीठू मेरा बस्ता है, उसमें काम की चीज़ें रहती हैं। '+tool.why+'!',
      tool.right[1],tool.right[0],toolChoices,
      'पीठू से क्या निकालें? '+sayOrTouch(tool.right[1]),
      'इशारा! '+tool.why+'!');
    if(!G.alive||!tc)return;
    celebrate(G,tc.x,tc.y);S.items.push(tool.right[0]);
    await G.animate(500,function(p){S.bagOpen=1-p;});
    await G.say('शाबाश! '+tool.right[1]+' मिल गया! पीठू, धन्यवाद!');
    /* Gantavya + We Did It */
    S.finale=true;S.stop=3;G.setProgress(3,3);
    await walk(2200);
    var key={id:'चाबी',label:'सुनहरी चाबी',emoji:'🗝️',x:0.82,y:0.5,r:0.15};
    await G.say('देखो! सुनहरी चाबी! '+sayOrTouch('चाबी'));
    S.sceneChoices=[key];
    await timedAction(G,key,['चाबी','chaabi'],1,60000,null);
    S.sceneChoices=null;if(!G.alive)return;
    celebrate(G,0.7,0.4);dance(G);
    await G.say('We Did It! हमने कर दिखाया! We Did It! मिट्ठू, नक्शा, पीठू — सबने मदद की! नाचो नाचो!');
    await G.wait(900);
    var fav=[
      {id:'पुल',label:'पुल गिनना',emoji:'🌉',x:0.2,y:0.72,r:0.13,right:true,keys:['पुल','गिनना','पुल गिनना']},
      {id:'छुपा चोर',label:'छुपा चोर रोकना',emoji:'🦊',x:0.5,y:0.72,r:0.13,right:true,keys:['चोर','छुपा','छुपा चोर रोकना']},
      {id:'फूल',label:color[0]+' फूल',emoji:'🌸',kind:'flower',color:color[1],x:0.8,y:0.72,r:0.13,right:true,keys:['फूल',color[0],color[0]+' फूल']}];
    S.sceneChoices=fav;
    var fv=await G.ask(fav,'आज का पसंदीदा हिस्सा कौन सा था? पुल गिनना, छुपा चोर रोकना, या '+color[0]+' फूल?');
    S.sceneChoices=null;if(!G.alive||!fv)return;
    celebrate(G,fv.x,fv.y);
    await finishChoice(G,'peakAdventure',
      'वाह! मुझे भी '+fv.label+' बहुत अच्छा लगा! We Did It! फिर मिलेंगे, दोस्त!','janvika-explorer');
  }
  run().catch(function(){});
}

/* =========================================================
   GAME 2 — Janvika Castle Challenge (endless obstacle)
   ========================================================= */
var CASTLE_LINES={
 start:['और ये शुरू हुआ महल का खेल! Janvika तैयार है!','दर्शक तालियाँ बजा रहे हैं! Janvika मैदान में!','क्या Janvika ये बाधा पार कर पाएगी? देखते हैं!'],
 win:['क्या बात है! Janvika ने कर दिखाया!','वाह वाह! दर्शक खड़े हो गए!','शानदार! Janvika आगे बढ़ती जा रही है!'],
 fail:['अरेरे! छपाक! कोई बात नहीं, Janvika फिर उठेगी!','ओहो! एक दिल गया! पर खेल अभी बाकी है!','हा हा! कितना मज़ेदार गिरना था! फिर कोशिश!'],
 boss:['और अब आ गया है काउंट! महल का मालिक!','काउंट की ढाल पर तीन निशाने लगाने हैं!','दर्शक साँस रोके बैठे हैं! काउंट बनाम Janvika!']
};
var CASTLE_OBSTACLES=[
 {id:'wall',phase:'wall',name:'ऊँची दीवार',emoji:'🧗',label:'चढ़ो!',keys:['चढ़ो','चढ़'],times:4,
  say:'ऊँची दीवार! चढ़ो, चढ़ो, चढ़ो!'},
 {id:'stones',phase:'stones',name:'कूदते पत्थर',emoji:'🪨',label:'चमकता पत्थर',keys:['चमकता'],times:0,
  say:'नदी के पत्थर! चमकता मज़बूत पत्थर चुनो, वरना छपाक!'},
 {id:'doors',phase:'doors',name:'दरवाज़ों की दीवार',emoji:'🚪',label:'दरवाज़ा',keys:[],times:0,
  say:'दरवाज़ों की दीवार! सही दरवाज़ा चुनो, गलत पर पहरेदार!'},
 {id:'bridge',phase:'bridge',name:'पुल पर गेंद',emoji:'⚽',label:'गेंद',keys:[],times:0,
  say:'पुल पर गेंद आ रही है! ऊपर से आए तो झुको, नीचे से आए तो कूदो!'},
 {id:'hill',phase:'hill',name:'फिसलन पहाड़ी',emoji:'💧',label:'संतुलन',keys:[],times:0,
  say:'फिसलन पहाड़ी! संतुलन बनाओ, गिरना मत!'},
 {id:'spikes',phase:'bridge',name:'कीलों का गलियारा',emoji:'🔺',label:'कूदो!',keys:['कूदो','कूद'],times:3,
  say:'कीलों का गलियारा! समय पर कूदो, कूदो, कूदो!'},
 {id:'guard',phase:'rally',name:'पहरेदार दौड़',emoji:'💂',label:'दौड़ो!',keys:['दौड़ो','दौड़'],times:4,
  say:'पहरेदार पीछे है! दौड़ो, दौड़ो, दौड़ो!'},
 {id:'boulder',phase:'rally',name:'लुढ़कता पत्थर',emoji:'🪨',label:'भागो!',keys:['भागो','दौड़ो'],times:3,
  say:'बड़ा पत्थर लुढ़क रहा है! भागो, भागो!'},
 {id:'slope',phase:'hill',name:'साबुन की ढलान',emoji:'🧼',label:'चढ़ो!',keys:['चढ़ो','चढ़'],times:4,
  say:'साबुन की ढलान! फिसलो मत, चढ़ो, चढ़ो!'},
 {id:'splash',phase:'stones',name:'पानी की बौछार',emoji:'💦',label:'दौड़ो!',keys:['दौड़ो','दौड़'],times:3,
  say:'पानी की बौछार! भीगने से पहले दौड़ो!'}
];
function gameCastle(stage){
  var S={phase:'rally',crowd:36,heroX:0.5,heroY:0.7,walk:0,walking:false,choices:null,
    point:false,jump:0,tilt:0,duck:false,ball:null,cartX:0.15,shield:0,flag:0,
    hearts:3,stage:1,score:0,timerFrac:1,timerLabel:'',commentary:'',bossHits:-1,
    banner:'',splashAt:null,climbP:0};
  var G=makeGame(stage,'castle',S,function(c,W,H,t,u){
    var lv=(1+(S.stage-1)*0.1).toFixed(1);
    if(window.LadduTeach)LadduTeach.setHearts(S.hearts); pill(c,'🏰 Janvika Castle  •  Stage '+S.stage+'  ⭐ '+S.score+'  Lv '+lv,
      W*0.5,H*0.235,u,'rgba(255,255,255,.96)','#5b3200',u*1.05);
    timerBar(c,W,H,S.timerFrac,S.timerLabel||'⏱️ समय',u);
    if(S.banner)pill(c,S.banner,W*0.5,H*0.31,u,'#ffd93d','#4a2400',u*0.95);
    if(S.bossHits>=0){
      emo(c,'🤴',W*0.78,H*0.48+Math.sin(t*3)*5,u*0.26);
      pill(c,'👑 काउंट — निशाना '+'🎯'.repeat(S.bossHits)+'☆'.repeat(3-S.bossHits),
        W*0.78,H*0.48-u*0.22,u,'#ffe8e0','#8a2a0a',u*0.7);
    }
    if(S.commentary)
      pill(c,'🎙️ '+S.commentary,W*0.5,H*0.93,u,'rgba(40,30,60,.92)','#fff',u*1.15);
    if(S.splashAt)emo(c,'💦',S.splashAt.x*W,S.splashAt.y*H,u*0.18);
  });
  function commentator(text){
    S.commentary=text;
    G.showPrompt('🎙️ '+text);
    try{Speech.say(text,{pitch:0.95,caption:false});}catch(e){}
  }
  function stageTime(){return Math.max(9000,16000-(S.stage-1)*350);}
  async function playObstacle(ob){
    S.phase=ob.phase;S.banner=ob.emoji+' '+ob.name+' — Stage '+S.stage;
    S.choices=null;S.ball=null;S.duck=false;S.tilt=0;
    var limit=stageTime(),t0=performance.now();
    var pausedMs=0,lastTick=performance.now();
    var tick=setInterval(function(){
      var nowT=performance.now();if(G.talking)pausedMs+=nowT-lastTick;lastTick=nowT;
      var left=Math.max(0,limit-(nowT-t0-pausedMs));
      S.timerFrac=left/limit;
      S.timerLabel='⏱️ '+(left/1000).toFixed(1)+' सेकंड';
    },100);
    commentator(ob.say);
    var ok=false;
    try{
      if(ob.id==='stones'){
        var rightI=(Math.random()*3)|0;
        var ch=[0,1,2].map(function(i){
          return {id:i===rightI?'चमकता पत्थर':'पत्थर',label:'पत्थर',stone:true,emoji:'🪨',
            x:0.26+i*0.24,y:0.62,r:0.12,right:i===rightI,
            keys:i===rightI?['चमकता','मज़बूत']:['सादा']};});
        S.choices=ch;
        var ans=await chooseAction(G,ch,limit);
        S.choices=null;
        ok=!!(ans&&ans.right);
        if(ans&&!ans.right){S.splashAt={x:ans.x,y:ans.y};
          setTimeout(function(){S.splashAt=null;},1500);}
        if(ok){S.heroX=ans.x;S.heroY=0.52;}
      }else if(ob.id==='doors'){
        var cols=pick(EXPLORER_COLORS,3),rightCol=rnd(cols);
        commentator('सही दरवाज़ा '+rightCol[0]+' है! जल्दी, '+rightCol[0]+' दरवाज़ा!');
        var dch=shuffle(cols).map(function(col,i){
          return {id:col[0],label:col[0]+' दरवाज़ा',door:col[1],emoji:'🚪',
            x:0.26+i*0.24,y:0.55,r:0.12,right:col===rightCol,keys:[col[0],col[2]]};});
        S.choices=dch;
        var dans=await chooseAction(G,dch,limit);
        S.choices=null;
        ok=!!(dans&&dans.right);
        if(dans)S.heroX=dans.x;
      }else if(ob.id==='bridge'){
        var high=Math.random()<0.5;
        S.ball={x:0.92,y:high?0.42:0.62,baseY:high?0.42:0.62,fromX:0.92,toX:0.4,started:performance.now()};
        var bch=[
          {id:'झुको',label:'झुको',emoji:'🙇',x:0.3,y:0.32,r:0.13,right:high,keys:['झुको','झुक']},
          {id:'कूदो',label:'कूदो',emoji:'🤸',x:0.7,y:0.32,r:0.13,right:!high,keys:['कूदो','कूद']}];
        S.choices=bch;
        var bans=await chooseAction(G,bch,limit);
        S.choices=null;S.ball=null;
        ok=!!(bans&&bans.right);
        if(ok){if(high){S.duck=true;await G.wait(600);S.duck=false;}
          else await G.animate(550,function(p){S.jump=p;}).then(function(){S.jump=0;});}
      }else if(ob.id==='hill'){
        var leanRight=Math.random()<0.5;
        S.tilt=leanRight?0.35:-0.35;
        commentator(leanRight?'Janvika दायीं ओर झुक रही है! बायाँ! बायाँ!':'Janvika बायीं ओर झुक रही है! दायाँ! दायाँ!');
        var hch=[
          {id:'बायाँ',label:'बायाँ',emoji:'⬅️',x:0.2,y:0.4,r:0.13,right:leanRight,keys:['बायाँ','बाएं','left']},
          {id:'दायाँ',label:'दायाँ',emoji:'➡️',x:0.8,y:0.4,r:0.13,right:!leanRight,keys:['दायाँ','दाएं','right']}];
        S.choices=hch;
        var hans=await chooseAction(G,hch,limit);
        S.choices=null;
        ok=!!(hans&&hans.right);
        if(ok)await G.animate(600,function(p){S.tilt=S.tilt*(1-p);});
        S.tilt=0;
      }else{
        var hot={id:ob.label,label:ob.label,emoji:ob.emoji,x:0.5,y:0.55,r:0.17};
        S.choices=[hot];
        ok=await timedAction(G,hot,ob.keys,ob.times,limit,function(n){
          if(ob.id==='wall'||ob.id==='slope'){S.climbP=n/ob.times;S.heroY=0.7-n*0.09;}
          if(ob.id==='guard'||ob.id==='boulder'||ob.id==='splash')S.heroX=0.3+n*0.13;
        });
        S.choices=null;
      }
    }finally{clearInterval(tick);}
    S.banner='';S.heroY=0.7;S.heroX=0.5;S.climbP=0;
    if(ok){
      var left=Math.max(0,limit-(performance.now()-t0-pausedMs));
      S.score+=100+Math.round(left/100);
      celebrate(G,0.5,0.4);
      commentator(rnd(CASTLE_LINES.win)+' Score '+S.score+'!');
      await G.wait(1400);
    }
    return ok;
  }
  async function playBoss(){
    S.phase='rally';S.crowd=20;S.bossHits=0;
    S.banner='👑 BOSS — काउंट! Stage '+S.stage;
    commentator(rnd(CASTLE_LINES.boss));
    await G.wait(1600);
    var limit=30000,t0=performance.now();
    var pausedMs=0,lastTick=performance.now();
    var tick=setInterval(function(){
      var nowT=performance.now();if(G.talking)pausedMs+=nowT-lastTick;lastTick=nowT;
      var left=Math.max(0,limit-(nowT-t0-pausedMs));
      S.timerFrac=left/limit;S.timerLabel='⏱️ '+(left/1000).toFixed(0)+' सेकंड — काउंट को 3 निशाने!';
    },120);
    var ok=true;
    try{
      for(var hit=0;hit<3;hit++){
        var leftMs=limit-(performance.now()-t0-pausedMs);
        if(leftMs<=0){ok=false;break;}
        var hot={id:'निशाना',label:'निशाना!',emoji:'🎯',
          x:0.62+Math.random()*0.28,y:0.4+Math.random()*0.25,r:0.15};
        S.choices=[hot];
        var got=await timedAction(G,hot,['निशाना','मारो','hit'],1,leftMs,null);
        S.choices=null;
        if(!got){ok=false;break;}
        S.bossHits=hit+1;S.score+=200;
        celebrate(G,hot.x,hot.y);
        commentator(['पहला निशाना लग गया! काउंट हिल गया!','दूसरा निशाना! काउंट घबरा गया!','तीसरा निशाना! काउंट हार गया!'][hit]);
        await G.wait(1300);
        if(!G.alive)break;
      }
    }finally{clearInterval(tick);}
    S.banner='';S.bossHits=-1;S.crowd=36;
    if(ok){S.score+=500;commentator('काउंट हार गया! Janvika आगे बढ़ेगी! Score '+S.score+'!');await G.wait(1500);}
    return ok;
  }
  async function run(){
    commentator('Janvika Castle Challenge! '+rnd(CASTLE_LINES.start));
    await G.say('मैं Janvika! महल की चुनौती शुरू! तीन दिल हैं, बाधाएँ कभी खत्म नहीं होंगी!');
    var lastOb=null;
    while(G.alive&&S.hearts>0){
      var isBoss=(S.stage%10===0);
      var ob=null;
      if(!isBoss){
        do{ob=rnd(CASTLE_OBSTACLES);}while(ob===lastOb);
        lastOb=ob;
      }
      var ok=isBoss?await playBoss():await playObstacle(ob);
      if(!G.alive)return;
      if(ok){S.stage++;}
      else{
        S.hearts--;
        commentator(rnd(CASTLE_LINES.fail)+' दिल बचे: '+S.hearts+'!');
        if(window.SFX)SFX.boing();
        await G.wait(1700);
        /* wahi stage, naye parameter ke saath dobara */
      }
    }
    if(!G.alive)return;
    S.phase='rally';S.banner='🏰 खेल खत्म!';
    commentator('खेल खत्म! Janvika Stage '+S.stage+' तक पहुँची! Score '+S.score+'!');
    await finishChoice(G,'castle',
      'खेल खत्म! तुम Stage '+S.stage+' तक पहुँचे! Score '+S.score+'! फिर चुनौती लोगे?','janvika-castle');
  }
  run().catch(function(){});
}

/* =========================================================
   GAME 3 — Janvika Hidden Temple (team rounds)
   ========================================================= */
var TEMPLE_TEAMS=[
 ['लाल','🦁','शेर','#ff3b30'],['नीली','🐠','मछली','#0a84ff'],
 ['हरी','🐢','कछुआ','#30d158'],['पीली','🦋','तितली','#ffd60a']];
var TEMPLE_ARTIFACTS=[
 {e:'🌞',name:'सुनहरा सूरज',friend:'🦜',friendName:'मिट्ठू तोता',place:'🌳',placeName:'बड़े पेड़ के नीचे'},
 {e:'💎',name:'चमकता हीरा',friend:'🐒',friendName:'बंदर',place:'🏰',placeName:'पुराने किले में'},
 {e:'👑',name:'सोने का मुकुट',friend:'🦚',friendName:'मोर',place:'🌸',placeName:'फूलों के बगीचे में'},
 {e:'🔥',name:'जादुई दीया',friend:'🐱',friendName:'बिल्ली',place:'🏠',placeName:'छोटी झोपड़ी में'}];
function gameTemple(stage){
  var art=rnd(TEMPLE_ARTIFACTS);
  var S={phase:'team',team:null,heroX:0.5,heroY:0.72,walk:0,walking:false,swimP:0,step:0,
    doorOpen:0,room:0,guardX:1.2,guardGone:false,pendant:false,chestOpen:0,carrying:false,
    choices:null,point:true,jump:0,timer:1,score:0,rival:0,round:'टीम चुनो',
    treasureEmoji:art.e,runLeft:180};
  var G=makeGame(stage,'temple',S,function(c,W,H,t,u){
    pill(c,'🏛️ Janvika Temple  •  '+S.round+(S.team?'  •  '+S.team[1]+' '+S.team[0]+' टीम':'')+
      '  ⭐ '+(S.team?S.team[0]+' टीम ':'')+S.score+'  •  दूसरी टीम '+S.rival,
      W*0.5,H*0.235,u,'rgba(255,255,255,.96)','#5b3200',u*1.1);
    if(S.phase==='rooms'||S.phase==='run'){
      var mm=Math.floor(Math.max(0,S.runLeft)/60),ss=Math.floor(Math.max(0,S.runLeft)%60);
      timerBar(c,W,H,S.runLeft/180,'⏳ मंदिर दौड़ — '+mm+':'+(ss<10?'0':'')+ss+' बचे',u);
    }
    if(S.team&&S.phase!=='team'){
      /* team saathi: Mithu + dost, Janvika kaptan */
      emo(c,'🦜',W*0.12,H*0.52+Math.sin(t*3.2)*u*0.02,u*0.14);
      pill(c,'मिट्ठू',W*0.12,H*0.52+u*0.12,u,'#e8ffe8','#1d6b1d',u*0.3);
      emo(c,'🐰',W*0.88,H*0.62+Math.abs(Math.sin(t*5))*u*0.02,u*0.14);
      pill(c,'दोस्त',W*0.88,H*0.62+u*0.12,u,'#fff0f6','#8a2a5a',u*0.3);
    }
    if(S.pendant)emo(c,'🏅',W*0.5,H*0.6,u*0.11);
    if(S.carrying)emo(c,art.e,W*0.5,H*0.42+Math.sin(t*4)*6,u*0.17);
  });
  function jump(){return G.animate(550,function(p){S.jump=p;}).then(function(){S.jump=0;});}
  async function templeRun(){
    /* Round 4: 3 minute, kamre, pahra, artifact */
    S.phase='rooms';S.room=0;S.heroX=0.14;S.heroY=0.72;S.doorOpen=0;
    S.guardGone=false;S.guardX=1.2;S.chestOpen=0;S.carrying=false;S.runLeft=180;
    var t0=performance.now();
    var pausedMs=0,lastTick=performance.now();
    var tick=setInterval(function(){
      var nowT=performance.now();if(G.talking)pausedMs+=nowT-lastTick;lastTick=nowT;
      S.runLeft=Math.max(0,180-(nowT-t0-pausedMs)/1000);
      S.timer=S.runLeft/180;
    },200);
    function timeUp(){return S.runLeft<=0;}
    try{
      var roomNames=['पत्तों वाला कमरा','शेर वाला कमरा','तारे वाला कमरा'];
      for(var room=0;room<3;room++){
        if(timeUp())return false;
        S.room=room;S.doorOpen=0;G.setProgress(room,3,'🏛️');
        var x0=S.heroX,target=0.2+room*0.32;
        S.walking=true;
        await G.animate(900,function(p){S.heroX=x0+(target-x0)*p;});
        S.walking=false;
        await G.say(roomNames[room]+'! दरवाज़ा खोलो! '+sayOrTouch('खुलो'));
        var door={id:'खुलो',label:'खुलो!',emoji:'🚪',x:target,y:0.55,r:0.15};
        S.choices=[door];
        var opened=await timedAction(G,door,['खुलो','खुल','open'],1,
          Math.max(5000,S.runLeft*1000),function(){
            G.animate(700,function(p){S.doorOpen=p;});});
        S.choices=null;
        if(!G.alive||!opened)return false;
        await G.wait(750);
        if(room===0){
          /* switch pahili */
          await G.say('दीवार पर तीन निशान हैं! सूरज वाला स्विच दबाओ!');
          var sw=shuffle([
            {id:'सूरज',label:'सूरज स्विच',emoji:'🌞',right:true,keys:['सूरज']},
            {id:'चाँद',label:'चाँद स्विच',emoji:'🌙',right:false,keys:['चाँद']},
            {id:'तारा',label:'तारा स्विच',emoji:'⭐',right:false,keys:['तारा']}])
            .map(function(o,i){o.x=0.26+i*0.24;o.y=0.4;o.r=0.12;
              o.why='ये '+o.label+' है। हमें सूरज वाला स्विच चाहिए, ध्यान से देखो!';return o;});
          S.choices=sw;
          var swAns=await G.ask(sw,'कौन सा स्विच दबाएँ? सूरज वाला!');
          S.choices=null;
          if(!G.alive||!swAns)return false;
          celebrate(G,swAns.x,swAns.y);S.score+=50;
          await G.say('खटाक! गुप्त रास्ता खुल गया!');
        }
        if(room===1){
          S.guardX=1.15;
          await G.animate(800,function(p){S.guardX=1.15-p*0.3;});
          await G.say('मंदिर का रक्षक आ गया! डरो मत! उसे जीवन का तमग़ा दो! '+sayOrTouch('तमग़ा लो'));
          var pend={id:'तमग़ा',label:'तमग़ा लो!',emoji:'🏅',x:S.heroX,y:0.66,r:0.16};
          S.choices=[pend];
          var gave=await timedAction(G,pend,['तमग़ा','लो'],1,
            Math.max(5000,S.runLeft*1000),null);
          S.choices=null;
          if(!G.alive||!gave)return false;
          S.pendant=false;celebrate(G,S.guardX,0.55);S.score+=50;
          await G.say('रक्षक खुश हो गया! उसने रास्ता दे दिया!');
          await G.animate(700,function(p){S.guardX=0.85+p*0.35;});
          S.guardGone=true;
        }
      }
      if(timeUp())return false;
      var hx=S.heroX;S.walking=true;
      await G.animate(800,function(p){S.heroX=hx+(0.76-hx)*p;});
      S.walking=false;
      await G.say('देखो! '+art.name+' का संदूक! '+sayOrTouch('खुलो'));
      var chest={id:'खुलो',label:'खुलो!',emoji:'🎁',x:0.865,y:0.66,r:0.15};
      S.choices=[chest];
      var got=await timedAction(G,chest,['खुलो','खुल',art.name.split(' ').pop()],1,
        Math.max(5000,S.runLeft*1000),function(){
          G.animate(800,function(p){S.chestOpen=p;});});
      S.choices=null;
      if(!G.alive||!got)return false;
      await G.wait(850);celebrate(G,0.86,0.5);
      S.carrying=true;S.score+=200;
      await G.say('मिल गया! '+art.name+'! अब समय खत्म होने से पहले दौड़कर बाहर निकलो!');
      S.phase='run';
      var runHot={id:'दौड़ो',label:'दौड़ो!',emoji:'🏃',x:0.76,y:0.66,r:0.17};
      S.choices=[runHot];
      var out=await timedAction(G,runHot,['दौड़ो','दौड़','चलो'],3,
        Math.max(5000,S.runLeft*1000),function(n){
          var cx=S.heroX;runHot.x=0.76-n*0.2;
          G.animate(600,function(p){S.heroX=cx+(0.76-n*0.2-cx)*p;});});
      S.choices=null;
      return !!out;
    }finally{clearInterval(tick);}
  }
  async function run(){
    G.introPhase(true);
    await G.say('Janvika Hidden Temple! मैं Janvika, अपनी टीम की कप्तान! मिट्ठू और मेरा दोस्त मेरे साथ हैं!');
    G.introPhase(false);
    /* Team chunav */
    var tChoices=TEMPLE_TEAMS.map(function(tm,i){
      return {id:tm[0],label:tm[0]+' टीम',emoji:tm[1],flag:tm[3],sceneLabel:true,
        x:0.125+i*0.25,y:(i%2?0.62:0.5),r:0.11,right:true,keys:[tm[0],tm[2]]};});
    S.choices=tChoices;
    G.showPrompt('👆 अपनी टीम चुनो — '+(micOn()?'रंग बोलो या छुओ!':'छुओ!'));
    var tc=await chooseAction(G,tChoices,0);
    S.choices=null;if(!G.alive||!tc)return;
    S.team=TEMPLE_TEAMS.filter(function(tm){return tm[0]===tc.id;})[0];
    celebrate(G,tc.x,tc.y);await jump();
    await G.say('वाह! '+S.team[0]+' टीम! '+S.team[2]+' टीम! चार राउंड होंगे — खाई, ज्ञान की सीढ़ियाँ, मंदिर खेल, और मंदिर दौड़!');
    /* Round 1: Moat */
    S.round='राउंड 1 — खाई पार';S.phase='moat';S.heroX=0.12;S.heroY=0.66;S.swimP=0;
    await G.say('राउंड एक! पानी की खाई तैरकर पार करो! दूसरी टीम भी तैर रही है!');
    var swim={id:'तैरो',label:'तैरो!',emoji:'🏊',x:0.12,y:0.66,r:0.16};
    S.choices=[swim];
    await timedAction(G,swim,['तैरो','तैर','swim','चलो'],4,90000,function(n){
      S.swimP=n/4;swim.x=0.12+n*0.17;
      var x0=S.heroX;G.animate(650,function(p){S.heroX=x0+(0.12+n*0.17-x0)*p;});
      if(window.SFX)SFX.pop();
    });
    S.choices=null;if(!G.alive)return;
    S.score+=100;S.rival+=60;celebrate(G,0.8,0.5);
    await G.say('शाबाश! खाई पार! हमारी टीम आगे है!');
    /* Round 2: Steps of Knowledge */
    S.round='राउंड 2 — ज्ञान की सीढ़ियाँ';S.phase='steps';S.heroX=0.42;S.heroY=0.68;S.step=0;
    await G.say('राउंड दो! ज्ञान की सीढ़ियाँ! पत्थर दादा कहानी सुनाएँगे, ध्यान से सुनो!');
    await G.say('मैं पत्थर दादा हूँ। बहुत पहले '+art.friendName+' ने '+art.name+
      ' छुपाया था — '+art.placeName+'। जो टीम ध्यान से सुनेगी, वही मंदिर में जाएगी!',0.75);
    var qs=[
      {q:'बताओ, मंदिर में क्या छुपा है?',
       opts:[{e:art.e,label:art.name,keys:[art.name.split(' ').pop()]},
             {e:'🍎',label:'सेब',keys:['सेब']},{e:'🎈',label:'गुब्बारा',keys:['गुब्बारा']}],
       hint:'इशारा! कहानी में ख़ज़ाना '+art.name+' था!'},
      {q:'वो किसने छुपाया था?',
       opts:[{e:art.friend,label:art.friendName,keys:[art.friendName.split(' ')[0]]},
             {e:'🐶',label:'कुत्ता',keys:['कुत्ता']},{e:'🐸',label:'मेंढक',keys:['मेंढक']}],
       hint:'इशारा! '+art.friendName+' ने छुपाया था!'},
      {q:'वो कहाँ छुपा है?',
       opts:[{e:art.place,label:art.placeName,keys:[art.placeName.split(' ')[0]]},
             {e:'🌊',label:'समुद्र में',keys:['समुद्र']},{e:'☁️',label:'बादल पर',keys:['बादल']}],
       hint:'इशारा! ख़ज़ाना '+art.placeName+' है!'},
      {q:'मंदिर दौड़ में कितना समय मिलता है?',
       opts:[{e:'⏳',label:'तीन मिनट',keys:['तीन','3']},
             {e:'🌙',label:'पूरी रात',keys:['रात']},{e:'⚡',label:'एक पल',keys:['पल']}],
       hint:'इशारा! मंदिर दौड़ का समय तीन मिनट है!'}];
    for(var qi=0;qi<qs.length;qi++){
      var q=qs[qi];
      var choices=shuffle(q.opts).map(function(o,i){
        return {id:o.label,label:o.label,emoji:o.e,x:0.26+i*0.24,y:0.42,r:0.12,
          right:o===q.opts[0],keys:o.keys,
          why:'ये '+o.label+' है, पर कहानी में कुछ और बताया था। याद करो!'};});
      S.choices=choices;
      var ans=await G.ask(choices,q.q,{hintSay:q.hint});
      S.choices=null;if(!G.alive||!ans)return;
      celebrate(G,ans.x,ans.y);S.step=qi+1;S.score+=50;
      if(qi%2===1)S.rival+=30;
      await G.say('सही जवाब! हमारी टीम एक सीढ़ी आगे!');
    }
    /* Round 3: Temple Games */
    S.round='राउंड 3 — मंदिर खेल';S.phase='games';S.heroX=0.5;S.heroY=0.7;
    await G.say('राउंड तीन! मंदिर खेल! तीन खेल जीतो, तो जीवन का तमग़ा मिलेगा!');
    var games=[
      {name:'रस्सी खींचो',emoji:'🧶',label:'खींचो!',keys:['खींचो','खींच'],times:4,
       say:'पहला खेल — रस्सी खींचो! दूसरी टीम भी खींच रही है!'},
      {name:'संतुलन',emoji:'🤸',label:'संतुलन!',keys:['संतुलन','रुको'],times:3,
       say:'दूसरा खेल — संतुलन बनाओ! गिरना मत!'},
      {name:'बाधा दौड़',emoji:'🏃',label:'दौड़ो!',keys:['दौड़ो','दौड़'],times:4,
       say:'तीसरा खेल — बाधा दौड़! तेज़ दौड़ो!'}];
    for(var gi=0;gi<games.length;gi++){
      var gm=games[gi];
      await G.say(gm.say+' '+sayOrTouch(gm.label));
      var hot={id:gm.label,label:gm.label,emoji:gm.emoji,x:0.5,y:0.55,r:0.17};
      S.choices=[hot];
      await timedAction(G,hot,gm.keys,gm.times,90000,function(){
        if(window.SFX)SFX.pop();});
      S.choices=null;if(!G.alive)return;
      S.score+=100;S.rival+=40;celebrate(G,0.5,0.45);await jump();
      await G.say(gm.name+' जीत गए! हमारी टीम आगे!');
    }
    S.pendant=true;
    await G.say('तीनों खेल जीत गए! ये लो जीवन का तमग़ा! अब आख़िरी राउंड — मंदिर दौड़! तीन मिनट में '+art.name+' लाना है!');
    /* Round 4: Temple Run (samay khatam = dobara koshish) */
    S.round='राउंड 4 — मंदिर दौड़ (3 मिनट)';
    var done=false,tries=0;
    while(!done&&G.alive){
      tries++;
      done=await templeRun();
      if(!G.alive)return;
      if(!done){
        S.phase='games';S.heroX=0.5;S.heroY=0.7;S.pendant=true;
        await G.say('समय खत्म हो गया! कोई बात नहीं, टीम फिर कोशिश करेगी! मंदिर दौड़ फिर शुरू!');
      }
    }
    S.phase='games';S.heroX=0.5;S.heroY=0.7;celebrate(G,0.5,0.35);dance(G);
    await finishChoice(G,'temple',
      'हुर्रे! '+S.team[0]+' टीम ने '+art.name+' जीत लिया! Score '+S.score+
      ', दूसरी टीम '+S.rival+'! तुम मंदिर हीरो हो!','janvika-temple');
  }
  run().catch(function(){});
}

/* ---------- home: teeno bade card Janvika ke naam ---------- */
var origHome=App.screens.home;
App.screens.home=function(stage){
  origHome(stage);
  var names=['🗺️ Janvika Explorer','🏛️ Janvika Hidden Temple','🏰 Janvika Castle Challenge'];
  var gateNames=['🗺️ Janvika Explorer','🏛️ Hidden Temple','🏰 Castle Challenge'];
  function rename(){
    var cards=stage.querySelectorAll('.aw-card .aw-name');
    cards.forEach(function(n,i){if(names[i]&&n.textContent!==names[i])n.textContent=names[i];});
    var ver=stage.querySelector('.aw-ver');
    if(ver&&ver.textContent!==(window.LADDU_VERSION_LABEL||'✨ नया'))ver.textContent=(window.LADDU_VERSION_LABEL||'✨ नया');
    var pose=stage.querySelector('.aw-pose');
    if(pose){if(pose.alt!=='Janvika')pose.alt='Janvika';pose.setAttribute('aria-label','Janvika से नमस्ते कहो');
      pose.onclick=function(){Speech.say(micOn()
        ?'नमस्ते दोस्त! मैं Janvika! क्या खेलेंगे? Explorer, Hidden Temple, या Castle Challenge?'
        :'नमस्ते दोस्त! मैं Janvika! क्या खेलेंगे? तस्वीर छुओ!');};}
    gateNames.forEach(function(gn,i){
      var lab=stage.querySelector('.aw-gate-lab-'+i);
      if(lab&&lab.textContent!==gn)lab.textContent=gn;});
  }
  rename(); setTimeout(rename,800);
};
App.screens.peakAdventure=gameExplorer;
App.screens.temple=gameTemple;
App.screens.castle=gameCastle;
window.JanvikaGames={explorer:gameExplorer,castle:gameCastle,temple:gameTemple,
  _test:{obstacles:CASTLE_OBSTACLES,teams:TEMPLE_TEAMS}};
})();
