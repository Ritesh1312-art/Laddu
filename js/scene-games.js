/* =========================================================
   v10 ANIMATED SCENE GAMES — image-tick NAHI.
   Canvas par character CHALTA hai, duniya peeche sarkti hai
   (parallax), padaav/kamre/rukawatein scene mein aati hain.
   Bachha scene ke ANDAR ki cheez chhuta hai ya bolta hai —
   button-list kahin nahi. Voice-first, bina padhe, mic
   always open (pehli baar ek Allow), sahi par shabashi +
   aage badhna, galat par kyun samjhana + wahi jagah rukna.
   3 saal soft: fail kabhi nahi.
   ========================================================= */
(function(){
'use strict';
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
function rnd(a){return a[(Math.random()*a.length)|0];}
var NUMHI={0:'शून्य',1:'एक',2:'दो',3:'तीन',4:'चार',5:'पाँच',6:'छह',7:'सात',8:'आठ',9:'नौ',10:'दस',
 14:'चौदह',24:'चौबीस',38:'अड़तीस',54:'चौवन',72:'बहत्तर',100:'सौ'};
function numHi(n){return NUMHI[n]||String(n);}
/* pure helpers (testable) */
function matchChoice(text,choices){
  /* imaandaar match: shabd ke beech chhupa tukda jawab nahi banta
     ('बोलो' mein 'लो' nahi, 'apple' mein 'a' nahi). Sabse lamba
     sahi key jeet-ta hai; 'लाल नहीं, नीला' mein नीला jeetega. */
  var raw=String(text||'').toLowerCase().trim(); if(!raw)return null;
  var neg=raw.split(/नहीं|nahi|nahin/);
  if(neg.length>1){
    var after=neg[neg.length-1].trim();
    if(after)return matchChoice(after,choices);
    return null; /* sirf mana kiya, koi chunav nahi bola */
  }
  var t=' '+raw.replace(/[।,.!?;:'"()]/g,' ')+' ';
  var tokens=t.trim().split(/\s+/);
  var best=null,bestLen=-1;
  for(var i=0;i<choices.length;i++){var c=choices[i];
    var keys=(c.keys||[]).slice();
    if(c.label)keys.push(c.label);
    if(c.big)keys.push(String(c.big));
    for(var k=0;k<keys.length;k++){
      var key=String(keys[k]||'').toLowerCase().trim(); if(!key)continue;
      var hit=false;
      if(key.indexOf(' ')!==-1)hit=t.indexOf(' '+key+' ')!==-1||t.indexOf(key)!==-1;
      else hit=tokens.some(function(tok){
        return tok===key||(key.length>=3&&tok.indexOf(key)===0);});
      if(hit&&key.length>bestLen){best=c;bestLen=key.length;}}}
  return best;
}

/* ---------- mic imaandaar: permission bina 'sun raha hu' nahi ---------- */
var MIC_KEY='laddu-mic-enabled';
function micEnabled(){try{var v=localStorage.getItem(MIC_KEY);return v!=='0'&&v!=='off';}catch(e){return true;}}
function micListening(){return !!(window.VoiceWorld&&VoiceWorld.isListening&&VoiceWorld.isListening());}
function micState(){
  /* ek hi malik: VoiceWorld ki asal haalat */
  if(window.VoiceWorld&&VoiceWorld.micState)return VoiceWorld.micState();
  if(!micEnabled())return 'off-setting';
  return 'off';
}
function micStatusHi(){
  var s=micState();
  return s==='listening'?'🎤 माइक चालू है — सच में सुन रहा हूँ'
    :s==='asking'?'🎤 माइक की इजाज़त माँग रहा हूँ — Allow दबाओ, अभी सुन नहीं रहा'
    :s==='off-setting'?'🔇 माइक बड़ों की सेटिंग से बंद है — छूकर खेलो'
    :s==='unsupported'?'🎤 इस ब्राउज़र में माइक नहीं चलता — छूकर खेलो'
    :s==='denied'?'🎤 माइक की इजाज़त नहीं मिली — छूकर खेलो'
    :s==='granted'?'🎤 माइक की इजाज़त है, अभी सुन नहीं रहा — 🎤 दबाओ या छूकर खेलो'
    :'🎤 माइक बंद है — चालू करने के लिए 🎤 दबाओ, या छूकर खेलो';
}
function setMicEnabled(on){
  /* ek hi sach: VoiceFirst hi setting ka malik hai ('on'/'off') */
  if(window.VoiceFirst&&VoiceFirst.setMicEnabled)return VoiceFirst.setMicEnabled(on);
  try{localStorage.setItem(MIC_KEY,on?'on':'off');}catch(e){}
  if(!on&&window.VoiceWorld)VoiceWorld.stop();
  return false;
}
/* VoiceFirst.start ka purana return 'prompt maanga gaya' tha, jise
   caller 'mic chalu' samajh lete the. Ab return ka matlab sirf
   itna hai: is pal sach mein sun raha hai ya nahi. Parents ki
   mic-band setting har jagah laagu rehti hai. */
if(window.VoiceFirst&&VoiceFirst.start&&!VoiceFirst._sgHonest){
  var origVoiceStart=VoiceFirst.start;
  VoiceFirst.start=function(force){
    if(!micEnabled()){if(window.VoiceWorld)VoiceWorld.stop();return false;}
    origVoiceStart(force);
    return micListening();
  };
  VoiceFirst._sgHonest=true;
}
setInterval(function(){
  if(!micEnabled()&&window.VoiceWorld&&VoiceWorld.active)VoiceWorld.stop();
},900);
/* doosri screen (home aadi) ki boli bhi mic ki asal haalat se mile:
   permission bina 'mic chalu / bolo' ka daava Speech tak nahi jayega */
if(window.Speech&&Speech.say&&!Speech._sgHonest){
  var origSpeechSay=Speech.say;
  Speech.say=function(text,opts){
    if(typeof text==='string'&&!micListening()){
      var s=micState();
      if(/माइक चालू/.test(text))
        text=s==='asking'
          ?'माइक की इजाज़त माँग रहा हूँ, Allow दबाओ। अभी सुन नहीं रहा, तस्वीर छुओ!'
          :s==='off-setting'
            ?'माइक बड़ों की सेटिंग से बंद है। तस्वीर छूकर खेलो!'
            :'माइक चालू नहीं हुआ, कोई बात नहीं! तस्वीर छुओ!';
      else if(/माइक नहीं मिला/.test(text)&&s==='asking')
        text='माइक की इजाज़त माँग रहा हूँ, Allow दबाओ। अभी सुन नहीं रहा, तस्वीर छुओ!';
      else if(/माइक नहीं मिला/.test(text)&&s==='off-setting')
        text='माइक बड़ों की सेटिंग से बंद है। तस्वीर छूकर खेलो!';
      text=text.replace(/मैं सुन रहा हूँ/g,'माइक बंद है, छूकर खेलो')
        .replace(/मेरे साथ बोलो/g,'मेरे साथ\u0001')
        /* v23: 'मुझे छुओ या बोलो — चढ़ो!' ka shabd gayab na ho */
        .replace(/मुझे छुओ या बोलो — ([^!।]+)[!।]/g,'मुझे छुओ — $1!')
        .replace(/बोलो — ([^!।]+)! या ([^!।]*छुओ[^!।]*)!/g,'$2!')
        .replace(/या बोलो — ([^!।]+)[!।]/g,'')
        .replace(/बोलो या तस्वीर छुओ/g,'तस्वीर छुओ')
        .replace(/बोलो —/g,'छुओ —')
        .replace(/बोलो,/g,'छुओ,')
        .replace(/या बोलो/g,'')
        .replace(/मेरे साथ\u0001/g,'मेरे साथ बोलो');
    }
    return origSpeechSay.call(Speech,text,opts);
  };
  Speech._sgHonest=true;
}
function actionWords(label){
  /* bolne ka daava sirf tab jab mic sach mein sun raha ho */
  return micListening()
    ? 'बोलो — '+label+'! या छुओ!'
    : 'छुओ — '+label+'! (माइक के लिए 🎤 दबाओ)';
}
function hitTest(px,py,hotspots,W,H){
  /* v26: tap area TASVEER jitna hi — jo dikhta hai wahi chhune
     par lage, usse bada invisible dayra nahi (galat cheez
     chun jaati thi). Card = card ka chaukor, darwaza-sign =
     sign gola, flag/door = unka asal chaukor. Overlap ho to
     kendra ke sabse paas wala jeete. */
  var u=Math.min(W,H),best=null,bestScore=Infinity;
  for(var i=0;i<hotspots.length;i++){var h=hotspots[i];
    var dx=px-h.x*W, dy=py-h.y*H, hw,hh;
    if(h.gateMode){
      var gs=h.gateScale||0.6;
      /* hitbox label jitna: sign-gola + neeche naam-patti dono */
      hw=Math.max(u*0.17*gs, Math.min(u*0.24, (String(h.label||'').length*0.035+0.1)*u*gs));
      hh=u*0.24*gs;
    }else if(h.flag||h.door){
      hw=u*0.105; hh=u*0.125;
    }else if(h.ringOnly||h.leaves||h.stone){
      hw=hh=(h.r||0.11)*u;
    }else{
      var cw=Math.max(u*0.19,Math.min(u*0.23,W*0.29));
      hw=cw/2; hh=cw*1.15/2;
    }
    if(Math.abs(dx)>hw||Math.abs(dy)>hh)continue;
    var nearer=false;for(var q=0;q<hotspots.length;q++){if(q===i)continue;
      var ox=px-hotspots[q].x*W,oy=py-hotspots[q].y*H;
      if(ox*ox+oy*oy<dx*dx+dy*dy-4){nearer=true;break;}}
    if(nearer)continue; /* overlap mein galat jawab nahi: sabse paas kendra hi */
    var score=(dx*dx)/(hw*hw)+(dy*dy)/(hh*hh);
    if(score<bestScore){bestScore=score;best=h;}}
  return best;
}

/* pehli galti par why sirf wajah/ishara bole, jawab ka naam nahi:
   'बोलो — X' wala hissa aur sahi label/aksar hata do. Doosri
   galti par ishara (sahi naam) pehle jaisa hi milta hai. */
function firstWhy(why,right){
  var out=String(why||'')
    .replace(/मेरे साथ बोलो[^!।]*[!।]?/g,'')
    .replace(/बोलो\s*—[^!।]*[!।]?/g,'')
    .replace(/\s+/g,' ').trim();
  if(right){
    [right.label,right.big].forEach(function(tok){
      tok=String(tok||'').trim();
      if(tok.length>1)out=out.split(tok).join('सही चीज़');
    });
  }
  return out;
}
/* rang wali patti par padhne layak akshar rang: asal luminance se
   chuno — peela/hara/gulabi par safed akshar dhundhla padta tha */
function inkFor(fill){
  var m=/^#([0-9a-f]{6})$/i.exec(String(fill||''));
  if(!m)return '#5b3200';
  var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  function lin(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}
  var lum=0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  return lum>0.18?'#4a2400':'#ffffff';
}
/* ABC: bada + chhota akshar saath dikhe — A nahi, Aa */
function displayBig(big){
  var s=String(big==null?'':big);
  return /^[A-Z]$/.test(s)?s+s.toLowerCase():s;
}

/* ---------- drawing helpers ---------- */
function sky(c,W,H,top,bot){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);
  c.fillStyle=g;c.fillRect(0,0,W,H);}
function sun(c,x,y,r){c.fillStyle='#ffd93d';c.beginPath();c.arc(x,y,r,0,7);c.fill();
  c.strokeStyle='rgba(255,180,0,.7)';c.lineWidth=r*0.14;
  for(var i=0;i<8;i++){var a=i*Math.PI/4;c.beginPath();
    c.moveTo(x+Math.cos(a)*r*1.25,y+Math.sin(a)*r*1.25);
    c.lineTo(x+Math.cos(a)*r*1.6,y+Math.sin(a)*r*1.6);c.stroke();}}
function cloud(c,x,y,s){c.fillStyle='rgba(255,255,255,.95)';
  [[0,0,1],[0.9,0.12,0.75],[-0.9,0.15,0.7],[0.35,-0.3,0.7]].forEach(function(p){
    c.beginPath();c.arc(x+p[0]*s,y+p[1]*s,s*p[2]*0.55,0,7);c.fill();});}
function hills(c,W,H,cam,color,base,amp,step){
  c.fillStyle=color;c.beginPath();c.moveTo(0,H);
  for(var x=0;x<=W;x+=step){var wx=x+cam;
    c.lineTo(x,base-Math.abs(Math.sin(wx*0.004))*amp-Math.sin(wx*0.011)*amp*0.3);}
  c.lineTo(W,H);c.closePath();c.fill();}
function tree(c,x,y,s){
  c.fillStyle='#8a5a2b';c.fillRect(x-s*0.07,y-s*0.55,s*0.14,s*0.55);
  c.fillStyle='#2e9e4f';
  [[0,-0.85,0.42],[-0.3,-0.6,0.32],[0.3,-0.6,0.32]].forEach(function(p){
    c.beginPath();c.arc(x+p[0]*s,y+p[1]*s,s*p[2],0,7);c.fill();});
  c.fillStyle='#ff5e62';
  [[-0.2,-0.8],[0.25,-0.95],[0.05,-0.55]].forEach(function(p){
    c.beginPath();c.arc(x+p[0]*s,y+p[1]*s,s*0.06,0,7);c.fill();});}
function flower(c,x,y,s,color){
  c.strokeStyle='#2e9e4f';c.lineWidth=s*0.12;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-s*0.6);c.stroke();
  c.fillStyle=color;
  for(var i=0;i<5;i++){var a=i*Math.PI*2/5-Math.PI/2;
    c.beginPath();c.arc(x+Math.cos(a)*s*0.32,y-s*0.6+Math.sin(a)*s*0.32,s*0.26,0,7);c.fill();}
  c.fillStyle='#ffd93d';c.beginPath();c.arc(x,y-s*0.6,s*0.22,0,7);c.fill();}
function emoji(c,e,x,y,size){c.font=size+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(e,x,y);}
function shadow(c,x,y,w){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();
  c.ellipse(x,y,w,w*0.22,0,0,7);c.fill();}
/* jhola tray: neeche ki chhoti semi-transparent patti (upar ka kinara
   H*0.66) taaki hero ka chehra/shareer dikhta rahe; choices iske
   andar y=H*0.76 par hain. 3D-overlay aur 2D fallback dono yahi. */
function bagTray(c,W,H,open){
  var bw=W*0.72*open,bh=H*0.17*open,bx=W/2-bw/2,by=H*0.75-bh/2;
  c.fillStyle='rgba(123,79,208,.55)';
  c.beginPath();c.roundRect(bx,by,bw,bh,28);c.fill();
  c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=3;c.stroke();
  c.fillStyle='rgba(150,104,232,.6)';
  c.beginPath();c.roundRect(bx,by,bw,bh*0.3,28);c.fill();
  if(open>0.5)emoji(c,'🎒',W/2,by,Math.min(W,H)*0.11);
}
/* ABC/varnamala/ginti: bada akshar/ank + neeche emoji, safed gole mein
   (2D fallback; 3D mein scene3d ka text sprite yahi dikhata hai) */
function bigChoice(c,ch,x,y,u){
  c.fillStyle='rgba(255,255,255,.97)';
  c.beginPath();c.arc(x,y,u*0.105,0,7);c.fill();
  c.strokeStyle='#e85d2f';c.lineWidth=5;c.stroke();
  var big=displayBig(ch.big),len=big.length;
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#5b3200';
  c.font='900 '+(u*(len>2?0.085:len>1?0.11:0.14))+'px "Baloo 2","Noto Sans Devanagari",sans-serif';
  c.fillText(big,x,y-(ch.emoji?u*0.035:0));
  if(ch.emoji)emoji(c,ch.emoji,x,y+u*0.068,u*(String(ch.emoji).length>4?0.045:0.07));
}
/* Laddu: gol narangi dost. phase = walk cycle, opts: armUp,tilt,swim,climb,duck,point,talk */
function laddu(c,x,y,s,phase,o){
  o=o||{};var bob=o.walking?Math.abs(Math.sin(phase))*s*0.06:0;
  var yy=y-bob+(o.duck?s*0.22:0);
  c.save();c.translate(x,yy);if(o.tilt)c.rotate(o.tilt);
  shadow(c,0,s*0.52-bob,s*0.42);
  var sw=o.walking?Math.sin(phase)*s*0.26:0;
  c.strokeStyle='#e85d2f';c.lineWidth=s*0.16;c.lineCap='round';
  if(o.swim){ /* tairte haath */
    c.beginPath();c.moveTo(-s*0.3,0);c.lineTo(-s*0.62,-s*0.3+Math.sin(phase)*s*0.25);c.stroke();
    c.beginPath();c.moveTo(s*0.3,0);c.lineTo(s*0.62,-s*0.3-Math.sin(phase)*s*0.25);c.stroke();
  }else if(o.climb){
    c.beginPath();c.moveTo(-s*0.3,-s*0.1);c.lineTo(-s*0.45,-s*0.75+sw);c.stroke();
    c.beginPath();c.moveTo(s*0.3,-s*0.1);c.lineTo(s*0.45,-s*0.75-sw);c.stroke();
    c.beginPath();c.moveTo(-s*0.18,s*0.42);c.lineTo(-s*0.4,s*0.62+sw*0.6);c.stroke();
    c.beginPath();c.moveTo(s*0.18,s*0.42);c.lineTo(s*0.4,s*0.62-sw*0.6);c.stroke();
  }else{
    c.beginPath();c.moveTo(-s*0.18,s*0.4);c.lineTo(-s*0.18+sw,s*0.72);c.stroke();
    c.beginPath();c.moveTo(s*0.18,s*0.4);c.lineTo(s*0.18-sw,s*0.72);c.stroke();
    if(o.armUp){c.beginPath();c.moveTo(-s*0.34,-s*0.05);c.lineTo(-s*0.62,-s*0.62);c.stroke();
      c.beginPath();c.moveTo(s*0.34,-s*0.05);c.lineTo(s*0.62,-s*0.62);c.stroke();}
    else if(o.point){c.beginPath();c.moveTo(-s*0.34,-s*0.05);c.lineTo(-s*0.55,s*0.25);c.stroke();
      c.beginPath();c.moveTo(s*0.34,-s*0.05);c.lineTo(s*0.78,-s*0.22);c.stroke();}
    else{c.beginPath();c.moveTo(-s*0.34,-s*0.05);c.lineTo(-s*0.52+sw*0.7,s*0.3);c.stroke();
      c.beginPath();c.moveTo(s*0.34,-s*0.05);c.lineTo(s*0.52-sw*0.7,s*0.3);c.stroke();}
  }
  /* shareer */
  c.fillStyle='#ff8c42';c.beginPath();c.arc(0,0,s*0.5,0,7);c.fill();
  c.fillStyle='#ffe3b3';c.beginPath();c.ellipse(0,s*0.16,s*0.3,s*0.26,0,0,7);c.fill();
  /* kaan + topi */
  c.fillStyle='#ff8c42';
  c.beginPath();c.arc(-s*0.42,-s*0.38,s*0.16,0,7);c.fill();
  c.beginPath();c.arc(s*0.42,-s*0.38,s*0.16,0,7);c.fill();
  c.fillStyle='#ff3b30';c.beginPath();c.arc(0,-s*0.34,s*0.42,Math.PI,0);c.fill();
  c.fillRect(-s*0.42,-s*0.38,s*0.84,s*0.09);
  c.fillStyle='#ffd93d';c.beginPath();c.arc(0,-s*0.78,s*0.11,0,7);c.fill();
  /* chehra */
  c.fillStyle='#fff';
  c.beginPath();c.arc(-s*0.17,-s*0.14,s*0.13,0,7);c.fill();
  c.beginPath();c.arc(s*0.17,-s*0.14,s*0.13,0,7);c.fill();
  c.fillStyle='#26221f';
  var look=o.look||0;
  c.beginPath();c.arc(-s*0.17+look,-s*0.13,s*0.065,0,7);c.fill();
  c.beginPath();c.arc(s*0.17+look,-s*0.13,s*0.065,0,7);c.fill();
  c.fillStyle='rgba(255,120,140,.65)';
  c.beginPath();c.arc(-s*0.33,s*0.06,s*0.1,0,7);c.fill();
  c.beginPath();c.arc(s*0.33,s*0.06,s*0.1,0,7);c.fill();
  c.strokeStyle='#8a3b12';c.lineWidth=s*0.05;
  if(o.talk){c.fillStyle='#8a3b12';c.beginPath();
    c.ellipse(0,s*0.1,s*0.11,s*0.08+Math.abs(Math.sin(phase*3))*s*0.05,0,0,7);c.fill();}
  else{c.beginPath();c.arc(0,s*0.02,s*0.17,0.25,Math.PI-0.25);c.stroke();}
  c.restore();
}
function chunnu(c,x,y,s,phase,o){ /* gilhari saathi */
  o=o||{};var bob=Math.abs(Math.sin(phase*1.4))*s*0.12;
  c.save();c.translate(x,y-bob);
  shadow(c,0,s*0.5-bob,s*0.34);
  c.strokeStyle='#b06a2c';c.lineWidth=s*0.3;c.lineCap='round';
  c.beginPath();c.moveTo(-s*0.25,s*0.2);
  c.quadraticCurveTo(-s*0.85,-s*0.2,-s*0.55,-s*0.85);c.stroke();
  c.fillStyle='#d98e4a';c.beginPath();c.arc(0,0,s*0.42,0,7);c.fill();
  c.fillStyle='#ffe9c9';c.beginPath();c.ellipse(0,s*0.14,s*0.24,s*0.22,0,0,7);c.fill();
  c.fillStyle='#d98e4a';
  c.beginPath();c.moveTo(-s*0.3,-s*0.32);c.lineTo(-s*0.38,-s*0.72);c.lineTo(-s*0.08,-s*0.44);c.closePath();c.fill();
  c.beginPath();c.moveTo(s*0.3,-s*0.32);c.lineTo(s*0.38,-s*0.72);c.lineTo(s*0.08,-s*0.44);c.closePath();c.fill();
  c.fillStyle='#26221f';
  c.beginPath();c.arc(-s*0.14,-s*0.1,s*0.06,0,7);c.fill();
  c.beginPath();c.arc(s*0.14,-s*0.1,s*0.06,0,7);c.fill();
  c.fillStyle='#8a3b12';c.beginPath();c.arc(0,s*0.04,s*0.05,0,7);c.fill();
  c.strokeStyle='#b06a2c';c.lineWidth=s*0.13;
  if(o.point){c.beginPath();c.moveTo(s*0.3,0);c.lineTo(s*0.72,-s*0.25);c.stroke();}
  else{c.beginPath();c.moveTo(s*0.3,0);c.lineTo(s*0.5,s*0.3);c.stroke();}
  c.beginPath();c.moveTo(-s*0.3,0);c.lineTo(-s*0.5,s*0.3);c.stroke();
  c.restore();
}
function miniKid(c,x,y,s,color,phase){
  /* chhota khiladi: topi wala sir + shareer + hilte haath-pair */
  var bob=Math.abs(Math.sin(phase))*s*0.18;
  var lg=Math.sin(phase)*s*0.4;
  c.strokeStyle='#33415c';c.lineWidth=s*0.2;c.lineCap='round';
  c.beginPath();c.moveTo(x,y+s*0.3-bob);c.lineTo(x+lg,y+s*0.85);c.stroke();
  c.beginPath();c.moveTo(x,y+s*0.3-bob);c.lineTo(x-lg,y+s*0.85);c.stroke();
  c.fillStyle=color;c.beginPath();c.arc(x,y-bob,s*0.5,0,7);c.fill();
  c.strokeStyle=color;c.lineWidth=s*0.18;
  c.beginPath();c.moveTo(x-s*0.42,y-s*0.1-bob);c.lineTo(x-s*0.62,y+s*0.28-bob-lg*0.5);c.stroke();
  c.beginPath();c.moveTo(x+s*0.42,y-s*0.1-bob);c.lineTo(x+s*0.62,y+s*0.28-bob+lg*0.5);c.stroke();
  c.fillStyle='#ffe0bd';c.beginPath();c.arc(x,y-s*0.62-bob,s*0.34,0,7);c.fill();
  c.fillStyle=color;c.beginPath();c.arc(x,y-s*0.72-bob,s*0.36,Math.PI,0);c.fill();
  c.fillRect(x-s*0.36,y-s*0.76-bob,s*0.72,s*0.1);
  c.fillStyle='#26221f';
  c.beginPath();c.arc(x-s*0.12,y-s*0.6-bob,s*0.05,0,7);c.fill();
  c.beginPath();c.arc(x+s*0.12,y-s*0.6-bob,s*0.05,0,7);c.fill();
}

/* ---------- choice card overlay: khaali gola kabhi nahi ----------
   Har choice ke saath uska asal naam/aksar/rang/aakaar dikhe, taaki
   prompt mein jo bola gaya wahi cheez screen par pehchani jaaye.
   3D sprite ya doosri parat ke peeche chhupa/duplicate visual ho to
   ye card use dhak kar ek hi saaf cheez dikhata hai. */
var COLOR_FILL={'लाल':'#ff3b30','नीला':'#0a84ff','नीली':'#0a84ff','पीला':'#ffd60a',
  'पीली':'#ffd60a','हरा':'#30d158','हरी':'#30d158','गुलाबी':'#ff6482',
  'नारंगी':'#ff9500','बैंगनी':'#bf5af2'};
var COLOR_NAMES=['लाल','नीला','नीली','पीला','पीली','हरा','हरी','गुलाबी','नारंगी','बैंगनी'];
var SHAPE_NAMES=['गोल','चौकोर','त्रिकोण','सितारा','दिल'];
var EMOJI_BY_LABEL=[[/ढाल/,'🛡️'],[/गेंद/,'⚽'],[/दरवाज़ा|खुलो/,'🚪'],[/संदूक|ख़ज़ाना/,'🎁'],
  [/तमग़ा/,'🏅'],[/तैरो|तैर/,'🏊'],[/चढ़ो|चढ़/,'🧗'],[/दौड़ो|दौड़/,'🏃'],[/झुको/,'🙇'],
  [/कूदो/,'🤸'],[/बायाँ/,'⬅️'],[/दायाँ/,'➡️'],[/फिर खेलो/,'🔁'],[/^घर$/,'🏡'],
  [/आगे/,'👉'],[/बोलो/,'🎤'],[/बजाओ/,'🎵'],[/एक्शन/,'🎬'],[/खोलो/,'🎁'],[/छुओ/,'👆']];
var TOFU_SAFE={'🪵':'🟫','🫧':'💧','🪔':'🔥','🛖':'🏠','🪢':'🧶','🦚':'🐦','🪨':'⛰️'};
function choiceEmoji(ch){
  var e=ch&&ch.emoji?String(ch.emoji).trim():'';
  if(TOFU_SAFE[e])e=TOFU_SAFE[e];
  if(e)return e;
  var label=String((ch&&ch.label)||'');
  for(var i=0;i<EMOJI_BY_LABEL.length;i++)
    if(EMOJI_BY_LABEL[i][0].test(label))return EMOJI_BY_LABEL[i][1];
  return '⭐';
}
/* sirf asal big: label se akshar anumaan nahi — 'घर' choice par
   'घ' aur 'सेब' par 'स' dikhna galat tha. ABC/varnamala choices
   apna big saath laate hain. */
function choiceBig(ch){return (ch&&ch.big)||null;}
/* card par ek hi saaf label: varnamala 'अ — अजगर', ABC 'Aa — एप्पल',
   ginti mein sirf ank ka naam (ank bada upar hai) */
function choiceLabelText(ch){
  var label=String((ch&&ch.label)||'').trim();
  var big=choiceBig(ch);
  if(!big)return label;
  if(/^\d+$/.test(String(big)))return label;
  var shown=displayBig(big);
  return label&&label!==shown?shown+' — '+label:shown;
}
/* prompt mein jo manga, wahi cheez choice par maujood ho: khaali
   emoji/rang/aakaar yahin bhar do, taaki koi renderer khaali gola
   na dikhaye. ABC big 'A' -> 'Aa' har renderer ke liye. */
function enrichChoice(ch){
  if(!ch||typeof ch!=='object')return ch;
  if(!ch.label)ch.label=ch.big?String(ch.big):'छुओ';
  var big=choiceBig(ch);
  if(big)ch.big=displayBig(big);
  var label=String(ch.label);
  if(COLOR_FILL[label]&&!ch.fill&&!ch.door&&!ch.flag){
    ch.fill=COLOR_FILL[label];
    if(!ch.shape&&ch.kind!=='flower')ch.shape='swatch';
  }
  if(SHAPE_NAMES.indexOf(label)!==-1&&!ch.shape){
    ch.shape={'गोल':'circle','चौकोर':'square','त्रिकोण':'triangle',
      'सितारा':'star','दिल':'heart'}[label];
    if(!ch.fill)ch.fill='#7d3ff2';
  }
  if(ch.kind==='flower'&&!ch.color){
    var first=label.split(' ')[0];
    ch.color=COLOR_FILL[first]||'#ff5e62';
  }
  if(ch.shape==='swatch'&&!ch.fill)ch.fill=COLOR_FILL[label]||'#ff9500';
  var hasVisual=ch.emoji||ch.big||ch.shape||ch.kind==='flower'||
    ch.door||ch.flag||ch.stone||ch.img;
  if(!hasVisual)ch.emoji=choiceEmoji(ch);
  return ch;
}
/* v22 layout: cards NEECHE ki kataar / kinaro par — character ka
   sir-shareer (screen ke beech-upar) kabhi card ke peeche nahi.
   Bायाँ/दायाँ teer kinaro par, फिर-खेलो/घर neeche-kinaro par. */
function layoutChoices(choices,W,H,hasPanel){
  if(!choices||choices.length<2)return choices;
  var labels=choices.map(function(ch){return String(ch.label||'');});
  var ids=choices.map(function(ch){return String(ch.id||'');});
  if(labels.indexOf('बायाँ')!==-1&&labels.indexOf('दायाँ')!==-1){
    choices.forEach(function(ch){
      if(ch.label==='बायाँ'){ch.x=0.16;ch.y=0.6;}
      if(ch.label==='दायाँ'){ch.x=0.84;ch.y=0.6;}
    });
    return choices;
  }
  if(ids.indexOf('again')!==-1&&ids.indexOf('home')!==-1){
    choices.forEach(function(ch){
      if(ch.id==='again'){ch.x=0.24;ch.y=0.78;}
      if(ch.id==='home'){ch.x=0.76;ch.y=0.78;}
    });
    return choices;
  }
  var n=choices.length,slots;
  if(n===2)slots=[[0.2,0.72],[0.8,0.72]];
  else if(n===3)slots=[[0.2,0.74],[0.5,0.74],[0.8,0.74]];
  else if(n===4)slots=[[0.17,0.74],[0.39,0.74],[0.61,0.74],[0.83,0.74]];
  else{
    /* 5-6 (team jhande): beech ka column KHAALI — engine ka
       character screen ke beech mein khada hai, beech wala
       card uska chehra/shareer dhak deta tha (Khazana team).
       Card kinaro par chaap (arc) mein: upar-kinare, beech-
       kinare, neeche dono taraf — character poora khula. */
    slots=n===5
      ?[[0.18,0.44],[0.82,0.44],[0.18,0.66],[0.82,0.66],[0.5,0.82]]
      :[[0.18,0.42],[0.82,0.42],[0.18,0.64],[0.82,0.64],
        [0.3,0.82],[0.7,0.82]];
  }
  choices.forEach(function(ch,i){
    ch.x=slots[i][0];
    ch.y=hasPanel&&n<=4?Math.min(0.8,Math.max(slots[i][1],0.76)):slots[i][1];
  });
  return choices;
}
/* module pehchan: all-world har module ko kind 'yatra' bhejta hai,
   isliye entry ki boli (intro) se module pehchano — pehla match
   pakka, phir props/aasmaan/pose scene3d+overlay mein dikhte hain */
var MODULE_INFO={
  vlog:{icon:'🎥',name:'व्लॉग स्टूडियो'},
  naach:{icon:'💃',name:'नाच'},
  sangeet:{icon:'🎵',name:'सुर स्टूडियो'},
  kavita:{icon:'📜',name:'कविता'},
  paheli:{icon:'🤔',name:'पहेली'},
  kahani:{icon:'📖',name:'कहानी'},
  jaanwar:{icon:'🦁',name:'जानवर दुनिया'},
  sunoBolo:{icon:'👂',name:'सुनो-बोलो'},
  rang:{icon:'🌈',name:'रंग-आकार'},
  ginti:{icon:'🔢',name:'गिनती'},
  aadat:{icon:'🧼',name:'अच्छी आदतें'},
  yaad:{icon:'🧠',name:'याद खेल'},
  abc:{icon:'🔤',name:'एबीसी'},
  varnmala:{icon:'✍️',name:'वर्णमाला'},
  sanskar:{icon:'🙏',name:'संस्कार'},
  prank:{icon:'👻',name:'छिपा-छिपी'},
  rahasya:{icon:'🔍',name:'रहस्य'},
  chhupa:{icon:'🌿',name:'कौन छिपा'},
  parivaar:{icon:'🏡',name:'मेरा परिवार'},
  kamra:{icon:'🛏️',name:'लड़्डू का कमरा'},
  khazana:{icon:'🎁',name:'आज का ख़ज़ाना'},
  jaaduiDuniya:{icon:'✨',name:'जादुई दुनिया'},
  chitra:{icon:'🎨',name:'चित्र बनाओ'}
};
function detectModule(text){
  var t=String(text||'');
  if(/व्लॉग|कैमरा चालू/.test(t))return 'vlog';
  if(/पहेली/.test(t))return 'paheli';
  if(/कविता/.test(t))return 'kavita';
  if(/सुर स्टूडियो|संगीत|बाजे|बाजा/.test(t))return 'sangeet';
  if(/नाचो|नाचूँगा|नाचना/.test(t))return 'naach';
  if(/जानवर दुनिया/.test(t))return 'jaanwar';
  if(/सुनो-बोलो/.test(t))return 'sunoBolo';
  if(/रंग और आकार|रंग-आकार/.test(t))return 'rang';
  if(/गिनती/.test(t))return 'ginti';
  if(/अच्छी आदतें/.test(t))return 'aadat';
  if(/याद खेल/.test(t))return 'yaad';
  if(/एबीसी/.test(t))return 'abc';
  if(/वर्णमाला/.test(t))return 'varnmala';
  if(/संस्कार/.test(t))return 'sanskar';
  if(/छिपा-छिपी|भूतू छिपा/.test(t))return 'prank';
  if(/रहस्य|दादी की चाबी/.test(t))return 'rahasya';
  if(/कौन छिपा|पत्तों के पर्दे/.test(t))return 'chhupa';
  if(/मेरा परिवार/.test(t))return 'parivaar';
  if(/लड़्डू का कमरा/.test(t))return 'kamra';
  if(/आज का ख़ज़ाना/.test(t))return 'khazana';
  if(/जादुई दुनिया/.test(t))return 'jaaduiDuniya';
  if(/चित्र बनाओ/.test(t))return 'chitra';
  if(/कहानी/.test(t))return 'kahani';
  return null;
}
/* Scene ki asal cheezein (scene3d MODULE_PROPS + kamra ki cheezein,
   wahi jagah jahan woh dikhti hain) TAPPABLE hain: piano/character/
   teddy chhune par 'wahan kuch nahi' jhooth nahi — cheez ka naam +
   reaction milega, aur wahi cheez jawab wale card mein ho to wahi
   card chuna jayega. Jagah badlo to scene3d ke saath yahan bhi. */
var SCENE_PROPS={
  vlog:[['🎥','कैमरा',0.86,0.42],['🎬','क्लैपर',0.14,0.34],['🔴','रिकॉर्ड',0.86,0.25]],
  naach:[['🪩','डिस्को गोला',0.14,0.22],['💃','नाच',0.14,0.44],['🎵','सुर',0.86,0.34],['⭐','तारा',0.86,0.52]],
  sangeet:[['🥁','ढोलक',0.14,0.5],['🎹','पियानो',0.86,0.44],['🎸','गिटार',0.14,0.3],['🎵','सुर',0.86,0.25]],
  kavita:[['📜','कविता',0.14,0.4],['📖','किताब',0.86,0.52],['🌸','फूल',0.86,0.33]],
  paheli:[['🤔','सोचो',0.14,0.36],['❓','सवाल',0.86,0.38],['🧩','पहेली',0.86,0.56]],
  kahani:[['📖','किताब',0.14,0.4],['🌙','चाँद',0.86,0.28],['🏰','किला',0.86,0.52]],
  jaanwar:[['🌳','पेड़',0.13,0.42],['🦋','तितली',0.87,0.32]],
  rang:[['🌈','इंद्रधनुष',0.86,0.3],['🎨','रंग',0.14,0.44]],
  ginti:[['🍎','सेब',0.14,0.44],['🔢','गिनती',0.86,0.36]],
  abc:[['🔤','अक्षर',0.14,0.38],['🍎','सेब',0.86,0.44]],
  varnmala:[['✍️','लिखना',0.14,0.38],['🪔','दीया',0.86,0.44]],
  sanskar:[['🙏','नमस्ते',0.14,0.42],['💛','प्यार',0.86,0.36]],
  rahasya:[['🔍','ढूँढो',0.14,0.4],['🗝️','चाबी',0.86,0.42]],
  chhupa:[['🌿','पत्ते',0.13,0.44],['👀','आँखें',0.87,0.34]],
  parivaar:[['🏡','घर',0.14,0.42],['💛','प्यार',0.86,0.36]],
  kamra:[['🛏️','बिस्तर',0.14,0.46],['🪟','खिड़की',0.86,0.36],
    ['🪟','रंगीन पर्दा',0.6,0.3],['🧸','बड़ा भालू',0.8,0.62],
    ['🖼️','तस्वीर',0.45,0.26],['🌸','फूलों का गमला',0.55,0.7],
    ['🎈','गुब्बारे',0.9,0.3],['👑','सुनहरा ताज',0.72,0.44],
    ['🧸','टेडी',0.1,0.66]],
  chitra:[['🎨','रंग',0.14,0.42],['🖼️','चित्र',0.86,0.4]],
  aadat:[['🪥','ब्रश',0.14,0.44],['🧼','साबुन',0.86,0.4]],
  yaad:[['🧠','याद',0.14,0.38],['⭐','तारा',0.86,0.4]],
  sunoBolo:[['👂','कान',0.14,0.4],['🎤','माइक',0.86,0.42]],
  prank:[['👻','भूतू',0.86,0.38],['🌳','पेड़',0.13,0.44]]
};
function scenePropsFor(moduleKind,S,hasThree,steer){
  var list=(SCENE_PROPS[moduleKind]||[]).map(function(p){
    return {emoji:p[0],name:p[1],x:p[2],y:p[3],r:0.075,sceneProp:true};});
  /* character khud bhi tappable: engine/3D mein beech mein khada
     hai (steering se thoda sarkta hai), 2D mein heroX/heroY par */
  S=S||{};
  list.push({emoji:'🍬',name:'लड़्डू',character:true,sceneProp:true,r:0.1,
    x:hasThree?0.5+(steer||0):(typeof S.heroX==='number'?S.heroX:0.5),
    y:hasThree?0.7:(typeof S.heroY==='number'?S.heroY:0.72)});
  return list;
}
/* Panel (scenePanel/yaad-strip/ginti-tray) khula ho, ya module
   Yaad/Kavita/Ginti/Sangeet ho, to bubble beech mein panel nahi
   dhakega: chhota hokar kinare chala jayega (CSS .sg-bubble-side),
   panel ka beech (emoji/text/dabbe) poora khula rahega. */
function bubbleSideFor(moduleKind,S){
  S=S||{};
  if(S.scenePanel||S.seqStrip||S.countItems)return true;
  return ['yaad','kavita','ginti','sangeet'].indexOf(moduleKind)!==-1;
}
/* overlay card label dega ya nahi — game draw isi se duplicate
   label rokta hai; door/flag/stone ka label scene mein ek baar */
function overlayWillLabel(G,ch){
  if(!G||!G.waiting||!G.waiting.choices)return false;
  if(G.waiting.choices.indexOf(ch)===-1)return false;
  if(ch.ringOnly||ch.leaves||ch.noLabel)return false;
  if(ch.door||ch.flag||ch.stone)return false;
  return true;
}
function labelPill(c,text,x,y,u,fill,ink,maxW){
  if(!text)return;
  text=String(text);
  var limit=maxW||u*0.46;
  var fs=Math.max(12,Math.round(u*(limit>u*0.6?0.056:0.042)));
  c.font='800 '+fs+'px "Baloo 2","Noto Sans Devanagari",sans-serif';
  /* lamba label squish nahi: font chhota karke poora fit karo */
  while(c.measureText(text).width+24>limit&&fs>11){
    fs-=1;c.font='800 '+fs+'px "Baloo 2","Noto Sans Devanagari",sans-serif';}
  var w=Math.min(c.measureText(text).width+24,limit),h=fs*1.6;
  c.fillStyle=fill||'rgba(255,255,255,.97)';
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();
  c.strokeStyle='#d97a16';c.lineWidth=2.5;c.stroke();
  c.fillStyle=ink||'#5b3200';c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,x,y+1,w-14);
}
function shapePath(c,shape,x,y,r){
  c.beginPath();
  if(shape==='square')c.roundRect(x-r,y-r,r*2,r*2,r*0.22);
  else if(shape==='triangle'){c.moveTo(x,y-r*1.15);c.lineTo(x+r*1.15,y+r);c.lineTo(x-r*1.15,y+r);c.closePath();}
  else if(shape==='star'){for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5;
    var rr=i%2?r*0.48:r*1.12,xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;
    if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);}c.closePath();}
  else if(shape==='heart'){c.moveTo(x,y+r);
    c.bezierCurveTo(x-r*1.5,y-r*0.2,x-r*0.7,y-r*1.3,x,y-r*0.35);
    c.bezierCurveTo(x+r*0.7,y-r*1.3,x+r*1.5,y-r*0.2,x,y+r);}
  else c.arc(x,y,r,0,7);
}
function colorBlob(c,x,y,r,fill){
  c.fillStyle=fill||'#ff3b30';c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=3;
  c.beginPath();
  for(var i=0;i<9;i++){var a=i*Math.PI*2/9,rr=r*(i%2?0.86:1.05);
    var xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;
    if(i===0)c.moveTo(xx,yy);
    else{var pa=(i-0.5)*Math.PI*2/9;
      c.quadraticCurveTo(x+Math.cos(pa)*r*1.12,y+Math.sin(pa)*r*1.12,xx,yy);}}
  c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';
  c.beginPath();c.arc(x-r*0.32,y-r*0.36,r*0.2,0,7);c.fill();
}
function choiceCard(c,ch,x,y,u,H,W){
  enrichChoice(ch);
  var big=choiceBig(ch),label=String(ch.label||'');
  var isColor=COLOR_NAMES.indexOf(label)!==-1;
  var diamonds=/हीरे/.test(label)?Math.max(1,(String(ch.emoji||'').match(/💎/g)||[]).length||1):0;
  if(ch.ringOnly||ch.leaves)return; /* photo/patto ke peeche wala asal visual hi dikhe */
  if(ch.stone){labelPill(c,'पत्थर',x,Math.min(y+u*0.13,H-58),u);return;}
  if(ch.door||ch.flag){
    /* scene mein label pehle se hai to doosra nahi; nahi hai
       (Hansi Kila darwaza) to yahi ek label dikhe */
    if(!ch.sceneLabel)
      labelPill(c,label,x,y<H*0.62?y+u*0.2:y-u*0.23,u,
        ch.door||ch.flag,inkFor(ch.door||ch.flag));
    return;
  }
  /* ek hi opaque card: neeche ka gola/emoji/label dhak jata hai,
     asal cheez + ek saaf label card ke andar — duplicate nahi,
     khaali gola kabhi nahi */
  var w=Math.max(u*0.19,Math.min(u*0.23,(W||u*1.6)*0.29)),h=w*1.15;
  if(W&&H){x=Math.max(w/2+6,Math.min(W-w/2-6,x));y=Math.max(h/2+6,Math.min(H-h/2-6,y));}
  c.fillStyle='rgba(255,255,255,.98)';
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,22);c.fill();
  c.strokeStyle='#e85d2f';c.lineWidth=5;c.stroke();
  var vy=y-h*0.14; /* visual ka kendra, label neeche andar */
  if(ch.img){
    var im=FAMILY_IMG_CACHE[ch.img];
    if(!im){im=new Image();im.src=ch.img;FAMILY_IMG_CACHE[ch.img]=im;}
    if(im.complete&&im.naturalWidth){
      c.save();c.beginPath();c.roundRect(x-w/2+8,y-h/2+8,w-16,h-u*0.085,16);c.clip();
      var sc=Math.max((w-16)/im.naturalWidth,(h-u*0.085)/im.naturalHeight);
      c.drawImage(im,x-im.naturalWidth*sc/2,vy-im.naturalHeight*sc/2,
        im.naturalWidth*sc,im.naturalHeight*sc);c.restore();
    }else emoji(c,choiceEmoji(ch),x,vy,u*0.12);
  }else if(big){
    /* ABC 'Aa' / varnamala 'अ' / ginti ank — bada pakka */
    var txt=displayBig(big);
    c.fillStyle='#5b3200';c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+Math.round(u*(txt.length>1?0.09:0.12))+
      'px "Baloo 2","Noto Sans Devanagari",sans-serif';
    c.fillText(txt,x,vy-u*0.035);
    /* ginti mein ank ke neeche seb/taara nahi; akshar ke saath
       uski asal cheez (एप्पल/अजगर) chhoti dikhe */
    if(ch.emoji&&!/^\d+$/.test(String(big))){
      if(ch.emoji==='⬢'){ /* षट्कोण: glyph gayab ho sakta hai, aakaar banao */
        c.fillStyle='#7d3ff2';c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3;
        c.beginPath();
        for(var hi2=0;hi2<6;hi2++){var ha=hi2*Math.PI/3-Math.PI/6;
          var hx=x+Math.cos(ha)*u*0.042,hy=vy+u*0.055+Math.sin(ha)*u*0.042;
          if(hi2===0)c.moveTo(hx,hy);else c.lineTo(hx,hy);}
        c.closePath();c.fill();c.stroke();
      }else emoji(c,ch.emoji,x,vy+u*0.048,u*0.065);
    }
  }else if(diamonds){
    for(var di=0;di<diamonds;di++)
      emoji(c,'💎',x+(di-(diamonds-1)/2)*u*0.055,vy-u*0.026,u*0.06);
    c.fillStyle='#5b3200';c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+Math.round(u*0.075)+'px "Baloo 2",sans-serif';
    c.fillText(String(diamonds),x,vy+u*0.048);
  }else if(ch.kind==='flower'){
    flower(c,x,vy+u*0.065,u*0.145,ch.color||'#ff5e62');
  }else if(isColor||ch.shape==='swatch'){
    colorBlob(c,x,vy,u*0.072,ch.fill||ch.color||COLOR_FILL[label]||'#ff3b30');
  }else if(ch.shape){
    c.fillStyle=ch.fill||'#7d3ff2';c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=3.5;
    shapePath(c,ch.shape,x,vy,u*0.072);c.fill();c.stroke();
  }else{
    emoji(c,choiceEmoji(ch),x,vy,u*0.125);
    if(ch.peeking)emoji(c,ch.peeking,x+u*0.072,vy-u*0.072,u*0.06);
    if(ch.locked)emoji(c,'🔒',x+u*0.072,vy-u*0.072,u*0.06);
  }
  if(!ch.noLabel)
    labelPill(c,choiceLabelText(ch),x,y+h/2-u*0.032,u,'#fff3d6','#5b3200',w-8);
}
var FAMILY_IMG_CACHE={};
function familyMember(label){
  var fam=(window.Characters&&Characters.FAMILY)||[];
  for(var i=0;i<fam.length;i++)if(fam[i].name===label)return fam[i];
  return null;
}
var ROOM_ITEMS={'रंगीन पर्दा':'🪟','बड़ा भालू':'🧸','तस्वीर':'🖼️',
  'फूलों का गमला':'🌸','गुब्बारे':'🎈','सुनहरा ताज':'👑'};
