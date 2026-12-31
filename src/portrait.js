import "./portrait.css";

// The stretchy blue shape with your sticker on it.
// Drag the shape or the face: everything moves and wobbles.
// Drag a green square: that corner stretches and stays where you leave it.
// Drag the coffee or laptop: it stays where you leave it. Double-click: reset.

const BLUE = "#3629f2ff";
const PROPS = [
  { src: "/images/coffee.svg", x: -0.86, y: 0.66, size: 0.3 },
  { src: "/images/laptop.svg", x: 0.94, y: 0.42, size: 0.5 },
];
// Resting outline, clockwise from top-left. -1…1 = left…right and top…bottom.
const REST = [[-0.97, -1], [-0.03, -1], [1, -1], [1.02, -0.2], [0.86, 0.94], [0.1, 1], [-0.97, 0.88], [-1, 0.24]];

export function createPortrait(stage, { image, name }) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, cls, parent) => {
    const el = document.createElementNS(NS, tag);
    if (cls) el.setAttribute("class", cls);
    parent.append(el);
    return el;
  };
  const picture = (src, cls, alt) => {
    const el = new Image();
    el.src = src; el.alt = alt; el.className = cls; el.draggable = false;
    stage.append(el);
    return el;
  };

  stage.replaceChildren();
  stage.classList.add("pt");
  const back = svg("svg", "pt-layer", stage);
  const guides = REST.map(() => [svg("path", "pt-guide", back), svg("path", "pt-guide", back)]);
  const shape = svg("path", "pt-shape", back);
  shape.setAttribute("fill", BLUE);

  const face = picture(image, "pt-item pt-face", `Portrait of ${name}`);
  const props = PROPS.map((p) => ({ ...p, el: picture(p.src, "pt-item", ""), home: [p.x, p.y], px: 0, py: 0, vx: 0, vy: 0 }));

  const front = svg("svg", "pt-layer pt-front", stage);
  const labels = REST.map(() => [svg("text", "pt-label", front), svg("text", "pt-label", front)]);
  const hint = svg("text", "pt-hint", front);
  hint.textContent = "drag me";
  hint.setAttribute("text-anchor", "middle");
  const handles = REST.map(() => {
    const g = svg("g", "pt-handle", front);
    for (const [cls, r] of [["pt-hit", 24], ["pt-ring", 17], ["pt-dot", 6]]) {
      const box = svg("rect", cls, g);
      for (const [k, v] of Object.entries({ x: -r, y: -r, width: r * 2, height: r * 2 })) box.setAttribute(k, v);
    }
    return g;
  });

  // ── State ──
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rest = REST.map(([x, y]) => [x, y]);
  const pts = REST.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, soft: 1 }));
  const head = { x: 0, y: 0, vx: 0, vy: 0 };
  let W = 0, H = 0, rx = 0, ry = 0, ox = 0, oy = 0; // ox, oy: how far the shape was moved
  let drag = null, running = false, last = 0;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));

  function keepInside() {
    ox = clamp(ox, Math.max(24, W / 2 - rx * 0.75));
    oy = clamp(oy, Math.max(24, H / 2 - ry * 0.75));
  }

  // One springy step towards (tx, ty).
  function spring(p, tx, ty, dt, stiff, damp) {
    if (calm) { p.x = tx; p.y = ty; p.vx = p.vy = 0; return; }
    p.vx += ((tx - p.x) * stiff - p.vx * damp) * dt;
    p.vy += ((ty - p.y) * stiff - p.vy * damp) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }

  function step(dt) {
    const cx = W / 2 + ox, cy = H / 2 + oy;
    pts.forEach((p, i) => {
      let tx = cx + rest[i][0] * rx, ty = cy + rest[i][1] * ry;
      if (drag?.kind === "handle") {
        if (drag.i === i) { p.x = drag.x; p.y = drag.y; p.vx = p.vy = 0; return; }
        // neighbours lean towards the corner being pulled
        const near = Math.min(Math.abs(i - drag.i), 8 - Math.abs(i - drag.i));
        const pull = near === 1 ? 0.32 : near === 2 ? 0.08 : 0;
        tx += (drag.x - (cx + rest[drag.i][0] * rx)) * pull;
        ty += (drag.y - (cy + rest[drag.i][1] * ry)) * pull;
      }
      spring(p, tx, ty, dt, 210 * p.soft, 13);
    });
    // The face follows the middle of the outline, so it leans when you stretch.
    const mx = pts.reduce((s, p) => s + p.x, 0) / 8, my = pts.reduce((s, p) => s + p.y, 0) / 8;
    spring(head, mx, my, dt, 520, 34);
    props.forEach((p) => {
      if (drag?.prop === p) { p.px = drag.x; p.py = drag.y; p.vx = p.vy = 0; return; }
      const q = { x: p.px, y: p.py, vx: p.vx, vy: p.vy };
      spring(q, cx + p.x * rx, cy + p.y * ry, dt, 130, 13);
      Object.assign(p, { px: q.x, py: q.y, vx: q.vx, vy: q.vy });
    });
  }

  const f = (n) => n.toFixed(1);
  function draw() {
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 0; i < 8; i += 2) { // each side is one curve through its middle point
      const a = pts[i], m = pts[i + 1], b = pts[(i + 2) % 8];
      d += `Q${f(2 * m.x - (a.x + b.x) / 2)} ${f(2 * m.y - (a.y + b.y) / 2)} ${f(b.x)} ${f(b.y)}`;
    }
    shape.setAttribute("d", d + "Z");
    const place = (el, x, y, turn) => (el.style.transform = `translate(${f(x)}px, ${f(y)}px) translate(-50%, -50%) rotate(${turn.toFixed(2)}deg)`);
    place(face, head.x, head.y, clamp(head.vx * 0.012, 14));
    props.forEach((p) => place(p.el, p.px, p.py, clamp(p.vx * 0.025, 22)));

    pts.forEach((p, i) => {
      handles[i].setAttribute("transform", `translate(${f(p.x)} ${f(p.y)})`);
      const top = REST[i][1] === -1, bottom = i >= 4 && i <= 6, left = i === 0 || i >= 6, right = i >= 2 && i <= 4;
      const [v, h] = guides[i], [lx, ly] = labels[i];
      v.setAttribute("d", top ? `M${f(p.x)} 0V${f(p.y)}` : bottom ? `M${f(p.x)} ${f(p.y)}V${H}` : "");
      h.setAttribute("d", left ? `M0 ${f(p.y)}H${f(p.x)}` : right ? `M${f(p.x)} ${f(p.y)}H${W}` : "");
      if (top || bottom) {
        lx.textContent = `X ${Math.round(p.x)}`;
        lx.setAttribute("x", f(Math.min(W - 50, p.x + 7))); lx.setAttribute("y", top ? 16 : H - 10);
      }
      if (left || right) {
        ly.textContent = `Y ${Math.round(p.y)}`;
        ly.setAttribute("x", left ? 8 : W - 48); ly.setAttribute("y", f(p.y - 7));
      }
    });
    hint.setAttribute("x", f(head.x));
    hint.setAttribute("y", f(Math.max(26, Math.min(pts[0].y, pts[1].y, pts[2].y) - 24)));
  }

  function tick(now) {
    let dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (; dt > 0; dt -= 1 / 240) step(Math.min(dt, 1 / 240));
    draw();
    const moving = drag || [...pts, ...props, head].some((p) => Math.hypot(p.vx, p.vy) > 0.8);
    if (moving) requestAnimationFrame(tick);
    else running = false;
  }
  function wake() {
    if (running) return;
    running = true; last = performance.now() - 16;
    requestAnimationFrame(tick);
  }

  // ── Dragging ──
  const at = (e) => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function grab(el, begin) {
    el.addEventListener("pointerdown", (e) => {
      if (drag || e.button) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const [x, y] = at(e);
      drag = { id: e.pointerId, el, ...begin(x, y) };
      stage.classList.add("pt-used"); el.classList.add("pt-held");
      wake();
    });
    el.addEventListener("pointermove", (e) => {
      if (drag?.id !== e.pointerId || drag.el !== el) return;
      const [x, y] = at(e);
      drag.x = x - drag.dx; drag.y = y - drag.dy;
      if (drag.kind === "body") { ox = drag.x; oy = drag.y; keepInside(); }
      else { drag.x = Math.max(6, Math.min(W - 6, drag.x)); drag.y = Math.max(6, Math.min(H - 6, drag.y)); }
      wake();
    });
    const drop = (e) => {
      if (drag?.id !== e.pointerId) return;
      if (drag.kind === "handle") {
        rest[drag.i] = [(drag.x - W / 2 - ox) / rx, (drag.y - H / 2 - oy) / ry];
      }
      if (drag.prop) { drag.prop.x = (drag.x - W / 2 - ox) / rx; drag.prop.y = (drag.y - H / 2 - oy) / ry; }
      drag = null; el.classList.remove("pt-held");
      pts.forEach((p) => (p.soft = 1));
      wake();
    };
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
  }
  const body = (x, y) => {
    // Points far from your finger are looser, which makes it feel like jelly.
    pts.forEach((p) => (p.soft = 1.6 - Math.min(1.1, Math.hypot(p.x - x, p.y - y) / (rx * 1.9))));
    return { kind: "body", x: ox, y: oy, dx: x - ox, dy: y - oy };
  };
  grab(shape, body);
  grab(face, body);
  handles.forEach((h, i) => grab(h, (x, y) => ({ kind: "handle", i, x: pts[i].x, y: pts[i].y, dx: x - pts[i].x, dy: y - pts[i].y })));
  props.forEach((p) => grab(p.el, (x, y) => ({ kind: "prop", prop: p, x: p.px, y: p.py, dx: x - p.px, dy: y - p.py })));
  stage.addEventListener("dblclick", () => {
    ox = oy = 0;
    rest.forEach((r, i) => ([r[0], r[1]] = REST[i]));
    props.forEach((p) => ([p.x, p.y] = p.home));
    wake();
  });

  // Fits the shape to the space. main.js also calls this when the window resizes.
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    if (W) { ox *= w / W; oy *= h / H; }
    W = w; H = h;
    rx = Math.min(W * 0.33, H * 0.42, 270); ry = rx * 0.86;
    face.style.width = rx * 1.7 + "px";
    props.forEach((p) => (p.el.style.width = rx * p.size + "px"));
    keepInside();
    const cx = W / 2 + ox, cy = H / 2 + oy;
    pts.forEach((p, i) => Object.assign(p, { x: cx + rest[i][0] * rx, y: cy + rest[i][1] * ry, vx: 0, vy: 0 }));
    props.forEach((p) => Object.assign(p, { px: cx + p.x * rx, py: cy + p.y * ry, vx: 0, vy: 0 }));
    Object.assign(head, { x: pts.reduce((s, p) => s + p.x, 0) / 8, y: pts.reduce((s, p) => s + p.y, 0) / 8, vx: 0, vy: 0 });
    draw();
  }
  resize();
  return resize;
}
