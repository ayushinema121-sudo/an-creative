# AN Creative — Portfolio Website (Aman Nema)

यह आपकी फ्रीलांस / पोर्टफोलियो वेबसाइट है। इसे क्लाइंट्स को दिखाकर आप फ्रीलांस या रिमोट काम माँग सकते हैं।
सारी जानकारी आपकी Knowledge Bank (`D:\knowlage bank an creative`) से भर दी गई है।

अब यह website **GitHub Pages** पर live है और **Content Studio** सीधे online (GitHub से जुड़ा हुआ) काम करता है — बिना coding, बिना किसी folder upload के। 👇

---

## 🌐 Live Links (सबके लिए)

| क्या | Link |
|---|---|
| **Website** (clients को यही भेजें) | **https://ayushinema121-sudo.github.io/an-creative/** |
| **Content Studio** (सिर्फ आपके edit करने के लिए) | **https://ayushinema121-sudo.github.io/an-creative/admin.html** |
| GitHub repository (website का code + content) | https://github.com/ayushinema121-sudo/an-creative |

> 🔒 Studio खोलने पर website दिखती है, पर **Save / upload** करने के लिए GitHub token ज़रूरी है (नीचे steps हैं)। बिना token कोई आपकी website में बदलाव नहीं कर सकता।

---

## 📂 फाइलें

| फाइल / फोल्डर | काम |
|---|---|
| `index.html` | Website का main page (शुरुआती content इसी में है) |
| `style.css` / `script.js` | Website का design, animations और contact form |
| `content-loader.js` | Content Studio के बदलाव website पर लगाता है + photo/video/PDF viewer (lightbox) |
| `content.json` | Studio से Save किया हुआ data (अभी `{}` है — website default content दिखाती है) |
| `admin.html` + `admin.css` + `admin.js` | **Content Studio** — edit करने का आसान panel |
| `github-backend.js` | **GitHub online backend** — content.json + photos/videos/PDF को repo में save करता है |
| `server.py` + `start-studio.bat` | Local **Server mode** (internet के बिना preview के लिए; Python में, कोई extra install नहीं) |
| `content.backup.json` | Local Server mode में Save से पहले का अपने आप बना backup (GitHub पर नहीं जाता) |
| `assets/uploads/` | Studio से upload हुई photos / videos / PDFs यहाँ (repo में) save होती हैं |
| `assets/brand/` | Logo वाला design (`jabalstay-logo.jpg`) |
| `.gitignore` | Local junk files (जैसे `__pycache__`, `content.backup.json`) को git से बाहर रखता है |

---

## ✏️ Content Studio से online edit कैसे करें? (रोज़ का तरीका)

### Step 1 — Studio खोलें
Browser (mobile या laptop, कहीं से भी) में खोलें:
**https://ayushinema121-sudo.github.io/an-creative/admin.html**

- ऊपर नीला badge दिखेगा: **🔵 GitHub mode — online save** (या पहली बार "token बाकी है")।
- पहली बार **💾 Backup & Help** tab → **🔗 GitHub Connect** card में token जोड़ना है (नीचे "Step 0")। यह सिर्फ एक बार करना है — उसी browser में हमेशा याद रहेगा।

### Step 0 — पहली बार: GitHub token जोड़ें (2 minute)
1. **https://github.com/settings/personal-access-tokens/new** खोलें (GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token)।
2. **Token name:** `AN Creative Studio` लिखें। **Expiration:** 1 year (या अपनी पसंद)।
3. **Repository access:** “Only select repositories” चुनकर **`an-creative`** चुनें।
4. **Permissions → Repository permissions → Contents** को **Read and write** करें (बाकी कुछ बदलने की ज़रूरत नहीं)।
5. **Generate token** दबाकर `github_pat_…` copy करें।
6. Studio के **💾 Backup & Help** tab में token box में paste करके **🔗 Connect करें** दबाएँ। हरा message आए तो connect हो गया — token box अपने आप खाली हो जाएगा (token browser में सुरक्षित save हो गया है)।
- **Owner / Repository / Branch** पहले से भरे होंगे: `ayushinema121-sudo` / `an-creative` / `main` — इन्हें बदलने की ज़रूरत नहीं।
- 🔒 Token सिर्फ इसी browser में रहता है। Public/shared computer पर न जोड़ें। लीक हो जाए तो GitHub से token **Revoke** करके यहाँ नया जोड़ें।
- 🗑️ **Token हटाएँ** दबाकर इसे कभी भी इस browser से हटा सकते हैं (GitHub पर token अपने आप revoke नहीं होता)।

### Step 2 — जो बदलना है वो करें
ऊपर 4 tabs हैं:

