import Matter from "matter-js";
import "./toolkit.css";

const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
const STEP = 1000 / 60;
const TOP_SPEED = 38; // stops a hard throw from passing through a wall

export function createToolkit(section, { heading, groups }) {
  const make = (tag, cls, parent, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };

  const top = make("div", "tk-top", section);
  make("h2", "", top, heading);
  const nav = make("div", "tk-groups", top);
  nav.setAttribute("role", "group");
  nav.setAttribute("aria-label", "Highlight skills by type");
  const box = make("ul", "tk-box", section);

  // ── Stickers ──
  const items = [];
  groups.forEach((g, gi) => g.skills.forEach((name, i) => {
    const shape = name.length <= 6 ? "round" : (i + gi) % 3 === 1 ? "block" : "";
    const el = make("li", `tk-item ${shape}`, box, name);
    el.style.setProperty("--bg", g.color);
    el.style.setProperty("--fg", g.text);
    items.push({ el, gi, shape, body: null, w: 0, h: 0 });
  }));

  // ── Group buttons: highlight one kind and make it hop ──
  let active = -1;
  const buttons = groups.map((g, gi) => {
    const b = make("button", "", nav);
    b.type = "button";
    b.style.setProperty("--bg", g.color);
    make("i", "", b);
    b.append(g.name);
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      active = active === gi ? -1 : gi;
      buttons.forEach((x, i) => x.setAttribute("aria-pressed", String(i === active)));
      items.forEach((it) => {
        it.el.classList.toggle("dim", active !== -1 && it.gi !== active);
        if (it.gi === active) hop(it, 13);
      });
    };
    return b;
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    box.classList.add("live", "still");
    return;
  }

  // ── Physics ──
  const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
  let W = 0, H = 0, walls = [], started = false, visible = false, frame = 0, last = 0, spare = 0;

  function hop(it, power) {
    if (!it.body) return;
    Sleeping.set(it.body, false);
    Body.setVelocity(it.body, { x: (Math.random() - 0.5) * 7, y: -power * (0.8 + Math.random() * 0.4) });
    Body.setAngularVelocity(it.body, (Math.random() - 0.5) * 0.16);
  }

  // Measures the stickers and drops them in from above.
  function setup() {
    W = box.clientWidth; H = box.clientHeight;
    held = null;
    Composite.clear(engine.world, false);
    const opts = { isStatic: true, friction: 0.6 };
    walls = [
      Bodies.rectangle(W / 2, H + 100, W + 800, 200, opts),
      Bodies.rectangle(-100, H / 2 - 1500, 200, H + 4000, opts),
      Bodies.rectangle(W + 100, H / 2 - 1500, 200, H + 4000, opts),
    ];
    Composite.add(engine.world, walls);
    // Mix the groups so the colours don't fall in stripes.
    const order = items.map((it, i) => [it, (i * 7) % items.length + i * 0.01]).sort((a, b) => a[1] - b[1]);
    order.forEach(([it], n) => {
      it.w = it.el.offsetWidth; it.h = it.el.offsetHeight;
      const x = it.w / 2 + 6 + Math.random() * Math.max(1, W - it.w - 12);
      const y = -80 - n * 85;
      const o = { restitution: 0.38, friction: 0.35, frictionAir: 0.012, density: 0.0012, angle: (Math.random() - 0.5) * 0.7 };
      const radius = it.shape === "block" ? it.h * 0.17 : it.h / 2 - 0.5;
      it.body = it.shape === "round"
        ? Bodies.circle(x, y, it.w / 2, o)
        : Bodies.rectangle(x, y, it.w, it.h, { ...o, chamfer: { radius } });
      Composite.add(engine.world, it.body);
    });
    paint();
  }

  function paint() {
    for (const { el, body, w, h } of items) {
      el.style.transform = `translate(${(body.position.x - w / 2).toFixed(1)}px, ${(body.position.y - h / 2).toFixed(1)}px) rotate(${body.angle.toFixed(4)}rad)`;
    }
  }

  function tick(now) {
    spare = Math.min(spare + now - last, STEP * 4);
    last = now;
    for (; spare >= STEP; spare -= STEP) {
      Engine.update(engine, STEP);
      for (const { body } of items) {
        const v = Math.hypot(body.velocity.x, body.velocity.y);
        if (v > TOP_SPEED) Body.setVelocity(body, { x: (body.velocity.x / v) * TOP_SPEED, y: (body.velocity.y / v) * TOP_SPEED });
      }
    }
    paint();
    // Rest completely once everything has settled.
    frame = visible && (held || items.some((it) => !it.body.isSleeping)) ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // ── Drag and throw ──
  let held = null;
  const at = (e) => {
    const b = box.getBoundingClientRect();
    return { x: Math.max(0, Math.min(W, e.clientX - b.left)), y: Math.max(0, Math.min(H, e.clientY - b.top)) };
  };
  items.forEach((it) => {
    const { el } = it;
    el.addEventListener("pointerdown", (e) => {
      if (held || e.button || !it.body) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const p = at(e);
      Sleeping.set(it.body, false);
      const joint = Constraint.create({
        pointA: p, bodyB: it.body, pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y },
        length: 0, stiffness: 0.22, damping: 0.12,
      });
      Composite.add(engine.world, joint);
      held = { id: e.pointerId, it, joint, from: p, moved: false };
      el.classList.add("held");
      wake();
    });
    el.addEventListener("pointermove", (e) => {
      if (held?.id !== e.pointerId || held.it !== it) return;
      const p = at(e);
      held.joint.pointA = p;
      if (Math.hypot(p.x - held.from.x, p.y - held.from.y) > 5) held.moved = true;
      Sleeping.set(it.body, false);
      wake();
    });
    const drop = (e) => {
      if (held?.id !== e.pointerId || held.it !== it) return;
      Composite.remove(engine.world, held.joint);
      el.classList.remove("held");
      if (!held.moved) hop(it, 11); // a tap makes it jump
      held = null;
      // Whatever was leaning on it should fall too.
      items.forEach((o) => Sleeping.set(o.body, false));
      wake();
    };
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
  });
  buttons.forEach((b) => b.addEventListener("click", wake));

  // ── Start when scrolled to, pause when out of view ──
  const start = async () => {
    await document.fonts.ready; // so the stickers are measured with the right font
    setup();
    box.classList.add("live");
    wake();
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !started) { started = true; start(); }
    else if (visible && box.classList.contains("live")) wake();
  }, { threshold: 0.15 }).observe(box);
  let timer = 0;
  new ResizeObserver(() => {
    if (!box.classList.contains("live") || (Math.abs(box.clientWidth - W) < 2 && Math.abs(box.clientHeight - H) < 80)) return;
    clearTimeout(timer);
    timer = setTimeout(() => { setup(); wake(); }, 200);
  }).observe(box);
}
