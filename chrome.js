/* Rolling-digit counter (shared by the home stats and the detail-page metrics).
   Every digit is a little reel that spins down through 0-9 and lands on its value,
   one digit after another, softly blurred while it moves. */
window.odo = (n) => {
  let col = 0;
  return [...String(n)].map((ch) => {
    if (!/[0-9]/.test(ch)) return `<span class="odo-ch" aria-hidden="true">${ch}</span>`;
    const target = +ch, spins = 1 + (col++ % 2);
    const seq = [];
    for (let k = 0; k <= spins * 10 + target; k++) seq.push(k % 10);
    // newest digit on top: the reel slides down to reveal it
    return `<span class="odo-col" aria-hidden="true"><span class="odo-reel" style="--len:${seq.length}">${seq.reverse().map((d) => `<span>${d}</span>`).join("")}</span><span class="odo-ghost">${ch}</span></span>`;
  }).join("");
};
/* Rolls every .odo-item inside each matching block once the block scrolls into view. */
window.rollOdos = (blockSel, startDelay = 0) => {
  const blocks = document.querySelectorAll(blockSel);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const done = (b) => b.querySelectorAll(".odo-item").forEach((m) => m.classList.add("is-rolled"));
  const run = (block) => {
    block.querySelectorAll(".odo-item").forEach((m, mi) => {
      m.querySelectorAll(".odo-reel").forEach((reel, ci) => {
        const len = +reel.style.getPropertyValue("--len");
        const h = reel.firstElementChild.getBoundingClientRect().height;
        reel.animate([
          { transform: `translateY(${-(len - 1) * h}px)`, filter: "blur(0px)" },
          { filter: "blur(2.5px)", offset: 0.35 },
          { filter: "blur(0.6px)", offset: 0.8 },
          { transform: "translateY(0)", filter: "blur(0px)" },
        ], { duration: 1500 + ci * 220, delay: startDelay + mi * 140 + ci * 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" })
          .finished.then(() => reel.parentElement.classList.remove("is-spinning"), () => {});
        reel.parentElement.classList.add("is-spinning");
      });
      setTimeout(() => m.classList.add("is-rolled"), startDelay);
    });
  };
  if (reduce || !("IntersectionObserver" in window)) { blocks.forEach(done); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); run(e.target); }
  }), { threshold: 0.35 });
  blocks.forEach((b) => io.observe(b));
};

/* Three little cats walk in place above the Manila clock (flat, side view, looping walk cycle).
   Legs are paired diagonally (near-front with far-back) like a real trot. */
