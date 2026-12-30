# AN Creative — Portfolio Website (Aman Nema)

यह आपकी फ्रीलांस / पोर्टफोलियो वेबसाइट है। इसे क्लाइंट्स को दिखाकर आप फ्रीलांस या रिमोट काम माँग सकते हैं।
सारी जानकारी आपकी Knowledge Bank (`D:\knowlage bank an creative`) से भर दी गई है।

अब इसमें **Content Studio** (अपना खुद का edit panel) भी है — बिना coding, बिना Notepad खोले, website के projects / book / gallery में खुद text, photo, video और PDF जोड़ या बदल सकते हैं। 👇

---

## 📂 फाइलें

| फाइल / फोल्डर | काम |
|---|---|
| `index.html` | Website का main page (शुरुआती content इसी में है) |
| `style.css` / `script.js` | Website का design और animations / form |
| `content-loader.js` | Content Studio में किए बदलाव website पर लगाता है + photo/video/PDF viewer (lightbox) |
| `content.json` | Content Studio से Save किया हुआ data (अभी खाली `{}` है — website default content दिखाती है) |
| `admin.html` + `admin.css` + `admin.js` | **Content Studio** — edit करने का आसान panel |
| `server.py` + `start-studio.bat` | Content Studio को चलाने वाला छोटा local server (Python में, कोई extra install नहीं) |
| `assets/uploads/` | Content Studio से upload हुई photos / videos / PDFs यहाँ save होती हैं |
| `assets/brand/` | Logo वाला design (अभी `jabalstay-logo.jpg` लगा है) |
| `assets/thumbnails/`, `assets/ppt/`, `assets/posters/`, `assets/book/` | Manual तरीके से फोटो रखने के लिए खाली फोल्डर (Content Studio में ज़रूरत नहीं) |

---

## 🚀 वेबसाइट कैसे खोलें
`index.html` पर **double-click** करें — वेबसाइट browser में खुल जाएगी।
(इंटरनेट चालू रखें ताकि फॉन्ट सही दिखे।)

---

## ✏️ Content Studio से खुद edit कैसे करें? (सबसे आसान तरीका)

### Step 1 — Studio चालू करें
फोल्डर `AN-Creative` में **`start-studio.bat`** पर **double-click** करें।
- एक काली window खुलेगी ("AN Creative — Content Studio chal raha hai") — इसे बंद न करें, छोटा करके रख दें।
- Browser अपने आप **`http://127.0.0.1:8000/admin.html`** खोल देगा।
- ऊपर हरा badge दिखेगा: **🟢 Server mode — files में save होगा**।

> अगर `.bat` पर double-click करने पर कुछ न हो, तो उसी फोल्डर में terminal खोलकर `python server.py` लिखकर Enter दबाएँ।
> (आपके computer में Python पहले से है — कुछ download करने की ज़रूरत नहीं।)

### Step 2 — जो बदलना है वो करें
ऊपर 4 tabs हैं:

| Tab | यहाँ क्या कर सकते हैं |
|---|---|
| 🗂️ **Projects** | Website, YouTube Comment Reply Agent, Email Reply Agent के title / description / link बदलें। हर project में **➕ Photo / Video / PDF जोड़ें** से demo video, screenshot या PDF लगाएँ (जैसे Comment Agent का काम करता video, Email Agent का photo/video)। नीचे **➕ नया Project जोड़ें** से अपना नया project card भी बना सकते हैं। |
| 📖 **Book** | किताब का नाम, 2–3 लाइन का विवरण, cover पर लिखा text, **Front Cover photo**, और **किताब की PDF** upload करें (या PDF का link लगाएँ)। Save करने पर website पर cover और **📄 किताब की PDF देखें** बटन अपने आप आ जाएँगे। |
| 🖼️ **Gallery** | Branding / Thumbnails / PPT / Posters की 9 items में title, tag, category बदलें और **📷 Image लगाएँ** से अपनी photo लगाएँ। PPT वगैरह के लिए **📄 PDF जोड़ें** भी है। नीचे **➕ नया Design जोड़ें** से नए design जोड़ें। |
| 💾 **Backup & Help** | पूरे Studio की पूरी guide, backup download/restore और "सब कुछ default पर लौटाएँ" का option। |

### Step 3 — 💾 Save करें
ऊपर दाईं तरफ **💾 Save करें** दबाएँ। हरा message आए ("✅ Save हो गया!") तो बदलाव save हो गया।
Photos / videos / PDFs **Save करने से पहले भी upload हो जाती हैं**, पर website पर पक्का लागू करने के लिए Save ज़रूर दबाएँ।

