/* v5 VOICE-FIRST — 3 saal ka bachha PADH nahi sakta.
   Har screen: Laddu BOLEGA, bachha SUNEGA, bolega ya tasveer CHHUEGA.
   Text sirf parents ke liye chhota. Pehla tap = speaker+mic Allow,
   uske baad mic always open (VoiceWorld continuous). */
(function(){
'use strict';
document.body.classList.add('vf');
var ANIMALS=window.PeakAnimals||[], playAnimal=window.PeakPlayAnimal||function(){};
var started=false, currentHandler=null;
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
  if(App.lastNav.name==='home'){
    if(/जानवर|jaanwar|animal/.test(t)){App.nav('peakAnimals');return true;}
    if(/रंग|rang|color/.test(t)){App.nav('peakRang');return true;}
    if(/गिनती|ginti|count/.test(t)){App.nav('peakGinti');return true;}
    if(/आदत|aadat|हाथ|ब्रश/.test(t)){App.nav('peakAadat');return true;}
    if(/गाना|gaana|music|नाच/.test(t)){App.nav('peakBolo');return true;}
    if(/याद|yaad/.test(t)){App.nav('peakYaad');return true;}
  }
  return false;
}
function startVoice(){
  if(started)return; started=true;
  if(window.Speech&&Speech.unlock)Speech.unlock();
  var begin=function(){
    if(window.VoiceWorld){VoiceWorld.onCommand(function(text){ if(currentHandler&&currentHandler(text))return; route(text); });VoiceWorld.start();}
    if(window.World){World.enable();World.setListening(true);}
  };
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){st.getTracks().forEach(function(x){x.stop();});begin();}).catch(begin);
  }else begin();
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
  var ear=el('div','vf-ear','👂🎤');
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
  if(started) setTimeout(function(){say('क्या खेलेंगे? बोलो यात्रा, बोलो ख़ज़ाना मंदिर, या बोलो हँसी किला! या तस्वीर छुओ!');},400);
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
        say('देखो देखो! ये कौन है? नाम बोलो, या सही तस्वीर छुओ! मैं सुन रहा हूँ!');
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
    say('हुर्रे! यात्रा पूरी! तुम मेरे सबसे अच्छे दोस्त हो! फिर खेलना है तो बोलो — नया episode! या नक्शा छुओ!');
    State.recordStars('peak-yaad',3); State.award('peak-yaad');
    waiting=true;
  }
  currentHandler=function(text){
    if(!alive)return false;
    var t=text.toLowerCase();
    if(step>=tasks.length){
      if(/नया|फिर|episode|naya|again/.test(t)){App.nav('peakAdventure');return true;}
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
  setTimeout(function(){say(intro+' '+items.map(function(i){return i[1];}).join(' ')+' Tasveer chhuo!');},350);
}
App.screens.peak=function(stage){picMenu(stage,[
 ['🗺️','Yatra!','peakAdventure'],['🦁','Jaanwar!','peakAnimals'],['🎤','Suno bolo!','peakBolo'],
 ['🌈','Rang!','peakRang'],['🍎','Ginti!','peakGinti'],['🧼','Achhi aadat!','peakAadat'],
 ['🏛️','Khazana Mandir!','temple'],['🏰','Hansi Kila!','castle'],['🧠','Yaad khel!','peakYaad'],['🌍','Jaadui duniya!','peakWorld'],['🏡','Ghar!','home']
],'Kya kheloge?');};
App.screens.peakBolo=function(stage){picMenu(stage,[
 ['👂','Boli suno, jaanwar pehchano!','peakListen'],['🎤','Tasveer dekho, naam bolo!','peakSpeak'],['🏡','Ghar!','home']
],'Suno bolo!');};
App.screens.peakGinti=function(stage){picMenu(stage,[
 ['🍎','Chhu chhukar gino!','peakCount'],['❓','Kitne hain batao!','peakHowMany'],['🏡','Ghar!','home']
],'Ginti khel!');};
App.screens.peakYaad=function(stage){picMenu(stage,[
 ['👀','Dekho aur yaad karo!','peakYaad1'],['🃏','Jodi milao!','peakYaad2'],['🏡','Ghar!','home']
],'Yaad khel!');};

/* baaki peak screens: awaaz pehle se hai, text CSS se chhupa.
   Screen badle to purana episode handler band. */
var origNav=App.nav.bind(App);
App.nav=function(name,arg){ if(name!=='peakAdventure')currentHandler=null; origNav(name,arg); };
window.VoiceFirst={start:startVoice,tiles:TILES};
})();
