# AN Creative — Portfolio Website

**Aman Nema** (AN Creative) की फ्रीलांस / पोर्टफोलियो वेबसाइट — Websites, Video Editing & AI Video Creation, Design (Thumbnails, Posters, Logos, PPT), YouTube Management और AI Automation।

🌐 **Live website:** https://ayushinema121-sudo.github.io/an-creative/

## ✨ क्या है इस वेबसाइट में

- **Hero + About** — Aman Nema, Founder AN Creative (Chhindwara, Madhya Pradesh)
- **Work / Projects** — Student Room Search & Owner Listing Website, YouTube Comment Reply Agent, AI Email Reply Agent, Book
- **YouTube Channels** — GyanJalsa और DharoharSpot
- **Design Gallery** — Branding, Thumbnails, PPT और Posters (सिर्फ असली काम दिखते हैं; photo/PDF जुड़ने पर अपने आप जुड़ते जाते हैं)
- **Services** — 8 service groups, हर काम के लिए Custom Quote
- **Contact** — WhatsApp, Email, Instagram और contact form
- **Lightbox viewer** — photo, video और PDF बड़ा करके देखने के लिए
- **Responsive** — mobile, tablet और desktop पर

## 🗂️ फाइलें

| फाइल / फोल्डर | काम |
|---|---|
| `index.html` | Website का main page और default content |
| `style.css` | Design, animations और responsive layout |
| `script.js` | Navigation, typing effect, gallery filter, contact form (email app खोलता है) |
| `content-loader.js` | `content.json` के बदलाव website पर लगाता है + media viewer (lightbox) |
| `content.json` | Website का editable content (Studio से Save होता है; खाली `{}` हो तो default content दिखता है) |
| `assets/brand/` | Logo / brand design sample |
| `assets/uploads/` | Website पर दिखने वाली photos, videos और PDFs |

## 🛠️ Tech

Pure static website — **HTML, CSS, JavaScript** (कोई build step या framework नहीं)। **GitHub Pages** पर free host है, इसलिए कोई server या database खर्च नहीं।

## ✏️ Content update कैसे होता है?

Website का content और media एक अलग **private Content Studio** (private GitHub repo `an-creative-studio`, मालिक के computer पर) से manage होता है। वह Studio `content.json` और `assets/uploads/` की files सीधे इस repo में commit करता है, और GitHub Pages 1–2 minute में website update कर देता है।

सुरक्षा के लिए इस public repo में कोई admin panel, token या private जानकारी नहीं है।

## 📬 Contact

- **Email:** asdf93231@gmail.com
- **WhatsApp / Call:** +91 93023 18934
- **Instagram:** https://www.instagram.com/amannemacreative/
- **YouTube:** https://youtube.com/@gyanjalsa • https://youtube.com/@dharoharspot
- **Location:** Chhindwara, Madhya Pradesh