### Step 4 — 👁️ Website देखें
**👁️ Website देखें** दबाकर website खोलें और अपना काम check करें।
- Photo, video या PDF वाली चीज़ों पर click करने से वो **बड़ी होकर खुलती हैं** (photo viewer / video player / PDF viewer)।
- अगर कुछ गलत लगे तो Studio में वापस जाकर बदलें और फिर Save करें।

### Studio बंद करना
काली window में **Ctrl + C** दबाएँ या window बंद कर दें। यह server सिर्फ आपके computer (127.0.0.1) पर चलता है, internet पर किसी के लिए खुला नहीं होता।

---

## 🟡 Preview mode क्या है?
अगर आप `admin.html` पर सीधे double-click करें (बिना `start-studio.bat`), तो ऊपर पीला badge दिखेगा: **🟡 Preview mode — सिर्फ इसी browser में**।
- ऐसे में बदलाव **सिर्फ उसी browser में** दिखते हैं — दूसरे computer/phone पर नहीं, और Netlify पर upload करने पर भी नहीं जाएँगे।
- इसलिए editing हमेशा **`start-studio.bat` से (Server mode में)** करें। Preview mode सिर्फ जल्दी-जल्दी try करके देखने के लिए है।

---

## 🌐 Website online (publish) कैसे करें?

### तरीका A — Netlify Drop (सबसे आसान, 2 मिनट)
1. Studio में अपने बदलाव Save करें, फिर Studio बंद कर दें।
2. Browser में खोलें: **https://app.netlify.com/drop**
3. पूरा **`AN-Creative` फोल्डर** उस पेज पर **drag & drop** करें।
   - `content.json` और `assets/uploads/` फोल्डर भी साथ जाएँगे — **यही आपके बदलाव हैं**, इन्हें हटाएँ नहीं।
4. कुछ ही देर में फ्री link मिल जाएगा (जैसे `an-creative-xyz.netlify.app`) — इसे clients को भेजें।
5. नाम बदलना हो: Netlify में login करके Site settings → Change site name।

> 🔁 **बदलाव के बाद दोबारा publish:** Studio में edit + Save करें → Studio बंद करें → Netlify Drop पर फोल्डर दोबारा drop कर दें। नई website update हो जाएगी।
> ⚠️ Studio बंद किए बिना publish न करें — चलते server के साथ फोल्डर में `content.json.tmp` जैसी अस्थायी file बन सकती है।

> 📌 घर पर website देखने के लिए `index.html` double-click करें — तब `content.json` सिर्फ server से खुलने पर पढ़ी जाती है। इसलिए अपने computer पर भी बदलाव देखने हेतु Studio चालू रखकर `http://127.0.0.1:8000/index.html` खोलें, या publish करके online link देखें।

### तरीका B — GitHub Pages (थोड़ा टेक्निकल, पर प्रोफेशनल)
1. GitHub पर account बनाएँ और नया repository बनाएँ (नाम: `an-creative`)।
2. `AN-Creative` फोल्डर की सारी फाइलें (`content.json` और `assets/uploads` सहित) repository में upload करें।
3. **Settings → Pages** → Branch: `main`, folder: `/root` चुनकर Save करें।
4. 2–3 मिनट में link मिल जाएगा: `https://आपका-username.github.io/an-creative/`

---

## 💾 Backup और Restore
Backup में सिर्फ texts / links / settings जाते हैं (photos, videos, PDFs नहीं):
- **⬇️ Backup download करें** → `an-creative-backup-तारीख.json` file download होगी। इसे Google Drive या WhatsApp "Self" में save रखें।
- **📤 Backup restore करें** → वही file चुनें → **💾 Save करें**। (Restore करने पर photos/videos दोबारा upload करनी पड़ सकती हैं।)
- **♻️ सब कुछ default पर लौटाएँ** → सारे बदलाव हटकर website पहले जैसी हो जाएगी (यह वापस नहीं आता, सावधानी से दबाएँ)।

---

## ✅ अभी वेबसाइट में जो असली जानकारी भरी है
- **नाम:** Aman Nema (अमन नेमा) — Founder, AN Creative
- **टाइटल:** AI & Digital Services Provider, B.Pharmacy graduate
- **जगह:** Chhindwara, Madhya Pradesh (पूरा पता: Gaurpani, Harrai, Chhindwara – 480224 — Knowledge Bank में है, पर website पर सिर्फ Chhindwara, MP दिखाया है)
- **Email:** asdf93231@gmail.com
- **WhatsApp / Call:** +91 93023 18934
- **Instagram:** https://www.instagram.com/amannemacreative/
- **YouTube — GyanJalsa:** https://youtube.com/@gyanjalsa
- **YouTube — DharoharSpot:** https://youtube.com/@dharoharspot
- **Website project:** https://jabalpur-estuye.web.app/ (Student Room Search & Owner Listing Website)
- **YouTube Comment Reply Agent:** private prototype — काम करता demo video/photo Content Studio से जोड़ सकते हैं (अभी placeholder)
- **AI Email Reply Agent:** custom build — photo/video Content Studio से जोड़ सकते हैं (अभी placeholder)
- **Book:** Content Studio → Book tab से नाम, cover और PDF लगाएँ (अभी placeholder)
- **Design gallery:** 1 असली design (JabalStay — Logo & Brand Kit) + 8 placeholder boxes (Content Studio → Gallery से photos लगाएँ)
- **Services:** 8 groups, **टैगलाइन:** Creative Ideas. Smart AI Solutions., **Pricing:** Custom Quote Available