const CATS = `
<svg class="cat cat-bsh" style="--spd:.42s" viewBox="0 0 62 44" role="img" aria-label="Golden tabby British Shorthair">
  <ellipse class="shadow" cx="31" cy="42.4" rx="16" ry="1.7"/>
  <g class="bob">
    <path class="tail" d="M13 29 C6 27 4 19 8 15" fill="none" stroke="#e3a64b" stroke-width="5.5" stroke-linecap="round"/>
    <rect class="leg a" x="17" y="32" width="6" height="9" rx="3" fill="#c98a35"/>
    <rect class="leg b" x="37" y="32" width="6" height="9" rx="3" fill="#c98a35"/>
    <ellipse cx="30" cy="29" rx="19" ry="12.5" fill="#e3a64b"/>
    <ellipse cx="31" cy="35" rx="12" ry="5" fill="#f2c57c"/>
    <path d="M22 18q2 4 0 7M28 17q2 4 0 7M34 17.5q2 4 0 7" fill="none" stroke="#b57426" stroke-width="2.2" stroke-linecap="round"/>
    <rect class="leg b" x="21" y="33" width="6.5" height="9" rx="3.2" fill="#e3a64b" stroke="#c98a35" stroke-width=".9"/>
    <rect class="leg a" x="40" y="33" width="6.5" height="9" rx="3.2" fill="#e3a64b" stroke="#c98a35" stroke-width=".9"/>
    <g class="head">
      <path d="M42 14 44 6.5 49 12ZM50 12 55 6 56.5 14Z" fill="#e3a64b"/>
      <path d="M44 12 45 8.5 47.5 11.5Z" fill="#f0b9a0"/>
      <ellipse cx="49" cy="19" rx="11" ry="9.5" fill="#e3a64b"/>
      <path d="M47 11.5v3.5M50.5 11.2v3.5" stroke="#b57426" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="53" cy="23" rx="5.5" ry="3.6" fill="#f2c57c"/>
      <circle class="eye" cx="54" cy="17.5" r="1.6" fill="#0f2747"/>
      <circle cx="59.3" cy="20.6" r="1.1" fill="#e48686"/>
    </g>
  </g>
</svg>
<svg class="cat cat-dsh" style="--spd:.3s" viewBox="0 0 62 44" role="img" aria-label="Orange domestic shorthair">
  <ellipse class="shadow" cx="31" cy="42.4" rx="14" ry="1.5"/>
  <g class="bob">
    <path class="tail" d="M14 24 C8 22 5 14 9 7" fill="none" stroke="#f08424" stroke-width="4" stroke-linecap="round"/>
    <rect class="leg a" x="17" y="26" width="4.5" height="15" rx="2.2" fill="#d06c16"/>
    <rect class="leg b" x="38" y="26" width="4.5" height="15" rx="2.2" fill="#d06c16"/>
    <ellipse cx="29" cy="24.5" rx="15.5" ry="8" fill="#f08424"/>
    <ellipse cx="31" cy="28.6" rx="10" ry="3" fill="#f9b874"/>
    <path d="M22 17.5q1.6 3 0 5.5M27 17q1.6 3 0 5.5M32 17q1.6 3 0 5.5" fill="none" stroke="#c45f0d" stroke-width="1.8" stroke-linecap="round"/>
    <rect class="leg b" x="21" y="27" width="4.8" height="15" rx="2.4" fill="#f08424"/>
    <rect class="leg a" x="41" y="27" width="4.8" height="15" rx="2.4" fill="#f08424"/>
    <g class="head">
      <path d="M41.5 12 43.5 3 48 9.5ZM48.5 9 53.5 2.5 54.5 11Z" fill="#f08424"/>
      <path d="M43.6 9.6 44.4 5.6 46.6 8.6Z" fill="#f6b39a"/>
      <ellipse cx="48" cy="15.5" rx="8" ry="7.5" fill="#f08424"/>
      <path d="M46.5 9.4v2.6M49.2 9.2v2.6" stroke="#c45f0d" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="52.5" cy="18.6" rx="4" ry="3" fill="#f9b874"/>
      <circle class="eye" cx="51.6" cy="13.8" r="1.4" fill="#0f2747"/>
      <circle cx="56.2" cy="16.8" r="1" fill="#e48686"/>
    </g>
  </g>
</svg>
<svg class="cat cat-persian" style="--spd:.46s" viewBox="0 0 62 44" role="img" aria-label="White Persian">
  <ellipse class="shadow" cx="31" cy="42.4" rx="17" ry="1.7"/>
  <g class="bob" stroke="#d6c7b3" stroke-width="1">
    <g class="tail">
      <path d="M13 27 C3 26 1 15 7 10" fill="none" stroke="#d6c7b3" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M13 27 C3 26 1 15 7 10" fill="none" stroke="#fbf6ef" stroke-width="8.5" stroke-linecap="round"/>
    </g>
    <rect class="leg a" x="18" y="33" width="6" height="8.5" rx="3" fill="#ece3d6"/>
    <rect class="leg b" x="37" y="33" width="6" height="8.5" rx="3" fill="#ece3d6"/>
    <ellipse cx="30" cy="28" rx="19.5" ry="13.5" fill="#fbf6ef"/>
    <path d="M16 36q3 3 6 0M24 39q3 3 6 0M32 39q3 3 6 0" fill="none" stroke-linecap="round"/>
    <rect class="leg b" x="22" y="34" width="6.5" height="8" rx="3.2" fill="#fbf6ef"/>
    <rect class="leg a" x="40" y="34" width="6.5" height="8" rx="3.2" fill="#fbf6ef"/>
    <g class="head">
      <path d="M40.5 12 42.5 5.5 47 9.5ZM52 8.5 56.5 5 57.5 11.5Z" fill="#fbf6ef"/>
      <circle cx="49" cy="19" r="12" fill="#fbf6ef"/>
      <path d="M38.5 24q2 3 5 2M42 29q3 2 6 0" fill="none" stroke-linecap="round"/>
      <ellipse cx="54.5" cy="21.5" rx="4.6" ry="3.4" fill="#f3ebe0" stroke="none"/>
      <circle class="eye" cx="53.6" cy="17.4" r="1.8" fill="#0f2747" stroke="none"/>
      <circle cx="57.6" cy="20.6" r="1" fill="#e48686" stroke="none"/>
    </g>
  </g>
</svg>`;

