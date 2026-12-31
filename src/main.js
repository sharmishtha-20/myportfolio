import "@fontsource-variable/host-grotesk";
import "@fontsource/yellowtail";
import "./style.css";
import { createPortrait } from "./portrait.js";
import { createToolkit } from "./toolkit.js";
import { site, about, contact, projects, toolkit, gallery, galleryTitle, floating } from "./config.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lines = (a) => a.map(esc).join("<br>");
const pad = (n) => String(n).padStart(2, "0");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Placeholder art, used wherever an image is "" ────────────
const inks = [["#bfe0ff", "#ff6fb5", "#e5262b"], ["#17181f", "#c9ee3c", "#f6eeec"], ["#ffd1e6", "#e5262b", "#ffffff"], ["#d8f26a", "#17181f", "#7fa9e6"], ["#7fa9e6", "#fff4df", "#17181f"], ["#e5262b", "#ffd1e6", "#c9ee3c"]];
function placeholder(i, ratio = 1.6) {
  const [bg, a, b] = inks[i % inks.length], w = 1000 * ratio, h = 1000, x = w / 2;
  const star = (cx, cy, r, f) => `<path fill="${f}" d="M${cx} ${cy - r}Q${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy}Q${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r}Q${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy}Q${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r}"/>`;
  const art = [
    `<circle cx="${x}" cy="1000" r="520" fill="${a}"/>${star(x, 380, 260, b)}`,
    [...Array(6)].map((_, j) => `<circle cx="${x + 190 * Math.cos(j * 1.0472)}" cy="${500 + 190 * Math.sin(j * 1.0472)}" r="150" fill="${a}"/>`).join("") + `<circle cx="${x}" cy="500" r="130" fill="${b}"/>`,
    [...Array(5)].map((_, j) => `<circle cx="${x}" cy="500" r="${430 - j * 90}" fill="${j % 2 ? b : a}"/>`).join(""),
    `<path d="M0 620Q${w * 0.25} 380 ${x} 620T${w} 620V1000H0Z" fill="${a}"/><circle cx="${w * 0.7}" cy="290" r="150" fill="${b}"/>`,
    star(x, 500, 440, a) + `<circle cx="${x}" cy="500" r="90" fill="${b}"/>`,
    `<path d="M${x} 830C${x - 640} 430 ${x - 330} 40 ${x} 330C${x + 330} 40 ${x + 640} 430 ${x} 830" fill="${a}"/>${star(x, 480, 130, b)}`,
  ][i % 6];
  return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${art}</svg>`);
}

// ── Project photos: everything inside src/work/<folder>/ ─────
const photos = import.meta.glob("./work/*/*.{png,jpg,jpeg,webp,gif,avif,svg,PNG,JPG,JPEG,WEBP}", { eager: true, query: "?url", import: "default" });
const isCover = (path) => /\/cover\.[^/]+$/i.test(path);
const shots = projects.map((p) => Object.keys(photos)
  .filter((path) => path.startsWith(`./work/${p.folder}/`))
  .sort((a, b) => isCover(b) - isCover(a) || a.localeCompare(b, undefined, { numeric: true }))
  .map((path) => photos[path]));

// ── Page ─────────────────────────────────────────────────────
document.title = site.pageTitle;
$('meta[name="description"]').content = site.description;

$("#app").innerHTML = `
  <div class="loader" role="status"><span class="loader-n">0%</span><b>${esc(site.initials)}</b></div>

  <header class="nav">
    <a class="nav-name" href="#top">${esc(site.name)}</a>
    <a class="nav-mark" href="#top" aria-label="Back to top" tabindex="-1">${esc(site.initials)}</a>
    <button class="nav-contact" aria-expanded="false" aria-controls="contact">Contact</button>
  </header>
  <section id="contact" class="contact" aria-label="Contact" inert>
    <a class="contact-mail" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
    <nav>${contact.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</nav>
  </section>

  <main id="top">
    <section class="hero">
      <h1 class="sr">${esc(site.pageTitle)}</h1>
      <canvas class="world" aria-hidden="true"></canvas>
      <p class="hero-tag">${lines(site.tagline)}</p>
      <p class="hero-year">©${esc(site.year)}</p>
    </section>

    <section class="about">
      <div class="about-text">
        <h2>${lines(about.heading)}</h2>
        ${about.paragraphs.map((p) => `<p>${p.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ")}</p>`).join("")}
      </div>
      <div class="stage"></div>
    </section>

    <section class="work" id="work">
      <h2>Work</h2>
      <div class="grid">
        ${projects.map((p, i) => `
          <a class="card" href="${esc(p.link) || `#work/${i + 1}`}" ${p.link ? 'target="_blank" rel="noopener"' : ""}>
            <span class="frame"><img src="${placeholder(i)}" alt="" loading="lazy"></span>
            <span class="cap"><span>${esc(p.title)}</span><span>${pad(i + 1)}</span></span>
          </a>`).join("")}
      </div>
    </section>

    <section class="toolkit" id="toolkit"></section>

    <section class="ribbon" aria-label="${esc(galleryTitle)}" style="height:${Math.max(480, gallery.length * 50)}vh">
      <div class="ribbon-pin">
        <h2 class="ribbon-title">${esc(galleryTitle)}</h2>
        ${gallery.map((g, i) => `<figure style="aspect-ratio:${g.ratio}"><img src="${esc(g.image) || placeholder(i + 1, g.ratio)}" alt="${esc(g.alt)}" decoding="async" draggable="false">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("")}
        <div class="ticks" aria-hidden="true">${"<i></i>".repeat(gallery.length * 2)}</div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <svg class="sign" viewBox="0 0 1200 520" role="img" aria-label="${esc(site.signature)}">
      <filter id="melt" x="-20%" y="-30%" width="140%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4"/>
        <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <g filter="url(#melt)">${["blue", "pink", "lime"].map((c) => `<text class="${c}" x="600" y="270">${esc(site.signature)}</text>`).join("")}</g>
    </svg>
    <div class="footer-note">
      <p>Made with curiosity&amp;love</p>
      <p class="footer-care">100% CARE</p>
      <p class="footer-glyphs">𓁹❇♥&lt;\\&gt;</p>
      <p>Always exploring.</p>
    </div>
    <div class="footer-row">
      <span>${esc(site.name)}</span>
      <a href="mailto:${esc(contact.email)}">Say hello</a>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>

  <dialog class="case" aria-label="Project"></dialog>
  <div class="bubble" aria-hidden="true"></div>
  <div class="cursor" aria-hidden="true"></div>`;

// ── Custom cursor state ──────────────────────────────────────
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
const cursorEl = canHover ? $(".cursor") : null;
let overObject = false;
let overContact = false;
let paintCursor = () => {};

// ── Contact drawer ───────────────────────────────────────────
const drawer = $(".contact"), contactBtn = $(".nav-contact");
function toggleContact(open) {
  drawer.classList.toggle("open", open);
  drawer.inert = !open;
  contactBtn.setAttribute("aria-expanded", open);
  contactBtn.textContent = open ? "Close" : "Contact";
  if (open) { overContact = false; paintCursor(); }
}
contactBtn.onclick = () => toggleContact(!drawer.classList.contains("open"));
addEventListener("keydown", (e) => e.key === "Escape" && toggleContact(false));
addEventListener("pointerdown", (e) => { if (!e.target.closest(".contact, .nav")) toggleContact(false); });

// ── Case studies (#work/1, #work/2 …) ────────────────────────
const dialog = $(".case");
function route() {
  const i = Number(location.hash.match(/^#work\/(\d+)$/)?.[1]) - 1, p = projects[i];
  if (!p) { if (dialog.open) dialog.close(); return; }
  const next = (i + 1) % projects.length;
  dialog.innerHTML = `
    <button class="case-close">Close</button>
    <h2>${esc(p.title)}</h2>
    <div class="case-info">
      <p>${[p.role, p.tools, p.year].filter(Boolean).map(esc).join("<br>")}</p>
      <div>${[p.text, ...(p.points || [])].map((t) => `<p>${esc(t)}</p>`).join("")}${p.live ? `<p><a class="case-live" href="${esc(p.live)}" target="_blank" rel="noopener">Visit site ↗</a></p>` : ""}</div>
    </div>
    ${(shots[i].length ? shots[i] : [placeholder(i)]).map((s, j) => `<img src="${esc(s)}" alt="${esc(p.title)}, image ${j + 1}"${j ? ' loading="lazy"' : ""}>`).join("")}
    <a class="case-next" href="${esc(projects[next].link) || `#work/${next + 1}`}">Next: ${esc(projects[next].title)}</a>`;
  $(".case-close", dialog).onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  if (cursorEl) dialog.append(cursorEl);
  dialog.scrollTop = 0;
}
dialog.addEventListener("close", () => {
  if (cursorEl) $("#app").append(cursorEl);
  if (location.hash.startsWith("#work/")) history.replaceState(null, "", location.pathname + location.search);
});
addEventListener("hashchange", route);
route();

// ── Portrait you can drag ────────────────────────────────────
const placePortrait = createPortrait($(".stage"), { image: about.portrait, name: site.name });

// ── Toolkit stickers you can throw ───────────────────────────
createToolkit($(".toolkit"), toolkit);

// ── Everything driven by scrolling ───────────────────────────
const words = [...document.querySelectorAll(".about-text p span")], aboutText = $(".about-text");
const ribbon = $(".ribbon"), pics = [...ribbon.querySelectorAll("figure")], ticks = [...ribbon.querySelectorAll(".ticks i")];
const clamp = (v) => Math.max(0, Math.min(1, v));
function onScroll() {
  const H = innerHeight;
  document.body.classList.toggle("scrolled", scrollY > H * 0.6);

  const lit = calm ? 1 : clamp((H * 0.95 - aboutText.getBoundingClientRect().top) / (H * 0.6));
  words.forEach((w, i) => (w.style.opacity = 0.2 + 0.8 * clamp(lit * words.length - i)));

  const r = ribbon.getBoundingClientRect();
  if (r.top < H && r.bottom > 0) {
    const t = clamp(-r.top / (r.height - H)), focus = t * (pics.length - 1);
    const scale = pics.map((_, i) => 0.34 + 0.66 * Math.exp(-((i - focus) ** 2) / 1.6));
    let x = 0;
    const left = pics.map((p, i) => { const at = x; x += p.offsetWidth * scale[i] + 16; return at; });
    const mid = (i) => left[i] + (pics[i].offsetWidth * scale[i]) / 2;
    const a = Math.floor(focus), b = Math.min(a + 1, pics.length - 1);
    const centre = mid(a) + (mid(b) - mid(a)) * (focus - a);
    pics.forEach((p, i) => {
      p.style.transform = `translateX(${left[i] - centre + innerWidth / 2}px) scale(${scale[i]})`;
      p.style.setProperty("--cap", clamp(1 - Math.abs(i - focus) * 2.2)); // caption shows on the centre photo
    });
    const on = Math.round(t * (ticks.length - 1));
    ticks.forEach((k, i) => k.classList.toggle("on", i === on));
  }
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => { onScroll(); placePortrait(); });
new ResizeObserver(() => { onScroll(); placePortrait(); }).observe(document.body);

// ── Signature: fits any name, melts when you move over it ────
const sign = $(".sign"), warp = $("feDisplacementMap", sign);
document.fonts.load("200px Yellowtail", site.signature).finally(() => {
  const w = $(".lime", sign).getBBox().width;
  if (w) sign.style.setProperty("--fs", Math.min(340, (200 * 980) / w) + "px");
});
let melt = 0, melting = false;
function cool() {
  melt *= 0.94;
  warp.setAttribute("scale", melt.toFixed(1));
  if (melt > 0.3) requestAnimationFrame(cool);
  else { melting = false; warp.setAttribute("scale", 0); }
}
if (!calm) sign.addEventListener("pointermove", (e) => {
  melt = Math.min(190, melt + Math.hypot(e.movementX, e.movementY) * 1.6);
  if (!melting) { melting = true; requestAnimationFrame(cool); }
});

// ── Custom cursor (desktop / fine pointer only) ──────────────
if (cursorEl) {
  const faces = ["(◕‿◕)", "(•̀ᴗ•́)", "(⌐■_■)", "(－‿－)", "✧(>▽<)✧"];
  let faceIdx = 0;
  let pressing = false;
  let clickTimer = 0;
  let tx = 0, ty = 0, cx = 0, cy = 0, vx = 0, vy = 0;
  let started = false, ticking = false, last = 0;

  paintCursor = () => {
    const clicking = pressing || clickTimer > 0;
    const text = clicking
      ? "(✿◠‿◠)"
      : overObject
        ? "\\(>∇<)/"
        : overContact
          ? "say hi"
          : faces[faceIdx];
    if (cursorEl.textContent !== text) cursorEl.textContent = text;
    cursorEl.classList.toggle("clicking", clicking);
    cursorEl.classList.toggle("active", !clicking && (overObject || overContact));
  };
  paintCursor();

  setInterval(() => {
    faceIdx = (faceIdx + 1) % faces.length;
    paintCursor();
  }, 700);

  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (calm) {
      cx = tx; cy = ty; vx = 0; vy = 0;
    } else {
      const stiffness = 260, damping = 24;
      vx += ((tx - cx) * stiffness - vx * damping) * dt;
      vy += ((ty - cy) * stiffness - vy * damping) * dt;
      cx += vx * dt;
      cy += vy * dt;
    }
    cursorEl.style.translate = `${cx}px ${cy}px`;
    if (Math.hypot(tx - cx, ty - cy) > 0.1 || Math.hypot(vx, vy) > 0.5) {
      requestAnimationFrame(step);
    } else {
      cx = tx; cy = ty; vx = 0; vy = 0;
      cursorEl.style.translate = `${cx}px ${cy}px`;
      ticking = false;
    }
  };

  const kick = () => {
    if (!ticking) {
      ticking = true;
      last = performance.now();
      requestAnimationFrame(step);
    }
  };

  const updateContact = (target) => {
    overContact = !!(target && target.closest?.('.nav-contact:not([aria-expanded="true"]), a[href^="mailto:"]'));
  };

  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") {
      cursorEl.classList.remove("visible");
      return;
    }
    tx = e.clientX;
    ty = e.clientY;
    if (!started) {
      started = true;
      cx = tx; cy = ty;
      cursorEl.style.translate = `${cx}px ${cy}px`;
    }
    cursorEl.classList.add("visible");
    cursorEl.classList.toggle("hidden-stage", !!(document.querySelector(".pt-held") || e.target?.closest?.(".stage")));
    if (!e.target?.closest?.(".world")) overObject = false;
    updateContact(e.target);
    paintCursor();
    kick();
  }, { passive: true });

  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    pressing = true;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clickTimer = 0; paintCursor(); }, 320);
    paintCursor();
  }, { passive: true });

  for (const t of ["pointerup", "pointercancel"]) {
    addEventListener(t, (e) => {
      pressing = false;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      cursorEl.classList.toggle("hidden-stage", !!under?.closest?.(".stage"));
      paintCursor();
    }, { passive: true });
  }

  document.documentElement.addEventListener("pointerleave", () => {
    cursorEl.classList.remove("visible");
    overContact = false;
    paintCursor();
  });
} else {
  $(".cursor")?.remove();
}

// ── Start the 3D world ───────────────────────────────────────
const bubble = $(".bubble"), loader = $(".loader");
import("./scene.js")
  .then(({ createScene }) => createScene({
    canvas: $(".world"), initials: site.initials, floating,
    onProgress: (p) => ($(".loader-n").textContent = Math.round(p * 100) + "%"),
    onHover: (text, x, y, active = !!text) => {
      overObject = active;
      paintCursor();
      bubble.classList.toggle("show", !!text);
      if (text) { bubble.textContent = text; bubble.style.translate = `${x + 14}px ${y + 26}px`; }
    },
  }))
  .catch((e) => {
    console.error("3D scene could not start", e);
    $(".hero").classList.add("no-3d");
    $(".hero").dataset.initials = site.initials;
  })
  .finally(() => { loader.classList.add("done"); setTimeout(() => loader.remove(), 900); });
