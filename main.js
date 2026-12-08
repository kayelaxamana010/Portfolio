/* Homepage rendering. Content lives in data.js (window.PROJECTS, window.CASES). */
(() => {

const PALETTE = ["purple", "orange", "red", "brown", "green", "ink"];
const pad = (n) => String(n).padStart(2, "0");
window.PALETTE = PALETTE;

const tools = [
  ["aws.svg", "AWS"], ["google-cloud.svg", "Google Cloud"], ["n8n.svg", "n8n"], ["make.svg", "Make"],
  ["zapier.svg", "Zapier"], ["claudecode.svg", "Claude Code"], ["claude.svg", "Claude"], ["openai.svg", "OpenAI"],
  ["cursor-ai.svg", "Cursor"], ["github.svg", "GitHub"], ["linux.svg", "Linux"], ["windows.svg", "Windows"],
  ["powershell.svg", "PowerShell"], ["mysql.svg", "MySQL"], ["postgresql.svg", "PostgreSQL"], ["slack.svg", "Slack"],
  ["jira.svg", "Jira"], ["confluence.svg", "Confluence"], ["snow.svg", "ServiceNow"], ["sap.svg", "SAP"],
  ["microsoft-office.svg", "MS Office"],
];

const certs = [
  ["asana-certificate.png", "Asana Certified Pro", "Asana"],
  ["gcp-core-infra-certificate.png", "Google Cloud Core Infrastructure", "Google Cloud"],
  ["devai-agents-certificate.png", "AI Agents Development", "Google Cloud"],
  ["gemini-da-certificate.png", "Gemini Data Analysis", "Google Cloud"],
  ["codereview-github-certificate.png", "Code Review with GitHub", "GitHub"],
  ["claude3-feat-certificate.png", "Claude 3 Features", "Anthropic"],
  ["gemini-feat-certificate.png", "Gemini Features", "Google Cloud"],
  ["genai-certificate.png", "Generative AI Fundamentals", "Google Cloud"],
  ["applied-ai-assisted-coding-certificate.png", "Applied AI-Assisted Coding", "Google Cloud"],
  ["automation-workflows-cursor-certificate.png", "Automation Workflows with Cursor", "Cursor"],
  ["claude-code-practice-certificate.png", "Claude Code Practice", "Anthropic"],
  ["cursor-testing-debugging-certificate.png", "Testing & Debugging with Cursor", "Cursor"],
  ["openai-codex-testing-debugging-certificate.png", "Testing & Debugging with OpenAI Codex", "OpenAI"],
];

/* ---------- tool marquee (doubled for a seamless loop) ---------- */
const toolHTML = tools.map(([i, n]) => `<span><img src="/assets/${i}" alt="" />${n}</span>`).join("");
document.getElementById("marquee").innerHTML = toolHTML + toolHTML;

/* ---------- project panels ---------- */
const visual = (p) => {
  const shots = (p.gallery || []).slice(0, 3);
  if (shots.length) {
    return shots.map(([src, cap]) => `<div class="shot"><img src="${src}" alt="${cap}" loading="lazy" /></div>`).join("");
  }
  return `<div class="code"><div class="bar"><i></i><i></i><i></i></div><pre>${p.mock}</pre></div>`;
};

document.getElementById("stack").innerHTML = window.PROJECTS.map((p, i) => `
  <article class="panel c-${PALETTE[i % PALETTE.length]}" style="--i:${i}">
    <div class="panel-top">
      <div>
        <p class="meta">${p.when} · ${p.meta}</p>
        <h3>${p.full}</h3>
        <p class="desc">${p.desc}</p>
      </div>
      <span class="num">(${pad(i + 1)})</span>
    </div>
    <div class="panel-body">
      <div class="panel-notes"><dl>${p.notes.slice(0, 3).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      <div class="panel-visuals">${visual(p)}</div>
    </div>
    <div class="panel-foot">
      <ul class="tags">${p.tags.slice(0, 5).map((t) => `<li>${t}</li>`).join("")}</ul>
      <a class="pill" href="/project.html?id=${p.id}">See the project →</a>
    </div>
  </article>`).join("");

/* ---------- pinned carousel (coverflow, like the "Rise" reference) ----------
   p = which card is in the centre (0 … n-1, fractional while moving).
   d = i - p:  d = 0 → centre, full size;
               |d| = 1 → a neighbour, smaller, tucked behind the centre card's edge;
               |d| > 1 → slides further out and fades away.
   Scrolling slides the row sideways; cards swap places, growing and shrinking as they pass. */
const panels = [...document.querySelectorAll(".panel")];
const stageWrap = document.getElementById("stage-wrap");
const stackEl = document.getElementById("stack");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const deckSize = panels.length;
stageWrap.style.setProperty("--n", deckSize);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const SIDE = 0.56; // neighbour scale

let current = 0;
let pNow = 0;           // what is drawn
let pGoal = 0;          // where the scroll says we should be
let last = 0, running = false;

// Scroll position → carousel position. A gentle S-curve per step: it slows near each
// card (so cards settle in the centre) but never stops dead, so the motion keeps flowing.
let held = null; // carousel position frozen during a nav glide
const goalFromScroll = (atY = scrollY) => {
  if (held !== null && atY === scrollY) return held;
  const step = innerHeight * 0.85;
  const wrapTop = stageWrap.getBoundingClientRect().top + scrollY - atY;
  const raw = Math.min(Math.max(-wrapTop / step, 0), deckSize - 1);
  if (reduce) return Math.round(raw);
  const k = Math.floor(raw), f = raw - k;
  return k + f - (Math.sin(2 * Math.PI * f) / (2 * Math.PI)) * 0.7;
};

const draw = (p) => {
  current = Math.round(p);
  const W = stackEl.offsetWidth;
  // neighbours sit just behind the centre card, kept inside the viewport
  const x1 = Math.max(W * 0.3, Math.min(W * 0.66, innerWidth / 2 - 20 - (W * SIDE) / 2));
  const x2 = innerWidth / 2 + W * 0.2; // where cards go once they are two steps away

  panels.forEach((el, i) => {
    const d = i - p;
    const a = Math.abs(d);
    const dir = Math.sign(d);
    const near = Math.min(a, 1);
    const far = clamp01(a - 1);
    const x = dir * (near * x1 + far * (x2 - x1));
    const s = 1 - near * (1 - SIDE) - far * 0.12;
    const ry = -dir * near * 14;
    const o = clamp01(1.75 - a);
    el.style.transform = `perspective(2200px) translate3d(${x.toFixed(2)}px, 0, 0) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    el.style.setProperty("--focus", (1 - near).toFixed(3));
    el.style.opacity = o.toFixed(3);
    el.style.zIndex = String(100 - Math.round(a * 20));
    el.style.visibility = o <= 0 ? "hidden" : "visible";
    el.style.pointerEvents = a < 1.3 ? "auto" : "none";
    el.classList.toggle("is-side", a >= 0.5);
  });
};

// Follow the goal with a critically-damped feel: frame-rate independent, eases out on its own.
const tick = (t) => {
  const dt = Math.min(64, t - (last || t)); last = t;
  pNow += (pGoal - pNow) * (1 - Math.exp(-dt / 140));
  if (Math.abs(pGoal - pNow) < 0.0005) pNow = pGoal;
  draw(pNow);
  if (pNow !== pGoal) requestAnimationFrame(tick);
  else { running = false; last = 0; }
};
const renderDeck = () => {
  pGoal = goalFromScroll();
  if (!running) { running = true; requestAnimationFrame(tick); }
};

// clicking a neighbour brings it to the centre instead of opening it
const scrollToCard = (i) => {
  const top = stageWrap.getBoundingClientRect().top + scrollY + i * innerHeight * 0.85 + 2;
  window.smoothTo ? window.smoothTo(top) : scrollTo({ top, behavior: "smooth" });
};
panels.forEach((el, i) => {
  el.addEventListener("click", (e) => {
    if (i === current) return;
    e.preventDefault();
    e.stopPropagation();
    scrollToCard(i);
  }, true);
});

addEventListener("scroll", renderDeck, { passive: true });
addEventListener("resize", renderDeck);
pNow = pGoal = goalFromScroll();
draw(pNow);
// after a nav jump, land the carousel in place instead of sweeping across every card
window.snapDeck = () => { pNow = pGoal = goalFromScroll(); draw(pNow); };
// nav glide: show the card you will land on, and keep it there until the glide ends
window.holdDeck = (destY) => {
  const top = stageWrap.getBoundingClientRect().top + scrollY;
  const bottom = top + stageWrap.offsetHeight;
  const seenNow = scrollY < bottom && scrollY + innerHeight > top;
  const seenAtDest = destY < bottom && destY + innerHeight > top;
  held = null;
  // landing on the carousel: show that card for the whole trip; otherwise keep the current one
  held = seenAtDest ? goalFromScroll(destY) : pNow;
  pGoal = held;
  if (!seenNow) { pNow = held; draw(pNow); } // off screen: just set it, nothing visibly moves
  else renderDeck();
};
window.releaseDeck = () => { held = null; renderDeck(); };

/* ---------- case studies ---------- */
document.getElementById("case-list").innerHTML = window.CASES.map((c, i) => `
  <a class="case" href="/project.html?case=${c.id}">
    <span class="n">(${pad(i + 1)})</span>
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
    <span class="go" aria-hidden="true">→</span>
  </a>`).join("");

/* ---------- certificates: loosely scattered cards ----------
   The slot is the (still) hover area; only the card inside moves, so lifting it
   never pulls it out from under the cursor. Motion is spring-smoothed in JS. */
const tilt = [-4, 3, -2, 5, 2, -5, 4, -3, 3, -2, -4, 2, 5];
const drop = [0, 24, 8, 34, 16, 0, 30, 10, 22, 4, 28, 12, 0];
const field = document.getElementById("cert-field");
field.innerHTML = certs.map(([img, title, issuer], i) => `
  <div class="cert-slot reveal" style="transition-delay:${(i % 4) * 70}ms">
    <button class="cert" data-zoom="/assets/${img}" data-caption="${title} · ${issuer}">
      <div class="img"><img src="/assets/${img}" alt="${title} certificate" loading="lazy" /></div>
      <strong>${title}</strong>
      <span>${issuer}</span>
      <i class="glare" aria-hidden="true"></i>
    </button>
  </div>`).join("");

const cards = [...field.querySelectorAll(".cert-slot")].map((slot, i) => {
  const base = { r: tilt[i], y: drop[i], s: 1, rx: 0, ry: 0, g: 0 };
  return { slot, el: slot.firstElementChild, base, cur: { ...base }, target: { ...base } };
});
let springing = false;
const springStep = () => {
  let moving = false;
  cards.forEach((c) => {
    for (const k in c.cur) {
      const diff = c.target[k] - c.cur[k];
      if (Math.abs(diff) > 0.001) { c.cur[k] += diff * 0.1; moving = true; } else c.cur[k] = c.target[k];
    }
    const { r, y, s, rx, ry, g } = c.cur;
    c.el.style.transform = `perspective(900px) translateY(${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    c.el.style.setProperty("--g", g.toFixed(3));
  });
  springing = moving;
  if (moving) requestAnimationFrame(springStep);
};
const kick = () => { if (!springing) { springing = true; requestAnimationFrame(springStep); } };
cards.forEach((c) => {
  c.slot.addEventListener("pointerenter", () => {
    Object.assign(c.target, { r: 0, y: c.base.y - 10, s: 1.03, g: 1 });
    c.slot.classList.add("is-hot"); kick();
  });
  c.slot.addEventListener("pointermove", (e) => {
    if (reduce) return;
    const b = c.slot.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
    c.el.style.setProperty("--mx", `${(px + 0.5) * 100}%`); c.el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
    kick();
  });
  c.slot.addEventListener("pointerleave", () => {
    Object.assign(c.target, c.base);
    c.slot.classList.remove("is-hot"); kick();
  });
});
kick();

/* ---------- hero counts come from the data so they never drift ---------- */
[["n-projects", window.PROJECTS.length], ["n-cases", window.CASES.length], ["n-certs", certs.length]].forEach(([id, n]) => {
  const el = document.getElementById(id);
  el.classList.add("odo");
  el.setAttribute("aria-label", pad(n));
  el.innerHTML = window.odo(pad(n));
  el.parentElement.classList.add("odo-item");
});
window.rollOdos(".hero-stats", 500); // lands just after the hero text settles

/* ---------- rotating role in the hero ---------- */
const roles = ["DevOps Engineer", "Automation Specialist", "A.I Engineer"];
const rot = document.querySelector("#rotator span");
let r = 0;
if (!reduce) setInterval(() => {
  rot.classList.add("out");
  setTimeout(() => {
    r = (r + 1) % roles.length;
    rot.textContent = roles[r];
    rot.classList.replace("out", "in");
    requestAnimationFrame(() => requestAnimationFrame(() => rot.classList.remove("in")));
  }, 380);
}, 2600);

window.observeReveals();
})();
