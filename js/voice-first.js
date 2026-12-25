/* v6 VOICE-FIRST — 3 saal ka bachha PADH nahi sakta.
   Har screen: Laddu BOLEGA (hamesha Hindi awaaz), bachha SUNEGA,
   bolega ya tasveer CHHUEGA. Text sirf parents ke liye chhota.
   Mic imaandaar: bado ki setting localStorage 'laddu-mic-enabled'
   ('off' = mic kabhi nahi, permission bhi nahi maangenge).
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
var started=false, micGranted=false, voiceBegun=false, currentHandler=null;
/* mic haalat: off|unsupported|idle|asking|granted|listening|denied */
var micState='idle', micDeniedKnown=false, earEl=null;
function micEnabled(){ try{var v=localStorage.getItem('laddu-mic-enabled');return v!=='off'&&v!=='0';}catch(e){return true;} }
function setMicState(st){
  micState=st;
  try{window.__ladduMicState=st;}catch(e){}
  updateEar(); refreshParentsPanel();
}
function isListening(){
  return micState==='listening'&&!!(window.VoiceWorld&&VoiceWorld.isListening&&VoiceWorld.isListening());
}
function updateEar(){
  if(!earEl||!document.body.contains(earEl))return;
  var map={listening:['👂🎤','माइक चालू है, मैं सुन रहा हूँ'],
    asking:['⏳🎤','माइक की इजाज़त माँगी जा रही है'],
    granted:['🎤','माइक की इजाज़त मिल गई है'],
    denied:['🚫🎤','माइक की इजाज़त नहीं मिली, तस्वीर छुओ'],
    off:['🚫🎤','माइक बड़ों की सेटिंग से बंद है, तस्वीर छुओ'],
    unsupported:['🚫🎤','इसमें बोलकर खेलना नहीं चलता, तस्वीर छुओ'],
    idle:['👂🎤','माइक चालू करने के लिए छुओ']};
  var m=map[micState]||map.idle;
  earEl.textContent=m[0]; earEl.title=m[1]; earEl.setAttribute('aria-label',m[1]);
}
if(window.VoiceWorld&&VoiceWorld.onState){
  VoiceWorld.onState(function(st){
    /* recognition ki asal haalat hi antim sach hai */
    if(st==='listening'){micGranted=true;setMicState('listening');}
    else if(micState==='listening'||st==='denied'||st==='off'||st==='unsupported')setMicState(st);
    else if(st==='granted'&&micGranted&&micState!=='asking')setMicState('granted');
  });
}
setMicState(!micEnabled()?'off':(window.VoiceWorld&&!VoiceWorld.supported)?'unsupported':'idle');
/* browser permission pehle se mili/mana hai to bina maange jaan lo */
try{
  if(navigator.permissions&&navigator.permissions.query){
    navigator.permissions.query({name:'microphone'}).then(function(ps){
      var apply=function(){
        if(!micEnabled())return;
        if(ps.state==='granted'){micGranted=true;micDeniedKnown=false;if(micState==='idle')setMicState('granted');}
        else if(ps.state==='denied'){micGranted=false;micDeniedKnown=true;setMicState('denied');}
      };
      apply(); ps.onchange=apply;
    }).catch(function(){});
  }
}catch(e){}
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
  if(!micEnabled()||!micGranted)return false;
  if(window.World)World.enable();
  if(window.VoiceWorld){
    if(!voiceBegun){
      voiceBegun=true;
      VoiceWorld.onCommand(function(text){ if(currentHandler&&currentHandler(text))return; route(text); });
    }
    VoiceWorld.start(); /* ring/state onstart par hi 'listening' hoga */
  }
  return isListening();
}
/* return: true sirf tab jab sachmuch sun rahe hon. Permission
   maangte waqt/mana/band par false — caller jhootha daava na kare. */
function startVoice(force){
  if(window.Speech&&Speech.unlock)Speech.unlock();
  if(window.SFX&&SFX.preloadAnimals)SFX.preloadAnimals();
  if(!micEnabled()){ setMicState('off'); return false; }
  if(window.VoiceWorld&&!VoiceWorld.supported){ setMicState('unsupported'); return false; }
  if(micGranted){ started=true; return beginListening(); }
  if(micState==='asking')return false;
  if(micDeniedKnown&&!force){ setMicState('denied'); return false; }
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){
    setMicState('unsupported'); return false;
  }
  started=true;
  setMicState('asking');
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    st.getTracks().forEach(function(x){x.stop();});
    micGranted=true; micDeniedKnown=false;
    setMicState('granted');
    beginListening();
  }).catch(function(){
    micGranted=false; micDeniedKnown=true;
    setMicState('denied');
    if(window.World)World.setListening(false);
    say('माइक की इजाज़त नहीं मिली। कोई बात नहीं, तस्वीर छुओ!');
  });
  return false; /* abhi sirf izaazat maangi gayi hai, sunna shuru nahi */
}
function setMicEnabled(on){
  try{localStorage.setItem('laddu-mic-enabled',on?'on':'off');}catch(e){}
  if(!on){
    if(window.VoiceWorld)VoiceWorld.stop();
    if(window.World)World.setListening(false);
    setMicState('off');
    return false;
  }
  micDeniedKnown=false;
  setMicState(micGranted?'granted':'idle');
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
  var img=el('img','vf-laddu'); img.src='assets/characters/laddu.jpg'; img.alt='';
  img.onclick=function(){startVoice();say('नमस्ते दोस्त! मैं लड़्डू! क्या खेलेंगे? बोलो — यात्रा! या कोई तस्वीर छुओ!');};
  var ear=el('div','vf-ear','👂🎤'); earEl=ear; updateEar();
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
  if(started) setTimeout(function(){
    say(isListening()?'क्या खेलेंगे? बोलो यात्रा, बोलो ख़ज़ाना मंदिर, या बोलो हँसी किला! या तस्वीर छुओ!'
                     :'क्या खेलेंगे? कोई तस्वीर छुओ!');
  },400);
};

