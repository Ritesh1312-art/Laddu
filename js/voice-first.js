/* v6 VOICE-FIRST — 3 saal ka bachha PADH nahi sakta.
   Har screen: Laddu BOLEGA (hamesha Hindi awaaz), bachha SUNEGA,
   bolega ya tasveer CHHUEGA. Text sirf parents ke liye chhota.
   Mic imaandaar: bado ki setting localStorage 'laddu-mic-enabled'
   ('off' = mic kabhi nahi, permission bhi nahi maangenge).
   Mic haalat ka EK malik VoiceWorld hai (world.js) — yahan apni
   state-machine nahi hai: na alag micState copy, na getUserMedia
   se doosri permission daud, na __ladduMicState par likhai.
   Haalat VoiceWorld.micState()/onState() se padhi jati hai aur
   home ka ear button (.sg-ear/.vf-ear) usi se live sync rehta hai.
   'Sun raha hu' ka daava sirf tab jab recognition sachmuch
   chal raha ho (state 'listening'); permission maangte waqt,
   mana hone par ya band hone par tasveer chhoona hi raasta hai
   aur wahi bola/dikhaya jata hai. */
(function(){
'use strict';
document.body.classList.add('vf');
var ANIMALS=window.PeakAnimals||[];
/* Jaanwar: asal local recording pehle (SFX.playAnimal, assets/sounds),
   recording na ho ya file na baje tabhi purana synth fallback.
   Awaaz band ho to kuch nahi bajta. */
var origPlayAnimal=window.PeakPlayAnimal||null;
function playAnimal(a){
  if(!a)return;
  if(window.State&&State.data&&!State.data.sound)return;
  var id=(typeof a==='string')?a:a.id;
  if(id&&window.RealSounds&&RealSounds[id]&&window.SFX&&SFX.playAnimal){
    SFX.playAnimal(id).then(function(ok){
      if(!ok&&origPlayAnimal)origPlayAnimal(a);
    }).catch(function(){ if(origPlayAnimal)origPlayAnimal(a); });
    return;
  }
  if(origPlayAnimal)origPlayAnimal(a);
}
window.PeakPlayAnimal=playAnimal;
var started=false, voiceBegun=false, currentHandler=null;
function micEnabled(){ try{var v=localStorage.getItem('laddu-mic-enabled');return v!=='off'&&v!=='0';}catch(e){return true;} }
/* Mic haalat ka ek hi malik VoiceWorld hai. Yahan koi copy nahi
   rakhi jati — har baar malik se taaza haalat padhi jati hai.
   VoiceWorld hi na ho to sirf setting/support se imaandaar jawab. */
/* 'asking' 10 second se zyada atka rahe (Allow prompt aaya hi
   nahi) to UI denied/touch mode mein jata hai — 'Allow dabao'
   par latka nahi rehta. Ijazat baad mein mile to 'listening'
   hote hi ye apne aap hat jata hai. Speech.micState bhi yahi
   niyam rakhta hai, taaki boli aur button ek baat kahein. */
var askingSince=0;
function micState(){
  var st;
  if(window.VoiceWorld&&VoiceWorld.micState)st=VoiceWorld.micState();
  else st=micEnabled()?'unsupported':'off';
  if(st==='asking'){
    if(!askingSince)askingSince=Date.now();
    if(Date.now()-askingSince>=10000)return 'denied';
  }else askingSince=0;
  return st;
}
/* Mic band ho to saaf patti: bachhe ke liye 'chhukar khelo',
   bado ke liye browser settings se Allow karne ka tareeka.
   Khel dhakta nahi (neeche chhoti patti, band kar sakte hain);
   haalat theek hote hi khud hat jati hai. */
var micBanner=null,micBannerDismissedFor='';
function syncMicBanner(st){
  st=st||micState();
  var show=(st==='denied'||st==='blocked')&&micBannerDismissedFor!==st;
  if(!show){
    if(micBanner&&micBanner.parentNode)micBanner.remove();
    micBanner=null;
    if(document.body&&document.body.classList)
      document.body.classList.remove('laddu-mic-banner-on');
    if(st!=='denied'&&st!=='blocked')micBannerDismissedFor='';
    return;
  }
  if(micBanner&&micBanner.dataset.state===st)return;
  if(micBanner&&micBanner.parentNode)micBanner.remove();
  var bar=document.createElement('div');
  bar.id='laddu-mic-banner';
  bar.dataset.state=st;
  bar.setAttribute('role','alert');
  /* v23: patli patti, kinare se kata text nahi; body class se
     prompt/home neeche ki jagah chhod dete hain (overlap band) */
  /* v28: banner sadak/prompt/joystick NAHI dhakta — upar-baayein
     kinare ki patli patti, aasmaan wale hisse mein */
  bar.style.cssText='position:fixed;right:8px;left:auto;'+
    'bottom:calc(10px + env(safe-area-inset-bottom,0px));top:auto;z-index:9500;'+
    'width:min(44vw,230px);box-sizing:border-box;'+
    'background:rgba(55,71,79,.94);color:#fff;border-radius:14px;'+
    'padding:6px 10px;font:700 13.5px/1.3 sans-serif;text-align:left;'+
    'overflow-wrap:break-word;box-shadow:0 6px 18px rgba(0,0,0,.3)';
  bar.title='बड़ों के लिए: site settings में Microphone → Allow करें।';
  bar.innerHTML='🎤 माइक बंद — छूकर खेलो 👆 ';
  var close=document.createElement('button');
  close.type='button';close.textContent='✕';
  close.setAttribute('aria-label','माइक वाली सूचना बंद करो');
  close.style.cssText='font:900 16px sans-serif;border:none;border-radius:999px;'+
    'padding:2px 10px;margin-left:6px;cursor:pointer;background:#fff;color:#37474f';
  close.onclick=function(){micBannerDismissedFor=st;syncMicBanner(st);};
  bar.appendChild(close);
  document.body.appendChild(bar);
  micBanner=bar;
  setTimeout(function(){if(micBanner===bar)syncMicBannerDismiss();},6000);
  if(document.body.classList)document.body.classList.add('laddu-mic-banner-on');
}
function syncMicBannerDismiss(){
  if(micBanner&&micBanner.parentNode)micBanner.remove();
  micBanner=null;
  if(document.body&&document.body.classList)
    document.body.classList.remove('laddu-mic-banner-on');
}
function isListening(){
  return !!(window.VoiceWorld&&VoiceWorld.isListening&&VoiceWorld.isListening());
}
/* Home ear button asal haalat se live sync: icon/title/class har
   state-change par badle. Asal home scene-games ka .sg-ear hai
   (ye file ke baad load hokar home override karta hai), .vf-ear
   yahan ka home hai, .sg-listen scene ke andar ka ear hai —
   teeno ek hi malik ki haalat dikhayein. */
var EAR_MAP={
  listening:['👂🎤✓','माइक चालू है, मैं सुन रहा हूँ'],
  asking:['🎤…','माइक की इजाज़त माँगी जा रही है, अभी सुन नहीं रहा'],
  granted:['🎤…','माइक की इजाज़त मिल गई है, अभी सुन नहीं रहा'],
  denied:['🎤✕','माइक बंद है, छूकर खेलो'],
  blocked:['🎤✕','माइक बंद है, छूकर खेलो'],
  error:['🎤✕','माइक में गड़बड़ है, तस्वीर छुओ'],
  off:['🎤✕','माइक बड़ों की सेटिंग से बंद है, तस्वीर छुओ'],
  unsupported:['🎤✕','इसमें बोलकर खेलना नहीं चलता, तस्वीर छुओ'],
  idle:['🎤✕','माइक बंद है, चालू करने के लिए छुओ']};
function syncEarEl(ear,st){
  var m=EAR_MAP[st]||EAR_MAP.idle;
  /* sirf badlaav par likho — MutationObserver apni hi likhai
     par dobara na jaage */
  if(ear.textContent!==m[0])ear.textContent=m[0];
  if(ear.title!==m[1])ear.title=m[1];
  if(ear.getAttribute&&ear.getAttribute('aria-label')!==m[1])ear.setAttribute('aria-label',m[1]);
  if(ear.classList){
    /* toggle bhi sirf badlaav par — warna observer loop banega */
    var cls=[['mic-on',st==='listening'],['on',st==='listening'],
      ['mic-asking',st==='asking'||st==='granted'],
      ['mic-off',st!=='listening'&&st!=='asking'&&st!=='granted']];
    for(var i=0;i<cls.length;i++)
      if(ear.classList.contains(cls[i][0])!==cls[i][1])
        ear.classList.toggle(cls[i][0],cls[i][1]);
  }
  if(ear.dataset&&ear.dataset.micState!==st)ear.dataset.micState=st;
}
function syncEars(st){
  /* Malik ki haalat ko asking-timeout wale niyam se guzaaro */
  st=micState();
  syncMicBanner(st);
  if(!document.querySelectorAll)return;
  var ears=document.querySelectorAll('.sg-ear,.vf-ear,.sg-listen');
  for(var i=0;i<ears.length;i++)syncEarEl(ears[i],st);
}
/* prevMicUi haalat ki copy nahi hai — sirf 'denied par ek baar
   bolna hai' wala kinara (edge) pehchanne ke liye hai. */
var prevMicUi='';
function onMicState(st){
  st=micState();
  syncEars(st);
  if((st==='denied'||st==='blocked')&&prevMicUi!==st&&started){
    if(window.World)World.setListening(false);
    say('माइक बंद है, छूकर खेलो! कोई बात नहीं!');
  }
  prevMicUi=st;
}
/* Asking atka ho to bina kisi naye event ke bhi timeout lage:
   har 2 second haalat jaancho, badli ho tabhi UI badlo. */
setInterval(function(){
  var st=micState();
  if(st!==prevMicUi)onMicState(st);
  else syncMicBanner(st);
},2000);
/* Doosre tab mein mic setting badle to yahan bhi laagu. */
window.addEventListener('storage',function(e){
  if(e&&e.key==='laddu-mic-enabled'){
    if(!micEnabled()&&window.VoiceWorld)VoiceWorld.stop();
    syncEars();
  }
});
if(window.VoiceWorld&&VoiceWorld.onState)VoiceWorld.onState(onMicState);
/* Home baad mein render hota hai aur ear button purane icon ke
   saath banta hai — DOM badalte hi asal haalat laga do, poll ka
   intezaar nahi. */
/* v33: observer sirf #screen par, rAF-throttle, aur tabhi jab
   ear button wala node juda ho — har DOM badlaav par poora
   querySelectorAll nahi (hang band). */
if(window.MutationObserver){
  var _earQueued=false,_screen=document.getElementById('screen');
  if(_screen)new MutationObserver(function(muts){
    if(_earQueued)return;
    var hit=false;
    for(var i=0;i<muts.length&&!hit;i++){
      var a=muts[i].addedNodes;
      for(var j=0;j<a.length;j++){
        var n=a[j];
        if(n.nodeType===1&&(n.matches&&n.matches('.sg-ear,.vf-ear,.sg-listen')||
           n.querySelector&&n.querySelector('.sg-ear,.vf-ear,.sg-listen'))){hit=true;break;}
      }
    }
    if(!hit)return;
    _earQueued=true;
    requestAnimationFrame(function(){_earQueued=false;syncEars();});
  }).observe(_screen,{childList:true,subtree:true});
}
syncEars();
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
function say(t){ if(window.World){World.say(t);World.react('wave');} Speech.say(t); }

/* ---- global voice: ek hi handler, screen apna handler set karti hai ---- */
function route(text){
  var t=(text||'').toLowerCase();
  if(/घर|ghar|home/.test(t)){App.nav('home');return true;}
  if(/मंदिर|mandir|ख़ज़ाना|khazana|temple/.test(t)&&App.lastNav.name==='home'){App.nav('temple');return true;}
  if(/किला|kila|castle|हँसी|hansi/.test(t)&&App.lastNav.name==='home'){App.nav('castle');return true;}
  if(/यात्रा|yatra|episode|चलो|chalo/.test(t)&&App.lastNav.name==='home'){App.nav('peakAdventure');return true;}
  return false;
}
function beginListening(){
  if(!micEnabled()||!window.VoiceWorld)return false;
  if(window.World)World.enable();
  if(!voiceBegun){
    voiceBegun=true;
    VoiceWorld.onCommand(function(text){ if(currentHandler&&currentHandler(text))return; route(text); });
  }
  /* Permission bhi recognition hi maangega — alag getUserMedia
     daud nahi. 'listening' sirf recognition ke onstart par hoga,
     aur onState se ear button turant sync hoga. */
  VoiceWorld.start();
  syncEars();
  return isListening();
}
/* return: true sirf tab jab sachmuch sun rahe hon. Permission
   maangte waqt/mana/band par false — caller jhootha daava na kare. */
function startVoice(force){
  if(window.Speech&&Speech.unlock)Speech.unlock();
  if(window.SFX&&SFX.preloadAnimals)SFX.preloadAnimals();
  if(!micEnabled()){
    if(window.VoiceWorld)VoiceWorld.stop(); /* malik 'off' emit karega */
    syncEars();
    return false;
  }
  if(!window.VoiceWorld||!VoiceWorld.supported){ syncEars(); return false; }
  /* Mana ho chuka hai to bina force ke har tap par permission
     prompt dobara nahi — haalat malik se padhi hai, apni copy
     nahi. Ear button/toggle ka tap force ke saath aata hai. */
  var _ms=micState();
  if((_ms==='denied'||_ms==='blocked')&&!force){ syncEars(); return false; }
  started=true;
  return beginListening();
}
function setMicEnabled(on){
  try{localStorage.setItem('laddu-mic-enabled',on?'on':'off');}catch(e){}
  if(!on){
    if(window.VoiceWorld)VoiceWorld.stop();
    if(window.World)World.setListening(false);
    syncEars();
    return false;
  }
  return startVoice(true); /* toggle ka tap hi gesture hai */
}
/* pehla tap kahin bhi = sab chalu, koi Allow text-box bachhe ke saamne nahi */
document.addEventListener('pointerdown',function(){startVoice();},{once:true,capture:true});

/* ---- HOME: sirf tasveerein, koi padhna nahi ---- */
var TILES=[
 ['🗺️','यात्रा! चलो चलो!','peakAdventure','linear-gradient(135deg,#f953c6,#b91d73)'],
 ['🦁','जानवर!','peakAnimals','linear-gradient(135deg,#f7971e,#ffd200)'],
 ['🎤','सुनो और बोलो!','peakBolo','linear-gradient(135deg,#ff416c,#ff4b2b)'],
 ['🌈','रंग!','peakRang','linear-gradient(135deg,#11998e,#38ef7d)'],
 ['🍎','गिनती!','peakGinti','linear-gradient(135deg,#43cea2,#185a9d)'],
 ['🧼','अच्छी आदत!','peakAadat','linear-gradient(135deg,#ee5396,#f6d365)']
];
App.screens.home=function(stage){
  currentHandler=null;
  stage.innerHTML='';
  var wrap=el('div','vf-home');
  var img=el('img','vf-laddu'); img.src='assets/pixar/pose-wave.webp'; img.alt='';
  img.onclick=function(){startVoice();say('नमस्ते दोस्त! मैं लड़्डू! क्या खेलेंगे? बोलो — यात्रा! या कोई तस्वीर छुओ!');};
  var ear=el('button','vf-ear','🎤✕');
  ear.onclick=function(){
    if(!micEnabled()){say('माइक बड़ों की सेटिंग से बंद है। तस्वीर छुओ!');return;}
    startVoice(true); /* ear ka tap hi force hai — mana ke baad bhi */
    var st=micState();
    say(isListening()?'माइक चालू है, सच में सुन रहा हूँ! बोलो, या तस्वीर छुओ!'
      :(st==='denied'||st==='blocked')
        ?'माइक बंद है, छूकर खेलो! बड़ों से कहो, browser की site settings में microphone Allow करें।'
        :'माइक की इजाज़त माँग रहा हूँ। अभी सुन नहीं रहा, तस्वीर छुओ!');
  };
  var grid=el('div','vf-grid');
  TILES.forEach(function(t){
    var b=el('button','vf-tile',t[0]); b.style.background=t[3]; b.setAttribute('aria-label',t[1]);
    b.onclick=function(){startVoice();SFX.ding();say(t[1]);setTimeout(function(){App.nav(t[2]);},1000);};
    grid.append(b);
  });
  var parent=el('button','vf-parent','👨‍👩‍👧'); parent.title='Parents';
  parent.onclick=function(){App.nav('parents');};
  var temple=el('button','vf-temple-card','🏛️💎'); temple.setAttribute('aria-label','Khazana Mandir');
  temple.onclick=function(){startVoice();SFX.ding();say('ख़ज़ाना मंदिर! चलो ख़ज़ाना ढूँढें!');setTimeout(function(){App.nav('temple');},1000);};
  var castle=el('button','vf-castle-card','🏰😆'); castle.setAttribute('aria-label','Hansi Kila');
  castle.onclick=function(){startVoice();SFX.ding();say('हँसी किला! सौ खिलाड़ी, किला जीतेंगे!');setTimeout(function(){App.nav('castle');},1000);};
  wrap.append(img,ear,grid,temple,castle); stage.append(wrap,parent);
  syncEars(); /* bante hi asal haalat, purana icon ek pal bhi nahi */
  if(started) setTimeout(function(){
    say(isListening()?'क्या खेलेंगे? बोलो यात्रा, बोलो ख़ज़ाना मंदिर, या बोलो हँसी किला! या तस्वीर छुओ!'
                     :'क्या खेलेंगे? कोई तस्वीर छुओ!');
  },400);
};

/* ---- EPISODE: Explorer-jaisa LIVE, bina padhe ----
   Laddu bole -> ruke -> sune -> react. Jawab: bolkar YA tasveer chhukar. */
var THEMES=[
 {icon:'🌳',title:'जंगल की सैर',stops:['🌳','🌉','🏕️'],items:['🍎','🌸','🏆']},
 {icon:'🌊',title:'समुद्र किनारे',stops:['🏖️','⛵','🏝️'],items:['🐚','⭐','🏆']},
 {icon:'⛰️',title:'पहाड़ की चोटी',stops:['🌲','🌈','⛰️'],items:['🍓','🎈','🏆']},
 {icon:'🏡',title:'गाँव की सुबह',stops:['🌾','🛖','🎪'],items:['🥭','🪁','🏆']},
 {icon:'🌧️',title:'बारिश का मज़ा',stops:['☁️','🌈','🏠'],items:['☂️','🌸','🏆']},
 {icon:'🌙',title:'तारों की रात',stops:['🌙','⭐','🚀'],items:['🌟','🍪','🏆']},
 {icon:'🌸',title:'फूलों का बगीचा',stops:['🌻','🦋','🏰'],items:['🍎','🌷','🏆']},
 {icon:'❄️',title:'बर्फ़ का खेल',stops:['⛄','🛷','🏔️'],items:['🧣','☕','🏆']}
];
var COLORS=[['लाल','#ff3b30','red'],['नीला','#0a84ff','blue'],['पीला','#ffd60a','yellow'],['हरा','#30d158','green'],['गुलाबी','#ff6482','pink'],['नारंगी','#ff9500','orange']];
var HABITS=[
 ['🧼','हाथ धोना','खाना खाने से पहले क्या करना चाहिए? बोलो — हाथ धोना! या साबुन छुओ!',['हाथ धो','haath','wash'],'हाथों पर गंदगी होती है, धोने से बीमारी नहीं होती'],
 ['🪥','ब्रश करना','सुबह दाँतों के लिए क्या करते हैं? बोलो — ब्रश! या ब्रश छुओ!',['ब्रश','brush'],'ब्रश से दाँत साफ़ और मज़बूत रहते हैं'],
 ['🙏','धन्यवाद','कोई कुछ दे तो क्या बोलते हैं? बोलो — धन्यवाद!',['धन्यवाद','dhanyavaad','thank'],'धन्यवाद बोलने से सब खुश होते हैं'],
 ['👋','नमस्ते','दादा-दादी आएँ तो क्या बोलते हैं? बोलो — नमस्ते!',['नमस्ते','namaste'],'बड़ों को नमस्ते करना अच्छी आदत है']
];
var NUM=['शून्य','एक','दो','तीन','चार','पाँच'];
function epNo(){try{var n=parseInt(localStorage.getItem('laddu-episode')||'0',10)+1;localStorage.setItem('laddu-episode',String(n));return n;}catch(e){return 1;}}

App.screens.peakAdventure=function(stage){
  stage.innerHTML=''; startVoice();
  if(window.World)World.enable();
  var ep=epNo(), theme=THEMES[(ep-1)%THEMES.length];
  var a=pick(ANIMALS,1)[0], color=COLORS[(Math.random()*COLORS.length)|0],
      habit=HABITS[(Math.random()*HABITS.length)|0], countN=2+((Math.random()*3)|0);
  var tasks=shuffle([
    {kind:'animal',a:a},
    {kind:Math.random()<0.5?'color':'count'},
    {kind:'habit'}
  ]);
  var step=0,tries=0,alive=true,waiting=false;
  var scene=el('div','vf-scene');
  var exit=el('button','vf-exit','🏡'); exit.onclick=function(){alive=false;currentHandler=null;App.nav('home');};
  var map=el('div','vf-map'), hero=el('div','vf-hero'), ear=el('div','vf-ear','👂'),
      choices=el('div','vf-choices'), bag=el('div','vf-bag','🎒');
  bag.onclick=function(){drawMap();
    say(step>0?'झोले में है — '+theme.items.slice(0,step).join(', ')+'!'
             :'झोला अभी खाली है! खेलकर चीज़ें रखेंगे!');};
  scene.append(exit,map,hero,choices,ear,bag); stage.append(scene);
  var watch=setInterval(function(){if(!document.body.contains(scene)){clearInterval(watch);alive=false;currentHandler=null;}},800);
  function drawMap(){
    map.innerHTML=theme.stops.map(function(s,i){return '<span class="'+(i<step?'done':i===step?'now':'')+'">'+s+'</span>';}).join('<span>➖</span>');
    bag.textContent='🎒 '+theme.items.slice(0,step).join(' ');
  }
  function choiceBtn(html,isRight,onWrong){
    var b=el('button','vf-choice',html); if(isRight)b.dataset.right='1';
    b.onclick=function(){ if(!waiting)return; if(isRight)win(); else wrong(b,onWrong); };
    return b;
  }
  function ask(){
    if(!alive)return; drawMap(); tries=0; choices.innerHTML='';
    if(step>=tasks.length)return finale();
    var t=tasks[step]; waiting=false;
    say('चलो चलो! मेरे साथ बोलो — चलो चलो!');
    setTimeout(function(){
      if(!alive)return; waiting=true;
      if(t.kind==='animal'){
        hero.innerHTML=a.img?'<img src="'+a.img+'" alt=""/>':'<span>'+a.e+'</span>';
        var opts=shuffle([a].concat(pick(ANIMALS.filter(function(x){return x!==a;}),2)));
        opts.forEach(function(o){choices.append(choiceBtn(o.img?'<img src="'+o.img+'" alt=""/>':o.e,o===a,o.hi));});
        say(isListening()?'देखो देखो! ये कौन है? नाम बोलो, या सही तस्वीर छुओ! मैं सुन रहा हूँ!':'देखो देखो! ये कौन है? सही तस्वीर छुओ!');
        setTimeout(function(){if(alive&&waiting)playAnimal(a);},3600);
      }else if(t.kind==='color'){
        hero.innerHTML='🎨';
        shuffle([color].concat(pick(COLORS.filter(function(c){return c!==color;}),2))).forEach(function(c){
          var b=choiceBtn('●',c===color,c[0]); b.style.color=c[1]; b.style.fontSize='min(20vw,130px)'; choices.append(b);
        });
        say('रास्ता खोलने के लिए '+color[0]+' रंग छुओ! या बोलो — '+color[0]+'!');
      }else if(t.kind==='count'){
        hero.innerHTML='🍎'.repeat(countN);
        shuffle([countN,countN+1,Math.max(1,countN-1)]).forEach(function(n){
          choices.append(choiceBtn('🍎'.repeat(n),n===countN,NUM[n]));
        });
        say('गिनो गिनो! कितने सेब हैं? बोलो, या उतने सेब वाली तस्वीर छुओ!');
      }else{
        hero.innerHTML=habit[0];
        shuffle([habit].concat(pick(HABITS.filter(function(h){return h!==habit;}),2))).forEach(function(h){
          choices.append(choiceBtn(h[0],h===habit,h[1]));
        });
        say(habit[2]);
      }
    },2600);
  }
  function rightText(){
    var t=tasks[step];
    if(t.kind==='animal')return a.hi+'! '+a.fact;
    if(t.kind==='color')return color[0]+' रंग! रास्ता खुल गया!';
    if(t.kind==='count')return NUM[countN]+' सेब हैं!';
    return habit[1]+'! '+habit[4]+'!';
  }
  function whyText(said){
    var t=tasks[step];
    if(t.kind==='animal')return 'ये '+said+' है, पर हमें '+a.hi+' चाहिए, क्योंकि इसकी बोली '+a.boli+' होती है। मेरे साथ बोलो — '+a.hi+'!';
    if(t.kind==='color')return 'ये '+said+' है, पर रास्ता '+color[0]+' रंग से खुलेगा। मेरे साथ बोलो — '+color[0]+'!';
    if(t.kind==='count')return 'मेरे साथ गिनो — '+NUM.slice(1,countN+1).join(', ')+'! कुल '+NUM[countN]+' हैं। बोलो '+NUM[countN]+'!';
    return 'सही है '+habit[1]+', क्योंकि '+habit[4]+'। मेरे साथ बोलो — '+habit[1]+'!';
  }
  function wrong(btn,said){
    tries++; if(btn){btn.classList.remove('wrong');void btn.offsetWidth;btn.classList.add('wrong');}
    if(window.World)World.react('think');
    say('कोई बात नहीं! '+whyText(said||'वो')+' वही कदम फिर करो, तुम कर सकते हो!');
    if(tries>=2){ /* ishara chamke, bachha atke nahi */
      var kids=choices.children;
      for(var i=0;i<kids.length;i++) if(kids[i].dataset&&kids[i].dataset.right) kids[i].classList.add('hint');
      setTimeout(function(){ if(alive&&waiting){ var t=tasks[step];
        if(t.kind==='animal')playAnimal(a);
        say('इशारा सुनो! '+(t.kind==='animal'?a.boli+'!':rightText())); } },4200);
    }
  }
  function win(){
    if(!waiting)return; waiting=false;
    SFX.jingle(); FX.rain(); if(window.World)World.react('jump');
    say('शाबाश! '+rightText()+' झोले में रख लिया!');
    step++; drawMap();
    setTimeout(ask,4200);
  }
  function finale(){
    drawMap(); hero.innerHTML='🏆🎉'; choices.innerHTML='';
    var again=el('button','vf-choice','🗺️'); again.onclick=function(){App.nav('peakAdventure');};
    var home=el('button','vf-choice','🏡'); home.onclick=function(){App.nav('home');};
    choices.append(again,home);
    SFX.jingle(); FX.rain();
    say(isListening()?'हुर्रे! यात्रा पूरी! तुम मेरे सबसे अच्छे दोस्त हो! फिर खेलना है तो बोलो — नया खेल! या नक्शा छुओ!':'हुर्रे! यात्रा पूरी! तुम मेरे सबसे अच्छे दोस्त हो! फिर खेलना है तो नक्शा छुओ!');
    State.recordStars('yatra',3); State.award('yatra');
    waiting=true;
  }
  currentHandler=function(text){
    if(!alive)return false;
    var t=text.toLowerCase();
    if(step>=tasks.length){
      if(/नया|फिर|खेल|naya|again/.test(t)){App.nav('peakAdventure');return true;}
      return false;
    }
    if(!waiting)return true; /* Laddu bol raha hai, bachha ruke */
    var task=tasks[step], ok=false;
    if(task.kind==='animal')ok=a.alias.some(function(al){return t.indexOf(al.toLowerCase())!==-1;});
    else if(task.kind==='color')ok=t.indexOf(color[0])!==-1||t.indexOf(color[2])!==-1;
    else if(task.kind==='count')ok=t.indexOf(NUM[countN])!==-1||t.indexOf(String(countN))!==-1;
    else ok=habit[3].some(function(k){return t.indexOf(k.toLowerCase())!==-1;});
    if(ok)win(); else if(t.length>1)wrong(null,text);
    return true;
  };
  drawMap();
  hero.innerHTML='<img src="assets/pixar/pose-wave.webp" alt=""/>';
  say('नमस्ते दोस्त! मैं हूँ लड़्डू! आज '+theme.title+'! मेरे साथ चलो! बोलो — चलो चलो!');
  setTimeout(ask,5200);
};


/* ---- menus bhi bina padhe: badi tasveer, Laddu options BOLEGA ---- */
function picMenu(stage,items,intro){
  stage.innerHTML='';
  var back=el('button','vf-exit','🏡'); back.onclick=function(){App.nav('home');};
  var wrap=el('div','vf-home'); var grid=el('div','vf-grid');
  items.forEach(function(it){
    var b=el('button','vf-tile',it[0]); b.style.background=it[3]||'linear-gradient(135deg,#ffd166,#ff8fab)';
    b.onclick=function(){startVoice();SFX.ding();say(it[1]);setTimeout(function(){App.nav(it[2],it[4]);},900);};
    grid.append(b);
  });
  wrap.append(grid); stage.append(back,wrap);
  setTimeout(function(){say(intro+' '+items.map(function(i){return i[1];}).join(' ')+' तस्वीर छुओ!');},350);
}
App.screens.peak=function(stage){picMenu(stage,[
 ['🗺️','यात्रा!','peakAdventure'],['🦁','जानवर!','peakAnimals'],['🎤','सुनो बोलो!','peakBolo'],
 ['🌈','रंग!','peakRang'],['🍎','गिनती!','peakGinti'],['🧼','अच्छी आदत!','peakAadat'],
 ['🏛️','ख़ज़ाना मंदिर!','temple'],['🏰','हँसी किला!','castle'],['🧠','याद खेल!','peakYaad'],['🌍','जादुई दुनिया!','peakWorld'],['🏡','घर!','home']
],'क्या खेलोगे?');};
App.screens.peakBolo=function(stage){picMenu(stage,[
 ['👂','बोली सुनो, जानवर पहचानो!','peakListen'],['🎤','तस्वीर देखो, नाम बोलो!','peakSpeak'],['🏡','घर!','home']
],'सुनो बोलो!');};
App.screens.peakGinti=function(stage){picMenu(stage,[
 ['🍎','छू छूकर गिनो!','peakCount'],['❓','कितने हैं बताओ!','peakHowMany'],['🏡','घर!','home']
],'गिनती खेल!');};
App.screens.peakYaad=function(stage){picMenu(stage,[
 ['👀','देखो और याद करो!','peakYaad1'],['🃏','जोड़ी मिलाओ!','peakYaad2'],['🏡','घर!','home']
],'याद खेल!');};

/* baaki peak screens: awaaz pehle se hai, text CSS se chhupa.
   Screen badle to purana episode handler band. */
/* ---- bado ki setting: mic on/off ----
   Parents gate aur settings screen is file mein nahi hai
   (scene-games/all-world ki parentsScreen) — yahan se koi panel
   gate ke bahar nahi joda jata, warna bachha bina jawab diye
   setting badal lega. Yahan sirf haalat ka imaandaar text hai,
   jo malik VoiceWorld se padha jata hai. */
function micStateText(){
  var map={off:'माइक बंद है (बड़ों की सेटिंग)। बच्चा तस्वीर छूकर खेलेगा, इजाज़त नहीं माँगी जाएगी।',
    unsupported:'इस ब्राउज़र में बोलकर खेलना नहीं चलता। बच्चा तस्वीर छूकर खेलेगा।',
    idle:'माइक चालू रखा है, पर इजाज़त अभी नहीं माँगी गई। पहली छुअन पर browser इजाज़त माँगेगा।',
    asking:'माइक की इजाज़त माँगी जा रही है…',
    granted:'माइक की इजाज़त मिल गई है। बोलना तभी सुना जाएगा जब माइक सचमुच चालू हो।',
    listening:'माइक चालू है और सचमुच सुन रहा है।',
    denied:'माइक बंद है — इजाज़त नहीं मिली, बच्चा छूकर खेलेगा। चालू करने के लिए: browser के address bar के 🔒 (या ⋮ मेनू → Settings → Site settings) में Microphone → Allow करें, फिर पेज फिर खोलें।',
    blocked:'माइक बंद है — browser ने रोक रखा है, बच्चा छूकर खेलेगा। चालू करने के लिए: browser के address bar के 🔒 (या ⋮ मेनू → Settings → Site settings) में Microphone → Allow करें, फिर पेज फिर खोलें।',
    error:'माइक में गड़बड़ हुई। बच्चा तस्वीर छूकर खेलेगा।'};
  return map[micState()]||map.idle;
}
var origNav=App.nav.bind(App);
App.nav=function(name,arg){
  if(name!=='peakAdventure')currentHandler=null;
  origNav(name,arg);
  /* parents gate ke bina mic setting kahin nahi judti */
};
window.VoiceFirst={start:startVoice,tiles:TILES,
  micState:micState,syncEars:syncEars,
  isListening:isListening,
  micEnabled:micEnabled,setMicEnabled:setMicEnabled,micStateText:micStateText};
window.LadduMic=window.VoiceFirst;
})();