| Tab | यहाँ क्या कर सकते हैं |
|---|---|
| 🗂️ **Projects** | Website, YouTube Comment Reply Agent, Email Reply Agent के title / description / link बदलें। हर project में **➕ Photo / Video / PDF जोड़ें** से demo video, screenshot या PDF लगाएँ। नीचे **➕ नया Project जोड़ें** से नया project card भी बना सकते हैं। |
| 📖 **Book** | किताब का नाम, 2–3 लाइन का विवरण, cover पर लिखा text, **Front Cover photo**, और **किताब की PDF** upload करें (या PDF का link लगाएँ)। Save करने पर website पर cover और **📄 किताब की PDF देखें** बटन अपने आप आ जाएँगे। |
| 🖼️ **Gallery** | Branding / Thumbnails / PPT / Posters की 9 items में title, tag, category बदलें और **📷 Image लगाएँ** से अपनी photo लगाएँ। PPT वगैरह के लिए **📄 PDF जोड़ें** भी है। नीचे **➕ नया Design जोड़ें** से नए design जोड़ें। |
| 💾 **Backup & Help** | GitHub Connect, पूरी guide, live website link, limits, backup download/restore और "सब कुछ default पर लौटाएँ" का option। |

### Step 3 — 💾 Save करें
ऊपर दाईं तरफ **💾 Save करें** दबाएँ।
- जो नई photos/videos/PDFs आपने जोड़ी हैं, वो **Save दबाने पर** GitHub में upload होती हैं, और `content.json` भी साथ में **एक ही commit** में save होता है।
- Button पर progress दिखेगा ("File 1 / 3 upload हो रही है…") — हरा message आए ("✅ Save हो गया!") तब तक रुकें।
- ⚠️ Save से पहले Studio का tab बंद न करें — अभी upload न हुई files tab की memory में रहती हैं; बंद करने पर वो चली जाएँगी (फिर से जोड़नी पड़ेंगी)।
- Save पूरा होने तक page refresh भी न करें।

### Step 4 — 🌐 Website देखें (1–2 minute बाद)
- **👁️ Website देखें** दबाकर (या ऊपर दिया live link खोलकर) अपना काम check करें।
- GitHub Pages हर Save के बाद website अपने आप rebuild करता है — इसमें लगभग **1–2 minute** लगते हैं। अगर तुरंत पुराना content दिखे तो थोड़ा रुककर page refresh करें।
- Photo, video या PDF वाली चीज़ों पर click करने से वो **बड़ी होकर खुलती हैं** (photo viewer / video player / PDF viewer)।
- कुछ गलत लगे तो Studio में वापस जाकर बदलें और फिर Save करें (दूसरी बार Save सिर्फ content.json अपडेट करता है, फिर 1–2 minute में live)।

### 💡 Save से जुड़ी खास बातें
- **एक Save = एक commit = एक build:** GitHub Pages पर 1 घंटे में लगभग **10 builds** की soft limit है। इसलिए कई photos एक साथ जोड़ें और **एक ही बार Save** करें (हर photo के लिए अलग-अलग बार Save न करें)।
- **File size:** GitHub mode में एक photo/video/PDF अधिकतम **50 MB** तक। Video बड़ी हो तो compress करें (VN / HandBrake) या YouTube पर डालकर link दें।
- **Site size:** GitHub Pages की मुफ्त limit लगभग **1 GB** (published site) और 100 GB/month bandwidth — सामान्य portfolio के लिए बहुत ज़्यादा।
- **एक ही file कई जगह:** अगर एक ही photo project + gallery + book cover में लगी है, तो Studio उसे हर जगह अलग-अलग upload करता है (हर जगह का अपना URL रहता है) — इसमें कोई दिक्कत नहीं।
- **हटाना:** Studio से photo/video/PDF हटाकर Save करने पर website से वो हट जाती है (repo में पुरानी file पड़ी रह सकती है — website पर दिखती नहीं)।

---

## 🔵 GitHub mode vs 🟢 Server mode vs 🟡 Preview mode

| Mode | कब दिखता है | Save कहाँ होता है | कब इस्तेमाल करें |
|---|---|---|---|
| 🔵 **GitHub mode** | Online website का `admin.html` खोलने पर (GitHub Pages / Netlify) | सीधे GitHub repo में → 1–2 min में live | **रोज़ की editing के लिए** — laptop या mobile कहीं से भी |
| 🟢 **Server mode** | फोल्डर में `start-studio.bat` double-click करने पर (`http://127.0.0.1:8000/admin.html`) | इसी computer की files `content.json` + `assets/uploads/` में | Internet के बिना / local preview; फिर `git push` करके online भेजें |
| 🟡 **Preview mode** | `admin.html` को सीधे double-click करने पर (`file://`) | सिर्फ उसी browser में (localStorage + IndexedDB) | बस जल्दी try करने के लिए — live website पर नहीं जाता |

