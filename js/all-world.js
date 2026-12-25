/* =========================================================
   v12 SAB KUCH — poora inventory wapas, ek hi live duniya mein.
   Home par har module dikhta hai: 3 bade game + jaanwar, suno-bolo,
   rang-aakaar, ginti, aadatein, yaad, kahani, jaadui kahani, kavita,
   drawing, sangeet, naach, ABC, varnmala, sanskar, prank, vlog,
   rahasya, paheli, chhupa, parivaar, kamra, khazana, album, parents.
   Har module: generated Pixar-style duniya background (parallax
   sarkta hua) + generated Laddu pose sprite (chalta/ishara/kudta)
   + 3D duniya peeche, awaaz mein sawal, bolkar ya scene ki cheez
   chhukar jawab, sahi shabashi, galat kyun + wahi step, atakna nahi.
   ========================================================= */
(function(){
'use strict';
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
function rnd(a){return a[(Math.random()*a.length)|0];}
var IMG={};
['world-jungle','world-temple-castle','animals','pose-walk','pose-wave','pose-point','pose-jump'].forEach(function(n){
  var im=new Image(); im.src=(window.PIXAR_IMG&&PIXAR_IMG[n])||('assets/pixar/'+n+'.webp'); IMG[n]=im;});
var NUMHI=['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस'];

/* ---------- generic live-scene activity ---------- */
function activity(stage,cfg){
  var G=SceneGames._test.makeScene(stage,cfg.kind||'yatra');
  var S={cam:0,heroX:0.3,walk:0,walking:false,point:false,jump:0,sceneChoices:null,
    heroY:0.72,finale:false,stop:-1,theme:null};
  G.debugState=S;
  var bgName=cfg.bg||'world-jungle';
  G.draw=function(c,W,H,t){
    /* OPEN WORLD third-person: camera peeche, Laddu aage daudta hai,
       ped-phool-rasta saamne se guzarte hain (scene3d) */
    if(G.three){S.talking=G.talking;S.walk+=S.walking?0.22:0.05;G.three.render(S,t);}
    else{var bg=IMG[bgName];
      if(bg&&bg.complete&&bg.naturalWidth){
        var scale=Math.max(W/bg.naturalWidth,H/bg.naturalHeight)*1.15;
        var bw=bg.naturalWidth*scale,bh=bg.naturalHeight*scale;
        var off=-((S.cam*0.35)%Math.max(1,(bw-W)));
        c.drawImage(bg,off,(H-bh)/2,bw,bh);}}
    var u=Math.min(W,H);
    /* choices scene ke andar, chamakte gole ke saath */
    if(S.sceneChoices)S.sceneChoices.forEach(function(ch){
      var bounce=Math.sin(t*3+ch.x*9)*H*0.012;
      c.fillStyle='rgba(255,255,255,0.88)';
      c.beginPath();c.arc(ch.x*W,ch.y*H+bounce,u*0.105,0,7);c.fill();
      c.strokeStyle='#ffd93d';c.lineWidth=5;c.stroke();
      c.font=(u*0.15)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      c.fillText(ch.emoji||'⭐',ch.x*W,ch.y*H+bounce);
      if(ch.big){c.font='800 '+(u*0.09)+'px "Baloo 2",sans-serif';c.fillStyle='#7a3b00';
        c.fillText(ch.big,ch.x*W,ch.y*H+bounce);}
    });
    if(cfg.extraDraw)cfg.extraDraw(c,W,H,t,S);
    /* generated Laddu pose sprite — chalta/ishara/kudta */
    if(S.walking)S.walk+=0.14;
    var pose=S.finale?'pose-jump':S.point?'pose-point':S.walking?'pose-walk':'pose-wave';
    var pi=IMG[pose];
    var bob=S.walking?Math.abs(Math.sin(S.walk))*u*0.03:Math.sin(t*2)*u*0.012;
    var jy=S.jump?Math.sin(S.jump*Math.PI)*H*0.13:0;
    var ph=u*0.52,pw=ph*0.72;
    c.fillStyle=G.three?'rgba(0,0,0,0)':'rgba(0,0,0,.20)';
    c.beginPath();c.ellipse(S.heroX*W,H*0.9,pw*0.42,u*0.035,0,0,7);c.fill();
    if(!G.three&&pi&&pi.complete&&pi.naturalWidth)
      c.drawImage(pi,S.heroX*W-pw/2,H*0.9-ph-bob-jy,pw,ph);
    if(G.finishChoices)G.finishChoices.forEach(function(ch){
      c.font=(u*0.16)+'px sans-serif';c.textAlign='center';
      c.fillText(ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6);});
  };
  function walk(dur){
    S.walking=true;S.point=false;var cam0=S.cam;
    return G.animate(dur||1800,function(p){S.cam=cam0+p*900;})
      .then(function(){S.walking=false;});
  }
  function celebrate(){
    S.finale=true;if(window.SFX)SFX.jingle();if(window.FX)FX.rain();
    G.burst(0.5,0.35,['⭐','🎉','✨','🎈'],22);
    return G.animate(700,function(p){S.jump=p;}).then(function(){S.jump=0;S.finale=false;});
  }
  async function run(){
    await walk(1600); S.point=true;
    await G.say(cfg.intro);
    for(var i=0;i<cfg.steps.length;i++){
      var st=cfg.steps[i];
      if(st.walk!==false&&i>0)await walk(1400);
      S.point=true;
      if(st.before)await st.before(G,S);
      if(st.choices){
        var pos=[[.58,.52],[.75,.42],[.9,.55],[.66,.68]];
        st.choices.forEach(function(ch,k){ch.x=pos[k%4][0];ch.y=pos[k%4][1];ch.r=0.13;});
        S.sceneChoices=st.choices;
        var c=await G.ask(st.choices,st.say,{hintSay:st.hint});
        S.sceneChoices=null;
        await G.say(st.praise||('शाबाश! '+(c?c.label:'')+'! '+(c?c.label:'')+'! '+(c?c.label:'')+'!'));
        if(st.after)await st.after(G,S,c);
      }else if(st.tap){
        var hot={id:'tap',label:st.tapLabel||'छुओ',emoji:st.tapEmoji||'⭐',x:0.72,y:0.5,r:0.16,right:true};
        S.sceneChoices=[hot];
        await G.tapAction(hot,st.tapKeys||['छुओ','चलो'],st.tapTimes||3,st.say);
        S.sceneChoices=null;
        await G.say(st.praise||'शाबाश! बहुत बढ़िया!');
      }else{
        if(st.say)await G.say(st.say);
        if(st.after)await st.after(G,S,null);
      }
      if(!G.alive)return;
    }
    await celebrate();
    if(window.State&&State.recordStars)State.recordStars(cfg.id,3);
    var again={id:'again',label:'फिर खेलो',keys:['फिर','नया','again'],x:0.36,y:0.72,r:0.12,right:true};
    var homeC={id:'home',label:'घर',keys:['घर','ghar','home'],x:0.64,y:0.72,r:0.12,right:true};
    G.finishChoices=[again,homeC];
    var c2=await G.ask([again,homeC],cfg.doneSay||'हो गया! फिर खेलना है तो फिर खेलो छुओ, घर जाना है तो घर छुओ!');
    G.destroy(); App.nav(c2&&c2.id==='home'?'home':cfg.id);
  }
  if(G.cv&&G.cv.addEventListener){
    var dragX=null;
    G.cv.addEventListener('pointermove',function(e){
      if(e.buttons&&dragX!=null){
        S.heroX=Math.max(0.18,Math.min(0.82,S.heroX+(e.clientX-dragX)*0.0012));}
      dragX=e.clientX;});
  }
  run();
  return G;
}
function ch(emoji,label,keys,right,why,big){
  return {emoji:emoji,label:label,keys:keys||[label],right:!!right,why:why||'',big:big||null};}
function askStep(say,right,wrongs,praise,hint){
  var cs=[ch(right[0],right[1],right[2],true,'',right[3])];
  wrongs.forEach(function(w){cs.push(ch(w[0],w[1],w[2],false,w[3]||('ये '+w[1]+' है।'),w[4]));});
  return {say:say,choices:shuffle(cs),praise:praise,hint:hint};
}

/* ---------- har module ---------- */
var BUILDERS={};
BUILDERS.jaanwar=function(stage){
  var A=window.PeakAnimals||[];
  var steps=[];
  for(var i=0;i<3;i++){
    (function(){
      var a=rnd(A), wrongs=pick(A.filter(function(x){return x!==a;}),2);
      steps.push(askStep('सुनो! ये किसकी बोली है — '+a.boli+'! बोलो, ये कौन है?',
        [a.e,a.hi,a.alias],
        wrongs.map(function(w){return [w.e,w.hi,w.alias,'ये '+w.hi+' है, उसकी बोली '+w.boli+' होती है।'];}),
        'शाबाश! ये '+a.hi+' है! '+a.hi+'! '+a.hi+'! '+a.fact,
        'इशारा सुनो — '+a.boli+'!'));
      steps[steps.length-1].before=function(G){ if(window.PeakPlayAnimal)PeakPlayAnimal(a); return G.wait(900); };
    })();
  }
  return activity(stage,{id:'jaanwar',bg:'animals',intro:'जानवर दुनिया! चौवन जानवर हमारे दोस्त हैं! बोली सुनो और बताओ कौन है! चलो चलो!',steps:steps});
};
BUILDERS.sunoBolo=function(stage){
  var words=[['🍎','सेब'],['🐶','कुत्ता'],['🌸','फूल'],['🚂','रेलगाड़ी'],['🦋','तितली'],['🌙','चाँद']];
  var steps=pick(words,3).map(function(w){
    var wrongs=pick(words.filter(function(x){return x!==w;}),2);
    return askStep('मेरे साथ बोलो — '+w[1]+'! '+w[1]+'! अब बोलो या छुओ, '+w[1]+' कौन सा है?',
      [w[0],w[1],[w[1]]],
      wrongs.map(function(x){return [x[0],x[1],[x[1]],'ये '+x[1]+' है। हमें '+w[1]+' बोलना है!'];}),
      'वाह! तुमने बोला — '+w[1]+'! '+w[1]+'! '+w[1]+'!');
  });
  return activity(stage,{id:'sunoBolo',intro:'सुनो-बोलो! मैं बोलूँगा, तुम मेरे साथ बोलना! तैयार?',steps:steps});
};
BUILDERS.rang=function(stage){
  var cols=[['🔴','लाल','red'],['🔵','नीला','blue'],['🟡','पीला','yellow'],['🟢','हरा','green'],['🟣','बैंगनी','purple'],['🟠','नारंगी','orange']];
  var shapes=[['⭕','गोल','circle'],['🟦','चौकोर','square'],['🔺','त्रिकोण','triangle'],['⭐','सितारा','star'],['❤️','दिल','heart']];
  var steps=[];
  pick(cols,2).forEach(function(c){
    steps.push(askStep(c[1]+' रंग कहाँ है? बोलो — '+c[1]+'!',
      [c[0],c[1],[c[1],c[2]]],
      pick(cols.filter(function(x){return x!==c;}),2).map(function(w){return [w[0],w[1],[w[1],w[2]],'ये '+w[1]+' है। हमें '+c[1]+' चाहिए!'];}),
      'शाबाश! ये '+c[1]+' है! '+c[1]+'! '+c[1]+'!'));
  });
  var s=rnd(shapes);
  steps.push(askStep(s[1]+' आकार कहाँ है? बोलो — '+s[1]+'!',
    [s[0],s[1],[s[1],s[2]]],
    pick(shapes.filter(function(x){return x!==s;}),2).map(function(w){return [w[0],w[1],[w[1],w[2]],'ये '+w[1]+' है।'];}),
    'शाबाश! ये '+s[1]+' है! '+s[1]+'! '+s[1]+'!'));
  return activity(stage,{id:'rang',intro:'रंग और आकार! बगीचे में रंग छिपे हैं, ढूँढो!',steps:steps});
};
BUILDERS.ginti=function(stage){
  var steps=[];
  for(var i=0;i<3;i++){
    (function(){
      var n=2+((Math.random()*5)|0);
      var opts=shuffle([n,n+1,Math.max(1,n-1)]);
      var st=askStep('गिनो! कितने सेब हैं? बोलो — कितने?',
        ['🍎',NUMHI[n],[NUMHI[n],String(n)],String(n)],
        opts.filter(function(x){return x!==n;}).map(function(w){
          return ['🍎',NUMHI[w],[NUMHI[w],String(w)],'फिर गिनो, एक-एक करके!',String(w)];}),
        'शाबाश! '+NUMHI[n]+' सेब हैं! '+NUMHI[n]+'! '+NUMHI[n]+'!');
      st.before=function(G,S){
        S.countItems=n;
        return G.say('एक-एक गिनो मेरे साथ!').then(function(){return G.wait(600);});
      };
      st.after=function(G,S){S.countItems=0;return Promise.resolve();};
      steps.push(st);
    })();
  }
  return activity(stage,{id:'ginti',intro:'गिनती मस्ती! सेब गिनो मेरे साथ!',steps:steps,
    extraDraw:function(c,W,H,t,S){
      if(!S.countItems)return;var u=Math.min(W,H);
      for(var k=0;k<S.countItems;k++){
        c.font=(u*0.14)+'px sans-serif';c.textAlign='center';
        c.fillText('🍎',W*(0.52+k*0.09),H*0.3+Math.sin(t*3+k)*6);}
    }});
};
BUILDERS.aadat=function(stage){
  var habits=[
    ['खाना खाने से पहले क्या करते हैं?',['🧼','हाथ धोते हैं',['हाथ','धो']],
     [['📺','टीवी देखते हैं',['टीवी'],'टीवी बाद में! पहले हाथ धोते हैं, कीटाणु भाग जाते हैं!'],
      ['🏃','भाग जाते हैं',['भाग'],'भागना नहीं! हाथ धोना है!']]],
    ['सुबह उठकर सबसे पहले क्या करते हैं?',['🪥','दाँत साफ़ करते हैं',['दाँत','ब्रश']],
     [['🍬','टॉफ़ी खाते हैं',['टॉफ़ी'],'टॉफ़ी से दाँत खराब होते हैं! पहले ब्रश!'],
      ['😴','फिर सो जाते हैं',['सो'],'सोना बाद में! पहले दाँत साफ़!']]],
    ['खेलने के बाद खिलौने कहाँ रखते हैं?',['🧺','टोकरी में रखते हैं',['टोकरी','रख']],
     [['🛋️','सोफ़े के नीचे',['सोफ़े'],'सोफ़े के नीचे खो जाएँगे! टोकरी में रखो!'],
      ['🚪','दरवाज़े पर',['दरवाज़े'],'दरवाज़े पर ठोकर लगेगी! टोकरी में रखो!']]]];
  var steps=habits.map(function(h){return askStep(h[0],h[1],h[2],'शाबाश! यही अच्छी आदत है!');});
  return activity(stage,{id:'aadat',intro:'अच्छी आदतें! बताओ, सही काम कौन सा है?',steps:steps});
};
BUILDERS.yaad=function(stage){
  var items=[['🍎','सेब'],['🐶','कुत्ता'],['🌸','फूल'],['⚽','गेंद'],['🚗','गाड़ी'],['🦋','तितली']];
  var steps=[];
  for(var i=0;i<3;i++){
    (function(){
      var it=rnd(items);
      var st=askStep('याद है? मैंने क्या दिखाया था? बोलो या छुओ!',
        [it[0],it[1],[it[1]]],
        pick(items.filter(function(x){return x!==it;}),2).map(function(w){return [w[0],w[1],[w[1]],'ये '+w[1]+' था ही नहीं! याद करो!'];}),
        'वाह! तुम्हारी याद कितनी तेज़ है! '+it[1]+'! '+it[1]+'!');
      st.before=function(G,S){
        S.sceneChoices=[{emoji:it[0],label:it[1],x:0.72,y:0.45,r:0.14,right:true}];
        return G.say('देखो देखो! ये है '+it[1]+'! अच्छे से याद कर लो!').then(function(){return G.wait(1600);})
          .then(function(){S.sceneChoices=null;return G.say('छिप गया! अब बताओ!');});
      };
      steps.push(st);
    })();
  }
  return activity(stage,{id:'yaad',intro:'याद खेल! मैं दिखाऊँगा, छिपाऊँगा, तुम याद करके बताना!',steps:steps});
};
BUILDERS.kahani=function(stage){
  var stories=window.STORIES||[];
  var steps=[askStep('कौन सी कहानी सुनोगे? बोलो या छुओ!',
    ['😜','हँसी प्रैंक',['प्रैंक','हँसी']],
    [['🏠','अम्मा का व्लॉग',['व्लॉग'],''],['📺','पहला कार्टून',['कार्टून'],'']],'बहुत बढ़िया चुनाव!')];
  steps[0].choices.forEach(function(c){c.right=true;});
  var story=rnd(stories);
  if(story){
    story.pages.slice(0,4).forEach(function(p){
      steps.push({say:p.text,after:function(G,S){
        S.sceneChoices=[{emoji:p.e1||'⭐',label:'',x:0.66,y:0.45,r:0.12,right:true},
                        {emoji:p.e2||'✨',label:'',x:0.85,y:0.55,r:0.12,right:true}];
        return G.wait(1200).then(function(){S.sceneChoices=null;});
      }});
    });
    if(story.khet){
      var items=story.khet.items;
      steps.push({say:story.khet.say+' पहले क्या हुआ था?',
        choices:shuffle(items.map(function(it,k){
          return ch(it.e,it.l,[it.l],k===0,'ये बाद में हुआ था! पहले वाला याद करो!');})),
        praise:'शाबाश! कहानी याद है तुम्हें!'});
    }
  }
  return activity(stage,{id:'kahani',intro:'कहानी वाड़ी! दादी की कहानियाँ सुनो मेरे साथ चलकर!',steps:steps});
};
BUILDERS.jaaduiKahani=function(stage){
  var steps=[
    askStep('जादुई बाग़ का दरवाज़ा चमक रहा है! क्या करें?',
      ['🚪','दरवाज़ा खोलो',['दरवाज़ा','खोलो']],
      [['👵','दादी को बुलाओ',['दादी'],'']],'चलो अंदर!'),
    askStep('फूल गा रहे हैं पर गीत भूल गए! मदद कैसे करें?',
      ['🎤','गीत गाओ',['गीत','गाओ']],
      [['🦋','तितलियों से पूछो',['तितली'],'']],'वाह! फूल फिर गाने लगे!'),
    {say:'गुलाब ने तुम्हें जादुई बीज दिया! घर के आँगन में बोया, कल नया जादू उगेगा! कहानी ख़त्म, तुम हीरो हो!'}];
  steps[0].choices.forEach(function(c){c.right=true;});
  steps[1].choices.forEach(function(c){c.right=true;});
  return activity(stage,{id:'jaaduiKahani',intro:'जादुई कहानी! रास्ता तुम चुनोगे, कहानी वैसे ही बढ़ेगी!',steps:steps});
};
BUILDERS.kavita=function(stage){
  var poems=window.POEMS||[];
  var p=rnd(poems.filter(function(x){return x.lines.length<=6;})||poems);
  var steps=[{say:'आज की कविता — '+p.title+'! मेरे साथ बोलो!'}];
  p.lines.forEach(function(line){
    steps.push({tap:true,tapLabel:'बोलो',tapEmoji:p.emoji,tapTimes:1,
      say:line+' अब तुम बोलो, या मुझे छुओ!',
      praise:'वाह! '+line});
  });
  return activity(stage,{id:'kavita',bg:'animals',intro:'कविता वाड़ी! गाओ मेरे साथ!',steps:steps});
};
BUILDERS.sangeet=function(stage){
  var notes=[['🥁','ढोलक'],['🎹','पियानो'],['🎸','गिटार'],['🔔','घंटी'],['🎺','तुरही']];
  var steps=pick(notes,3).map(function(n){
    return askStep('सुनो! ये किसकी आवाज़ है? बोलो — '+n[1]+'!',
      [n[0],n[1],[n[1]]],
      pick(notes.filter(function(x){return x!==n;}),2).map(function(w){return [w[0],w[1],[w[1]],'ये '+w[1]+' है, उसकी आवाज़ अलग है!'];}),
      'शाबाश! '+n[1]+' बज उठा! '+n[1]+'! '+n[1]+'!');
  });
  steps.push({tap:true,tapLabel:'बजाओ',tapEmoji:'🎵',tapTimes:4,
    say:'अब सब साथ बजाओ! मुझे छुओ या बोलो — बजाओ!',praise:'वाह! क्या संगीत बना!'});
  return activity(stage,{id:'sangeet',intro:'सुर स्टूडियो! बाजे बजेंगे, तुम पहचानो!',steps:steps});
};
BUILDERS.naach=function(stage){
  var moves=[['🙌','हाथ ऊपर'],['👏','ताली बजाओ'],['🦶','पैर पटको'],['🌀','घूम जाओ'],['🤸','कूदो']];
  var steps=pick(moves,3).map(function(m){
    return {tap:true,tapLabel:m[1],tapEmoji:m[0],tapTimes:2,
      say:m[1]+'! मेरे साथ करो! बोलो — '+m[1]+'! या मुझे छुओ!',
      praise:'वाह! क्या नाच है! '+m[1]+'! '+m[1]+'!'};
  });
  return activity(stage,{id:'naach',intro:'नाचो नाचो! मैं बोलूँगा, तुम वैसे ही नाचना!',steps:steps});
};
BUILDERS.abc=function(stage){
  var letters=[['A','🍎','Apple'],['B','⚽','Ball'],['C','🐱','Cat'],['D','🐶','Dog'],['E','🐘','Elephant'],['F','🐟','Fish']];
  var steps=pick(letters,3).map(function(L){
    return askStep(L[0]+' से क्या होता है? बोलो — '+L[2]+'!',
      [L[1],L[2],[L[2].toLowerCase(),L[0].toLowerCase()],'',L[0]],
      pick(letters.filter(function(x){return x!==L;}),2).map(function(w){
        return [w[1],w[2],[w[2].toLowerCase()],'ये '+w[0]+' से '+w[2]+' है!',''+w[0]];}),
      'शाबाश! '+L[0]+' से '+L[2]+'! '+L[0]+'! '+L[0]+'!');
  });
  return activity(stage,{id:'abc',intro:'ABC मस्ती! अक्षर बोलो मेरे साथ!',steps:steps});
};
BUILDERS.varnmala=function(stage){
  var letters=[['अ','🍎','अनार'],['आ','🥭','आम'],['इ','🦎','इगुआना'],['उ','🦉','उल्लू'],['क','🕊️','कबूतर'],['ख','🐰','खरगोश'],['ग','🐮','गाय'],['घ','🏠','घर']];
  var steps=pick(letters,3).map(function(L){
    return askStep(L[0]+' से क्या होता है? बोलो — '+L[2]+'!',
      [L[1],L[2],[L[2]],'',L[0]],
      pick(letters.filter(function(x){return x!==L;}),2).map(function(w){
        return [w[1],w[2],[w[2]],'ये '+w[0]+' से '+w[2]+' है!',''+w[0]];}),
      'शाबाश! '+L[0]+' से '+L[2]+'! '+L[0]+'! '+L[0]+'!');
  });
  return activity(stage,{id:'varnmala',intro:'वर्णमाला खेल! अ आ इ ई, बोलो मेरे साथ!',steps:steps});
};
BUILDERS.sanskar=function(stage){
  var steps=[
    askStep('कोई मदद करे तो क्या कहते हैं?',['🙏','धन्यवाद',['धन्यवाद','शुक्रिया']],
      [['😤','कुछ नहीं',['कुछ नहीं'],'धन्यवाद कहना अच्छी बात है!'],['🏃','भाग जाते हैं',['भाग'],'भागना नहीं, धन्यवाद बोलो!']],
      'शाबाश! धन्यवाद! धन्यवाद! धन्यवाद!'),
    askStep('बड़ों से मिलो तो क्या कहते हैं?',['🙏','नमस्ते',['नमस्ते']],
      [['👋','बाय बाय',['बाय'],'बाय जाते समय कहते हैं! मिलते समय नमस्ते!'],['🤫','चुप रहते हैं',['चुप'],'चुप नहीं, नमस्ते बोलो!']],
      'शाबाश! नमस्ते! नमस्ते! नमस्ते!'),
    askStep('गलती हो जाए तो क्या कहते हैं?',['💛','माफ़ करो',['माफ़','सॉरी','sorry']],
      [['😡','गुस्सा करते हैं',['गुस्सा'],'गुस्सा नहीं, माफ़ करो बोलो!'],['🙈','छिप जाते हैं',['छिप'],'छिपना नहीं, माफ़ करो बोलो!']],
      'शाबाश! माफ़ करो कहना बहादुरी है!')];
  return activity(stage,{id:'sanskar',intro:'संस्कार खेल! प्यारी बातें सीखो!',steps:steps});
};
BUILDERS.prank=function(stage){
  var spots=[['🛋️','सोफ़े के पीछे'],['🚪','दरवाज़े के पीछे'],['🌳','पेड़ के पीछे'],['📦','डिब्बे में']];
  var hide=rnd(spots);
  var steps=[askStep('भूतू छिपा है! कहाँ छिपा होगा? गरम-ठंडा सुनो... तुम गरम हो रहे हो!',
    ['👻',hide[1],[hide[1].split(' ')[0]]],
    spots.filter(function(s){return s!==hide;}).slice(0,2).map(function(w){
      return [w[0],w[1],[w[1].split(' ')[0]],'यहाँ नहीं है! ठंडा ठंडा! फिर ढूँढो!'];}),
    'मिल गया भूतू! ही ही! डरना मना है, हँसना ज़रूरी है!')];
  steps[0].choices.forEach(function(c){if(!c.right)c.emoji=c.emoji;});
  return activity(stage,{id:'prank',intro:'छुपके छुपके! भूतू छिपा है, ढूँढो उसे!',steps:steps});
};
BUILDERS.vlog=function(stage){
  var steps=[
    askStep('आज व्लॉग में क्या दिखाएँ?',['🍳','रसोई का खाना',['रसोई','खाना']],
      [['🎤','चौपाल का गाना',['गाना'],''],['🌳','बाग़ की सैर',['बाग़'],'']],'वाह! कैमरा चालू!'),
    {tap:true,tapLabel:'एक्शन',tapEmoji:'🎬',tapTimes:3,
     say:'बोलो — एक्शन! या मुझे छुओ!',praise:'क्या दृश्य बना! सब हँस पड़े!'},
    {say:'व्लॉग तैयार! दादी को दिखाया, दादी की आँखें भर आईं। व्लॉग का मतलब है प्यार बाँटना!'}];
  steps[0].choices.forEach(function(c){c.right=true;});
  return activity(stage,{id:'vlog',intro:'व्लॉग स्टूडियो! परिवार की यादें बनाओ!',steps:steps});
};
BUILDERS.rahasya=function(stage){
  var steps=[
    askStep('दादी की चाबी खो गई! सुराग सुनो — जहाँ चाय बनती है, वहाँ देखो!',
      ['🍳','रसोई',['रसोई']],
      [['🛏️','सोने का कमरा',['कमरा'],'वहाँ चाय नहीं बनती! रसोई में देखो!'],
       ['🌳','बाग़',['बाग़'],'बाग़ में चाय नहीं बनती!']],
      'मिल गई चाबी! तुम तो जासूस हो!'),
    askStep('एक और सुराग — चाबी के पास मीठी खुशबू है! क्या है पास में?',
      ['🍯','शहद का डिब्बा',['शहद']],
      [['🧂','नमक',['नमक'],'नमक मीठा नहीं होता!'],['🌶️','मिर्च',['मिर्च'],'मिर्च तीखी होती है, मीठी नहीं!']],
      'शाबाश जासूस! रहस्य सुलझ गया!')];
  return activity(stage,{id:'rahasya',bg:'world-temple-castle',intro:'रहस्य! दादी की चाबी ढूँढो सुराग से!',steps:steps});
};
BUILDERS.paheli=function(stage){
  var items=[['🍎','सेब'],['🐶','कुत्ता'],['🌸','फूल'],['⚽','गेंद']];
  var steps=[];
  for(var i=0;i<2;i++){
    (function(){
      var it=rnd(items);
      var st=askStep('जोड़ी मिलाओ! '+it[1]+' की जोड़ी कहाँ है?',
        [it[0],it[1],[it[1]]],
        pick(items.filter(function(x){return x!==it;}),2).map(function(w){return [w[0],w[1],[w[1]],'ये '+w[1]+' है, जोड़ी नहीं मिली!'];}),
        'जोड़ी मिल गई! '+it[1]+'! '+it[1]+'!');
      st.before=function(G,S){
        S.sceneChoices=[{emoji:it[0],label:it[1],x:0.55,y:0.3,r:0.12,right:true}];
        return G.wait(900);
      };
      st.after=function(G,S){S.sceneChoices=null;return Promise.resolve();};
      steps.push(st);
    })();
  }
  return activity(stage,{id:'paheli',intro:'फोटो पहेली! जोड़ी मिलाओ!',steps:steps});
};
BUILDERS.chhupa=function(stage){
  var animals=[['🦎','छिपकली'],['🐍','साँप'],['🐀','चूहा'],['🐿️','गिलहरी'],['🐒','बंदर'],['🦚','मोर']];
  var steps=pick(animals,2).map(function(a){
    return askStep('कौन छुपा है पत्तों के पीछे? बोलो — '+a[1]+'!',
      [a[0],a[1],[a[1]]],
      pick(animals.filter(function(x){return x!==a;}),2).map(function(w){return [w[0],w[1],[w[1]],'ये '+w[1]+' है!'];}),
      'मिल गया! '+a[1]+'! '+a[1]+'! '+a[1]+'!');
  });
  return activity(stage,{id:'chhupa',bg:'animals',intro:'कौन छुपा है? पत्तों के पीछे देखो!',steps:steps});
};
BUILDERS.parivaar=function(stage){
  var fam=(window.Characters&&Characters.FAMILY)||[];
  var steps=fam.slice(0,4).map(function(f){
    return {tap:true,tapLabel:f.name,tapEmoji:f.emoji,tapTimes:1,
      say:'ये हैं '+f.name+'! '+f.desc+'! बोलो — नमस्ते '+f.name+'! या मुझे छुओ!',
      praise:'नमस्ते '+f.name+'! कितना प्यार है!'};
  });
  if(!steps.length)steps=[{say:'ये है हमारा प्यारा परिवार!'}];
  return activity(stage,{id:'parivaar',intro:'मेरा परिवार! सब से मिलो!',steps:steps});
};
BUILDERS.kamra=function(stage){
  var total=window.State?State.total():0;
  var items=[['🪟','रंगीन पर्दा',4],['🧸','बड़ा भालू',9],['🖼️','तस्वीर',15],['🌸','फूलों का गमला',22],['🎈','गुब्बारे',39],['👑','सुनहरा ताज',60]];
  var steps=items.slice(0,3).map(function(it){
    var has=total>=it[2];
    return {tap:true,tapLabel:it[1],tapEmoji:it[0],tapTimes:1,
      say:has?('ये है '+it[1]+'! तुम्हारे सितारों से खुला है! छुओ इसे!')
             :(it[1]+' के लिए '+it[2]+' सितारे चाहिए। अभी तुम्हारे पास '+total+' हैं। और खेलो, और कमाओ! मुझे छुओ!'),
      praise:has?'कितना सुंदर है!':'शाबाश! सितारे कमाते रहो!'};
  });
  return activity(stage,{id:'kamra',intro:'लड़्डू का कमरा! सितारों से सजावट खुलती है! तुम्हारे सितारे हैं '+total+'!',steps:steps});
};
BUILDERS.khazana=function(stage){
  var steps=[{tap:true,tapLabel:'खोलो',tapEmoji:'🎁',tapTimes:3,
    say:'आज का खज़ाना! बोलो — खोलो! या मुझे छुओ!',praise:'खज़ाना खुला! नया स्टिकर मिला! एल्बम में देखो!'}];
  return activity(stage,{id:'khazana',bg:'world-temple-castle',intro:'आज का खज़ाना! रोज़ एक surprise!',steps:steps});
};
BUILDERS.jaaduiDuniya=function(stage){
  var places=[['🌳','जंगल'],['🏖️','समुद्र'],['⛰️','पहाड़'],['🌻','बगीचा'],['🏰','किला'],['🌈','इंद्रधनुष']];
  var steps=pick(places,3).map(function(p){
    return askStep('कहाँ चलें? बोलो — '+p[1]+'!',
      [p[0],p[1],[p[1]]],
      pick(places.filter(function(x){return x!==p;}),2).map(function(w){return [w[0],w[1],[w[1]],''];}),
      'चलो '+p[1]+'! वाह, कितनी सुंदर जगह है!');
  });
  steps.forEach(function(s){s.choices.forEach(function(c){c.right=true;});});
  return activity(stage,{id:'jaaduiDuniya',intro:'जादुई दुनिया! बिना बटन, बोलो और चलो! जहाँ बोलोगे, वहाँ चलेंगे!',steps:steps});
};
BUILDERS.drawing=function(stage){
  var G=activity(stage,{id:'drawing',intro:'चित्रकारा! उँगली से रंग भरो! रंग चुनो बोलकर या छूकर, फिर चित्र बनाओ!',
    steps:[askStep('कौन सा रंग लोगे?',['🔴','लाल',['लाल','red']],
      [['🔵','नीला',['नीला','blue'],''],['🟢','हरा',['हरा','green'],'']],'वाह! अब उँगली घुमाओ और चित्र बनाओ!')]});
  G && 0;
  /* drawing surface: scene canvas ke upar apni parat */
  setTimeout(function(){
    var wrap=stage.querySelector('.sg-wrap'); if(!wrap)return;
    var dc=document.createElement('canvas'); dc.className='aw-draw';
    dc.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:4;touch-action:none;';
    wrap.appendChild(dc);
    var colors=['#ff3b30','#0a84ff','#30d158','#ffd60a','#bf5af2','#ff6482'];
    var bar=document.createElement('div');
    bar.style.cssText='position:absolute;top:56px;left:50%;transform:translateX(-50%);z-index:8;display:flex;gap:8px;';
    var cur=colors[0];
    colors.forEach(function(col){
      var b=document.createElement('button');
      b.style.cssText='width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:'+col+';box-shadow:0 3px 8px rgba(0,0,0,.3);cursor:pointer;';
      b.onclick=function(){cur=col;if(window.SFX)SFX.pop();};
      bar.appendChild(b);
    });
    var clear=document.createElement('button');clear.textContent='🧽';
    clear.style.cssText='width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:#fff;font-size:22px;cursor:pointer;';
    bar.appendChild(clear); wrap.appendChild(bar);
    function size(){var r=wrap.getBoundingClientRect();dc.width=r.width;dc.height=r.height;}
    size(); clear.onclick=function(){dc.getContext('2d').clearRect(0,0,dc.width,dc.height);};
    var drawing=false,lx=0,ly=0,ctx=dc.getContext('2d');
    dc.addEventListener('pointerdown',function(e){
      var r=dc.getBoundingClientRect();drawing=true;lx=e.clientX-r.left;ly=e.clientY-r.top;});
    dc.addEventListener('pointermove',function(e){
      if(!drawing)return;var r=dc.getBoundingClientRect();
      var x=e.clientX-r.left,y=e.clientY-r.top;
      ctx.strokeStyle=cur;ctx.lineWidth=14;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke();lx=x;ly=y;});
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){
      dc.addEventListener(ev,function(){drawing=false;});});
  },400);
  return G;
};