function drawFamilyCard(c,member,W,H,u){
  var w=Math.min(W*0.46,u*0.66),h=Math.min(H*0.52,u*0.78);
  var x=W*0.72,y=H*0.42;
  c.fillStyle='rgba(255,248,230,.98)';
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,26);c.fill();
  c.strokeStyle='#f0a840';c.lineWidth=6;c.stroke();
  var img=FAMILY_IMG_CACHE[member.id];
  if(!img){img=new Image();img.src=member.img;FAMILY_IMG_CACHE[member.id]=img;}
  if(img.complete&&img.naturalWidth){
    var iw=w-20,ih=h-u*0.17,scale=Math.max(iw/img.naturalWidth,ih/img.naturalHeight);
    var sw=iw/scale,sh=ih/scale;
    c.save();c.beginPath();c.roundRect(x-iw/2,y-h/2+10,iw,ih,18);c.clip();
    c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,
      x-iw/2,y-h/2+10,iw,ih);c.restore();
  }else emoji(c,member.emoji,x,y-u*0.05,u*0.3);
  labelPill(c,member.name+' '+member.emoji,x,y+h/2-u*0.055,u,'#fff3d6');
}
function drawRoomCard(c,label,W,H,u){
  var x0=W*0.47,x1=W*0.97,y0=H*0.15,y1=H*0.7,w=x1-x0,h=y1-y0;
  c.fillStyle='#ffe9f2';c.beginPath();c.roundRect(x0,y0,w,h,26);c.fill();
  c.strokeStyle='#f0a840';c.lineWidth=6;c.stroke();
  c.save();c.beginPath();c.roundRect(x0,y0,w,h,26);c.clip();
  c.fillStyle='#bfe8ff';c.fillRect(x0+w*0.06,y0+h*0.08,w*0.3,h*0.42); /* khidki */
  c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(x0+w*0.06,y0+h*0.08,w*0.3,h*0.42);
  c.fillStyle='#ff8fab';c.fillRect(x0+w*0.06,y0+h*0.08,w*0.09,h*0.42);
  c.fillRect(x0+w*0.27,y0+h*0.08,w*0.09,h*0.42);
  c.fillStyle='#e8c98a';c.fillRect(x0,y0+h*0.72,w,h*0.28); /* farsh */
  c.fillStyle='#ff5e62';c.beginPath();
  c.ellipse(x0+w*0.5,y0+h*0.86,w*0.34,h*0.09,0,0,7);c.fill(); /* kaaleen */
  emoji(c,'🛏️',x0+w*0.82,y0+h*0.66,u*0.17);
  emoji(c,'🪴',x0+w*0.13,y0+h*0.66,u*0.13);
  emoji(c,ROOM_ITEMS[label]||'⭐',x0+w*0.52,y0+h*0.42,u*0.24);
  c.restore();
  labelPill(c,label,x0+w/2,y1-u*0.02,u,'#fff3d6');
}
function updateBall(S){
  if(!S.ball||!S.ball.started)return;
  var span=S.phase==='cart'?2400:2600;
  var p=((performance.now()-S.ball.started)%span)/span;
  var from=S.ball.fromX!=null?S.ball.fromX:0.92;
  var to=S.ball.toX!=null?S.ball.toX:0.38;
  S.ball.x=from+(to-from)*p;
  S.ball.y=(S.ball.baseY!=null?S.ball.baseY:0.58)-Math.sin(p*Math.PI)*0.05;
}
function sceneOverlay(G,c,W,H,t){
  var S=G.debugState||{},u=Math.min(W,H);
  updateBall(S);
  /* module pehchan tag: upar-kinare chhota, beech ka banner nahi,
     dialog se duplicate bhi nahi */
  /* v31 progress/map sirf teach HUD mein ek jagah */
  var modInfo=G.moduleKind&&MODULE_INFO[G.moduleKind];
  if(modInfo&&G.kind==='yatra')
    labelPill(c,modInfo.icon+' '+modInfo.name,
      Math.max(u*0.24,W*0.17),H*0.145,u,'rgba(255,255,255,.95)','#5b3200',u*0.52);
  /* THREE na ho to props yahin kinaro par (vlog camera dikhe hi dikhe) */
  if(modInfo&&!(G.three&&G.three.hasThree)){
    var fallProps={vlog:[['🎥',0.86,0.42],['🎬',0.14,0.34]],
      naach:[['🪩',0.14,0.24],['💃',0.14,0.46],['🎵',0.86,0.36]],
      sangeet:[['🥁',0.14,0.5],['🎹',0.86,0.44],['🎸',0.14,0.3]],
      kavita:[['📜',0.14,0.4],['📖',0.86,0.52]],
      paheli:[['🤔',0.14,0.36],['❓',0.86,0.4]]}[G.moduleKind];
    if(fallProps)fallProps.forEach(function(fp){
      emoji(c,fp[0],W*fp[1],H*fp[2],u*0.16);});
  }
  /* ginti: seb ek kataar mein, har seb ke neeche uska ank */
  if(S.countItems&&!S.awActivity){
    var n=S.countItems,bw=Math.min(W*0.62,u*0.16*n+u*0.12),bh=u*0.27;
    var bx=W*0.68-bw/2,by=H*0.13;
    G._countTray={x:bx/W,y:by/H,w:bw/W,h:bh/H,cols:n,
      cellX:(bw/n)/W,cellY:bh/H};
    c.fillStyle='rgba(255,248,230,.97)';
    c.beginPath();c.roundRect(bx,by,bw,bh,24);c.fill();
    c.strokeStyle='#f0a840';c.lineWidth=5;c.stroke();
    for(var k=0;k<n;k++){
      var ax=bx+bw*(k+0.5)/n;
      var pop=(S.countPopK===k&&performance.now()<(S.countPopUntil||0))?1.35:1;
      emoji(c,'🍎',ax,by+bh*0.38,u*0.13*pop);
      c.fillStyle='#b23c17';c.textAlign='center';c.textBaseline='middle';
      c.font='900 '+Math.round(u*0.062)+'px "Baloo 2",sans-serif';
      c.fillText(String(k+1),ax,by+bh*0.78);
    }
    labelPill(c,'गिनो — कितने सेब?',W*0.68,by+bh+u*0.035,u,'#fff3d6');
  }
  /* yaad: ek-ek — jo abhi aaya wahi bada/chamkta, baaki halke */
  if(S.seqStrip&&!S.awActivity){
    var strip=S.seqStrip,box=u*0.155,gap=u*0.035;
    var sw=box*3+gap*2+u*0.1,sh=box+u*0.13,sx=W/2-sw/2,sy=H*0.035;
    c.fillStyle='rgba(255,248,230,.98)';
    c.beginPath();c.roundRect(sx,sy,sw,sh,24);c.fill();
    c.strokeStyle='#f0a840';c.lineWidth=5;c.stroke();
    c.textAlign='center';c.textBaseline='middle';
    c.font='800 '+Math.max(12,Math.round(u*0.042))+'px "Baloo 2",sans-serif';
    c.fillStyle='#b23c17';
    c.fillText(strip.hidden?'🧠 याद करके छुओ!':'👀 एक-एक देखो, क्रम याद रखो!',W/2,sy+u*0.045);
    for(var bi=0;bi<3;bi++){
      var bxx=sx+u*0.05+bi*(box+gap),byy=sy+u*0.09;
      var current=!strip.hidden&&bi===strip.filled-1;
      c.fillStyle=current?'#fff3d6':'#fff';
      c.strokeStyle=current?'#e85d2f':strip.hidden?'#e85d2f':'#f0a840';
      c.lineWidth=current?6:4;
      c.beginPath();c.roundRect(bxx,byy,box,box,18);c.fill();c.stroke();
      c.beginPath();c.arc(bxx+u*0.035,byy+u*0.035,u*0.032,0,7);
      c.fillStyle='#e85d2f';c.fill();
      c.fillStyle='#fff';c.font='900 '+Math.max(11,Math.round(u*0.038))+'px "Baloo 2",sans-serif';
      c.fillText(String(bi+1),bxx+u*0.035,byy+u*0.037);
      if(strip.hidden){
        c.font='900 '+Math.round(u*0.11)+'px "Baloo 2",sans-serif';c.fillStyle='#b23c17';
        c.fillText('?',bxx+box/2,byy+box/2);
      }else if(bi<strip.filled){
        c.save();if(!current)c.globalAlpha=0.45;
        emoji(c,strip.items[bi]||'⭐',bxx+box/2,byy+box*0.4,u*(current?0.105:0.085));
        c.restore();
        c.font='800 '+Math.max(11,Math.round(u*0.04))+'px "Baloo 2",sans-serif';
        c.fillStyle='#5b3200';
        c.fillText((strip.labels&&strip.labels[bi])||'',bxx+box/2,byy+box*0.8);
      }else{
        c.font='900 '+Math.round(u*0.07)+'px "Baloo 2",sans-serif';c.fillStyle='#d8c9a8';
        c.fillText('·',bxx+box/2,byy+box/2);
      }
    }
  }
  /* har game scene mein prompt wali cheez asal mein dikhe: waiting
     choices par hamesha card (all-world/yatra/mandir/kila sab),
     scene ke khaali gole ke upar asal cheez + ek label */
  var choices=(G.waiting&&G.waiting.choices)||G.finishChoices;
  var tapHot=G.waiting&&G.waiting.anyTap?G.waiting.choices[0]:null;
  var member=tapHot?familyMember(tapHot.label):null;
  /* all-world kamra khud poora kamra paint karta hai — uske andar
     doosra room-card (apni khidki ke saath) duplicate hai */
  var roomCard=!!(tapHot&&ROOM_ITEMS[tapHot.label]&&!S.awActivity);
  if(member)drawFamilyCard(c,member,W,H,u);
  else if(roomCard)drawRoomCard(c,tapHot.label,W,H,u);
  else if(choices&&!tapHot){
    /* v28 gate label overlap band: label ki unchai baari-baari
       upar-neeche, chaudaai chhoti — paas wale label chipke nahi */
    var gateIdx=0;
    choices.forEach(function(ch){
    if(ch.gateMode){ /* v25: card nahi — darwaze ke gubbare par asal cheez */
      var gs=(ch.gateScale||0.6)*
        (ch._tapAt&&performance.now()-ch._tapAt<450?1.35:1); /* v37 tap pop */
      if(ch.img){var gim=window.__gateImg&&window.__gateImg(ch.img);
        if(gim&&gim.complete&&gim.naturalWidth){
          var gw=u*0.34*gs; c.save();
          c.beginPath();c.arc(ch.x*W,ch.y*H,gw/2,0,7);c.clip();
          c.drawImage(gim,ch.x*W-gw/2,ch.y*H-gw/2,gw,gw);c.restore();
        }else emoji(c,choiceEmoji(ch),ch.x*W,ch.y*H,u*0.3*gs);}
      else if(ch.big){c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
        c.font='900 '+Math.round(u*0.3*gs)+'px "Baloo 2",sans-serif';
        c.strokeStyle='rgba(90,40,0,.85)';c.lineWidth=Math.max(3,u*0.01*gs);
        c.strokeText(ch.big,ch.x*W,ch.y*H);c.fillText(ch.big,ch.x*W,ch.y*H);}
      else{var er=u*0.2*gs;
        c.fillStyle='rgba(255,255,255,.95)';c.beginPath();
        c.arc(ch.x*W,ch.y*H,er,0,7);c.fill();
        c.strokeStyle=ch.door||ch.flag||ch.color||'#d97a16';c.lineWidth=4;c.stroke();
        if(ch.kind==='flower')flower(c,ch.x*W,ch.y*H+u*0.09*gs,u*0.3*gs,ch.color||'#ff6482');
        else emoji(c,choiceEmoji(ch),ch.x*W,ch.y*H,u*0.3*gs);}
      if(ch.label&&!ch.noLabel){
        gateIdx++;
        var lx=Math.max(u*0.17,Math.min(W-u*0.17,ch.x*W));
        var fill=ch.door||ch.flag||ch.color||'#fff8e6';
        /* v37 gate banner par icon bhi: emoji + naam ek patti mein */
        labelPill(c,(ch.kind==='flower'?'':choiceEmoji(ch)+' ')+ch.label,lx,
          Math.min(H-76,ch.y*H+u*0.24*gs+10),
          u,fill,inkFor(fill),Math.min(u*0.3,W*0.22));
      }
      return;
    }
    choiceCard(c,ch,ch.x*W,ch.y*H+Math.sin(t*3+ch.x*9)*4,u,H,W);});
  }
  if(tapHot&&tapHot.gateMode){
    var tgs=tapHot.gateScale||0.6;
    emoji(c,choiceEmoji(tapHot),tapHot.x*W,tapHot.y*H,u*0.34*tgs);
    labelPill(c,choiceEmoji(tapHot)+' '+(tapHot.label||'छुओ'),tapHot.x*W,
      Math.min(H-70,tapHot.y*H+u*0.26*tgs),u,'#fff8e6','#5b3200',u*0.6);
    if(G.tapProgress&&G.tapProgress.times>1){
      var gd='';for(var gi=0;gi<G.tapProgress.times;gi++)
        gd+=gi<G.tapProgress.done?'⭐':'☆';
      labelPill(c,gd+' '+G.tapProgress.done+'/'+G.tapProgress.times,
        tapHot.x*W,Math.max(64,tapHot.y*H-u*0.3*tgs),u,'#fff3d6');
    }
  }else if(tapHot){
    /* chhune ki asal jagah: chamakta ghera + naam ki ek patti.
       Card nahi — hero/darwaza/sandook ka chehra nahi dhakega. */
    var r=u*(0.13+Math.sin(t*6)*0.015);
    c.strokeStyle='#e85d2f';c.lineWidth=6;
    c.beginPath();c.arc(tapHot.x*W,tapHot.y*H,r,0,7);c.stroke();
    if(!member&&!roomCard&&
       !(G.kind==='castle'&&S.phase==='cart'))
      labelPill(c,choiceEmoji(tapHot)+' '+(tapHot.label||'छुओ'),
        tapHot.x*W,Math.min(H-58,tapHot.y*H+r+u*0.04),u,'#fff3d6');
    if(G.tapProgress&&G.tapProgress.times>1){
      var dots='';
      for(var di2=0;di2<G.tapProgress.times;di2++)
        dots+=di2<G.tapProgress.done?'⭐':'☆';
      labelPill(c,dots+' '+G.tapProgress.done+'/'+G.tapProgress.times,
        tapHot.x*W,Math.max(64,tapHot.y*H-r-u*0.045),u,'#fff3d6');
    }
  }
  if(G.emptyTapAt&&performance.now()<G.emptyTapAt.until)
    emoji(c,'👆',G.emptyTapAt.x*W,G.emptyTapAt.y*H,u*0.11);
  /* Hansi Kila: gend asal badi, dhaal asal dikhe */
  if(G.kind==='castle'&&S.ball&&(S.phase==='bridge'||S.phase==='cart')){
    for(var tr2=1;tr2<=3;tr2++)
      emoji(c,'💨',(S.ball.x+tr2*0.035)*W,S.ball.y*H,u*0.07);
    emoji(c,S.phase==='cart'?'🎾':'⚽',S.ball.x*W,S.ball.y*H,u*0.17);
    if(S.phase==='bridge')
      labelPill(c,S.ball.baseY<0.5?'⬆️ गेंद ऊपर से!':'⬇️ गेंद नीचे से!',
        S.ball.x*W,Math.max(64,S.ball.y*H-u*0.15),u,'#fff3d6');
  }
  if(G.kind==='castle'&&S.phase==='cart'){
    var shx=(S.cartX||0.15)*W,shy=H*0.6;
    if(S.shield>0){
      c.fillStyle='rgba(80,180,255,.35)';
      c.beginPath();c.arc(shx,shy,u*0.19,0,7);c.fill();
      c.strokeStyle='rgba(80,180,255,.95)';c.lineWidth=7;
      c.beginPath();c.arc(shx,shy,u*0.19,-1.25,1.25);c.stroke();
    }
    emoji(c,'🛡️',shx+u*0.09,shy,u*(S.shield>0?0.2:0.15));
    labelPill(c,'ढाल',shx+u*0.09,shy+u*0.14,u,'#e3f2fd');
  }
  if(G.kind==='castle'&&S.phase==='winner'){
    /* vijeta ka label bada saaf, ginti ki kataar alag chhoti patti
       mein — ek lambi patti mein squish nahi, chehra bhi nahi dhakta */
    labelPill(c,'🏆 विजेता तुम! नंबर 1',W/2,H*0.3,u,'#ffd93d','#4a2400',u*0.72);
    labelPill(c,'👥 100 → 72 → 54 → 38 → 24 → 14 → 1',W/2,H*0.375,u,
      'rgba(255,255,255,.97)','#5b3200',u*0.8);
  }
  /* Khazana Mandir ke kamre: naam + pahredaar ki dhaal asal dikhe */
  if(G.kind==='temple'&&(S.phase==='rooms'||S.phase==='run')){
    ['🍃 पत्तों वाला','🦁 शेर वाला','⭐ तारे वाला'].forEach(function(nm,i){
      labelPill(c,nm,W*(0.2+i*0.32),H*0.145,u,
        i===S.room?'#ffd93d':'rgba(255,255,255,.92)');});
    if(!S.guardGone&&S.guardX<1.15)
      emoji(c,'🛡️',S.guardX*W+u*0.11,H*0.62,u*0.15);
    labelPill(c,'🎁 ख़ज़ाना',W*0.865,H*0.6,u,'#fff3d6');
  }
}

