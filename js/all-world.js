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
var EMOJI_FONT='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
var _imgCache={};
window.__gateImg=function(src){return imgFor(src);};
function imgFor(src){if(!src)return null;if(!_imgCache[src]){var im=new Image();im.src=src;_imgCache[src]=im;}return _imgCache[src];}
/* MIC imaandaari: 'bolo' tabhi kaho jab recognition asal mein sun raha ho.
   Tap ko kabhi 'bola' nahi kehte; mic band ho to sirf 'chhuo' kaho. */
function micLive(){try{return !!(window.VoiceWorld&&VoiceWorld.isListening&&VoiceWorld.isListening());}catch(e){return false;}}
function micSupported(){return !!(window.VoiceWorld&&VoiceWorld.supported);}
function micPhrase(txt){
  txt=String(txt||'');
  txt=txt.replace(/या मुझे छुओ/g,'या चमकती चीज़ छुओ').replace(/मुझे छुओ/g,'चमकती चीज़ छुओ');
  if(micLive())return txt;
  return txt.replace(/बोलो या तस्वीर छुओ/g,'तस्वीर छुओ')
    .replace(/बोलो या छुओ/g,'छुओ').replace(/बोलकर या छुओ/g,'छुओ')
    .replace(/छुओ या बोलो/g,'छुओ').replace(/बोलो, या छुओ/g,'छुओ');
}

/* sticker asal condition: kaun sa khel poora karne par kaun sa sticker.
   Sirf wahi sticker milta hai jiski shart album mein likhi hai —
   parivaar/jaaduiDuniya ka apna sticker nahi hai, isliye woh kisi
   doosre ka sticker nahi dete; khazana roz ka k1-k6 khud deta hai;
   kahani chuni hui kahani (s1-s6) ka sticker deti hai (neeche). */
var STICKER_FOR={jaanwar:['suno','जानवर'],sunoBolo:['bolo','सुनो-बोलो'],rang:['color','रंग-आकार'],
 ginti:['ginti','गिनती'],aadat:['manners','आदतें'],yaad:['dhundho','याद'],
 jaaduiKahani:['istory','जादुई कहानी'],kavita:['kavita','कविता'],drawing:['craft','चित्र'],
 sangeet:['music','संगीत'],naach:['dance','नाच'],abc:['abc','एबीसी'],varnmala:['varn','वर्णमाला'],
 sanskar:['manners','संस्कार'],prank:['prank','प्रैंक'],vlog:['vlog','व्लॉग'],rahasya:['mystery','रहस्य'],
 paheli:['puzzle','पहेली'],chhupa:['dhundho','कौन छिपा'],kamra:['kamra','कमरा']};
var STICKER_HOW={
 prank:'प्रैंक खेल पूरा करो',vlog:'व्लॉग खेल पूरा करो',color:'रंग-आकार खेल पूरा करो',
 mystery:'रहस्य खेल पूरा करो',craft:'चित्र खेल पूरा करो',music:'संगीत खेल पूरा करो',
 dance:'नाच खेल पूरा करो',abc:'एबीसी खेल पूरा करो',varn:'वर्णमाला खेल पूरा करो',
 ginti:'गिनती खेल पूरा करो',manners:'आदतें या संस्कार — कोई एक खेल पूरा करो',
 istory:'जादुई कहानी पूरी करो',puzzle:'पहेली खेल पूरा करो',
 dhundho:'याद या कौन छिपा — कोई एक खेल पूरा करो',kamra:'कमरा खेल पूरा करो',
 kavita:'कविता खेल पूरा करो',suno:'जानवर खेल पूरा करो',bolo:'सुनो-बोलो खेल पूरा करो',
 yatra:'यात्रा खेल पूरा करो',khazana:'ख़ज़ाना मंदिर पूरा करो',
 'hansi-kila':'हँसी किला पूरा करो',guru:'सारी 6 कहानियाँ पूरी करो',
 'peak-animals':'जानवर खेल पूरा करो','peak-bolo':'सुनो-बोलो खेल पूरा करो',
 'peak-rang':'रंग-आकार खेल पूरा करो','peak-ginti':'गिनती खेल पूरा करो',
 'peak-aadat':'आदतें खेल पूरा करो','peak-yaad':'याद खेल पूरा करो',
 k1:'आज का खज़ाना खोलो',k2:'आज का खज़ाना खोलो',k3:'आज का खज़ाना खोलो',
 k4:'आज का खज़ाना खोलो',k5:'आज का खज़ाना खोलो',k6:'आज का खज़ाना खोलो'};
['s1','s2','s3','s4','s5','s6'].forEach(function(id){
 var st=(window.STORIES||[]).filter(function(x){return x.id===id;})[0];
 STICKER_HOW[id]='कहानी खेल में '+(st?'“'+st.title+'”':'ये कहानी')+' पूरी करो';});

/* ---- volume (parents gate ke peeche se badalta hai) ----
   State.data.volume (0-100) mein save hota hai; 0 = poori awaaz band
   (State.data.sound=false + SFX mute). Jaanwar recordings ka volume
   yahin se lagta hai. NOTE parent ke liye: speech.js u.volume=1 aur
   audio.js master gain abhi State.data.volume nahi padhte — wahan
   window.__ladduVolume/State.data.volume jodna baaki hai. */
function currentVolume(){
  if(window.State&&typeof State.data.volume==='number')
    return Math.max(0,Math.min(100,State.data.volume));
  return (window.State&&!State.data.sound)?0:100;}
function setVolume(v){
  v=Math.max(0,Math.min(100,Math.round(v)||0));
  window.__ladduVolume=v;
  if(window.State){State.data.volume=v;State.data.sound=v>0;State.save();}
  if(window.SFX){
    if(SFX.setMuted)SFX.setMuted(v===0);
    if(SFX._animalCache)Object.keys(SFX._animalCache).forEach(function(k){
      try{SFX._animalCache[k].volume=v/100;}catch(e){}});}
  return v;}
window.__ladduVolume=currentVolume();

