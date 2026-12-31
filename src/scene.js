import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import fontData from "./fonts/helvetiker_bold.typeface.json";
import { shapes } from "./shapes.js";

// The colours that chrome and pearl reflect.
function makeEnvironment(renderer) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 512);
  [[0, "#ffffff"], [0.3, "#f4f8ff"], [0.44, "#bcd0ea"], [0.5, "#5a6478"], [0.54, "#f5c9dd"], [0.68, "#ffffff"], [0.85, "#c6ccd8"], [1, "#777f90"]]
    .forEach(([p, col]) => sky.addColorStop(p, col));
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  g.filter = "blur(7px)";
  [["#15161c", 90, 34], ["#ffffff", 180, 90], ["#f29bc8", 300, 34], ["#1c1d26", 400, 22], ["#f0a35c", 470, 14], ["#ffffff", 560, 110], ["#86b4ee", 700, 36], ["#17181f", 790, 30], ["#ffffff", 880, 80], ["#7cc58d", 985, 12]]
    .forEach(([col, x, w]) => {
      g.fillStyle = col; g.beginPath();
      g.moveTo(x, 90); g.lineTo(x + w, 90); g.lineTo(x + w + 46, 430); g.lineTo(x + 46, 430); g.fill();
    });
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(t).texture;
  pmrem.dispose(); t.dispose();
  return env;
}