/* ---------- scene engine ---------- */
function makeScene(stage,kind){
  stage.innerHTML='';
  var wrap=el('div','sg-wrap'), cv=el('canvas','sg-canvas');
  var home=el('button','sg-home-btn','🏡'), ear=el('button','sg-listen','👂🎤');
  ear.title=micStatusHi();
  /* prompt pehle pal se pinned: walk/scroll ka intezaar nahi */
  var promptBar=el('div','sg-prompt','👆 सुनो और देखो — खेल शुरू!');
  /* v26: chhote ◀▶ arrow HATA diye — bada joystick:
     pakdo = daud, ghumao = mod. Kahin bhi pakadna bhi daud hai. */
  var joy=el('div','sg-joy');
  joy.setAttribute('role','button');
  joy.setAttribute('aria-label','पकड़ो और दौड़ो, उँगली घुमाकर मोड़ो');
  joy.innerHTML='<div class="sg-joy-lanes" aria-hidden="true"><span>◀</span><span>●</span><span>▶</span></div>'+
    '<div class="sg-joy-knob">🏃</div>'+
    '<div class="sg-joy-lab">पकड़ो-दौड़ो</div>';
  var micMsg=el('div','sg-mic-msg hidden','🎤 माइक नहीं मिला — कोई बात नहीं, छूकर खेलो! 👆');
  /* v27 intro skip: bada ⏩ button, tap = boli/walk turant aage */
  var skipBtn=el('button','sg-skip hidden','⏩ आगे');
  skipBtn.setAttribute('aria-label','आगे बढ़ो');
  /* sawal/kahani/kavita/paheli ka text screen par + fir suno button.
     Bubble upar beech mein hai — steering button (neeche kone) kabhi nahi dhakta. */
  var bubble=el('div','sg-bubble hidden','');
  var replayBtn=el('button','sg-replay hidden','🔊 फिर सुनो');
  replayBtn.title='फिर सुनो';
  function updateMicUI(){
    var s=micState();
    ear.textContent=s==='listening'?'👂🎤✓':s==='asking'?'🎤…':'🎤✕';
    ear.title=micStatusHi();
    ear.setAttribute('aria-label',micStatusHi());
    ear.classList.toggle('on',s==='listening');
    ear.classList.toggle('mic-asking',s==='asking');
    ear.classList.toggle('mic-off',s!=='listening'&&s!=='asking');
  }
  ear.onclick=function(){
    micMsg.classList.remove('hidden');
    if(!micEnabled()){
      micMsg.textContent='🔇 माइक बड़ों की सेटिंग से बंद है — छूकर खेलो! 👆';
      updateMicUI();
      setTimeout(function(){micMsg.classList.add('hidden');},4500);
      return;
    }
    if(window.VoiceFirst)VoiceFirst.start(true);
    /* permission ka jawab aane tak 'chalu' ka daava nahi */
    micMsg.textContent=micListening()
      ?'🎤 माइक चालू है — सच में सुन रहा हूँ! बोलो, या छुओ! 👆'
      :'🎤 माइक की इजाज़त माँग रहा हूँ — Allow दबाओ। अभी सुन नहीं रहा, तब तक छूकर खेलो! 👆';
    updateMicUI();
    var polls=0;
    var poll=setInterval(function(){
      polls++;updateMicUI();
      if(micListening()){
        micMsg.textContent='🎤 माइक चालू है — सच में सुन रहा हूँ! बोलो, या छुओ! 👆';
        clearInterval(poll);
        setTimeout(function(){micMsg.classList.add('hidden');},3500);
      }else if(polls>=14){
        micMsg.textContent='🎤 माइक चालू नहीं हुआ — कोई बात नहीं, छूकर खेलो! 👆';
        clearInterval(poll);
        setTimeout(function(){micMsg.classList.add('hidden');},4500);
      }
    },500);
  };
  updateMicUI();
  var micWatch=setInterval(updateMicUI,700);
  /* v27 home tap turant bahar nahi: pehla tap poochhe, doosra
     tap (2.5s ke andar) hi ghar le jaye — galti wala tap bache */
  var homeArm=0;
  home.onclick=function(){
    if(Date.now()-homeArm<5000){G.destroy();App.nav('home');return;}
    homeArm=Date.now();home.textContent='🏡 घर? फिर छुओ';
    home.classList.add('sg-home-arm');
    if(window.SFX)SFX.pop();
    setTimeout(function(){home.textContent='🏡';home.classList.remove('sg-home-arm');},5000);};
  wrap.append(cv,home,ear,bubble,replayBtn,promptBar,micMsg,joy,skipBtn); stage.append(wrap);
  var three=null;
  try{ if(window.Scene3D)three=Scene3D.create(wrap,kind||'yatra'); }catch(e){ three=null; }
  var ctx=cv.getContext('2d');
  var G={cv:cv,ctx:ctx,W:800,H:500,t:0,alive:true,hotspots:[],waiting:null,
    draw:null,particles:[],talking:false,steer:0,steerDir:0,actionAnim:null,actionUntil:0,promptBar:promptBar,micMsg:micMsg,unsub:null,tweens:[],wrongFx:null,shakeUntil:0,starsEarned:0,three:three,kind:kind,
    moduleKind:MODULE_INFO[kind]?kind:null};
  function resize(){
    var r=wrap.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    G.W=Math.max(320,r.width); G.H=Math.max(320,r.height);
    cv.width=G.W*dpr; cv.height=G.H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize(); window.addEventListener('resize',resize);
  var last=performance.now();
  function frame(now){
    if(!G.alive)return;
    var dt=Math.min(50,now-last); last=now; G.t+=dt/1000;
    G.tweens=G.tweens.filter(function(tw){
      var p=Math.min(1,(now-tw.start)/tw.dur);
      tw.fn(tw.ease?tw.ease(p):p);
      if(p>=1){tw.res();return false;} return true;});
    ctx.clearRect(0,0,G.W,G.H);
    ctx.save();
    if(now<G.shakeUntil)ctx.translate(Math.sin(now*0.09)*7,0);
    var ds=G.debugState,origX=null;
    if(ds&&typeof ds.heroX==='number'&&G.steer){
      origX=ds.heroX;ds.heroX=Math.max(0.06,Math.min(0.94,origX+G.steer));}
    if(ds){
      ds.action=(now<G.actionUntil)?G.actionAnim:(ds.dance?'dance':null);
      if(G.moduleKind)ds.moduleKind=G.moduleKind;
    }
    if(G.three&&G.three.gateInfo&&G.waiting){
      var ginfo=G.three.gateInfo();
      if(ginfo.length)G.waiting.choices.forEach(function(ch,ci){
        var gi=null;for(var q=0;q<ginfo.length;q++)if(ginfo[q].id===ci)gi=ginfo[q];
        if(!gi)return;
        ch.gateScale=gi.scale; ch.r=0.17*gi.scale;
        var _u=Math.min(G.W,G.H),_mx=Math.min(0.24,Math.max(0.12,(0.22*_u*gi.scale)/G.W));
        var _my=Math.min(0.24,Math.max(0.12,(0.3*_u*gi.scale)/G.H));
        ch.x=Math.max(_mx,Math.min(1-_mx,gi.x));
        ch.y=Math.max(_my,Math.min(1-_my,gi.y));
      });
    }
    if(G.draw)G.draw(ctx,G.W,G.H,G.t,dt/1000);
    if(ds&&origX!=null)ds.heroX=origX;
    sceneOverlay(G,ctx,G.W,G.H,G.t);
    ctx.restore();
    if(G.wrongFx&&now<G.wrongFx.until){
      var wc=G.wrongFx.choice, wu=Math.min(G.W,G.H);
      var ww=Math.max(wu*0.19,Math.min(wu*0.23,G.W*0.29))+18, wh=ww*1.15;
      ctx.strokeStyle='rgba(255,59,48,.95)';ctx.lineWidth=7;
      ctx.beginPath();
      ctx.roundRect(wc.x*G.W-ww/2+Math.sin(now*0.05)*5,wc.y*G.H-wh/2,ww,wh,24);
      ctx.stroke();
      emoji(ctx,'❌',wc.x*G.W+ww/2,wc.y*G.H-wh/2,wu*0.09);
    }
    /* chamak: hint ring SIRF tab jab exactly ek right choice ho
       (team/fav jaise sab-right phase mein koi ring nahi) */
    if(G.waiting&&G.waiting.hint&&
       G.hotspots.filter(function(h){return h.right;}).length===1){
      G.hotspots.forEach(function(h){ if(h.right){
        var hu=Math.min(G.W,G.H);
        var hw=Math.max(hu*0.19,Math.min(hu*0.23,G.W*0.29))+16+Math.sin(G.t*6)*5;
        ctx.strokeStyle='rgba(255,217,61,.95)';ctx.lineWidth=6;
        ctx.beginPath();
        ctx.roundRect(h.x*G.W-hw/2,h.y*G.H-hw*1.15/2,hw,hw*1.15,24);
        ctx.stroke();}});
    }
    G.particles=G.particles.filter(function(p){
      p.x+=p.vx;p.y+=p.vy;p.vy+=0.12;p.life-=dt/1000;
      if(p.life<=0)return false;
      emoji(ctx,p.e,p.x*G.W,p.y*G.H,p.size);return true;});
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  G.burst=function(x,y,es,n){for(var i=0;i<(n||14);i++)
    G.particles.push({x:x,y:y,vx:(Math.random()-0.5)*0.012,vy:-Math.random()*0.014-0.004,
      life:1.1+Math.random()*0.7,e:rnd(es||['⭐','🎉','✨']),size:22+Math.random()*22});};
  G.animate=function(dur,fn,ease){return new Promise(function(res){
    if(!G.alive)return res();
    if(G._introOn&&G._skipIntro){try{fn(1);}catch(e){} return res();}
    /* walk/scroll lamba intezaar nahi: har chaal zyada se zyada
       ~0.95s, choices turant saamne aayein */
    dur=Math.min(dur||600,950);
    G.tweens.push({start:performance.now(),dur:dur,fn:fn,ease:ease,res:res});});};
  G.wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  /* v27 introPhase(on): intro ke dauraan ⏩ dikhe; skip dabane par
     chalti boli band, walk/map turant poora, agli boli bhi chhooti
     (intro khatam hone tak) — bachha intezaar mein atka nahi */
  /* v28: skip yaad rahe — ek baar ⏩ dabाया to is session ke
     baaki intro bhi chhootein, har game mein dobara intezaar nahi */
  try{G._skipIntro=sessionStorage.getItem('laddu-skip-intro')==='1';}
  catch(e){G._skipIntro=false;}
  G.introPhase=function(on){
    G._introOn=!!on;
    if(on&&!G._skipIntro)skipBtn.classList.remove('hidden');
    else skipBtn.classList.add('hidden');};
  skipBtn.onclick=function(e){e.preventDefault();e.stopPropagation();
    if(G.teachUntil&&performance.now()<G.teachUntil){G.teachUntil=0;if(G._teachSkip)G._teachSkip();skipBtn.classList.add('hidden');return;}
    G._skipIntro=true;skipBtn.classList.add('hidden');
    try{sessionStorage.setItem('laddu-skip-intro','1');}catch(e){}
    try{if(window.Speech&&Speech.stop)Speech.stop();}catch(err){}
    if(G._sayFin)G._sayFin();
    var tw=G.tweens.slice();G.tweens=[];
    tw.forEach(function(t){try{t.fn(1);}catch(err){} t.res();});};
  function currentChoices(){
    var S=G.debugState||{};
    return (G.waiting&&G.waiting.choices)||S.sceneChoices||S.choices||null;
  }
  function choiceListText(choices){
    return choices.map(function(ch){
      var big=choiceBig(ch);
      return (big?displayBig(big)+' ':'')+choiceEmoji(ch)+' '+ch.label;
    }).join(' • ');
  }
  function noteModule(txt){
    if(G.moduleKind||G.kind!=='yatra')return;
    var mk=detectModule(txt);
    if(mk){G.moduleKind=mk;
      if(G.debugState)G.debugState.moduleKind=mk;}
  }
  G.showPrompt=function(txt){
    noteModule(txt);
    /* prompt pinned hai: khaali karne par bhi nirdesh dikhta rahe,
       bachha kabhi bina ishare ke nahi rukta */
    if(!txt)txt='👆 सुनो… आगे बढ़ रहे हैं!';
    txt=String(txt);
    var S=G.debugState||{},panel=S.scenePanel;
    /* kahani/kavita ka wahi text panel+bubble+prompt mein teen baar nahi */
    if(panel&&panel.text&&txt.indexOf(String(panel.text).slice(0,24))!==-1)
      txt='👆 आगे बढ़ने के लिए '+(micListening()?'बोलो — आगे! या छुओ!':'छुओ!');
    /* mic band ho to prompt 'bolo' ka jhootha vaada nahi karega */
    if(!micListening()){
      txt=txt.replace(/मुझे छुओ या बोलो — ([^!।]+)[!।]/g,'मुझे छुओ — $1!')
        .replace(/बोलो — ([^!।]+)! या ([^!।]*छुओ[^!।]*)!/g,'$2!')
        .replace(/या बोलो — ([^!।]+)[!।]/g,'')
        .replace(/बोलो या छुओ/g,'छुओ')
        .replace(/छुओ या बोलो/g,'छुओ')
        .replace(/या बोलो/g,'')
        .replace(/बोलो, या/g,'छुओ —');
    }
    /* prompt/object match: screen par jo cheezein hain unke naam
       prompt mein bhi hon, taaki bola gaya aur dikhai dene wala mile */
    /* prompt mein saari choices ginakar jawab spoil nahi karte;
       sawal bubble mein hai, prompt sirf nirdesh hai */
    /* v37 prompt icon verb se match: दौड़=🏃 बोलो=🎤 सुनो=👂
       देखो=👀 छुओ=👆 — icon aur kaam alag-alag nahi */
    var verbIcon=/दौड़/.test(txt)?'🏃':/बोलो|कहो/.test(txt)?'🎤'
      :/सुनो/.test(txt)?'👂':/देखो/.test(txt)?'👀':'👆';
    txt=txt.replace(/^[👆🏃🎤👂👀]\s*/u,verbIcon+' ');
    promptBar.textContent=txt;promptBar.classList.remove('hidden');};
  G.lastSay='';G.lastSayAt=0;G.lastInputMode=null;
  /* v28 map/progress: upar-beech chhoti patti — kitne padaav
     ho gaye, kitne baaki (🗺️ ⭐⭐☆ 2/3) */
  G.progress=null;
  G.setProgress=function(done,total,icon){
    G.progress=(total>0)?{done:Math.max(0,Math.min(total,done)),
      total:total,icon:icon||'🗺️'}:null;
    if(window.LadduTeach&&LadduTeach.setProgress)
      LadduTeach.setProgress(done,total);};
  replayBtn.onclick=function(e){e.preventDefault();e.stopPropagation();
    /* v28: awaaz-clue wale step mein fir-suno asal boli bajaye,
       sirf sawal ki boli dohrana clue ko uljha deta tha */
    if(G._clueReplay){G._clueReplay();return;}
    if(G.lastSay){G.lastSayAt=0;G.say(G.lastSay);}};
  /* opts.noBubble: baat sirf prompt-patti mein hai, bubble/caption
     mein wahi doosri baar nahi. opts.maxMs: intezaar ki had. */
  G.say=function(text,pitch,opts){
    opts=opts||{};
    return new Promise(function(res){
      if(!G.alive)return res();
      if(G._introOn&&G._skipIntro)return res(); /* skip: intro boli chhooti */
      text=String(text||'');
      noteModule(text);
      /* ek hi baat turant do baar nahi (kahani ke ant ka duplicate) */
      if(text&&text===G.lastSay&&performance.now()-G.lastSayAt<2500)return res();
      if(!micListening()){
        /* mic band hai to jawab 'bolne' ko nahi kahenge; sirf
           'mere saath bolo' (saath-saath dohrana) waisa rahega */
        text=text.replace(/मैं सुन रहा हूँ/g,'माइक बंद है, छूकर खेलो')
          .replace(/मुझे छुओ या बोलो — ([^!।]+)[!।]/g,'मुझे छुओ — $1!')
          .replace(/बोलो — ([^!।]+)! या ([^!।]*छुओ[^!।]*)!/g,'$2!')
          .replace(/या बोलो — ([^!।]+)[!।]/g,'')
          .replace(/सुन रहा हूँ/g,'माइक बंद है')
          .replace(/मेरे साथ बोलो/g,'मेरे साथ\u0001')
          .replace(/बोलो — आगे! या मुझे छुओ/g,'आगे के लिए मुझे छुओ')
          .replace(/बोलो —/g,'छुओ —')
          .replace(/बोलो,/g,'छुओ,')
          .replace(/या बोलो/g,'')
          .replace(/बोलकर/g,'छूकर')
          .replace(/मेरे साथ\u0001/g,'मेरे साथ बोलो');
      }
      /* tap ko 'bola' nahi kahenge */
      if(G.lastInputMode!=='voice')
        text=text.replace(/तुमने बोला/g,'तुमने छुआ')
          .replace(/तुमने कहा/g,'तुमने छुआ');
      G.talking=true; G.lastSay=text; G.lastSayAt=performance.now();
      var S=G.debugState||{},panel=S.scenePanel,bubbleText=text;
      if(panel&&panel.text&&text.indexOf(panel.text)===0){
        /* panel mein kahani ka text hai — bubble mein sirf aage ka
           nirdesh, wahi panna do baar nahi */
        bubbleText=text.slice(panel.text.length).trim()||
          '👆 आगे बढ़ने के लिए '+(micListening()?'बोलो — आगे! या छुओ!':'छुओ!');
      }
      /* panel khula hai to bubble chhota/kinare — panel nahi dhakega */
      bubble.classList.toggle('sg-bubble-side',bubbleSideFor(G.moduleKind,S));
      var promptCore=String(promptBar.textContent||'').replace(/[^\u0900-\u097Fa-zA-Z0-9]/g,'');
      var bubbleCore=String(bubbleText).replace(/[^\u0900-\u097Fa-zA-Z0-9]/g,'');
      var dupBubble=bubbleCore.length>12&&promptCore.length>12&&
        (promptCore.indexOf(bubbleCore.slice(0,24))!==-1||
         bubbleCore.indexOf(promptCore.slice(0,24))!==-1);
      if(dupBubble||opts.noBubble)bubble.classList.add('hidden');
      else{bubble.textContent='💬 '+bubbleText; bubble.classList.remove('hidden');}
      replayBtn.classList.remove('hidden');
      var done=false, est=Math.min(7000,1100+text.length*78);
      if(opts.maxMs)est=Math.min(est,opts.maxMs);
      var fin=function(){if(done)return;done=true;G.talking=false;
        if(G._sayFin===fin)G._sayFin=null;
        setTimeout(function(){
          if(!G.talking&&G.lastSay===text)bubble.classList.add('hidden');
        },1600);
        res();};
      G._sayFin=fin;
      setTimeout(fin,est);
      /* v26 ek hi banner: scene ka bubble/prompt hi likha sawaal
         hai, upar wala caption-banner duplicate nahi aayega */
      try{Speech.say(text,{pitch:pitch||1.15,caption:false,
        onend:function(){setTimeout(fin,200);}});}
      catch(e){fin();}
    });};
  function normalizeChoices(choices){
    /* visual aur hotspot ek hi jagah, kinare se kata hua object nahi,
       do object ek doosre ke upar chipke nahi */
    choices.forEach(function(ch){
      ch.x=Math.max(0.1,Math.min(0.9,ch.x));
      ch.y=Math.max(0.16,Math.min(0.85,ch.y));
    });
    for(var i=0;i<choices.length;i++)for(var j=i+1;j<choices.length;j++){
      var a=choices[i],b=choices[j];
      var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d>0&&d<0.13){
        var push=(0.13-d)/2,ux=dx/d,uy=dy/d;
        a.x=Math.max(0.1,Math.min(0.9,a.x-ux*push));
        a.y=Math.max(0.16,Math.min(0.85,a.y-uy*push));
        b.x=Math.max(0.1,Math.min(0.9,b.x+ux*push));
        b.y=Math.max(0.16,Math.min(0.85,b.y+uy*push));
      }
    }
  }
  /* v25: jawab sadak ke darwaze hain. Laddu daudta hai, ungli/
     button se modta hai, sahi darwaze se takrane par jawab.
     Awaaz se bolna bhi chalta hai (mic hamesha). */
  G.gateMode=function(){return !!(G.three&&G.three.hasGates);};
  G.spawnGates=function(choices,onHit){
    if(!G.gateMode()||choices.length>4)return false; /* 6 team = card hi sahi */
    var lanes=choices.length===1?[0]:choices.length===2?[0.85,-0.85]
      :choices.length===3?[1,0,-1]:[1.35,0.45,-0.45,-1.35];
    /* v36 tap mapping seedha: screen par baayein wala choice
       baayein darwaze par hi jaye (engine world +x screen par
       baayein dikhta hai, isliye lane ulta kram mein). Castle
       darwaze/team ka asal rang bhi engine ko bhejo. */
    var order=choices.map(function(ch,i){return i;})
      .sort(function(a,b){return choices[a].x-choices[b].x;});
    order.forEach(function(ci,rank){var ch=choices[ci];
      ch.gateMode=true;ch.gateScale=0.45;ch.gateLane=lanes[rank%lanes.length];});
    function gateColor(ch){
      /* v37 darwaza asal rang: door/flag/color na ho to label/id
         ke rang-shabd se — 'लाल टीम' ka darwaza laal hi hoga,
         man-ghadant cycle rang nahi */
      var hex=ch.door||ch.flag||ch.color;
      if(!hex){var t=String(ch.label||'')+' '+String(ch.id||'');
        var named=[['लाल','#ff3b30'],['नील','#0a84ff'],['पीली','#ffd60a'],
          ['पीला','#ffd60a'],['हरी','#30d158'],['हरा','#30d158'],
          ['गुलाबी','#ff6482'],['बैंगनी','#bf5af2'],['नारंगी','#ff8c1a'],
          ['सुनहर','#ffc400'],['भूरा','#a9743f'],['काला','#3a3a3c'],
          ['सफ़ेद','#f5f5f7'],['सफेद','#f5f5f7']];
        for(var ni=0;ni<named.length;ni++)
          if(t.indexOf(named[ni][0])!==-1){hex=named[ni][1];break;}}
      var m=/^#([0-9a-f]{6})$/i.exec(String(hex||''));
      if(!m)return undefined;
      var n=parseInt(m[1],16);
      return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];}
    if(G.debugState){G.debugState.gateRun=true;G.debugState.gateWait=false;
      G.debugState.walking=true;}
    G.three.setGates(choices.map(function(ch,i){
      return {id:i,lane:ch.gateLane,color:gateColor(ch)};}),function(g){
      if(G.debugState){G.debugState.gateRun=false;G.debugState.gateWait=true;}
      var ch=choices[g.id];
      if(ch&&G.waiting)onHit(ch);
    },18);
    return true;
  };
  G.clearGates=function(){
    choicesOffGate();
    if(G.three&&G.three.clearGates)G.three.clearGates();
    if(G.debugState){G.debugState.gateRun=false;G.debugState.gateWait=false;}
  };
  function choicesOffGate(){
    if(G.waiting)G.waiting.choices.forEach(function(ch){ch.gateMode=false;});
    if(G.finishChoices)G.finishChoices.forEach(function(ch){ch.gateMode=false;});
  }
  /* sawal: choices scene ke andar hain. Sahi -> resolve(choice).
     Galat -> kyun samjhao, wahi rukho, phir dobara suno. */
  G.ask=function(choices,question,opt){
    opt=opt||{};
    return new Promise(function(resolve){
      if(!G.alive)return resolve(null);
      var tries=0, token=0;
      /* turant: asal cheez pakki + beech mein layout, phir sawal
         bolna shuru — choices bolne/walk ke baad nahi aate */
      choices.forEach(enrichChoice);
      layoutChoices(choices,G.W,G.H,
        !!(G.debugState&&G.debugState.scenePanel));
      normalizeChoices(choices);
      function listen(){
        if(!G.alive)return resolve(null);
        var my=++token;
        G.hotspots=choices; updateMicUI();
        var right=choices.filter(function(x){return x.right;})[0];
        var rights=choices.filter(function(x){return x.right;});
        /* prompt jawab pehle se nahi batata; screen ki asal cheezein
           ginata hai taaki prompt aur object match karein */
        function promptText(){
          if(opt.prompt)return typeof opt.prompt==='function'?opt.prompt():opt.prompt;
          return rights.length===1
            ? '👆 सही चीज़ '+(micListening()?'बोलो या छुओ':'छुओ')+'!'
            : '👆 अपनी पसंद '+(micListening()?'बोलो या छुओ':'छुओ')+'!';}
        G.waiting=null;
        G.showPrompt(promptText());
        /* hint ring pehle se jawab mark nahi karega: pehli koshish
           se pehle 60s, galat koshish ke baad bhi 12s ruk kar */
        var hintT=setTimeout(function(){
          if(rights.length===1&&G.waiting&&G.waiting.choices===choices)
            G.waiting.hint=true;},tries>=1?12000:60000);
        var reprompt=setTimeout(function(){
          if(my===token&&G.waiting&&G.waiting.choices===choices){
            if(rights.length===1){
              /* pehle sirf protsaahan, jawab ka naam/ishara nahi */
              G.showPrompt('👆 सोचकर सही चीज़ '+(micListening()?'बोलो या छुओ!':'छुओ!'));
              G.say(opt.again||(micListening()
                ?'मैं सुन रहा हूँ! सोचकर बोलो, या सही चीज़ छुओ!'
                :'सोचकर सही चीज़ छुओ! माइक चाहिए तो 🎤 दबाओ!'));
            }else{
              G.showPrompt(promptText());
              G.say(opt.again||(micListening()
                ?'मैं सुन रहा हूँ! बोलो, या अपनी पसंद छुओ!'
                :'अपनी पसंद छुओ! माइक चाहिए तो 🎤 दबाओ!'));
            }
            reprompt=setTimeout(function(){
              if(my===token&&G.waiting&&G.waiting.choices===choices)
                /* bina galat koshish ke hintSay (jawab ka ishara) nahi,
                   sirf protsaahan; ishara galat koshish ke baad hi */
                G.say(tries>=1&&opt.hintSay?opt.hintSay
                  :(micListening()?'मैं सुन रहा हूँ! सोचकर बोलो, या छुओ! तुम कर सकते हो!'
                    :'सोचकर छुओ! तुम कर सकते हो!'));
            },24000);
          }
        },16000);
        var gateOn=G.spawnGates(choices,function(ch){
          if(G.waiting)G.waiting.choose(ch,null,'run');});
        if(gateOn)G.showPrompt('🏃 पकड़कर रखो — दौड़ोगे! उँगली घुमाकर सही दरवाज़े की ओर मोड़ो'+
          (micListening()?' या बोलो':'')+'!');
        G.waiting={choices:choices,hint:tries>=2&&rights.length===1,
          choose:function(c,said,mode){
          G.lastInputMode=mode||(said?'voice':'tap');
          clearTimeout(reprompt);clearTimeout(hintT);
          if(c&&c.right){G.clearGates();G.waiting=null;G.hotspots=[];G.showPrompt(null);
            if(window.LadduTeach&&LadduTeach.advance)LadduTeach.advance();
            G.starsEarned++;if(window.State&&State.addBonus)State.addBonus(1);
            G.burst(c.x,c.y,['⭐','✨'],10);resolve(c);}
          else if(c){tries++;G.clearGates();
            if(window.LadduTeach)LadduTeach.wrong();
            if(G.debugState)G.debugState.gateWait=true;
            if(window.SFX)SFX.pop();
            G.wrongFx={choice:c,until:performance.now()+3200};
            G.shakeUntil=performance.now()+650;
            /* galat ki asal wajah: kya chuna, kyun nahi. Pehli
               galti par wajah/ishara hi, jawab ka naam nahi;
               doosri galti se ishara mein sahi naam aata hai. */
            var why=String(c.why||'').trim();
            if(tries===1&&rights.length===1)why=firstWhy(why,right);
            var reason='ये '+choiceEmoji(c)+' '+c.label+' है। ';
            if(why&&why.indexOf(c.label)!==-1)reason=why+' ';
            else if(why)reason+=why+' ';
            if(tries>=2&&right&&reason.indexOf(right.label)===-1)
              reason+='इशारा: हमें '+choiceEmoji(right)+' '+right.label+' चाहिए। ';
            G.showPrompt('❌ ये '+c.label+' है'+
              (tries>=2&&right?' — '+choiceEmoji(right)+' '+right.label+' छुओ!':' — फिर सोचकर करो!'));
            G.burst(c.x,c.y,['💦','🌀'],8);
            if(opt.onWrong)opt.onWrong(c);
            G.say('कोई बात नहीं! '+reason+
              'वही कदम फिर करो, तुम कर सकते हो!').then(function(){
              if(tries>=2&&opt.hintSay)G.say(opt.hintSay).then(listen); /* ishara do galti ke baad */
              else listen();});
          }else{ /* suna, par in cheezon mein se kuch nahi bola */
            G.showPrompt('👂 सुना: “'+String(said||'').slice(0,40)+'” — फिर बोलो या छुओ!');
            G.say('मैंने सुना — '+String(said||'')+'। ये इन चीज़ों में नहीं है। '+
              'सामने वाली चीज़ों में से बोलो, या छुओ!').then(listen);
          }
        }};
      }
      /* v30 TEACH/ LISTEN phase lock: pehle sawal sikhao/sunao,
         badge har sawal par; boli khatam hone se pehle tez tap/
         daud/awaaz jawab nahi banega (waiting hi nahi hai).
         Phir listen phase: badge badal kar 'ab tumhari baari'. */
      G.hotspots=[];G.waiting=null;G.clearGates();
      G.teachUntil=performance.now()+1800;
      if(G.debugState)G.debugState.teachLock=true;
      if(window.LadduTeach)LadduTeach.teach();
      G.showPrompt('📚 पहले सीखो — '+question);
      skipBtn.textContent='⏩ सुन लिया, आगे';skipBtn.classList.remove('hidden');
      Promise.all([G.say(question),
        new Promise(function(r){var t=setTimeout(r,1800);G._teachSkip=function(){clearTimeout(t);r();};})]).then(function(){
        skipBtn.classList.add('hidden');G._teachSkip=null;
        G.teachUntil=0;if(G.debugState)G.debugState.teachLock=false;
        if(!G.alive)return resolve(null);
        if(window.LadduTeach)LadduTeach.listen();
        listen();
      });
    });};
  /* ek hi action baar-baar (chadho/tairo/dhaal) */
  G.tapAction=function(hotspot,keys,times,prompt,onEach){
    return new Promise(function(resolve){
      var done=0;
      enrichChoice(hotspot);
      normalizeChoices([hotspot]);
      if(!hotspot.emoji)hotspot.emoji=choiceEmoji(hotspot);
      function dots(){return '⭐'.repeat(done)+'☆'.repeat(Math.max(0,times-done))+
        ' '+done+'/'+times;}
      function listen(){
        if(!G.alive)return resolve();
        G.hotspots=[hotspot]; updateMicUI();
        G.tapProgress={done:done,times:times,label:hotspot.label};
        G.showPrompt('👆 '+choiceEmoji(hotspot)+' '+(hotspot.label||'छुओ')+' — '+
          actionWords(hotspot.label||'छुओ')+' '+dots());
        var hintT=setTimeout(function(){
          if(G.waiting&&G.waiting.anyTap){G.waiting.hint=true;
            G.showPrompt('👆 चमकती जगह छुओ — '+choiceEmoji(hotspot)+' '+
              (hotspot.label||'')+'! '+dots());
            G.say(micListening()
              ?'चमकती जगह छुओ! बोलो — '+(hotspot.label||'चलो')+'!'
              :'चमकती जगह छुओ — '+(hotspot.label||'चलो')+'!');}},22000);
        G.spawnGates([hotspot],function(ch){
          if(G.waiting)G.waiting.choose(ch,null,'run');});
        G.waiting={choices:[hotspot],anyTap:true,hint:false,
          choose:function(c,said,mode){
          G.lastInputMode=mode||(said?'voice':'tap');
          clearTimeout(hintT);
          if(!c){
            G.showPrompt('👂 सुना: “'+String(said||'').slice(0,40)+'” — '+
              actionWords(hotspot.label||'छुओ'));
            return listen();
          }
          done++;G.tapProgress={done:done,times:times,label:hotspot.label};
          G.actionAnim=/तैर|swim/.test(hotspot.label||'')?'swim'
            :/चढ़|climb/.test(hotspot.label||'')?'climb'
            :/नाच|ताली|कूद|घूम|हाथ|पैर|dance/.test(hotspot.label||'')?'dance'
            :/ढाल/.test(hotspot.label||'')?'shield'
            :/दौड़/.test(hotspot.label||'')?'run':'tap';
          G.actionUntil=performance.now()+1400;
          if(G.debugState)G.debugState.action=G.actionAnim;
          if(onEach)onEach(done);
          G.burst(hotspot.x,hotspot.y,['⭐','✨'],8);
          if(done>=times){G.clearGates();G.waiting=null;G.hotspots=[];G.tapProgress=null;G.showPrompt(null);
            G.starsEarned++;if(window.State&&State.addBonus)State.addBonus(1);resolve();}
          else listen();
        }};
      }
      hotspot.right=true; hotspot.keys=keys;
      /* v30 teach/listen lock yahan bhi: pehle suno, phir karo */
      if(prompt){
        G.hotspots=[];G.waiting=null;G.clearGates();
        G.teachUntil=performance.now()+1800;
        if(G.debugState)G.debugState.teachLock=true;
        if(window.LadduTeach)LadduTeach.teach();
        G.showPrompt('📚 पहले सीखो — '+prompt);
        skipBtn.textContent='⏩ सुन लिया, आगे';skipBtn.classList.remove('hidden');
        Promise.all([G.say(prompt),
          new Promise(function(r){var t=setTimeout(r,1800);G._teachSkip=function(){clearTimeout(t);r();};})]).then(function(){
          skipBtn.classList.add('hidden');G._teachSkip=null;
          G.teachUntil=0;if(G.debugState)G.debugState.teachLock=false;
          if(!G.alive)return resolve();
          if(window.LadduTeach)LadduTeach.listen();
          listen();});
      }else listen();
    });};
  var dragStart=null,dragMoved=false,lastDragX=0;
  cv.addEventListener('pointerdown',function(e){
    dragStart={x:e.clientX,y:e.clientY};lastDragX=e.clientX;dragMoved=false;
  });
  cv.addEventListener('pointermove',function(e){
    if(!dragStart)return;
    if(Math.abs(e.clientX-dragStart.x)>24||Math.abs(e.clientY-dragStart.y)>24)dragMoved=true;
    if(dragMoved){ /* ungli ghaseeto = steering; engine ka drag bhi isi canvas par hai (scene3d steerEl), character asal mein mudta hai */
      G.steer=Math.max(-0.3,Math.min(0.3,G.steer+(e.clientX-lastDragX)*0.0008));
      lastDragX=e.clientX;
    }
  });
  cv.addEventListener('pointerdown',function(e){
    /* v33 apple teach-lock guard: sikhaane ke samay seb tap bhi
       band (pointerup par pehle se tha, pointerdown par nahi) */
    if(G.teachUntil&&performance.now()<G.teachUntil){
      G.showPrompt('👂 पहले सुनो — फिर तुम्हारी बारी!');return;}
    var _cs=G.debugState||{},_tray=_cs.countTray||G._countTray;
    if(!_cs.countItems||!_tray)return;
    var r=cv.getBoundingClientRect();
    var px=(e.clientX-r.left)/G.W,py=(e.clientY-r.top)/G.H;
    if(px<_tray.x||px>=_tray.x+_tray.w||py<_tray.y||py>=_tray.y+_tray.h)return;
    var _col=Math.min(_tray.cols-1,Math.floor((px-_tray.x)/_tray.cellX));
    var _row=Math.floor((py-_tray.y)/_tray.cellY);
    var _k=_row*_tray.cols+_col;
    if(_k<0||_k>=_cs.countItems)return;
    _cs.countTapped=_cs.countTapped||[];
    _cs.countTapped[_k]=true;_cs.countPopK=_k;
    _cs.countPopUntil=performance.now()+600;_cs.countHi=_k;
    G._sebTapAt=performance.now();
    if(window.SFX&&SFX.pop)SFX.pop();
    G.burst(px,py,['🍎','✨'],8);
    G.showPrompt('🍎 '+(_k+1)+' — '+(NUMHI[_k+1]||(_k+1))+'! ऐसे एक-एक गिनो!');
    if(!G.talking)G.say(NUMHI[_k+1]||String(_k+1));
  });
  cv.addEventListener('pointerup',function(e){
    var wasDrag=dragMoved;dragStart=null;dragMoved=false;
    if(wasDrag)return; /* ghaseetna tap nahi hai */
    if(G.teachUntil&&performance.now()<G.teachUntil){
      G.showPrompt('👂 पहले सुनो — फिर तुम्हारी बारी!');return;}
    var r=cv.getBoundingClientRect();
    var px=(e.clientX-r.left)/G.W,py=(e.clientY-r.top)/G.H;
    var h=hitTest(e.clientX-r.left,e.clientY-r.top,G.hotspots,G.W,G.H);
    G.lastInputMode='tap';
    /* v30 ginti seb tap: seb chhune par pop + uska ank badge/boli.
       Ye jawab nahi hai, ginne ki madad hai — waiting se pehle. */
    var _cs=G.debugState||{},_tray=_cs.countTray||G._countTray;
    if(_cs.countItems&&_tray&&performance.now()-(G._sebTapAt||0)>700&&px>=_tray.x&&px<_tray.x+_tray.w&&
       py>=_tray.y&&py<_tray.y+_tray.h){
      var _col=Math.min(_tray.cols-1,Math.floor((px-_tray.x)/_tray.cellX));
      var _row=Math.floor((py-_tray.y)/_tray.cellY);
      var _k=_row*_tray.cols+_col;
      if(_k>=0&&_k<_cs.countItems){
        _cs.countTapped=_cs.countTapped||[];
        _cs.countTapped[_k]=true;
        _cs.countPopK=_k;_cs.countPopUntil=performance.now()+450;
        _cs.countHi=_k;
        if(window.SFX&&SFX.pop)SFX.pop();
        G.burst(px,py,['🍎','✨'],8);
        G.showPrompt('🍎 '+(_k+1)+' — '+(NUMHI[_k+1]||(_k+1))+'! ऐसे एक-एक गिनो!');
        if(!G.talking)G.say(NUMHI[_k+1]||String(_k+1));
        return;
      }
    }
    if(h&&G.waiting){
      /* v28: darwaze par tap jawab NAHI hai — daud bina bypass
         band. Tap sirf Laddu ko us darwaze ki ore modta hai;
         jawab daudkar darwaze se nikalne (ya bolne) se milega. */
      if(h.gateMode){
        var dir=(h.gateLane||0)>0.2?1:(h.gateLane||0)<-0.2?-1:0;
        if(G.three&&G.three.setTurn)G.three.setTurn(-dir*0.85); /* engine ulta: daayein darwaza = negative turn */
        if(G.three&&G.three.setHold)G.three.setHold(true);
        clearTimeout(G._gateTapT);
        G._gateTapT=setTimeout(function(){
          if(G.three&&G.three.setTurn)G.three.setTurn(0);
          if(G.three&&G.three.setHold)G.three.setHold(false);},1600);
        /* v37 team/choice tap reaction: tap dikhe bhi, sune bhi —
           pop scale, burst, awaaz, naam wala prompt */
        h._tapAt=performance.now();
        if(window.SFX)SFX.pop();
        G.burst(h.x,h.y,[choiceEmoji(h),'⭐','✨'],10);
        G.showPrompt('🏃 '+choiceEmoji(h)+' '+(h.label||'')+
          ' वाले दरवाज़े की ओर दौड़ो! पकड़कर रखो!');
        return;
      }
      G.waiting.choose(h,null,'tap');
      return;
    }
    /* v28 basta tap: jhola chhune par andar ki cheezein bole —
       pehle tap par kuch nahi hota tha */
    var _S=G.debugState||{};
    if(_S.items&&px<0.16&&py>0.5&&py<0.84){
      var bagTxt=_S.items.length?_S.items.join(' '):'अभी खाली है';
      G.burst(0.065,0.64,['🎒','✨'],10);
      if(window.SFX)SFX.ding();
      G.showPrompt('🎒 झोले में: '+bagTxt+'!');
      G.say('मेरा झोला! इसमें है — '+bagTxt+'!');
      return;
    }
    /* scene ki cheez (piano/character/teddy/props) bhi tappable:
       card nahi chhua to bhi 'wahan kuch nahi' nahi kahenge */
    var prop=hitTest(e.clientX-r.left,e.clientY-r.top,
      scenePropsFor(G.moduleKind,G.debugState,!!G.three,G.steer),G.W,G.H);
    if(prop){
      /* wahi cheez jawab wale card mein hai to scene wali cheez
         chhuna bhi wahi jawab hai (piano prop = piano card) */
      var match=G.waiting&&G.waiting.choices.filter(function(c){
        return c.label===prop.name;})[0];
      if(match&&!match.gateMode){G.waiting.choose(match,null,'tap');return;}
      if(match&&match.gateMode){G.showPrompt('🏃 दौड़कर सही दरवाज़े से निकलो! पकड़कर रखो!');return;}
      G.burst(prop.x,prop.y,['⭐','✨',prop.emoji],10);
      if(window.SFX)SFX.ding();
      if(prop.character){G.actionAnim='dance';
        G.actionUntil=performance.now()+1400;
        if(G.debugState)G.debugState.action='dance';}
      var guide='';
      if(G.waiting&&G.waiting.anyTap){
        var hot2=G.waiting.choices[0];
        guide=' अब चमकती जगह छुओ: '+choiceEmoji(hot2)+' '+(hot2.label||'छुओ')+'!';
      }else if(G.waiting){
        guide=G.waiting.choices.filter(function(c){return c.right;}).length===1
          ?' अब सही चीज़ छुओ!':' अब अपनी पसंद छुओ!';
      }
      G.showPrompt(prop.emoji+' '+prop.name+'!'+
        (prop.character?' मैं यहाँ हूँ!':' वाह!')+guide);
      return;
    }
    if(G.waiting){
      G.emptyTapAt={x:px,y:py,until:performance.now()+1200};
      if(G.waiting.anyTap){
        var hot=G.waiting.choices[0];
        G.showPrompt('👆 वहाँ नहीं — चमकती जगह छुओ: '+choiceEmoji(hot)+' '+
          (hot.label||'छुओ')+'!');
      }else{
        G.showPrompt('👆 वहाँ कोई चीज़ नहीं है — सामने वाली चीज़ छुओ!');
      }
      if(window.SFX)SFX.pop();
    }
    /* v30 tez tap se boli/teach skip NAHI hoga */
    else if(G.talking)G.showPrompt('👂 पहले सुनो — फिर तुम्हारी बारी!');
    else if(G.onTapEmpty)G.onTapEmpty(px,py);
  });
  if(window.VoiceWorld){
    G.unsub=VoiceWorld.onCommand(function(text){
      if(!G.alive||!G.waiting||!micEnabled()||G.talking)return;
      if(G.teachUntil&&performance.now()<G.teachUntil)return;
      var c=matchChoice(text,G.waiting.choices);
      G.waiting.choose(c,text,'voice');
    });
  }
  function steerBy(d){G.steer=Math.max(-0.3,Math.min(0.3,G.steer+d));}
  G.steerBy=steerBy;
  /* bada joystick: pakadte hi daud (setHold), knob ghumao to
     utna hi mod (setTurn), chhodo to knob beech mein wapas */
  (function(){
    var knob=joy.querySelector('.sg-joy-knob'),jid=null;
    var laneEls=joy.querySelectorAll('.sg-joy-lanes span');
    var laneLab=joy.querySelector('.sg-joy-lab');
    function setLane(dx){
      var lane=dx<-12?0:dx>12?2:1;
      laneEls.forEach(function(el,i){el.classList.toggle('on',i===lane);});
      if(laneLab)laneLab.textContent=lane===0?'◀ बायाँ':lane===2?'दायाँ ▶':'पकड़ो-दौड़ो';
      joy.dataset.lane=String(lane-1);
    }
    function setKnob(dx){
      knob.style.transform='translate(calc(-50% + '+dx+'px),-50%)';setLane(dx);}setLane(0);
    joy.addEventListener('pointerdown',function(e){
      e.preventDefault();e.stopPropagation();jid=e.pointerId;
      try{joy.setPointerCapture(jid);}catch(err){}
      joy.classList.add('on');
      if(G.three&&G.three.setHold)G.three.setHold(true);
    });
    joy.addEventListener('pointermove',function(e){
      if(e.pointerId!==jid)return;
      var r=joy.getBoundingClientRect();
      var maxDx=Math.max(18,r.width/2-knob.offsetWidth/2-5);
      var dx=Math.max(-maxDx,Math.min(maxDx,e.clientX-(r.left+r.width/2)));
      setKnob(dx);steerBy(dx*0.0009);
      if(G.three&&G.three.setTurn)G.three.setTurn(Math.max(-1,Math.min(1,dx/maxDx))); /* joystick daayein = character daayein, knob andar hi mod */
    });
    function joyEnd(e){
      if(e.pointerId!==jid)return;jid=null;
      joy.classList.remove('on');setKnob(0);
      if(G.three&&G.three.setTurn)G.three.setTurn(0);
      if(G.three&&G.three.setHold)G.three.setHold(false);
    }
    ['pointerup','pointercancel'].forEach(function(ev){
      joy.addEventListener(ev,joyEnd);});
  })();
  function onKey(e){
    if(!G.alive)return;
    if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){steerBy(-0.05);e.preventDefault();}
    else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){steerBy(0.05);e.preventDefault();}
    /* Space/Enter se sahi jawab apne aap nahi chuna jayega —
       jawab asal cheez chhukar ya bolkar hi milega */
  }
  window.addEventListener('keydown',onKey);
  var watch=setInterval(function(){
    if(!document.body.contains(wrap))G.destroy();
  },700);
  G.destroy=function(){
    if(!G.alive)return; G.alive=false;
    clearInterval(watch); clearInterval(micWatch);
    window.removeEventListener('resize',resize); window.removeEventListener('keydown',onKey);
    if(G.clearGates)G.clearGates();
    if(G.unsub)G.unsub(); if(G.three)G.three.destroy(); try{Speech.stop();}catch(e){}
  };
  window.__ladduLastScene=G;
  return G;
}
function celebrate(G,x,y){if(window.SFX)SFX.jingle();if(window.FX)FX.rain();
  G.burst(x||0.5,y||0.4,['⭐','🎉','✨','🎈'],20);}