---

## ⏳ जो अभी भी बाकी है (आप भेजें या Studio से खुद जोड़ें)
1. **किताब** — नाम, cover फोटो, PDF/link और 2 लाइन का विवरण → Studio → Book
2. **Comment Agent / Email Agent के photos/videos** → Studio → Projects → 📎
3. **Thumbnails, PPT, Posters की फोटो / PDF** → Studio → Gallery
4. **प्रोफाइल फोटो** (optional) — अभी "AN" वाला अक्षर दिखता है (अभी Studio में नहीं है, बताएँ तो जोड़ दूँ)
5. **Pricing / packages** — अगर rate card तय है तो बता दें, वरना "Custom Quote" ही रहेगा
6. **@ancreative handle** — Knowledge Bank में availability pending है; बन जाए तो बताएँ
7. **Brand email** — अभी `asdf93231@gmail.com` इस्तेमाल हो रही है

---

## 🔮 आगे जब पूरा online backend बनेगा (future plan)
अभी Content Studio आपके computer पर local server से चलता है और publish करने के लिए फोल्डर दोबारा upload करना पड़ता है। जब आप कहेंगे तब हम इसे online backend (जैसे Firebase / Supabase) से जोड़ सकते हैं:
- **Login:** Studio खोलने के लिए आपका email + password — दूसरा कोई edit नहीं कर पाएगा।
- **Online upload:** photos/videos/PDF सीधे server पर save होंगी — mobile से भी edit कर पाएँगे।
- **Save = live website:** Save दबाते ही clients को नई website दिखने लगेगी; फोल्डर दोबारा upload करने की ज़रूरत नहीं।
- **वही buttons, वही tabs:** Content Studio का layout वही रहेगा — आपको कुछ नया नहीं सीखना पड़ेगा।
- **Private जानकारी सुरक्षित:** client के नाम, फोन, OTP, bank details जैसी चीज़ें website पर कभी न डालें।

---

## 🛠️ Manual तरीका (advanced — सिर्फ ज़रूरत पड़ने पर)
Studio से बाहर की चीज़ें बदलनी हों (jaise profile photo, hero text, contact info) तो `index.html` को Notepad / VS Code में खोलें और **Ctrl + H** (Find & Replace) से बदलें:

| क्या ढूँढें | कहाँ है | क्या लिखें |
|---|---|---|
| `asdf93231@gmail.com` | Contact section + `script.js` की पहली लाइन `CONTACT_EMAIL` | नई email (दोनों जगह) |
| `919302318934` और `+91 93023 18934` | WhatsApp link और नंबर | नया नंबर |
| `https://www.instagram.com/amannemacreative/` | Contact + footer | Instagram link |
| `[किताब का नाम]` / `किताब का नाम यहाँ` | Book card / cover (default) | किताब का नाम (या Studio → Book इस्तेमाल करें) |

## 📬 Contact form को असली बनाना (optional)
अभी form आपके email app (Gmail आदि) में `asdf93231@gmail.com` पर message लिखकर खोलता है — आपको बस Send दबाना होता है। अगर चाहते हैं कि message सीधे inbox में आए, तो **Formspree** (formspree.io) या **FormSubmit** (formsubmit.co) जैसी फ्री सर्विस लग सकती है — बताइए, मैं जोड़ दूँगा।

## 📌 ध्यान रखें
- Knowledge Bank के नियम के हिसाब से **AN Creative** और **जय बजरंग कृषि केंद्र** की पहचान अलग रखी गई है — कृषि दुकान की जानकारी इस वेबसाइट पर नहीं है।
- Paid clients के नाम, फोन, email, OTP, bank details जैसी private जानकारी website पर न डालें।
- `admin.html` की link किसी को न भेजें — यह सिर्फ आपके editing के लिए है (online backend आने तक इसमें password नहीं है)।
- Logo वाली image Knowledge Bank फोल्डर से ली गई है (website के लिए 1200px JPEG में बदली गई है)।

---

कुछ भी बदलने में दिक्कत हो या नई जानकारी भेजनी हो तो बताइए — मैं तुरंत update कर दूँगा। 🙌
