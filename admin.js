/* =========================================================
   AN Creative — admin.js (Content Studio)
   -----------------------------------------
   दो modes में काम करता है:
   • Server mode  : start-studio.bat / python server.py से खोलने पर
                    → बदलाव content.json + assets/uploads में save होते हैं
   • Preview mode : admin.html सीधे double-click से खोलने पर
                    → बदलाव सिर्फ इसी browser में (localStorage + IndexedDB)
   ========================================================= */
(() => {
  "use strict";

  const AC_DATA_KEY = "ancreative_data_v1";
  const AC_DB_NAME = "ancreative_media";
  const AC_DB_STORE = "media";
  const AC_DB_VERSION = 1;

  const CATS = [
    { value: "brand", label: "🎨 Branding" },
    { value: "thumbnail", label: "🎬 Thumbnail" },
    { value: "ppt", label: "📊 PPT" },
    { value: "poster", label: "🖼️ Poster" },
  ];

  const PROJECT_META = [
    { key: "website", icon: "🌐", name: "Website Project", hint: "Live website वाला card" },
    { key: "comment", icon: "💬", name: "YouTube Comment Reply Agent", hint: "AI agent project card" },
    { key: "email", icon: "📧", name: "Email Reply Agent", hint: "AI agent project card" },
  ];

  // Gallery के default items (index.html के क्रम में) — artNo placeholder के रंग के लिए
  const DEFAULT_GALLERY_ITEMS = [
    { id: "brand-1", title: "JabalStay — Logo & Brand Kit", tag: "Logo / Branding", category: "brand", defaultImg: "assets/brand/jabalstay-logo.jpg" },
    { id: "thumb-1", title: "YouTube Thumbnail", tag: "Thumbnail Design", category: "thumbnail" },
    { id: "thumb-2", title: "Tech Review Thumbnail", tag: "Thumbnail Design", category: "thumbnail" },
    { id: "thumb-3", title: "Vlog Thumbnail", tag: "Thumbnail Design", category: "thumbnail" },
    { id: "ppt-1", title: "Business Deck", tag: "PPT Design", category: "ppt" },
    { id: "ppt-2", title: "Education Deck", tag: "PPT Design", category: "ppt" },
    { id: "poster-1", title: "Event Poster", tag: "Poster Design", category: "poster" },
    { id: "poster-2", title: "Offer Poster", tag: "Poster Design", category: "poster" },
    { id: "poster-3", title: "Social Media Poster", tag: "Poster Design", category: "poster" },
  ];

  /* ---------- state ---------- */
  let state = defaults();
  let isServer = false;
  let offlineMedia = {};   // id -> { url, name, kind }  (Preview mode की files)
  let dirty = false;
  let pickerHandler = null;
  let toastTimer = null;

  /* =========================================================
     Defaults
     ========================================================= */
  function defaults() {
    const gallery = {};
    DEFAULT_GALLERY_ITEMS.forEach((it) => {
      gallery[it.id] = { title: it.title, tag: it.tag, category: it.category, img: null, pdf: null };
    });

    return {
      version: 1,
      projects: {
        website: {
          title: "Student Room Search & Owner Listing Website",
          tag: "Web Development",
          badge: "🌐 Website",
          desc: "Students के लिए rooms/PG search करने और owners के लिए अपने rooms list करने की पूरी website — मैंने अकेले बनाई (AI coding tools, Firebase, HTML, CSS, JS)।",
          link: "https://jabalpur-estuye.web.app/",
          linkText: "Live Website देखें",
          media: [],
        },
        comment: {
          title: "YouTube Comment Reply Agent",
          tag: "AI Automation",
          badge: "💬 AI Agent",
          desc: "नए comments पढ़कर intent समझता है और contextual reply लिखकर खुद post करता है — लगभग हर 30 सेकंड में एक reply। Abusive/spam comments अलग review folder में जाते हैं।",
          link: "#contact",
          linkText: "Private prototype — Demo के लिए बात करें",
          media: [],
        },
        email: {
          title: "AI Email Reply Agent",
          tag: "AI Automation",
          badge: "📧 AI Agent",
          desc: "Emails को समझकर smart और professional reply तैयार करने वाला agent — आपकी ज़रूरत के हिसाब से custom बनाया जाता है।",
          link: "#contact",
          linkText: "Demo के लिए बात करें",
          media: [],
        },
      },
      customProjects: [],
      book: {
        title: "मेरी किताब — [किताब का नाम]",
        desc: "यहाँ किताब के बारे में 2 लाइन लिखें — किस विषय पर है और readers को क्या सिखाएगी। (किताब का नाम, cover और link भेजते ही update हो जाएगा।)",
        coverTitle: "MY BOOK",
        coverSub: "किताब का नाम यहाँ",
        author: "by Aman Nema",
        link: "#contact",
        linkText: "किताब के बारे में पूछें",
        cover: null,
        pdf: null,
        pdfLink: "",
      },
      gallery,
      customGallery: [],
    };
  }

  function normalize(loaded) {
    const base = defaults();
    if (!loaded || typeof loaded !== "object") return base;

    // ---- default projects ----
    const lp = loaded.projects && typeof loaded.projects === "object" ? loaded.projects : {};
    Object.keys(base.projects).forEach((k) => {
      const src = lp[k];
      if (src && typeof src === "object") {
        base.projects[k] = Object.assign({}, base.projects[k], src);
        if (!Array.isArray(base.projects[k].media)) base.projects[k].media = [];
      }
    });

    // ---- custom projects ----
    if (Array.isArray(loaded.customProjects)) {
      base.customProjects = loaded.customProjects
        .filter((p) => p && typeof p === "object")
        .map((p) => ({
          title: p.title || "",
          tag: p.tag || "Project",
          badge: p.badge || "✨ Project",
          desc: p.desc || "",
          link: p.link || "",
          linkText: p.linkText || "Project देखें",
          media: Array.isArray(p.media) ? p.media : [],
        }));
    }

    // ---- book ----
    if (loaded.book && typeof loaded.book === "object") {
      base.book = Object.assign({}, base.book, loaded.book);
    }

    // ---- default gallery items ----
    const lg = loaded.gallery && typeof loaded.gallery === "object" ? loaded.gallery : {};
    Object.keys(base.gallery).forEach((id) => {
      const src = lg[id];
      if (src && typeof src === "object") {
        base.gallery[id] = Object.assign({}, base.gallery[id], src);
      }
    });

    // ---- custom gallery ----
    if (Array.isArray(loaded.customGallery)) {
      base.customGallery = loaded.customGallery
        .filter((g) => g && typeof g === "object")
        .map((g) => ({
          title: g.title || "",
          tag: g.tag || "Design",
          category: CATS.some((c) => c.value === g.category) ? g.category : "poster",
          img: g.img || null,
          pdf: g.pdf || null,
        }));
    }

    return base;
  }

  /* =========================================================
     Small helpers
     ========================================================= */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }

  function setPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null) cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function uid() {
    return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function kindOf(file) {
    const t = (file.type || "").toLowerCase();
    const n = (file.name || "").toLowerCase();
    if (t.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/.test(n)) return "image";
    if (t.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogv)$/.test(n)) return "video";
    if (t === "application/pdf" || /\.pdf$/.test(n)) return "pdf";
    return "";
  }

  function toast(msg, kind, ms) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "adm-toast show" + (kind ? " " + kind : "");
    clearTimeout(toastTimer);
    if (ms !== 0) {
      toastTimer = setTimeout(() => el.classList.remove("show"), ms || 2800);
    }
  }

  function setDirty(v) {
    dirty = !!v;
    const saveBtn = $("#saveBtn");
    if (saveBtn && saveBtn.dataset.busy !== "1") {
      saveBtn.textContent = dirty ? "💾 Save करें •" : "💾 Save करें";
    }
  }

  /* =========================================================
     IndexedDB (सिर्फ Preview mode की files के लिए)
     ========================================================= */
  function openDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("IndexedDB उपलब्ध नहीं है"));
      const req = indexedDB.open(AC_DB_NAME, AC_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AC_DB_STORE)) {
          db.createObjectStore(AC_DB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(AC_DB_STORE, "readwrite");
      tx.objectStore(AC_DB_STORE).put(item);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }

  async function idbGetAll() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(AC_DB_STORE, "readonly");
        const req = tx.objectStore(AC_DB_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      });
    } catch (e) {
      return [];
    }
  }

  async function idbDelete(id) {
    try {
      const db = await openDB();
      await new Promise((resolve) => {
        const tx = db.transaction(AC_DB_STORE, "readwrite");
        tx.objectStore(AC_DB_STORE).delete(id);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); resolve(); };
      });
    } catch (e) { /* ignore */ }
  }

  async function loadOfflineMedia() {
    offlineMedia = {};
    const items = await idbGetAll();
    items.forEach((m) => {
      if (m && m.id && m.blob) {
        offlineMedia[m.id] = {
          url: URL.createObjectURL(m.blob),
          name: m.name || "",
          kind: m.kind || "",
        };
      }
    });
  }

  // जो files अब कहीं इस्तेमाल नहीं हो रहीं, उन्हें browser storage से हटाएँ
  async function cleanupOfflineMedia() {
    if (isServer) return;
    try {
      const used = new Set();
      JSON.stringify(state, (k, v) => {
        if (v && typeof v === "object" && v.id && !v.url) used.add(v.id);
        return v;
      });
      const all = await idbGetAll();
      for (const item of all) {
        if (!used.has(item.id)) {
          await idbDelete(item.id);
          if (offlineMedia[item.id]) {
            URL.revokeObjectURL(offlineMedia[item.id].url);
            delete offlineMedia[item.id];
          }
        }
      }
    } catch (e) { /* ignore */ }
  }

  /* =========================================================
     Media helpers
     ========================================================= */
  function mediaUrl(m) {
    if (!m) return "";
    if (m.url) return m.url;
    if (m.id && offlineMedia[m.id]) return offlineMedia[m.id].url;
    return "";
  }

  async function uploadFile(file) {
    const kind = kindOf(file);
    if (!kind) {
      throw new Error("सिर्फ photo (JPG/PNG/WEBP), video (MP4/WEBM/MOV) या PDF ही चलेगी।");
    }

    if (isServer) {
      const res = await fetch("api/upload?name=" + encodeURIComponent(file.name || "file"), {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      let j = null;
      try { j = await res.json(); } catch (e) { /* ignore */ }
      if (!res.ok || !j || !j.ok) {
        throw new Error((j && j.error) || "Upload fail हो गया — फिर से try करें।");
      }
      return { id: uid(), name: file.name || j.name || "file", kind, url: j.url };
    }

    // Preview mode — browser (IndexedDB) में रखें
    const id = uid();
    await idbPut({ id, name: file.name || "file", kind, blob: file, size: file.size, added: Date.now() });
    offlineMedia[id] = { url: URL.createObjectURL(file), name: file.name || "file", kind };
    return { id, name: file.name || "file", kind };
  }

  function pickFiles(opts) {
    const inp = $("#filePicker");
    if (!inp) return;
    inp.value = "";
    inp.accept = opts.accept || "";
    inp.multiple = !!opts.multiple;
    pickerHandler = opts.onFiles;
    inp.click();
  }

  /* =========================================================
     Render — Projects
     ========================================================= */
  function textField(label, path, value, opts) {
    opts = opts || {};
    const hint = opts.hint ? '<small class="adm-hint">' + esc(opts.hint) + "</small>" : "";
    return (
      '<label class="adm-field"><span>' + esc(label) + "</span>" + hint +
      '<input type="text" data-bind="' + esc(path) + '" value="' + esc(value) + '" placeholder="' + esc(opts.placeholder || "") + '" autocomplete="off" spellcheck="false">' +
      "</label>"
    );
  }

  function areaField(label, path, value, rows) {
    return (
      '<label class="adm-field"><span>' + esc(label) + "</span>" +
      '<textarea data-bind="' + esc(path) + '" rows="' + (rows || 3) + '">' + esc(value) + "</textarea>" +
      "</label>"
    );
  }

  function mediaChipHtml(m, target, index) {
    const url = mediaUrl(m);
    const kind = m.kind || "";
    let thumb;
    if (kind === "image" && url) {
      thumb = '<img src="' + esc(url) + '" alt="">';
    } else if (kind === "video") {
      thumb = (url ? '<video src="' + esc(url) + '" muted preload="metadata"></video>' : '<span class="adm-chip-ico">🎬</span>') +
        '<span class="adm-chip-play">▶</span>';
    } else {
      thumb = '<span class="adm-chip-ico">📄</span>';
    }
    const kindLabel = kind === "image" ? "Photo" : kind === "video" ? "Video" : kind === "pdf" ? "PDF" : "File";
    return (
      '<div class="adm-chip">' +
        '<span class="adm-chip-thumb">' + thumb + "</span>" +
        '<span class="adm-chip-info"><b>' + esc(m.name || kindLabel) + "</b><small>" + kindLabel + "</small></span>" +
        '<button type="button" class="adm-icon-btn adm-icon-btn-danger" data-action="remove-media" data-target="' + esc(target) + '" data-index="' + index + '" title="हटाएँ" aria-label="हटाएँ">✕</button>' +
      "</div>"
    );
  }

  function projectCardHtml(pathPrefix, p, meta, isCustom, index) {
    const mediaPath = pathPrefix + ".media";
    const mediaList = Array.isArray(p.media) ? p.media : [];
    const chips = mediaList.length
      ? mediaList.map((m, i) => mediaChipHtml(m, mediaPath, i)).join("")
      : '<p class="adm-empty">अभी कोई photo / video / PDF नहीं जोड़ा गया।</p>';

    const heading = isCustom ? "Custom Project " + (index + 1) : meta.name;
    const sub = isCustom ? "आपका जोड़ा हुआ project card" : meta.hint;
    const icon = isCustom ? "✨" : meta.icon;

    return (
      '<article class="adm-card">' +
        '<header class="adm-card-head">' +
          '<div class="adm-card-title"><span class="adm-card-ico">' + icon + "</span>" +
            "<div><h3>" + esc(heading) + "</h3><small>" + esc(sub) + "</small></div>" +
          "</div>" +
          (isCustom
            ? '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-action="remove-custom-project" data-index="' + index + '">🗑️ यह Project हटाएँ</button>'
            : "") +
        "</header>" +

        '<div class="adm-grid-2">' +
          textField("Title (project का नाम)", pathPrefix + ".title", p.title || "") +
          textField("Tag (छोटा label)", pathPrefix + ".tag", p.tag || "", { placeholder: "e.g. AI Automation" }) +
        "</div>" +

        '<div class="adm-grid-2">' +
          textField("Badge (ऊपर कोने का label)", pathPrefix + ".badge", p.badge || "", { placeholder: "e.g. 🤖 AI Agent" }) +
          textField("Link (button कहाँ जाए)", pathPrefix + ".link", p.link || "", {
            placeholder: "#contact या https://...",
            hint: "अपनी website का link, YouTube link, या #contact (contact section पर ले जाने के लिए)",
          }) +
        "</div>" +

        textField("Link पर लिखा text", pathPrefix + ".linkText", p.linkText || "", { placeholder: "Demo के लिए बात करें" }) +

        areaField("Description (2–3 लाइन)", pathPrefix + ".desc", p.desc || "", 3) +

        '<div class="adm-media-block">' +
          '<div class="adm-media-head">' +
            "<div><b>📎 Photos / Videos / PDFs</b>" +
              "<small>जैसे Comment Agent का demo video, Email Agent का screenshot, या project की PDF — ये project card में दिखेंगी और click करने पर बड़ी होकर खुलेंगी।</small>" +
            "</div>" +
            '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-multi" data-target="' + esc(mediaPath) + '" data-accept="image/*,video/*,application/pdf">➕ Photo / Video / PDF जोड़ें</button>' +
          "</div>" +
          '<div class="adm-chips">' + chips + "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProjects() {
    const el = $("#projectsEditor");
    if (!el) return;
    const parts = [];
    parts.push('<div class="adm-note">💡 यहाँ projects के texts बदलें और हर project में photos, videos या PDF जोड़ें। नीचे से अपना <b>नया project</b> भी जोड़ सकते हैं। बदलाव के बाद ऊपर <b>💾 Save करें</b> दबाना न भूलें।</div>');

    PROJECT_META.forEach((meta) => {
      parts.push(projectCardHtml("projects." + meta.key, state.projects[meta.key], meta, false));
    });

    (state.customProjects || []).forEach((p, i) => {
      parts.push(projectCardHtml("customProjects." + i, p, null, true, i));
    });

    parts.push('<button type="button" class="adm-add-btn" data-action="add-custom-project">➕ नया Project जोड़ें</button>');
    el.innerHTML = parts.join("");
  }

  /* =========================================================
     Render — Book
     ========================================================= */
  function renderBook() {
    const el = $("#bookEditor");
    if (!el) return;
    const b = state.book;

    const coverUrl = mediaUrl(b.cover);
    const coverPreview = coverUrl
      ? '<img class="adm-book-preview-img" src="' + esc(coverUrl) + '" alt="Book cover preview">'
      : '<div class="adm-book-mock" aria-hidden="true">' +
          "<small>BOOK COVER</small>" +
          "<b>" + esc(b.coverTitle || "MY BOOK") + "</b>" +
          "<i></i>" +
          "<span>" + esc(b.coverSub || "") + "</span>" +
          "<em>" + esc(b.author || "") + "</em>" +
        "</div>";

    const coverBtns = b.cover
      ? '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="book.cover" data-accept="image/*" data-kind="image">🔄 Front Cover बदलें</button>' +
        '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-action="remove-slot" data-target="book.cover">✕ हटाएँ</button>'
      : '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="book.cover" data-accept="image/*" data-kind="image">📷 Front Cover photo लगाएँ</button>';

    const pdfRow = b.pdf
      ? '<div class="adm-pdf-row">' +
          "<span>📄</span>" +
          '<span class="adm-pdf-name">' + esc(b.pdf.name || "Book.pdf") + "</span>" +
          '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="book.pdf" data-accept="application/pdf" data-kind="pdf">🔄 PDF बदलें</button>' +
          '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-action="remove-slot" data-target="book.pdf">✕ हटाएँ</button>' +
        "</div>"
      : '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="book.pdf" data-accept="application/pdf" data-kind="pdf">📄 किताब की PDF upload करें</button>';

    el.innerHTML =
      '<div class="adm-note">📖 यहाँ किताब का नाम, विवरण, front cover photo और PDF लगाएँ। Save करने पर website के Book card में cover और <b>📄 किताब की PDF देखें</b> बटन अपने आप आ जाएँगे।</div>' +

      '<article class="adm-card">' +
        '<header class="adm-card-head">' +
          '<div class="adm-card-title"><span class="adm-card-ico">📖</span><div><h3>Book Card</h3><small>Work section में दिखने वाला किताब का card</small></div></div>' +
        "</header>" +

        '<div class="adm-book-layout">' +
          '<div class="adm-book-side">' +
            coverPreview +
            '<div class="adm-side-actions">' + coverBtns + "</div>" +
            '<small class="adm-hint">' + (coverUrl ? "असली cover लगा हुआ है ✓" : "अभी mock cover दिख रहा है — अपनी cover photo लगाएँ") + "</small>" +
          "</div>" +

          '<div class="adm-stack">' +
            textField("किताब का नाम (website पर heading)", "book.title", b.title || "", { placeholder: "e.g. मेरी किताब का नाम" }) +
            areaField("किताब के बारे में (2–3 लाइन)", "book.desc", b.desc || "", 3) +
            '<div class="adm-grid-2">' +
              textField("Cover पर छोटा title", "book.coverTitle", b.coverTitle || "", { placeholder: "MY BOOK" }) +
              textField("Cover पर sub-title", "book.coverSub", b.coverSub || "", { placeholder: "किताब का नाम यहाँ" }) +
            "</div>" +
            '<div class="adm-grid-2">' +
              textField("Author line", "book.author", b.author || "", { placeholder: "by Aman Nema" }) +
              textField("Link (button कहाँ जाए)", "book.link", b.link || "", { placeholder: "#contact या https://...", hint: "Buy link, Amazon link, या #contact" }) +
            "</div>" +
            textField("Link पर लिखा text", "book.linkText", b.linkText || "", { placeholder: "किताब के बारे में पूछें" }) +
          "</div>" +
        "</div>" +

        '<div class="adm-media-block">' +
          '<div class="adm-media-head">' +
            "<div><b>📄 किताब की PDF</b>" +
              "<small>अपनी किताब की PDF file upload करें — website पर \"किताब की PDF देखें\" बटन से visitors उसे पढ़ पाएँगे। या नीचे PDF का link लगा दें।</small>" +
            "</div>" +
          "</div>" +
          pdfRow +
          '<label class="adm-field"><span>या PDF का link (optional)</span>' +
            '<input type="text" data-bind="book.pdfLink" value="' + esc(b.pdfLink || "") + '" placeholder="https://... (Google Drive / website link)" autocomplete="off" spellcheck="false">' +
          "</label>" +
          '<small class="adm-hint">अगर PDF file upload की है तो वही चलेगी; नहीं तो ऊपर वाला link इस्तेमाल होगा।</small>' +
        "</div>" +
      "</article>";
  }

  /* =========================================================
     Render — Gallery
     ========================================================= */
  function catLabel(value) {
    const c = CATS.find((x) => x.value === value);
    return c ? c.label : value;
  }

  function galleryCardHtml(item, pathPrefix, opts) {
    opts = opts || {};
    const isCustom = !!opts.isCustom;
    const idx = opts.index || 0;
    const artNo = opts.artNo || ((idx % 8) + 1);

    const imgUrl = mediaUrl(item.img);
    const defaultImg = opts.defaultImg || "";
    const previewSrc = imgUrl || defaultImg;

    const preview = previewSrc
      ? '<img src="' + esc(previewSrc) + '" alt="">'
      : '<div class="placeholder-art art-' + artNo + '" aria-hidden="true">' +
          '<span class="art-icon">🖼️</span>' +
          '<span class="art-label">' + esc(item.title || "Design") + "</span>" +
        "</div>";

    const catOptions = CATS.map((c) =>
      '<option value="' + c.value + '"' + (item.category === c.value ? " selected" : "") + ">" + c.label + "</option>"
    ).join("");

    const imgBtns = item.img
      ? '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="' + esc(pathPrefix + ".img") + '" data-accept="image/*" data-kind="image">🔄 Image बदलें</button>' +
        '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-action="remove-slot" data-target="' + esc(pathPrefix + ".img") + '">✕ Image हटाएँ</button>'
      : '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="' + esc(pathPrefix + ".img") + '" data-accept="image/*" data-kind="image">📷 Image लगाएँ</button>';

    const pdfRow = item.pdf
      ? '<div class="adm-pdf-row">' +
          "<span>📄</span>" +
          '<span class="adm-pdf-name">' + esc(item.pdf.name || "Document.pdf") + "</span>" +
          '<button type="button" class="adm-btn adm-btn-add adm-btn-sm" data-action="upload-single" data-target="' + esc(pathPrefix + ".pdf") + '" data-accept="application/pdf" data-kind="pdf">🔄 बदलें</button>' +
          '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-action="remove-slot" data-target="' + esc(pathPrefix + ".pdf") + '">✕ हटाएँ</button>' +
        "</div>"
      : '<button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-action="upload-single" data-target="' + esc(pathPrefix + ".pdf") + '" data-accept="application/pdf" data-kind="pdf">📄 PDF जोड़ें (optional)</button>';

    const customBadge = isCustom ? "✨ नया Design" : "असली Gallery Item";
    const previewTag = isCustom && !previewSrc ? "नया Design" : catLabel(item.category);

    return (
      '<article class="adm-gcard">' +
        '<div class="adm-gpreview">' +
          preview +
          '<span class="adm-gtag">' + esc(previewTag) + "</span>" +
        "</div>" +
        '<div class="adm-gbody">' +
          (isCustom
            ? '<div class="adm-gcard-actions"><span class="adm-hint">' + customBadge + "</span>" +
                '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" style="margin-left:auto" data-action="remove-custom-gallery" data-index="' + idx + '">🗑️ हटाएँ</button></div>'
            : "") +
          '<div class="adm-grid-2">' +
            textField("Title", pathPrefix + ".title", item.title || "") +
            textField("Tag (छोटा label)", pathPrefix + ".tag", item.tag || "") +
          "</div>" +
          '<label class="adm-field"><span>Category (filter में कहाँ दिखे)</span>' +
            '<select data-bind="' + esc(pathPrefix + ".category") + '">' + catOptions + "</select>" +
          "</label>" +
          '<div class="adm-gcard-actions">' + imgBtns + "</div>" +
          '<div class="adm-gcard-actions">' + pdfRow + "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderGallery() {
    const el = $("#galleryEditor");
    if (!el) return;

    const cards = [];

    DEFAULT_GALLERY_ITEMS.forEach((it, i) => {
      const item = state.gallery[it.id] || {};
      cards.push(galleryCardHtml(item, "gallery." + it.id, {
        isCustom: false,
        index: i,
        defaultImg: it.defaultImg || "",
        artNo: (i % 8) + 1,
      }));
    });

    (state.customGallery || []).forEach((item, i) => {
      cards.push(galleryCardHtml(item, "customGallery." + i, {
        isCustom: true,
        index: i,
        artNo: (i % 8) + 1,
      }));
    });

    el.innerHTML =
      '<div class="adm-note">🖼️ यहाँ design gallery के items हैं। <b>📷 Image लगाएँ</b> दबाकर अपनी thumbnail / PPT slide / poster की photo लगाएँ। PPT या document के लिए <b>📄 PDF जोड़ें</b> भी इस्तेमाल कर सकते हैं। नीचे से नए design भी जोड़ें।</div>' +
      '<div class="adm-gallery-grid">' + cards.join("") + "</div>" +
      '<div class="adm-gadd-row"><button type="button" class="adm-add-btn" data-action="add-custom-gallery">➕ नया Design जोड़ें (Branding / Thumbnail / PPT / Poster)</button></div>';
  }

  function rerenderForPath(path) {
    if (path.indexOf("projects.") === 0 || path.indexOf("customProjects.") === 0) renderProjects();
    else if (path.indexOf("book.") === 0) renderBook();
    else if (path.indexOf("gallery.") === 0 || path.indexOf("customGallery.") === 0) renderGallery();
  }

  function renderAll() {
    renderProjects();
    renderBook();
    renderGallery();
  }

  /* =========================================================
     Mode, Load, Save
     ========================================================= */
  async function detectMode() {
    isServer = false;
    if (location.protocol !== "http:" && location.protocol !== "https:") return;
    try {
      const res = await fetch("api/ping", { cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      isServer = !!(j && j.ok === true && j.app === "an-creative-studio");
    } catch (e) {
      isServer = false;
    }
  }

  async function loadState() {
    let loaded = null;
    if (isServer) {
      try {
        const res = await fetch("api/content", { cache: "no-store" });
        if (res.ok) loaded = await res.json();
      } catch (e) { /* ignore */ }
    } else {
      try {
        loaded = JSON.parse(localStorage.getItem(AC_DATA_KEY) || "null");
      } catch (e) { loaded = null; }
    }
    state = normalize(loaded);
    setDirty(false);
  }

  function updateModeUi() {
    const badge = $("#modeBadge");
    const help = $("#modeHelp");
    if (!badge || !help) return;

    if (isServer) {
      badge.textContent = "🟢 Server mode — files में save होगा";
      badge.className = "adm-mode ok";
      help.innerHTML =
        "🟢 <b>Server mode चालू है।</b> Save दबाने पर बदलाव सीधे <code>content.json</code> और photos/videos <code>assets/uploads/</code> फोल्डर में <b>असली files</b> के रूप में save होते हैं। Website (<code>index.html</code>) उन्हें तुरंत दिखाती है।<br>" +
        "🌐 <b>Online publish करने के लिए:</b> पूरा <code>AN-Creative</code> फोल्डर (<code>content.json</code> और <code>assets/uploads</code> सहित) Netlify Drop / GitHub पर upload कर दें।";
    } else {
      badge.textContent = "🟡 Preview mode — सिर्फ इसी browser में";
      badge.className = "adm-mode warn";
      help.innerHTML =
        "🟡 <b>अभी Preview mode है</b> — आपने <code>admin.html</code> को सीधे खोला है (file://)। बदलाव सिर्फ इसी browser में save होंगे; दूसरे computer/phone पर नहीं दिखेंगे और Netlify पर upload करने पर भी नहीं जाएँगे।<br>" +
        "✅ <b>असली saving के लिए:</b> इस page को बंद करें, फोल्डर में <code>start-studio.bat</code> पर double-click करें (या <code>python server.py</code> चलाएँ) — browser अपने आप <code>http://127.0.0.1:8000/admin.html</code> खोलेगा। वहाँ हरा <b>Server mode</b> दिखेगा।";
    }
  }

  async function save() {
    const btn = $("#saveBtn");
    if (!btn || btn.dataset.busy === "1") return;

    btn.dataset.busy = "1";
    btn.disabled = true;
    btn.textContent = "⏳ Save हो रहा है…";

    try {
      if (isServer) {
        const res = await fetch("api/content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state),
        });
        let j = null;
        try { j = await res.json(); } catch (e) { /* ignore */ }
        if (!res.ok || !j || !j.ok) {
          throw new Error((j && j.error) || "Server पर save नहीं हो पाया।");
        }
        toast("✅ Save हो गया! Website पर तुरंत लागू — 👁️ Website देखें दबाकर refresh करें।", "ok", 3600);
      } else {
        localStorage.setItem(AC_DATA_KEY, JSON.stringify(state));
        toast("✅ इस browser में save हो गया (Preview mode)। असली saving के लिए start-studio.bat चलाएँ।", "ok", 4200);
      }
      setDirty(false);
    } catch (err) {
      toast("❌ " + (err.message || "Save fail हो गया"), "err", 5200);
    } finally {
      btn.dataset.busy = "";
      btn.disabled = false;
      btn.textContent = dirty ? "💾 Save करें •" : "💾 Save करें";
    }
  }

  /* =========================================================
     Upload handlers
     ========================================================= */
  async function handleUploadMulti(target, files) {
    const arr = getPath(state, target);
    if (!Array.isArray(arr)) return;

    for (const file of files) {
      try {
        toast("⏳ " + (file.name || "File") + " upload हो रहा है…", "info", 0);
        const media = await uploadFile(file);
        arr.push(media);
        setDirty(true);
        rerenderForPath(target);
        toast("✅ " + (media.name || "File") + " जुड़ गया — अब 💾 Save दबाएँ।", "ok", 2800);
      } catch (err) {
        toast("❌ " + (file.name || "File") + ": " + (err.message || "Upload fail हो गया"), "err", 5200);
        cleanupOfflineMedia();
      }
    }
  }

  async function handleUploadSingle(target, wantedKind, file) {
    try {
      const k = kindOf(file);
      if (wantedKind === "image" && k !== "image") {
        throw new Error("यहाँ सिर्फ photo लग सकती है (JPG / PNG / WEBP)।");
      }
      if (wantedKind === "pdf" && k !== "pdf") {
        throw new Error("यहाँ सिर्फ PDF file लग सकती है।");
      }
      if (!k) {
        throw new Error("सिर्फ photo, video या PDF file ही चलेगी।");
      }

      toast("⏳ " + (file.name || "File") + " upload हो रहा है…", "info", 0);
      const media = await uploadFile(file);
      setPath(state, target, media);
      setDirty(true);
      rerenderForPath(target);
      toast("✅ " + (media.name || "File") + " जुड़ गया — अब 💾 Save दबाएँ।", "ok", 2800);
    } catch (err) {
      toast("❌ " + (err.message || "Upload fail हो गया"), "err", 5200);
      cleanupOfflineMedia();
    }
  }

  /* =========================================================
     Events
     ========================================================= */
  function bindEvents() {
    // ---- tabs ----
    const tabs = $("#adminTabs");
    if (tabs) {
      tabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".adm-tab");
        if (!tab) return;
        const name = tab.dataset.tab;
        $$(".adm-tab").forEach((b) => b.classList.toggle("active", b === tab));
        $$(".adm-panel").forEach((p) => { p.hidden = p.dataset.panel !== name; });
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // ---- text inputs (delegated) ----
    const onField = (e) => {
      const el = e.target.closest("[data-bind]");
      if (!el) return;
      setPath(state, el.dataset.bind, el.value);
      setDirty(true);
    };
    document.addEventListener("input", onField);
    document.addEventListener("change", onField);

    // ---- hidden file picker ----
    const picker = $("#filePicker");
    if (picker) {
      picker.addEventListener("change", () => {
        const files = Array.from(picker.files || []);
        const handler = pickerHandler;
        pickerHandler = null;
        if (handler && files.length) handler(files);
      });
    }

    // ---- action buttons (delegated) ----
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === "add-custom-project") {
        state.customProjects.push({
          title: "नया Project",
          tag: "Project",
          badge: "✨ Project",
          desc: "इस project के बारे में 2–3 लाइन लिखें — क्या बनाया और client को क्या फायदा हुआ।",
          link: "#contact",
          linkText: "इसके बारे में पूछें",
          media: [],
        });
        setDirty(true);
        renderProjects();
        toast("➕ नया Project जुड़ गया — नीचे भरें और Save करें।", "ok", 2600);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      }

      else if (action === "remove-custom-project") {
        const i = Number(btn.dataset.index);
        const p = state.customProjects[i];
        if (!p) return;
        if (!confirm('"' + (p.title || "Project") + '" को हटाना है? (Save दबाने के बाद ही website से हटेगा)')) return;
        state.customProjects.splice(i, 1);
        setDirty(true);
        renderProjects();
        cleanupOfflineMedia();
      }

      else if (action === "add-custom-gallery") {
        state.customGallery.push({
          title: "नया Design",
          tag: "Design",
          category: "poster",
          img: null,
          pdf: null,
        });
        setDirty(true);
        renderGallery();
        toast("➕ नया Design जुड़ गया — image लगाएँ और Save करें।", "ok", 2600);
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      }

      else if (action === "remove-custom-gallery") {
        const i = Number(btn.dataset.index);
        const g = state.customGallery[i];
        if (!g) return;
        if (!confirm('"' + (g.title || "Design") + '" को gallery से हटाना है? (Save दबाने के बाद ही website से हटेगा)')) return;
        state.customGallery.splice(i, 1);
        setDirty(true);
        renderGallery();
        cleanupOfflineMedia();
      }

      else if (action === "upload-multi") {
        const target = btn.dataset.target;
        const accept = btn.dataset.accept || "image/*,video/*,application/pdf";
        pickFiles({
          accept,
          multiple: true,
          onFiles: (files) => handleUploadMulti(target, files),
        });
      }

      else if (action === "upload-single") {
        const target = btn.dataset.target;
        const accept = btn.dataset.accept || "";
        const wanted = btn.dataset.kind || "";
        pickFiles({
          accept,
          multiple: false,
          onFiles: (files) => handleUploadSingle(target, wanted, files[0]),
        });
      }

      else if (action === "remove-media") {
        const target = btn.dataset.target;
        const i = Number(btn.dataset.index);
        const arr = getPath(state, target);
        if (!Array.isArray(arr)) return;
        arr.splice(i, 1);
        setDirty(true);
        rerenderForPath(target);
        cleanupOfflineMedia();
      }

      else if (action === "remove-slot") {
        const target = btn.dataset.target;
        setPath(state, target, null);
        setDirty(true);
        rerenderForPath(target);
        cleanupOfflineMedia();
        toast("हटा दिया — Save दबाने पर website से भी हट जाएगा।", "info", 2400);
      }
    });

    // ---- save ----
    const saveBtn = $("#saveBtn");
    if (saveBtn) saveBtn.addEventListener("click", save);

    // ---- backup ----
    const exportBtn = $("#exportBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "an-creative-backup-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2500);
        toast("⬇️ Backup download हो गया।", "ok", 2600);
      });
    }

    const importBtn = $("#importBtn");
    const importPicker = $("#importPicker");
    if (importBtn && importPicker) {
      importBtn.addEventListener("click", () => {
        importPicker.value = "";
        importPicker.click();
      });
      importPicker.addEventListener("change", () => {
        const file = importPicker.files && importPicker.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ""));
            if (!parsed || typeof parsed !== "object") throw new Error("गलत file");
            state = normalize(parsed);
            renderAll();
            setDirty(true);
            cleanupOfflineMedia();
            toast("📤 Backup load हो गया — अब 💾 Save दबाएँ।", "ok", 3200);
          } catch (err) {
            toast("❌ यह backup file सही नहीं है।", "err", 4200);
          }
        };
        reader.onerror = () => toast("❌ File पढ़ी नहीं जा सकी।", "err", 3600);
        reader.readAsText(file);
      });
    }

    const resetBtn = $("#resetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        if (!confirm("क्या आप सच में सारे बदलाव हटाकर website को पहले जैसा (default) करना चाहते हैं? यह वापस नहीं आएगा।")) return;
        state = defaults();
        renderAll();
        setDirty(true);
        cleanupOfflineMedia();
        await save();
      });
    }

    // ---- unsaved changes warning ----
    window.addEventListener("beforeunload", (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });
  }

  /* =========================================================
     Init
     ========================================================= */
  async function init() {
    bindEvents();
    await detectMode();
    await loadOfflineMedia();
    await loadState();
    renderAll();
    updateModeUi();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