/* Hansi Kila vijeta manch + trophy: 2D aur 3D-overlay dono mein
   ek jaisa dikhe (3D mein pehle ye gayab tha) */
function drawPodium(c,W,H){
  var u=Math.min(W,H);
  /* manch beech mein neeche, hero uske upar khada — chehra aur
     'विजेता' label dono saaf, finish card kinare par rehte hain */
  c.fillStyle='#ffd93d';
  c.beginPath();c.roundRect(W*0.43,H*0.64,W*0.14,H*0.18,14);c.fill();
  c.strokeStyle='#b23c17';c.lineWidth=5;c.stroke();
  c.fillStyle='#4a2400';c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+Math.round(u*0.11)+'px "Baloo 2",sans-serif';
  c.fillText('1',W*0.5,H*0.73);
  emoji(c,'🏆',W*0.64,H*0.52,u*0.19);
  emoji(c,'🎉',W*0.35,H*0.44,u*0.13);
  emoji(c,'🎉',W*0.67,H*0.36,u*0.11);
}
function finishScreen(G,againName,sayText,starsId){
  /* finish screen saaf: purane favorite/choice/gate/prompt nahi */
  if(G.clearGates)G.clearGates();G.waiting=null;G.hotspots=[];G.finishChoices=null;
  if(G.debugState){G.debugState.sceneChoices=null;G.debugState.choices=null;}
  if(window.LadduTeach){LadduTeach.badgeOff&&LadduTeach.badgeOff();LadduTeach.celebrate();} /* jeet: dil refill */
  return G.say(sayText).then(function(){
    if(starsId&&window.State){State.recordStars(starsId,3);}
    if(window.State&&State.award)State.award(
      againName==='temple'?'khazana':againName==='castle'?'hansi-kila':'yatra');
    var again={id:'again',label:'फिर खेलो',emoji:'🔁',keys:['फिर','नया','again','phir'],x:0.27,y:0.79,r:0.12,right:true};
    var homeC={id:'home',label:'घर',emoji:'🏡',keys:['घर','ghar','home'],x:0.73,y:0.79,r:0.12,right:true};
    G.finishChoices=[again,homeC];
    return G.ask([again,homeC],micListening()
      ?'फिर खेलना है तो 🔁 फिर खेलो छुओ या बोलो — फिर खेलो! घर जाना है तो 🏡 घर छुओ या बोलो — घर!'
      :'फिर खेलना है तो 🔁 फिर खेलो छुओ! घर जाना है तो 🏡 घर छुओ!',
      {prompt:'👆 🔁 फिर खेलो या 🏡 घर — '+(micListening()?'बोलो या छुओ!':'छुओ!')});
  }).then(function(c){
    G.destroy();
    App.nav(c&&c.id==='home'?'home':againName);
  });
}