/* ---------- generic live-scene activity ---------- */
function activity(stage,cfg){
  var G=SceneGames._test.makeScene(stage,cfg.kind||'yatra');
  var S={cam:0,heroX:0.3,walk:0,walking:false,point:false,jump:0,sceneChoices:null,
    heroY:0.72,finale:false,stop:-1,theme:null};
  S.awActivity=true;G.debugState=S;
  /* module ki pehchan id se pakki — intro ki boli se andaza nahi.
     Naach par dance pehle frame se on, extraDraw ke bharose nahi. */
  var mk=cfg.id==='drawing'?'chitra':cfg.id==='jaaduiKahani'?'kahani':cfg.id;
  G.moduleKind=mk;S.moduleKind=mk;
  S.dance=cfg.id==='naach';S.action=S.dance?'dance':null;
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
    /* har choice = asal cheez + naam ki patti; khaali gola kabhi nahi */
    function drawChoice(ch){
      if(S.teachLock)c.globalAlpha=0.45;
      if(ch.gateMode){c.globalAlpha=1;return;} /* v25 darwaza overlay mein, card nahi */
      var bounce=Math.sin(t*3+ch.x*9)*H*0.01;
      var cx=ch.x*W,cy=ch.y*H+bounce,r=u*0.105;
      c.save();c.textAlign='center';c.textBaseline='middle';
      if(ch.ringOnly){ /* emoji card peeche extraDraw mein hai; yahan sirf ghera */
        var rr3=(ch.ringR||0.11)*u*(1+Math.sin(t*4)*0.04);
        c.strokeStyle='#ffd93d';c.lineWidth=Math.max(4,u*0.012);
        c.setLineDash([u*0.03,u*0.02]);
        c.beginPath();c.roundRect(cx-rr3,cy-rr3*0.92,rr3*2,rr3*1.84,u*0.04);c.stroke();
        c.setLineDash([]);c.restore();return;
      }
      c.fillStyle='rgba(255,255,255,0.94)';
      c.strokeStyle=ch.locked?'#b8a88f':'#ffd93d';c.lineWidth=5;
      c.beginPath();c.arc(cx,cy,r,0,7);c.fill();c.stroke();
      if(ch.img){
        var im=imgFor(ch.img);
        if(im&&im.complete&&im.naturalWidth){
          c.save();c.beginPath();c.arc(cx,cy-r*0.14,r*0.8,0,7);c.clip();
          var sc=Math.max((r*1.6)/im.naturalWidth,(r*1.6)/im.naturalHeight);
          c.drawImage(im,cx-im.naturalWidth*sc/2,cy-r*0.14-im.naturalHeight*sc/2,
            im.naturalWidth*sc,im.naturalHeight*sc);c.restore();
        }else{c.font=(u*0.13)+'px '+EMOJI_FONT;c.fillText(ch.emoji||'⭐',cx,cy-r*0.14);}
      }else if(ch.shape){
        var sx=cx,sy=cy-r*0.2,sr=u*0.08;
        c.fillStyle=ch.fill||'#ff9500';
        c.strokeStyle='rgba(90,50,0,.6)';c.lineWidth=Math.max(3,u*0.008);
        c.beginPath();
        if(ch.shape==='swatch')c.arc(sx,sy,r*0.8,0,7); /* rang poora bhara gola:
           peela bhi safed par saaf, chaukor aakaar se koi uljhan nahi */
        else if(ch.shape==='circle')c.arc(sx,sy,sr,0,7);
        else if(ch.shape==='square')c.roundRect(sx-sr*0.92,sy-sr*0.92,sr*1.84,sr*1.84,8);
        else if(ch.shape==='triangle'){c.moveTo(sx,sy-sr*1.02);c.lineTo(sx+sr*1.02,sy+sr*0.88);c.lineTo(sx-sr*1.02,sy+sr*0.88);c.closePath();}
        else if(ch.shape==='star'){for(var si2=0;si2<10;si2++){var aa=-Math.PI/2+si2*Math.PI/5;
          var rr2=si2%2?sr*0.44:sr*0.98;var xx=sx+Math.cos(aa)*rr2,yy=sy+Math.sin(aa)*rr2;
          if(si2===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);}c.closePath();}
        else if(ch.shape==='heart'){c.moveTo(sx,sy+sr*0.92);
          c.bezierCurveTo(sx-sr*1.25,sy-sr*0.15,sx-sr*0.6,sy-sr*1.05,sx,sy-sr*0.3);
          c.bezierCurveTo(sx+sr*0.6,sy-sr*1.05,sx+sr*1.25,sy-sr*0.15,sx,sy+sr*0.92);}
        c.fill();c.stroke();
      }else if(ch.big){
        c.font='900 '+(u*0.135)+'px "Baloo 2",sans-serif';c.fillStyle='#7a3b00';
        c.fillText(ch.big,cx,cy-r*0.44);
        c.font=(u*0.072)+'px '+EMOJI_FONT;
        c.fillText(ch.emoji||'',cx,cy+r*0.22);
      }else{
        c.font=(u*0.13)+'px '+EMOJI_FONT;
        /* patto wale mein dost upar khiska hua, taaki sirf sir/kaan jhaanke */
        c.fillText(ch.emoji||'⭐',cx,cy-r*(ch.leaves?0.52:0.18));
      }
      if(ch.peeking){c.font=(u*0.075)+'px '+EMOJI_FONT;
        c.fillText(ch.peeking,cx+r*0.78,cy-r*0.78);}
      if(ch.leaves){
        /* PATTO KA PARDA asal mein chhupaye: gole ke andar ghane patte,
           neeche ke ~2/3 hisse par, kinare upar tak; beech-upar chhoti
           khidki jahan se dost jhaankta hai. Naam ki patti bhi nahi. */
        c.save();c.beginPath();c.arc(cx,cy,r*0.97,0,7);c.clip();
        var greens=['#1e7d32','#2e9e44','#43b34d','#66c25a','#2f8f3a'];
        var seed=Math.round(ch.x*100)+Math.round(ch.y*57);
        for(var li=0;li<46;li++){
          var lx=cx+(((li*37+seed*13)%100)/100-0.5)*r*1.95;
          var ly=cy-r*0.08+(((li*53+seed*7)%100)/100)*r*1.12;
          /* upar-beech ki khidki khaali rakho */
          if(Math.abs(lx-cx)<r*0.45&&ly<cy+r*0.02)continue;
          var la=((li*29+seed)%180)*Math.PI/180,ll=r*(0.34+((li*17)%10)/38);
          c.save();c.translate(lx,ly);c.rotate(la);
          c.fillStyle=greens[li%greens.length];
          c.beginPath();c.ellipse(0,0,ll,ll*0.42,0,0,7);c.fill();
          c.strokeStyle='rgba(10,70,20,.55)';c.lineWidth=2;
          c.beginPath();c.moveTo(-ll,0);c.lineTo(ll,0);c.stroke();
          c.restore();
        }
        c.restore();
        c.strokeStyle='#1e7d32';c.lineWidth=4;
        c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();
      }
      if(ch.locked){
        c.fillStyle='rgba(90,80,70,.42)';
        c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
        c.font=(u*0.09)+'px '+EMOJI_FONT;c.fillText('🔒',cx,cy-r*0.18);
      }
      if(ch.label&&!ch.big&&!ch.noLabel){
        var fs=u*0.042;
        c.font='800 '+fs+'px "Baloo 2",sans-serif';
        while(c.measureText(ch.label).width>r*1.86&&fs>10){fs-=1;
          c.font='800 '+fs+'px "Baloo 2",sans-serif';}
        var pw2=c.measureText(ch.label).width+18,ph2=fs*1.55;
        c.fillStyle='#fff8e6';c.strokeStyle='#f0a840';c.lineWidth=3;
        c.beginPath();c.roundRect(cx-pw2/2,cy+r-ph2*0.62,pw2,ph2,ph2/2);c.fill();c.stroke();
        c.fillStyle='#7a3b00';c.fillText(ch.label,cx,cy+r-ph2*0.62+ph2/2+1);
      }
      c.restore();
    }
    if(S.sceneChoices)S.sceneChoices.forEach(drawChoice);
    if(cfg.extraDraw)cfg.extraDraw(c,W,H,t,S); /* v31 tray card ke upar */
    if(S.scenePanel){
      /* long mode (kahani panna / paheli clue): bada panel, chhota font,
         asal text width se wrap hokar poora fit ho, sub mein title+panna */
      var lng=!!S.scenePanel.long;
      var pw=lng?Math.min(W*0.92,640):Math.min(W*0.86,560);
      var px=W/2-pw/2,py=lng?H*0.05:H*0.1;
      c.textAlign='center';c.textBaseline='middle';
      var fs=lng?Math.max(14,u*0.042):Math.max(14,u*0.045),lines=[];
      if(S.scenePanel.text){
        var wrap=function(size){
          c.font='800 '+size+'px "Baloo 2",sans-serif';
          var out=[],line='';
          String(S.scenePanel.text).split(' ').forEach(function(w){
            var trial=line?line+' '+w:w;
            if(line&&c.measureText(trial).width>pw*0.88){out.push(line);line=w;}
            else line=trial;});
          if(line)out.push(line);return out;};
        lines=wrap(fs);
        var maxLines=lng?6:3;
        while(lines.length>maxLines&&fs>12){fs-=1.5;lines=wrap(fs);}
        lines=lines.slice(0,maxLines);
      }
      var lineH=fs*1.3,emojiH=lng?u*0.11:u*0.17,subH=S.scenePanel.sub?u*0.07:u*0.02;
      var need=emojiH+lines.length*lineH+subH+u*0.05;
      var ph=lng?Math.min(H*0.5,Math.max(need,Math.min(H*0.34,u*0.58))):H*0.3;
      c.fillStyle='rgba(255,248,230,.96)';c.strokeStyle='#f0a840';c.lineWidth=5;
      c.beginPath();c.roundRect(px,py,pw,ph,26);c.fill();c.stroke();
      c.font=(lng?u*0.085:u*0.17)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.fillText(S.scenePanel.emoji||'⭐',W/2,py+emojiH*0.55);
      if(lines.length){c.font='800 '+fs+'px "Baloo 2",sans-serif';c.fillStyle='#7a3b00';
        var ty=py+emojiH+lineH/2;
        lines.forEach(function(ln,li){c.fillText(ln,W/2,ty+li*lineH);});}
      if(S.scenePanel.sub){c.font='800 '+Math.max(12,u*0.04)+'px "Baloo 2",sans-serif';
        c.fillStyle='#a63a00';c.fillText(S.scenePanel.sub,W/2,lng?py+emojiH+lines.length*lineH+subH*0.62:py+ph-subH*0.55);}
    }
    if(S.seqStrip){
      /* YAAD strip: 3 dabbe upar, ek-ek bhare, phir ? ? ? — ask mein bhi dikhe */
      var strip=S.seqStrip,box=u*0.16,gap=u*0.035;
      var sw=box*3+gap*2+u*0.08,sh=box+u*0.11,sx=W/2-sw/2,sy=H*0.045;
      c.fillStyle='rgba(255,248,230,.96)';c.strokeStyle='#f0a840';c.lineWidth=5;
      c.beginPath();c.roundRect(sx,sy,sw,sh,24);c.fill();c.stroke();
      c.textAlign='center';c.textBaseline='middle';
      c.font='800 '+Math.max(12,u*0.04)+'px "Baloo 2",sans-serif';c.fillStyle='#a63a00';
      c.fillText(strip.hidden?'🧠 याद करके छुओ!':'👀 एक-एक देखो, क्रम याद रखो!',W/2,sy+u*0.045);
      for(var bi=0;bi<3;bi++){
        var bx=sx+u*0.04+bi*(box+gap),by=sy+u*0.085;
        c.fillStyle='#fff';c.strokeStyle=strip.hidden?'#e85d2f':'#f0a840';c.lineWidth=4;
        c.beginPath();c.roundRect(bx,by,box,box,18);c.fill();c.stroke();
        /* kram ank 1,2,3 har dabbe par saaf */
        c.font='900 '+Math.max(11,u*0.038)+'px "Baloo 2",sans-serif';c.fillStyle='#fff';
        c.beginPath();c.arc(bx+u*0.035,by+u*0.035,u*0.032,0,7);c.fillStyle='#a63a00';c.fill();
        c.fillStyle='#fff';c.fillText(String(bi+1),bx+u*0.035,by+u*0.037);
        var showItem=(strip.revealed&&strip.revealed[bi])||(!strip.hidden&&strip.current===bi);
        if(showItem){
          c.font=(u*0.09)+'px '+EMOJI_FONT;
          c.fillText(strip.items[bi]||'⭐',bx+box/2,by+box*0.4);
          c.font='800 '+Math.max(11,u*0.04)+'px "Baloo 2",sans-serif';c.fillStyle='#7a3b00';
          c.fillText((strip.labels&&strip.labels[bi])||'',bx+box/2,by+box*0.8);
        }else if(strip.hidden){
          c.font='900 '+(u*0.12)+'px "Baloo 2",sans-serif';c.fillStyle='#a63a00';
          c.fillText('?',bx+box/2,by+box/2);
        }else if(bi<strip.filled){
          c.font='900 '+(u*0.09)+'px "Baloo 2",sans-serif';c.fillStyle='#30d158';
          c.fillText('✓',bx+box/2,by+box/2);
        }else{
          c.font='900 '+(u*0.07)+'px "Baloo 2",sans-serif';c.fillStyle='#d8c9a8';
          c.fillText('·',bx+box/2,by+box/2);
        }
      }
    }
    /* generated Laddu pose sprite — chalta/ishara/kudta */
    if(S.walking)S.walk+=0.14;
    var pose=S.finale?'pose-jump':S.point?'pose-point':S.walking?'pose-walk':'pose-wave';
    var pi=IMG[pose];
    var bob=S.walking?Math.abs(Math.sin(S.walk))*u*0.03:Math.sin(t*2)*u*0.012;
    var jy=(S.jump?Math.sin(S.jump*Math.PI)*H*0.13:0)+(S.dance?Math.abs(Math.sin(t*9))*H*0.05:0);
    var danceX=S.dance?Math.sin(t*4.5)*W*0.03:0;
    var ph=u*0.52,pw=ph*0.72;
    /* kamra (cfg.room) poora opaque paint hota hai — peeche ka 3D
       character dhak jata hai, isliye wahan sprite hi character hai */
    var showSprite=!G.three||cfg.room;
    c.fillStyle=showSprite?'rgba(0,0,0,.20)':'rgba(0,0,0,0)';
    c.beginPath();c.ellipse(S.heroX*W+danceX,H*0.9,pw*0.42,u*0.035,0,0,7);c.fill();
    if(showSprite&&pi&&pi.complete&&pi.naturalWidth){
      if(S.dance){ /* naach: sprite bhi jhoome, khada na rahe */
        c.save();
        c.translate(S.heroX*W+danceX,H*0.9-bob-jy);
        c.rotate(Math.sin(t*4.5)*0.13);
        c.drawImage(pi,-pw/2,-ph,pw,ph);
        c.restore();
      }else c.drawImage(pi,S.heroX*W+danceX-pw/2,H*0.9-ph-bob-jy,pw,ph);
    }
    if(G.finishChoices)G.finishChoices.forEach(drawChoice);
  };
  function walk(dur){
    S.walking=true;S.point=false;var cam0=S.cam;
    return G.animate(dur||1800,function(p){S.cam=cam0+p*900;})
      .then(function(){S.walking=false;});
  }
  function celebrate(){
    if(window.LadduTeach)LadduTeach.celebrate(); /* jeet: dil refill */
    S.finale=true;if(window.SFX)SFX.jingle();if(window.FX)FX.rain();
    G.burst(0.5,0.35,['⭐','🎉','✨','🎈'],22);
    return G.animate(700,function(p){S.jump=p;}).then(function(){S.jump=0;S.finale=false;});
  }
  function stepPrompt(st){
    if(st.prompt)return micPhrase(st.prompt);
    if(st.choices){
      var rr=st.choices.filter(function(x){return x.right;});
      if(rr.length===1)return '👆 सही चीज़ छुओ'+(micLive()?' या बोलो':'')+'!';
      return '👆 अपनी पसंद छुओ'+(micLive()?' या बोलो':'')+'!';
    }
    if(st.tap)return '👆 छुओ: '+(st.tapLabel||'छुओ')+(micLive()?' 🎤 या बोलो':'');
    var txt=micPhrase(String(st.say||cfg.intro||''));
    var parts=txt.match(/[^!?।]+[!?।]?/g)||[txt],out=(parts[0]||'').trim();
    if(out.length<25&&parts[1])out=(out+' '+parts[1].trim()).trim();
    if(out.length>72)out=out.slice(0,72).trim()+'…';
    return '👆 '+out;
  }
  function showChoices(st){
    var pos=st.lowerChoices?[[.55,.6],[.74,.54],[.9,.63],[.66,.76]]
                           :[[.57,.46],[.76,.38],[.9,.52],[.68,.66]];
    st.choices.forEach(function(ch,k){ch.x=pos[k%4][0];ch.y=pos[k%4][1];ch.r=0.13;});
    S.sceneChoices=st.choices;
  }
  function hideBubble(st){
    /* Yaad/Kavita/Ginti/Sangeet mein bubble chhupana nahi hai:
       woh chhota hokar kinare chala jata hai (sg-bubble-side),
       panel khula rehta hai aur boli hui baat bhi dikhti hai */
    if(['yaad','kavita','ginti','sangeet'].indexOf(cfg.id)!==-1)return;
    if(st&&(st.hideBubble||S.scenePanel)){
      var b=stage.querySelector('.sg-bubble');if(b)b.classList.add('hidden');}
  }
  /* TAP imaandaari: sirf चमकती cheez par tap ginega, kahin bhi tap nahi;
     awaaz se sahi shabd aaye tabhi voice-count. Tap = bola kabhi nahi. */
  function tapWait(hot,keys,times,sayText,onEach){
    return new Promise(function(resolve){
      var done=0,hintT=null;
      hot.right=true;hot.keys=keys;S.sceneChoices=[hot];
      function dots(){return '⭐'.repeat(done)+'☆'.repeat(Math.max(0,times-done));}
      function prompt(){return '👆 छुओ: '+(hot.label||'छुओ')+' '+dots()+(micLive()?' 🎤 बोलकर भी चलेगा':'');}
      function listen(){
        if(!G.alive)return resolve();
        if(G.spawnGates)G.spawnGates([hot],function(ch){
          if(G.waiting)G.waiting.choose(ch,null,'run');});
        G.hotspots=[hot];
        G.waiting={choices:[hot],hint:false,choose:function(c){
          if(hintT)clearTimeout(hintT);
          if(!c){G.say('सुना, समझ नहीं आया! चमकती चीज़ छुओ — '+(hot.label||'')+'!').then(listen);return;}
          done++;if(onEach)onEach(done);
          G.burst(hot.x,hot.y,['⭐','✨'],8);
          if(done>=times){if(G.clearGates)G.clearGates();G.waiting=null;G.hotspots=[];
            if(window.State&&State.addBonus)State.addBonus(1);
            if(G.showPrompt)G.showPrompt(null);resolve();}
          else{if(G.showPrompt)G.showPrompt(prompt());listen();}
        }};
        if(G.showPrompt)G.showPrompt(prompt());
        hintT=setTimeout(function(){
          if(G.waiting&&G.waiting.choices[0]===hot){G.waiting.hint=true;
            if(G.showPrompt)G.showPrompt('👆 चमकती जगह छुओ — '+(hot.label||'')+'! '+dots());}},7000);
      }
      /* v30 teach/listen lock: pehle boli suno, tez tap bypass band */
      if(sayText){
        G.hotspots=[];G.waiting=null;if(G.clearGates)G.clearGates();
        G.teachUntil=performance.now()+1800;S.teachLock=true;
        if(window.LadduTeach)LadduTeach.teach();
        if(G.showPrompt)G.showPrompt('📚 पहले सीखो — सुनो और देखो!');
        Promise.all([G.say(micPhrase(sayText)),
          new Promise(function(r){setTimeout(r,1800);})]).then(function(){
          G.teachUntil=0;S.teachLock=false;
          if(window.LadduTeach)LadduTeach.listen();
          listen();});
      }else listen();
    });
  }
  /* intro chhota: pehla vakya (+ doosra agar kul <=26 akshar) —
     boli ~3s ke andar, poora lamba intro nahi. Baaki nirdesh
     pehle step ke prompt/sawal mein turant aata hai. */
  function shortIntro(txt){
    var parts=String(txt||'').match(/[^!?।]+[!?।]?/g)||[];
    var out='';
    for(var i=0;i<parts.length;i++){
      var p=parts[i].trim();if(!p)continue;
      if(out&&(out.length+1+p.length)>26)break;
      out=out?out+' '+p:p;
      if(out.length>=18)break;
    }
    return out||String(txt||'').slice(0,26);
  }
  async function run(){
    /* prompt ek hi jagah: sirf prompt-patti. Wahi baat bubble/
       caption banner mein doosri baar nahi (noBubble), aur walk
       boli ke saath-saath — intro kul ~3s, 10-15s nahi. */
    S.point=true;
    var intro=micPhrase(shortIntro(cfg.intro));
    if(G.showPrompt)G.showPrompt('🎯 '+intro);
    if(G.introPhase)G.introPhase(true);
    var introWalk=walk(600);
    await G.say(intro,null,{noBubble:true,maxMs:2200});
    await introWalk;
    if(G.introPhase)G.introPhase(false);
    for(var i=0;i<cfg.steps.length;i++){
      var st=cfg.steps[i];
      if(G.setProgress)G.setProgress(i,cfg.steps.length);
      if(G.showPrompt)G.showPrompt(stepPrompt(st));
      if(st.walk!==false&&i>0)await walk(800);
      S.point=true;
      if(st.before)await st.before(G,S);
      hideBubble(st);
      if(!G.alive)return;
      if(st.waitFor){
        if(G.showPrompt)G.showPrompt(stepPrompt(st));
        var wp=st.waitFor(G,S);hideBubble(st);await wp;
        if(st.after)await st.after(G,S,null);
      }else if(st.choices){
        showChoices(st);
        var askP=G.ask(st.choices,micPhrase(st.say),{
          hintSay:st.hint?micPhrase(st.hint):undefined,
          again:micLive()?undefined:'मैं सुन रहा हूँ! चमकती चीज़ छुओ, तुम कर सकते हो!',
          prompt:stepPrompt(st)});
        hideBubble(st);
        if(G.showPrompt)G.showPrompt(stepPrompt(st));
        var c=await askP;
        S.sceneChoices=null;
        var pr=st.praiseFn?st.praiseFn(c):st.praise;
        await G.say(micPhrase(pr||('शाबाश! '+(c?c.label:'')+'!')));
        if(st.after)await st.after(G,S,c);
        if(st.branch){var extra=st.branch(c);if(extra&&extra.length)
          cfg.steps.splice.apply(cfg.steps,[i+1,0].concat(extra));}
      }else if(st.tap){
        var hot={id:'tap',label:st.tapLabel||'छुओ',emoji:st.tapEmoji||'⭐',
          x:st.tapX||0.72,y:st.tapY||0.5,r:st.tapR||0.15,right:true,
          img:st.tapImg||null,locked:!!st.tapLocked,peeking:st.tapPeek||null,
          ringOnly:!!st.tapRingOnly,ringR:st.tapRingR||0.11};
        var tp=tapWait(hot,st.tapKeys||[st.tapLabel||'छुओ'],st.tapTimes||1,st.say,st.onTap);
        hideBubble(st);
        await tp;
        S.sceneChoices=null;
        await G.say(micPhrase(st.praise||'शाबाश! बहुत बढ़िया!'));
        if(st.after)await st.after(G,S,null);
        if(st.branch){var extra2=st.branch(null);if(extra2&&extra2.length)
          cfg.steps.splice.apply(cfg.steps,[i+1,0].concat(extra2));}
      }else{
        if(st.say){var sp=G.say(micPhrase(st.say));hideBubble(st);await sp;}
        if(st.after)await st.after(G,S,null);
      }
      if(!G.alive)return;
    }
    if(G.setProgress)G.setProgress(cfg.steps.length,cfg.steps.length);
    await celebrate();
    if(window.State&&State.recordStars)State.recordStars(cfg.id,3);
    var _st=STICKER_FOR[cfg.id];
    var _sid=cfg.stickerId?cfg.stickerId():(_st?_st[0]:null);
    if(_sid&&window.State&&State.award){State.award(_sid);
      if(/^s[1-6]$/.test(_sid)&&['s1','s2','s3','s4','s5','s6'].every(function(x){
        return State.data.stickers[x];}))State.award('guru');
      var _peak={'jaanwar':'peak-animals','sunoBolo':'peak-bolo','rang':'peak-rang',
        'ginti':'peak-ginti','aadat':'peak-aadat','yaad':'peak-yaad'}[cfg.id];
      if(_peak)State.award(_peak);}
    if(cfg.onFinish)cfg.onFinish();
    var again={id:'again',label:'फिर खेलो',emoji:'🔁',keys:['फिर','नया','again'],x:0.36,y:0.68,r:0.12,right:true};
    var homeC={id:'home',label:'घर',emoji:'🏡',keys:['घर','ghar','home'],x:0.64,y:0.68,r:0.12,right:true};
    G.finishChoices=[again,homeC];
    var finPrompt='👆 फिर खेलो 🔁 या घर 🏡 — छुओ'+(micLive()?' या बोलो':'')+'!';
    var doneP=G.ask([again,homeC],
      micPhrase(cfg.doneSay||'हो गया! फिर खेलना है तो फिर खेलो छुओ, घर जाना है तो घर छुओ!'),
      {prompt:finPrompt,again:micLive()?undefined:'फिर खेलो या घर — कोई एक छुओ!'});
    if(G.showPrompt)G.showPrompt(finPrompt);
    var c2=await doneP;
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
  var cs=[ch(right[0],right[1],right[2],true,'',right[4]||right[3])];
  wrongs.forEach(function(w){cs.push(ch(w[0],w[1],w[2],false,w[3]||('ये '+w[1]+' है।'),w[4]));});
  return {say:say,choices:shuffle(cs),praise:praise,hint:hint};
}


