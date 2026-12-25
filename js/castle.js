/* =========================================================
   v8 HANSI KILA — teesra bada game.
   Format: 100 khiladiyon ki bheed, captain Laddu ki rally,
   kila jeetna hai, ek ke baad ek physical mini-games —
   diwaar chadhna, patthar par kudna, bhul-bhulaiya darwaza,
   pul par gend se bachna, fislan pahadi balance, har game
   ke baad bache khiladiyon ki ginti, comic replay slow hasi,
   final showdown gaadi race + nishana bachao.
   Character/duniya/gaane sab original.
   3 saal ke hisaab se soft: girna mazedaar hai, fail nahi,
   dobara try, sab awaaz mein bina padhe, mic always open,
   sahi par shabashi, galat par kyun samjhana + wahi step.
   ========================================================= */
(function(){
'use strict';
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}

var FACES=['😀','😄','😁','😆','🥳','😎','🤠','😺','🐵','🐰','🦊','🐼','🐸','🦁','🐯','🐷'];
/* har game ke baad kitne khiladi bache (ginti ghoshna) */
var SURVIVORS=[72,54,38,24,14];
var SURV_WORD={100:'सौ',72:'बहत्तर',54:'चौवन',38:'अड़तीस',24:'चौबीस',14:'चौदह'};
var NUM=['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ'];
var DOORS=[['लाल','#ff3b30','red','🚪'],['नीला','#0a84ff','blue','🚪'],
           ['पीला','#ffd60a','yellow','🚪'],['हरा','#30d158','green','🚪'],
           ['गुलाबी','#ff6482','pink','🚪']];
function epNo(){try{var n=parseInt(localStorage.getItem('laddu-castle')||'0',10)+1;
  localStorage.setItem('laddu-castle',String(n));return n;}catch(e){return 1;}}

App.screens.castle=function(stage){
  stage.innerHTML='';
  if(window.VoiceFirst)VoiceFirst.start();
  if(window.World)World.enable();
  epNo();
  var alive=true, waiting=null, tries=0, reprompt=null, unsub=null,
      survivors=100, gameNo=0;

  var scene=el('div','ct-scene');
  var exit=el('button','vf-exit','🏡');
  var hud=el('div','tm-hud');
  var stageRow=el('div','dl-stage'),
      laddu=el('div','dl-laddu','<img src="assets/characters/laddu.jpg" alt=""/>'),
      hero=el('div','dl-hero'),
      castle=el('div','ct-castle','🏰'),
      ear=el('div','dl-ear','👂'),
      choices=el('div','dl-choices');
  stageRow.append(laddu,hero,castle);
  scene.append(exit,hud,stageRow,ear,choices); stage.append(scene);
  exit.onclick=function(){cleanup();App.nav('home');};
  var watch=setInterval(function(){if(!document.body.contains(scene)){clearInterval(watch);cleanup();}},800);
  function cleanup(){alive=false;waiting=null;clearTimeout(reprompt);
    if(unsub){unsub();unsub=null;} Speech.stop();}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function say(text,pitch,rate){
    return new Promise(function(res){
      if(!alive)return res();
      laddu.classList.add('talking');
      var done=false, est=Math.min(11000,1400+text.length*95);
      var fin=function(){if(done)return;done=true;laddu.classList.remove('talking');res();};
      setTimeout(fin,est);
      Speech.say(text,{pitch:pitch||1.2,rate:rate||0.98,
        onend:function(){setTimeout(fin,250);}});
    });
  }
  function drawHud(extra){
    hud.innerHTML='<span>👥'+survivors+'</span>'+(extra||'');
  }
  function showHero(html,march){
    hero.innerHTML=html; hero.classList.remove('pop','march','ct-fall','ct-replay');
    void hero.offsetWidth;
    hero.classList.add(march?'march':'pop');
  }
  function shabashi(answer,extra){
    SFX.jingle(); FX.rain(); laddu.classList.add('jump');
    setTimeout(function(){laddu.classList.remove('jump');},1600);
    return say('शाबाश! शाबाश! '+answer+'! '+answer+'! '+answer+'! '+(extra||''));
  }
  /* girna mazedaar: comic fall + hasi, fail kabhi nahi */
  function comicFall(emoji,line){
    showHero('<span>'+emoji+'</span>');
    hero.classList.remove('pop'); void hero.offsetWidth; hero.classList.add('ct-fall');
    SFX.pop();
    return say(line+' हा हा हा! गिरना भी मज़ेदार है! उठो, फिर कोशिश करो!').then(function(){return wait(500);});
  }
  /* comic replay: wahi pal dheere dheere, hasi ke saath */
  function replay(emoji){
    showHero('<span>'+emoji+'</span>');
    hero.classList.remove('pop'); void hero.offsetWidth; hero.classList.add('ct-replay');
    return say('फिर से देखो! धीरे धीरे! हा हा हा! कितना मज़ा आया!').then(function(){return wait(600);});
  }
  /* har game ke baad: bache khiladiyon ki ginti ghoshna */
  function announce(emoji){
    survivors=SURVIVORS[gameNo]; gameNo++;
    drawHud('<span>🎉</span>');
    var crowd='';
    for(var i=0;i<Math.min(survivors,40);i++)crowd+='<span>'+FACES[i%FACES.length]+'</span>';
    choices.innerHTML='';
    var box=el('div','ct-crowd',crowd); choices.append(box);
    return replay(emoji).then(function(){
      return say('खेल ख़त्म! अब सिर्फ़ '+SURV_WORD[survivors]+' खिलाड़ी बचे हैं! '+
                 'तुम अभी भी खेल में हो! आगे बढ़ो!');
    }).then(function(){choices.innerHTML='';drawHud();});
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
  /* tap/bolkar aage badhne wala physical game.
     Bachha atke nahi: kuch der baad khud bhi aage badhe. */
  function tapGame(cfg){
    var need=cfg.need, done=0;
    drawHud('<span>'+cfg.hud+'</span>');
    showHero('<span>'+cfg.hero+'</span>',true);
    choices.innerHTML='';
    var track=el('div','ct-track');
    var runner=el('div','ct-runner',cfg.runner);
    var goal=el('div','ct-goal',cfg.goal);
    track.append(goal,runner); choices.append(track);
    var btn=el('button','tm-bigbtn',cfg.btn); choices.append(btn);
    return say(cfg.intro).then(function(){
      return new Promise(function(res){
        var fell=false;
        function step(){
          if(!alive||done>=need)return;
          done++; SFX.pop();
          runner.style.left=(4+done/need*84)+'%';
          if(cfg.fallAt&&done===cfg.fallAt&&!fell){
            fell=true;
            comicFall(cfg.fallEmoji||'🤪',cfg.fallLine||'अरे! फिसल गए!');
          }else if(done<need){
            say(NUM[Math.min(done,8)]+'!');
          }
          if(done>=need){btn.onclick=null;waiting=null;
            ear.classList.remove('listening');setTimeout(res,1000);}
        }
        btn.onclick=step;
        waiting={check:cfg.voiceCheck,right:step,wrong:step};
        ear.classList.add('listening');
        var help=setInterval(function(){
          if(!alive||done>=need){clearInterval(help);return;}
          if(done>0)step();
        },6000);
      });
    }).then(function(){choices.innerHTML='';return shabashi(cfg.win,cfg.winExtra);});
  }

  /* ---------- 0. 100 KHILADI + CAPTAIN RALLY ---------- */
  function rally(){
    drawHud('<span>🏰</span>');
    showHero('<span>🏰</span>');
    choices.innerHTML='';
    var crowd='';
    for(var i=0;i<100;i++)crowd+='<span>'+FACES[i%FACES.length]+'</span>';
    var box=el('div','ct-crowd ct-crowd-big',crowd); choices.append(box);
    return say('नमस्ते दोस्त! मैं हूँ कप्तान लड़्डू! देखो देखो! सौ खिलाड़ी आ गए हैं!')
      .then(function(){return say('आज हम हँसी किला जीतेंगे! एक के बाद एक मज़ेदार खेल होंगे! '+
        'गिरोगे तो हँसेंगे, उठोगे तो आगे बढ़ोगे! बोलो — चलो चलो! या किला छुओ!');})
      .then(function(){
        return askChoices([{html:'🏰',right:true,said:'किला'},
                           {html:'🏠',right:false,said:'घर'}],
          function(t){return /चलो|chalo|किला|kila|castle/.test(t);},
          function(){return 'किला जीतना है, घर नहीं जाना। मेरे साथ बोलो — चलो चलो!';},
          'बोलो — चलो चलो!');
      })
      .then(function(){return shabashi('किला जीतने चलो','पहला खेल शुरू!');});
  }

  /* ---------- 1. DIWAAR CHADHNA (tap) ---------- */
  function wall(){
    return tapGame({
      hud:'🧱',hero:'🧱',runner:'🧗',goal:'🏰',btn:'🧗',need:8,fallAt:4,
      fallEmoji:'🤪',fallLine:'अरे! दीवार से फिसल गए!',
      intro:'पहला खेल! ऊँची दीवार चढ़नी है! बटन दबाओ, दबाओ, दबाओ! मेरे साथ गिनो! या बोलो — चढ़ो चढ़ो!',
      voiceCheck:function(t){return /चढ़|chadh|climb|चलो/.test(t);},
      win:'दीवार चढ़ गए',winExtra:'किले के अंदर आ गए!'
    }).then(function(){return announce('🧗');});
  }

  /* ---------- 2. PATTHAR PAR KUDNA (sahi patthar) ---------- */
  function stones(){
    drawHud('<span>🪨</span>');
    var rounds=[0,1], chain=say('दूसरा खेल! पानी में पत्थरों पर कूदना है! '+
      'जो पत्थर चमकता है, वही मज़बूत है! बोलो — चमकता पत्थर! या उसे छुओ!');
    rounds.forEach(function(r){
      chain=chain.then(function(){
        if(!alive)return;
        showHero('<span>🌊</span>',true);
        var opts=shuffle([
          {html:'🪨✨',right:true,said:'चमकता पत्थर'},
          {html:'🪨',right:false,said:'सादा पत्थर'},
          {html:'🍃',right:false,said:'पत्ता'}]);
        return say('कूदो! कौन सा पत्थर?').then(function(){
          return askChoices(opts,keyCheck(['चमक','chamak','shine','मज़बूत']),
            function(said){return 'ये '+said+' है, ये डूब जाएगा! छपाक! चमकता पत्थर मज़बूत होता है। मेरे साथ बोलो — चमकता पत्थर!';},
            'चमकता पत्थर छुओ!');
        }).then(function(){return shabashi('चमकता पत्थर','कूद गए!');});
      });
    });
    return chain.then(function(){return announce('🪨');});
  }

  /* ---------- 3. BHUL-BHULAIYA DARWAZA ---------- */
  function maze(){
    drawHud('<span>🚪</span>');
    var chain=say('तीसरा खेल! भूल-भुलैया! बहुत सारे दरवाज़े हैं! '+
      'मैं जो रंग बोलूँ, वही दरवाज़ा खोलना! ध्यान से सुनो!');
    [0,1].forEach(function(r){
      chain=chain.then(function(){
        if(!alive)return;
        var door=DOORS[(Math.random()*DOORS.length)|0];
        showHero('<span>🚪</span>');
        var opts=shuffle([door].concat(pick(DOORS.filter(function(d){return d!==door;}),2)))
          .map(function(d){return {html:d[3],right:d===door,said:d[0]+' दरवाज़ा',
            style:'background:'+d[1]};});
        return say(door[0]+' दरवाज़ा खोलो! रंग बोलो, या दरवाज़ा छुओ!')
          .then(function(){return askChoices(opts,
            function(t){return t.indexOf(door[0])!==-1||t.indexOf(door[2])!==-1;},
            function(said){return 'ये '+said+' है, इसके पीछे दीवार है! ठक! हमें '+door[0]+' दरवाज़ा चाहिए। मेरे साथ बोलो — '+door[0]+'!';},
            door[0]+' दरवाज़ा छुओ!');})
          .then(function(){return shabashi(door[0]+' दरवाज़ा खुल गया','रास्ता मिल गया!');});
      });
    });
    return chain.then(function(){return announce('🚪');});
  }

  /* ---------- 4. PUL PAR GEND SE BACHNA ---------- */
  function bridge(){
    drawHud('<span>🌉</span>');
    var chain=say('चौथा खेल! पुल पार करना है, पर बड़ी गेंदें आ रही हैं! '+
      'गेंद ऊपर से आए तो झुको, नीचे से आए तो कूदो! मैं बताऊँगा, तुम बोलना या छूना!');
    [{from:'ऊपर',act:'झुको',emoji:'🙇',keys:['झुक','jhuk','duck'],
      why:'गेंद ऊपर से आ रही है, झुकने से गेंद सिर के ऊपर से निकल जाएगी'},
     {from:'नीचे',act:'कूदो',emoji:'🤸',keys:['कूद','kood','jump'],
      why:'गेंद नीचे से आ रही है, कूदने से गेंद पैरों के नीचे से निकल जाएगी'}]
    .forEach(function(r){
      chain=chain.then(function(){
        if(!alive)return;
        showHero('<span>🌉⚽</span>',true);
        var opts=shuffle([
          {html:'🙇',right:r.act==='झुको',said:'झुको'},
          {html:'🤸',right:r.act==='कूदो',said:'कूदो'}]);
        return say('देखो! गेंद '+r.from+' से आ रही है! बोलो — '+r.act+'! या तस्वीर छुओ!')
          .then(function(){return askChoices(opts,keyCheck(r.keys),
            function(){return r.why+'। मेरे साथ बोलो — '+r.act+'! '+r.act+'! '+r.act+'!';},
            'बोलो — '+r.act+'!');})
          .then(function(){return shabashi(r.act,'गेंद निकल गई! बच गए!');});
      });
    });
    return chain.then(function(){return announce('🌉');});
  }

  /* ---------- 5. FISLAN PAHADI BALANCE ---------- */
  function slope(){
    drawHud('<span>🛝</span>');
    var chain=say('पाँचवाँ खेल! फिसलन वाली पहाड़ी! संतुलन बनाना है! '+
      'मैं जिस तरफ़ झुकूँ, तुम उलटी तरफ़ बोलना या छूना! गिरे तो हँसेंगे!');
    [{tilt:'बायीं',press:'दायाँ',emoji:'➡️',keys:['दाय','दाएँ','right'],
      why:'मैं बायीं तरफ़ झुक रहा हूँ, दायाँ दबाने से संतुलन बनेगा'},
     {tilt:'दायीं',press:'बायाँ',emoji:'⬅️',keys:['बाय','बाएँ','left'],
      why:'मैं दायीं तरफ़ झुक रहा हूँ, बायाँ दबाने से संतुलन बनेगा'},
     {tilt:'बायीं',press:'दायाँ',emoji:'➡️',keys:['दाय','दाएँ','right'],
      why:'फिर बायीं तरफ़ झुक रहा हूँ, दायाँ दबाओ'}]
    .forEach(function(r){
      chain=chain.then(function(){
        if(!alive)return;
        showHero('<span>🛝🤸</span>',true);
        var opts=[
          {html:'⬅️',right:r.press==='बायाँ',said:'बायाँ'},
          {html:'➡️',right:r.press==='दायाँ',said:'दायाँ'}];
        return say('अरे अरे! मैं '+r.tilt+' तरफ़ झुक रहा हूँ! बोलो — '+r.press+'! या तीर छुओ!')
          .then(function(){return askChoices(opts,keyCheck(r.keys),
            function(){return r.why+'। मेरे साथ बोलो — '+r.press+'!';},
            'बोलो — '+r.press+'!');})
          .then(function(){return shabashi('संतुलन बन गया','फिसले नहीं!');});
      });
    });
    return chain.then(function(){return announce('🛝');});
  }

  /* ---------- 6. FINAL SHOWDOWN: GAADI RACE + NISHANA ---------- */
  function showdown(){
    drawHud('<span>🏎️</span>');
    return say('आख़िरी खेल! किले के राजा से मुक़ाबला! गाड़ी दौड़ानी है! '+
               'बीच में निशाना आएगा, उससे बचना है! तैयार हो?')
      .then(function(){
        return tapGame({
          hud:'🏎️',hero:'🏎️',runner:'🏎️',goal:'🏰',btn:'🏎️',need:5,fallAt:3,
          fallEmoji:'🌀',fallLine:'अरे! गाड़ी घूम गई!',
          intro:'गाड़ी चलाओ! बटन दबाओ, दबाओ! या बोलो — चलो चलो!',
          voiceCheck:function(t){return /चलो|chalo|गाड़ी|gaadi|race/.test(t);},
          win:'आधी दौड़ हो गई',winExtra:'देखो, निशाना आ रहा है!'
        });
      })
      .then(function(){
        if(!alive)return;
        showHero('<span>🎯</span>',true);
        return say('निशाना आ रहा है! बचो बचो! बोलो — बचो! या ढाल छुओ!')
          .then(function(){
            return askChoices([{html:'🛡️',right:true,said:'ढाल'},
                               {html:'🎯',right:false,said:'निशाना'},
                               {html:'🍎',right:false,said:'सेब'}],
              keyCheck(['बच','bach','ढाल','shield']),
              function(said){return said+' से निशाना नहीं रुकेगा, ढाल से बचना है। मेरे साथ बोलो — बचो!';},
              'बोलो — बचो!');
          })
          .then(function(){return shabashi('निशाने से बच गए','अब आख़िरी दौड़!');});
      })
      .then(function(){
        if(!alive)return;
        return tapGame({
          hud:'🏆',hero:'🏰',runner:'🏎️',goal:'🚩',btn:'🏁',need:5,
          intro:'किला सामने है! गाड़ी तेज़ चलाओ! बटन दबाओ! बोलो — जीतेंगे जीतेंगे!',
          voiceCheck:function(t){return /जीत|jeet|चलो|chalo/.test(t);},
          win:'किला जीत लिया',winExtra:'झंडा लग गया!'
        });
      })
      .then(function(){return replay('🏎️🏰');});
  }

  function finale(){
    survivors=14; drawHud('<span>🏆</span>');
    showHero('<span>🏰🚩🏆🎉</span>');
    SFX.jingle(); FX.rain(); laddu.classList.add('jump');
    State.recordStars('castle',3); State.award('castle');
    return say('हुर्रे! सौ खिलाड़ियों में से तुम किला जीत गए! तुम हँसी किले के हीरो हो! '+
               'गिरे, हँसे, उठे और जीत गए!')
      .then(function(){
        choices.innerHTML='';
        var again=el('button','dl-choice','🏰'), home=el('button','dl-choice','🏡');
        again.onclick=function(){cleanup();App.nav('castle');};
        home.onclick=function(){cleanup();App.nav('home');};
        choices.append(again,home);
        return say('फिर खेलना है तो बोलो — नया किला! या किला छुओ!');
      })
      .then(function(){return listen(
        function(t){return /नया|फिर|किला|kila|again/.test(t);},
        function(){return 'नया किला बोलो!';},'बोलो — नया किला!');})
      .then(function(){if(alive){cleanup();App.nav('castle');}});
  }

  /* awaaz: hamesha khula mic */
  if(window.VoiceWorld){
    unsub=VoiceWorld.onCommand(function(text){
      if(!alive||!text)return;
      var t=text.toLowerCase();
      if(/^(घर|ghar|home)$/.test(t.trim())){cleanup();App.nav('home');return;}
      if(!waiting)return;
      if(waiting.check(t))waiting.right();
      else if(t.length>1)waiting.wrong(text,null);
    });
    VoiceWorld.start();
  }

  drawHud(); showHero('<span>🏰</span>');
  rally()
    .then(function(){if(alive)return wall();})
    .then(function(){if(alive)return stones();})
    .then(function(){if(alive)return maze();})
    .then(function(){if(alive)return bridge();})
    .then(function(){if(alive)return slope();})
    .then(function(){if(alive)return showdown();})
    .then(function(){if(alive)return finale();});
};
window.LadduCastle={faces:FACES,survivors:SURVIVORS};
})();