/* ================= GAME 1: LADDU KI YATRA (Explorer-style) ================= */
var THEMES=[
 {title:'जंगल की सैर',stops:[['🌳','बड़ा पेड़'],['🌉','लकड़ी का पुल'],['🏕️','जंगल का घर']],sky:['#7ecbff','#dff6ff'],hill:'#7ed491',ground:'#4caf50'},
 {title:'समुद्र किनारे',stops:[['🏖️','रेत का किनारा'],['⛵','छोटी नाव'],['🏝️','ख़ज़ाना द्वीप']],sky:['#6fd3ff','#e0fbff'],hill:'#ffe3a3',ground:'#f7d774'},
 {title:'पहाड़ की चोटी',stops:[['🌲','देवदार वन'],['🌈','इंद्रधनुष पुल'],['⛰️','पहाड़ की चोटी']],sky:['#8ecbff','#e8f4ff'],hill:'#8fd0a8',ground:'#5cb87a'},
 {title:'गाँव की सुबह',stops:[['🌾','हरा खेत'],['🛖','मिट्टी का घर'],['🎪','गाँव का मेला']],sky:['#ffd9a0','#fff3d6'],hill:'#a8dd8a',ground:'#6fbf4a'},
 {title:'बारिश का मज़ा',stops:[['☁️','काला बादल'],['🌈','इंद्रधनुष'],['🏠','गरम घर']],sky:['#9db8d9','#e6eef7'],hill:'#7ec98f',ground:'#4da65c'},
 {title:'फूलों का बगीचा',stops:[['🌻','सूरजमुखी'],['🦋','तितली घर'],['🏰','खिलौना किला']],sky:['#a5ddff','#ffeef7'],hill:'#a8e6a1',ground:'#66bb4d'}
];
var TOOLS=[
 {q:'अरे! बारिश आ रही है! झोला खोलो! झोले से क्या निकालें? बोलो — छाता! या छाता छुओ!',
  right:['☂️','छाता',['छाता','chhata','umbrella']],wrong:[['🧣','मफ़लर',['मफ़लर','muffler']],['🍎','सेब',['सेब','seb']],['🎈','गुब्बारा',['गुब्बारा','gubbara']]],
  why:'छाता बारिश से बचाता है',hint:'बारिश की बूँदों से सिर बचाने वाली चीज़ चाहिए'},
 {q:'अँधेरा हो गया! झोला खोलो! झोले से क्या निकालें? बोलो — टॉर्च! या टॉर्च छुओ!',
  right:['🔦','टॉर्च',['टॉर्च','torch']],wrong:[['🍪','बिस्कुट',['बिस्कुट','biscuit']],['🌸','फूल',['फूल','phool']],['🧦','मोज़े',['मोज़े','moze']]],
  why:'टॉर्च अँधेरे में रोशनी करती है',hint:'अँधेरे में रोशनी करने वाली चीज़ चाहिए'},
 {q:'नदी पार करनी है, पानी गहरा है! झोला खोलो! क्या निकालें? बोलो — नाव! या नाव छुओ!',
  right:['⛵','नाव',['नाव','naav','boat']],wrong:[['🚲','साइकिल',['साइकिल','cycle']],['🍎','सेब',['सेब','seb']],['🎩','टोपी',['टोपी','topi']]],
  why:'नाव पानी पर तैरती है',hint:'पानी पर तैरकर पार ले जाने वाली चीज़ चाहिए'},
 {q:'भूख लगी है! झोला खोलो! क्या निकालें? बोलो — सेब! या सेब छुओ!',
  right:['🍎','सेब',['सेब','seb','apple']],wrong:[['🔦','टॉर्च',['टॉर्च','torch']],['🧣','मफ़लर',['मफ़लर']],['🪢','रस्सी',['रस्सी','rassi']]],
  why:'सेब खाने से भूख मिटती है',hint:'खाने वाली चीज़ चाहिए, जिससे भूख मिटे'}
];
var COLORS=[['लाल','#ff3b30','red'],['नीला','#0a84ff','blue'],['पीला','#ffd60a','yellow'],
 ['हरा','#30d158','green'],['गुलाबी','#ff6482','pink'],['नारंगी','#ff9500','orange']];

