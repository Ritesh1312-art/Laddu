/* =========================================================
   v7 KHAZANA MANDIR — dusra bada game.
   Format: host guide Laddu + bolne wala Pathar Dada (murti
   narrator), 6 rang team, Moat race, kahani + Steps of
   Knowledge, 3 Temple Games, Pendant of Life, Temple Run
   (3 minute, kamre-kamre, guard ko pendant, khazana lekar
   bahar). Character/duniya/gaane sab original.
   3 saal ke hisaab se soft: dar nahi, fail nahi, sab awaaz
   mein, bina padhe, mic always open, sahi par shabashi,
   galat par kyun samjhana + wahi step dobara.
   ========================================================= */
(function(){
'use strict';
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}

var TEAMS=[
 {e:'🦁',color:'लाल',bg:'#ff3b30',name:'लाल शेर',keys:['लाल','शेर','red','sher']},
 {e:'🐠',color:'नीली',bg:'#0a84ff',name:'नीली मछली',keys:['नील','मछली','blue','machhli']},
 {e:'🦋',color:'पीली',bg:'#ffd60a',name:'पीली तितली',keys:['पील','तितली','yellow','titli']},
 {e:'🐢',color:'हरी',bg:'#30d158',name:'हरा कछुआ',keys:['हर','कछुआ','green','kachhua']},
 {e:'🦉',color:'बैंगनी',bg:'#bf5af2',name:'बैंगनी उल्लू',keys:['बैंगनी','उल्लू','purple','ullu']},
 {e:'🦩',color:'गुलाबी',bg:'#ff6482',name:'गुलाबी फ्लेमिंगो',keys:['गुलाबी','फ्लेमिंगो','pink']}
];
/* Har episode naya khazana + nayi kahani. Kahani ke 3 tathya
   hi Steps of Knowledge ke sawal bante hain. */
var EPISODES=[
 {treasure:'☀️',tName:'सुनहरा सूरज',tKeys:['सूरज','suraj','sun'],
  friend:'🐘',fName:'हाथी',fKeys:['हाथी','haathi','elephant'],
  place:'🌳',pName:'बड़े पेड़ के नीचे',pKeys:['पेड़','ped','tree'],
  story:'बहुत पहले, एक हाथी ने सुनहरा सूरज बड़े पेड़ के नीचे छिपाया था, ताकि जंगल में हमेशा रोशनी रहे।'},
 {treasure:'🌙',tName:'चाँदी का चाँद',tKeys:['चाँद','chaand','moon'],
  friend:'🦉',fName:'उल्लू',fKeys:['उल्लू','ullu','owl'],
  place:'⛰️',pName:'पहाड़ की गुफा में',pKeys:['पहाड़','गुफा','pahaad','cave'],
  story:'रात को जागने वाले उल्लू ने चाँदी का चाँद पहाड़ की गुफा में रखा था, ताकि अँधेरे में सबको रास्ता दिखे।'},
 {treasure:'🎺',tName:'जादुई बिगुल',tKeys:['बिगुल','bigul','trumpet'],
  friend:'🐵',fName:'बंदर',fKeys:['बंदर','bandar','monkey'],
  place:'🌉',pName:'पुल के पास',pKeys:['पुल','pul','bridge'],
  story:'शरारती बंदर ने जादुई बिगुल पुल के पास छिपाया था। बिगुल बजते ही सारे दोस्त इकट्ठे हो जाते थे।'},
 {treasure:'💎',tName:'चमकता हीरा',tKeys:['हीरा','heera','diamond'],
  friend:'🐢',fName:'कछुआ',fKeys:['कछुआ','kachhua','turtle'],
  place:'🏖️',pName:'रेत के किनारे',pKeys:['रेत','किनार','ret','beach'],
  story:'धीरे चलने वाले कछुए ने चमकता हीरा रेत के किनारे दबाया था, ताकि समुद्र की लहरें उसे चमकाती रहें।'},
 {treasure:'🪁',tName:'उड़ती पतंग',tKeys:['पतंग','patang','kite'],
  friend:'🦜',fName:'तोता',fKeys:['तोता','tota','parrot'],
  place:'🏰',pName:'किले की छत पर',pKeys:['किला','छत','kila','fort'],
  story:'बोलने वाले तोते ने उड़ती पतंग किले की छत पर बाँधी थी, ताकि हवा का रास्ता सबको पता चले।'},
 {treasure:'🍯',tName:'शहद का घड़ा',tKeys:['शहद','घड़ा','shahad','honey'],
  friend:'🐻',fName:'भालू',fKeys:['भालू','bhalu','bear'],
  place:'🌸',pName:'फूलों के बगीचे में',pKeys:['फूल','बगीच','phool','garden'],
  story:'मीठे भालू ने शहद का घड़ा फूलों के बगीचे में रखा था, ताकि भूखे दोस्तों को खाना मिले।'},
 {treasure:'🔔',tName:'सोने की घंटी',tKeys:['घंटी','ghanti','bell'],
  friend:'🐰',fName:'खरगोश',fKeys:['खरगोश','khargosh','rabbit'],
  place:'🏕️',pName:'जंगल के घर में',pKeys:['घर','जंगल','ghar','jungle'],
  story:'तेज़ खरगोश ने सोने की घंटी जंगल के घर में रखी थी। घंटी बजते ही सब खेलने आ जाते थे।'},
 {treasure:'⭐',tName:'गिरा हुआ तारा',tKeys:['तारा','taara','star'],
  friend:'🦊',fName:'लोमड़ी',fKeys:['लोमड़ी','lomdi','fox'],
  place:'❄️',pName:'बर्फ़ के घर में',pKeys:['बर्फ़','barf','snow'],
  story:'चालाक लोमड़ी ने गिरा हुआ तारा बर्फ़ के घर में छिपाया था, ताकि ठंड में भी उजाला रहे।'}
];
var COLORS=[['लाल','#ff3b30','red'],['नीला','#0a84ff','blue'],['पीला','#ffd60a','yellow'],
            ['हरा','#30d158','green'],['गुलाबी','#ff6482','pink'],['नारंगी','#ff9500','orange']];
var NUM=['शून्य','एक','दो','तीन','चार','पाँच'];
function epNo(){try{var n=parseInt(localStorage.getItem('laddu-temple')||'0',10)+1;
  localStorage.setItem('laddu-temple',String(n));return n;}catch(e){return 1;}}

App.screens.temple=function(stage){
  stage.innerHTML='';
  if(window.VoiceFirst)VoiceFirst.start();
  if(window.World)World.enable();
  var ep=EPISODES[(epNo()-1)%EPISODES.length];
  var team=null, pendant=false, alive=true, waiting=null, tries=0,
      reprompt=null, unsub=null, timerInt=null, timeLeft=180;

  var scene=el('div','tm-scene');
  var exit=el('button','vf-exit','🏡');
  var hud=el('div','tm-hud');
  var stageRow=el('div','dl-stage'),
      laddu=el('div','dl-laddu','<img src="assets/characters/laddu.jpg" alt=""/>'),
      hero=el('div','dl-hero'),
      statue=el('div','tm-statue','🗿'),
      ear=el('div','dl-ear','👂'),
      choices=el('div','dl-choices');
  stageRow.append(laddu,hero,statue);
  scene.append(exit,hud,stageRow,ear,choices); stage.append(scene);
  exit.onclick=function(){cleanup();App.nav('home');};
  var watch=setInterval(function(){if(!document.body.contains(scene)){clearInterval(watch);cleanup();}},800);
  function cleanup(){alive=false;waiting=null;clearTimeout(reprompt);clearInterval(timerInt);
    if(unsub){unsub();unsub=null;} Speech.stop();}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function say(text,pitch,rate){
    return new Promise(function(res){
      if(!alive)return res();
      laddu.classList.add('talking');
      var done=false, est=Math.min(11000,1400+text.length*95);
      var fin=function(){if(done)return;done=true;laddu.classList.remove('talking');
        statue.classList.remove('talking');res();};
      setTimeout(fin,est);
      Speech.say(text,{pitch:pitch||1.15,rate:rate||0.95,
        onend:function(){setTimeout(fin,250);}});
    });
  }
  function statueSay(text){ /* Pathar Dada: gehri, dheemi awaaz */
    statue.classList.add('talking');
    return say(text,0.65,0.82);
  }
  function drawHud(extra){
    hud.innerHTML=(team?'<span class="tm-team" style="background:'+team.bg+'">'+team.e+'</span>':'')+
      (pendant?'<span>🏅</span>':'')+(extra||'');
  }
  function showHero(html,march){
    hero.innerHTML=html; hero.classList.remove('pop','march'); void hero.offsetWidth;
    hero.classList.add(march?'march':'pop');
  }
  function shabashi(answer,extra){
    SFX.jingle(); FX.rain(); laddu.classList.add('jump');
    setTimeout(function(){laddu.classList.remove('jump');},1600);
    return say('शाबाश! शाबाश! '+answer+'! '+answer+'! '+answer+'! '+(extra||''));
  }
  /* PAUSE ruk kar sunna; jawab bolkar YA tasveer chhukar.
     Galat: kyun samjhana + wahi step. Fail kabhi nahi. */
  function listen(check,onWrong,reask){
    return new Promise(function(res){
      tries=0;
      var settle=function(v){clearTimeout(reprompt);ear.classList.remove('listening');
        waiting=null;res(v);};
      waiting={check:check,
        right:function(v){settle(v===undefined?true:v);},
        wrong:function(said,btn){wrongFlow(said,btn);}};
      ear.classList.add('listening');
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
            for(var i=0;i<kids.length;i++)if(kids[i].dataset&&kids[i].dataset.right)
              kids[i].classList.add('hint');}
          ear.classList.add('listening'); arm();
        });
      }
    });
  }
  function choiceBtn(html,isRight,saidName,style,value){
    var b=el('button','dl-choice',html); if(isRight)b.dataset.right='1';
    if(style)b.setAttribute('style',style);
    b.onclick=function(){ if(!waiting)return;
      if(isRight)waiting.right(value); else waiting.wrong(saidName,b); };
    return b;
  }
  function askChoices(opts,check,onWrong,reask){
    choices.innerHTML='';
    opts.forEach(function(o){choices.append(choiceBtn(o.html,o.right,o.said,o.style,o.value));});
    return listen(check,onWrong,reask).then(function(v){choices.innerHTML='';return v;});
  }
  function keyCheck(keys){return function(t){
    return keys.some(function(k){return t.indexOf(k.toLowerCase())!==-1;});};}

  /* ---------- 1. TEAM CHUNO (6 rang) ---------- */
  function chooseTeam(){
    showHero('<span>🏛️</span>'); drawHud();
    return say('नमस्ते दोस्त! मैं हूँ लड़्डू! आज ख़ज़ाना मंदिर का खेल!')
      .then(function(){return statueSay('मैं हूँ पाथर दादा! मंदिर का रखवाला! ख़ज़ाना उसी को मिलेगा जो सुनेगा, बोलेगा और हिम्मत करेगा!');})
      .then(function(){
        choices.innerHTML='';
        TEAMS.forEach(function(tm){
          var b=el('button','tm-team-card',tm.e);
          b.style.background=tm.bg; b.setAttribute('aria-label',tm.name);
          b.onclick=function(){if(waiting)waiting.right(tm);};
          choices.append(b);
        });
        return say('अपनी टीम चुनो! लाल शेर, नीली मछली, पीली तितली, हरा कछुआ, बैंगनी उल्लू, गुलाबी फ्लेमिंगो! '+
                   'रंग बोलो, या टीम छुओ! मैं सुन रहा हूँ!');
      })
      .then(function(){
        return listen(function(t){
            return TEAMS.some(function(tm){return keyCheck(tm.keys)(t);});},
          function(){return 'अपनी टीम का रंग बोलो! लाल, नीली, पीली, हरी, बैंगनी या गुलाबी!';},
          'कौन सी टीम? रंग बोलो!');
      })
      .then(function(v){
        if(v&&v.e)team=v; /* tap se chuni team */
        if(!team)team=TEAMS[0]; /* voice handler team set karta hai; fallback */
        choices.innerHTML=''; drawHud();
        showHero('<span>'+team.e+'</span>');
        return shabashi('तुम्हारी टीम है '+team.name,'मंदिर की ओर चलो!');
      });
  }
  /* voice team: listen check ke andar team set karo */
  var origChoose=chooseTeam;

  /* ---------- 2. MOAT RACE (tap / swipe tairna) ---------- */
  function moat(){
    var need=8, done=0;
    drawHud('<span>🌊</span>');
    showHero('<span>'+team.e+'</span>',true);
    choices.innerHTML='';
    var pond=el('div','tm-pond');
    var swimmer=el('div','tm-swimmer',team.e);
    var others=el('div','tm-others',TEAMS.filter(function(t){return t!==team;})
      .map(function(t){return '<span>'+t.e+'</span>';}).join(''));
    pond.append(others,swimmer); choices.append(pond);
    var btn=el('button','tm-bigbtn','🏊');
    choices.append(btn);
    return say('पहले पानी की खाई पार करनी है! तैरो तैरो! बटन दबाओ या उंगली सरकाओ! मेरे साथ गिनो!')
      .then(function(){
        return new Promise(function(res){
          var lastX=null;
          function stroke(){
            if(!alive||done>=need)return;
            done++; SFX.pop();
            swimmer.style.left=(4+done/need*86)+'%';
            others.style.opacity=String(1-done/need*0.6);
            say(NUM[Math.min(done,5)]+(done>5?'! और!':'!'));
            if(done>=need){btn.onclick=null;pond.onpointerdown=null;pond.onpointermove=null;
              setTimeout(res,900);}
          }
          btn.onclick=stroke;
          pond.onpointerdown=function(e){lastX=e.clientX;};
          pond.onpointermove=function(e){
            if(lastX===null)return;
            if(Math.abs(e.clientX-lastX)>45){lastX=e.clientX;stroke();}
          };
          /* bachha atke nahi: dheere dheere khud bhi aage badhe */
          var help=setInterval(function(){
            if(!alive||done>=need){clearInterval(help);return;}
            if(done>0)stroke();
          },6000);
          waiting={check:function(t){return /तैर|tair|swim|चलो/.test(t);},
            right:function(){stroke();},wrong:function(){stroke();}};
          ear.classList.add('listening');
        });
      })
      .then(function(){waiting=null;ear.classList.remove('listening');choices.innerHTML='';
        return shabashi('खाई पार हो गई','तुम सबसे तेज़ तैरे!');});
  }

  /* ---------- 3. KAHANI + STEPS OF KNOWLEDGE ---------- */
  function steps(){
    var qs=[
      {hero:ep.treasure,q:'ख़ज़ाना क्या है? बोलो, या सही तस्वीर छुओ!',
       right:[ep.treasure,ep.tName,ep.tKeys],
       wrong:pick(EPISODES.filter(function(e){return e!==ep;}),2)
         .map(function(e){return [e.treasure,e.tName];}),
       why:'कहानी में ख़ज़ाना '+ep.tName+' था'},
      {hero:ep.friend,q:'कहानी में दोस्त कौन था? नाम बोलो, या तस्वीर छुओ!',
       right:[ep.friend,ep.fName,ep.fKeys],
       wrong:pick(EPISODES.filter(function(e){return e!==ep;}),2)
         .map(function(e){return [e.friend,e.fName];}),
       why:'कहानी का दोस्त '+ep.fName+' था'},
      {hero:ep.place,q:'ख़ज़ाना कहाँ छिपा था? बोलो, या तस्वीर छुओ!',
       right:[ep.place,ep.pName,ep.pKeys],
       wrong:pick(EPISODES.filter(function(e){return e!==ep;}),2)
         .map(function(e){return [e.place,e.pName];}),
       why:'ख़ज़ाना '+ep.pName+' छिपा था'}
    ];
    var stair=el('div','tm-stairs');
    function drawStairs(n){
      stair.innerHTML=[0,1,2].map(function(i){
        return '<span class="'+(i<n?'done':i===n?'now':'')+'">🪜</span>';}).join('');
      drawHud(); hud.append(stair);
    }
    showHero('<span>🗿</span>');
    var chain=statueSay('कहानी सुनो! ध्यान से सुनो! '+ep.story)
      .then(function(){return say('अब ज्ञान की सीढ़ियाँ! सही जवाब, एक सीढ़ी नीचे! बोलो या तस्वीर छुओ!');});
    qs.forEach(function(q,i){
      chain=chain.then(function(){
        if(!alive)return;
        drawStairs(i); showHero('<span>'+q.hero+'</span>');
        var opts=shuffle([{html:q.right[0],right:true,said:q.right[1]}].concat(
          q.wrong.map(function(w){return {html:w[0],right:false,said:w[1]};})));
        return say(q.q).then(function(){
          return askChoices(opts,keyCheck(q.right[2]),
            function(said){return 'ये '+said+' है, पर '+q.why+'। मेरे साथ बोलो — '+q.right[1]+'! '+q.right[1]+'! '+q.right[1]+'!';},
            q.q);
        }).then(function(){drawStairs(i+1);
          return shabashi(q.right[1],'एक सीढ़ी उतर गए!');});
      });
    });
    return chain.then(function(){drawHud();
      return statueSay('तीनों सीढ़ियाँ उतर गए! मंदिर का दरवाज़ा खुला!');});
  }

  /* ---------- 4. TEMPLE GAMES (3 mini) + PENDANT ---------- */
  function gameColor(){
    var color=COLORS[(Math.random()*COLORS.length)|0];
    showHero('<span>🚪</span>'); drawHud('<span>🎮</span>');
    var opts=shuffle([color].concat(pick(COLORS.filter(function(c){return c!==color;}),2)))
      .map(function(c){return {html:'🚪',right:c===color,said:c[0]+' दरवाज़ा',
        style:'background:'+c[1]};});
    return say('पहला मंदिर खेल! '+color[0]+' दरवाज़ा खोलो! रंग बोलो, या दरवाज़ा छुओ!')
      .then(function(){return askChoices(opts,
        function(t){return t.indexOf(color[0])!==-1||t.indexOf(color[2])!==-1;},
        function(said){return 'ये '+said+' है, पर हमें '+color[0]+' दरवाज़ा चाहिए। मेरे साथ बोलो — '+color[0]+'!';},
        color[0]+' दरवाज़ा छुओ!');})
      .then(function(){return shabashi(color[0]+' दरवाज़ा खुल गया');});
  }
  function gameCount(){
    var n=2+((Math.random()*3)|0);
    showHero('<span>'+'💎'.repeat(n)+'</span>'); drawHud('<span>🎮🎮</span>');
    var opts=shuffle([n,n+1,Math.max(1,n-1)]).map(function(x){
      return {html:'💎'.repeat(x),right:x===n,said:NUM[x]};});
    return say('दूसरा मंदिर खेल! हीरे गिनो! मेरे साथ गिनो — एक, दो'+(n>2?', तीन':'')+(n>3?', चार':'')+
               '! अब बोलो, कितने हीरे हैं? या उतने हीरे वाली तस्वीर छुओ!')
      .then(function(){return askChoices(opts,
        function(t){return t.indexOf(NUM[n])!==-1||t.indexOf(String(n))!==-1;},
        function(){return 'मेरे साथ गिनो — '+NUM.slice(1,n+1).join(', ')+'! कुल '+NUM[n]+' हैं। बोलो '+NUM[n]+'!';},
        'कितने हीरे हैं? बोलो!');})
      .then(function(){return shabashi('कुल '+NUM[n]+' हीरे हैं');});
  }
  function gameHabit(){
    var habits=[
      ['🧼','हाथ धोना','मंदिर में खाना खाने से पहले क्या करना चाहिए? बोलो — हाथ धोना! या साबुन छुओ!',
       ['हाथ धो','haath','wash'],'हाथ धोने से गंदगी और बीमारी दूर होती है'],
      ['🙏','धन्यवाद','पाथर दादा ख़ज़ाना दें तो क्या बोलोगे? बोलो — धन्यवाद!',
       ['धन्यवाद','dhanyavaad','thank'],'धन्यवाद बोलने से सब खुश होते हैं'],
      ['👋','नमस्ते','मंदिर के रखवाले को क्या बोलते हैं? बोलो — नमस्ते!',
       ['नमस्ते','namaste'],'बड़ों को नमस्ते करना अच्छी आदत है']];
    var h=habits[(Math.random()*habits.length)|0];
    showHero('<span>'+h[0]+'</span>'); drawHud('<span>🎮🎮🎮</span>');
    var opts=shuffle([h].concat(pick(habits.filter(function(x){return x!==h;}),2)))
      .map(function(x){return {html:x[0],right:x===h,said:x[1]};});
    return say('तीसरा मंदिर खेल! '+h[2])
      .then(function(){return askChoices(opts,keyCheck(h[3]),
        function(){return 'सही है '+h[1]+', क्योंकि '+h[4]+'। मेरे साथ बोलो — '+h[1]+'! '+h[1]+'! '+h[1]+'!';},
        'बोलो — '+h[1]+'!');})
      .then(function(){return shabashi(h[1],h[4]+'!');});
  }
  function templeGames(){
    return statueSay('तीन मंदिर खेल खेलो! तीनों जीतो, जीवन का पदक मिलेगा!')
      .then(gameColor).then(gameCount).then(gameHabit)
      .then(function(){
        pendant=true; drawHud(); showHero('<span>🏅</span>');
        SFX.chord(); FX.rain();
        return statueSay('ये लो जीवन का पदक! मंदिर का रखवाला आए तो ये पदक देना, वो रास्ता दे देगा!');
      });
  }

  /* ---------- 5. TEMPLE RUN (3 minute, kamre-kamre) ---------- */
  var ROOMS=[
    {e:'🌴',name:'पत्तों वाला कमरा',hint:'🌴',hintSay:'पत्ते वाला दरवाज़ा',
     doors:[['🌴','पत्ते वाला दरवाज़ा',['पत्त','patte','leaf'],true],
            ['🌊','पानी वाला दरवाज़ा',['पानी','paani','water'],false]],
     why:'इस कमरे से पत्ते वाला दरवाज़ा आगे जाता है'},
    {e:'🦁',name:'शेर वाला कमरा',hint:'🦁',hintSay:'शेर वाला दरवाज़ा',
     doors:[['🦁','शेर वाला दरवाज़ा',['शेर','sher','lion'],true],
            ['🐠','मछली वाला दरवाज़ा',['मछली','machhli','fish'],false]],
     why:'शेर की दहाड़ सुनो, वही रास्ता है'},
    {e:'⭐',name:'तारों वाला कमरा',hint:'⭐',hintSay:'तारा वाला दरवाज़ा',
     doors:[['⭐','तारा वाला दरवाज़ा',['तारा','taara','star'],true],
            ['🌙','चाँद वाला दरवाज़ा',['चाँद','chaand','moon'],false]],
     why:'चमकता तारा ख़ज़ाने की ओर इशारा करता है'}
  ];
  function startTimer(){
    timeLeft=180;
    var bar=el('div','tm-timer','<div class="tm-timer-fill"></div>');
    scene.append(bar); /* hud redraw se timer na ude */
    var fill=bar.firstChild;
    clearInterval(timerInt);
    timerInt=setInterval(function(){
      if(!alive){clearInterval(timerInt);return;}
      timeLeft=Math.max(0,timeLeft-1);
      if(fill)fill.style.width=(timeLeft/180*100)+'%';
      if(timeLeft===60)say('एक मिनट बाकी! दौड़ो दौड़ो!');
      if(timeLeft===0){ /* soft: fail nahi, samay aur */
        timeLeft=180;
        statueSay('समय और मिल गया! हिम्मत रखो, ख़ज़ाना पास है!');
      }
    },1000);
  }
  function roomRun(room,i){
    showHero('<span>'+room.e+'</span>',true); drawHud('<span>⏳</span>');
    if(i===0)startTimer();
    var opts=shuffle(room.doors).map(function(d){
      return {html:d[0],right:d[3],said:d[1]};});
    var rightDoor=room.doors.filter(function(d){return d[3];})[0];
    return say(room.name+'! कौन सा दरवाज़ा? इशारा सुनो — '+room.hintSay+'! बोलो, या दरवाज़ा छुओ!')
      .then(function(){return askChoices(opts,keyCheck(rightDoor[2]),
        function(said){return 'ये '+said+' है, पर '+room.why+'। मेरे साथ बोलो — '+room.hintSay+'!';},
        room.hintSay+' छुओ!');})
      .then(function(){return shabashi(room.hintSay+' खुल गया','दौड़ो दौड़ो!');});
  }
  function guard(){
    showHero('<span>🛡️</span>');
    return say('रुको! मंदिर का रखवाला आ गया! डरो मत, वो दोस्त है!')
      .then(function(){return statueSay('रखवाले को जीवन का पदक दो! बोलो — पदक लो! या पदक छुओ!');})
      .then(function(){
        return askChoices([{html:'🏅',right:true,said:'पदक'},
                           {html:'🍎',right:false,said:'सेब'},
                           {html:'🎈',right:false,said:'गुब्बारा'}],
          keyCheck(['पदक','padak','medal','लो']),
          function(said){return said+' से रखवाला नहीं मानेगा, उसे जीवन का पदक चाहिए। मेरे साथ बोलो — पदक लो!';},
          'बोलो — पदक लो!');
      })
      .then(function(){
        pendant=false; drawHud('<span>⏳</span>');
        showHero('<span>😊🛡️</span>');
        return shabashi('रखवाला खुश हो गया','उसने रास्ता दे दिया! दौड़ो!');
      });
  }
  function treasureRoom(){
    showHero('<span>'+ep.treasure+'</span>');
    var grabs=0;
    return say('देखो देखो! '+ep.tName+'! ख़ज़ाना मिल गया! उसे छुओ, छुओ, छुओ! या बोलो — ख़ज़ाना!')
      .then(function(){
        return new Promise(function(res){
          choices.innerHTML='';
          var b=el('button','tm-bigbtn',ep.treasure);
          choices.append(b);
          waiting={check:keyCheck(ep.tKeys.concat(['ख़ज़ाना','khazana','treasure'])),
            right:function(){grab();},wrong:function(){grab();}};
          ear.classList.add('listening');
          function grab(){
            grabs++; SFX.ding(); FX.rain();
            say(grabs>=3?'मिल गया!':NUM[grabs]+'!');
            if(grabs>=3){waiting=null;ear.classList.remove('listening');
              choices.innerHTML='';setTimeout(res,900);}
          }
          b.onclick=grab;
          var help=setInterval(function(){
            if(!alive||grabs>=3){clearInterval(help);return;}
            if(grabs>0)grab();
          },6000);
        });
      })
      .then(function(){return shabashi(ep.tName+' मिल गया','अब बाहर दौड़ो!');});
  }
  function escapeRun(){
    var back=ROOMS.slice().reverse(), done=0;
    showHero('<span>'+team.e+ep.treasure+'</span>',true);
    choices.innerHTML='';
    var track=el('div','tm-pond');
    track.innerHTML=back.map(function(r){return '<span class="tm-room-icon">'+r.e+'</span>';}).join('')+'<span class="tm-room-icon">🏛️</span>';
    var runner=el('div','tm-swimmer',team.e); track.append(runner);
    choices.append(track);
    var btn=el('button','tm-bigbtn','🏃'); choices.append(btn);
    return say('ख़ज़ाना लेकर बाहर दौड़ो! बटन दबाओ, दबाओ, दबाओ! या बोलो — दौड़ो!')
      .then(function(){
        return new Promise(function(res){
          function step(){
            if(!alive||done>=6)return;
            done++; SFX.pop();
            runner.style.left=(4+done/6*86)+'%';
            if(done>=6){btn.onclick=null;waiting=null;
              ear.classList.remove('listening');setTimeout(res,800);}
          }
          btn.onclick=step;
          waiting={check:function(t){return /दौड़|daud|run|चलो/.test(t);},
            right:step,wrong:step};
          ear.classList.add('listening');
          var help=setInterval(function(){
            if(!alive||done>=6){clearInterval(help);return;}
            if(done>0)step();
          },5000);
        });
      })
      .then(function(){choices.innerHTML='';clearInterval(timerInt);});
  }
  function templeRun(){
    var chain=statueSay('मंदिर दौड़ शुरू! तीन मिनट में कमरे पार करके ख़ज़ाना लाओ! दौड़ो, पर डरो मत!');
    ROOMS.forEach(function(room,i){
      chain=chain.then(function(){if(alive)return roomRun(room,i);});
      if(i===1)chain=chain.then(function(){if(alive)return guard();});
    });
    return chain
      .then(function(){if(alive)return treasureRoom();})
      .then(function(){if(alive)return escapeRun();});
  }

  function finale(){
    drawHud(); showHero('<span>🏆'+ep.treasure+'🎉</span>');
    SFX.jingle(); FX.rain(); laddu.classList.add('jump');
    State.recordStars('temple',3); State.award('temple');
    return statueSay('हुर्रे! '+team.name+' टीम ने '+ep.tName+' जीत लिया! तुम मंदिर के हीरो हो!')
      .then(function(){
        choices.innerHTML='';
        var again=el('button','dl-choice','🏛️'), home=el('button','dl-choice','🏡');
        again.onclick=function(){cleanup();App.nav('temple');};
        home.onclick=function(){cleanup();App.nav('home');};
        choices.append(again,home);
        return say('फिर खेलना है तो बोलो — नया ख़ज़ाना! या मंदिर छुओ!');
      })
      .then(function(){return listen(
        function(t){return /नया|फिर|ख़ज़ाना|khazana|again/.test(t);},
        function(){return 'नया ख़ज़ाना बोलो!';},'बोलो — नया ख़ज़ाना!');})
      .then(function(){if(alive){cleanup();App.nav('temple');}});
  }

  /* awaaz: hamesha khula mic. Team voice se chune to yahin set. */
  if(window.VoiceWorld){
    unsub=VoiceWorld.onCommand(function(text){
      if(!alive||!text)return;
      var t=text.toLowerCase();
      if(/^(घर|ghar|home)$/.test(t.trim())){cleanup();App.nav('home');return;}
      if(!waiting)return;
      if(!team){ /* team chunne ka charan */
        var found=TEAMS.filter(function(tm){return keyCheck(tm.keys)(t);})[0];
        if(found){team=found;waiting.right(found);return;}
      }
      if(waiting.check(t))waiting.right();
      else if(t.length>1)waiting.wrong(text,null);
    });
    VoiceWorld.start();
  }

  drawHud(); showHero('<span>🏛️</span>');
  origChoose()
    .then(function(){if(alive)return moat();})
    .then(function(){if(alive)return steps();})
    .then(function(){if(alive)return templeGames();})
    .then(function(){if(alive)return templeRun();})
    .then(function(){if(alive)return finale();});
};
window.LadduTemple={teams:TEAMS,episodes:EPISODES};
})();