/* Shared fixed chrome (logo, icon rail, top CTA, wordmark, clock, lightbox).
   Loaded by index.html and project.html. */

(() => {
  const EMAIL = "https://mail.google.com/mail/?view=cm&fs=1&to=td.katherine.laxamana@gmail.com";
  const onHome = !document.body.dataset.page || document.body.dataset.page === "home";
  const href = (hash) => (onHome ? hash : "/" + hash);

  const icon = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    work: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 4v6"/>',
    cases: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    certs: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-3 5 3-1.5-8"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  };
  const items = [
    ["#top", "Home", "home"], ["#about", "About", "about"], ["#work", "Projects", "work"],
    ["#cases", "Case studies", "cases"], ["#certs", "Certificates", "certs"], ["#contact", "Contact", "contact"],
  ];

  const chrome = document.createElement("div");
  chrome.innerHTML = `
    <a class="logo" href="${href("#top")}" aria-label="Katherine Laxamana, home">KL</a>
    <a class="cta-top" href="${href("#contact")}"><span class="pulse"></span>Let's talk</a>
    <nav class="rail" aria-label="Sections">
      ${items.map(([h, label, k]) => `<a href="${href(h)}" data-label="${label}" data-target="${h}" aria-label="${label}"><svg viewBox="0 0 24 24">${icon[k]}</svg></a>`).join("")}
    </nav>
    <div class="wordmark">Katherine<br/>Laxamana<small>DevOps · AI Automation</small></div>
    <div class="clock"><div class="cats">${CATS}</div>Manila, PH · <b id="clock">--:--</b></div>
    <div class="backdrop" aria-hidden="true"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><i class="orb o4"></i></div>
    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image preview">
      <button aria-label="Close">×</button>
      <figure><img alt="" /><figcaption></figcaption></figure>
    </div>`;
  document.body.prepend(...chrome.children);

  /* live Manila clock */
  const clock = document.getElementById("clock");
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" });
  };
  tick(); setInterval(tick, 20000);

  /* the clock + cats step aside while they would sit on top of page content near them (e.g. the hero stats) */
  const clockBox = clock.parentElement;
  const blockers = [...document.querySelectorAll(".hero-stats")];
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const checkClock = () => {
    const r = clockBox.getBoundingClientRect();
    clockBox.classList.toggle("is-tucked", blockers.some((el) => overlaps(r, el.getBoundingClientRect())));
  };
  if (blockers.length) { addEventListener("scroll", checkClock, { passive: true }); addEventListener("resize", checkClock); checkClock(); }

  /* active rail item (home only) */
  const links = [...document.querySelectorAll(".rail a")];
  if (onHome) {
    const setActive = () => {
      let current = links[0];
      links.forEach((a) => {
        const s = document.querySelector(a.dataset.target);
        if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = a;
      });
      links.forEach((a) => a.classList.toggle("is-active", a === current));
    };
    addEventListener("scroll", setActive, { passive: true }); setActive();
  } else {
    links.find((a) => a.dataset.target === document.body.dataset.rail)?.classList.add("is-active");
  }

  /* lightbox */
  const lb = document.getElementById("lightbox");
  const close = () => lb.classList.remove("open");
  window.openLightbox = (src, caption, from) => {
    if (from) {
      const r = from.getBoundingClientRect();
      lb.style.setProperty("--ox", `${r.left + r.width / 2 - innerWidth / 2}px`);
      lb.style.setProperty("--oy", `${r.top + r.height / 2 - innerHeight / 2}px`);
    }
    lb.querySelector("img").src = src;
    lb.querySelector("img").alt = caption || "";
    lb.querySelector("figcaption").textContent = caption || "";
    lb.classList.add("open");
  };
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "BUTTON") close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-zoom]");
    if (t) window.openLightbox(t.dataset.zoom, t.dataset.caption, t);
  });

  /* ---------- smooth scrolling ----------
     Lenis gives the wheel/trackpad its inertia; if the CDN fails we fall back to native scroll. */
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const easeInOutQuart = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2);
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
    document.documentElement.style.scrollBehavior = "auto";
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.lenis = lenis;
  }
  window.smoothTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.5, easing: easeInOutQuart });
    else (typeof target === "number" ? scrollTo({ top: target, behavior: "smooth" }) : target.scrollIntoView({ behavior: "smooth" }));
  };

  /* "Back to projects" returns you to the exact card you opened, not the top of the section. */
  const returnY = sessionStorage.getItem("return-y");
  if (onHome && returnY !== null) {
    sessionStorage.removeItem("return-y");
    if (/^#(work|cases)$/.test(location.hash)) {
      history.scrollRestoration = "manual";
      const restore = () => (lenis ? lenis.scrollTo(+returnY, { immediate: true, force: true }) : scrollTo(0, +returnY));
      /* the browser jumps to the #fragment during load, so restore after it, and once more just in case */
      requestAnimationFrame(restore);
      addEventListener("load", () => { restore(); setTimeout(restore, 60); }, { once: true });
    }
  }

  /* Nav buttons: one continuous glide for every button, no fades. Longer trips get a
     little more time so the speed stays calm. While the glide passes the pinned project
     carousel, the carousel holds still on the card you will land on, so cards never flick by. */
  window.jumpTo = (target) => {
    const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY;
    const dist = Math.abs(y - scrollY);
    if (reduceMotion || !lenis) return window.smoothTo(y);
    const duration = Math.min(2.4, 1.3 + dist / 9000);
    window.holdDeck && window.holdDeck(y);
    const release = () => {
      clearTimeout(fallback);
      removeEventListener("wheel", release); removeEventListener("touchstart", release);
      window.releaseDeck && window.releaseDeck();
    };
    // also let go if the visitor takes over the scroll mid-glide
    const fallback = setTimeout(release, duration * 1000 + 250);
    addEventListener("wheel", release, { passive: true, once: true });
    addEventListener("touchstart", release, { passive: true, once: true });
    lenis.scrollTo(y, { duration, easing: easeInOutQuart, force: true, onComplete: release });
  };

  /* ---------- in-page anchors ("View projects", rail, back to top) ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"], a[href^="/#"]');
    if (!a || e.metaKey || e.ctrlKey) return;
    if (a.getAttribute("href").startsWith("/#") && !onHome) return; /* cross-page: handled below */
    const hash = a.getAttribute("href").replace(/^\//, "");
    const el = hash === "#top" ? 0 : document.querySelector(hash);
    if (el === null) return;
    e.preventDefault();
    window.jumpTo(el);
    history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
  });

  /* ---------- page transitions ----------
     One calm, consistent transition for every page change: the page softly fades,
     blurs and drifts away, and the next page fades in. No colour wipes. */
  const go = (url) => { location.href = url; };

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage) return;                 /* in-page anchors are handled above */
    e.preventDefault();
    if (onHome) sessionStorage.setItem("return-y", String(Math.round(scrollY)));
    if (reduceMotion) return go(url.href);
    document.body.classList.add("is-leaving");
    setTimeout(() => go(url.href), 480);
  });

  /* coming back with the browser's back button restores the old page from cache, so undo the exit state */
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    document.body.classList.remove("is-leaving");
  });

  /* reveal on scroll */
  window.observeReveals = () => {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
  };
})();