function gameYatra(stage){
  var G=makeScene(stage,'yatra');
  var ANIMALS=window.PeakAnimals||[];
  var theme=rnd(THEMES), tool=rnd(TOOLS), color=rnd(COLORS);
  var animal=ANIMALS.length?rnd(ANIMALS):{e:'🦁',hi:'शेर',alias:['शेर','sher'],boli:'दहाड़',fact:'शेर जंगल का राजा है'};
  var S={cam:0,heroX:-0.15,walk:0,walking:false,stop:-1,mapOpen:0,bagOpen:0,
    rain:0,items:[],fly:null,sceneChoices:null,jump:0,point:false,finale:false};G.debugState=S;S.theme=theme;
  function groundY(H){return H*0.82;}
  G.draw=function(c,W,H,t){
    if(G.three){
      S.talking=G.talking;
      S.heroY=0.72-(S.jump?Math.sin(S.jump*Math.PI)*0.14:0);
      var keep=S.sceneChoices;
      if(S.bagOpen>0)S.sceneChoices=null;
      G.three.render(S,t); S.sceneChoices=keep;
      var u=Math.min(W,H);
      /* jhola baayein-beech: steering button (neeche kone) par nahi */
      emoji(c,'🎒',W*0.065,H*0.64,u*0.12);
      S.items.forEach(function(it,i){emoji(c,it,W*(0.065+i*0.04),H*0.74,u*0.065);});
      if(S.mapOpen>0){
        var mw=Math.min(W*0.66,560)*S.mapOpen,mh=H*0.32*S.mapOpen,mx=W/2-mw/2,my=H*0.13; /* v27 map upar chhota: character khula dikhe */
        c.fillStyle='#fff3d6';c.strokeStyle='#c98a3d';c.lineWidth=6;
        c.beginPath();c.roundRect(mx,my,mw,mh,26);c.fill();c.stroke();
        if(S.mapOpen>0.7){
          c.strokeStyle='#c98a3d';c.setLineDash([10,10]);c.lineWidth=5;
          c.beginPath();c.moveTo(mx+mw*0.18,my+mh*0.62);
          c.quadraticCurveTo(mx+mw*0.5,my+mh*0.2,mx+mw*0.82,my+mh*0.55);c.stroke();c.setLineDash([]);
          theme.stops.forEach(function(st,i){
            var px=mx+mw*(0.18+i*0.32),py=my+mh*(i===1?0.36:0.6);
            if(i<=S.stop){c.fillStyle='rgba(255,217,61,.85)';c.beginPath();
              c.arc(px,py,u*0.085,0,7);c.fill();}
            emoji(c,st[0],px,py,u*0.15);
            if(i<S.stop)emoji(c,'⭐',px+u*0.07,py-u*0.07,u*0.07);
            if(i===S.stop){ /* current padaav nishan */
              c.strokeStyle='#ff3b30';c.lineWidth=5;
              c.beginPath();c.arc(px,py,u*(0.105+0.012*Math.sin(t*5)),0,7);c.stroke();
              emoji(c,'📍',px,py-u*0.16,u*0.11);}
          });
          emoji(c,'🗺️',mx+mw*0.5,my+mh*0.16,u*0.11);
        }
      }
      /* padaav ka naam landmark ke saath — bola gaya aur dikhai
         dene wala ek hi cheez */
      if(S.stop>=0&&S.stop<3&&S.landX!=null&&S.landX<=1.05&&S.mapOpen<=0)
        labelPill(c,theme.stops[S.stop][0]+' '+theme.stops[S.stop][1],
          Math.min(W*0.82,S.landX*W),H*0.34,u,'#fff3d6');
      if(S.finale)labelPill(c,'🏠 घर',W*0.82,H*0.34,u,'#fff3d6');
      if(S.bagOpen>0){
        bagTray(c,W,H,S.bagOpen);
        if(S.sceneChoices)S.sceneChoices.forEach(function(ch){
          var byy=ch.y*H+Math.sin(t*3+ch.x*9)*6;
          if(ch.big)bigChoice(c,ch,ch.x*W,byy,u);
          else emoji(c,ch.emoji,ch.x*W,byy,u*0.15);
          if(!overlayWillLabel(G,ch))
            labelPill(c,ch.label,ch.x*W,Math.min(byy+u*0.105,H-42),u);});
      }else if(S.sceneChoices){
        /* 3D sprite ke neeche naam ki patti: jaanwar/phool/rang
           pehchana jaaye, khaali ghera/cheez na lage. Overlay card
           label de raha ho to doosri patti nahi (duplicate band). */
        S.sceneChoices.forEach(function(ch){
          if(overlayWillLabel(G,ch))return;
          var fill=ch.kind==='flower'?ch.color:null;
          labelPill(c,ch.label,ch.x*W,
            Math.min(ch.y*H+u*0.14,H-42),u,fill,fill?inkFor(fill):null);});
      }
      if(G.finishChoices)G.finishChoices.forEach(function(ch){
        emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,u*0.17);});
      return;
    }
    sky(c,W,H,theme.sky[0],theme.sky[1]);
    sun(c,W*0.85,H*0.2,Math.min(W,H)*0.05); /* banner/mic se kata nahi */
    for(var i=0;i<4;i++){var cx=((i*0.37+0.08)-(S.cam*0.00004)%1.4+1.4)%1.4-0.2;
      cloud(c,cx*W,H*(0.1+i*0.05),Math.min(W,H)*0.09);}
    hills(c,W,H,S.cam*0.35,theme.hill,H*0.72,H*0.16,26);
    hills(c,W,H,S.cam*0.65,'rgba(0,0,0,0.08)',H*0.8,H*0.1,26);
    c.fillStyle=theme.ground;c.fillRect(0,groundY(H),W,H-groundY(H));
    /* rasta */
    c.fillStyle='#e8c98a';c.beginPath();
    c.moveTo(0,H);c.lineTo(W*0.42,groundY(H));c.lineTo(W*0.62,groundY(H));c.lineTo(W,H);c.closePath();c.fill();
    /* ped peeche sarkte hue */
    var spacing=W*0.26;
    for(var k=-1;k<7;k++){
      var wx=k*spacing-((S.cam*1.4)%spacing);
      tree(c,wx+W*0.06,groundY(H)+4,Math.min(W,H)*0.34);
      flower(c,wx+W*0.2,groundY(H)+H*0.09,Math.min(W,H)*0.05,rndColor(k));
    }
    function rndColor(k){return ['#ff5e62','#ffd93d','#ff8fab','#b388ff'][(k+8)%4];}
    /* raste ke patthar/ghaas peeche sarkte hue — chalna dikhe */
    for(var gs=-1;gs<9;gs++){
      var gx=gs*W*0.16-((S.cam*2.2)%(W*0.16));
      emoji(c,gs%2?'🌿':'🪨',gx,groundY(H)+H*0.1+(gs%3)*H*0.035,Math.min(W,H)*0.05);
    }
    /* padaav ka landmark */
    if(S.stop>=0&&S.stop<3){
      var lx=W*(S.landX!=null?S.landX:0.78);
      emoji(c,theme.stops[S.stop][0],lx,groundY(H)-Math.min(W,H)*0.17,Math.min(W,H)*0.34);
    }
    if(S.finale)emoji(c,'🏠',W*0.8,groundY(H)-Math.min(W,H)*0.15,Math.min(W,H)*0.36);
    /* jhola khulta hua — chhoti semi-transparent tray neeche */
    if(S.bagOpen>0)bagTray(c,W,H,S.bagOpen);
    /* scene ke andar ke choices (jaanwar/phool/cheezein);
       tray wale choices hero ke BAAD bante hain taaki dono dikhein */
    if(S.sceneChoices&&!(S.bagOpen>0))S.sceneChoices.forEach(function(ch){
      var bounce=Math.sin(t*3+ch.x*9)*H*0.012;
      if(ch.big)bigChoice(c,ch,ch.x*W,ch.y*H+bounce,Math.min(W,H));
      else if(ch.kind==='flower')flower(c,ch.x*W,ch.y*H,Math.min(W,H)*0.17,ch.color);
      else emoji(c,ch.emoji,ch.x*W,ch.y*H+bounce,Math.min(W,H)*(ch.size||0.2));
      var fill=ch.kind==='flower'?ch.color:null;
      if(!overlayWillLabel(G,ch))
        labelPill(c,ch.label,ch.x*W,Math.min(ch.y*H+Math.min(W,H)*0.14,H-42),
          Math.min(W,H),fill,fill?inkFor(fill):null);
    });
    /* baarish */
    if(S.rain>0){c.strokeStyle='rgba(70,130,220,.75)';c.lineWidth=3;
      for(var r=0;r<70*S.rain;r++){var rx=((r*97)%100)/100*W, ry=((r*57+t*620)%(H*0.85));
        c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-7,ry+20);c.stroke();}}
    /* hero + saathi chalte hue */
    if(S.walking)S.walk+=0.16;
    var hy=groundY(H)-Math.min(W,H)*0.1-(S.jump?Math.sin(S.jump*Math.PI)*H*0.14:0);
    laddu(c,S.heroX*W,hy,Math.min(W,H)*0.26,S.walk,
      {walking:S.walking,talk:G.talking,point:S.point,armUp:S.finale,look:S.point?6:0});
    chunnu(c,(S.heroX-0.13)*W,groundY(H)-Math.min(W,H)*0.055,Math.min(W,H)*0.19,S.walk,
      {point:S.point});
    /* tray ke choices sabse upar — hero ke pairon ke peeche na chhupein */
    if(S.bagOpen>0&&S.sceneChoices)S.sceneChoices.forEach(function(ch){
      var byy=ch.y*H+Math.sin(t*3+ch.x*9)*6;
      if(ch.big)bigChoice(c,ch,ch.x*W,byy,Math.min(W,H));
      else emoji(c,ch.emoji,ch.x*W,byy,Math.min(W,H)*0.15);
      if(!overlayWillLabel(G,ch))
        labelPill(c,ch.label,ch.x*W,Math.min(byy+Math.min(W,H)*0.105,H-42),Math.min(W,H));});
    /* jhola corner mein, items bhare hue */
    emoji(c,'🎒',W*0.065,H*0.64,Math.min(W,H)*0.12);
    S.items.forEach(function(it,i){emoji(c,it,W*(0.065+i*0.04),H*0.74,Math.min(W,H)*0.065);});
    if(S.fly)emoji(c,S.fly.e,S.fly.x*W,S.fly.y*H,Math.min(W,H)*0.13);
    /* map khulta hua */
    if(S.mapOpen>0){
      var mw=Math.min(W*0.66,560)*S.mapOpen,mh=H*0.32*S.mapOpen,mx=W/2-mw/2,my=H*0.13; /* v27 map upar chhota: character khula dikhe */
      c.fillStyle='#fff3d6';c.strokeStyle='#c98a3d';c.lineWidth=6;
      c.beginPath();c.roundRect(mx,my,mw,mh,26);c.fill();c.stroke();
      if(S.mapOpen>0.7){
        c.strokeStyle='#c98a3d';c.setLineDash([10,10]);c.lineWidth=5;
        c.beginPath();c.moveTo(mx+mw*0.18,my+mh*0.62);
        c.quadraticCurveTo(mx+mw*0.5,my+mh*0.2,mx+mw*0.82,my+mh*0.55);c.stroke();c.setLineDash([]);
        theme.stops.forEach(function(s,i){
          var px=mx+mw*(0.18+i*0.32),py=my+mh*(i===1?0.36:0.6);
          if(i<=S.stop){c.fillStyle='rgba(255,217,61,.85)';c.beginPath();
            c.arc(px,py,Math.min(W,H)*0.085,0,7);c.fill();}
          emoji(c,s[0],px,py,Math.min(W,H)*0.15);
          if(i<S.stop)emoji(c,'⭐',px+Math.min(W,H)*0.07,py-Math.min(W,H)*0.07,Math.min(W,H)*0.07);
          if(i===S.stop){c.strokeStyle='#ff3b30';c.lineWidth=5;
            c.beginPath();c.arc(px,py,Math.min(W,H)*0.11,0,7);c.stroke();
            emoji(c,'📍',px,py-Math.min(W,H)*0.16,Math.min(W,H)*0.11);}
        });
        emoji(c,'🗺️',mx+mw*0.5,my+mh*0.16,Math.min(W,H)*0.11);
      }
    }
    if(G.finishChoices)G.finishChoices.forEach(function(ch){
      emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,Math.min(W,H)*0.17);});
  };
  function walkTo(heroTarget,dur){
    S.walking=true;S.point=false;
    var cam0=S.cam,h0=S.heroX;
    return G.animate(dur||2600,function(p){
      S.cam=cam0+p*1900; S.heroX=h0+(heroTarget-h0)*p;
      if(S.landX!=null)S.landX=1.25-p*0.45;
    }).then(function(){S.walking=false;});
  }
  function jumpCelebrate(){
    return G.animate(650,function(p){S.jump=p;}).then(function(){S.jump=0;});
  }
  function flyToBag(e,x,y){
    S.fly={e:e,x:x,y:y};
    return G.animate(900,function(p){
      S.fly.x=x+(0.07-x)*p; S.fly.y=y+(0.64-y)*p-Math.sin(p*Math.PI)*0.18;
    }).then(function(){S.items.push(e);S.fly=null;});
  }
  function mapSong(){
    return G.animate(600,function(p){S.mapOpen=p;})
      .then(function(){return G.say('नक्शा! नक्शा! पहले '+theme.stops[0][1]+'! फिर '+
        theme.stops[1][1]+'! फिर '+theme.stops[2][1]+'!');})
      .then(function(){return G._skipIntro?null:G.wait(250);})
      .then(function(){return G.animate(500,function(p){S.mapOpen=1-p;});});
  }
  function recap(done){
    var left=theme.stops.slice(done).map(function(s){return s[1];}).join(', फिर ');
    return G.say(done>=3?'हम पहुँच गए!':'अब आगे — '+left+'!');
  }
  async function run(){
    G.introPhase(true);
    S.point=true;
    await G.say('नमस्ते! मैं लड़्डू! आज '+theme.title+'! चलो चलो!',1.15);
    await mapSong();
    G.introPhase(false);
    /* ---- padaav 1: jaanwar scene mein khada hai ---- */
    S.stop=0;S.landX=1.25;S.heroX=0.34;G.setProgress(0,3);
    await G.say('चलो चलो चलो! ताली बजाओ, मेरे साथ चलो!');
    await walkTo(0.38,3400);
    var others=ANIMALS.length>3?pick(ANIMALS.filter(function(a){return a!==animal;}),2):
      [{e:'🐶',hi:'कुत्ता',alias:['कुत्ता']},{e:'🐱',hi:'बिल्ली',alias:['बिल्ली']}];
    var aChoices=shuffle([animal].concat(others)).map(function(a,i){
      return {id:a.hi,label:a.hi,emoji:a.e,kind:'animal',size:0.22,
        x:0.48+i*0.18,y:0.62,r:0.13,right:a===animal,
        keys:(a.alias||[a.hi]).concat([a.hi]),
        why:'ये '+a.hi+' है, पर हमें वो जानवर चाहिए जिसकी बोली '+animal.boli+' होती है। बोली सुनकर सोचो!'};});
    S.sceneChoices=aChoices;S.point=true;
    G._clueReplay=function(){if(window.PeakPlayAnimal)PeakPlayAnimal(animal);};
    if(window.PeakPlayAnimal)setTimeout(function(){if(G.alive)PeakPlayAnimal(animal);},6500);
    var c1=await G.ask(aChoices,'देखो देखो! '+theme.stops[0][1]+' के पास जानवर खड़े हैं! '+
      animal.boli+' किसकी बोली है? नाम बोलो, या सही जानवर छुओ! मैं सुन रहा हूँ!',
      {hintSay:'इशारा सुनो! '+animal.boli+'! बोलो — '+animal.hi+'!'});
    if(!G.alive)return;
    celebrate(G,c1.x,c1.y);await jumpCelebrate();
    await G.say('शाबाश! ये '+animal.hi+' है! '+animal.hi+'! '+animal.hi+'! '+animal.hi+'! '+animal.fact+'!');
    S.sceneChoices=null;await flyToBag('🍎',c1.x,c1.y);
    await recap(1);
    /* ---- padaav 2: jhola khulta hai ---- */
    S.stop=1;S.landX=1.25;S.heroX=0.34;G.setProgress(1,3);G._clueReplay=null;
    await G.say('चलो चलो चलो! मेरे साथ बोलो — चलो चलो!');
    await walkTo(0.36,3400);
    if(tool.right[0]==='☂️')await G.animate(800,function(p){S.rain=p;});
    await G.animate(600,function(p){S.bagOpen=p;});
    var tChoices=shuffle([tool.right].concat(tool.wrong)).map(function(it,i){
      return {id:it[1],label:it[1],emoji:it[0],kind:'tool',size:0.15,
        x:0.2+i*0.2,y:0.76,r:0.13,right:it===tool.right,keys:it[2],
        why:'ये '+it[1]+' है, पर '+(tool.hint||'काम की चीज़ चाहिए')+'। सोचकर चुनो!'};});
    S.sceneChoices=tChoices;S.point=true;
    var c2=await G.ask(tChoices,tool.q,{hintSay:'इशारा! बोलो — '+tool.right[1]+'!'});
    if(!G.alive)return;
    celebrate(G,c2.x,c2.y);await jumpCelebrate();
    await G.say('शाबाश! '+tool.right[1]+'! '+tool.right[1]+'! '+tool.right[1]+'! '+tool.why+'!');
    S.sceneChoices=null;S.rain=0;
    await flyToBag(tool.right[0],c2.x,c2.y);
    await G.animate(500,function(p){S.bagOpen=1-p;});
    await recap(2);
    /* ---- padaav 3: rang ke phool zameen par ---- */
    S.stop=2;S.landX=1.25;S.heroX=0.34;G.setProgress(2,3);
    await G.say('चलो चलो चलो! आख़िरी पड़ाव आ गया!');
    await walkTo(0.36,3400);
    var fChoices=shuffle([color].concat(pick(COLORS.filter(function(x){return x!==color;}),2)))
      .map(function(col,i){
        return {id:col[0],label:col[0]+' फूल',kind:'flower',color:col[1],
          x:0.52+i*0.17,y:0.8,r:0.12,right:col===color,keys:[col[0],col[2]],
          why:'ये '+col[0]+' फूल है, पर दरवाज़ा उसी रंग के फूल से खुलेगा जो मैंने बोला था। रंग याद करो!'};});
    S.sceneChoices=fChoices;S.point=true;
    var c3=await G.ask(fChoices,theme.stops[2][1]+' का दरवाज़ा खोलने के लिए '+color[0]+
      ' फूल छुओ! या बोलो — '+color[0]+'!',{hintSay:'इशारा! '+color[0]+' फूल चमक रहा है!'});
    if(!G.alive)return;
    celebrate(G,c3.x,c3.y);await jumpCelebrate();
    await G.say('शाबाश! '+color[0]+'! '+color[0]+'! '+color[0]+'! दरवाज़ा खुल गया!');
    S.sceneChoices=null;await flyToBag('🌸',c3.x,c3.y-0.1);
    /* ---- finale ---- */
    S.finale=true;S.stop=3;G.setProgress(3,3);
    await walkTo(0.45,2400);
    celebrate(G,0.5,0.35);
    await G.say('हुर्रे! यात्रा पूरी! तुम मेरे सबसे अच्छे दोस्त हो!');
    var fav=[
      {id:'animal',label:animal.hi,emoji:animal.e,x:0.48,y:0.55,r:0.12,right:true,keys:animal.alias||[animal.hi]},
      {id:'tool',label:tool.right[1],emoji:tool.right[0],x:0.66,y:0.55,r:0.12,right:true,keys:tool.right[2]},
      {id:'flower',label:color[0]+' फूल',emoji:'🌸',kind:'flower',color:color[1],x:0.84,y:0.55,r:0.12,right:true,keys:[color[0]]}];
    S.sceneChoices=fav;
    var cf=await G.ask(fav,'तुम्हें सबसे अच्छा क्या लगा? '+animal.hi+', '+tool.right[1]+
      ', या '+color[0]+' फूल? बोलो, या छुओ!');
    if(!G.alive)return;
    S.sceneChoices=null;celebrate(G,cf.x,cf.y);
    await finishScreen(G,'peakAdventure','वाह! मुझे भी '+cf.label+' बहुत अच्छा लगा!','peak-yaad');
  }
  run().catch(function(){});
}

/* ================= GAME 2: KHAZANA MANDIR ================= */
var TEAMS=[
 ['लाल','🦁','शेर','#ff3b30'],['नीली','🐠','मछली','#0a84ff'],['पीली','🦋','तितली','#ffd60a'],
 ['हरी','🐢','कछुआ','#30d158'],['बैंगनी','🦉','उल्लू','#af52de'],['गुलाबी','🦩','फ्लेमिंगो','#ff6482']];
