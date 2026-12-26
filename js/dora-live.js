/* =========================================================
   v6 LIVE EPISODE — Explorer-format mechanics, original Laddu.
   Camera ki taraf seedha baat, saathi Chunnu react/point,
   prompt -> PAUSE ruk kar sunna -> shabashi + poora jawab
   dohrana, 3 padaav map gaana + baar baar recap, jhola se
   4 cheezon mein chunna, transition gaane, triple repetition,
   har step participation, aakhir favourite part + celebration.
   Bina padhe: awaaz + badi tasveer. Galat: kyun + wahi step.
   ========================================================= */
(function(){
'use strict';
var ANIMALS=window.PeakAnimals||[], playAnimal=window.PeakPlayAnimal||function(){};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
var THEMES=[
 {icon:'🌳',title:'जंगल की सैर',stops:[['🌳','बड़ा पेड़'],['🌉','लकड़ी का पुल'],['🏕️','जंगल का घर']],items:['🍎','🌸','🏆']},
 {icon:'🌊',title:'समुद्र किनारे',stops:[['🏖️','रेत का किनारा'],['⛵','छोटी नाव'],['🏝️','ख़ज़ाना द्वीप']],items:['🐚','⭐','🏆']},
 {icon:'⛰️',title:'पहाड़ की चोटी',stops:[['🌲','देवदार वन'],['🌈','इंद्रधनुष पुल'],['⛰️','पहाड़ की चोटी']],items:['🍓','🎈','🏆']},
 {icon:'🏡',title:'गाँव की सुबह',stops:[['🌾','हरा खेत'],['🛖','मिट्टी का घर'],['🎪','गाँव का मेला']],items:['🥭','🪁','🏆']},
 {icon:'🌧️',title:'बारिश का मज़ा',stops:[['☁️','काला बादल'],['🌈','इंद्रधनुष'],['🏠','गरम घर']],items:['☂️','🌸','🏆']},
 {icon:'🌙',title:'तारों की रात',stops:[['🌙','चाँद'],['⭐','चमकता तारा'],['🚀','छोटा रॉकेट']],items:['🌟','🍪','🏆']},
 {icon:'🌸',title:'फूलों का बगीचा',stops:[['🌻','सूरजमुखी'],['🦋','तितली घर'],['🏰','खिलौना किला']],items:['🍎','🌷','🏆']},
 {icon:'❄️',title:'बर्फ़ का खेल',stops:[['⛄','बर्फ़ का आदमी'],['🛷','बर्फ़ की स्लेज'],['🏔️','बर्फ़ का घर']],items:['🧣','☕','🏆']}
];
var TOOLS=[
 {q:'अरे! बारिश आ रही है! झोले से क्या निकालें? बोलो — छाता! या छाता छुओ!',right:['☂️','छाता',['छाता','chhata','umbrella']],wrong:[['🧣','मफ़लर'],['🍎','सेब'],['🎈','गुब्बारा']],why:'छाता बारिश से बचाता है'},
 {q:'अँधेरा हो गया! झोले से क्या निकालें? बोलो — टॉर्च! या टॉर्च छुओ!',right:['🔦','टॉर्च',['टॉर्च','torch']],wrong:[['🍪','बिस्कुट'],['🌸','फूल'],['🧦','मोज़े']],why:'टॉर्च अँधेरे में रोशनी करती है'},
 {q:'नदी पार करनी है, पानी गहरा है! झोले से क्या निकालें? बोलो — नाव! या नाव छुओ!',right:['⛵','नाव',['नाव','naav','boat']],wrong:[['🚲','साइकिल'],['🍎','सेब'],['🎩','टोपी']],why:'नाव पानी पर तैरती है'},
 {q:'ऊँचे पेड़ पर चढ़ना है! झोले से क्या निकालें? बोलो — रस्सी! या रस्सी छुओ!',right:['🪢','रस्सी',['रस्सी','rassi','rope']],wrong:[['☂️','छाता'],['🍓','स्ट्रॉबेरी'],['🎈','गुब्बारा']],why:'रस्सी पकड़कर ऊपर चढ़ सकते हैं'},
 {q:'भूख लगी है! झोले से क्या निकालें? बोलो — सेब! या सेब छुओ!',right:['🍎','सेब',['सेब','seb','apple']],wrong:[['🔦','टॉर्च'],['🧣','मफ़लर'],['🪢','रस्सी']],why:'सेब खाने से भूख मिटती है'}
];
var HABITS=[
 ['🧼','हाथ धोना','खाना खाने से पहले क्या करना चाहिए? बोलो — हाथ धोना! या साबुन छुओ!',['हाथ धो','haath','wash'],'हाथों पर गंदगी होती है, धोने से बीमारी नहीं होती'],
 ['🪥','ब्रश करना','सुबह दाँतों के लिए क्या करते हैं? बोलो — ब्रश! या ब्रश छुओ!',['ब्रश','brush'],'ब्रश से दाँत साफ़ और मज़बूत रहते हैं'],
 ['🙏','धन्यवाद','कोई कुछ दे तो क्या बोलते हैं? बोलो — धन्यवाद!',['धन्यवाद','dhanyavaad','thank'],'धन्यवाद बोलने से सब खुश होते हैं'],
 ['👋','नमस्ते','दादा-दादी आएँ तो क्या बोलते हैं? बोलो — नमस्ते!',['नमस्ते','namaste'],'बड़ों को नमस्ते करना अच्छी आदत है']
];
var COLORS=[['लाल','#ff3b30','red'],['नीला','#0a84ff','blue'],['पीला','#ffd60a','yellow'],['हरा','#30d158','green'],['गुलाबी','#ff6482','pink'],['नारंगी','#ff9500','orange']];
var NUM=['शून्य','एक','दो','तीन','चार','पाँच'];
function epNo(){try{var n=parseInt(localStorage.getItem('laddu-episode')||'0',10)+1;localStorage.setItem('laddu-episode',String(n));return n;}catch(e){return 1;}}

App.screens.peakAdventure=function(stage){
  stage.innerHTML='';
  if(window.VoiceFirst)VoiceFirst.start();
  if(window.World)World.enable();
  var ep=epNo(), theme=THEMES[(ep-1)%THEMES.length];
  var a=pick(ANIMALS,1)[0], tool=TOOLS[(Math.random()*TOOLS.length)|0],
      habit=HABITS[(Math.random()*HABITS.length)|0], color=COLORS[(Math.random()*COLORS.length)|0],
      countN=2+((Math.random()*3)|0), learnKind=Math.random()<0.5?'color':'count';
  var alive=true, step=0, tries=0, waiting=null, reprompt=null, unsub=null;
  var scene=el('div','dl-scene');
  var exit=el('button','vf-exit','🏡');
  var map=el('div','dl-map'), stageRow=el('div','dl-stage'),
      laddu=el('div','dl-laddu','<img src="assets/pixar/pose-wave.webp" alt=""/>'),
      hero=el('div','dl-hero'),
      chunnu=el('div','dl-chunnu','<span class="point">👉</span><img src="assets/characters/squirrel.png" alt="" onerror="this.outerHTML=\'<span style=&quot;font-size:110px&quot;>🐿️</span>\'"/>'),
      ear=el('div','dl-ear','👂'), choices=el('div','dl-choices'), bag=el('div','dl-bag','🎒');
  stageRow.append(laddu,hero,chunnu);
  scene.append(exit,map,stageRow,ear,choices,bag); stage.append(scene);
  exit.onclick=function(){cleanup();App.nav('home');};
  var watch=setInterval(function(){if(!document.body.contains(scene)){clearInterval(watch);cleanup();}},800);
  function cleanup(){alive=false;waiting=null;clearTimeout(reprompt);
    if(unsub){unsub();unsub=null;} Speech.stop();}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  /* Laddu camera ki taraf bole, Chunnu react kare. onend par aage,
     TTS atke to samay-andaza fallback — khel kabhi nahi rukega. */
  function say(text,pitch){
    return new Promise(function(res){
      if(!alive)return res();
      laddu.classList.add('talking');
      var done=false, est=Math.min(9000,1400+text.length*95);
      var fin=function(){if(done)return;done=true;laddu.classList.remove('talking');res();};
      setTimeout(fin,est);
      Speech.say(text,{pitch:pitch||1.15,onend:function(){setTimeout(fin,250);}});
    });
  }
  function chunnuSay(text){ /* saathi ki alag awaaz */
    chunnu.classList.add('react'); setTimeout(function(){chunnu.classList.remove('react');},1000);
    return say(text,1.6);
  }
  function drawMap(){
    map.innerHTML=theme.stops.map(function(s,i){
      return '<span class="'+(i<step?'done':i===step?'now':'')+'">'+s[0]+'</span>';
    }).join('<span class="path">➖➖</span>');
    bag.textContent='🎒 '+theme.items.slice(0,step).join(' ');
  }
  function showHero(html,march){
    hero.innerHTML=html; hero.classList.remove('pop','march'); void hero.offsetWidth;
    hero.classList.add(march?'march':'pop');
  }
  /* PAUSE: ruk kar sunna. Jawab bolkar YA tasveer chhukar.
     14 sec chup rahe to pyaar se dobara puche, fail kabhi nahi. */
  function listen(check,onWrong,reask){
    return new Promise(function(res){
      tries=0;
      var settle=function(ok){clearTimeout(reprompt);ear.classList.remove('listening');
        chunnu.classList.remove('pointing');waiting=null;res(ok);};
      waiting={check:check,
        right:function(){settle(true);},
        wrong:function(said,btn){wrongFlow(said,btn);}};
      ear.classList.add('listening'); chunnu.classList.add('pointing');
      var arm=function(){clearTimeout(reprompt);reprompt=setTimeout(function(){
        if(!alive||!waiting)return;
        say(reask||'मैं सुन रहा हूँ! ज़ोर से बोलो!').then(function(){if(waiting)arm();});
      },14000);};
      arm();
      function wrongFlow(said,btn){
        tries++; clearTimeout(reprompt);
        if(btn){btn.classList.remove('wrong');void btn.offsetWidth;btn.classList.add('wrong');}
        say('कोई बात नहीं! '+onWrong(said)+' वही कदम फिर करो! तुम कर सकते हो!').then(function(){
          if(!alive||!waiting)return;
          if(tries>=2){var kids=choices.children;
            for(var i=0;i<kids.length;i++)if(kids[i].dataset&&kids[i].dataset.right)kids[i].classList.add('hint');}
          ear.classList.add('listening'); arm();
        });
      }
    });
  }
  function choiceBtn(html,isRight,saidName,style){
    var b=el('button','dl-choice',html); if(isRight)b.dataset.right='1';
    if(style)b.setAttribute('style',style);
    b.onclick=function(){ if(!waiting)return;
      if(isRight)waiting.right(); else waiting.wrong(saidName,b); };
    return b;
  }
  function mapSong(){
    var s=theme.stops;
    return say('नक्शा! नक्शा! पहले '+s[0][1]+'! फिर '+s[1][1]+'! फिर '+s[2][1]+'! मेरे साथ बोलो — नक्शा! नक्शा! नक्शा!');
  }
  function recap(){
    var done=theme.stops.slice(0,step).map(function(s){return s[1];}).join(', ');
    var next=step<3?('अब आगे '+theme.stops[step][1]+'!'):'';
    return say('नक्शा याद है? हम '+done+' पार कर आए! '+next);
  }
  function transition(){
    showHero('<span>'+theme.stops[step][0]+'</span>',true);
    SFX.jingle();
    return say('चलो चलो चलो! '+theme.stops[step][1]+' की ओर! ताली बजाओ! ताली! ताली! ताली!')
      .then(function(){return wait(600);});
  }
  function shabashi(answer,extra){
    SFX.jingle(); FX.rain(); laddu.classList.add('jump');
    chunnu.classList.add('react');
    setTimeout(function(){laddu.classList.remove('jump');chunnu.classList.remove('react');},1600);
    return say('शाबाश! शाबाश! '+answer+'! '+answer+'! '+answer+'! '+(extra||''));
  }

  /* ---- 3 padaav ke task ---- */
  function taskAnimal(){
    showHero(a.img?'<img src="'+a.img+'" alt=""/>':'<span>'+a.e+'</span>');
    choices.innerHTML='';
    shuffle([a].concat(pick(ANIMALS.filter(function(x){return x!==a;}),2))).forEach(function(o){
      choices.append(choiceBtn(o.img?'<img src="'+o.img+'" alt=""/>':o.e,o===a,o.hi));
    });
    return say('देखो देखो! कोई छिपा है! ये कौन है? नाम बोलो, या सही तस्वीर छुओ! मैं सुन रहा हूँ!')
      .then(function(){setTimeout(function(){if(alive&&waiting)playAnimal(a);},800);
        return listen(function(t){return a.alias.some(function(al){return t.indexOf(al.toLowerCase())!==-1;});},
          function(said){return 'ये '+said+' है, पर हमें '+a.hi+' चाहिए, क्योंकि इसकी बोली '+a.boli+' होती है। मेरे साथ बोलो — '+a.hi+'! '+a.hi+'! '+a.hi+'!';},
          'ये कौन है? बोलो! '+a.boli+'!');})
      .then(function(){choices.innerHTML='';return shabashi('ये '+a.hi+' है',a.fact);});
  }
  function taskToolbox(){
    showHero('<span>🎒</span>'); bag.classList.add('open');
    choices.innerHTML='';
    var opts=shuffle([[tool.right[0],tool.right[1],true]].concat(
      tool.wrong.map(function(w){return [w[0],w[1],false];})));
    opts.forEach(function(o){choices.append(choiceBtn(o[0],o[2],o[1]));});
    return chunnuSay('झोला! झोला! झोला खोलो!')
      .then(function(){return say(tool.q);})
      .then(function(){return listen(function(t){
          return tool.right[2].some(function(k){return t.indexOf(k.toLowerCase())!==-1;});},
        function(said){return said+' से काम नहीं होगा, क्योंकि '+tool.why+'। मेरे साथ बोलो — '+tool.right[1]+'! '+tool.right[1]+'! '+tool.right[1]+'!';},
        'झोले से क्या निकालें? बोलो — '+tool.right[1]+'!');})
      .then(function(){choices.innerHTML='';bag.classList.remove('open');
        showHero('<span>'+tool.right[0]+'</span>');
        return shabashi(tool.right[1]+' मिल गया',tool.why+'!');});
  }
  function taskLearn(){
    choices.innerHTML='';
    if(learnKind==='color'){
      showHero('<span>🎨</span>');
      shuffle([color].concat(pick(COLORS.filter(function(c){return c!==color;}),2))).forEach(function(c){
        choices.append(choiceBtn('●',c===color,c[0],'color:'+c[1]));
      });
      return say('रास्ता खोलने के लिए '+color[0]+' रंग छुओ! या बोलो — '+color[0]+'! '+color[0]+'! '+color[0]+'!')
        .then(function(){return listen(function(t){return t.indexOf(color[0])!==-1||t.indexOf(color[2])!==-1;},
          function(said){return 'ये '+said+' है, पर रास्ता '+color[0]+' रंग से खुलेगा। मेरे साथ बोलो — '+color[0]+'!';},
          color[0]+' रंग छुओ!');})
        .then(function(){choices.innerHTML='';return shabashi('ये '+color[0]+' रंग है','रास्ता खुल गया!');});
    }
    showHero('<span>'+'🍎'.repeat(countN)+'</span>');
    shuffle([countN,countN+1,Math.max(1,countN-1)]).forEach(function(n){
      choices.append(choiceBtn('🍎'.repeat(n),n===countN,NUM[n]));
    });
    return say('गिनो गिनो! कितने सेब हैं? मेरे साथ गिनो — एक, दो'+(countN>2?', तीन':'')+(countN>3?', चार':'')+'! अब बोलो, कितने हैं?')
      .then(function(){return listen(function(t){return t.indexOf(NUM[countN])!==-1||t.indexOf(String(countN))!==-1;},
        function(){return 'मेरे साथ गिनो — '+NUM.slice(1,countN+1).join(', ')+'! कुल '+NUM[countN]+' हैं। बोलो '+NUM[countN]+'!';},
        'कितने सेब हैं? बोलो!');})
      .then(function(){choices.innerHTML='';return shabashi('कुल '+NUM[countN]+' सेब हैं','दरवाज़ा खुल गया!');});
  }
  function taskHabit(){
    showHero('<span>'+habit[0]+'</span>'); choices.innerHTML='';
    shuffle([habit].concat(pick(HABITS.filter(function(h){return h!==habit;}),2))).forEach(function(h){
      choices.append(choiceBtn(h[0],h===habit,h[1]));
    });
    return say(habit[2])
      .then(function(){return listen(function(t){
          return habit[3].some(function(k){return t.indexOf(k.toLowerCase())!==-1;});},
        function(){return 'सही है '+habit[1]+', क्योंकि '+habit[4]+'। मेरे साथ बोलो — '+habit[1]+'! '+habit[1]+'! '+habit[1]+'!';},
        'बोलो — '+habit[1]+'!');})
      .then(function(){choices.innerHTML='';return shabashi(habit[1],habit[4]+'!');});
  }
  var TASKS=[taskAnimal,taskToolbox,Math.random()<0.5?taskLearn:taskHabit];

  function finale(){
    drawMap(); showHero('<span>🏆🎉</span>'); choices.innerHTML='';
    theme.stops.forEach(function(s){
      var b=el('button','dl-choice',s[0]);
      b.onclick=function(){if(waiting)waiting.right();};
      choices.append(b);
    });
    return say('हुर्रे! हुर्रे! यात्रा पूरी! झोले में '+theme.items.join(' ')+'!')
      .then(function(){return say('तुम्हें सबसे मज़ा कहाँ आया? '+theme.stops.map(function(s){return s[1];}).join(', ')+'? बोलो, या तस्वीर छुओ!');})
      .then(function(){return listen(function(){return true;},function(){return '';},
        'सबसे मज़ा कहाँ आया? बोलो!');})
      .then(function(){
        choices.innerHTML='';
        var again=el('button','dl-choice','🗺️'), home=el('button','dl-choice','🏡');
        again.onclick=function(){cleanup();App.nav('peakAdventure');};
        home.onclick=function(){cleanup();App.nav('home');};
        choices.append(again,home);
        SFX.jingle(); FX.rain(); laddu.classList.add('jump');
        State.recordStars('peak-yaad',3); State.award('peak-yaad');
        return say('वाह! मुझे भी वहीं मज़ा आया! तुम मेरे सबसे अच्छे दोस्त हो! फिर खेलना है तो बोलो — नया episode! या नक्शा छुओ!');
      })
      .then(function(){
        return listen(function(t){return /नया|फिर|episode|naya|again/.test(t);},
          function(){return 'नया episode बोलो!';},'बोलो — नया episode!');
      })
      .then(function(){if(alive){cleanup();App.nav('peakAdventure');}});
  }

  /* ---- awaaz sunna: hamesha khula mic ---- */
  if(window.VoiceWorld){
    unsub=VoiceWorld.onCommand(function(text){
      if(!alive||!text)return;
      var t=text.toLowerCase();
      if(/^(घर|ghar|home)$/.test(t.trim())){cleanup();App.nav('home');return;}
      if(!waiting)return; /* Laddu bol raha hai — bachha sune */
      if(waiting.check(t))waiting.right();
      else if(t.length>1)waiting.wrong(text,null);
    });
    VoiceWorld.start();
  }

  /* ---- episode shuru: greeting -> map -> 3 padaav -> finale ---- */
  drawMap(); showHero('<span>'+theme.icon+'</span>');
  say('नमस्ते दोस्त! मैं हूँ लड़्डू!')
    .then(function(){return chunnuSay('और मैं हूँ चुन्नू! चुन्नू! चुन्नू!');})
    .then(function(){return say('तुम्हारा नाम क्या है? ज़ोर से बोलो! मैं सुन रहा हूँ!');})
    .then(function(){return listen(function(){return true;},function(){return '';},
      'तुम्हारा नाम क्या है? बोलो!');})
    .then(function(){return shabashi('तुम आ गए','आज '+theme.title+'!');})
    .then(mapSong)
    .then(function(){
      var chain=Promise.resolve();
      TASKS.forEach(function(task,i){
        chain=chain.then(function(){if(!alive)return;step=i;drawMap();return transition();})
          .then(function(){if(!alive)return;return task();})
          .then(function(){if(!alive)return;step=i+1;drawMap();
            return say('झोले में रख लिया! '+theme.items[i]+'!').then(recap);});
      });
      return chain;
    })
    .then(function(){if(alive)return finale();});
};
window.LadduLive={themes:THEMES,tools:TOOLS};
})();