/* ---------- HOME: sab kuch ek screen par ---------- */
var MODULES=[
 ['🗺️','यात्रा','peakAdventure','यात्रा! चलो चलो!',1],
 ['🏛️','ख़ज़ाना मंदिर','temple','ख़ज़ाना मंदिर!',1],
 ['🏰','हँसी किला','castle','हँसी किला!',1],
 ['🦁','जानवर','jaanwar','जानवर दुनिया!'],
 ['🎤','सुनो-बोलो','sunoBolo','सुनो बोलो!'],
 ['🌈','रंग-आकार','rang','रंग और आकार!'],
 ['🍎','गिनती','ginti','गिनती मस्ती!'],
 ['🧼','आदतें','aadat','अच्छी आदतें!'],
 ['🧠','याद','yaad','याद खेल!'],
 ['📖','कहानी','kahani','कहानी वाड़ी!'],
 ['🪄','जादुई कहानी','jaaduiKahani','जादुई कहानी!'],
 ['🎶','कविता','kavita','कविता वाड़ी!'],
 ['🎨','चित्र','drawing','चित्रकारा!'],
 ['🎵','संगीत','sangeet','सुर स्टूडियो!'],
 ['💃','नाच','naach','नाचो नाचो!'],
 ['🔤','ABC','abc','ABC मस्ती!'],
 ['अ','वर्णमाला','varnmala','वर्णमाला खेल!'],
 ['🙏','संस्कार','sanskar','संस्कार खेल!'],
 ['😜','प्रैंक','prank','छुपके छुपके!'],
 ['🎥','व्लॉग','vlog','व्लॉग स्टूडियो!'],
 ['🔍','रहस्य','rahasya','रहस्य!'],
 ['🧩','पहेली','paheli','फोटो पहेली!'],
 ['👀','कौन छुपा','chhupa','कौन छुपा है?'],
 ['👨‍👩‍👧','परिवार','parivaar','मेरा परिवार!'],
 ['🏠','कमरा','kamra','लड़्डू का कमरा!'],
 ['🎁','खज़ाना','khazana','आज का खज़ाना!'],
 ['🌍','जादुई दुनिया','jaaduiDuniya','जादुई दुनिया!'],
 ['📚','एल्बम','album','स्टिकर एल्बम!'],
 ['👨‍👩‍👧‍👦','बड़ों के लिए','parents','बड़ों के लिए!']
];
function homeScreen(stage){
  stage.innerHTML='';
  var wrap=el('div','aw-home'); if(window.PIXAR_IMG)wrap.style.backgroundImage='url('+PIXAR_IMG['world-jungle']+')';
  var hero=el('div','aw-hero');
  var pose=el('img','aw-pose');pose.src=(window.PIXAR_IMG&&PIXAR_IMG['pose-wave'])||'assets/pixar/pose-wave.webp';pose.alt='';
  pose.onclick=function(){Speech.say('नमस्ते दोस्त! मैं लड़्डू! क्या खेलेंगे? बोलो या तस्वीर छुओ!');};
  var earBtn=el('button','sg-ear','👂🎤');
  earBtn.onclick=function(){var ok=window.VoiceFirst&&VoiceFirst.start(true);
    Speech.say(ok?'माइक चालू! बोलो, या तस्वीर छुओ!':'माइक नहीं मिला, कोई बात नहीं! तस्वीर छुओ!');};
  hero.append(pose,earBtn);
  var big=el('div','aw-big3');
  MODULES.slice(0,3).forEach(function(m,i){
    var b=el('button','aw-card');
    b.style.backgroundImage='url('+((window.PIXAR_IMG&&PIXAR_IMG[i===0?'world-jungle':'world-temple-castle'])||'')+')';
    b.innerHTML='<span class="aw-ico">'+m[0]+'</span><span class="aw-name">'+m[1]+'</span>';
    b.onclick=function(){go(m);};
    big.append(b);
  });
  var grid=el('div','aw-grid');
  MODULES.slice(3).forEach(function(m){
    var b=el('button','aw-tile');
    b.innerHTML='<span class="aw-tico">'+m[0]+'</span><span class="aw-tname">'+m[1]+'</span>';
    b.onclick=function(){go(m);};
    grid.append(b);
  });
  var ver=el('div','sg-ver','✨ नया v13 3D दुनिया');
  wrap.append(hero,big,grid,ver);
  stage.append(wrap);
  function go(m){
    if(window.VoiceFirst)VoiceFirst.start(true);
    if(window.SFX)SFX.ding(); Speech.say(m[3]);
    setTimeout(function(){App.nav(m[2]);},800);
  }
  setTimeout(function(){
    if(document.body.contains(wrap))
      Speech.say('क्या खेलेंगे? बोलो या तस्वीर छुओ! यात्रा, जानवर, कहानी, कविता, चित्र, नाच — सब कुछ है!');
  },600);
}
/* awaaz se har module khule */
if(window.VoiceWorld){
  VoiceWorld.onCommand(function(text){
    if(!window.App||App.lastNav.name!=='home')return;
    var t=String(text||'').toLowerCase();
    for(var i=0;i<MODULES.length;i++){
      var m=MODULES[i];
      if(t.indexOf(m[1].toLowerCase())!==-1){App.nav(m[2]);return;}
    }
  });
}
if(window.App){
  App.screens.home=homeScreen;
  Object.keys(BUILDERS).forEach(function(k){App.screens[k]=BUILDERS[k];});
  /* purane naam bhi naye live module par jayein, 2D tick wala na bache */
  App.screens.peakAnimals=BUILDERS.jaanwar;
  App.screens.peakBolo=BUILDERS.sunoBolo;
  App.screens.peakListen=BUILDERS.sunoBolo;
  App.screens.peakSpeak=BUILDERS.sunoBolo;
  App.screens.peakRang=BUILDERS.rang;
  App.screens.peakGinti=BUILDERS.ginti;
  App.screens.peakCount=BUILDERS.ginti;
  App.screens.peakHowMany=BUILDERS.ginti;
  App.screens.peakAadat=BUILDERS.aadat;
  App.screens.peakHabit=BUILDERS.aadat;
  App.screens.peakYaad=BUILDERS.yaad;
  App.screens.peakYaad1=BUILDERS.yaad;
  App.screens.peakYaad2=BUILDERS.yaad;
  App.screens.peakWorld=BUILDERS.jaaduiDuniya;
  App.screens.peak=homeScreen;
  App.screens.poems=BUILDERS.kavita;
  App.screens.istory=BUILDERS.jaaduiKahani;
  App.screens.kamra=BUILDERS.kamra;
  App.screens.family=BUILDERS.parivaar;
  App.screens.animals=BUILDERS.jaanwar;
  App.screens.zone=homeScreen;
  App.screens.game=homeScreen;
  App.screens.story=BUILDERS.kahani;
}
window.AllWorld={MODULES:MODULES,BUILDERS:BUILDERS,activity:activity};
})();