var TREASURES=[
 {e:'🌞',name:'सुनहरा सूरज',friend:'🦜',friendName:'तोता',place:'🌳',placeName:'बड़े पेड़ के नीचे'},
 {e:'🌙',name:'चाँदी का चाँद',friend:'🦉',friendName:'उल्लू',place:'⛰️',placeName:'पहाड़ के पीछे'},
 {e:'💎',name:'चमकता हीरा',friend:'🐒',friendName:'बंदर',place:'🏰',placeName:'पुराने किले में'},
 {e:'🎺',name:'जादुई बिगुल',friend:'🐘',friendName:'हाथी',place:'🌊',placeName:'नदी किनारे'},
 {e:'👑',name:'सोने का मुकुट',friend:'🦚',friendName:'मोर',place:'🌸',placeName:'फूलों के बगीचे में'},
 {e:'🪔',name:'जादुई दीया',friend:'🐱',friendName:'बिल्ली',place:'🛖',placeName:'छोटी झोपड़ी में'}
];
function gameTemple(stage){
  var G=makeScene(stage,'temple');
  var tr=rnd(TREASURES);
  var S={phase:'team',team:null,heroX:0.5,heroY:0.72,walk:0,walking:false,
    swimP:0,step:0,doorOpen:0,room:0,guardX:1.2,guardGone:false,pendant:false,
    chestOpen:0,carrying:false,runP:0,choices:null,point:false,jump:0,timer:1,
    splash:[],story:false};G.debugState=S;S.treasureEmoji=tr.e;
  function groundY(H){return H*0.84;}
  function dada(c,W,H,x,y,s,talk){
    c.fillStyle='#9a938c';c.beginPath();c.roundRect(x-s*0.55,y-s*0.85,s*1.1,s*1.15,s*0.3);c.fill();
    c.fillStyle='#b5aea6';c.beginPath();c.roundRect(x-s*0.55,y-s*0.85,s*1.1,s*0.3,s*0.15);c.fill();
    c.fillStyle='#5b554e';
    c.beginPath();c.arc(x-s*0.22,y-s*0.32,s*0.09,0,7);c.fill();
    c.beginPath();c.arc(x+s*0.22,y-s*0.32,s*0.09,0,7);c.fill();
    c.strokeStyle='#5b554e';c.lineWidth=s*0.07;c.lineCap='round';
    c.beginPath();c.moveTo(x-s*0.38,y-s*0.52);c.lineTo(x-s*0.08,y-s*0.46);c.stroke();
    c.beginPath();c.moveTo(x+s*0.38,y-s*0.52);c.lineTo(x+s*0.08,y-s*0.46);c.stroke();
    c.fillStyle='#6e675f';c.beginPath();c.moveTo(x,y-s*0.28);
    c.lineTo(x-s*0.1,y-s*0.02);c.lineTo(x+s*0.1,y-s*0.02);c.closePath();c.fill();
    if(talk){c.fillStyle='#463f38';c.beginPath();
      c.ellipse(x,y+s*0.14,s*0.16,s*0.09+Math.abs(Math.sin(G.t*7))*s*0.06,0,0,7);c.fill();}
    else{c.strokeStyle='#463f38';c.beginPath();c.arc(x,y+s*0.08,s*0.16,0.3,Math.PI-0.3);c.stroke();}
    emoji(c,'🌿',x-s*0.5,y-s*0.8,s*0.34);emoji(c,'🌿',x+s*0.52,y-s*0.72,s*0.28);
  }
  G.draw=function(c,W,H,t){
    var gy=groundY(H), u=Math.min(W,H);
    if(G.three){
      S.talking=G.talking;G.three.render(S,t);
      if(S.phase==='rooms'||S.phase==='run'){
        c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.roundRect(W*0.2,H*0.05,W*0.6,14,7);c.fill();
        c.fillStyle='#ffd93d';c.beginPath();c.roundRect(W*0.2,H*0.05,W*0.6*S.timer,14,7);c.fill();
        emoji(c,'⏳',W*0.15,H*0.06,u*0.07);
      }
      /* chuni hui team ka rang upar hamesha dikhe (kamro mein
         timer bar hai, wahan nahi) */
      if(S.team&&S.phase!=='team'&&S.phase!=='rooms'&&S.phase!=='run')
        labelPill(c,S.team[1]+' '+S.team[0]+' टीम',Math.min(W*0.84,W-u*0.24),H*0.155,u,
          S.team[3],inkFor(S.team[3]));
      /* choice ke neeche naam-patti, team/darwaza apne asal rang
         mein — 3D cheez aur bola gaya naam milein */
      if(S.choices)S.choices.forEach(function(ch){
        var fill=ch.flag||ch.door||null;
        var dy=ch.flag?u*0.07:ch.door?u*0.09:u*0.13; /* label card ke ANDAR */
        if(!overlayWillLabel(G,ch))
          labelPill(c,ch.label,ch.x*W,
            ch.y>0.68?ch.y*H-dy:Math.min(ch.y*H+dy,H-42),u,
            fill,fill?inkFor(fill):null);});
      if(G.finishChoices)G.finishChoices.forEach(function(ch){
        emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,u*0.17);});
      return;
    }
    if(S.phase==='rooms'||S.phase==='run'){
      /* mandir ke andar ke kamre */
      sky(c,W,H,'#3d2c5a','#6b4a8a');
      for(var i=0;i<3;i++){
        var rx=W*(0.06+i*0.32),rw=W*0.29;
        c.fillStyle=i===S.room?'#8a6bb5':'#5d4780';
        c.beginPath();c.roundRect(rx,H*0.16,rw,H*0.68,18);c.fill();
        c.strokeStyle='#c9a86a';c.lineWidth=5;c.stroke();
        emoji(c,['🍃','🦁','⭐'][i],rx+rw/2,H*0.3,u*0.13);
        /* darwaza */
        var dw=rw*0.34,dh=H*0.42,dx=rx+rw/2-dw/2,dy=gy-dh;
        c.fillStyle='#2c1e42';c.fillRect(dx,dy,dw,dh);
        var open=(i<S.room||(i===S.room&&S.phase==='run'))?1:(i===S.room?S.doorOpen:0);
        c.fillStyle='#a9743f';
        c.fillRect(dx,dy,dw*(1-open)*0.5,dh);c.fillRect(dx+dw-dw*(1-open)*0.5,dy,dw*(1-open)*0.5,dh);
        emoji(c,'🔥',rx+rw*0.14,H*0.52,u*0.08);emoji(c,'🔥',rx+rw*0.86,H*0.52,u*0.08);
      }
      c.fillStyle='#4a3566';c.fillRect(0,gy,W,H-gy);
      /* khazana sandook teesre kamre mein */
      var chx=W*0.865,chy=gy-u*0.07;
      if(S.chestOpen>0){var gl=c.createRadialGradient(chx,chy,4,chx,chy,u*0.3);
        gl.addColorStop(0,'rgba(255,230,120,.95)');gl.addColorStop(1,'rgba(255,230,120,0)');
        c.fillStyle=gl;c.beginPath();c.arc(chx,chy,u*0.3,0,7);c.fill();}
      emoji(c,S.chestOpen>0.5?'🎁':'🧰',chx,chy,u*0.17);
      if(S.chestOpen>0&&!S.carrying)emoji(c,tr.e,chx,chy-u*0.14*S.chestOpen,u*0.13);
      /* guard */
      if(!S.guardGone&&S.guardX<1.15){
        emoji(c,'💂',S.guardX*W,gy-u*0.14+Math.sin(t*4)*4,u*0.3);
        emoji(c,'🛡️',S.guardX*W+u*0.11,gy-u*0.1,u*0.13);
      }
      /* timer bar (soft) */
      c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.roundRect(W*0.2,H*0.05,W*0.6,14,7);c.fill();
      c.fillStyle='#ffd93d';c.beginPath();c.roundRect(W*0.2,H*0.05,W*0.6*S.timer,14,7);c.fill();
      emoji(c,'⏳',W*0.15,H*0.06,u*0.07);
    }else if(S.phase==='moat'){
      sky(c,W,H,'#7ecbff','#dff6ff');sun(c,W*0.15,H*0.2,u*0.05);
      hills(c,W,H,200,'#7ed491',H*0.4,H*0.12,26);
      emoji(c,'🏛️',W*0.9,H*0.34,u*0.34);
      c.fillStyle='#2ea8e0';c.fillRect(0,H*0.52,W,H*0.48);
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;
      for(var wv=0;wv<5;wv++){c.beginPath();
        for(var x=0;x<=W;x+=24)c.lineTo(x,H*(0.58+wv*0.09)+Math.sin(x*0.02+t*3+wv)*5);
        c.stroke();}
      /* dusri teamein peeche tairti hui */
      TEAMS.forEach(function(tm,i){
        if(S.team&&tm===S.team)return;
        var px=W*Math.max(0.1,Math.min(0.88,0.12+S.swimP*0.3+(i%2)*0.08));
        var py=H*Math.max(0.56,Math.min(0.8,0.58+((i*37)%3)*0.11));
        emoji(c,tm[1],px,py+Math.sin(t*4+i)*7,u*0.14);});
      S.splash.forEach(function(p){emoji(c,'💦',p.x*W,p.y*H,u*0.07);});
    }else{
      sky(c,W,H,'#8fd8ff','#e6f7ff');sun(c,W*0.15,H*0.2,u*0.05);
      cloud(c,W*0.18,H*0.12,u*0.09);cloud(c,W*0.55,H*0.08,u*0.07);
      hills(c,W,H,120,'#8fd0a8',H*0.68,H*0.14,26);
      emoji(c,'🏛️',W*0.86,H*0.42,u*0.4);
      c.fillStyle='#5cb87a';c.fillRect(0,gy,W,H-gy);
      tree(c,W*0.06,gy,u*0.36);
      if(S.phase==='steps'||S.phase==='games'){
        dada(c,W,H,W*0.2,H*0.42,u*0.42,G.talking&&S.story);
        /* seedhiyan */
        for(var st=0;st<4;st++){
          c.fillStyle=st<=S.step?'#ffd93d':'#c9b8a3';
          c.fillRect(W*(0.42+st*0.11),gy-H*0.05*(4-st),W*0.11,H*0.05*(4-st)+H*0.02);
        }
      }
    }
    /* choices scene ke andar */
    if(S.choices)S.choices.forEach(function(ch){
      var bounce=Math.sin(t*3+ch.x*9)*H*0.012;
      if(ch.flag){c.fillStyle=ch.flag;c.beginPath();
        c.roundRect(ch.x*W-u*0.085,ch.y*H-u*0.11,u*0.17,u*0.22,16);c.fill();
        c.strokeStyle='#fff';c.lineWidth=4;c.stroke();}
      if(ch.door){c.fillStyle=ch.door;c.beginPath();
        c.roundRect(ch.x*W-u*0.09,ch.y*H-u*0.14,u*0.18,u*0.28,12);c.fill();
        emoji(c,'⭐',ch.x*W,ch.y*H-u*0.05,u*0.09);}
      if(ch.big)bigChoice(c,ch,ch.x*W,ch.y*H+bounce,u);
      else if(ch.emoji)emoji(c,ch.emoji,ch.x*W,ch.y*H+bounce,u*(ch.size||0.17));
      var fill=ch.flag||ch.door||null;
      var dy=ch.flag?u*0.17:ch.door?u*0.2:u*0.13;
      if(!overlayWillLabel(G,ch))
        labelPill(c,ch.label,ch.x*W,
          ch.y>0.68?ch.y*H-dy:Math.min(ch.y*H+dy,H-42),u,
          fill,fill?inkFor(fill):null);
    });
    if(S.team&&S.phase!=='team'&&S.phase!=='rooms'&&S.phase!=='run')
      labelPill(c,S.team[1]+' '+S.team[0]+' टीम',Math.min(W*0.84,W-u*0.24),H*0.155,u,
        S.team[3],inkFor(S.team[3]));
    /* hero */
    if(S.walking)S.walk+=0.18;
    var hy=S.heroY*H-(S.jump?Math.sin(S.jump*Math.PI)*H*0.13:0);
    laddu(c,S.heroX*W,hy,u*0.23,S.phase==='moat'?t*7:S.walk,
      {walking:S.walking||S.phase==='moat',talk:G.talking,point:S.point,
       swim:S.phase==='moat',armUp:S.carrying});
    if(S.team)emoji(c,S.team[1],S.heroX*W-u*0.13,hy-u*0.2,u*0.1);
    if(S.pendant)emoji(c,'🏅',S.heroX*W,hy+u*0.05,u*0.1);
    if(S.carrying)emoji(c,tr.e,S.heroX*W,hy-u*0.3,u*0.14);
    if(G.finishChoices)G.finishChoices.forEach(function(ch){
      emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,u*0.17);});
  };
  function moveHero(x,y,dur,walk){
    var x0=S.heroX,y0=S.heroY;S.walking=!!walk;
    return G.animate(dur,function(p){
      S.heroX=x0+(x-x0)*p;S.heroY=y0+(y-y0)*p;
    }).then(function(){S.walking=false;});
  }
  function jump(){return G.animate(600,function(p){S.jump=p;}).then(function(){S.jump=0;});}
  async function run(){
    S.heroX=0.5;S.heroY=0.72;S.point=true;
    G.introPhase(true);await G.say('ख़ज़ाना मंदिर! मैं लड़्डू! पहले टीम चुनो!');G.introPhase(false);
    var tChoices=TEAMS.map(function(tm,i){
      return {id:tm[0],label:tm[0]+' टीम',emoji:tm[1],flag:tm[3],sceneLabel:true,size:0.15,
        x:0.24+(i%3)*0.26,y:0.25+((i/3)|0)*0.24,r:0.15,right:true,keys:[tm[0],tm[2]]};});
    S.choices=tChoices;
    var tc=await G.ask(tChoices,'कौन सी टीम? रंग बोलो — लाल, नीली, पीली, हरी, बैंगनी, गुलाबी! या टीम छुओ!');
    if(!G.alive)return;
    S.team=TEAMS.filter(function(tm){return tm[0]===tc.id;})[0];S.choices=null;
    celebrate(G,tc.x,tc.y);await jump();
    await G.say('वाह! '+S.team[0]+' टीम! '+S.team[2]+' टीम! चलो, पहले पानी की खाई तैरकर पार करो!');
    /* ---- moat: tairo tap/bolkar ---- */
    S.phase='moat';S.heroX=0.12;S.heroY=0.66;S.swimP=0;
    var swimHot={id:'swim',label:'तैरो',emoji:'🏊',x:0.12,y:0.66,r:0.16};
    await G.tapAction(swimHot,
      ['तैरो','तैर','tai-ro','swim','चलो'],4,
      'मुझे छुओ या बोलो — तैरो! तैरो! मंदिर तक तैरना है!',
      function(n){
        S.swimP=n/4;
        var x0=S.heroX;
        swimHot.x=0.12+n*0.17; /* chhune ka ghera hero ke saath */
        G.animate(700,function(p){S.heroX=x0+(0.12+n*0.17-x0)*p;});
        S.splash.push({x:S.heroX,y:0.72});
        setTimeout(function(){S.splash.shift();},900);
        if(window.SFX)SFX.pop();
      });
    if(!G.alive)return;
    await G.wait(800);celebrate(G,0.8,0.5);
    await G.say('शाबाश! खाई पार! तुम सबसे आगे हो!');
    /* ---- kahani + seedhiyan ---- */
    S.phase='steps';S.story=true;S.heroX=0.47;S.heroY=0.66;S.step=0;
    await G.say('पत्थर दादा कहानी सुनाएँगे, ध्यान से सुनो!',1.15);
    await G.say('मैं पत्थर दादा हूँ। बहुत पहले '+tr.friendName+' ने '+tr.name+
      ' छुपाया था — '+tr.placeName+'। जो बच्चा ध्यान से सुनेगा, वही ख़ज़ाना पाएगा!',0.7);
    S.story=false;
    var qs=[
      {q:'बताओ, ख़ज़ाना क्या है? बोलो या छुओ!',
       opts:[{e:tr.e,label:tr.name,keys:[tr.name.split(' ').pop()]},
             {e:'🍎',label:'सेब',keys:['सेब']},{e:'🎈',label:'गुब्बारा',keys:['गुब्बारा']}],
       why:'कहानी में ख़ज़ाना '+tr.name+' था। बोलो — '+tr.name+'!',
       why1:'कहानी में दादा ने ख़ज़ाने का नाम बताया था, याद करो।'},
      {q:'ख़ज़ाना किसने छुपाया था?',
       opts:[{e:tr.friend,label:tr.friendName,keys:[tr.friendName]},
             {e:'🐶',label:'कुत्ता',keys:['कुत्ता']},{e:'🐸',label:'मेंढक',keys:['मेंढक']}],
       why:tr.friendName+' ने छुपाया था। बोलो — '+tr.friendName+'!',
       why1:'कहानी में बताया था कि ख़ज़ाना किसने छुपाया था, याद करो।'},
      {q:'ख़ज़ाना कहाँ छुपा है?',
       opts:[{e:tr.place,label:tr.placeName,keys:[tr.placeName.split(' ')[0]]},
             {e:'🌊',label:'समुद्र में',keys:['समुद्र']},{e:'☁️',label:'बादल पर',keys:['बादल']}],
       why:'ख़ज़ाना '+tr.placeName+' है। बोलो — '+tr.placeName+'!',
       why1:'कहानी में बताया था कि ख़ज़ाना कहाँ छुपा था, याद करो।'}
    ];
    for(var qi=0;qi<qs.length;qi++){
      var q=qs[qi];
      var choices=shuffle(q.opts).map(function(o,i){
        return {id:o.label,label:o.label,emoji:o.e,size:0.16,
          x:0.55+i*0.17,y:0.34,r:0.12,right:o===q.opts[0],keys:o.keys,
          why:'ये '+o.label+' है, पर '+q.why1};});
      S.choices=choices;S.point=true;
      var ans=await G.ask(choices,q.q,{hintSay:'इशारा! '+q.why});
      if(!G.alive)return;
      S.choices=null;celebrate(G,ans.x,ans.y);
      S.step=qi+1;
      await moveHero(0.47+(qi+1)*0.11,0.66-(qi+1)*0.045,700,true);
      await G.say('सही! एक सीढ़ी उतर गए! शाबाश!');
    }
    /* ---- 3 temple games ---- */
    S.phase='games';
    await G.say('अब तीन खेल! तीनों जीतो, तो जीवन का तमग़ा मिलेगा!');
    var doorCol=rnd(COLORS);
    var dChoices=shuffle([doorCol].concat(pick(COLORS.filter(function(x){return x!==doorCol;}),2)))
      .map(function(col,i){return {id:col[0],label:col[0]+' दरवाज़ा',door:col[1],sceneLabel:true,
        x:0.52+i*0.17,y:0.42,r:0.12,right:col===doorCol,keys:[col[0],col[2]],
        why:'ये '+col[0]+' दरवाज़ा है, पर सही दरवाज़ा उसी रंग का है जो मैंने बोला था। रंग याद करो!'};});
    S.choices=dChoices;
    var dAns=await G.ask(dChoices,'पहला खेल! '+doorCol[0]+' दरवाज़ा छुओ! या बोलो — '+doorCol[0]+'!');
    if(!G.alive)return;S.choices=null;celebrate(G,dAns.x,dAns.y);await jump();
    await G.say('पहला खेल जीत गए!');
    var nD=2+((Math.random()*3)|0);
    var gChoices=shuffle([nD,nD+1,Math.max(1,nD-1)]).map(function(n,i){
      return {id:String(n),label:numHi(n)+' हीरे',emoji:'💎'.repeat(n),size:0.11,
        x:0.56+i*0.18,y:0.36,r:0.13,right:n===nD,keys:[numHi(n),String(n)],
        why:'तुमने '+numHi(n)+' हीरे चुने। चमकते हीरों को एक-एक करके धीरे-धीरे गिनो, फिर उतने ही हीरे चुनो!'};});
    S.choices=gChoices;
    var gAns=await G.ask(gChoices,'दूसरा खेल! गिनो, कितने हीरे चमक रहे हैं? बोलो, या उतने हीरे छुओ!');
    if(!G.alive)return;S.choices=null;celebrate(G,gAns.x,gAns.y);await jump();
    await G.say('दूसरा खेल भी जीत गए! '+numHi(nD)+' हीरे!');
    var hChoices=shuffle([
      {e:'🧼',label:'हाथ धोना',keys:['हाथ धो','साबुन'],right:true},
      {e:'🍬',label:'टॉफ़ी खाना',keys:['टॉफ़ी'],right:false},
      {e:'📺',label:'टीवी देखना',keys:['टीवी'],right:false}]).map(function(o,i){
      return {id:o.label,label:o.label,emoji:o.e,size:0.16,x:0.56+i*0.17,y:0.36,r:0.12,
        right:o.right,keys:o.keys,
        why:'खाना खाने से पहले गंदगी साफ़ करनी चाहिए, नहीं तो बीमारी होती है। सोचो, गंदगी कैसे साफ़ होगी?'};});
    S.choices=hChoices;
    var hAns=await G.ask(hChoices,'तीसरा खेल! खाना खाने से पहले क्या करना चाहिए? बोलो या छुओ!');
    if(!G.alive)return;S.choices=null;celebrate(G,hAns.x,hAns.y);
    S.pendant=true;await jump();
    await G.say('तीनों खेल जीत गए! ये लो जीवन का तमग़ा! अब मंदिर के अंदर चलो, ख़ज़ाना ढूँढो!');
    /* ---- temple run: kamre ---- */
    S.phase='rooms';S.room=0;G.setProgress(0,3,'🏛️');S.heroX=0.1;S.heroY=0.72;S.doorOpen=0;S.timer=1;
    var timerInt=setInterval(function(){
      if(!G.alive){clearInterval(timerInt);return;}
      S.timer-=0.004; if(S.timer<=0){S.timer=1;
        G.say('कोई बात नहीं! पत्थर दादा ने और समय दिया!',0.7);}
    },200);
    var roomNames=['पत्तों वाला कमरा','शेर वाला कमरा','तारे वाला कमरा'];
    for(var room=0;room<3;room++){
      S.room=room;S.doorOpen=0;G.setProgress(room,3,'🏛️');
      await moveHero(0.2+room*0.32,0.72,1500,true);
      await G.say(roomNames[room]+'! दरवाज़ा खोलने के लिए दरवाज़ा छुओ, या बोलो — खुलो!');
      await G.tapAction({id:'door',label:'खुलो',emoji:'🚪',x:0.2+room*0.32,y:0.55,r:0.15},
        ['खुलो','खुल','khulo','open'],1,null,
        function(){G.animate(800,function(p){S.doorOpen=p;});if(window.SFX)SFX.ding();});
      if(!G.alive){clearInterval(timerInt);return;}
      await G.wait(850);
      if(room===1){
        /* guard aata hai */
        S.guardX=1.15;
        await G.animate(900,function(p){S.guardX=1.15-p*0.32;});
        await G.say('अरे! पहरेदार आ गया! डरो मत, वो दोस्त है। उसे तमग़ा दो — तमग़ा छुओ, या बोलो — तमग़ा लो!');
        await G.tapAction({id:'pendant',label:'तमग़ा लो',emoji:'🏅',x:S.heroX,y:0.72,r:0.16},
          ['तमग़ा','tamga','लो'],1,null,function(){});
        if(!G.alive){clearInterval(timerInt);return;}
        S.pendant=false;celebrate(G,S.guardX,0.55);
        await G.say('पहरेदार खुश हो गया! उसने रास्ता दे दिया!');
        await G.animate(800,function(p){S.guardX=0.83+p*0.35;});
        S.guardGone=true;
      }
    }
    /* khazana */
    await moveHero(0.78,0.72,1200,true);
    await G.say('देखो! ख़ज़ाने का संदूक! संदूक छुओ, या बोलो — खुलो!');
    await G.tapAction({id:'chest',label:'खुलो',emoji:'🎁',x:0.865,y:0.72,r:0.15},
      ['खुलो','खुल','khazana','ख़ज़ाना'],1,null,
      function(){G.animate(900,function(p){S.chestOpen=p;});});
    if(!G.alive){clearInterval(timerInt);return;}
    await G.wait(950);celebrate(G,0.86,0.55);
    S.carrying=true;
    await G.say('मिल गया! '+tr.name+'! अब दौड़कर बाहर निकलो! बोलो — दौड़ो दौड़ो!');
    S.phase='run';
    await G.tapAction({id:'run',label:'दौड़ो',emoji:'🏃',x:0.78,y:0.72,r:0.18},
      ['दौड़ो','दौड़','daudo','चलो'],3,null,
      function(n){var x0=S.heroX;
        G.animate(650,function(p){S.heroX=x0+(0.78-n*0.22-x0)*p;S.walk+=0.3;});});
    clearInterval(timerInt);
    if(!G.alive)return;
    await G.wait(700);
    S.phase='games';S.heroX=0.5;S.heroY=0.7;celebrate(G,0.5,0.35);
    await finishScreen(G,'temple','हुर्रे! '+S.team[0]+' टीम ने '+tr.name+
      ' जीत लिया! तुम ख़ज़ाना हीरो हो!','peak-yaad');
  }
  run().catch(function(){});
}

