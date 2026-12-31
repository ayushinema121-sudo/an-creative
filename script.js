/* =========================================================
   AN Creative — script.js
   Menu, animations, gallery filter और contact form
   ========================================================= */

// 📧 Contact email (fallback links और "Email से जवाब" के लिए)
const CONTACT_EMAIL = "asdf93231@gmail.com";
const CONTACT_WHATSAPP = "919302318934";

// Firebase SDK सिर्फ तभी load होता है जब कोई form भरने लगे — page की speed पर असर नहीं।
const AN_FIREBASE_SDK = "https://www.gstatic.com/firebasejs/11.6.0/";
let anFirebasePromise = null;

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-an-src="' + src + '"]');
    if (existing) {
      if (existing.dataset.loaded === "1") return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("script load fail")), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.dataset.anSrc = src;
    s.addEventListener("load", () => { s.dataset.loaded = "1"; resolve(); }, { once: true });
    s.addEventListener("error", () => reject(new Error("script load fail")), { once: true });
    document.head.appendChild(s);
  });
}

async function ensureAnFirebase() {
  if (anFirebasePromise) return anFirebasePromise;
  anFirebasePromise = (async () => {
    if (!window.AN_FIREBASE_CONFIG) throw new Error("firebase-config missing");
    if (typeof window.firebase === "undefined") {
      await loadScriptOnce(AN_FIREBASE_SDK + "firebase-app-compat.js");
    }
    if (!window.firebase.firestore) {
      await loadScriptOnce(AN_FIREBASE_SDK + "firebase-firestore-compat.js");
    }
    if (!window.firebase.apps.length) window.firebase.initializeApp(window.AN_FIREBASE_CONFIG);
    return window.firebase.firestore();
  })();
  anFirebasePromise.catch(() => { anFirebasePromise = null; });
  return anFirebasePromise;
}

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. Navbar scroll effect + back-to-top ---------- */
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");

  const onScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 30);
    if (backToTop) backToTop.classList.toggle("show", y > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Mobile menu ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  const closeMenu = () => {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Link पर click करने से menu बंद
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // बाहर click करने पर बंद
    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) closeMenu();
    });

    // Escape दबाने पर बंद
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- 3. Scroll reveal animation ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  // Animation पूरी होने के बाद reveal class हटा दें ताकि hover smooth रहे
  const revealNow = (el) => {
    el.classList.add("visible");
    setTimeout(() => el.classList.remove("reveal", "visible"), 1100);
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealNow(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.remove("reveal"));
  }

  /* ---------- 4. Active nav link on scroll (scroll spy) ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a:not(.btn)");

  if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === "#" + id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- 5. Typing effect (hero console) ---------- */
  const typingEl = document.getElementById("typing");
  const phrases = [
    "Websites बनाता हूँ...",
    "Videos edit और create करता हूँ...",
    "Thumbnails और Posters design करता हूँ...",
    "AI Agents develop करता हूँ...",
    "YouTube channels manage करता हूँ...",
    "Let's create something amazing!"
  ];

  if (typingEl) {
    let p = 0, c = 0, deleting = false;

    const tick = () => {
      const word = phrases[p];
      typingEl.textContent = word.slice(0, c);

      if (!deleting) {
        if (c < word.length) {
          c++;
          setTimeout(tick, 70);
        } else {
          deleting = true;
          setTimeout(tick, 1600);
        }
      } else {
        if (c > 0) {
          c--;
          setTimeout(tick, 35);
        } else {
          deleting = false;
          p = (p + 1) % phrases.length;
          setTimeout(tick, 300);
        }
      }
    };
    tick();
  }

  /* ---------- 6. Gallery filter ---------- */
  // ध्यान दें: items हर बार नए सिरे से ढूँढे जाते हैं, ताकि content.json से जुड़े
  // नए gallery items भी filter में सही दिखें। (खाली items CSS से छिपे रहते हैं।)
  const filterBtns = document.querySelectorAll(".filter-btn");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      const galleryItems = document.querySelectorAll(".gallery-item");

      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("hide", !match);

        // अगर item अभी reveal नहीं हुआ था, तो उसे तुरंत दिखा दें
        if (match && item.classList.contains("reveal")) revealNow(item);
      });
    });
  });

  /* ---------- 7. Contact form → Firestore (Firebase) ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");

  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.textContent : "";
    const setNote = (text, isError) => {
      if (!note) return;
      note.classList.toggle("is-error", !!isError);
      note.textContent = text;
    };
    const setBusy = (busy) => {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? "⏳ भेजा जा रहा है…" : submitLabel;
    };
    // अगर message save न हो पाए तो सीधे WhatsApp / Email से भेजने के links
    const showFallback = (name, email, service, message) => {
      if (!note) return;
      note.classList.add("is-error");
      note.textContent = "⚠️ Message अभी save नहीं हो पाया। कृपया सीधे भेजें: ";
      const wa = document.createElement("a");
      wa.href = "https://wa.me/" + CONTACT_WHATSAPP + "?text=" + encodeURIComponent(
        `नमस्ते AN Creative,\nName: ${name}\nEmail: ${email}\nService: ${service}\n\n${message}`
      );
      wa.target = "_blank";
      wa.rel = "noopener";
      wa.textContent = "WhatsApp";
      const mail = document.createElement("a");
      mail.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(`New Project Inquiry — ${service} (from ${name})`) +
        "&body=" + encodeURIComponent(`नमस्ते AN Creative,\n\nName: ${name}\nEmail: ${email}\nService: ${service}\n\nMessage:\n${message}\n`);
      mail.textContent = "Email";
      note.appendChild(wa);
      note.appendChild(document.createTextNode(" या "));
      note.appendChild(mail);
      note.appendChild(document.createTextNode(" पर।"));
    };

    // पहली बार form में click/focus होने पर Firebase SDK चुपचाप load होने लगे
    const warmUp = () => { ensureAnFirebase().catch(() => {}); };
    form.addEventListener("focusin", warmUp, { once: true });
    form.addEventListener("pointerdown", warmUp, { once: true });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const service = document.getElementById("service").value;
      const message = document.getElementById("message").value.trim();
      const honey = document.getElementById("website");
      const honeypotFilled = !!(honey && honey.value.trim());

      // Honeypot भरा है → bot है; बिना save किए सफलता जैसा दिखा दें (spam Firestore में नहीं जाएगा)
      if (honeypotFilled) {
        setBusy(true);
        await new Promise((r) => setTimeout(r, 500));
        setBusy(false);
        setNote("✅ धन्यवाद! आपका message मिल गया — मैं जल्द ही जवाब दूँगा।", false);
        form.reset();
        return;
      }

      setBusy(true);
      setNote("⏳ Message भेजा जा रहा है…", false);

      try {
        const db = await ensureAnFirebase();
        const addPromise = db.collection("messages").add({
          name: name,
          email: email,
          service: service,
          message: message,
          createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
        });
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000));
        await Promise.race([addPromise, timeout]);

        setNote("✅ धन्यवाद " + name + "! आपका message मिल गया — मैं जल्द ही email पर जवाब दूँगा।", false);
        form.reset();
      } catch (err) {
        showFallback(name, email, service, message);
      } finally {
        setBusy(false);
      }
    });
  }

  /* ---------- 8. Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
