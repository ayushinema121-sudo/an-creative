/* =========================================================
   AN Creative — content-loader.js
   -----------------------------------------
   Website पर "content.json" में save किए बदलाव लगाता है और photos / videos / PDF
   देखने के लिए lightbox (viewer) चलाता है।

   • Online (GitHub Pages): content.json पढ़ी जाती है; media files "assets/uploads/..."
     में रहती हैं। content.json खाली/न मिले तो website का default content दिखता है।
   • Offline (index.html सीधे double-click): content.json नहीं मिलती, इसलिए
     localStorage ("ancreative_data_v1") + IndexedDB ("ancreative_media") try होती है।

   Gallery में जिस item के पास असली image या PDF नहीं है, वो website पर नहीं दिखता
   (और उसकी category का filter button भी छिप जाता है)।
   ========================================================= */

const AC_DATA_KEY = "ancreative_data_v1";
const AC_DB_NAME = "ancreative_media";
const AC_DB_STORE = "media";
const AC_DB_VERSION = 1;

/* ---------- छोटे helpers ---------- */
function acEsc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function acEmojiOf(text) {
  if (!text) return "";
  try {
    const m = String(text).match(/^[^\p{L}\p{N}]+/u);
    return m ? m[0].trim() : "";
  } catch (e) {
    return "";
  }
}

