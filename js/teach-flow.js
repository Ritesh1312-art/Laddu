/* Laddu-Chunnu teach flow: pehle sikhao, phir poochho.
   Original characters/naam; mechanics: hearts, teach badge,
   lip-sync munh, 3-padaav map, jeet celebration. */
(function(){'use strict';
var hearts=3,lastWrong=0;
var hud=document.createElement('div');
hud.id='teach-hud';
hud.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9998;display:flex;gap:8px;align-items:center;pointer-events:none;font-weight:800';
hud.innerHTML='<span id="teach-hearts" style="background:rgba(255,255,255,.92);border-radius:999px;padding:4px 12px;color:#e74c3c;font-size:18px">❤❤❤</span>'+
'<span id="teach-badge" style="display:none;background:#2ecc71;color:#fff;border-radius:999px;padding:5px 14px">📚 पहले सीखो, फिर बोलो</span>'+
'<span id="teach-map" style="background:rgba(255,238,150,.95);border-radius:999px;padding:5px 12px;color:#5a3a1a">🗺️ 🏠 ➜ 🌉 ➜ 🏔️</span>'+
'<span id="teach-mouth" style="display:none;background:#fff;border-radius:50%;width:34px;height:34px;text-align:center;line-height:34px;font-size:20px">👄</span>';
document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(hud);});
function drawHearts(){var e=document.getElementById('teach-hearts');if(e)e.textContent='❤'.repeat(hearts)+'♡'.repeat(3-hearts);}
function badge(on){var e=document.getElementById('teach-badge');if(e)e.style.display=on?'':'none';}
function celebrate(){badge(false);var d=document.createElement('div');
 d.textContent='🎉 हमने कर दिखाया! 🎉';
 d.style.cssText='position:fixed;inset:auto 0 18% 0;text-align:center;font-size:clamp(28px,7vw,54px);font-weight:900;color:#5a3a1a;text-shadow:3px 3px #FFD700;z-index:9999;pointer-events:none';
 document.body.appendChild(d);setTimeout(function(){d.remove();},3200);hearts=3;drawHearts();}
/* lip-sync: boli chale to munh hile */
setInterval(function(){var m=document.getElementById('teach-mouth');if(!m)return;
 var talking=window.speechSynthesis&&speechSynthesis.speaking;
 m.style.display=talking?'':'none';
 if(talking)m.style.transform='scale('+(1+Math.abs(Math.sin(Date.now()/90))*.45)+')';},90);
/* galat par dil ghate + wahi step (game khud dohrata hai), sahi par shabashi */
new MutationObserver(function(ms){var t=document.body.innerText||'';
 if(/❌|गलत|कोई बात नहीं/.test(t)&&Date.now()-lastWrong>4000){lastWrong=Date.now();
   if(hearts>0)hearts--;drawHearts();badge(true);setTimeout(function(){badge(false);},2600);
   if(hearts===0){hearts=3;drawHearts();}}
 if(/🎉|शाबाश|बहुत बढ़िया/.test(t)&&/sticker|स्टिकर|जीत|पूरा/.test(t))celebrate();
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
/* naya sawal aaye to pehle teach badge */
document.addEventListener('click',function(){badge(true);setTimeout(function(){badge(false);},1800);},true);
window.LadduTeach={celebrate:celebrate,hearts:function(){return hearts;}};
})();
