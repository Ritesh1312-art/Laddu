# Laddu — Poora Inventory (v12 audit, 2026-12-25)

## Home par ab sab kuch (29 tile, ek screen, bina scroll)
3 bade: Laddu ki Yatra (Explorer-style), Khazana Mandir (temple-team style), Hansi Kila (castle-obstacle style)
Seekhna: Jaanwar Duniya (54 jaanwar, 41 asal recording), Suno-Bolo, Rang-Aakaar, Ginti, Aadatein, Yaad, ABC, Varnmala, Sanskar
Kahani-Kavita: Kahani Wadi (6 kahani), Jaadui Kahani (chunav wali), Kavita Wadi (24 kavita)
Masti: Chitra (drawing, ungli se rang), Sangeet, Naach, Prank (Bhootu chhupa), Vlog, Rahasya (Dadi ki chabi), Photo Paheli, Kaun Chhupa, Parivaar, Kamra (sitaaron se sajawat), Aaj Ka Khazana, Jaadui Duniya (bolkar chalo), Sticker Album, Bado ke liye (Parents)

## v10 mein kya hataya gaya tha (Ritesh ki shikayat sahi thi)
Home se sirf 3 game + parents bache the. Jaanwar/rang/ginti/aadat/yaad/kahani/kavita/drawing/sangeet/naach/ABC/varnmala/sanskar/prank/vlog/rahasya/paheli/parivaar/kamra/khazana/jaadui duniya — sab home se gayab the, files repo mein padi thi. v12 mein sab wapas, ek hi live duniya mein.

## Purane zone/game jo the (7 zone, 15 game)
Comedy: Chhupke Prank | Family: Vlog Studio | Cartoon: Rang Patakha | Mystery: Dadi ki Chabi
Craft: Kala Bhanvartala (drawing) | Music: Sur Studio, Naacho Naacho
School: ABC Masti, Varnmala, Ginti Masti, Sanskar, Suno-Samjho, Bolo Mere Saath
Photo: Photo Paheli, Kaun Chhupa | PEAK: Jaanwar, Suno-Bolo, Rang, Ginti, Aadat, Yaad, Jaadui Duniya, Yatra
Extra: Jaadui Kahani, Kamra, Kavita, Parivaar, Jaanwar Safari, Album, Parents, Aaj Ka Khazana, Buddy baat
Sab ke naye live version home par hain; purane naam (peakAnimals, poems, istory, kamra, family, animals, zone, game, story) bhi naye module par jate hain — 2D tick wala kahin nahi bacha.

## Visual (peak upgrade)
Generated Pixar-style tasveerein: Laddu ke 4 pose (chalta, haath hilata, ishara, kudta — transparent sprite),
jangal duniya background, mandir-kila background, jaanwar group. Generic module mein background parallax
sarkta hai, pose sprite chalta/ishara/kudta hai, choices chamakte golon mein scene ke andar.
3 bade game mein asal 3D duniya (Three.js) barkarar. Sach: ye stylized Pixar-jaisa hai, Pixar film nahi;
kuch cheezein (choice ke emoji) ab bhi emoji hain par scene ke andar bade chamakte roop mein.

## Requirement checklist
- Refresh band: no-scroll body fixed + touchmove preventDefault (barkarar)
- Bina padhe: sab awaaz, bolkar ya scene ki cheez chhukar; prompt bar hamesha dikhta hai
- Atakna nahi: har step tap fallback, hint chamakta hai, 24/24 module tap-test aakhir tak pass
- Sahi shabashi + teen baar, galat kyun + wahi step (39 galat-step test)
- Mic: pehla tap Allow, phir always open; na mile to message + chhukar khel
- Limit: asal phone/tab ungli+mic+FPS test yahan nahi ho sakta; wrapper native pull-refresh web nahi rok sakta, PWA fullscreen mein band

## v14 (browser play-test fix)
Steering asal: ◀ ▶ button dabakar rakho, ungli ghaseeto, keyboard ←/→/A/D — Laddu usi ore chalta hai, camera follow.
Parents/Sticker panel canvas ke upar (z-50), prompt mein ek hi target saaf.
Har module apna mechanic: Yaad = 3 ka kram sequence yaad, Kahani = chuni kahani ke panne ek-ek, Kavita = pंक्ति-pंक्ति panel ke saath, Paheli = asal bujho to jaanein riddles, Naach = dance animation, Rang-Aakaar = asal rang/shape drawing, ABC/Varnmala = bada akshar saaf.
Icon match, mandir/kila tile alag hisse ki art, avatar/badge fit, swim/climb/dance/run animation tap par.
Sach: open world nahi hai — 3D runner duniya hai jisme steering se baayein-daayein ja sakte hain; Pixar film nahi, stylized 3D.

## v15 (v14 play-test bachi kami fix)
Badge reserved strip top-left (avatar overlap nahi), home horizontal scrollbar band (minmax(0,1fr)+overflow-x hidden+scrollbar hide), paheli label flex:none hamesha dikhe.
Yatra jhola tray chhota/neeche/semi-transparent (character dikhe), mandir team cards par sab-ring band (hint sirf ek right par), swim paani hero ke neeche + ripple, rival janwar screen andar clamp + camera matrix jad fix (sprite=hotspot), turtle tap bada hit-area.
Yaad sequence strip 3 dabbe -> ? ? ?, kahani page text panel mein, paheli clue text ask ke dauraan, ABC/varnamala/ginti big akshar-ank 3D text sprite, chhote game entry par turant prompt+choices (walk chhota), prompt answer reveal nahi karta (opt.prompt).
Sach: phone par asal ungli/mic/visual test baki; stylized 3D hai Pixar film nahi.