function makeSky() {
  const m = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { t: { value: 0 }, aspect: { value: 1 } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: `
      varying vec2 u; uniform float t, aspect;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++){ s += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
      void main(){
        vec2 p = vec2(u.x * aspect, u.y) * 2.1 + vec2(t * .018, 4.);
        float c = fbm(p + .7 * fbm(p * 1.4 - t * .01));
        gl_FragColor = vec4(mix(vec3(.865, .92, .965), vec3(1.), smoothstep(.36, .66, c)), 1.);
      }`,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  q.frustumCulled = false; q.renderOrder = -10;
  return q;
}

function makeInitials(text) {
  const geo = new TextGeometry(text, {
    font: new FontLoader().parse(fontData), size: 3, depth: 0.35, curveSegments: 24,
    bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.28, bevelOffset: -0.06, bevelSegments: 10,
  });
  geo.center();
  // Rippling the surface makes flat letters look like liquid metal.
  const m = new THREE.MeshPhysicalMaterial({ color: "#fff", metalness: 1, roughness: 0.04 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = normalize(normal + vec3(sin(vP.x*1.5 + vP.y*1.9 + sin(vP.y*1.3)*1.4)*.42, cos(vP.y*1.7 - vP.x*.9 + sin(vP.x*1.1))*.42, 0.));`);
  };
  const o = new THREE.Mesh(geo, m);
  o.scale.x = 1.35; // wide letters
  geo.computeBoundingBox();
  o.userData.width = (geo.boundingBox.max.x - geo.boundingBox.min.x) * 1.35;
  return o;
}

async function makeItem(item) {
  let inner;
  if (item.image) {
    const tex = await new THREE.TextureLoader().loadAsync(item.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const r = tex.image.width / tex.image.height;
    inner = new THREE.Mesh(
      new THREE.PlaneGeometry(r, 1),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, toneMapped: false }),
    );
  } else if (item.model) {
    inner = (await new GLTFLoader().loadAsync(item.model)).scene;
  } else {
    if (!shapes[item.shape]) throw new Error(`Unknown shape "${item.shape}"`);
    inner = shapes[item.shape]();
  }
  // Make everything the requested size and centre it.
  const box = new THREE.Box3().setFromObject(inner);
  const dim = box.getSize(new THREE.Vector3());
  const k = (item.size || 1.8) / Math.max(dim.x, dim.y, dim.z);
  inner.position.sub(box.getCenter(new THREE.Vector3()));
  const fit = new THREE.Group().add(inner);
  fit.scale.setScalar(k);
  return new THREE.Group().add(fit);
}

export async function createScene({ canvas, initials, floating, onProgress, onHover }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.environment = makeEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 20;
  const sky = makeSky();
  const key = new THREE.DirectionalLight("#fff", 1.4);
  key.position.set(-4, 8, 10);
  const letters = makeInitials(initials);
  scene.add(sky, key, letters);

  const items = [];
  for (let i = 0; i < floating.length; i++) {
    try {
      const obj = await makeItem(floating[i]);
      const a = i * 2.39996; // golden angle: spreads things evenly
      items.push({
        obj, says: floating[i].says || "", r: (floating[i].size || 1.8) / 2, flat: !!floating[i].image,
        angle: a, ring: 0.66 + 0.3 * ((i * 0.618) % 1), z: ((i * 7) % 5) * 0.5 - 0.6,
        v: new THREE.Vector3(), spin: new THREE.Vector2(0.12 + (i % 3) * 0.05, 0.16 + (i % 4) * 0.04), seed: i * 1.7,
      });
      obj.rotation.set(0.25, i * 0.35 % 0.8 - 0.4, Math.sin(i * 2) * 0.4);
      scene.add(obj);
    } catch (e) {
      console.warn("Could not load floating item", floating[i], e);
    }
    onProgress((i + 1) / floating.length);
    await new Promise((r) => setTimeout(r, 25));
  }

  // ── Layout ──
  let halfW = 1, halfH = 1, k = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    halfW = halfH * camera.aspect;
    k = Math.min(1, 0.5 + camera.aspect * 0.32);
    sky.material.uniforms.aspect.value = camera.aspect;
    letters.scale.setScalar(Math.min(1, (halfW * 1.15) / letters.userData.width));
    letters.scale.x *= 1.35;
    items.forEach((it) => it.obj.scale.setScalar(k));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const home = (it, out) => out.set(
    Math.cos(it.angle) * it.ring * (halfW - 0.9 * k), Math.sin(it.angle) * it.ring * (halfH - 1), it.z,
  );
  items.forEach((it) => home(it, it.obj.position).multiplyScalar(0.1)); // burst out from the middle

  // ── Pointer: hover, grab, throw ──
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), sphere = new THREE.Sphere(), hit = new THREE.Vector3();
  const plane = new THREE.Plane(), grabOffset = new THREE.Vector3();
  let held = null, hovered = null;
  const aim = (e) => {
    const b = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ptr, camera);
  };
  const pick = () => {
    let best = null, d = Infinity;
    for (const it of items) {
      sphere.set(it.obj.position, it.r * k * 0.95);
      if (ray.ray.intersectSphere(sphere, hit)) {
        const dist = hit.distanceTo(camera.position);
        if (dist < d) { d = dist; best = it; }
      }
    }
    return best;
  };
  const planeHit = (z) => ray.ray.intersectPlane(plane.set(new THREE.Vector3(0, 0, 1), -z), hit);
  canvas.addEventListener("pointermove", (e) => {
    aim(e);
    if (!held) hovered = e.pointerType === "touch" ? null : pick();
    canvas.style.cursor = held ? "grabbing" : hovered ? "grab" : "";
    onHover((held || hovered)?.says, e.clientX, e.clientY, !!(held || hovered));
  });
  canvas.addEventListener("pointerdown", (e) => {
    aim(e);
    held = pick();
    if (!held) return;
    canvas.setPointerCapture(e.pointerId);
    planeHit(held.obj.position.z);
    grabOffset.copy(held.obj.position).sub(hit);
    held.spin.y += 9;
    onHover(held.says, e.clientX, e.clientY, true);
  });
  const drop = () => { held = null; canvas.style.cursor = ""; onHover("", 0, 0, false); };
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);
  canvas.addEventListener("pointerleave", () => { if (!held) { hovered = null; onHover("", 0, 0, false); } });
  // On phones: dragging an object moves it, dragging the sky scrolls the page.
  canvas.addEventListener("touchstart", (e) => { aim(e.touches[0]); if (pick()) e.preventDefault(); }, { passive: false });

  // ── Animation ──
  const target = new THREE.Vector3(), diff = new THREE.Vector3(), before = new THREE.Vector3();
  let last = performance.now(), time = 0, visible = true;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.033);
    last = now;
    if (dt <= 0) return;
    if (!still) time += dt;
    sky.material.uniforms.t.value = time;
    for (const it of items) {
      const p = it.obj.position;
      if (!still) it.angle += dt * 0.035;
      if (it === held && planeHit(p.z)) {
        before.copy(p);
        p.lerp(hit.add(grabOffset), 1 - Math.exp(-dt * 22));
        it.v.lerp(diff.copy(p).sub(before).divideScalar(dt), 0.35).clampLength(0, 28);
      } else {
        home(it, target);
        target.y += Math.sin(time * 0.7 + it.seed) * 0.22;
        it.v.addScaledVector(diff.copy(target).sub(p), dt * 1.5);
        for (const o of items) {
          if (o === it) continue;
          diff.copy(p).sub(o.obj.position).setZ(0);
          const gap = diff.length(), min = (it.r + o.r) * k * 0.9;
          if (gap < min) it.v.addScaledVector(diff.normalize(), (min - gap) * dt * 7);
        }
        it.v.multiplyScalar(Math.exp(-dt * 1.5));
        p.addScaledVector(it.v, dt);
      }
      if (it.flat) {
        it.obj.rotation.set(Math.sin(time * 0.5 + it.seed) * 0.12, Math.sin(time * 0.4 + it.seed) * 0.2, Math.sin(time * 0.3 + it.seed) * 0.12 - it.v.x * 0.03);
      } else {
        // Sway around an upright pose. Grabbing adds spin, then it settles face-on again.
        const r = it.obj.rotation, turn = Math.PI * 2;
        const swayX = 0.22 + Math.sin(time * 0.45 + it.seed) * 0.28;
        const swayY = Math.round(r.y / turn) * turn + Math.sin(time * 0.35 + it.seed * 2) * 0.65;
        it.spin.x += ((swayX - r.x) * 3 - it.spin.x * 1.6 - it.v.y * 0.25) * dt;
        it.spin.y += ((swayY - r.y) * 3 - it.spin.y * 1.6 + it.v.x * 0.25) * dt;
        r.x += it.spin.x * dt;
        r.y += it.spin.y * dt;
      }
    }
    const ease = 1 - Math.exp(-dt * 4);
    letters.rotation.y += (ptr.x * 0.35 + Math.sin(time * 0.4) * 0.08 - letters.rotation.y) * ease;
    letters.rotation.x += (-ptr.y * 0.22 - letters.rotation.x) * ease;
    camera.position.x += (ptr.x * 0.5 - camera.position.x) * ease;
    camera.position.y += (ptr.y * 0.3 - camera.position.y) * ease;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    last = performance.now();
    renderer.setAnimationLoop(visible ? frame : null);
  }).observe(canvas);
}
