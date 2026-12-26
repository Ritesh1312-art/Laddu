/* Laddu-Chunnu teach flow: pehle sikhao (teach), phir suno
   (listen). Original characters/naam; mechanics: hearts, teach
   badge har sawal par, map par current padaav nishan, jeet par
   dil refill. Lip icon NAHI — character ka asal munh camera ki
   ore mudkar hilta hai (engine3d/scene3d). HUD home par nahi. */
(function(){'use strict';
var hearts=3,lastWrong=0,lastCelebrate=0,prog={done:0,total:3};
var hud=document.createElement('div');
hud.id='teach-hud';
hud.style.cssText='position:fixed;top:calc(var(--topbar-h,64px) + 6px);left:50%;transform:translateX(-50%);z-index:9998;display:none;gap:6px;align-items:center;pointer-events:none;font-weight:800;max-width:98vw;flex-wrap:nowrap;justify-content:center;font-size:12px;white-space:nowrap';
hud.innerHTML='<span id="teach-hearts" style="background:rgba(255,255,255,.92);border-radius:999px;padding:2px 9px;color:#e74c3c;font-size:14px">❤❤❤</span>'+
'<span id="teach-badge" style="display:none;background:#2ecc71;color:#fff;border-radius:999px;padding:3px 10px;position:relative;overflow:hidden"><span id="teach-badge-text">📚 पहले सीखो, फिर बोलो</span><span id="teach-progress" style="position:absolute;left:0;bottom:0;height:4px;width:0;background:#fff;border-radius:99px"></span></span>'+
'<span id="teach-map" style="background:rgba(255,238,150,.95);border-radius:999px;padding:3px 9px;color:#5a3a1a"></span>';
function mount(){if(!document.body.contains(hud))document.body.appendChild(hud);syncHud();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
else mount();
function drawHearts(){var e=document.getElementById('teach-hearts');
 var t='❤'.repeat(hearts)+'♡'.repeat(Math.max(0,3-hearts));
 if(e&&e.textContent!==t)e.textContent=t;}
function drawMap(){var e=document.getElementById('teach-map');if(!e)return;
 var nav=window.App&&App.lastNav&&App.lastNav.name;
 e.style.display=(nav==='peakAdventure'||nav==='temple')?'':'none'; /* map HUD leak band */
 var icons=['🏠','🌉','🏔️','🏰','⭐','🎁'],out='🗺️ ';
 for(var i=0;i<prog.total;i++){
   var ic=icons[i%icons.length];
   if(i<prog.done)out+='⭐'+ic;
   else if(i===prog.done)out+='📍'+ic+'👈';
   else out+='☆'+ic;
   if(i<prog.total-1)out+=' ➜ ';
 }
 if(e.textContent!==out)e.textContent=out;}
function isHome(){
 /* HUD home leak band: home/parents/album par teach HUD nahi */
 if(document.querySelector('.aw-home'))return true;
 var n=window.App&&App.lastNav&&App.lastNav.name;
 return !n||n==='home'||n==='parents'||n==='album'||n==='peak'||n==='zone'||n==='game';
}
function syncHud(){var d=isHome()?'none':'flex';if(hud.style.display!==d)hud.style.display=d;drawHearts();drawMap();}
setInterval(syncHud,900);
var badgeTimer=null;
function badge(mode){
 var e=document.getElementById('teach-badge');if(!e)return;
 if(badgeTimer){clearInterval(badgeTimer);badgeTimer=null;}
 if(!mode){e.style.display='none';return;}
 var txt=document.getElementById('teach-badge-text');
 if(txt)txt.textContent=mode==='listen'?'👂 अब तुम्हारी बारी — बोलो या छुओ!':'📚 पहले सीखो, फिर बोलो';
 e.style.background=mode==='listen'?'#ff8c1a':'#2ecc71';
 e.style.display='';syncHud();
 /* listen/teach progress: patti bharti dikhe, atka na lage */
 var bar=document.getElementById('teach-progress');
 var dur=mode==='listen'?2200:1800,t0=Date.now();
 if(bar){bar.style.width='0%';
  badgeTimer=setInterval(function(){
   var p=Math.min(1,(Date.now()-t0)/dur);
   bar.style.width=(p*100)+'%';
   if(p>=1){clearInterval(badgeTimer);badgeTimer=null;}
  },60);}
}
function refill(){hearts=3;drawHearts();}
function celebrate(){
 if(Date.now()-lastCelebrate<2500){refill();return;}
 lastCelebrate=Date.now();badge(false);refill(); /* jeet par dil refill */
 var d=document.createElement('div');
 d.textContent='🎉 हमने कर दिखाया! 🎉';
 d.style.cssText='position:fixed;inset:auto 0 18% 0;text-align:center;font-size:clamp(28px,7vw,54px);font-weight:900;color:#5a3a1a;text-shadow:3px 3px #FFD700;z-index:9999;pointer-events:none';
 document.body.appendChild(d);setTimeout(function(){d.remove();},3200);
}
function wrong(){
 if(Date.now()-lastWrong<2500)return;
 lastWrong=Date.now();
 if(hearts>0)hearts--;
 if(hearts===0)gameOver(); /* v37 chup-chaap reset NAHI: game over screen */
 drawHearts();badge('teach');
 setTimeout(function(){badge(false);},2600);
}
var overShown=false;
function gameOver(){
 if(overShown)return;overShown=true;drawHearts();
 var d=document.createElement('div');
 d.id='laddu-game-over';
 d.style.cssText='position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(40,16,60,.72);text-align:center;padding:20px';
 d.innerHTML='<div style="font-size:clamp(30px,8vw,56px);font-weight:900;color:#fff;text-shadow:3px 3px #e74c3c">💔 खेल खत्म!</div>'+
  '<div style="font-size:clamp(16px,4vw,22px);font-weight:800;color:#ffe9a8">तीनों दिल खत्म हो गए। कोई बात नहीं — फिर कोशिश करो!</div>';
 var b=document.createElement('button');
 b.textContent='🔁 फिर कोशिश करो';
 b.style.cssText='font-size:clamp(18px,5vw,26px);font-weight:900;padding:14px 34px;border:0;border-radius:999px;background:#ffd93d;color:#5b3200;box-shadow:0 6px 0 #c9a800;cursor:pointer';
 b.onclick=function(){d.remove();overShown=false;refill();badge('teach');
   setTimeout(function(){badge(false);},2200);};
 d.appendChild(b);document.body.appendChild(d);
}
/* naya game = dil refill + map reset; home jaane par HUD chhupe */
function wrapNav(){
 if(!window.App||!App.nav||App.nav._teachWrapped)return;
 var orig=App.nav;
 App.nav=function(name,arg){
   var r=orig.call(App,name,arg);
   if(name&&name!=='home'&&name!=='parents'&&name!=='album'){
     refill();prog={done:0,total:3};badge(false);
   }
   setTimeout(syncHud,30);
   return r;
 };
 App.nav._teachWrapped=true;
}
wrapNav();setInterval(wrapNav,600);
/* purane screens ke liye fallback pehchan (hook wale game dohra nahi ginte:
   wrong() ka 2.5s guard observer ko rokta hai) */
/* v33 performance: poore page ka innerText scan BAND (browser
   hang ki jad). Sirf #screen scope, 250ms throttle, aur sirf
   naye jude chhote node ka text dekho. Apni HUD likhai scope
   se bahar hai, isliye observer loop bhi nahi banta. */
var wrongVisible=false,obsQueued=false;
function scanWrong(nodes){
 var nowWrong=false;
 for(var i=0;i<nodes.length&&!nowWrong;i++){
   var n=nodes[i];
   if(!n||n.nodeType!==1&&n.nodeType!==3)continue;
   var t=(n.textContent||'').slice(0,300);
   if(/❌|कोई बात नहीं/.test(t))nowWrong=true;
 }
 if(nowWrong&&!wrongVisible)wrong();
 if(nowWrong)wrongVisible=true;
 else if(!nodes.length)wrongVisible=false;
}
var screenEl=document.getElementById('screen');
if(window.MutationObserver&&screenEl){
 new MutationObserver(function(muts){
   if(obsQueued)return;obsQueued=true;
   setTimeout(function(){
     obsQueued=false;syncHud();
     var nodes=[];
     for(var i=0;i<muts.length;i++){
       var a=muts[i].addedNodes;
       for(var j=0;j<a.length;j++)nodes.push(a[j]);
       if(muts[i].type==='characterData')nodes.push(muts[i].target);
     }
     if(nodes.length)scanWrong(nodes);
     else wrongVisible=false;
   },250);
 }).observe(screenEl,{childList:true,subtree:true,characterData:true});
}
window.LadduTeach={
 celebrate:celebrate,refill:refill,wrong:wrong,
 teach:function(){badge('teach');},
 listen:function(){badge('listen');
   setTimeout(function(){badge(false);},2200);},
 badgeOff:function(){badge(false);},
 setProgress:function(done,total){
   if(total>0)prog={done:Math.max(0,Math.min(total,done)),total:total};
   drawMap();},
 advance:function(){if(prog.done<prog.total)prog.done++;drawMap();},
 hearts:function(){return hearts;},setHearts:function(n){hearts=Math.max(0,Math.min(3,n|0));drawHearts();}
};
refill();syncHud(); /* reload par dil 3 se shuru */
})();
