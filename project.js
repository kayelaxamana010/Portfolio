/* Detail page for a project (?id=) or a case study (?case=). Content comes from data.js. */
(() => {

const PALETTE = ["purple", "orange", "red", "brown", "green", "ink"];
const pad = (n) => String(n).padStart(2, "0");

const odo = window.odo;

/* Line icons (24px grid, 1.75 stroke) replace the emoji in data.js, so the detail
   pages read as one designed set rather than a mix of platform emoji. */
const SVG = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-7"/>',
  trend: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
  alert: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  fileCode: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M10 13l-2 2 2 2M14 13l2 2-2 2"/>',
  fileText: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  ticket: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4Z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
  braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7Z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  userCheck: '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 11.5-5.4"/><path d="m16 19 2 2 4-4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Z"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  buoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M16 7l3 3M19 4l2 2"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  lambda: '<path d="M6 4h2.5a2 2 0 0 1 1.8 1.1L18 20"/><path d="m12.2 10.6L6 20"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
};
const EMOJI = {
  "⏰": "clock", "🔍": "search", "🔎": "search", "🌍": "globe", "🌐": "globe", "🗄": "database",
  "📊": "chart", "📈": "trend", "💬": "message", "🔐": "lock", "🔒": "lock", "🗺": "map", "⚠": "alert",
  "🏗": "layers", "📜": "fileCode", "📄": "fileText", "📅": "calendar", "🧭": "compass", "🎫": "ticket",
  "🧱": "braces", "🤖": "sparkles", "🔔": "bell", "🎯": "target", "📝": "pen", "🛡": "shield",
  "🔄": "refresh", "👤": "user", "👥": "users", "✋": "userCheck", "🧪": "flask", "📥": "inbox",
  "🧮": "code", "✅": "check", "📤": "send", "🎙": "mic", "📨": "mail", "✉": "mail", "🔁": "repeat",
  "🧠": "cpu", "❓": "help", "🛟": "buoy", "🔑": "key", "📱": "phone", "🖥": "monitor", "λ": "lambda",
};
const icon = (e) => {
  const k = EMOJI[String(e).replace(/️/g, "").trim()];
  if (!k) return `<span class="ic-txt">${e}</span>`; // unknown symbol: show it as type, never a blank dot
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>`;
};

const params = new URLSearchParams(location.search);
const isCase = params.has("case");
const list = isCase ? window.CASES : window.PROJECTS;
const key = params.get(isCase ? "case" : "id");
let idx = list.findIndex((x) => x.id === key);
const root = document.getElementById("dp");

if (idx < 0) {
  root.innerHTML = `
    <div class="dp-hero" style="background:var(--ink-panel)">
      <p class="meta">404</p><h1>That page wandered off.</h1>
      <p>The project you're looking for doesn't exist. Head back and pick another.</p>
    </div>
    <p style="margin-top:24px"><a class="pill dark" href="/#work">← All projects</a></p>`;
} else {
  const p = list[idx];
  const color = isCase ? ["brown", "ink", "purple"][idx % 3] : PALETTE[idx % PALETTE.length];
  const bg = `var(--${color === "ink" ? "ink-panel" : color})`;
  root.style.setProperty("--accent", bg);
  const next = list[(idx + 1) % list.length];
  const nextColor = isCase ? ["brown", "ink", "purple"][(idx + 1) % 3] : PALETTE[(idx + 1) % PALETTE.length];
  const nextBg = `var(--${nextColor === "ink" ? "ink-panel" : nextColor})`;
  const back = isCase ? "/#cases" : "/#work";
  document.title = `${p.full} | Katherine Laxamana`;

  const metrics = p.metrics || p.highlights || [];
  const sec = (muted, title, body) => body ? `<section class="dp-sec reveal"><h2><span class="muted">${muted}</span><br/>${title}</h2>${body}</section>` : "";

  root.innerHTML = `
    <a class="pill line dp-back" href="${back}">← Back to ${isCase ? "case studies" : "projects"}</a>
    <header class="dp-hero" style="background:${bg}">
      <p class="meta">${isCase ? "Case study" : "Project"} ${pad(idx + 1)}${isCase ? "" : " · " + p.when}${p.meta ? " · " + p.meta : ""}</p>
      <h1>${p.full}</h1>
      <p>${p.desc}</p>
      <dl class="dp-notes">${p.notes.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    </header>

    ${sec("The problem.", "Why it needed fixing.", `<p class="dp-problem">${p.problem}</p>`)}

    ${sec("By the numbers.", "What it delivered.", metrics.length ? `<div class="metrics">${metrics.map(([n, l]) => `<div class="metric odo-item"><strong class="odo" aria-label="${n}">${odo(n)}</strong><span>${l}</span></div>`).join("")}</div>` : "")}

    ${sec("How it flows.", "The pipeline.", p.pipeline ? `<ul class="flow">${p.pipeline.map(([ic, name, sub], i) => `<li>${i ? '<span class="arrow">→</span>' : ""}<span class="node"><span class="ic">${icon(ic)}</span><span><b>${name}</b><small>${sub}</small></span></span></li>`).join("")}</ul>` : "")}

    ${sec("Step by step.", "How it was done.", p.steps ? `<div class="steps">${p.steps.map(([h, t], i) => `<div class="step"><span class="n">(${pad(i + 1)})</span><h3>${h}</h3><p>${t}</p></div>`).join("")}${(p.procedure || []).map(([h, items]) => `<div class="step"><span class="n">→</span><h3>${h}</h3><ol>${items.map((x) => `<li>${x}</li>`).join("")}</ol></div>`).join("")}</div>` : "")}

    ${sec("What's inside.", "Key features.", p.features?.length ? `<div class="features">${p.features.map(([ic, h, t]) => `<div class="feature"><div class="ic">${icon(ic)}</div><h3>${h}</h3><p>${t}</p></div>`).join("")}</div>` : "")}

    ${sec("Why this way.", "Design decisions.", p.decisions?.length ? `<div class="decisions">${p.decisions.map(([q, a]) => `<div class="decision"><h3>${q}</h3><p>${a}</p></div>`).join("")}</div>` : "")}

    ${sec("Screens.", "See it running.", p.gallery?.length ? `<div class="gallery">${p.gallery.map(([src, cap]) => `<button data-zoom="${src}" data-caption="${cap}"><div class="img"><img src="${src}" alt="${cap}" loading="lazy" /></div><span>${cap}</span></button>`).join("")}</div>` : "")}

    ${sec("Built with.", "Stack &amp; my role.", `<ul class="chips">${p.stack.map((s) => `<li>${s}</li>`).join("")}</ul><p class="role">${p.role}</p>`)}

    <a class="next reveal" href="/project.html?${isCase ? "case" : "id"}=${next.id}" style="background:${nextBg}">
      <span><small>Next ${isCase ? "case study" : "project"}</small><strong>${next.full}</strong></span>
      <span class="go">→</span>
    </a>`;
}

/* ---------- arrival: the hero's contents settle in, one line after another ---------- */
const hero = root.querySelector(".dp-hero");
if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  [...hero.children].forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
    { duration: 900, delay: 150 + i * 90, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" }));
}

window.observeReveals();
window.rollOdos(".metrics");
})();