/* ================= GAME 3: HANSI KILA ================= */
var CROWD_COLORS=['#ff5e62','#ffd93d','#4da3ff','#6bcb77','#b388ff','#ff8fab','#ffa94d'];
function gameCastle(stage){
  var G=makeScene(stage,'castle');
  var S={phase:'rally',crowd:100,heroX:0.5,heroY:0.7,walk:0,walking:false,
    climbP:0,choices:null,point:false,jump:0,tilt:0,duck:false,ball:null,
    cartX:0.15,shield:0,flag:0,replay:0,splashAt:null,stoneHop:null,countBigUntil:0};G.debugState=S;
  function groundY(H){return H*0.85;}
  function drawCrowd(c,W,H,t,n,baseY,spread){
    /* khiladi sadak ke dono kinaro ki kataar mein, beech raasta
       khaali — character ke raaste par kaaleen nahi */
    for(var i=0;i<n;i++){
      var side=i%2,idx=Math.floor(i/2),col=idx%3,row=Math.floor(idx/3);
      var x=W*(side?0.955-col*0.06:0.045+col*0.06)+Math.sin(t*7+i)*3;
      var y=baseY-row*H*0.034+Math.sin(i*3.1)*2;
      var sc=Math.min(W,H)*0.036*Math.max(0.55,1-row*0.028);
      miniKid(c,x,y,sc,CROWD_COLORS[i%CROWD_COLORS.length],t*6+i*0.7);
    }
    return Math.ceil(n/6);
  }
  G.draw=function(c,W,H,t){
    var gy=groundY(H),u=Math.min(W,H);
    if(G.three){
      S.talking=G.talking;G.three.render(S,t);
      /* ginti chhoti kinara-patti mein; beech banner dialog ki
         wahi baat dohraata tha, isliye band */
      labelPill(c,'👥 '+S.crowd+' खिलाड़ी',Math.max(u*0.24,W*0.17),H*0.155,u,
        'rgba(255,255,255,.95)','#b23c17',u*0.48);
      if(performance.now()<S.countBigUntil){
        c.fillStyle='rgba(255,217,61,.95)';c.beginPath();c.arc(W*0.5,H*0.34,u*0.17,0,7);c.fill();
        c.fillStyle='#7a3b00';c.font='900 '+Math.round(u*0.16)+'px sans-serif';
        c.fillText(String(S.crowd),W*0.5,H*0.34);
      }
      /* ant mein trophy + number-1 manch 3D overlay mein bhi */
      if(S.phase==='winner')drawPodium(c,W,H);
      if(G.finishChoices)G.finishChoices.forEach(function(ch){
        emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,u*0.17);});
      return;
    }
    sky(c,W,H,'#7ecbff','#e8f9ff');sun(c,W*0.85,H*0.2,u*0.05); /* ginti-patti/banner se kata nahi */
    cloud(c,W*0.35,H*0.1,u*0.08);cloud(c,W*0.7,H*0.07,u*0.065);
    hills(c,W,H,300,'#8fd0a8',H*0.66,H*0.13,26);
    /* kila peeche hamesha */
    emoji(c,'🏰',W*0.84,H*0.4,u*0.32);
    if(S.flag>0){c.strokeStyle='#8a5a2b';c.lineWidth=5;
      c.beginPath();c.moveTo(W*0.84,H*0.4-u*0.16);c.lineTo(W*0.84,H*0.4-u*0.16-H*0.16*S.flag);c.stroke();
      c.fillStyle='#ff3b30';c.beginPath();
      var fy=H*0.4-u*0.16-H*0.16*S.flag;
      c.moveTo(W*0.84,fy);c.lineTo(W*0.84+u*0.14,fy+H*0.035);c.lineTo(W*0.84,fy+H*0.07);c.closePath();c.fill();}
    c.fillStyle='#66bb4d';c.fillRect(0,gy,W,H-gy);
    if(S.phase==='rally'){
      drawCrowd(c,W,H,t,S.crowd,H*0.8,0.88);
    }else if(S.phase==='wall'){
      drawCrowd(c,W,H,t,S.crowd,H*0.82,0.4);
      /* unchi diwaar */
      c.fillStyle='#c97b4a';c.fillRect(W*0.58,H*0.2,W*0.16,gy-H*0.2);
      c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=3;
      for(var by=H*0.2;by<gy;by+=H*0.07){c.beginPath();c.moveTo(W*0.58,by);c.lineTo(W*0.74,by);c.stroke();}
      for(var bx=W*0.58;bx<W*0.74;bx+=W*0.04){c.beginPath();c.moveTo(bx,H*0.2);c.lineTo(bx,gy);c.stroke();}
      emoji(c,'🚩',W*0.66,H*0.16,u*0.1);
    }else if(S.phase==='stones'){
      c.fillStyle='#2ea8e0';c.fillRect(0,H*0.58,W,H*0.42);
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;
      for(var wv=0;wv<3;wv++){c.beginPath();
        for(var x=0;x<=W;x+=24)c.lineTo(x,H*(0.66+wv*0.1)+Math.sin(x*0.02+t*3+wv)*5);c.stroke();}
      drawCrowd(c,W,H,t,S.crowd,H*0.56,0.5);
    }else if(S.phase==='doors'){
      drawCrowd(c,W,H,t,S.crowd,H*0.82,0.36);
      c.fillStyle='#b08968';c.fillRect(W*0.44,H*0.18,W*0.52,gy-H*0.18);
      emoji(c,'🌀',W*0.7,H*0.26,u*0.12);
    }else if(S.phase==='bridge'){
      c.fillStyle='#2ea8e0';c.fillRect(0,H*0.72,W,H*0.28);
      c.fillStyle='#a9743f';c.fillRect(W*0.08,H*0.66,W*0.84,H*0.045);
      for(var px=0.12;px<0.9;px+=0.13)c.fillRect(W*px,H*0.7,W*0.025,H*0.16);
      drawCrowd(c,W,H,t,S.crowd,H*0.64,0.3);
      if(S.ball)emoji(c,'⚽',S.ball.x*W,S.ball.y*H,u*0.13);
    }else if(S.phase==='hill'){
      c.fillStyle='#8a6bb5';c.beginPath();
      c.moveTo(W*0.3,gy);c.quadraticCurveTo(W*0.55,H*0.18,W*0.8,gy);c.closePath();c.fill();
      c.fillStyle='rgba(255,255,255,.5)';c.beginPath();
      c.moveTo(W*0.47,H*0.34);c.quadraticCurveTo(W*0.55,H*0.18,W*0.63,H*0.34);
      c.quadraticCurveTo(W*0.55,H*0.42,W*0.47,H*0.34);c.fill();
      emoji(c,'🫧',W*0.45,H*0.5,u*0.09);emoji(c,'🫧',W*0.66,H*0.55,u*0.11);
      drawCrowd(c,W,H,t,S.crowd,H*0.82,0.26);
    }else if(S.phase==='cart'){
      c.fillStyle='#e8c98a';c.fillRect(0,H*0.74,W,H*0.11);
      drawCrowd(c,W,H,t,14,H*0.72,0.34);
      emoji(c,'💂',W*0.82,H*0.6,u*0.24);
      if(S.ball)emoji(c,'🎾',S.ball.x*W,S.ball.y*H,u*0.1);
      if(S.shield>0){c.strokeStyle='rgba(80,180,255,.9)';c.lineWidth=7;
        c.beginPath();c.arc(S.cartX*W,H*0.62,u*0.2,-1.2,1.2);c.stroke();}
      emoji(c,'🛒',S.cartX*W,H*0.72,u*0.22);
      emoji(c,'🎯',S.cartX*W+u*0.1,H*0.6,u*0.1);
    }else if(S.phase==='winner'){
      /* vijeta manch: poori bheed (14) + number-1 ka manch + trophy */
      drawCrowd(c,W,H,t,14,H*0.84,0.88);
      drawPodium(c,W,H);
    }
    if(S.choices)S.choices.forEach(function(ch){
      var bounce=Math.sin(t*3+ch.x*9)*H*0.01;
      if(ch.stone){c.fillStyle=ch.right?'#ffd93d':'#9a938c';
        c.beginPath();c.ellipse(ch.x*W,ch.y*H,u*0.11,u*0.055,0,0,7);c.fill();
        if(ch.right)emoji(c,'✨',ch.x*W,ch.y*H-u*0.08,u*0.08);}
      else if(ch.door){c.fillStyle=ch.door;c.beginPath();
        c.roundRect(ch.x*W-u*0.085,ch.y*H-u*0.16,u*0.17,u*0.32,12);c.fill();
        if(ch.big)bigChoice(c,ch,ch.x*W,ch.y*H,u);
        else emoji(c,'❓',ch.x*W,ch.y*H,u*0.09);}
      else if(ch.big)bigChoice(c,ch,ch.x*W,ch.y*H+bounce,u);
      else if(ch.emoji)emoji(c,ch.emoji,ch.x*W,ch.y*H+bounce,u*(ch.size||0.16));
    });
    /* ginti hamesha dikhe — kinara-patti, beech banner nahi */
    labelPill(c,'👥 '+S.crowd+' खिलाड़ी',Math.max(u*0.24,W*0.17),H*0.155,u,
      'rgba(255,255,255,.95)','#b23c17',u*0.48);
    if(performance.now()<S.countBigUntil){
      c.fillStyle='rgba(255,217,61,.95)';c.beginPath();c.arc(W*0.5,H*0.34,u*0.17,0,7);c.fill();
      c.fillStyle='#7a3b00';c.font='900 '+Math.round(u*0.16)+'px sans-serif';
      c.fillText(String(S.crowd),W*0.5,H*0.34);
    }
    if(S.splashAt)emoji(c,'💦',S.splashAt.x*W,S.splashAt.y*H,u*0.16);
    if(S.replay>0){emoji(c,'⏪',W*0.5,H*0.16,u*0.12);
      emoji(c,'😆',W*0.58,H*0.16,u*0.1);}
    /* hero */
    if(S.walking)S.walk+=0.2;
    var hy=S.heroY*H-(S.jump?Math.sin(S.jump*Math.PI)*H*0.15:0);
    laddu(c,S.heroX*W,hy,u*0.22,S.walk,
      {walking:S.walking,talk:G.talking,point:S.point,tilt:S.tilt,duck:S.duck,
       climb:S.phase==='wall'&&S.climbP>0&&S.climbP<1,armUp:S.phase==='rally'||S.flag>0});
    if(G.finishChoices)G.finishChoices.forEach(function(ch){
      emoji(c,ch.id==='again'?'🔁':'🏡',ch.x*W,ch.y*H+Math.sin(t*3)*6,u*0.17);});
  };
  function moveHero(x,y,dur){
    var x0=S.heroX,y0=S.heroY;S.walking=true;
    return G.animate(dur,function(p){S.heroX=x0+(x-x0)*p;S.heroY=y0+(y-y0)*p;})
      .then(function(){S.walking=false;});
  }
  function jump(){return G.animate(620,function(p){S.jump=p;}).then(function(){S.jump=0;});}
  async function announce(left){
    S.crowd=left;S.countBigUntil=performance.now()+4200;
    await G.say('अब सिर्फ़ '+numHi(left)+' खिलाड़ी बचे! पर तुम अभी भी खेल में हो! शाबाश!');
  }
  async function replay(){
    S.replay=1;
    await G.say('फिर से देखो! धीरे धीरे! हा हा हा! कितना मज़ा आया!');
    S.replay=0;
  }
  async function run(){
    S.heroX=0.5;S.heroY=0.52;S.point=true;
    G.introPhase(true);await G.say('हँसी किला! सौ खिलाड़ी! मैं कप्तान लड़्डू! हुर्रे!');G.introPhase(false);
    await jump();celebrate(G,0.5,0.3);
    /* 1 diwaar */
    S.phase='wall';G.setProgress(0,6,'🏰');S.crowd=100;S.heroX=0.52;S.heroY=0.72;S.climbP=0;
    await G.say('पहला खेल! ऊँची दीवार चढ़नी है! मुझे छुओ या बोलो — चढ़ो! चढ़ो!');
    await G.tapAction({id:'climb',label:'चढ़ो',emoji:'🧗',x:0.56,y:0.6,r:0.18},
      ['चढ़ो','चढ़','chadho','ऊपर'],4,null,function(n){
        S.climbP=n/4;
        var y0=S.heroY,x0=S.heroX;
        G.animate(650,function(p){
          S.heroX=x0+(0.63-x0)*p;
          S.heroY=y0+((0.72-n*0.13)-y0)*p;
          S.walk+=0.25;});
        if(n===2)setTimeout(function(){ /* comic fisalna */
          G.say('अरे! फिसल गए! हा हा! कोई बात नहीं, फिर चढ़ो!');},700);
        if(window.SFX)SFX.pop();
      });
    if(!G.alive)return;
    await G.wait(700);await moveHero(0.8,0.72,1100);
    celebrate(G,0.8,0.4);await replay();await announce(72);
    /* 2 patthar */
    S.phase='stones';G.setProgress(1,6,'🏰');S.heroX=0.14;S.heroY=0.56;
    await G.say('दूसरा खेल! नदी के पत्थरों पर कूदना है! चमकता मज़बूत पत्थर चुनो! बोलो — चमकता पत्थर! या उसे छुओ!');
    for(var hop=0;hop<2;hop++){
      var rightI=(Math.random()*3)|0;
      var sChoices=[0,1,2].map(function(i){
        return {id:i===rightI?'चमकता पत्थर':'पत्थर',label:'पत्थर',
          stone:true,x:0.34+i*0.24,y:0.62,r:0.11,right:i===rightI,
          keys:i===rightI?['चमकता','चमक','मज़बूत']:['सादा'],
          why:'वो पत्थर हिलता है, छपाक हो जाएगा! मज़बूत पत्थर चमकता है, ध्यान से देखो!'};});
      S.choices=sChoices;
      var sAns=await G.ask(sChoices,hop===0?'कौन सा पत्थर मज़बूत है?':'एक और कूद! चमकता पत्थर कौन सा है?',
        {onWrong:function(c){S.splashAt={x:c.x,y:c.y};
          setTimeout(function(){S.splashAt=null;},1400);
          G.say('छपाक! हा हा!');}});
      if(!G.alive)return;
      S.choices=null;
      var hx=S.heroX,hy2=S.heroY;
      G.animate(620,function(p){S.jump=p;
        S.heroX=hx+(sAns.x-hx)*p;S.heroY=hy2+((sAns.y-0.1)-hy2)*p;})
        .then(function(){S.jump=0;});
      await G.wait(700);celebrate(G,sAns.x,sAns.y-0.1);
      await G.say('शाबाश! कूद गए!');
    }
    await moveHero(0.88,0.56,900);await replay();await announce(54);
    /* 3 bhul-bhulaiya darwaza */
    S.phase='doors';G.setProgress(2,6,'🏰');S.heroX=0.3;S.heroY=0.72;
    var doorCol=rnd(COLORS);
    await G.say('तीसरा खेल! भूल-भुलैया! सही दरवाज़ा '+doorCol[0]+' है! बोलो — '+doorCol[0]+'! या दरवाज़ा छुओ!');
    var dChoices=shuffle([doorCol].concat(pick(COLORS.filter(function(x){return x!==doorCol;}),2)))
      .map(function(col,i){return {id:col[0],label:col[0]+' दरवाज़ा',door:col[1],
        x:0.52+i*0.17,y:0.55,r:0.12,right:col===doorCol,keys:[col[0],col[2]],
        why:'ठक! ये दीवार है! सही दरवाज़ा उसी रंग का है जो मैंने बोला था। रंग याद करो!'};});
    S.choices=dChoices;
    var dAns=await G.ask(dChoices,'कौन सा दरवाज़ा खोलें?',
      {onWrong:function(){if(window.SFX)SFX.pop();}});
    if(!G.alive)return;
    S.choices=null;celebrate(G,dAns.x,dAns.y);
    await moveHero(dAns.x,0.72,1100);
    await G.say('शाबाश! रास्ता मिल गया!');await replay();await announce(38);
    /* 4 pul par gend */
    S.phase='bridge';G.setProgress(3,6,'🏰');S.heroX=0.3;S.heroY=0.56;
    await G.say('चौथा खेल! पुल पर गेंद आएगी! गेंद ऊपर से आए तो झुको, नीचे से आए तो कूदो!');
    for(var rd=0;rd<2;rd++){
      var high=rd===0;
      /* gend jawab milne tak aati rehti hai, beech hawa mein jamti nahi */
      S.ball={x:0.92,y:high?0.42:0.62,baseY:high?0.42:0.62,
        fromX:0.92,toX:0.4,started:performance.now()};
      var bChoices=[
        {id:'झुको',label:'झुको',emoji:'🙇',size:0.15,x:0.62,y:0.3,r:0.12,right:high,
         keys:['झुको','झुक','jhuko'],why:high?'गेंद सिर की ऊँचाई से आ रही है — नीचे होने से गेंद ऊपर से निकल जाएगी!':'गेंद पैरों की ओर आ रही है — ऊपर उछलने से गेंद नीचे से निकल जाएगी!'},
        {id:'कूदो',label:'कूदो',emoji:'🤸',size:0.15,x:0.8,y:0.3,r:0.12,right:!high,
         keys:['कूदो','कूद','kudo'],why:high?'गेंद सिर की ऊँचाई से आ रही है — नीचे होने से गेंद ऊपर से निकल जाएगी!':'गेंद पैरों की ओर आ रही है — ऊपर उछलने से गेंद नीचे से निकल जाएगी!'}];
      S.choices=bChoices;
      var bAns=await G.ask(bChoices,high?'गेंद ऊपर से आ रही है! क्या करें?':'गेंद नीचे से आ रही है! क्या करें?');
      if(!G.alive)return;
      S.choices=null;
      if(high){S.duck=true;await G.wait(800);S.duck=false;}
      else await jump();
      S.ball=null;celebrate(G,S.heroX,0.4);
      await G.say('शाबाश! गेंद निकल गई!');
    }
    await moveHero(0.72,0.56,1100);await replay();await announce(24);
    /* 5 fislan pahadi */
    S.phase='hill';G.setProgress(4,6,'🏰');S.heroX=0.55;S.heroY=0.36;S.tilt=0.35;
    await G.say('पाँचवाँ खेल! फिसलन पहाड़ी! मैं दायीं ओर झुक रहा हूँ! संतुलन के लिए बायाँ बोलो, या बायाँ तीर छुओ!');
    var balChoices=[
      {id:'बायाँ',label:'बायाँ',emoji:'⬅️',size:0.15,x:0.3,y:0.32,r:0.12,right:true,
       keys:['बायाँ','बाएं','बाएँ','left'],why:'मैं दायीं ओर झुक रहा हूँ — संतुलन के लिए उल्टी ओर झुकना है!'},
      {id:'दायाँ',label:'दायाँ',emoji:'➡️',size:0.15,x:0.8,y:0.32,r:0.12,right:false,
       keys:['दायाँ','दाएं','दाएँ','right'],why:'मैं दायीं ओर झुक रहा हूँ — संतुलन के लिए उल्टी ओर झुकना है!'}];
    S.choices=balChoices;
    var balAns=await G.ask(balChoices,'किस ओर झुकूँ?');
    if(!G.alive)return;
    S.choices=null;
    await G.animate(700,function(p){S.tilt=0.35*(1-p);});
    celebrate(G,0.55,0.3);
    await G.say('संतुलन बन गया! अब फिसलकर नीचे! वीईईई!');
    await moveHero(0.82,0.72,1300);await jump();
    await replay();await announce(14);
    /* final showdown gaadi */
    S.phase='cart';G.setProgress(5,6,'🏰');S.heroX=0.15;S.heroY=0.56;S.cartX=0.15;
    await G.say('आख़िरी खेल! गाड़ी दौड़! पहरेदार गेंद फेंकेगा, निशाना बचाना है! मुझे छुओ या बोलो — ढाल!');
    for(var shot=0;shot<3;shot++){
      S.ball={x:0.8,y:0.58,baseY:0.58,fromX:0.8,toX:S.cartX+0.14,
        started:performance.now()};
      await G.tapAction({id:'shield',label:'ढाल',emoji:'🛡️',x:S.cartX+0.05,y:0.6,r:0.18},
        ['ढाल','dhaal','बचाओ'],1,
        shot===0?(micListening()?'गेंद आ रही है! ढाल बोलो, या ढाल छुओ!'
          :'गेंद आ रही है! ढाल छुओ!'):null,
        function(){S.shield=1;celebrate(G,S.cartX+0.1,0.55);
          setTimeout(function(){S.shield=0;S.ball=null;},700);});
      if(!G.alive)return;
      var cx0=S.cartX;
      await G.animate(800,function(p){S.cartX=cx0+0.16*p;S.heroX=S.cartX;});
      await G.say('शाबाश! निशाना बच गया! गाड़ी आगे बढ़ी!');
    }
    S.ball=null;
    await G.animate(1000,function(p){S.flag=p;});
    /* ant: winner + poori ginti, sirf 'jeet liya' nahi */
    S.phase='winner';S.crowd=1;S.countBigUntil=0;
    celebrate(G,0.5,0.3);S.heroX=0.5;S.heroY=0.5;S.point=false;await jump();
    await finishScreen(G,'castle',
      'हुर्रे! विजेता तुम हो! 🏆 सौ खिलाड़ी शुरू हुए थे — फिर बहत्तर, चौवन, '+
      'अड़तीस, चौबीस, चौदह बचे, और आख़िर में सिर्फ़ एक — तुम! नंबर एक! '+
      'झंडा लग गया, हँसी किला जीत लिया!','castle');
  }
  run().catch(function(){});
}

/* ================= HOME: ek screen, no scroll ================= */
function homeScreen(stage){
  stage.innerHTML='';
  var wrap=el('div','sg-home');
  var hero=el('div','sg-home-hero');
  var img=el('img');img.src='assets/pixar/pose-wave.webp';img.alt='';
  img.onclick=function(){Speech.say(micListening()
    ?'नमस्ते दोस्त! मैं लड़्डू! क्या खेलेंगे? बोलो — यात्रा, ख़ज़ाना मंदिर, या हँसी किला!'
    :'नमस्ते दोस्त! मैं लड़्डू! क्या खेलेंगे? तस्वीर छुओ!');};
  var earBtn=el('button','sg-ear','🎤✕');earBtn.title=micStatusHi();
  function syncEar(){
    var s=micState();
    earBtn.textContent=s==='listening'?'👂🎤✓':s==='asking'?'🎤…':'🎤✕';
    earBtn.title=micStatusHi();
    earBtn.classList.toggle('mic-on',s==='listening');
    earBtn.classList.toggle('mic-off',s!=='listening');
  }
  syncEar();
  var earWatch=setInterval(function(){
    if(!document.body.contains(wrap)){clearInterval(earWatch);return;}
    syncEar();
  },700);
  earBtn.onclick=function(){
    if(!micEnabled()){Speech.say('माइक बड़ों की सेटिंग से बंद है। तस्वीर छूकर खेलो!');return;}
    if(window.VoiceFirst)VoiceFirst.start(true);
    syncEar();
    Speech.say(micListening()
      ?'माइक चालू है, सच में सुन रहा हूँ! बोलो, या तस्वीर छुओ!'
      :'माइक की इजाज़त माँग रहा हूँ, Allow दबाओ। अभी सुन नहीं रहा, तब तक तस्वीर छुओ!');
  };
  hero.append(img,earBtn);
  var big=el('div','sg-big3');
  [['🗺️','लड़्डू की यात्रा','peakAdventure','linear-gradient(160deg,rgba(249,83,198,.78),rgba(185,29,115,.78))','यात्रा! चलो चलो!'],
   ['🏛️','ख़ज़ाना मंदिर','temple','linear-gradient(160deg,rgba(247,151,30,.78),rgba(211,84,0,.78))','ख़ज़ाना मंदिर! चलो ख़ज़ाना ढूँढें!'],
   ['🏰','हँसी किला','castle','linear-gradient(160deg,rgba(17,153,142,.78),rgba(24,90,157,.78))','हँसी किला! सौ खिलाड़ी, किला जीतेंगे!']
  ].forEach(function(g){
    var b=el('button','sg-card');
    b.style.background=g[3];
    b.innerHTML='<span class="sg-ico">'+g[0]+'</span><span class="sg-name">'+g[1]+'</span>';
    b.onclick=function(){if(window.SFX)SFX.ding();Speech.say(g[4]);
      setTimeout(function(){App.nav(g[2]);},900);};
    big.append(b);
  });
  var small=el('div','sg-small');
  var parentBtn=el('button','sg-tile','👨‍👩‍👧');parentBtn.style.background='#8e6cc8';
  parentBtn.title='Bado ke liye';
  parentBtn.onclick=function(){App.nav('parents');};
  small.append(parentBtn);
  var ver=el('div','sg-ver',(window.LADDU_VERSION_LABEL||'✨ नया'));
  wrap.append(hero,big,small,ver);
  stage.append(wrap);
  try{
    if(window.Scene3D){
      var bg=Scene3D.create(wrap,'home');
      if(bg){
        var t0=performance.now();
        (function loop(now){
          if(!document.body.contains(wrap)){bg.destroy();return;}
          var tt=(now-t0)/1000;
          bg.render({heroX:0.5,heroY:0.72,walking:true,walk:tt*7,point:false,
            talking:false,cam:tt*160},tt);
          requestAnimationFrame(loop);
        })(t0);
      }
    }
  }catch(e){}
  setTimeout(function(){
    if(document.body.contains(wrap))
      Speech.say(micListening()
        ?'क्या खेलेंगे? बोलो यात्रा, बोलो ख़ज़ाना मंदिर, या बोलो हँसी किला! या तस्वीर छुओ!'
        :'क्या खेलेंगे? तस्वीर छुओ — यात्रा, ख़ज़ाना मंदिर, या हँसी किला!');
  },600);
}

function addBackdrop(container,kind){
  try{
    if(!window.Scene3D)return;
    var bg=Scene3D.create(container,kind||'home');
    if(!bg)return;
    var t0=performance.now();
    (function loop(now){
      if(!document.body.contains(container)){bg.destroy();return;}
      var tt=(now-t0)/1000;
      bg.render({heroX:0.5,heroY:0.72,walking:true,walk:tt*7,cam:tt*160},tt);
      requestAnimationFrame(loop);
    })(t0);
  }catch(e){}
}
function backButton(){
  var b=el('button','sg-back-btn','🏡 घर');
  b.title='घर जाओ';
  b.onclick=function(){App.nav('home');};
  return b;
}
function parentsScreen(stage){
  stage.innerHTML='';
  var d=el('div','sg-parents');
  var inner=el('div','sg-parents-inner sg-panel');
  d.append(backButton(),inner);stage.append(d);addBackdrop(d,'home');
  var cv3=d.querySelector('.sg-3d');if(cv3)cv3.style.zIndex='0';
  inner.style.zIndex='50';
  /* ---- bado ka gate: bachha seedha setting na badle ---- */
  var a=3+((Math.random()*6)|0),b=4+((Math.random()*6)|0),answer=a+b;
  var gate=el('div','sg-gate');
  gate.innerHTML='<h3>👨‍👩‍👧 बड़ों के लिए</h3>'+
    '<p>सेटिंग खोलने के लिए बड़े जवाब दें:</p>';
  var gateQ=el('p','sg-gate-q',a+' + '+b+' = ?');
  gate.append(gateQ);
  var opts=el('div','sg-gate-opts');
  shuffle([answer,answer+2,Math.max(1,answer-3)]).forEach(function(n){
    var btn=el('button','sg-gate-btn',String(n));
    btn.onclick=function(){
      if(n===answer)showSettings();
      else{
        btn.classList.add('wrong');
        gateQ.textContent=a+' + '+b+' = ?  (फिर सोचकर चुनें)';
      }
    };
    opts.append(btn);
  });
  gate.append(opts);
  inner.append(gate);
  function showSettings(){
    inner.innerHTML='';
    var box=el('div','sg-settings');
    box.innerHTML='<h3>👨‍👩‍👧 बड़ों के लिए — सेटिंग</h3>'+
     '<p>खेल बोलकर या दृश्य के अंदर की चीज़ छूकर चलते हैं। माइक तभी सुनता है '+
     'जब browser की इजाज़त मिली हो और नीचे वाली सेटिंग चालू हो — '+
     'इजाज़त न मिले तो खेल छूकर चलता है, कोई दावा झूठा नहीं होता।</p>'+
     '<p>• <b>3 बड़े खेल</b> — Janvika Explorer, Janvika Hidden Temple, Janvika Castle Challenge<br>'+
     '• <b>सीखना</b> — जानवर, सुनो-बोलो, रंग-आकार, गिनती, आदतें, याद, ABC, वर्णमाला, संस्कार<br>'+
     '• <b>कहानी-कविता</b> — कहानी वाड़ी, जादुई कहानी, कविता वाड़ी<br>'+
     '• <b>मस्ती</b> — चित्र, संगीत, नाच, प्रैंक, व्लॉग, रहस्य, पहेली, कौन छुपा, परिवार, कमरा, आज का खज़ाना, जादुई दुनिया, स्टिकर एल्बम</p>'+
     '<p>गलत जवाब पर खेल असली वजह समझाता है और वही कदम दोहराता है — fail कभी नहीं।</p>'+
     '<p>सितारे: ⭐ '+(window.State?State.total():0)+'</p>';
    var micRow=el('div','sg-mic-row');
    var micLabel=el('span','sg-mic-label','🎤 माइक');
    var micBtn=el('button','sg-mic-toggle','');
    var micNote=el('p','sg-mic-note','');
    function syncMic(){
      var on=micEnabled();
      micBtn.textContent=on?'चालू (ON)':'बंद (OFF)';
      micBtn.classList.toggle('is-on',on);
      micBtn.setAttribute('aria-pressed',on?'true':'false');
      micNote.textContent=micStatusHi()+
        (on?'':' — बोलकर जवाब बंद रहेगा, छूकर खेल चलेगा।');
    }
    micBtn.onclick=function(){
      var on=!micEnabled();
      setMicEnabled(on);
      if(on&&window.VoiceFirst)VoiceFirst.start(true);
      syncMic();
      if(on){
        var polls=0;
        var poll=setInterval(function(){
          polls++;syncMic();
          if(micListening()||polls>=14||!document.body.contains(box))
            clearInterval(poll);
        },500);
      }
    };
    micRow.append(micLabel,micBtn);
    box.append(micRow,micNote);
    inner.append(box);
    syncMic();
  }
}
function albumScreen(stage){
  stage.innerHTML='';
  var d=el('div','sg-album-wrap');
  var panel=el('div','sg-album sg-panel');
  /* duplicate sticker (ek hi id ya ek hi emoji+naam) ek hi baar */
  var seen={},all=[];
  (window.STICKERS||[]).forEach(function(s){
    var key=s.id||(s.emoji+'|'+s.name);
    var key2=s.emoji+'|'+s.name;
    if(seen[key]||seen[key2])return;
    seen[key]=seen[key2]=true;all.push(s);
  });
  function isGot(s,i){
    return !!(window.State&&(State.data.stickers[s.id]||State.total()>=(i+1)*2));
  }
  var gotN=all.filter(isGot).length;
  var head=el('div','sg-album-head','⭐ स्टिकर एल्बम — '+gotN+' / '+all.length+' खुले');
  var barWrap=el('div','sg-album-bar');var barFill=el('div','sg-album-fill');
  barFill.style.width=(all.length?Math.round(gotN/all.length*100):0)+'%';
  barWrap.append(barFill); panel.append(head,barWrap);
  all.forEach(function(s,i){
    var got=isGot(s,i);
    var cell=el('div','sg-sticker'+(got?'':' locked'));
    cell.innerHTML='<div class="sg-sticker-ico">'+(got?s.emoji:'🔒')+'</div>'+
      '<div class="sg-sticker-name">'+
      (got?s.name:(i+1)*2+' ⭐ पर खुलेगा')+'</div>';
    cell.title=got?s.name:'बंद स्टिकर';
    panel.append(cell);
  });
  d.append(backButton(),panel);stage.append(d);addBackdrop(d,'castle');
  var cv3=d.querySelector('.sg-3d');if(cv3)cv3.style.zIndex='0';
  panel.style.zIndex='50';
  /* layout: saare sticker ek screen mein fit, neeche kata hua nahi.
     Chaudaai ke hisaab se column chuno, kataar barabar baanto. */
  function fitAlbum(){
    if(!document.body.contains(panel))return;
    var r=panel.getBoundingClientRect();
    var aspect=r.height?r.width/r.height:1;
    var cols=Math.max(3,Math.round(Math.sqrt(all.length*Math.max(0.5,aspect))));
    cols=Math.min(cols,Math.max(3,all.length));
    var rows=Math.max(1,Math.ceil(all.length/cols));
    panel.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
    panel.style.gridTemplateRows='auto auto repeat('+rows+',minmax(0,1fr))';
    panel.classList.toggle('sg-album-dense',rows>=6);
  }
  fitAlbum();
  window.addEventListener('resize',fitAlbum);
  var albumWatch=setInterval(function(){
    if(!document.body.contains(panel)){
      clearInterval(albumWatch);
      window.removeEventListener('resize',fitAlbum);
    }
  },900);
}
if(window.App){
  App.screens.home=homeScreen;
  App.screens.peakAdventure=gameYatra;
  App.screens.temple=gameTemple;
  App.screens.castle=gameCastle;
  App.screens.parents=parentsScreen;
  App.screens.album=albumScreen;
}
window.SceneGames={_test:{matchChoice:matchChoice,hitTest:hitTest,numHi:numHi,makeScene:makeScene,
  firstWhy:firstWhy,
  drawLaddu:laddu,drawChunnu:chunnu,drawCrowdKid:miniKid,
  micState:micState,micEnabled:micEnabled,setMicEnabled:setMicEnabled,
  choiceEmoji:choiceEmoji,choiceBig:choiceBig,displayBig:displayBig,
  enrichChoice:enrichChoice,layoutChoices:layoutChoices,
  choiceLabelText:choiceLabelText,inkFor:inkFor,choiceCard:choiceCard,
  sceneOverlay:sceneOverlay,drawPodium:drawPodium,
  detectModule:detectModule,MODULE_INFO:MODULE_INFO,
  scenePropsFor:scenePropsFor,bubbleSideFor:bubbleSideFor}};
})();
