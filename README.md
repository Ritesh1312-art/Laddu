# 🏡 Laddu Ka Khel Ghar

**Khelo • Suno • Seekho!** — Ek game-based learning app (Hindi-first) jo NEP 2020 (Foundational Stage 3–8), NCF aur 21st Century Skills ke hisaab se bani hai. Koi quiz nahi — sirf games, awaazein, kahaaniyan aur maza!

## 🎮 Kya-kya hai?

| Zone (Interest) | Activity | Skill |
|---|---|---|
| 😜 Comedy & Prank | **Chupke Chupke Prank** — funny bhootu pakdo | Observation, attention |
| 🎥 Family & Vlog | **Vlog Studio** — apna family vlog banao, record karo, likes kamao | Planning, communication |
| 📺 Cartoon Duniya | **Rang Pataka** — rang / aakaar / ginti, cartoon character ke saath | Colors, shapes, counting |
| 🕵️ Mystery & Rahasya | **Dadi Ki Chabi** — 3 kamron mein clues se chabi dhundho | Logic, reasoning |
| 🎨 Chitkara & Kala | **Kala Bhanvartala** — ungli se drawing, stamps, rainbow brush, download | Creativity, fine motor |
| 🎵 Music & Dance | **Sitar Sitar Studio** — piano + instruments + Happy Birthday melody seekho | Pitch, rhythm, memory |
| 💃 | **Nacho Naacho** — beat ke saath dance pads follow karo, phir party! | Coordination, rhythm |
| 📖 **Kahaani Wadi** | 6 kahaaniyan (Laddu, Chiku, Amma, Papa, Dadi, Mittu) — **awaaz mein suno** 🔊, stars tap karo, aur har kahaani ke baad **Kahaani Khel** | Bhasha, empathy (SEL), sequencing |

## 🔊 Awaaz
- **Har click par awaaz** — tap, pop, boing, ding, chime, camera shutter, taali, dhol… sab Web Audio API se live synthesize (koi audio file nahi).
- **Kahaaniyan Hindi voice mein padhi jaati hain** (Speech Synthesis, hi-IN voice available ho toh).
- **Real music**: Happy Birthday ka poora melody synth se bajta hai; dance game mein DHA-DHA beat.
- Top-right se 🔊/🔇 on/off.

## 🏆 Motivation
- ⭐ Taare (game jeetne, kahaani khatam karne, star tap karne par)
- 📚 **Sticker Album** — 14 stickers, har game/kahaani se khulte hain
- 🎉 Confetti + trophy celebration har jeet par
- Progress phone/tablet mein automatically save (localStorage)

## 🏫 NEP 2020 / NCF / 21st Century mapping
App ke andar **👩‍🏫 "Papa-Ma Ke Liye"** section mein poori mapping hai.
Short: play-based + activity-based + experiential (Foundational Stage), FLN through games, multilingual (Hindi-first), no-exam formative rewards (stars/stickers), SEL through stories, 4Cs har game mein map kiye hue.

## ▶️ Kaise chalaayein
```bash
# Option 1: seedha browser mein
# index.html open karo (double-click)

# Option 2: local server (best)
python3 -m http.server 8000
# phir http://localhost:8000 kholo
```
- Koi dependency nahi, koi build nahi — plain HTML/CSS/JS.
- Tablet/phone par best chalega (touch-first).
- Offline bhi kaam karta hai (fonts Google se aate hain, nahi aaye toh system font).

## 📁 Structure
```
index.html
css/style.css
js/audio.js          # SFX + music engine (Web Audio)
js/speech.js         # Hindi TTS
js/confetti.js       # celebration FX
js/core.js           # state, router, win overlay
js/stories-data.js   # 6 kahaaniyan
js/stories.js        # story engine + Kahaani Khel
js/games/prank.js    # Chupke Chupke
js/games/vlog.js     # Vlog Studio
js/games/color.js    # Rang Pataka
js/games/mystery.js  # Dadi Ki Chabi
js/games/craft.js    # Kala Bhanvartala
js/games/music.js    # Sitar Sitar Studio
js/games/dance.js    # Nacho Naacho
js/main.js           # home, zones, album, parents
```

## 🛡️ Safety
No ads • no chat • no login • no external data. Saara progress local hai.

