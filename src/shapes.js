import * as THREE from "three";

// ── Materials ────────────────────────────────────────────────
const phys = (o) => new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.08, ...o });
export const mat = {
  chrome: new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 1, roughness: 0.05 }),
  pearl: phys({ color: "#f6eeec", roughness: 0.2, metalness: 0.25, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420 }),
  pink: phys({ color: "#ff6fb5", roughness: 0.25 }),
  red: phys({ color: "#e5262b", roughness: 0.2 }),
  blue: phys({ color: "#7fa9e6", roughness: 0.3 }),
  lime: phys({ color: "#c9ee3c", roughness: 0.2 }),
  black: phys({ color: "#16161a", roughness: 0.2 }),
  cream: phys({ color: "#fff4df", roughness: 0.4 }),
  green: phys({ color: "#3c9a4c", roughness: 0.35 }),
  lilac: new THREE.MeshPhysicalMaterial({ color: "#eeb4ee", metalness: 0.85, roughness: 0.12 }),
  jelly: phys({ color: "#b6f02c", roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }),
};

// ── Helpers ──────────────────────────────────────────────────
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const mesh = (geo, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
};
const ball = (r, m, x, y, z) => mesh(new THREE.SphereGeometry(r, 40, 28), m, x, y, z);
const tube = (pts, r, m, closed = false) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), 80, r, 16, closed), m);
const group = (...kids) => new THREE.Group().add(...kids);
const lathe = (pts, m) =>
  mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(50), 56), m);
const puffy = (shape, depth, m, bevel = 0.18) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 12, curveSegments: 40,
  });
  g.center();
  return mesh(g, m);
};

