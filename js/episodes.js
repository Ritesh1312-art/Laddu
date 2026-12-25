/* =========================================================
   लड़्डू EPISODES — har baar NAYA episode, bilkul LIVE
   Original character/world (Dora copy nahi, wahi live feel):
   Laddu bachhe se baat karta hai, sawal, ruk kar sunna, react,
   map, jhola, call-and-response. Har episode: learning +
   achhi aadat + bolna. Procedural: theme x padaav x task
   combination har baar alag, episode number yaad rehta hai.
   Galat jawab: kyun galat hai samjhao, wahi step dobara.
   ========================================================= */
(function () {
  'use strict';
  var ANIMALS = window.PeakAnimals || [];
  var playAnimal = window.PeakPlayAnimal || function () {};
  var NUM_HI = ['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस'];
  var NUM_EN = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
  var NUM_ROMAN = ['shunya','ek','do','teen','char','paanch','chhah','saat','aath','nau','das'];
  var COLORS = [
    { hi:'लाल', en:'Red', hex:'#ff3b30' }, { hi:'नीला', en:'Blue', hex:'#0a84ff' },
    { hi:'पीला', en:'Yellow', hex:'#ffd60a' }, { hi:'हरा', en:'Green', hex:'#30d158' },
    { hi:'नारंगी', en:'Orange', hex:'#ff9500' }, { hi:'बैंगनी', en:'Purple', hex:'#bf5af2' },
    { hi:'गुलाबी', en:'Pink', hex:'#ff6482' }, { hi:'काला', en:'Black', hex:'#2c2c2e' },
    { hi:'सफ़ेद', en:'White', hex:'#ffffff' }, { hi:'भूरा', en:'Brown', hex:'#a2845e' }
  ];
  var HABITS = [
    { e:'🧼', name:'हाथ धोना', q:'खाना खाने से पहले क्या करना चाहिए? बोलो — हाथ धोना!', keys:['हाथ धो','haath dho','wash'], why:'हाथों पर गंदगी होती है, धोने से बीमारी नहीं होती!' },
    { e:'🪥', name:'ब्रश करना', q:'सुबह उठकर दाँतों के लिए क्या करते हैं? बोलो — ब्रश!', keys:['ब्रश','brush'], why:'ब्रश से दाँत साफ़ और मज़बूत रहते हैं!' },
    { e:'🧸', name:'खिलौने समेटना', q:'खेलने के बाद खिलौनों का क्या करना चाहिए? बोलो — समेटना!', keys:['समेट','samet','रख'], why:'समेटने से खिलौने खोते नहीं और कमरा साफ़ रहता है!' },
    { e:'🙏', name:'धन्यवाद', q:'कोई कुछ दे तो क्या बोलते हैं? बोलो — धन्यवाद!', keys:['धन्यवाद','dhanyavaad','thank'], why:'धन्यवाद बोलने से सब खुश होते हैं!' },
    { e:'👋', name:'नमस्ते', q:'दादा-दादी आएँ तो क्या बोलते हैं? बोलो — नमस्ते!', keys:['नमस्ते','namaste'], why:'बड़ों को नमस्ते करना अच्छी आदत है!' },
    { e:'🤲', name:'कृपया', q:'कुछ माँगना हो तो प्यार से क्या बोलते हैं? बोलो — कृपया!', keys:['कृपया','kripya','please'], why:'कृपया बोलने से माँगना प्यारा लगता है!' }
  ];
  var THEMES = [
    { id:'jungle', title:'जंगल की सैर', icon:'🌳', intro:'आज हम हरे-भरे जंगल की सैर पर चलेंगे!',
      stops:[['🌳','बड़ा पेड़'],['🌉','लकड़ी का पुल'],['🏕️','जंगल का घर']], items:[['🍎','सेब'],['🌸','फूल'],['🏆','ट्रॉफ़ी']] },
    { id:'samundar', title:'समुद्र किनारे', icon:'🌊', intro:'आज हम नीले समुद्र के किनारे चलेंगे!',
      stops:[['🏖️','रेत का किनारा'],['⛵','छोटी नाव'],['🏝️','ख़ज़ाना द्वीप']], items:[['🐚','सीपी'],['⭐','सितारा'],['🏆','ट्रॉफ़ी']] },
    { id:'pahad', title:'पहाड़ की चोटी', icon:'⛰️', intro:'आज हम ऊँचे पहाड़ पर चढ़ेंगे!',
      stops:[['🌲','देवदार वन'],['🌈','इंद्रधनुष पुल'],['⛰️','पहाड़ की चोटी']], items:[['🍓','स्ट्रॉबेरी'],['🎈','गुब्बारा'],['🏆','ट्रॉफ़ी']] },
    { id:'gaon', title:'गाँव की सुबह', icon:'🏡', intro:'आज हम प्यारे से गाँव की सुबह देखेंगे!',
      stops:[['🌾','हरा खेत'],['🛖','मिट्टी का घर'],['🎪','गाँव का मेला']], items:[['🥭','आम'],['🪁','पतंग'],['🏆','ट्रॉफ़ी']] },
    { id:'baarish', title:'बारिश का मज़ा', icon:'🌧️', intro:'आज बारिश में छप-छप खेलेंगे!',
      stops:[['☁️','काला बादल'],['🌈','इंद्रधनुष'],['🏠','गरम घर']], items:[['☂️','छाता'],['🌸','फूल'],['🏆','ट्रॉफ़ी']] },
    { id:'taare', title:'तारों की रात', icon:'🌙', intro:'आज हम चाँद-तारों की रात में चलेंगे!',
      stops:[['🌙','चाँद'],['⭐','चमकता तारा'],['🚀','छोटा रॉकेट']], items:[['🌟','तारा'],['🍪','बिस्कुट'],['🏆','ट्रॉफ़ी']] },
    { id:'bagicha', title:'फूलों का बगीचा', icon:'🌸', intro:'आज हम रंग-बिरंगे फूलों के बगीचे में चलेंगे!',
      stops:[['🌻','सूरजमुखी'],['🦋','तितली घर'],['🏰','खिलौना किला']], items:[['🍎','सेब'],['🌷','गुलाब'],['🏆','ट्रॉफ़ी']] },
    { id:'barf', title:'बर्फ़ का खेल', icon:'❄️', intro:'आज हम सफ़ेद बर्फ़ में खेलेंगे!',
      stops:[['⛄','बर्फ़ का आदमी'],['🛷','बर्फ़ की स्लेज'],['🏔️','बर्फ़ का घर']], items:[['🧣','मफ़लर'],['☕','गरम दूध'],['🏆','ट्रॉफ़ी']] }
  ];
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0;var t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function pick(a,n){return shuffle(a).slice(0,n);}
  function matchAnimal(text,a){var t=text.toLowerCase();return a.alias.some(function(al){return t.indexOf(al.toLowerCase())!==-1;});}
  function epNumber(){
    try{var n=parseInt(localStorage.getItem('laddu-episode')||'0',10)+1;localStorage.setItem('laddu-episode',String(n));return n;}
    catch(e){return 1;}
  }

  /* Task builders: har episode mein 1 animal + 1 learning + 1 habit (order shuffle) */
  function buildTasks(){
    var a1=pick(ANIMALS,1)[0], a2=pick(ANIMALS,1)[0];
    var color=COLORS[(Math.random()*COLORS.length)|0];
    var habit=HABITS[(Math.random()*HABITS.length)|0];
    var countN=2+((Math.random()*4)|0);
    var learningKind=Math.random()<0.5?'color':'count';
    var tasks=[
      { kind:'animal', a:a1,
        ask:function(show,say){ show(a1.img?'<img src="'+a1.img+'" alt="'+a1.hi+'" onerror="this.outerHTML=\'<span>'+a1.e+'</span>\'"/>':'<span>'+a1.e+'</span>','❓ ये कौन है?');
          say('देखो देखो! कोई छिपा है! ये कौन है? ज़ोर से बोलो, मैं सुन रहा हूँ!');
          setTimeout(function(){playAnimal(a1);},3400); },
        check:function(t){return matchAnimal(t,a1);},
        why:function(t){return 'तुमने "'+t+'" कहा। ये '+a1.hi+' है, क्योंकि इसकी बोली "'+a1.boli+'" होती है। मेरे साथ बोलो — '+a1.hi+'!';},
        win:function(){return 'तुमने पहचान लिया — '+a1.hi+'! '+a1.fact;} },
      learningKind==='color'
      ? { kind:'color',
          ask:function(show,say){ show('<span style="display:block;width:220px;height:220px;margin:0 auto;border-radius:50%;background:'+color.hex+';border:8px solid #fff;box-shadow:0 24px 40px rgba(0,0,0,.3)"></span>','🎨 ये कौन-सा रंग है?');
            say('रास्ता खोलने के लिए बताओ — ये कौन-सा रंग है? बोलो!'); },
          check:function(t){var x=t.toLowerCase();return x.indexOf(color.hi.toLowerCase())!==-1||x.indexOf(color.en.toLowerCase())!==-1;},
          why:function(t){return 'तुमने "'+t+'" कहा। ये रंग '+color.hi+' है। मेरे साथ बोलो — '+color.hi+'!';},
          win:function(){return 'सही! ये है '+color.hi+' रंग! रास्ता खुल गया!';} }
      : { kind:'count',
          ask:function(show,say){ show('<span>'+a2.e.repeat(countN)+'</span>','🔢 कितने '+a2.hi+' हैं?');
            say('दरवाज़ा खोलने के लिए गिनो — कितने '+a2.hi+' हैं? गिनकर बोलो!'); },
          check:function(t){var x=t.toLowerCase();return [NUM_HI[countN].toLowerCase(),String(countN),NUM_EN[countN],NUM_ROMAN[countN]].some(function(w){return x.indexOf(w)!==-1;});},
          why:function(t){return 'तुमने "'+t+'" कहा। मेरे साथ गिनो — '+NUM_HI.slice(1,countN+1).join(', ')+'! कुल '+NUM_HI[countN]+' हैं। बोलो '+NUM_HI[countN]+'!';},
          win:function(){return 'हाँ! कुल '+NUM_HI[countN]+' हैं! दरवाज़ा खुल गया!';} },
      { kind:'habit',
        ask:function(show,say){ show('<span>'+habit.e+'</span>','🙏 अच्छी आदत');
          say(habit.q); },
        check:function(t){var x=t.toLowerCase();return habit.keys.some(function(k){return x.indexOf(k.toLowerCase())!==-1;});},
        why:function(t){return 'तुमने "'+t+'" कहा। सही है — '+habit.name+'! '+habit.why+' मेरे साथ बोलो — '+habit.name+'!';},
        win:function(){return 'शाबाश! '+habit.name+' — '+habit.why;} }
    ];
    return shuffle(tasks);
  }

  App.screens.peakAdventure = function (stage) {
    stage.innerHTML='';
    if (window.World) World.enable();
    var ep = epNumber();
    var theme = THEMES[(ep-1)%THEMES.length];
    /* theme cycle + random tasks = har episode naya */
    var tasks = buildTasks();
    var alive=true, step=0, tries=0;
    var scene=el('div','peak-world-scene');
    var title=el('div','peak-ep-title','📺 Episode '+ep+' — '+theme.icon+' '+theme.title);
    var map=el('div','peak-map','');
    var bubble=el('div','peak-world-bubble','');
    var hero=el('div','peak-world-hero','');
    var nameEl=el('div','peak-world-name','');
    var heard=el('div','peak-world-heard','👂 सुन रहा हूँ...');
    var bag=el('div','peak-bag','🎒 झोला: ');
    var exit=el('button','peak-world-exit','✕');
    exit.onclick=function(){stopAll();App.nav('peak');};
    scene.append(title,map,bubble,hero,nameEl,heard,bag,exit);
    stage.append(scene);

    function stopAll(){alive=false;if(window.VoiceWorld)VoiceWorld.stop();if(window.World)World.setListening(false);Speech.stop();}
    var watch=setInterval(function(){if(!document.body.contains(scene)){clearInterval(watch);stopAll();if(window.World)World.disable();}},800);
    function drawMap(){
      map.innerHTML=theme.stops.map(function(st,i){
        var cls=i<step?'done':i===step?'now':'';
        return '<span class="peak-map-stop '+cls+'">'+st[0]+'<small>'+st[1]+'</small></span>'+(i<2?'<span class="peak-map-path">➖➖➖</span>':'');
      }).join('');
      bag.textContent='🎒 झोला: '+(step===0?'(खाली है, चलो भरें!)':theme.items.slice(0,step).map(function(x){return x[0];}).join(' '));
    }
    function ladduSay(text,react){
      bubble.textContent='🍬 लड़्डू: '+text;
      if(window.World){World.say(text);World.react(react||'wave');}
      Speech.say(text);
    }
    function show(html,name){
      hero.innerHTML=html;
      hero.classList.remove('peak-world-pop');void hero.offsetWidth;hero.classList.add('peak-world-pop');
      nameEl.textContent=name||'';
    }
    function askStep(){
      if(!alive)return;
      drawMap();
      if(step>=tasks.length){finale();return;}
      tries=0;
      ladduSay('चलो चलो! अगला पड़ाव — '+theme.stops[step][1]+'! '+theme.stops[step][0],'jump');
      setTimeout(function(){if(alive)tasks[step].ask(show,ladduSay);},2800);
      heard.textContent='👂 लड़्डू सुन रहा है... बोलो!';
    }
    function finale(){
      drawMap();
      show('<span>🏆🎉🍬</span>','Episode '+ep+' पूरा!');
      SFX.jingle();FX.rain();
      ladduSay('हुर्रे! Episode '+ep+' पूरा! झोले में '+theme.items.map(function(x){return x[1];}).join(', ')+'! तुम मेरे सबसे अच्छे दोस्त हो! नया episode खेलने के लिए बोलो — नया episode!','jump');
      State.recordStars('peak-yaad',3);State.award('peak-yaad');
      heard.textContent='🗣️ बोलो "नया episode" या "घर"';
    }
    function handle(text){
      if(!alive||!text)return;
      heard.textContent='🗣️ तुमने कहा: "'+text+'"';
      if(window.World)World.showHeard(text);
      var cmd=(window.VoiceWorld&&VoiceWorld.parse)?VoiceWorld.parse(text,ANIMALS):null;
      if(cmd&&(cmd.action==='home'||cmd.action==='back')){stopAll();App.nav(cmd.action==='home'?'home':'peak');return;}
      if(step>=tasks.length){
        if(/नया|फिर|episode|again|naya/i.test(text)){App.nav('peakAdventure');}
        return;
      }
      if(tasks[step].check(text)){
        SFX.jingle();FX.rain();
        ladduSay('शाबाश! '+tasks[step].win()+' झोले में '+theme.items[step][1]+' '+theme.items[step][0]+' रख लिया!','jump');
        step++;drawMap();
        setTimeout(askStep,4400);
      }else{
        tries++;
        if(window.World)World.react('think');
        /* galat: kyun galat hai samjhao, wahi step dobara, restart nahi */
        ladduSay(tasks[step].why(text)+' वही कदम फिर करो, यात्रा वहीं से आगे बढ़ेगी! तुम कर सकते हो!','think');
      }
    }
    function begin(){
      drawMap();
      show('<img src="assets/characters/laddu.jpg" alt="लड़्डू" onerror="this.outerHTML=\'<span>🍬</span>\'"/>','🍬 लड़्डू');
      ladduSay('नमस्ते दोस्त! मैं हूँ लड़्डू! Episode '+ep+' — '+theme.title+'! '+theme.intro+' मेरे साथ बोलो — चलो चलो!','wave');
      if(window.VoiceWorld){
        VoiceWorld.onCommand(handle);
        VoiceWorld.start();
        if(window.World)World.setListening(true);
      }else{
        heard.textContent='👆 छूकर आगे बढ़ो!';
        scene.onclick=function(){step=Math.min(step+1,tasks.length);askStep();};
      }
      setTimeout(askStep,6000);
    }
    /* mic permission check — peak.js ka MicState global nahi, permissions API seedha */
    function needTap(){
      drawMap();
      show('<img src="assets/characters/laddu.jpg" alt="लड़्डू" onerror="this.outerHTML=\'<span>🍬</span>\'"/>','🍬 लड़्डू');
      bubble.textContent='🎤 मम्मी-पापा: एक बार छुओ और Allow करो — फिर लड़्डू हमेशा सुनेगा, बटन नहीं दबाना!';
      heard.textContent='👆 एक बार छुओ';
      scene.onclick=function(){
        scene.onclick=null;
        if(window.Speech&&Speech.unlock)Speech.unlock();
        if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
          navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
            st.getTracks().forEach(function(t){t.stop();});begin();
          }).catch(function(){begin();});
        }else begin();
      };
    }
    if(navigator.permissions&&navigator.permissions.query){
      navigator.permissions.query({name:'microphone'}).then(function(st){
        if(st.state==='granted')begin();else needTap();
      }).catch(function(){needTap();});
    }else needTap();
  };
  window.LadduEpisodes={themes:THEMES};
})();