## 🌟 लड़्डू PEAK (नया)
3 साल के बच्चों के लिए home screen पर बड़ा PEAK बटन:
- **🦁 जानवर दुनिया** — दुनिया के 30 जानवर, Hindi + English नाम, मज़ेदार तथ्य और हर जानवर की पहचान-वाली बोली। आवाज़ें Web Audio से live synthesize होती हैं (कोई audio file नहीं, copyright-safe) — असल recording नहीं, बोली की नकल।
- **🎤 सुनो-बोलो** — बोली सुनकर जानवर पहचानो (listening) और माइक में नाम बोलो (speaking, Web Speech API, hi-IN)। माइक न चले/permission न मिले तो "मैंने बोल दिया" बटन से भी आगे बढ़ सकते हैं — बच्चा कभी अटकता नहीं।
- **🌈 रंग-आकार** — 10 रंग, 6 आकार, सुनकर ढूँढो।
- **🔢 गिनती 1-10** — छू-छूकर गिनो (आवाज़ के साथ) और "कितने हैं?" बताओ।
- **🙏 अच्छी आदतें** — हाथ धोना, ब्रश, खिलौने समेटना, धन्यवाद, कृपया, नमस्ते — क्रम से खेलो।
- **🧠 याद खेल** — देखो-छिपेगा-बताओ और जोड़ी मिलाओ।
- बड़े बटन, तेज़ रंग, Hindi आवाज़ में निर्देश, गलत पर डाँट नहीं — इशारा और फिर कोशिश। 6 नए stickers।

## 🌍 लड़्डू LIVE दुनिया (नया)
- **🗺️ लड़्डू की यात्रा — Episodes**: हर बार नया episode (8 दुनिया: जंगल, समुद्र, पहाड़, गाँव, बारिश, तारे, बगीचा, बर्फ़), map पर 3 पड़ाव, झोला (backpack), हर episode में जानवर + रंग/गिनती + अच्छी आदत + बोलना। लड़्डू सीधा बच्चे से बात करता है, सवाल पूछकर रुकता है, जवाब सुनकर react करता है। Original character/world — किसी cartoon की copy नहीं, वही live interactive feel।
- **🌍 जादुई दुनिया**: बिना button, जानवर सामने, बच्चा नाम बोले, दुनिया react करे। आवाज़ से navigation (घर, रंग, गिनती, अगला...)।
- **Pixar-जैसी दुनिया**: animated आकाश, सूरज, बादल, पहाड़ी, घास-फूल, तितलियाँ, parallax, लड़्डू mascot जो बोलते समय react करता है।
- **Mic/Speaker**: पहली बार parent को एक tap + mic Allow करना होगा (browser का नियम — बिना permission कोई website mic नहीं खोल सकती)। उसके बाद mic हमेशा खुला, continuous सुनना, खुद restart, TTS के समय रुकता है ताकि अपनी आवाज़ न सुने। Speech recognition Chrome/Android पर सबसे अच्छा; internet चाहिए (Chrome cloud recognition)।
- **सही/गलत**: सही पर शाबाशी + सितारे। गलत पर character समझाता है क्यों गलत है, और **वही step दोबारा** — restart नहीं, वहीं से आगे।
- **🦁 जानवर दुनिया**: 54 जानवर (Hindi+English), **41 की असली recording** (Wikimedia Commons, free license, credits app में), 13 की बोली app live synthesize करता है (भैंस की free असली recording नहीं मिली — bison वाली थी, इसलिए नहीं ली; ऑक्टोपस/शार्क/जेलीफ़िश असल में आवाज़ ही नहीं करते)।

## 📱 Tablet / App UI (नया)
- **Tablet-compatible**: 768×1024 (portrait), 1024×768 (landscape), 1280×800 (बड़ा tab) — तीनों पर test किया, कोई overflow नहीं। Phone और desktop पर भी responsive।
- **बड़े touch targets**: सारे मुख्य बटन 52–56px+, कार्ड और जानवर-टाइल tab पर और बड़े; बच्चे की उंगली के हिसाब से।
- **Portrait + Landscape**: landscape में hero छोटा, content पहले; immersive दुनिया (यात्रा/जादुई दुनिया) topbar के नीचे पूरी screen।
- **App feel (PWA)**: `manifest.webmanifest` + icon + theme color, topbar में ⛶ fullscreen बटन, service worker (`sw.js`) से offline भी खुले और नया version network-first से तुरंत मिले। Tab पर "Add to Home screen / Install app" से app बनाकर चलाएँ — fullscreen में खुलेगा।
- Safe-area (notch/gesture bar) का ध्यान, double-tap zoom बंद ताकि खेलते समय screen न हिले।