/* ---- entry pehchan: har module apni duniya jaisa dikhe ---- */
function drawCamFrame(c,W,H,t){ /* VLOG: camera viewfinder, asal camera nahi */
  var u=Math.min(W,H),m=u*0.045,L=u*0.11;
  c.save();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=Math.max(4,u*0.012);
  c.lineCap='round';
  [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(function(k){
    c.beginPath();c.moveTo(k[0]+k[2]*L,k[1]);c.lineTo(k[0],k[1]);
    c.lineTo(k[0],k[1]+k[3]*L);c.stroke();});
  /* REC blink + battery, upar beech-baayein (home/listen button se door) */
  if(Math.floor(t*1.4)%2===0){c.fillStyle='#ff3b30';
    c.beginPath();c.arc(W*0.40,u*0.075,u*0.028,0,7);c.fill();}
  c.fillStyle='#fff';c.font='900 '+Math.max(13,u*0.045)+'px "Baloo 2",sans-serif';
  c.textAlign='left';c.textBaseline='middle';
  c.fillText('REC',W*0.40+u*0.045,u*0.078);
  c.strokeStyle='#fff';c.lineWidth=3;
  c.strokeRect(W*0.56,u*0.05,u*0.075,u*0.045);
  c.fillStyle='#30d158';c.fillRect(W*0.56+3,u*0.05+3,u*0.05,u*0.045-6);
  c.restore();
}
function drawNotes(c,W,H,t,cols){ /* NAACH/SANGEET/KAVITA: udte sur */
  var u=Math.min(W,H);c.save();c.textAlign='center';c.textBaseline='middle';
  var notes=['🎵','🎶','🎵','🎶','🎵','🎶'];
  notes.forEach(function(n,i){
    var x=W*(0.10+i*0.16),y=H*0.16+Math.sin(t*2.2+i*1.3)*H*0.035;
    c.font=(u*(0.075+(i%2)*0.02))+'px '+EMOJI_FONT;c.fillText(n,x,y);});
  if(cols){ /* stage ki rang-birangi roshni neeche */
    cols.forEach(function(col,i){
      c.fillStyle=col;c.globalAlpha=0.55+0.35*Math.sin(t*5+i*1.7);
      c.beginPath();c.ellipse(W*(0.14+i*0.18),H*0.93,u*0.09,u*0.028,0,0,7);c.fill();});
    c.globalAlpha=1;}
  c.restore();
}
function drawTaal(c,W,H,t){ /* SANGEET: sur-taal bars + sa-re-ga-ma */
  drawNotes(c,W,H,t,null);
  var u=Math.min(W,H);c.save();c.textAlign='center';c.textBaseline='middle';
  var sur=['सा','रे','गा','मा','पा','धा','नी','सा'];
  var bw=u*0.052,gap=u*0.014,total=sur.length*(bw+gap)-gap,x0=W*0.30-total/2;
  if(x0<u*0.03)x0=u*0.03;
  sur.forEach(function(nm,i){
    var h=u*(0.10+0.09*Math.abs(Math.sin(t*3.2+i*0.9)));
    var x=x0+i*(bw+gap),base=H*0.90;
    c.fillStyle=['#ff3b30','#ff9500','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff6482','#ff3b30'][i];
    c.beginPath();c.roundRect(x,base-h,bw,h,bw*0.35);c.fill();
    c.fillStyle='#5b3200';c.font='900 '+Math.max(11,u*0.036)+'px "Baloo 2",sans-serif';
    c.fillText(nm,x+bw/2,base+u*0.035);});
  c.restore();
}

/* ---------- har module ---------- */
var BUILDERS={};

BUILDERS.jaanwar=function(stage){
  var A=window.PeakAnimals||[];
  var steps=[];
  pick(A,Math.min(3,A.length)).forEach(function(a){
    var wrongs=pick(A.filter(function(x){return x!==a;}),2);
    var st=askStep('ये कौन है? सोचो, फिर बोलो या छुओ!',
      [a.e,a.hi,a.alias],
      wrongs.map(function(w){return [w.e,w.hi,w.alias,'ये '+w.hi+' है, उसकी बोली '+w.boli+' होती है।'];}),
      'शाबाश! ये '+a.hi+' है! '+a.fact,
      'इशारा सुनो — '+a.boli+'!');
    st.prompt='👂 बोली सुनो — कौन है? बोलो या छुओ!';
    /* generated tasveer jahan hai wahan woh, warna emoji + naam;
       purani family .jpg kabhi nahi (privacy) */
    st.choices.forEach(function(c){
      var m=A.filter(function(x){return x.hi===c.label;})[0];
      if(m&&m.img&&!/\.jpg($|\?)/.test(m.img))c.img=m.img;});
    /* v28 clue saaf kram: pehle 'suno' ishara, phir asal boli
       akeli (boli ke upar sawal ki awaaz nahi), phir sawal.
       Fir-suno button bhi yahi boli bajata hai. */
    st.before=function(G){
      if(G.showPrompt)G.showPrompt('👂 सुनो सुनो… ये किसकी बोली है?');
      G._clueReplay=function(){if(window.PeakPlayAnimal)PeakPlayAnimal(a);};
      if(window.PeakPlayAnimal)PeakPlayAnimal(a);
      return G.wait(1800);};
    st.after=function(G){G._clueReplay=null;};
    steps.push(st);
  });
  return activity(stage,{id:'jaanwar',bg:'animals',intro:'जानवर दुनिया! बोली सुनो और बताओ कौन है! चलो चलो!',steps:steps});
};
BUILDERS.sunoBolo=function(stage){
  var words=[['🍎','सेब'],['🐶','कुत्ता'],['🌸','फूल'],['🚂','रेलगाड़ी'],['🦋','तितली'],['🌙','चाँद']];
  var steps=pick(words,3).map(function(w){
    var wrongs=pick(words.filter(function(x){return x!==w;}),2);
    return askStep('सुनो — '+w[1]+'! '+w[1]+'! अब '+w[1]+' कौन-सा है? बोलो या छुओ!',
      [w[0],w[1],[w[1]]],
      wrongs.map(function(x){return [x[0],x[1],[x[1]],'ये '+x[1]+' है। हमें '+w[1]+' बोलना है!'];}),
      'वाह! '+w[1]+'! '+w[1]+'! शाबाश!');
  });
  return activity(stage,{id:'sunoBolo',intro:'सुनो-बोलो! मैं बोलूँगा, तुम मेरे साथ बोलना! तैयार?',steps:steps});
};

BUILDERS.rang=function(stage){
  var cols=[['लाल','#ff3b30','red'],['नीला','#0a84ff','blue'],['पीला','#ffd60a','yellow'],['हरा','#30d158','green'],['बैंगनी','#bf5af2','purple'],['नारंगी','#ff9500','orange'],['गुलाबी','#ff6482','pink']];
  var shapes=[['गोल','circle','circle'],['चौकोर','square','square'],['त्रिकोण','triangle','triangle'],['सितारा','star','star'],['दिल','heart','heart']];
  var shapeKeys={'गोल':['गोला','वृत्त'],'चौकोर':['वर्ग','चौकोर'],'त्रिकोण':['तिकोना','त्रिभुज'],'सितारा':['तारा'],'दिल':['हृदय']};
  var colKeys={'बैंगनी':['जामुनी'],'नारंगी':['संतरी'],'गुलाबी':['गुलाबी']};
  var steps=[];
  /* rang = rang ki patti (swatch), aakaar = asal aakaar; dono alag dikhein,
     naam ki patti har object ke neeche */
  var colPick=pick(cols,2),shapePick=pick(shapes,2);
  for(var k=0;k<2;k++){
    (function(c){
      var st=askStep(c[0]+' रंग कहाँ है? '+c[0]+' रंग छुओ!',
        ['🎨',c[0],[c[0],c[2]].concat(colKeys[c[0]]||[])],
        pick(cols.filter(function(x){return x!==c;}),2).map(function(w){return ['🎨',w[0],[w[0],w[2]].concat(colKeys[w[0]]||[]),'ये '+w[0]+' रंग है। हमें '+c[0]+' रंग चाहिए!'];}),
        'शाबाश! ये '+c[0]+' रंग है!');
      st.prompt='🎨 '+c[0]+' रंग छुओ!';
      st.choices.forEach(function(ch){
        var col=cols.filter(function(x){return x[0]===ch.label;})[0];
        ch.shape='swatch';ch.fill=col?col[1]:'#999';});
      steps.push(st);
    })(colPick[k]);
    (function(sh){
      var st=askStep(sh[0]+' आकार कहाँ है? '+sh[0]+' छुओ!',
        ['🔷',sh[0],[sh[0],sh[2]].concat(shapeKeys[sh[0]]||[])],
        pick(shapes.filter(function(x){return x!==sh;}),2).map(function(w){return ['🔷',w[0],[w[0],w[2]].concat(shapeKeys[w[0]]||[]),'ये '+w[0]+' आकार है। हमें '+sh[0]+' आकार चाहिए!'];}),
        'शाबाश! ये '+sh[0]+' आकार है!');
      st.prompt='👆 '+sh[0]+' आकार छुओ!';
      var shapeFill=steps.length%4===1?'#7d3ff2':'#0a84ff';
      st.choices.forEach(function(ch){
        var shp=shapes.filter(function(x){return x[0]===ch.label;})[0];
        ch.shape=shp?shp[1]:'circle';ch.fill=shapeFill;ch.emoji='';});
      steps.push(st);
    })(shapePick[k]);
  }
  return activity(stage,{id:'rang',intro:'रंग और आकार! असली रंग और आकार देखो, छुओ!',steps:steps});
};

BUILDERS.ginti=function(stage){
  var steps=[];
  pick([2,3,4,5,6],3).forEach(function(n){
    var opts=shuffle([n,n+1,Math.max(1,n-1)]);
    var st=askStep('गिनो! कितने सेब हैं?',
      ['',NUMHI[n],[NUMHI[n],String(n)],'',String(n)],
      opts.filter(function(x){return x!==n;}).map(function(w){
        return ['',NUMHI[w],[NUMHI[w],String(w)],'फिर गिनो, एक-एक करके!','',String(w)];}),
      'शाबाश! '+NUMHI[n]+' सेब हैं!');
    /* askStep big = 5th slot; yahan ank bada, neeche ank ka naam */
    st.choices.forEach(function(c){c.big=c.label===NUMHI[n]?String(n):String(NUMHI.indexOf(c.label));c.emoji='';}); /* ank ke neeche seb nahi */
    st.lowerChoices=true;st.hideBubble=true;
    st.prompt='🔢 गिनो — कितने सेब हैं? बोलो या छुओ!'; /* prompt mein seb nahi: woh bhi gina jaayega */
    st.before=async function(G,S){
      /* seb ek-ek karke aayein taaki bachha khud gine — par ank
         pehle se NA bole jayein, na seb ke neeche likhe hon:
         jawab bachha khud gin kar dega. */
      S.countItems=0;S.countHi=-1;S.countTapped=[];S.countPopK=-1;
      await G.say('एक-एक गिनो मेरे साथ!');
      for(var k=0;k<n;k++){
        S.countItems=k+1;S.countHi=k;
        if(window.SFX&&SFX.pop)SFX.pop();
        await G.wait(550);
      }
      S.countHi=-1;
    };
    st.after=function(G,S){S.countItems=0;return Promise.resolve();};
    steps.push(st);
  });
  return activity(stage,{id:'ginti',intro:'गिनती मस्ती! सेब एक-एक गिनो मेरे साथ!',steps:steps,
    extraDraw:function(c,W,H,t,S){
      /* SAAF TRAY: safed dabbe ke andar sirf gine jaane wale seb,
         har seb apni jagah (3 ki kataar), hilna-dulna nahi, kinare se
         kata hua seb nahi, tray ke bahar koi seb nahi. */
      if(!S.countItems)return;var u=Math.min(W,H);
      var cols=Math.min(3,S.countItems),rows=Math.ceil(S.countItems/3);
      var cell=u*0.165,tw=cols*cell+u*0.07,th=rows*cell+u*0.07;
      var tx=Math.max(u*0.03,W*0.04),ty=H*0.14; /* v31 tray baayein-upar, gate/card se door */
      S.countTray={x:tx/W,y:ty/H,w:tw/W,h:th/H,cols:cols,
        cellX:cell/W,cellY:cell/H};
      c.save();c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='rgba(255,252,244,.97)';c.strokeStyle='#f0a840';c.lineWidth=5;
      c.beginPath();c.roundRect(tx,ty,tw,th,u*0.05);c.fill();c.stroke();
      for(var k=0;k<S.countItems;k++){
        var x=tx+u*0.035+cell*(k%3)+cell/2;
        var y=ty+u*0.035+cell*Math.floor(k/3)+cell/2-u*0.012;
        if(S.countHi===k){c.strokeStyle='#ffd93d';c.lineWidth=6;
          c.beginPath();c.arc(x,y,u*0.075,0,7);c.stroke();}
        var pop=(S.countPopK===k&&performance.now()<(S.countPopUntil||0))?1.4:1;
        c.font=(u*0.115*pop)+'px '+EMOJI_FONT;
        c.fillText('🍎',x,y);
        /* v30: seb TAP karne par hi uska ank pop badge mein aata
           hai — pehle se ank nahi, jawab bachha gin kar dega */
        if(S.countTapped&&S.countTapped[k]){
          c.fillStyle='#ff3b30';c.strokeStyle='#fff';c.lineWidth=3;
          c.beginPath();c.arc(x+u*0.06,y+u*0.05,u*0.052,0,7);c.fill();c.stroke();
          c.fillStyle='#fff';c.font='900 '+Math.round(u*0.062)+'px "Baloo 2",sans-serif';
          c.fillText(String(k+1),x+u*0.06,y+u*0.052);
        }
      }
      c.restore();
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
  return activity(stage,{id:'aadat',intro:'अच्छी आदतें! बताओ, सही काम कौन-सा है?',steps:steps});
};

BUILDERS.yaad=function(stage){
  var items=[['🍎','सेब'],['🐶','कुत्ता'],['🌸','फूल'],['⚽','गेंद'],['🚗','गाड़ी'],['🦋','तितली'],['🍌','केला'],['🐱','बिल्ली']];
  var steps=[];
  for(var round=0;round<2;round++){
    (function(round){
      var seq=pick(items,3);
      var names=['सबसे पहले','फिर दूसरे नंबर पर','सबसे आख़िर में'];
      for(var q=0;q<3;q++){
        (function(q){
          var target=seq[q];
          var st=askStep('याद है? '+names[q]+' क्या आया?',
            [target[0],target[1],[target[1]]],
            seq.filter(function(x){return x!==target;}).map(function(w){
              return [w[0],w[1],[w[1]],'ये '+w[1]+' है, पर '+names[q]+' कुछ और आया था! फिर याद करो!'];}),
            'वाह! सही याद है — '+names[q]+' '+target[1]+'!');
          st.prompt='🧠 याद करके छुओ — '+names[q]+' क्या आया?';
          st.hideBubble=true;
          if(q===0){
            st.before=async function(G,S){
              /* ek-ek karke sirf wahi dost dikhe, baaki dabbe khaali/✓ */
              S.seqStrip={items:seq.map(function(x){return x[0];}),
                labels:seq.map(function(x){return x[1];}),
                filled:0,current:-1,revealed:[false,false,false],hidden:false};
              if(G.showPrompt)G.showPrompt('👀 एक-एक देखो! क्रम याद रखो!');
              for(var k=0;k<seq.length;k++){
                S.seqStrip.current=k;S.seqStrip.filled=k;
                await G.say((k===0?'पहले — ':k===1?'फिर — ':'आख़िर में — ')+seq[k][1]+'!');
                await G.wait(800);
              }
              S.seqStrip.current=-1;S.seqStrip.filled=3;S.seqStrip.hidden=true;
              if(G.showPrompt)G.showPrompt(st.prompt);
              await G.say('सब छिप गए! अब बताओ, सबसे पहले क्या आया?');
            };
          }
          st.after=function(G,S){
            if(S.seqStrip)S.seqStrip.revealed[q]=true;
            if(q===2)S.seqStrip=null;
            return G.wait(q===2?300:500);};
          steps.push(st);
        })(q);
      }
    })(round);
  }
  return activity(stage,{id:'yaad',intro:'याद खेल! तीन दोस्त एक-एक करके आएँगे, क्रम याद रखना!',steps:steps});
};

BUILDERS.kahani=function(stage){
  var stories=window.STORIES||[];
  /* pehle woh kahaniyan jo abhi sticker nahi dein — taaki s1-s6 aur
     guru asal mein mil sakein, kismat par atke nahi */
  var _got=function(x){return !!(window.State&&State.data.stickers[x.id]);};
  var chosen=shuffle(stories.filter(function(x){return !_got(x);}))
    .concat(shuffle(stories.filter(_got))).slice(0,Math.min(3,stories.length));
  var chosenStory=null;
  var first={say:'कौन-सी कहानी सुनोगे? बोलो या छुओ!',
    prompt:'📖 कहानी छुओ!',
    choices:chosen.map(function(story){
      /* icon title se match: tohfa=🎁, khoi chaabi=🔑, vlog=🎥, janmadin=🎂 */
      var ICON={s1:'😜',s2:'🎥',s3:'🎬',s4:'🔑',s5:'🎁',s6:'🎂'};
      var c=ch(ICON[story.id]||story.emoji,story.title,[story.title],true,'');
      c.story=story;return c;}),
    praiseFn:function(c){return 'बहुत बढ़िया! '+((c&&c.label)||'कहानी')+' शुरू!';},
    branch:function(c){
      var story=c&&c.story?c.story:chosen[0];
      chosenStory=story;
      var pages=story.pages.map(function(pg,idx){
        var last=idx===story.pages.length-1;
        return {tap:true,tapLabel:last?'समाप्त':'आगे',tapEmoji:last?'🏁':'👉',tapTimes:1,tapX:0.8,tapY:0.7,
          tapKeys:last?['समाप्त','खत्म','आगे']:['आगे','aage','next'],hideBubble:true,
          prompt:last?'🏁 आख़िरी पन्ना — समाप्त छुओ!':'👉 पन्ना पढ़ो-सुनो, फिर आगे छुओ!',
          say:pg.text+(idx===0?' आगे बढ़ने के लिए आगे वाला बटन छुओ!':''),
          praise:last?'आख़िरी पन्ना हो गया!':'फिर क्या हुआ, सुनो!',
          before:function(G,S){
            S.scenePanel={emoji:(pg.e1||'⭐')+' '+(pg.e2||'✨'),long:true,
              text:pg.text,sub:story.title+' • पन्ना '+(idx+1)+' / '+story.pages.length};
            return Promise.resolve();},
          after:function(G,S){S.scenePanel=null;return Promise.resolve();}};
      });
      if(story.khet&&story.khet.items&&story.khet.items.length>2){
        var items=story.khet.items;
        var q=askStep('कहानी याद है? सबसे पहले क्या हुआ था?',
          [items[0].e,items[0].l,[items[0].l]],
          items.slice(1,3).map(function(it){return [it.e,it.l,[it.l],'ये बाद में हुआ था! फिर याद करो, पहले क्या हुआ था?'];}),
          'शाबाश! कहानी का क्रम याद है तुम्हें!');
        q.prompt='🧠 कहानी याद करके छुओ — पहले क्या हुआ था?';
        pages.push(q);
      }
      pages.push({say:'कहानी समाप्त! शाबाश! तुमने पूरी कहानी सुनी — '+story.title+'!',
        prompt:'🏆 कहानी समाप्त — शाबाश!',
        before:function(G,S){S.scenePanel={emoji:'🏆',long:true,
          text:'कहानी समाप्त! शाबाश!',sub:story.title+' • पूरी कहानी सुनी ⭐'};
          return G.wait(900);},
        after:function(G,S){S.scenePanel=null;return Promise.resolve();}});
      return pages;
    }};
  return activity(stage,{id:'kahani',stickerId:function(){return chosenStory?chosenStory.id:null;},
    intro:'कहानी सुनो! कहानी चुनो, पन्ने एक-एक करके खुलेंगे!',
    doneSay:'कहानी पूरी! फिर कहानी सुननी है तो फिर खेलो छुओ, घर जाना है तो घर छुओ!',
    steps:[first]});
};

BUILDERS.jaaduiKahani=function(stage){
  var steps=[
    askStep('जादुई बाग़ का दरवाज़ा चमक रहा है! क्या करें? अपनी पसंद छुओ!',
      ['🚪','दरवाज़ा खोलो',['दरवाज़ा','खोलो']],
      [['👵','दादी को बुलाओ',['दादी'],'']],''),
    askStep('फूल गा रहे हैं पर गीत भूल गए! मदद कैसे करें? अपनी पसंद छुओ!',
      ['🎤','गीत गाओ',['गीत','गाओ']],
      [['🦋','तितलियों से पूछो',['तितली'],'']],''),
    {say:'गुलाब ने तुम्हें जादुई बीज दिया! घर के आँगन में बोया, कल नया जादू उगेगा! तुम हीरो हो!'}];
  steps[0].choices.forEach(function(c){c.right=true;});
  steps[0].praiseFn=function(c){return c&&c.label.indexOf('दादी')!==-1
    ?'दादी आईं, मुस्कुराकर दरवाज़ा खोला! चलो अंदर!':'दरवाज़ा खुला! चलो अंदर!';};
  steps[1].choices.forEach(function(c){c.right=true;});
  steps[1].praiseFn=function(c){return c&&c.label.indexOf('तितली')!==-1
    ?'तितलियों ने गीत याद दिलाया! फूल फिर गाने लगे!':'वाह! तुम्हारा गीत सुनकर फूल फिर गाने लगे!';};
  /* prompt mein dono choice ke naam saaf: bachhe ko pata chale
     chunna kya hai, sirf 'apni pasand' sunkar atke nahi */
  steps[0].prompt='🪄 दरवाज़ा खोलो 🚪 या दादी को बुलाओ 👵 — अपनी पसंद छुओ!';
  steps[1].prompt='🪄 गीत गाओ 🎤 या तितलियों से पूछो 🦋 — अपनी पसंद छुओ!';
  steps[2].prompt='🪄 जादुई बीज मिला! ⭐';
  /* intro tile wali boli ('जादुई कहानी!') se alag: wahi baat
     do baar nahi, seedha kahani shuru */
  return activity(stage,{id:'jaaduiKahani',intro:'जादुई बाग़ की कहानी! रास्ता तुम चुनोगे, कहानी वैसे ही बढ़ेगी!',
    doneSay:'जादुई कहानी पूरी! फिर खेलो या घर छुओ!',steps:steps});
};

BUILDERS.kavita=function(stage){
  var poems=(window.POEMS||[]).filter(function(x){return x.lines.length<=6;});
  var p=rnd(poems.length?poems:(window.POEMS||[]));
  if(!p)return activity(stage,{id:'kavita',intro:'कविता सुनो!',steps:[{say:'आज कविता तैयार नहीं है!'}]});
  var steps=[{say:'आज की कविता — '+p.title+'!',
    prompt:'📜 कविता सुनो!',
    before:function(G,S){S.scenePanel={emoji:p.emoji,text:p.title,sub:'कविता शुरू!'};return G.wait(600);},
    after:function(G,S){S.scenePanel=null;return Promise.resolve();}}];
  p.lines.forEach(function(line,idx){
    steps.push({tap:true,tapLabel:'आगे',tapEmoji:'👉',tapTimes:1,tapX:0.8,tapY:0.7,
      tapKeys:['आगे','aage','next'],hideBubble:true,
      prompt:'📜 पंक्ति पढ़ो-सुनो, फिर आगे छुओ!',
      say:line,
      praise:idx===p.lines.length-1?'वाह! आख़िरी पंक्ति भी हो गई!':'वाह!',
      before:function(G,S){
        S.scenePanel={emoji:p.emoji,long:true,text:line,
          sub:p.title+' • पंक्ति '+(idx+1)+' / '+p.lines.length};
        S.dance=true;return Promise.resolve();},
      after:function(G,S){S.scenePanel=null;S.dance=false;return Promise.resolve();}});
  });
  /* end par poori kavita dobara nahi — sirf ek baar samapan */
  steps.push({say:'कविता पूरी हुई — '+p.title+'! शाबाश!',
    before:function(G,S){S.scenePanel={emoji:p.emoji,text:p.title,sub:'कविता पूरी! ⭐'};S.dance=true;return G.wait(700);},
    after:function(G,S){S.scenePanel=null;S.dance=false;return Promise.resolve();}});
  return activity(stage,{id:'kavita',bg:'animals',intro:'कविता सुनो! पंक्ति-पंक्ति सुनो मेरे साथ!',
    doneSay:'कविता हो गई! फिर कविता सुननी है तो फिर खेलो छुओ, घर जाना है तो घर छुओ!',steps:steps,
    extraDraw:function(c,W,H,t){drawNotes(c,W,H,t,null);}});
};

BUILDERS.sangeet=function(stage){
  var notes=[['🥁','ढोलक','dholak'],['🎹','पियानो','piano'],['🎸','गिटार','guitar'],['🔔','घंटी','bell'],['🎺','तुरही','trumpet']];
  var AC=null;
  function play(kind){
    try{
      AC=AC||new (window.AudioContext||window.webkitAudioContext)();
      if(AC.state==='suspended')AC.resume();
      var t0=AC.currentTime;
      function tone(type,f0,f1,dur,vol,delay){
        var o=AC.createOscillator(),g=AC.createGain(),st=t0+(delay||0);
        o.type=type;o.frequency.setValueAtTime(f0,st);
        o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),st+dur);
        g.gain.setValueAtTime(vol,st);g.gain.exponentialRampToValueAtTime(0.001,st+dur);
        o.connect(g);g.connect(AC.destination);o.start(st);o.stop(st+dur+0.05);}
      if(kind==='dholak'){tone('sine',180,70,0.22,0.5,0);tone('sine',240,90,0.2,0.45,0.28);tone('sine',180,70,0.25,0.5,0.56);}
      else if(kind==='piano'){tone('triangle',523,523,0.5,0.3,0);tone('triangle',659,659,0.5,0.3,0.3);tone('triangle',784,784,0.7,0.3,0.6);}
      else if(kind==='guitar'){tone('sawtooth',196,196,0.35,0.12,0);tone('sawtooth',247,247,0.35,0.12,0.22);tone('sawtooth',294,294,0.5,0.12,0.44);}
      else if(kind==='bell'){tone('sine',1568,1568,0.9,0.25,0);tone('sine',2093,2093,0.7,0.15,0.05);}
      else{tone('square',392,392,0.35,0.1,0);tone('square',523,523,0.55,0.1,0.35);}
    }catch(e){}
  }
  var steps=pick(notes,3).map(function(n){
    var st=askStep('सुनो! ये किस बाजे की आवाज़ है?',
      [n[0],n[1],[n[1]]],
      pick(notes.filter(function(x){return x!==n;}),2).map(function(w){return [w[0],w[1],[w[1]],'ये '+w[1]+' है, उसकी आवाज़ अलग है! फिर सुनो!'];}),
      'शाबाश! ये '+n[1]+' की आवाज़ थी!');
    st.prompt='🎵 आवाज़ सुनो — कौन-सा बाजा है? बोलो या छुओ!';
    st.before=function(G){play(n[2]);return G.wait(1100);};
    st.after=function(G){play(n[2]);return G.wait(700);};
    return st;
  });
  steps.push({tap:true,tapLabel:'बजाओ',tapEmoji:'🎵',tapTimes:4,
    say:'अब सब साथ बजाओ! बजाओ वाली चीज़ छुओ!',praise:'वाह! क्या संगीत बना!',
    onTap:function(done){play(['dholak','piano','guitar','bell'][done-1]||'bell');}});
  return activity(stage,{id:'sangeet',intro:'सुर स्टूडियो! बाजे बजेंगे, तुम पहचानो!',steps:steps,
    extraDraw:function(c,W,H,t){drawTaal(c,W,H,t);}});
};
BUILDERS.naach=function(stage){
  var moves=[['🙌','हाथ ऊपर'],['👏','ताली बजाओ'],['🦶','पैर पटको'],['🌀','घूम जाओ'],['🤸','कूदो'],['💃','नाचो']];
  var steps=pick(moves,4).map(function(m){
    return {tap:true,tapLabel:m[1],tapEmoji:m[0],tapTimes:3,hideBubble:true,
      say:m[1]+'! मेरे साथ करो! करके '+m[1]+' वाली चीज़ छुओ!',
      praise:'वाह! शाबाश!',
      before:function(G,S){S.dance=true;S.action='dance';S.scenePanel={emoji:m[0],text:m[1],sub:'मेरे साथ करो!'};return Promise.resolve();},
      after:function(G,S){S.scenePanel=null;return Promise.resolve();}};
  });
  return activity(stage,{id:'naach',intro:'नाचो नाचो! मैं नाचूँगा, तुम मेरे साथ नाचना!',steps:steps,
    extraDraw:function(c,W,H,t,S){S.dance=true;
      drawNotes(c,W,H,t,['#ff6482','#ffd60a','#30d158','#0a84ff','#bf5af2']);}});
};

BUILDERS.abc=function(stage){
  var letters=[['A','ए','🍎','एप्पल','apple'],['B','बी','⚽','बॉल','ball'],['C','सी','🐱','कैट','cat'],
    ['D','डी','🐶','डॉग','dog'],['E','ई','🐘','एलिफ़ेंट','elephant'],['F','एफ़','🐟','फ़िश','fish'],
    ['G','जी','🍇','ग्रेप्स','grapes'],['H','एच','🐔','हेन','hen'],['I','आई','🍦','आइसक्रीम','icecream'],
    ['J','जे','🧃','जूस','juice'],['K','के','🪁','काइट','kite'],['L','एल','🦁','लायन','lion'],
    ['M','एम','🥭','मैंगो','mango'],['N','एन','🪺','नेस्ट','nest'],['O','ओ','🍊','ऑरेंज','orange'],
    ['P','पी','🦜','पैरट','parrot'],['Q','क्यू','👑','क्वीन','queen'],['R','आर','🐰','रैबिट','rabbit'],
    ['S','एस','☀️','सन','sun'],['T','टी','🐯','टाइगर','tiger'],['U','यू','☂️','अंब्रेला','umbrella'],
    ['V','वी','🚐','वैन','van'],['W','डब्ल्यू','⌚','वॉच','watch'],['X','एक्स','🩻','एक्स-रे','xray'],
    ['Y','वाई','🪀','यो-यो','yoyo'],['Z','ज़ेड','🦓','ज़ेब्रा','zebra']];
  /* kram pakka: A se shuru, har khel mein agle 3, phir wapas A */
  var start=0;
  try{start=parseInt(localStorage.getItem('laddu-abc-next')||'0',10)||0;
    if(start<0||start>letters.length-3)start=0;
    localStorage.setItem('laddu-abc-next',String(start+3>letters.length-3?0:start+3));}catch(e){}
  var steps=letters.slice(start,start+3).map(function(L){
    var st=askStep(L[0]+' अक्षर कहाँ है?',
      [L[2],L[3],[L[4],L[3],L[1],L[0].toLowerCase()],'',L[0]],
      pick(letters.filter(function(x){return x!==L;}),2).map(function(w){
        return [w[2],w[3],[w[4],w[3],w[1]],'ये '+w[0]+' से '+w[3]+' है! हमें '+L[0]+' चाहिए!',w[0]];}),
      'शाबाश! '+L[0]+' से '+L[3]+'!');
    st.prompt='🔤 '+L[0]+' अक्षर छुओ!';
    return st;
  });
  return activity(stage,{id:'abc',intro:'एबीसी मस्ती! अक्षर देखो, बोलो मेरे साथ!',steps:steps});
};

BUILDERS.varnmala=function(stage){
  var letters=[['अ','🐍','अजगर'],['आ','🥭','आम'],['इ','🌈','इंद्रधनुष'],['ई','🧱','ईंट'],
    ['उ','🦉','उल्लू'],['ऊ','🧶','ऊन'],['ऋ','🍂','ऋतु'],['ए','🦶','एड़ी'],['ऐ','👓','ऐनक'],
    ['ओ','💧','ओस'],['औ','💊','औषधि'],['अं','🍇','अंगूर'],
    ['क','🕊️','कबूतर'],['ख','🐰','खरगोश'],['ग','🐮','गाय'],['घ','🏠','घर'],
    ['च','🥄','चम्मच'],['छ','☂️','छाता'],['ज','🚢','जहाज़'],['झ','🚩','झंडा'],
    ['ट','🍅','टमाटर'],['ठ','❄️','ठंड'],['ड','🥁','डमरू'],['ढ','🛡️','ढाल'],
    ['त','🍉','तरबूज़'],['थ','🍽️','थाली'],['द','🚪','दरवाज़ा'],['ध','🏹','धनुष'],['न','🚰','नल'],
    ['प','🪁','पतंग'],['फ','🍎','फल'],['ब','⚽','बॉल'],['भ','🐻','भालू'],['म','🐟','मछली'],
    ['य','🧘','योग'],['र','🚂','रेलगाड़ी'],['ल','🪔','लालटेन'],['व','🌳','वन'],
    ['श','🦁','शेर'],['ष','⬢','षट्कोण'],['स','🍎','सेब'],['ह','🐘','हाथी']];
  var start=0;
  try{start=parseInt(localStorage.getItem('laddu-varn-next')||'0',10)||0;
    if(start<0||start>letters.length-3)start=0;
    localStorage.setItem('laddu-varn-next',String(start+3>letters.length-3?0:start+3));}catch(e){}
  var steps=letters.slice(start,start+3).map(function(L){
    var st=askStep(L[0]+' अक्षर कहाँ है?',
      [L[1],L[2],[L[2],L[0]],'',L[0]],
      pick(letters.filter(function(x){return x!==L;}),2).map(function(w){
        return [w[1],w[2],[w[2],w[0]],'ये '+w[0]+' से '+w[2]+' है! हमें '+L[0]+' चाहिए!',w[0]];}),
      'शाबाश! '+L[0]+' से '+L[2]+'!');
    st.prompt='✍️ '+L[0]+' अक्षर छुओ!';
    return st;
  });
  return activity(stage,{id:'varnmala',intro:'वर्णमाला खेल! अक्षर देखो, बोलो मेरे साथ!',steps:steps});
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
  var st=askStep('भूतू छिपा है! ध्यान से देखो, कहाँ झाँक रहा है?',
    [hide[0],hide[1],[hide[1].split(' ')[0]]],
    spots.filter(function(s){return s!==hide;}).slice(0,2).map(function(w){
      return [w[0],w[1],[w[1].split(' ')[0]],'यहाँ नहीं है! ठंडा ठंडा! फिर ढूँढो!'];}),
    'मिल गया भूतू! ही ही! डरना मना है, हँसना ज़रूरी है!');
  st.prompt='👻 भूतू कहाँ छिपा है? देखकर छुओ!';
  /* visual = jawab, ek hi jagah: jhaankta bhootu SIRF sahi card
     par, galat cardon par pakka nahi. Peeche scene mein koi
     doosra bhootu/ped prop bhi nahi (scene3d MODULE_PROPS). */
  st.choices.forEach(function(c){c.peeking=c.right?'👻':null;});
  return activity(stage,{id:'prank',intro:'छिपा-छिपी खेल! भूतू छिपा है, ढूँढो उसे!',steps:[st]});
};

BUILDERS.vlog=function(stage){
  var steps=[
    askStep('आज व्लॉग में क्या दिखाएँ? अपनी पसंद छुओ!',
      ['🍳','रसोई का खाना',['रसोई','खाना']],
      [['🎤','चौपाल का गाना',['गाना'],''],['🌳','बाग़ की सैर',['बाग़'],'']],''),
    {tap:true,tapLabel:'एक्शन',tapEmoji:'🎬',tapTimes:3,
     say:'एक्शन वाली चीज़ छुओ!',praise:'क्या दृश्य बना! सब हँस पड़े!'},
    {say:'व्लॉग तैयार! दादी को दिखाया, दादी की आँखें भर आईं। व्लॉग का मतलब है प्यार बाँटना!'}];
  steps[0].choices.forEach(function(c){c.right=true;});
  steps[0].praiseFn=function(c){return 'वाह! '+(c?c.label:'व्लॉग')+' दिखाएँगे! कैमरा चालू!';};
  return activity(stage,{id:'vlog',intro:'व्लॉग स्टूडियो! कैमरा चालू है, परिवार की यादें बनाओ!',steps:steps,
    extraDraw:function(c,W,H,t){drawCamFrame(c,W,H,t);}});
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
  var riddles=[
    {clue:'मैं गोल हूँ, लाल हूँ, पेड़ पर लगता हूँ, खाने में मीठा हूँ। मैं कौन हूँ?',
     right:['🍎','सेब',['सेब']],wrong:[['⚽','गेंद',['गेंद'],'गेंद खाते नहीं! मैं खाने वाली चीज़ हूँ!'],['🌸','फूल',['फूल'],'फूल भी नहीं खाते!']]},
    {clue:'मेरे चार पैर हैं, मैं भौं-भौं करता हूँ, घर की रखवाली करता हूँ। मैं कौन हूँ?',
     right:['🐶','कुत्ता',['कुत्ता']],wrong:[['🐱','बिल्ली',['बिल्ली'],'बिल्ली म्याऊँ करती है! भौं-भौं कौन करता है?'],['🐮','गाय',['गाय'],'गाय रंभाती है!']]},
    {clue:'मैं आसमान में चमकता हूँ, रात को आता हूँ, गोल थाली जैसा हूँ। मैं कौन हूँ?',
     right:['🌙','चाँद',['चाँद']],wrong:[['☀️','सूरज',['सूरज'],'सूरज दिन में आता है! रात को कौन आता है?'],['⭐','सितारा',['सितारा'],'सितारा छोटा होता है, मैं बड़ी थाली जैसा हूँ!']]},
    {clue:'मेरे पंख रंग-बिरंगे हैं, मैं फूलों पर उड़ती हूँ। मैं कौन हूँ?',
     right:['🦋','तितली',['तितली']],wrong:[['🐝','मधुमक्खी',['मधुमक्खी'],'मधुमक्खी पीली-काली होती है! रंग-बिरंगे पंख किसके हैं?'],['🐦','चिड़िया',['चिड़िया'],'चिड़िया के पंख ऐसे रंग-बिरंगे नहीं होते!']]},
    {clue:'मैं छुक-छुक चलती हूँ, पटरी पर दौड़ती हूँ, सबको दूर ले जाती हूँ। मैं कौन हूँ?',
     right:['🚂','रेलगाड़ी',['रेलगाड़ी','रेल']],wrong:[['🚗','गाड़ी',['गाड़ी'],'गाड़ी सड़क पर चलती है, पटरी पर कौन चलती है?'],['✈️','हवाई जहाज़',['हवाई'],'हवाई जहाज़ आसमान में उड़ता है!']]}
  ];
  var steps=pick(riddles,3).map(function(r){
    var st=askStep('पहेली सुनो! '+r.clue,
      r.right,r.wrong,'शाबाश! पहेली बूझ ली! '+r.right[1]+'! '+r.right[1]+'!',
      'इशारा फिर सुनो — '+r.clue);
    st.prompt='🤔 पहेली बूझो — बोलो या छुओ!';st.hideBubble=true;
    st.lowerChoices=true;
    st.before=function(G,S){
      /* clue ka asal text panel mein, ask ke dauraan bhi dikhta rahe */
      S.scenePanel={emoji:'🤔',long:true,text:r.clue,sub:'पहेली — सुनो, सोचो, बूझो!'};
      return G.wait(500);};
    st.after=function(G,S){S.scenePanel=null;return Promise.resolve();};
    return st;
  });
  return activity(stage,{id:'paheli',intro:'पहेली खेल! मैं पहेली पूछूँगा, तुम बूझना!',steps:steps});
};

BUILDERS.chhupa=function(stage){
  var animals=[['🦎','छिपकली'],['🐍','साँप'],['🐀','चूहा'],['🐿️','गिलहरी'],['🐒','बंदर'],['🦚','मोर']];
  var steps=pick(animals,2).map(function(a){
    /* sawal mein lakshya ka naam: teeno patto ke peeche hain, bina naam
       koi bhi jawab sahi lagta. Ab naam suno, jhaankta chehra pehchano. */
    var st=askStep('पत्तों के पीछे '+a[1]+' है! '+a[1]+' कहाँ है? झाँकता चेहरा देखकर छुओ!',
      [a[0],a[1],[a[1]]],
      pick(animals.filter(function(x){return x!==a;}),2).map(function(w){
        return [w[0],w[1],[w[1]],'ये '+w[1]+' है! हमें '+a[1]+' ढूँढना है, फिर देखो!'];}),
      'मिल गया! ये '+a[1]+' है! शाबाश!');
    st.prompt='👀 पत्तों में '+a[1]+' ढूँढो — बोलो या छुओ!';
    /* teeno par ek jaisa ghana patto ka parda, naam ki patti nahi */
    st.choices.forEach(function(c){c.leaves=true;c.noLabel=true;});
    return st;
  });
  return activity(stage,{id:'chhupa',bg:'animals',intro:'कौन छिपा है? पत्तों के पर्दे के पीछे झाँकते दोस्त को ढूँढो!',steps:steps});
};

BUILDERS.parivaar=function(stage){
  var fam=(window.Characters&&Characters.FAMILY)||[];
  /* PRIVACY: parivaar ki asal photo kahin nahi — card mein sirf emoji
     (Laddu ke liye generated Pixar pose), naam sirf rishte wala
     (अम्मा/पापा/दादी…), poora naam/pata kahin nahi.
     Poora parivaar ek saath card mein dikhe, baari wale par ghera. */
  var POS=[[.497,.205],[.69,.205],[.883,.205],[.497,.40],[.69,.40],[.883,.40],[.69,.595]];
  var steps=fam.map(function(f,i){
    var pos=POS[i%POS.length];
    return {tap:true,tapLabel:f.name,tapEmoji:f.emoji,tapTimes:1,
      tapKeys:[f.name,'नमस्ते'],tapX:pos[0],tapY:pos[1],tapR:0.12,
      tapRingOnly:true,tapRingR:0.09,hideBubble:true,
      prompt:'👨‍👩‍👧‍👦 ये हैं '+f.name+' — कार्ड में '+f.name+' वाला emoji छुओ!',
      say:'ये हैं '+f.name+'! '+f.desc+'! परिवार कार्ड में '+f.name+' वाला emoji छुओ!',
      praise:'नमस्ते '+f.name+'! कितना प्यार है!',
      before:function(G,S){S.familyIdx=i;return Promise.resolve();}};
  });
  if(!steps.length)steps=[{say:'ये है हमारा प्यारा परिवार!'}];
  return activity(stage,{id:'parivaar',intro:'मेरा परिवार! सब एक साथ कार्ड में हैं, एक-एक से मिलो!',steps:steps,
    extraDraw:function(c,W,H,t,S){
      if(!fam.length)return;var u=Math.min(W,H);
      var x0=W*0.40,x1=W*0.98,y0=H*0.04,y1=H*0.72;
      c.save();c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='rgba(255,250,238,.97)';c.strokeStyle='#f0a840';c.lineWidth=5;
      c.beginPath();c.roundRect(x0,y0,x1-x0,y1-y0,u*0.045);c.fill();c.stroke();
      c.fillStyle='#7a3b00';c.font='900 '+Math.max(13,u*0.042)+'px "Baloo 2",sans-serif';
      c.fillText('❤️ हमारा परिवार',W*0.69,y0+H*0.038);
      fam.forEach(function(f,i){
        var pos=POS[i%POS.length],cx=pos[0]*W,cy=pos[1]*H;
        var tw=Math.min(W*0.165,u*0.24),th=Math.min(H*0.16,tw*1.15);
        var cur=S.familyIdx===i;
        c.save();
        c.beginPath();c.roundRect(cx-tw/2,cy-th/2,tw,th,u*0.03);c.clip();
        var im=(f.img&&!/\.jpg($|\?)/.test(f.img))?imgFor(f.img):null;
        if(im&&im.complete&&im.naturalWidth){
          /* chehra upar ki taraf: crop upar se, beech se kaatkar chehra na ude */
          var sc=Math.max(tw/im.naturalWidth,th/im.naturalHeight);
          var dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;
          c.drawImage(im,cx-dw/2,cy-th/2-(dh-th)*0.16,dw,dh);
        }else{
          c.fillStyle='#ffe9c9';c.fillRect(cx-tw/2,cy-th/2,tw,th);
          c.font=(Math.min(th*0.72,u*0.11))+'px '+EMOJI_FONT;c.fillText(f.emoji,cx,cy);
        }
        c.restore();
        c.strokeStyle=cur?'#ffd93d':'rgba(240,168,64,.85)';
        c.lineWidth=cur?6:3;
        c.beginPath();c.roundRect(cx-tw/2,cy-th/2,tw,th,u*0.03);c.stroke();
        /* naam card ke ANDAR neeche pill mein — neeche wale card se
           overlap ho hi nahi sakta */
        var nfs=Math.max(11,u*0.034);
        c.font='800 '+nfs+'px "Baloo 2",sans-serif';
        while(c.measureText(f.name).width>tw-14&&nfs>9){nfs-=1;
          c.font='800 '+nfs+'px "Baloo 2",sans-serif';}
        var npw=c.measureText(f.name).width+16,nph=nfs*1.5;
        c.fillStyle='rgba(255,248,230,.96)';c.strokeStyle='#f0a840';c.lineWidth=2;
        c.beginPath();c.roundRect(cx-npw/2,cy+th/2-nph-3,npw,nph,nph/2);c.fill();c.stroke();
        c.fillStyle='#7a3b00';c.fillText(f.name,cx,cy+th/2-nph/2-2);
      });
      c.restore();
    }});
};

BUILDERS.kamra=function(stage){
  var total=window.State?State.total():0;
  var items=[
    {e:'🪟',name:'रंगीन पर्दा',need:4,x:0.6,y:0.3},
    {e:'🧸',name:'बड़ा भालू',need:9,x:0.8,y:0.62},
    {e:'🖼️',name:'तस्वीर',need:15,x:0.45,y:0.26},
    {e:'🌸',name:'फूलों का गमला',need:22,x:0.55,y:0.7},
    {e:'🎈',name:'गुब्बारे',need:39,x:0.9,y:0.3},
    {e:'👑',name:'सुनहरा ताज',need:60,x:0.72,y:0.44}];
  var steps=items.map(function(it){
    var has=total>=it.need;
    return {tap:true,tapLabel:has?it.name:(it.name+' 🔒 '+it.need+'⭐'),
      tapEmoji:it.e,tapTimes:1,tapX:it.x,tapY:it.y,tapR:0.13,tapLocked:!has,
      tapKeys:[it.name.split(' ')[0]],
      prompt:has?('🛏️ '+it.name+' छुओ!'):('🔒 '+it.name+' — '+it.need+' सितारों पर खुलेगा, छुओ!'),
      say:has?('वाह! ये है '+it.name+'! इसे छुओ!')
             :(it.name+' अभी बंद है। '+it.need+' सितारे चाहिए, अभी तुम्हारे पास '+total+' हैं। और खेलो, और कमाओ! इसे छुओ!'),
      praise:has?'वाह! बहुत बढ़िया!':'शाबाश! सितारे कमाते रहो!'};
  });
  return activity(stage,{id:'kamra',room:true,
    intro:'लड़्डू का कमरा! तुम्हारे सितारे हैं '+total+'! कमरे की चीज़ें एक-एक छुओ!',
    steps:steps,
    extraDraw:function(c,W,H,t,S){
      var u=Math.min(W,H);
      /* asal kamra POORA OPAQUE, poori screen: peeche ki sadak/
         duniya ghost bankar andar nahi dikhegi */
      var wg=c.createLinearGradient(0,0,0,H*0.72);
      wg.addColorStop(0,'#ffe8c8');wg.addColorStop(1,'#ffd9a8');
      c.fillStyle=wg;c.fillRect(0,0,W,H*0.72);
      c.fillStyle='#c98d5a';c.fillRect(0,H*0.72,W,H*0.28);
      c.strokeStyle='rgba(140,90,40,.5)';c.lineWidth=3;
      for(var fi=1;fi<6;fi++){c.beginPath();
        c.moveTo(W*fi/6,H*0.72);c.lineTo(W*fi/6-W*0.04,H);c.stroke();}
      c.fillStyle='#b06a2c';c.fillRect(0,H*0.705,W,H*0.018);
      /* deewar par chhoti sajawat (kamra feel, sadak nahi) */
      c.font=(u*0.055)+'px '+EMOJI_FONT;c.textAlign='center';c.textBaseline='middle';
      c.fillText('⭐',W*0.08,H*0.14);c.fillText('🌙',W*0.17,H*0.10);
      c.fillText('🧸',W*0.10,H*0.66);
      /* khidki sirf ek: items wali 🪟 (0.6,0.3) — yahan painted
         khidki doosri baar nahi banti */
      c.fillStyle='#ff8fab';c.beginPath();c.roundRect(W*0.66,H*0.66,W*0.3,H*0.14,16);c.fill();
      c.fillStyle='#fff';c.beginPath();c.roundRect(W*0.68,H*0.62,W*0.09,H*0.08,10);c.fill();
      c.fillStyle='#a9743f';c.fillRect(W*0.64,H*0.52,W*0.18,7);
      c.font=(u*0.07)+'px '+EMOJI_FONT;c.textAlign='center';c.textBaseline='middle';
      /* kamre ki baaki cheezein apni jagah par; band wali dhundhli + taala */
      items.forEach(function(it){
        var active=S.sceneChoices&&S.sceneChoices[0]&&
          Math.abs(S.sceneChoices[0].x-it.x)<0.01&&Math.abs(S.sceneChoices[0].y-it.y)<0.01;
        if(active)return;
        c.save();
        if(total<it.need)c.globalAlpha=0.4;
        c.fillText(it.e,it.x*W,it.y*H);
        c.restore();
        if(total<it.need){c.font=(u*0.045)+'px '+EMOJI_FONT;
          c.fillText('🔒',it.x*W+u*0.045,it.y*H-u*0.045);
          c.font=(u*0.07)+'px '+EMOJI_FONT;}
      });
      c.fillStyle='#fff8e6';c.strokeStyle='#f0a840';c.lineWidth=3;
      var label='⭐ '+total+' सितारे';
      c.font='800 '+Math.max(12,u*0.04)+'px "Baloo 2",sans-serif';
      var lw=c.measureText(label).width+22;
      c.beginPath();c.roundRect(W*0.36,H*0.1,lw,u*0.07,u*0.035);c.fill();c.stroke();
      c.fillStyle='#7a3b00';c.fillText(label,W*0.36+lw/2,H*0.1+u*0.037);
    }});
};

BUILDERS.khazana=function(stage){
  var all=(window.STICKERS||[]).filter(function(x){return /^k[1-6]$/.test(x.id);});
  var day=Math.floor(Date.now()/86400000);
  var bache=all.filter(function(x){return !(window.State&&State.data.stickers[x.id]);});
  var st=bache.length?bache[day%bache.length]:(all.length?all[day%all.length]:null);
  var already=!!(st&&window.State&&State.data.stickers[st.id]);
  var khS=null;
  var steps=[{tap:true,tapLabel:'खोलो',tapEmoji:'🎁',tapTimes:3,
    /* gift card asal mein yahi hai (extraDraw) aur tap bhi yahi
       lagega: ringOnly se doosra gola/card upar nahi banta */
    tapX:0.72,tapY:0.46,tapR:0.17,tapRingOnly:true,tapRingR:0.14,
    prompt:'🎁 खज़ाना खोलो — तोहफ़ा छुओ!',
    say:'आज का खज़ाना! तोहफ़ा छुओ, तीन बार!',
    praise:st?(already
      ?'आज का स्टिकर '+st.emoji+' '+st.name+' पहले से एल्बम में है!'
      :'खज़ाना खुला! नया स्टिकर मिला — '+st.emoji+' '+st.name+'! एल्बम में देखो!')
      :'खज़ाना खुला! शाबाश!',
    before:function(G,S){khS=S;S.khazanaTaps=0;S.khazanaOpen=false;S.khazanaAt=0;
      return Promise.resolve();},
    onTap:function(done){
      /* har tap par turant feedback: tohfa hilega-badhega,
         upar sitara bharega, awaaz aayegi — dead tap nahi */
      if(khS){khS.khazanaTaps=done;khS.khazanaAt=Date.now();
        if(done>=3)khS.khazanaOpen=true;}
      if(window.SFX){if(done>=3&&SFX.jingle)SFX.jingle();
        else if(SFX.ding)SFX.ding();else if(SFX.pop)SFX.pop();}
      if(window.Speech&&done<3)
        Speech.say(done===1?'एक! और छुओ!':'दो! एक बार और!');
    },
    after:function(G,S){
      if(st&&window.State&&State.award)State.award(st.id);
      if(window.State&&State.addBonus)State.addBonus(1);
      if(st)S.scenePanel={emoji:st.emoji,text:st.name,sub:'स्टिकर एल्बम में जुड़ गया! ⭐'};
      return G.wait(1400).then(function(){S.scenePanel=null;});}}];
  return activity(stage,{id:'khazana',bg:'world-temple-castle',intro:'आज का खज़ाना! रोज़ एक नया स्टिकर!',steps:steps,
    extraDraw:function(c,W,H,t,S){
      var u=Math.min(W,H),cx=W*0.72,cy=H*0.46;
      var taps=S.khazanaTaps||0,open=!!S.khazanaOpen;
      /* tap ke turant baad tohfa bada hokar hile */
      var age=S.khazanaAt?(Date.now()-S.khazanaAt)/1000:9;
      var pop=age<0.45?1+Math.sin(age/0.45*Math.PI)*0.22:1;
      var wob=age<0.45?Math.sin(age*28)*u*0.012:0;
      var bw=u*0.30*pop,bh=u*0.34*pop;
      c.save();c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='rgba(255,248,230,.97)';
      c.strokeStyle=open?'#ffd93d':'#f0a840';c.lineWidth=open?7:5;
      c.beginPath();c.roundRect(cx-bw/2+wob,cy-bh/2,bw,bh,u*0.045);c.fill();c.stroke();
      c.font=(u*0.17*pop)+'px '+EMOJI_FONT;
      c.fillText(open?'✨':'🎁',cx+wob,cy-bh*0.14);
      if(open&&st){
        c.font=(u*0.11)+'px '+EMOJI_FONT;
        c.fillText(st.emoji,cx+wob,cy+bh*0.22);
      }
      /* upar bhare sitare: kitne tap hue, saaf dikhe */
      c.font=(u*0.055)+'px '+EMOJI_FONT;
      c.fillText('⭐'.repeat(taps)+'☆'.repeat(Math.max(0,3-taps)),
        cx,cy-bh/2-u*0.045);
      c.font='800 '+Math.max(13,u*0.042)+'px "Baloo 2",sans-serif';
      c.fillStyle='#7a3b00';
      c.fillText(open?'खुल गया! 🎉':'खोलो — छुओ!',cx+wob,cy+bh/2-u*0.04);
      c.restore();
    }});
};

BUILDERS.jaaduiDuniya=function(stage){
  var places=[['🌳','जंगल','world-jungle'],['🏖️','समुद्र','world-jungle'],['⛰️','पहाड़','world-temple-castle'],
    ['🌻','बगीचा','world-jungle'],['🏰','किला','world-temple-castle'],['🌈','इंद्रधनुष','world-jungle']];
  var steps=pick(places,3).map(function(p){
    var st=askStep('कहाँ चलें? अपनी पसंद छुओ!',
      [p[0],p[1],[p[1]]],
      pick(places.filter(function(x){return x!==p;}),2).map(function(w){return [w[0],w[1],[w[1]],''];}),
      '');
    st.choices.forEach(function(c){c.right=true;});
    st.praiseFn=function(c){return 'चलो '+((c&&c.label)||p[1])+'! वाह, कितनी सुंदर जगह है!';};
    st.after=function(G,S,c){
      var m=places.filter(function(x){return x[1]===(c&&c.label);})[0]||p;
      S.scenePanel={emoji:m[0],text:m[1],sub:'हम आ गए!'};
      return G.wait(1100).then(function(){S.scenePanel=null;});};
    return st;
  });
  return activity(stage,{id:'jaaduiDuniya',intro:'जादुई दुनिया! जहाँ छुओगे, वहाँ चलेंगे!',steps:steps});
};

var DRAW_KEY='laddu-drawing-v1';
function savedDrawing(){try{return localStorage.getItem(DRAW_KEY)||'';}catch(e){return '';}}
BUILDERS.drawing=function(stage){
  var chosen={name:'लाल',hex:'#ff3b30'};
  var doneResolve=null,overlayEls=[],showDraw=null;
  var hadSaved=!!savedDrawing();
  /* v23: refresh par wahi stage — drawing adhoora chhoda tha
     to seedha drawing khule, rang wala sawal dobara nahi */
  var resumeDraw=false;
  try{resumeDraw=localStorage.getItem('laddu-drawing-stage')==='draw';}catch(e){}
  function setStage(v){try{
    if(v)localStorage.setItem('laddu-drawing-stage',v);
    else localStorage.removeItem('laddu-drawing-stage');}catch(e){}}
  /* v23: rang chunna apni pasand hai — koi rang galat nahi,
     sawal mein saaf likha hai ki koi ek rang chhuo */
  var colorStep=askStep('कौन-सा रंग लोगे? लाल, नीला या हरा — अपनी पसंद का कोई एक रंग छुओ!',
    ['🎨','लाल',['लाल','red']],
    [['🎨','नीला',['नीला','blue'],''],['🎨','हरा',['हरा','green'],'']],'');
  colorStep.choices.forEach(function(c){c.right=true;});
  var hexOf={'लाल':'#ff3b30','नीला':'#0a84ff','हरा':'#30d158'};
  colorStep.choices.forEach(function(c){c.shape='swatch';c.fill=hexOf[c.label]||'#999';});
  colorStep.prompt='🎨 कौन-सा रंग लोगे? कोई एक रंग छुओ — लाल, नीला या हरा!';
  colorStep.praiseFn=function(c){return 'वाह! '+(c?c.label:'लाल')+' रंग! अब चित्र बनाओ!';};
  colorStep.after=function(G,S,c){
    if(c&&hexOf[c.label]){chosen={name:c.label,hex:hexOf[c.label]};
      if(window.__awDrawSetColor)window.__awDrawSetColor(chosen.hex);}
    setStage('draw');
    return Promise.resolve();};
  var drawStep={hideBubble:true,
    prompt:'🎨 उँगली से चित्र बनाओ — बन जाए तो ✅ हो गया छुओ!',
    say:'उँगली घुमाओ और चित्र बनाओ!'+(resumeDraw&&hadSaved?' तुम्हारा अधूरा चित्र वहीं से आगे बनाओ, या 🧽 से मिटाकर नया बनाओ!':' नया साफ़ पन्ना है, नया चित्र बनाओ!')+' जब बन जाए, हो गया वाला बटन छुओ!',
    /* canvas SIRF drawing step par khulta hai — 'rang chhuo' prompt ke
       samay neeche color card ghost nahi dikhte, prompt=screen */
    before:function(){ /* overlay banna baaki ho to thoda ruk kar kholo */
      return new Promise(function(res){var n=0;
        (function chk(){if(showDraw){showDraw();res();}
          else if(++n>30)res();else setTimeout(chk,100);})();});},
    waitFor:function(){return new Promise(function(res){doneResolve=res;});},
    praise:'वाह! कितना सुंदर चित्र बनाया! चित्र एल्बम में रख दिया है!'};
  var G=activity(stage,{id:'drawing',
    intro:resumeDraw?'चित्र वहीं से आगे बनाओ! तुम्हारा चित्र रखा है!':
      'चित्र बनाओ! पहले रंग चुनो, फिर उँगली से चित्र बनाओ!',
    steps:resumeDraw?[drawStep]:[colorStep,drawStep],
    onFinish:function(){overlayEls.forEach(function(e){e.remove();});overlayEls=[];
      window.__awDrawSetColor=null;}});
  setTimeout(function(){
    var wrap=stage.querySelector('.sg-wrap'); if(!wrap)return;
    /* OPAQUE parda poori screen: peeche ki duniya/choice ghost nahi.
       Prompt (z9) aur home/listen (z14) iske upar rehte hain. */
    var back=document.createElement('div');back.className='aw-draw-back';
    back.style.cssText='position:absolute;inset:0;z-index:3;display:none;'+
      'background:linear-gradient(180deg,#fff6e0,#ffe3ba);';
    wrap.appendChild(back);overlayEls.push(back);
    var dc=document.createElement('canvas'); dc.className='aw-draw';
    dc.style.cssText='position:absolute;left:10px;right:10px;top:118px;bottom:96px;width:calc(100% - 20px);height:calc(100% - 214px);z-index:4;display:none;touch-action:none;background:#ffffff;border:4px dashed #f0a840;border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.25);';
    wrap.appendChild(dc);overlayEls.push(dc);
    var colors=['#ff3b30','#0a84ff','#30d158','#ffd60a','#bf5af2','#ff6482'];
    var bar=document.createElement('div');bar.className='aw-draw-bar';
    bar.style.cssText='position:absolute;top:60px;left:50%;transform:translateX(-50%);z-index:8;display:none;gap:8px;align-items:center;';
    var cur=chosen.hex,btns={};
    function mark(){colors.forEach(function(col){
      if(btns[col])btns[col].style.outline=(col===cur?'4px solid #7a3b00':'none');});}
    colors.forEach(function(col){
      var b=document.createElement('button');
      b.style.cssText='width:42px;height:42px;border-radius:50%;border:3px solid #fff;background:'+col+';box-shadow:0 3px 8px rgba(0,0,0,.3);cursor:pointer;';
      b.setAttribute('aria-label','रंग चुनो');
      b.onclick=function(){cur=col;mark();if(window.SFX)SFX.pop();};
      btns[col]=b;bar.appendChild(b);
    });
    var clear=document.createElement('button');clear.textContent='🧽';clear.title='मिटाओ';
    clear.setAttribute('aria-label','चित्र मिटाओ');
    clear.style.cssText='width:42px;height:42px;border-radius:50%;border:3px solid #fff;background:#fff;font-size:20px;cursor:pointer;';
    bar.appendChild(clear);
    var doneBtn=document.createElement('button');doneBtn.className='aw-draw-done';
    doneBtn.textContent='✅ हो गया';
    doneBtn.setAttribute('aria-label','चित्र हो गया');
    doneBtn.style.background='#1e7d32';
    doneBtn.onclick=function(){restoreGen++;saveDrawing();setStage(null);
      /* parda hatao: shabashi + फिर खेलो/घर wale card dikhein aur chhuein */
      back.style.display='none';dc.style.display='none';
      bar.style.display='none';lab.style.display='none';
      if(doneResolve){var r=doneResolve;doneResolve=null;r();}};
    bar.appendChild(doneBtn);
    wrap.appendChild(bar);overlayEls.push(bar);
    var lab=document.createElement('div');lab.textContent='🎨 यहाँ चित्र बनाओ';
    lab.style.cssText='position:absolute;top:110px;left:50%;transform:translateX(-50%);z-index:5;display:none;font-weight:900;color:#7a3b00;background:rgba(255,248,230,.95);padding:2px 14px;border-radius:999px;pointer-events:none;';
    wrap.appendChild(lab);overlayEls.push(lab);
    window.__awDrawSetColor=function(hex){cur=hex;mark();};
    mark();
    var restored=false,restoreGen=0;
    function size(){var r=dc.getBoundingClientRect();
      if(r.width<10)return;
      var old=document.createElement('canvas');old.width=dc.width;old.height=dc.height;
      if(dc.width)old.getContext('2d').drawImage(dc,0,0);
      dc.width=Math.max(50,r.width);dc.height=Math.max(50,r.height);
      if(old.width&&restored)dc.getContext('2d').drawImage(old,0,0,dc.width,dc.height);}
    function restore(){
      if(restored)return;restored=true;size();
      /* purani drawing SIRF refresh-resume (adhoora chhoda tha) par
         wapas aaye; nayi baar aane par saaf naya panna — purani
         drawing nayi par chipki nahi rahegi (album wali copy
         localStorage mein rehti hai, ho gaya par nayi se badlegi) */
      if(!resumeDraw){
        var ctx0=dc.getContext('2d');
        ctx0.fillStyle='#fff';ctx0.fillRect(0,0,dc.width,dc.height);
        return;}
      var data=savedDrawing();if(!data)return;
      var gen=++restoreGen;
      var im=new Image();
      im.onload=function(){
        /* beech mein mita diya / nayi drawing shuru kar di to der
           se load hui purani tasveer uspar nahi chadhegi */
        if(gen!==restoreGen)return;
        var ctx=dc.getContext('2d');
        ctx.fillStyle='#fff';ctx.fillRect(0,0,dc.width,dc.height);
        ctx.drawImage(im,0,0,dc.width,dc.height);};
      im.src=data;}
    showDraw=function(){
      back.style.display='block';dc.style.display='block';
      bar.style.display='flex';lab.style.display='block';
      restore();};
    window.addEventListener('resize',function(){if(dc.style.display!=='none')size();});
    /* save: chhota (max 640 chauda) JPEG, safed par — refresh par wapas,
       Album mein bhi yahi dikhta hai */
    function saveDrawing(){
      try{
        if(!dc.width)return;
        var sc=Math.min(1,640/dc.width);
        var out=document.createElement('canvas');
        out.width=Math.max(1,Math.round(dc.width*sc));
        out.height=Math.max(1,Math.round(dc.height*sc));
        var octx=out.getContext('2d');
        octx.fillStyle='#fff';octx.fillRect(0,0,out.width,out.height);
        octx.drawImage(dc,0,0,out.width,out.height);
        localStorage.setItem(DRAW_KEY,out.toDataURL('image/jpeg',0.85));
        setStage('draw');
      }catch(e){}}
    clear.onclick=function(){restoreGen++;
      var cctx=dc.getContext('2d');
      cctx.fillStyle='#fff';cctx.fillRect(0,0,dc.width,dc.height);
      try{localStorage.removeItem(DRAW_KEY);}catch(e){}};
    var drawing=false,lx=0,ly=0,ctx=dc.getContext('2d');
    function pos(e){var r=dc.getBoundingClientRect();
      return {x:(e.clientX-r.left)*(dc.width/r.width),y:(e.clientY-r.top)*(dc.height/r.height)};}
    dc.addEventListener('pointerdown',function(e){restoreGen++;var q=pos(e);drawing=true;lx=q.x;ly=q.y;
      ctx.fillStyle=cur;ctx.beginPath();ctx.arc(lx,ly,7,0,7);ctx.fill();});
    dc.addEventListener('pointermove',function(e){
      if(!drawing)return;var q=pos(e);
      ctx.strokeStyle=cur;ctx.lineWidth=14;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(q.x,q.y);ctx.stroke();lx=q.x;ly=q.y;});
    ['pointerup','pointercancel'].forEach(function(ev){
      dc.addEventListener(ev,function(){if(drawing){drawing=false;saveDrawing();}});});
    dc.addEventListener('pointerleave',function(){drawing=false;});
  },400);
  return G;
};


/* ---------- HOME: sab kuch ek screen par ---------- */
var MODULES=[
 ['🗺️','Janvika Explorer','peakAdventure','Janvika Explorer! चलो चलो!',1],
 ['🏛️','Janvika Hidden Temple','temple','Janvika Hidden Temple!',1],
 ['🏰','Janvika Castle Challenge','castle','Janvika Castle Challenge!',1],
 ['🦁','जानवर','jaanwar','जानवर दुनिया!'],
 ['🎤','सुनो-बोलो','sunoBolo','सुनो बोलो!'],
 ['🌈','रंग-आकार','rang','रंग और आकार!'],
 ['🍎','गिनती','ginti','गिनती मस्ती!'],
 ['🧼','आदतें','aadat','अच्छी आदतें!'],
 ['🧠','याद','yaad','याद खेल!'],
 ['📖','कहानी','kahani','कहानी सुनो!'],
 ['🪄','जादुई कहानी','jaaduiKahani','जादुई कहानी!'],
 ['📜','कविता','kavita','कविता सुनो!'],
 ['🎨','चित्र','drawing','चित्र बनाओ!'],
 ['🎵','संगीत','sangeet','सुर स्टूडियो!'],
 ['💃','नाच','naach','नाचो नाचो!'],
 ['🔤','एबीसी','abc','एबीसी मस्ती!'],
 ['अ','वर्णमाला','varnmala','वर्णमाला खेल!'],
 ['🙏','संस्कार','sanskar','संस्कार खेल!'],
 ['😜','प्रैंक','prank','छिपा-छिपी खेल!'],
 ['🎥','व्लॉग','vlog','व्लॉग स्टूडियो!'],
 ['🔍','रहस्य','rahasya','रहस्य!'],
 ['🧩','पहेली','paheli','पहेली खेल!'],
 ['👀','कौन छिपा','chhupa','कौन छिपा है?'],
 ['🧑‍🤝‍🧑','परिवार','parivaar','मेरा परिवार!'],
 ['🛏️','कमरा','kamra','लड़्डू का कमरा!'],
 ['🎁','खज़ाना','khazana','आज का खज़ाना!'],
 ['🌍','जादुई दुनिया','jaaduiDuniya','जादुई दुनिया!'],
 ['⭐','एल्बम','album','स्टिकर एल्बम!'],
 ['👨‍👩‍👧‍👦','बड़ों के लिए','parents','बड़ों के लिए!']
];

function homeScreen(stage){
  stage.innerHTML='';
  var wrap=el('div','aw-home'); /* v21: peeche engine duniya daudti hai; pixar tasveer sirf fallback */
  var hero=el('div','aw-hero');
  var pose=el('img','aw-pose');pose.src='assets/janvika-poster.svg';pose.alt='Janvika';
  pose.setAttribute('role','button');pose.setAttribute('tabindex','0');
  pose.setAttribute('aria-label','Janvika से नमस्ते कहो');
  pose.onclick=function(){Speech.say(micPhrase('नमस्ते दोस्त! मैं Janvika! क्या खेलेंगे? बोलो या तस्वीर छुओ!'));};
  pose.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pose.click();}};
  var side=el('div','aw-hero-side');
  var earBtn=el('button','aw-mic-btn','👂🎤 माइक');
  earBtn.setAttribute('aria-label','माइक चालू करो');
  earBtn.onclick=function(){
    if(micLive()){Speech.say('माइक चालू है! बोलो, या तस्वीर छुओ!');return;}
    if(!micSupported()){Speech.say('इसमें बोलकर खेलना नहीं चलता। कोई बात नहीं, तस्वीर छुओ!');return;}
    if(window.VoiceFirst)VoiceFirst.start(true);
    Speech.say('माइक की अनुमति माँगी जा रही है — Allow दबाओ, फिर बोल पाओगे। तब तक तस्वीर छुओ!');};
  var parentBtn=el('button','aw-parents-btn','👨‍👩‍👧 बड़ों के लिए');
  parentBtn.setAttribute('aria-label','बड़ों के लिए सेटिंग');
  parentBtn.onclick=function(){App.nav('parents');};
  var ver=el('div','aw-ver',(window.LADDU_VERSION_LABEL||'✨ नया'));
  side.append(earBtn,parentBtn,ver);
  hero.append(pose,side);
  var big=el('div','aw-big3');
  var _pj=(window.PIXAR_IMG&&PIXAR_IMG['world-jungle'])||'';
  var _pt=(window.PIXAR_IMG&&PIXAR_IMG['world-temple-castle'])||'';
  var _pa=(window.PIXAR_IMG&&PIXAR_IMG['animals'])||'';
  var bigArt=[
    'linear-gradient(180deg,rgba(249,83,198,.05),rgba(120,20,90,.45)),url('+_pj+')',
    'linear-gradient(180deg,rgba(247,151,30,.05),rgba(140,60,0,.45)),url('+_pt+')',
    'linear-gradient(180deg,rgba(17,153,142,.05),rgba(10,60,110,.45)),url('+_pa+')'];
  MODULES.slice(0,3).forEach(function(m,idx){
    var b=el('button','aw-card');
    b.style.backgroundImage=bigArt[idx];
    b.style.backgroundPosition=['center','left center','right center'][idx];
    b.style.backgroundSize='cover';
    b.setAttribute('aria-label',m[1]);
    b.innerHTML='<span class="aw-ico">'+m[0]+'</span><span class="aw-name">'+m[1]+'</span>';
    bindGo(b,m);
    big.append(b);
  });
  var grid=el('div','aw-grid');
  /* parents hero mein chhota pill hai; grid mein 25 tile = 5x5 poora,
     akeli latki hui row aur badge wala clutter nahi */
  MODULES.slice(3).filter(function(m){return m[2]!=='parents';}).forEach(function(m,idx){
    var b=el('button','aw-tile');
    b.setAttribute('aria-label',m[1]);
    b.innerHTML='<span class="aw-tico">'+m[0]+'</span><span class="aw-tname">'+m[1]+'</span>';
    bindGo(b,m);
    grid.append(b);
  });
  wrap.append(hero,big,grid);
  stage.append(wrap);
  /* v21 HOME = engine duniya: character sadak par daudta hai,
     UI uske upar. Engine/Three na chale to purani pixar tasveer. */
  (function(){
    var bg=null;
    try{ if(window.Scene3D)bg=Scene3D.create(wrap,'home'); }catch(e){ bg=null; }
    if(!bg){
      if(window.PIXAR_IMG)wrap.style.backgroundImage='url('+PIXAR_IMG['world-jungle']+')';
      return;
    }
    /* v25 HOME darwaze: teeno bade game sadak ke darwaze hain —
       ungli ghumakar Laddu ko sahi darwaze tak le jao, takrane par
       game khulega. Neeche ke darwaze chhukar/bolkar bhi chalte hain. */
    if(bg.setGates){
      var doorState={gateRun:true,walking:true,heroX:0.5,heroY:0.72};
      var homeSteered=false;
      var spawnDoors=function(){
        bg.setGates([{id:0,lane:-1},{id:1,lane:0},{id:2,lane:1}],function(g){
          if(!homeSteered){spawnDoors();return;} /* bina mode game khud nahi khulega */
          if(document.body.contains(wrap))go(MODULES[g.id]);
        },42);};
      spawnDoors();
      var hint=el('div','aw-door-hint','🏃 पकड़कर दौड़ो — सही दरवाज़े तक!');
      wrap.append(hint);
      /* drag steering home par bhi (engine canvas neeche hai) */
      var dragId=null,dragX=0;
      wrap.addEventListener('pointerdown',function(e){dragId=e.pointerId;dragX=e.clientX;
        if(bg.setHold)bg.setHold(true);});
      wrap.addEventListener('pointermove',function(e){
        if(e.pointerId!==dragId||!bg.setTurn)return;
        homeSteered=true;
        var _dx=e.clientX-dragX;bg.setTurn(Math.abs(_dx)<16?0:Math.max(-1,Math.min(1,(_dx-Math.sign(_dx)*16)/150)));});
      var endDrag=function(){dragId=null;if(bg.setTurn)bg.setTurn(0);
        if(bg.setHold)bg.setHold(false);};
      wrap.addEventListener('pointerup',endDrag);
      wrap.addEventListener('pointercancel',endDrag);
      wrap._doorState=doorState;
    }
    var t0=performance.now();
    (function loop(now){
      if(!document.body.contains(wrap)){bg.destroy();return;}
      var tt=(now-t0)/1000;
      bg.render(wrap._doorState||{heroX:0.5,heroY:0.72,walking:true,walk:tt*7,cam:tt*160},tt);
      if(bg.gateInfo){var gi=bg.gateInfo();
        if(gi.length){var names=['🗺️ Janvika Explorer','🏛️ Janvika Hidden Temple','🏰 Janvika Castle Challenge'];
          gi.forEach(function(g,i){
            var lab=wrap.querySelector('.aw-gate-lab-'+i);
            if(!lab){lab=el('div','aw-gate-lab aw-gate-lab-'+i,names[i]);wrap.append(lab);}
            /* v26 label overlap band: darwaza door ho to naam
               upar wale ek banner mein hai, label tabhi dikhe
               jab darwaza paas ho; kinare se kata bhi nahi */
            if(g.scale<0.62){lab.style.display='none';return;}
            lab.style.display='';
            lab.style.left=Math.max(16,Math.min(84,g.x*100))+'%';
            lab.style.top=(g.y*100)+'%';
            lab.style.fontSize=Math.max(13,Math.min(28,17*g.scale))+'px';
          });}}
      requestAnimationFrame(loop);
    })(t0);
  })();
  var lastGo=0;
  function bindGo(b,m){
    /* v26 accidental entry BAND: pehle pointerdown par hi game
       khul jata tha — steering ke liye pakadne/drag karne par
       bhi galti se andar chale jate the. Ab SAAF TAP hi chalega:
       wahi darwaza/tile, ungli zyada ghumi nahi, jaldi uthi.
       Drag = sirf daud/mod, entry nahi. Keyboard click alag. */
    var downAt=0,downX=0,downY=0;
    b.addEventListener('pointerdown',function(e){
      downAt=Date.now();downX=e.clientX;downY=e.clientY;});
    b.addEventListener('pointerup',function(e){
      if(!downAt)return;
      var moved=Math.hypot(e.clientX-downX,e.clientY-downY);
      var held=Date.now()-downAt;downAt=0;
      if(moved<=16&&held<=650)go(m);
    });
    b.addEventListener('pointercancel',function(){downAt=0;});
    b.onclick=function(e){if(e.detail===0)go(m);}; /* keyboard */
  }
  function go(m){
    var now=Date.now();
    if(now-lastGo<1200)return; /* pointerdown+click ek hi baar */
    lastGo=now;
    try{if(window.VoiceFirst&&micSupported())VoiceFirst.start(true);}catch(e){}
    try{if(window.SFX)SFX.ding(); Speech.say(m[3]);}catch(e){}
    setTimeout(function(){App.nav(m[2]);},800);
  }
  setTimeout(function(){
    if(document.body.contains(wrap))
      Speech.say(micPhrase('क्या खेलेंगे? बोलो या तस्वीर छुओ! यात्रा, जानवर, कहानी, कविता, चित्र, नाच — सब कुछ है!'));
  },600);
}

