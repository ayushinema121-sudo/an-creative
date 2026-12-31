/* =========================================================
   AN Creative — script.js
   Menu, animations, gallery filter और contact form
   ========================================================= */

// 📧 Contact form इसी email पर mail खोलता है (बदलना हो तो यहाँ बदलें)
const CONTACT_EMAIL = "asdf93231@gmail.com";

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

  /* ---------- 7. Contact form → email app (mailto) ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const service = document.getElementById("service").value;
      const message = document.getElementById("message").value.trim();

      const subject = encodeURIComponent(`New Project Inquiry — ${service} (from ${name})`);
      const body = encodeURIComponent(
        `नमस्ते AN Creative,\n\n` +
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Service: ${service}\n\n` +
        `Message:\n${message}\n`
      );

      if (note) {
        note.textContent = "✅ आपका email app खुल रहा है... अगर न खुले तो सीधे " + CONTACT_EMAIL + " पर mail करें।";
      }
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    });
  }

  /* ---------- 8. Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