### 🟢 Local Server mode (internet के बिना)
1. फोल्डर `AN-Creative` में **`start-studio.bat`** पर double-click करें (या terminal में `python server.py`)।
2. Browser अपने आप `http://127.0.0.1:8000/admin.html` खोलता है — हरा badge: **🟢 Server mode — files में save होगा**।
3. Edit + Save करें — बदलाव उसी फोल्डर में save होते हैं। Local website `http://127.0.0.1:8000/index.html` पर दिखती है।
4. Online भेजने के लिए काली window बंद करें (या `Ctrl + C`), फिर उसी फोल्डर में terminal खोलकर:
   ```
   git add -A
   git commit -m "Studio update"
   git push
   ```
   1–2 minute में live website update हो जाएगी।
- यह server सिर्फ आपके computer (127.0.0.1) पर चलता है, internet पर किसी के लिए खुला नहीं होता।

### 🟡 Preview mode
`admin.html` पर सीधे double-click करने पर पीला badge दिखता है: **🟡 Preview mode — सिर्फ इसी browser में**। बदलाव सिर्फ उसी browser में दिखते हैं — live website पर नहीं जाते। असली editing के लिए हमेशा ऊपर वाला online **GitHub mode** (या local Server mode) इस्तेमाल करें।

---

## 💾 Backup और Restore
Backup में सिर्फ texts / links / settings जाते हैं (photos, videos, PDFs नहीं):
- **⬇️ Backup download करें** → `an-creative-backup-तारीख.json` file download होगी। इसे Google Drive या WhatsApp "Self" में save रखें।
- **📤 Backup restore करें** → वही file चुनें → **💾 Save करें**। (Restore करने पर photos/videos दोबारा upload करनी पड़ सकती हैं।)
- **♻️ सब कुछ default पर लौटाएँ** → सारे बदलाव हटकर website पहले जैसी हो जाएगी (यह वापस नहीं आता, सावधानी से दबाएँ; GitHub mode में यह भी एक Save commit है)।
- GitHub mode में Save से पहले जोड़ी गई (अभी upload न हुई) files backup में नहीं आतीं — पहले Save करें, फिर backup लें।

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
8. **Custom domain** (optional) — अभी address `ayushinema121-sudo.github.io/an-creative/` है; अपना domain (जैसे `ancreative.in`) जुड़वाना हो तो बताएँ

---

## 🛠️ Manual तरीका (advanced — सिर्फ ज़रूरत पड़ने पर)
Studio से बाहर की चीज़ें बदलनी हों (जैसे profile photo, hero text, contact info) तो `index.html` (या `style.css`) को Notepad / VS Code में खोलें और **Ctrl + H** (Find & Replace) से बदलें:

| क्या ढूँढें | कहाँ है | क्या लिखें |
|---|---|---|
| `asdf93231@gmail.com` | Contact section + `script.js` की पहली लाइन `CONTACT_EMAIL` | नई email (दोनों जगह) |
| `919302318934` और `+91 93023 18934` | WhatsApp link और नंबर | नया नंबर |
| `https://www.instagram.com/amannemacreative/` | Contact + footer | Instagram link |
| `[किताब का नाम]` / `किताब का नाम यहाँ` | Book card / cover (default) | किताब का नाम (या Studio → Book इस्तेमाल करें) |

बदलने के बाद online भेजने के लिए:
```
git add -A
git commit -m "manual update"
git push
```
1–2 minute में live website update हो जाएगी। (यहाँ git के लिए इस computer में पहले से सेव login/credential इस्तेमाल होता है; repo का commit name "AN Creative" सेट है।)

---

## 📬 Contact form को असली बनाना (optional)
अभी form आपके email app (Gmail आदि) में `asdf93231@gmail.com` पर message लिखकर खोलता है — आपको बस Send दबाना होता है। अगर चाहते हैं कि message सीधे inbox में आए, तो **Formspree** (formspree.io) या **FormSubmit** (formsubmit.co) जैसी फ्री सर्विस लग सकती है — बताइए, मैं जोड़ दूँगा।

---

## 📌 ध्यान रखें
- Knowledge Bank के नियम के हिसाब से **AN Creative** और **जय बजरंग कृषि केंद्र** की पहचान अलग रखी गई है — कृषि दुकान की जानकारी इस वेबसाइट पर नहीं है।
- Paid clients के नाम, फोन, email, OTP, password, bank details जैसी private जानकारी website या public GitHub repo में न डालें।
- `admin.html` की link किसी को भेजने की ज़रूरत नहीं; बिना आपके GitHub token के कोई उसे edit नहीं कर सकता। **Token कभी किसी को न दिखाएँ।**
- Logo वाली image Knowledge Bank फोल्डर से ली गई है (website के लिए 1200px JPEG में बदली गई है)।

---

कुछ भी बदलने में दिक्कत हो या नई जानकारी भेजनी हो तो बताइए — मैं तुरंत update कर दूँगा। 🙌