function acOpenDB() {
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

async function acIdbGetAll() {
  try {
    const db = await acOpenDB();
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

/* ---------- Lightbox (media viewer) ---------- */
let acLightbox = null;

function acEnsureLightbox() {
  if (acLightbox) return acLightbox;

  acLightbox = document.createElement("div");
  acLightbox.className = "lightbox";
  acLightbox.id = "lightbox";
  acLightbox.hidden = true;
  acLightbox.setAttribute("role", "dialog");
  acLightbox.setAttribute("aria-modal", "true");
  acLightbox.setAttribute("aria-label", "Media viewer");
  acLightbox.innerHTML =
    '<div class="lightbox-backdrop" data-lb-close></div>' +
    '<div class="lightbox-inner">' +
      '<button type="button" class="lightbox-close" data-lb-close aria-label="बंद करें">✕</button>' +
      '<div class="lightbox-content"></div>' +
      '<div class="lightbox-cap"></div>' +
    '</div>';
  document.body.appendChild(acLightbox);

  acLightbox.addEventListener("click", (e) => {
    if (e.target.closest("[data-lb-close]")) acCloseLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && acLightbox && !acLightbox.hidden) acCloseLightbox();
  });
  return acLightbox;
}

function acOpenLightbox(kind, url, name) {
  const box = acEnsureLightbox();
  const content = box.querySelector(".lightbox-content");
  const cap = box.querySelector(".lightbox-cap");

  content.innerHTML = "";
  content.className = "lightbox-content kind-" + kind;
  cap.textContent = name || "";

  if (kind === "image") {
    const img = document.createElement("img");
    img.src = url;
    img.alt = name || "Image";
    content.appendChild(img);
  } else if (kind === "video") {
    const v = document.createElement("video");
    v.src = url;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    content.appendChild(v);
  } else if (kind === "pdf") {
    const frame = document.createElement("iframe");
    frame.src = url;
    frame.title = name || "PDF";
    content.appendChild(frame);

    const open = document.createElement("a");
    open.href = url;
    open.target = "_blank";
    open.rel = "noopener";
    open.className = "lightbox-open";
    open.textContent = "↗ नई tab में खोलें / Download करें";
    content.appendChild(open);
  }
  box.hidden = false;
  document.body.classList.add("no-scroll");
  const closeBtn = box.querySelector(".lightbox-close");
  if (closeBtn) closeBtn.focus();
}

function acCloseLightbox() {
  if (!acLightbox) return;
  const content = acLightbox.querySelector(".lightbox-content");
  const video = content.querySelector("video");
  if (video) video.pause();
  content.innerHTML = "";
  acLightbox.hidden = true;
  document.body.classList.remove("no-scroll");
}

/* =========================================================
   Main
   ========================================================= */
document.addEventListener("DOMContentLoaded", async () => {

  /* ---------- 0. media map (offline mode: IndexedDB से files) ---------- */
  const mediaMap = {};   // id -> { id, blob, name, kind, url }
  const dbItems = await acIdbGetAll();
  dbItems.forEach((m) => {
    if (m && m.id && m.blob) {
      mediaMap[m.id] = { id: m.id, name: m.name || "", kind: m.kind || "", blob: m.blob, url: URL.createObjectURL(m.blob) };
    }
  });

  // किसी भी media जानकारी से दिखाने लायक URL निकालें
  function resolveMedia(ref) {
    if (!ref) return null;
    if (ref.url) return { url: ref.url, name: ref.name || "", kind: ref.kind || "" };
    if (ref.id && mediaMap[ref.id]) return mediaMap[ref.id];
    return null;
  }

  /* ---------- 1. saved data पढ़ें (पहले content.json, फिर localStorage) ---------- */
  let saved = null;
  let source = "defaults";

  if (location.protocol === "http:" || location.protocol === "https:") {
    try {
      const res = await fetch("content.json?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json === "object" && Object.keys(json).length) {
          saved = json;
          source = "server";
        }
      }
    } catch (e) {
      // content.json नहीं है — नीचे localStorage try करेंगे
    }
  }

  if (!saved) {
    try {
      const local = JSON.parse(localStorage.getItem(AC_DATA_KEY) || "null");
      if (local && typeof local === "object") {
        saved = local;
        source = "offline";
      }
    } catch (e) {
      saved = null;
    }
  }

  /* ---------- 2. default gallery images पर भी lightbox लगाएँ ---------- */
  document.querySelectorAll(".gallery-item").forEach((item) => {
    const img = item.querySelector("img");
    item.dataset.defaultImg = img ? "1" : "0";
    const ph = item.querySelector(".placeholder-art");
    if (ph) item._phHtml = ph.outerHTML;
  });
  document.querySelectorAll(".gallery-item img").forEach((img) => {
    img.dataset.kind = "image";
    img.dataset.url = img.getAttribute("src") || img.src;
    img.dataset.name = img.alt || "";
  });

  if (saved) {
    applySavedData(saved);
  }

  // खाली gallery items (बिना image/PDF) और बेकार filter buttons छिपाएँ
  acRefreshGalleryVisibility();

  /* ---------- 3. media पर click → lightbox ---------- */
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-kind][data-url]");
    if (!trigger) return;
    const kind = trigger.dataset.kind;
    if (kind !== "image" && kind !== "video" && kind !== "pdf") return;
    e.preventDefault();
    acOpenLightbox(kind, trigger.dataset.url, trigger.dataset.name || "");
  });

  /* ---------- 4. Gallery visibility ----------
     सिर्फ असली काम (image या PDF) दिखाते हैं — खाली design slots नहीं। */
  function acRefreshGalleryVisibility() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    const items = Array.from(grid.querySelectorAll(".gallery-item"));
    const visibleCats = new Set();
    let visibleCount = 0;

    items.forEach((item) => {
      const hasMedia = !!item.querySelector("img") || !!item.querySelector(".gallery-pdf-btn");
      item.classList.toggle("is-empty", !hasMedia);
      if (hasMedia) {
        visibleCount++;
        if (item.dataset.category) visibleCats.add(item.dataset.category);
      }
    });

    const btns = Array.from(document.querySelectorAll(".filter-btn"));
    btns.forEach((btn) => {
      const f = btn.dataset.filter;
      btn.hidden = f === "all" ? visibleCount === 0 : !visibleCats.has(f);
    });

    const active = btns.find((b) => b.classList.contains("active"));
    if (!active || active.hidden) {
      btns.forEach((b) => b.classList.remove("active"));
      const all = btns.find((b) => b.dataset.filter === "all");
      if (all) all.classList.add("active");
    }

    const head = document.querySelector(".gallery-head");
    const bar = document.querySelector(".filter-bar");
    if (head) head.style.display = visibleCount === 0 ? "none" : "";
    if (bar) bar.style.display = visibleCount === 0 ? "none" : "";
    grid.style.display = visibleCount === 0 ? "none" : "";
  }

  /* =======================================================
     Apply functions
     ======================================================= */

  function applySavedData(d) {
    // ---- Projects ----
    if (d.projects) {
      Object.keys(d.projects).forEach((key) => {
        const card = document.querySelector('.project-card[data-project="' + key + '"]');
        if (!card) return;
        applyProjectCard(card, d.projects[key]);
      });
    }

    // ---- Book ----
    if (d.book) applyBook(d.book);

    // ---- Custom projects ----
    if (Array.isArray(d.customProjects) && d.customProjects.length) {
      const grid = document.querySelector(".projects-grid");
      if (grid) {
        d.customProjects.forEach((p, i) => grid.appendChild(buildCustomProject(p, i)));
      }
    }

    // ---- Gallery ----
    if (d.gallery) applyGallery(d.gallery);
    if (Array.isArray(d.customGallery) && d.customGallery.length) applyCustomGallery(d.customGallery);
  }

  function setLink(el, link, hasLink) {
    if (!el || !hasLink) return;
    if (link) {
      el.setAttribute("href", link);
      if (String(link).startsWith("#")) {
        el.removeAttribute("target");
        el.removeAttribute("rel");
      } else {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    }
  }

  function applyProjectCard(card, p) {
    if (!p) return;
    const titleEl = card.querySelector(".project-body h3");
    const descEl = card.querySelector(".project-body > p");
    const linkEl = card.querySelector(".project-link");
    const tagEl = card.querySelector(".project-tags span");
    const badgeEl = card.querySelector(".project-badge");

    if (p.title && titleEl) titleEl.textContent = p.title;
    if (p.desc != null && descEl) descEl.textContent = p.desc;
    if (p.tag && tagEl) tagEl.textContent = p.tag;
    if (p.badge && badgeEl) badgeEl.textContent = p.badge;

    setLink(linkEl, p.link, p.link != null);
    if (linkEl && p.linkText) linkEl.innerHTML = acEsc(p.linkText) + ' <span aria-hidden="true">→</span>';

    // media row (photos / videos / PDF)
    const oldMedia = card.querySelector(".project-media");
    if (oldMedia) oldMedia.remove();
    if (Array.isArray(p.media) && p.media.length) {
      const box = buildMediaBox(p.media);
      if (box.children.length) {
        const body = card.querySelector(".project-body");
        body.insertBefore(box, linkEl || null);
      }
    }
  }

  function applyBook(b) {
    const card = document.querySelector('.project-card[data-project="book"]');
    if (!card) return;

    const body = card.querySelector(".project-body");
    const titleEl = body.querySelector("h3");
    const descEl = body.querySelector(":scope > p");
    const linkEl = body.querySelector(".project-link");

    if (b.title) titleEl.textContent = b.title;
    if (b.desc != null) descEl.textContent = b.desc;

    setLink(linkEl, b.link, b.link != null);
    if (linkEl && b.linkText) linkEl.innerHTML = acEsc(b.linkText) + ' <span aria-hidden="true">→</span>';

    // cover text (mock cover)
    const coverTitle = card.querySelector(".book-cover h4");
    const coverSub = card.querySelector(".book-cover p");
    const coverAuthor = card.querySelector(".book-author");
    if (b.coverTitle && coverTitle) coverTitle.textContent = b.coverTitle;
    if (b.coverSub && coverSub) coverSub.textContent = b.coverSub;
    if (b.author && coverAuthor) coverAuthor.textContent = b.author;

    // cover image (upload किया हुआ)
    const coverInfo = resolveMedia(b.cover);
    if (coverInfo) {
      const wrap = card.querySelector(".mock-book");
      if (wrap) {
        wrap.innerHTML = "";
        const img = document.createElement("img");
        img.className = "book-cover-img";
        img.src = coverInfo.url;
        img.alt = (b.coverTitle || b.title || "Book") + " — front cover";
        wrap.appendChild(img);
      }
    }

    // PDF button
    const oldRow = card.querySelector(".book-pdf-row");
    if (oldRow) oldRow.remove();

    const pdfInfo = resolveMedia(b.pdf);
    let pdfEl = null;

    if (pdfInfo) {
      pdfEl = document.createElement("button");
      pdfEl.type = "button";
      pdfEl.className = "btn btn-ghost btn-sm book-pdf-btn";
      pdfEl.dataset.kind = "pdf";
      pdfEl.dataset.url = pdfInfo.url;
      pdfEl.dataset.name = pdfInfo.name || "Book.pdf";
      pdfEl.textContent = "📄 किताब की PDF देखें";
    } else if (b.pdfLink) {
      pdfEl = document.createElement("a");
      pdfEl.className = "btn btn-ghost btn-sm book-pdf-btn";
      pdfEl.href = b.pdfLink;
      pdfEl.target = "_blank";
      pdfEl.rel = "noopener";
      pdfEl.textContent = "📄 किताब की PDF देखें";
    }

    if (pdfEl) {
      const row = document.createElement("div");
      row.className = "book-pdf-row";
      row.appendChild(pdfEl);
      body.insertBefore(row, linkEl || null);
    }
  }

  function buildMediaBox(list) {
    const box = document.createElement("div");
    box.className = "project-media";
    box.setAttribute("aria-label", "Project photos, videos and documents");

    list.forEach((m) => {
      const info = resolveMedia(m);
      if (!info) return;
      const kind = m.kind || info.kind;

      if (kind === "image") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "media-thumb";
        btn.dataset.kind = "image";
        btn.dataset.url = info.url;
        btn.dataset.name = info.name || "Photo";
        btn.setAttribute("aria-label", "Photo देखें: " + (info.name || ""));
        const img = document.createElement("img");
        img.src = info.url;
        img.alt = info.name || "Project photo";
        img.loading = "lazy";
        btn.appendChild(img);
        box.appendChild(btn);

      } else if (kind === "video") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "media-thumb media-video";
        btn.dataset.kind = "video";
        btn.dataset.url = info.url;
        btn.dataset.name = info.name || "Video";
        btn.setAttribute("aria-label", "Video चलाएँ: " + (info.name || ""));
        const vid = document.createElement("video");
        vid.src = info.url;
        vid.muted = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        vid.tabIndex = -1;
        btn.appendChild(vid);
        const play = document.createElement("span");
        play.className = "media-play";
        play.setAttribute("aria-hidden", "true");
        play.textContent = "▶";
        btn.appendChild(play);
        box.appendChild(btn);

      } else if (kind === "pdf") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "media-pdf";
        btn.dataset.kind = "pdf";
        btn.dataset.url = info.url;
        btn.dataset.name = info.name || "Document.pdf";
        btn.setAttribute("aria-label", "PDF खोलें: " + (info.name || ""));
        btn.innerHTML =
          '<span class="media-pdf-icon" aria-hidden="true">📄</span>' +
          '<span class="media-pdf-name">' + acEsc(info.name || "PDF") + '</span>' +
          '<span class="media-pdf-open" aria-hidden="true">↗</span>';
        box.appendChild(btn);
      }
    });
    return box;
  }

  function buildCustomProject(p) {
    const article = document.createElement("article");
    article.className = "project-card";

    const coverInfo = (p.media || []).map((m) => {
      const info = resolveMedia(m);
      return info ? { info, kind: m.kind || info.kind } : null;
    }).find((x) => x && x.kind === "image");

    const visual = document.createElement("div");
    visual.className = "project-visual visual-custom";

    const badge = document.createElement("span");
    badge.className = "project-badge";
    badge.textContent = p.badge || "✨ Project";
    visual.appendChild(badge);

    if (coverInfo) {
      const img = document.createElement("img");
      img.className = "custom-cover";
      img.src = coverInfo.info.url;
      img.alt = p.title || "Project cover";
      visual.appendChild(img);
    } else {
      const em = document.createElement("span");
      em.className = "custom-visual-emoji";
      em.setAttribute("aria-hidden", "true");
      em.textContent = acEmojiOf(p.badge) || "✨";
      visual.appendChild(em);
    }

    const body = document.createElement("div");
    body.className = "project-body";

    const tags = document.createElement("div");
    tags.className = "project-tags";
    const tag = document.createElement("span");
    tag.textContent = p.tag || "Project";
    tags.appendChild(tag);

    const h3 = document.createElement("h3");
    h3.textContent = p.title || "नया Project";

    const desc = document.createElement("p");
    desc.textContent = p.desc || "";

    body.appendChild(tags);
    body.appendChild(h3);
    body.appendChild(desc);

    if (Array.isArray(p.media) && p.media.length) {
      const box = buildMediaBox(p.media);
      if (box.children.length) body.appendChild(box);
    }

    const a = document.createElement("a");
    a.className = "project-link";
    if (p.link) {
      a.href = p.link;
      if (!String(p.link).startsWith("#")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      a.innerHTML = acEsc(p.linkText || "Project देखें") + ' <span aria-hidden="true">→</span>';
    } else {
      a.href = "#contact";
      a.textContent = "इसके बारे में पूछें →";
    }
    body.appendChild(a);

    article.appendChild(visual);
    article.appendChild(body);
    return article;
  }

  function addGalleryPdf(item, d) {
    const old = item.querySelector(".gallery-pdf-btn");
    if (old) old.remove();

    const pdfInfo = resolveMedia(d.pdf);
    if (!pdfInfo) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gallery-pdf-btn";
    btn.dataset.kind = "pdf";
    btn.dataset.url = pdfInfo.url;
    btn.dataset.name = pdfInfo.name || "Document.pdf";
    btn.setAttribute("aria-label", "PDF देखें: " + (pdfInfo.name || ""));
    btn.innerHTML = '📄 PDF देखें';

    const cap = item.querySelector("figcaption");
    if (cap) item.insertBefore(btn, cap);
    else item.appendChild(btn);
  }

  function applyGallery(gallery) {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    Object.keys(gallery).forEach((id) => {
      const item = grid.querySelector('[data-gallery="' + id + '"]');
      if (!item) return;
      const d = gallery[id];
      if (!d) return;

      if (d.category) item.dataset.category = d.category;

      const capB = item.querySelector("figcaption b");
      const capS = item.querySelector("figcaption span");
      if (d.title && capB) capB.textContent = d.title;
      if (d.tag && capS) capS.textContent = d.tag;

      // placeholder का label भी नए title जैसा कर दें
      const artLabel = item.querySelector(".art-label");
      if (d.title && artLabel) artLabel.textContent = d.title;

      const imgInfo = resolveMedia(d.img);
      if (imgInfo) {
        const existing = item.querySelector("img");
        const ph = item.querySelector(".placeholder-art");

        if (existing) {
          existing.src = imgInfo.url;
          existing.alt = d.title || "Design";
          existing.dataset.kind = "image";
          existing.dataset.url = imgInfo.url;
          existing.dataset.name = d.title || "Design";
        } else {
          const img = document.createElement("img");
          img.src = imgInfo.url;
          img.alt = d.title || "Design";
          img.loading = "lazy";
          img.dataset.kind = "image";
          img.dataset.url = imgInfo.url;
          img.dataset.name = d.title || "Design";
          if (ph) ph.replaceWith(img);
          else item.insertBefore(img, item.firstChild);
        }
      } else if (item.dataset.defaultImg !== "1") {
        // image हटा दी गई है — वापस खाली placeholder लगाएँ (जो website पर छिपा रहेगा)
        const existing = item.querySelector("img");
        if (existing) existing.remove();
        if (!item.querySelector(".placeholder-art") && item._phHtml) {
          const tmp = document.createElement("div");
          tmp.innerHTML = item._phHtml.trim();
          const fresh = tmp.firstElementChild;
          if (fresh) item.insertBefore(fresh, item.firstChild);
        }
      }

      addGalleryPdf(item, d);
    });
  }

  function applyCustomGallery(list) {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    const activeBtn = document.querySelector(".filter-btn.active");
    const activeFilter = activeBtn ? activeBtn.dataset.filter : "all";

    list.forEach((c, i) => {
      const figure = document.createElement("figure");
      figure.className = "gallery-item";
      figure.dataset.category = c.category || "poster";

      const imgInfo = resolveMedia(c.img);
      if (imgInfo) {
        const img = document.createElement("img");
        img.src = imgInfo.url;
        img.alt = c.title || "Design";
        img.loading = "lazy";
        img.dataset.kind = "image";
        img.dataset.url = imgInfo.url;
        img.dataset.name = c.title || "Design";
        figure.appendChild(img);
      } else {
        const ph = document.createElement("div");
        ph.className = "placeholder-art art-" + ((i % 8) + 1);
        const icon = document.createElement("span");
        icon.className = "art-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "🖼️";
        const label = document.createElement("span");
        label.className = "art-label";
        label.textContent = c.title || "Design";
        ph.appendChild(icon);
        ph.appendChild(label);
        figure.appendChild(ph);
      }

      addGalleryPdf(figure, c);

      // बिना image/PDF वाला design website पर नहीं दिखेगा
      if (!imgInfo && !figure.querySelector(".gallery-pdf-btn")) {
        figure.classList.add("is-empty");
      }

      const cap = document.createElement("figcaption");
      const b = document.createElement("b");
      b.textContent = c.title || "Design";
      const s = document.createElement("span");
      s.textContent = c.tag || "Design";
      cap.appendChild(b);
      cap.appendChild(s);
      figure.appendChild(cap);

      if (activeFilter !== "all" && figure.dataset.category !== activeFilter) {
        figure.classList.add("hide");
      }
      grid.appendChild(figure);
    });

    acRefreshGalleryVisibility();
  }
});