/* ---------- ALBUM / PARENTS (yahi file se, imaandaar) ---------- */
function albumScreen(stage){
  stage.innerHTML='';
  var _seen={},all=(window.STICKERS||[]).filter(function(st){
    if(_seen[st.id])return false;_seen[st.id]=true;return true;});
  var got=function(st){return !!(window.State&&State.data.stickers[st.id]);};
  var gotN=all.filter(got).length;
  var wrap=el('div','aw-page');
  var head=el('div','aw-page-head');
  var back=el('button','aw-back-btn','🏡 घर');
  back.setAttribute('aria-label','घर वापस जाओ');
  back.onclick=function(){App.nav('home');};
  head.append(back,el('div','aw-page-title','⭐ स्टिकर एल्बम — '+gotN+' / '+all.length+' मिले'));
  var barWrap=el('div','aw-album-bar');var barFill=el('div','aw-album-fill');
  barFill.style.width=(all.length?Math.round(gotN/all.length*100):0)+'%';
  barWrap.append(barFill);
  var grid=el('div','aw-album-grid');
  var drawData=savedDrawing();
  if(drawData){ /* bachhe ka apna chitra Album mein, sticker se alag */
    var dcell=el('div','aw-sticker aw-my-drawing');
    dcell.innerHTML='<img alt="मेरा चित्र" style="width:100%;height:84px;object-fit:contain;'+
      'background:#fff;border-radius:10px;">'+
      '<span class="aw-sticker-name">🎨 मेरा चित्र</span>'+
      '<span style="color:#7a3b00;font-size:12px;font-weight:700;">चित्र खेल में बनाया था</span>';
    dcell.querySelector('img').src=drawData;
    grid.append(dcell);
  }
  all.forEach(function(st){
    var have=got(st);
    var cell=el('button','aw-sticker'+(have?'':' locked'));
    var how=STICKER_HOW[st.id]||'खेल पूरा करो';
    /* band sticker par bhi naam + khulne ki shart saaf padhe:
       css ki halki opacity/grayscale yahan inline se hatayi gayi hai
       taaki shart ka text contrast mein rahe */
    cell.style.opacity='1';cell.style.filter='none';
    cell.innerHTML='<span class="aw-sticker-ico" aria-hidden="true">'+(have?st.emoji:'🔒')+'</span>'+
      '<span class="aw-sticker-name" style="color:#5b3200;">'+st.name+'</span>'+
      '<span class="aw-sticker-how" style="color:#7a3b00;font-size:12px;font-weight:700;line-height:1.25;text-align:center;">'+
      (have?'✅ मिला है':('🔓 '+how))+'</span>';
    cell.setAttribute('aria-label',have?(st.name+' — मिला है'):(st.name+' — बंद है। '+how));
    cell.onclick=function(){
      if(window.SFX)SFX.pop();
      var msg=have?(st.emoji+' '+st.name+' — मिला है! '+(st.skill||''))
                  :('🔒 '+st.name+' बंद है। '+how+', फिर खुलेगा!');
      var note=wrap.querySelector('.aw-album-note');
      if(note){note.textContent=msg;note.classList.remove('hidden');}
      Speech.say(msg);};
    grid.append(cell);
  });
  var note=el('div','aw-album-note hidden','');
  wrap.append(head,barWrap,note,grid);
  stage.append(wrap);
  Speech.say('स्टिकर एल्बम! '+gotN+' स्टिकर मिले हैं। मिले हुए स्टिकर छुओ!');
}
function parentsScreen(stage){
  stage.innerHTML='';
  var wrap=el('div','aw-page');
  var head=el('div','aw-page-head');
  var back=el('button','aw-back-btn','🏡 घर');
  back.setAttribute('aria-label','घर वापस जाओ');
  back.onclick=function(){App.nav('home');};
  head.append(back,el('div','aw-page-title','👨‍👩‍👧 बड़ों के लिए'));
  var body=el('div','aw-parents-body');
  wrap.append(head,body);
  stage.append(wrap);
  /* ---- asal gate: bachha seedha setting na badle ---- */
  var a,b,answer,gateTries=0,gateLockUntil=0;
  function newGateQ(){a=6+((Math.random()*7)|0);b=5+((Math.random()*7)|0);answer=a+b;}
  newGateQ();
  function showGate(){
    body.innerHTML='';
    var h=el('h3','','🔒 बड़ों का दरवाज़ा');
    var q=el('p','aw-gate-q','सेटिंग खोलने के लिए कोई बड़ा जवाब दे:  '+a+' + '+b+' = ?');
    var opts=el('div','aw-gate-opts');
    shuffle([answer,answer+3,Math.max(1,answer-4)]).forEach(function(n){
      var btn=el('button','aw-gate-btn',String(n));
      btn.setAttribute('aria-label','जवाब '+n);
      btn.onclick=function(){
        if(Date.now()<gateLockUntil)return;
        if(n===answer){gateTries=0;showSettings();}
        else{gateTries++;btn.classList.add('wrong');
          if(gateTries>=3){gateLockUntil=Date.now()+30000;gateTries=0;
            q.textContent='⏳ बहुत कोशिश हो गई। 30 सेकंड बाद फिर कोशिश करें।';
            setTimeout(function(){newGateQ();showGate();},30000);}
          else{newGateQ();showGate();}}
      };
      opts.append(btn);
    });
    body.append(h,q,opts);
  }
  function showSettings(){
    body.classList.add('aw-parents-unlocked');
    var micOn=window.VoiceFirst?VoiceFirst.micEnabled():true;
    var micTxt=window.VoiceFirst&&VoiceFirst.micStateText?VoiceFirst.micStateText():'';
    var tts=window.Speech&&Speech.hindiStatus?Speech.hindiStatus():'unknown';
    var ttsTxt=tts==='hindi'?'हिंदी आवाज़ इस डिवाइस में है — बोली हिंदी में सुनाई देगी।'
      :tts==='no-hindi'?'⚠️ इस डिवाइस में हिंदी आवाज़ नहीं है। ग़लत आवाज़ न सुनाई दे, इसलिए बोली बंद रखी है और सवाल स्क्रीन पर लिखा दिखता है। डिवाइस की सेटिंग में हिंदी आवाज़ जोड़ दें।'
      :tts==='no-tts'?'⚠️ इस ब्राउज़र में बोलने की सुविधा ही नहीं है। सवाल स्क्रीन पर लिखा दिखेगा।'
      :'हिंदी आवाज़ की जाँच हो रही है…';
    body.innerHTML=
     '<p><b>कैसे चलता है:</b> लड़्डू बोलकर सवाल पूछता है, बच्चा दृश्य की चीज़ छूकर या (माइक सचमुच चालू हो तो) बोलकर जवाब देता है। '+
     'छूने को कभी “बोला” नहीं गिना जाता।</p>'+
     '<p><b>माइक की असली हालत:</b> <span class="aw-mic-state">'+micTxt+'</span></p>'+
     '<p><button type="button" class="aw-mic-toggle">'+
       (micOn?'🎤 माइक सेटिंग: चालू रखी है — बंद करें':'🎤 माइक सेटिंग: बंद है — चालू करें')+
       '</button></p>'+
     '<p class="aw-mic-note">ध्यान दें: “सेटिंग चालू” का मतलब माइक सुन रहा है नहीं है। '+
     'सुनना तभी होगा जब browser की इजाज़त (Allow) मिली हो। बंद करने पर माइक तुरंत रुकता है और इजाज़त भी नहीं माँगी जाती।</p>'+
     '<p><b>हिंदी आवाज़:</b> <span class="aw-tts-state">'+ttsTxt+'</span></p>'+
     '<p><b>3 बड़े खेल:</b> Janvika Explorer, Janvika Hidden Temple, Janvika Castle Challenge<br>'+
     '<b>सीखना:</b> जानवर, सुनो-बोलो, रंग-आकार, गिनती, आदतें, याद, एबीसी, वर्णमाला, संस्कार<br>'+
     '<b>कहानी-कविता:</b> कहानी, जादुई कहानी, कविता<br>'+
     '<b>मस्ती:</b> चित्र, संगीत, नाच, प्रैंक, व्लॉग, रहस्य, पहेली, कौन छिपा, परिवार, कमरा, खज़ाना, जादुई दुनिया, एल्बम</p>'+
     '<p>गलत जवाब पर खेल कारण बताता है और वही कदम दोहराता है — हार कभी नहीं होती। '+
     'इशारा (चमकता घेरा) देर से आता है, ताकि बच्चा पहले खुद सोचे। '+
     'एल्बम में हर बंद स्टिकर पर लिखा है कि वह किस खेल से खुलेगा।</p>'+
     '<p><b>आवाज़ (volume):</b> <span class="aw-vol-val">'+currentVolume()+'%</span><br>'+
     '<input type="range" class="aw-vol" min="0" max="100" step="5" value="'+currentVolume()+'" '+
       'aria-label="आवाज़ कितनी तेज़ हो" style="width:min(320px,80%);height:36px;accent-color:#b23c14;">'+
     '<br><span class="aw-vol-note">0% = आवाज़ पूरी बंद। ऊपर वाले 🔊 बटन से भी बंद/चालू होती है।</span></p>'+
     '<p><b>सितारे:</b> ⭐ '+(window.State?State.total():0)+'</p>'+
     '<p><button type="button" class="aw-reset" aria-label="सारी प्रगति मिटाएँ" '+
       'style="font-family:inherit;font-size:16px;font-weight:900;padding:12px 20px;border-radius:999px;'+
       'border:3px solid #b23c14;background:#fff;color:#8a2a0a;cursor:pointer;">'+
       '🗑️ प्रगति मिटाएँ (सितारे + स्टिकर + चित्र)</button> '+
       '<span class="aw-reset-note" role="status"></span></p>';
    var btn=body.querySelector('.aw-mic-toggle');
    btn.onclick=function(){
      var on=!(window.VoiceFirst&&VoiceFirst.micEnabled());
      if(window.VoiceFirst)VoiceFirst.setMicEnabled(on);
      setTimeout(showSettings,600);
    };
    var vol=body.querySelector('.aw-vol'),volVal=body.querySelector('.aw-vol-val');
    if(vol)vol.oninput=function(){
      var v=setVolume(parseInt(vol.value,10));
      if(volVal)volVal.textContent=v+'%';
      if(v>0&&window.SFX&&SFX.ding)SFX.ding();};
    var resetBtn=body.querySelector('.aw-reset'),resetNote=body.querySelector('.aw-reset-note');
    var resetArmed=false,resetTimer=null;
    if(resetBtn)resetBtn.onclick=function(){
      if(!resetArmed){ /* do kadam: galti se ek chhuan par sab na ude */
        resetArmed=true;
        resetBtn.textContent='⚠️ पक्का? सारे सितारे और स्टिकर मिट जाएँगे — फिर दबाएँ';
        if(resetNote)resetNote.textContent='5 सेकंड में फिर दबाएँ, वरना रद्द हो जाएगा।';
        resetTimer=setTimeout(function(){resetArmed=false;showSettings();},5000);
        return;}
      clearTimeout(resetTimer);
      if(window.State){
        State.data.stars={};State.data.stickers={};State.data.bonusStars=0;
        State.save(); /* sound/volume/mic setting bachi rehti hai */}
      try{localStorage.removeItem('laddu-abc-next');
          localStorage.removeItem('laddu-varn-next');
          localStorage.removeItem(DRAW_KEY);
          localStorage.removeItem('laddu-drawing-stage');}catch(e){}
      showSettings();
      var note2=body.querySelector('.aw-reset-note');
      if(note2)note2.textContent='✅ प्रगति मिट गई — सितारे 0, स्टिकर बंद।';
    };
    body.scrollTop=0;
    if(tts==='unknown'){ /* 'जाँच हो रही है…' par atka na rahe:
       4 second tak dekho, phir pakka jawab likho */
      var tries=0;
      var iv=setInterval(function(){
        if(!document.body.contains(body)){clearInterval(iv);return;}
        var now=window.Speech&&Speech.hindiStatus?Speech.hindiStatus():'unknown';
        var span=body.querySelector('.aw-tts-state');
        if(now!=='unknown'){
          clearInterval(iv);
          if(span)span.textContent=now==='hindi'
            ?'हिंदी आवाज़ इस डिवाइस में है — बोली हिंदी में सुनाई देगी।'
            :now==='no-hindi'
            ?'⚠️ इस डिवाइस में हिंदी आवाज़ नहीं है। ग़लत आवाज़ न सुनाई दे, इसलिए बोली बंद रखी है और सवाल स्क्रीन पर लिखा दिखता है। डिवाइस की सेटिंग में हिंदी आवाज़ जोड़ दें।'
            :'⚠️ इस ब्राउज़र में बोलने की सुविधा ही नहीं है। सवाल स्क्रीन पर लिखा दिखेगा।';
        }else if(++tries>=8){
          clearInterval(iv);
          if(span)span.textContent='⚠️ हिंदी आवाज़ की जाँच पूरी नहीं हुई। '+
            'जब तक पक्का न हो, सवाल स्क्रीन पर लिखा दिखेगा। '+
            'डिवाइस की सेटिंग में हिंदी आवाज़ जोड़कर ऐप फिर खोलें।';
        }
      },500);
    }
  }
  showGate();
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
  App.screens.album=albumScreen;
  App.screens.parents=parentsScreen;
}
window.AllWorld={MODULES:MODULES,BUILDERS:BUILDERS,activity:activity};
})();