/* ---- EPISODE: Dora-jaisa LIVE, bina padhe ----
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
    State.recordStars('peak-yaad',3); State.award('peak-yaad');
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
  hero.innerHTML='<img src="assets/characters/laddu.jpg" alt=""/>';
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
/* ---- bado ki setting: mic on/off (parents screen par) ----
   Parents screen kisi bhi file se bane, nav ke baad ye panel
   jud jata hai. Setting localStorage mein rehti hai. */
var parentsPanel=null;
function micStateText(){
  var map={off:'माइक बंद है (बड़ों की सेटिंग)। बच्चा तस्वीर छूकर खेलेगा, इजाज़त नहीं माँगी जाएगी।',
    unsupported:'इस ब्राउज़र में बोलकर खेलना नहीं चलता। बच्चा तस्वीर छूकर खेलेगा।',
    idle:'माइक चालू रखा है, पर इजाज़त अभी नहीं माँगी गई। पहली छुअन पर browser इजाज़त माँगेगा।',
    asking:'माइक की इजाज़त माँगी जा रही है…',
    granted:'माइक की इजाज़त मिल गई है। बोलना तभी सुना जाएगा जब माइक सचमुच चालू हो।',
    listening:'माइक चालू है और सचमुच सुन रहा है।',
    denied:'माइक की इजाज़त नहीं मिली। बच्चा तस्वीर छूकर खेलेगा। इजाज़त browser की सेटिंग से भी दी जा सकती है।'};
  return map[micState]||map.idle;
}
function refreshParentsPanel(){
  if(!parentsPanel||!document.body.contains(parentsPanel))return;
  var st=parentsPanel.querySelector('.vf-mic-state');
  var btn=parentsPanel.querySelector('.vf-mic-toggle');
  if(st)st.textContent=micStateText();
  if(btn)btn.textContent=micEnabled()?'🎤 माइक: चालू है — बंद करें':'🎤 माइक: बंद है — चालू करें';
}
function injectParentsPanel(){
  if(!App.screen||App.lastNav.name!=='parents')return;
  if(App.screen.querySelector('.vf-mic-panel')){parentsPanel=App.screen.querySelector('.vf-mic-panel');refreshParentsPanel();return;}
  var panel=el('div','vf-mic-panel');
  panel.style.cssText='margin:16px auto;max-width:560px;background:#fff;border-radius:16px;padding:16px;box-shadow:0 4px 16px rgba(0,0,0,.12);text-align:center;font-size:17px;line-height:1.5;color:#37474f;position:relative;z-index:60';
  var h=el('h3','','🎤 माइक सेटिंग (बड़ों के लिए)');
  var st=el('p','vf-mic-state','');
  var btn=el('button','vf-mic-toggle','');
  btn.style.cssText='font-size:18px;font-weight:700;padding:12px 20px;border-radius:999px;border:0;background:#ff7043;color:#fff;cursor:pointer';
  btn.onclick=function(){ setMicEnabled(!micEnabled()); refreshParentsPanel();
    setTimeout(refreshParentsPanel,900); };
  var note=el('p','','बंद करने पर माइक तुरंत रुक जाता है और फिर इजाज़त भी नहीं माँगी जाती। चालू करने पर browser इजाज़त माँग सकता है।');
  panel.append(h,st,btn,note);
  App.screen.append(panel);
  parentsPanel=panel;
  refreshParentsPanel();
}
var origNav=App.nav.bind(App);
App.nav=function(name,arg){
  if(name!=='peakAdventure')currentHandler=null;
  origNav(name,arg);
  /* parents gate ke bina mic setting kahin nahi judti */
};
window.VoiceFirst={start:startVoice,tiles:TILES,
  micState:function(){return micState;},
  isListening:isListening,
  micEnabled:micEnabled,setMicEnabled:setMicEnabled,micStateText:micStateText};
window.LadduMic=window.VoiceFirst;
})();