// ── The objects ──────────────────────────────────────────────
export const shapes = {
  sparkle() {
    // A sphere pinched into a four-pointed star.
    const g = new THREE.SphereGeometry(1, 220, 140), at = g.attributes.position, p = 0.62;
    for (let i = 0; i < at.count; i++) {
      const v = V(at.getX(i), at.getY(i), at.getZ(i));
      v.multiplyScalar((Math.abs(v.x) ** p + Math.abs(v.y) ** p + Math.abs(v.z * 0.8) ** p) ** (-1 / p));
      at.setXYZ(i, v.x, v.y * 1.25, v.z * 0.6);
    }
    g.computeVertexNormals();
    return mesh(g, mat.chrome);
  },
  knot: () => mesh(new THREE.TorusKnotGeometry(0.8, 0.24, 260, 28, 3, 5), mat.pearl),
  grapes() {
    const spots = [[-0.5, 0.5, 0], [0.5, 0.5, 0], [0, 0.45, 0.45], [0, 0.5, -0.45], [-0.3, -0.15, 0.2], [0.35, -0.15, 0.15], [0, -0.2, -0.35], [0.02, -0.75, 0.05]];
    return group(...spots.map((p) => ball(0.4, mat.pearl, ...p)), tube([V(0, 0.6), V(0.05, 1.1), V(0.35, 1.45)], 0.09, mat.pearl));
  },
  heart() {
    const s = new THREE.Shape();
    s.moveTo(0, -0.9);
    s.bezierCurveTo(-1.6, 0.1, -0.95, 1.25, 0, 0.5);
    s.bezierCurveTo(0.95, 1.25, 1.6, 0.1, 0, -0.9);
    return puffy(s, 0.12, mat.pink, 0.28);
  },
  stool() {
    const legs = [0, 1, 2, 3].map((i) => {
      const a = (i * Math.PI) / 2 + 0.78, c = Math.cos(a), n = Math.sin(a);
      return tube([V(c * 0.55, 0.5, n * 0.55), V(c * 0.82, 0.1, n * 0.6), V(c * 0.6, -0.35, n * 0.8), V(c * 0.8, -0.9, n * 0.75)], 0.1, mat.blue);
    });
    const seat = ball(0.95, mat.blue, 0, 0.55, 0);
    seat.scale.y = 0.17;
    return group(seat, ...legs);
  },
  planet() {
    const ring = mesh(new THREE.TorusGeometry(1.25, 0.1, 20, 90), mat.chrome);
    ring.scale.z = 0.35;
    ring.rotation.set(1.25, 0.3, 0);
    return group(ball(0.8, mat.pearl), ring);
  },
  flower() {
    const petals = [...Array(6)].map((_, i) => {
      const a = (i / 6) * Math.PI * 2, p = ball(0.46, mat.chrome, Math.cos(a) * 0.68, Math.sin(a) * 0.68);
      p.scale.z = 0.6;
      return p;
    });
    return group(...petals, ball(0.42, mat.lime, 0, 0, 0.18));
  },
  cherries: () => group(
    ball(0.5, mat.red, -0.5, -0.55), ball(0.5, mat.red, 0.55, -0.4, 0.1),
    tube([V(-0.5, -0.1), V(-0.3, 0.6), V(0.25, 1.1)], 0.05, mat.green),
    tube([V(0.55, 0.05, 0.1), V(0.5, 0.6), V(0.25, 1.1)], 0.05, mat.green),
  ),
  mushroom() {
    const cap = lathe([[0, 1], [0.6, 0.85], [1, 0.3], [0.95, 0.05], [0.5, 0.08], [0, 0.1]], mat.red);
    const dots = [[0, 0.98, 0.1, 0.2], [0.62, 0.68, 0.45, 0.16], [-0.6, 0.6, 0.55, 0.19], [0.05, 0.5, 0.92, 0.17], [-0.3, 0.7, -0.68, 0.18], [0.6, 0.5, -0.65, 0.16]]
      .map(([x, y, z, r]) => ball(r, mat.cream, x, y, z));
    return group(cap, ...dots, lathe([[0.32, 0.15], [0.3, -0.3], [0.45, -0.8], [0.25, -0.95], [0, -0.95]], mat.cream));
  },
  lollipop() {
    const pts = [...Array(90)].map((_, i) => {
      const a = i * 0.21, r = 0.04 + i * 0.0085;
      return V(Math.cos(a) * r, Math.sin(a) * r + 0.5);
    });
    const disc = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 60), mat.cream, 0, 0.5);
    disc.rotation.x = Math.PI / 2;
    const swirl = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.13, 14), mat.pink);
    return group(disc, swirl, mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 20), mat.chrome, 0, -1.05));
  },
  cage() {
    const g = new THREE.Group(), s = 0.75;
    for (const a of [-s, s]) for (const b of [-s, s]) {
      const rod = () => new THREE.CapsuleGeometry(0.15, s * 2, 8, 18);
      const y = mesh(rod(), mat.lilac, a, 0, b);
      const x = mesh(rod(), mat.lilac, 0, a, b); x.rotation.z = Math.PI / 2;
      const z = mesh(rod(), mat.lilac, a, b, 0); z.rotation.x = Math.PI / 2;
      g.add(x, y, z);
    }
    return g.add(ball(0.4, mat.chrome));
  },
  cloud: () => group(ball(0.55, mat.pearl, -0.7, -0.1), ball(0.75, mat.pearl, 0, 0.15), ball(0.55, mat.pearl, 0.75, -0.05), ball(0.45, mat.pearl, 0.3, -0.25, 0.4), ball(0.45, mat.pearl, -0.35, -0.25, 0.4)),
  ring: () => mesh(new THREE.TorusGeometry(0.7, 0.32, 32, 80), mat.pearl),
  rocket() {
    const body = lathe([[0, 1.5], [0.3, 1.15], [0.56, 0.4], [0.55, -0.4], [0.36, -0.9], [0, -0.9]], mat.chrome);
    const nose = lathe([[0, 1.56], [0.17, 1.38], [0.33, 1.13], [0, 1.12]], mat.red);
    const rim = mesh(new THREE.TorusGeometry(0.27, 0.08, 18, 50), mat.red, 0, 0.35, 0.52);
    const glass = ball(0.27, mat.lime, 0, 0.35, 0.46); glass.scale.z = 0.5;
    const fins = [0, 1, 2].map((i) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0.4); s.quadraticCurveTo(0.6, 0.1, 0.6, -0.7); s.quadraticCurveTo(0.3, -0.35, 0, -0.35);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6 });
      g.translate(0.42, -0.5, -0.04);
      const f = mesh(g, mat.blue); f.rotation.y = (i * Math.PI * 2) / 3 + Math.PI / 2;
      return f;
    });
    const flame = lathe([[0, -0.85], [0.3, -1], [0.2, -1.4], [0, -1.75]], mat.lime);
    return group(body, nose, rim, glass, flame, ...fins);
  },
  jelly: () => group(ball(0.75, mat.jelly), ball(0.55, mat.jelly, 0.75, 0.35), ball(0.42, mat.jelly, -0.6, 0.6), ball(0.25, mat.lime, 0, 0, 0), ball(0.18, mat.lime, 0.75, 0.35), ball(0.14, mat.lime, -0.6, 0.6)),
  bone() {
    const mid = mesh(new THREE.CapsuleGeometry(0.24, 1.2, 10, 24), mat.black);
    return group(mid, ...[[-0.24, 0.75], [0.24, 0.75], [-0.24, -0.75], [0.24, -0.75]].map(([x, y]) => ball(0.34, mat.black, x, y)));
  },
};
