import * as THREE from "three";
import { chromeMaterial, fabricMaterial, goldMaterial, satinMaterial, type Weave } from "./fabric";

/**
 * Procedural "ghost mannequin" garments, modelled in code.
 * Units are metres. The jacket hangs with its neck at y≈0.725 and the hanger hook above it.
 * Front of the garment faces +z.
 */
export type SuitType = "suit" | "tux" | "shawl" | "three" | "blazer" | "bandh" | "sherwani" | "indo";

export interface SuitSpec {
  type: SuitType;
  color: string;
  trim?: string; // satin lapels / collar / embroidery colour
  tie?: string | null;
  bow?: boolean;
  weave?: Weave;
  shirt?: string;
}

const NECK = 0.725;
const LAPEL_TYPES: SuitType[] = ["suit", "tux", "shawl", "three", "blazer"];

type Key = [number, number];
function interp(keys: Key[], y: number, smooth = true) {
  if (y <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [y1, v1] = keys[i];
    if (y <= y1) {
      const [y0, v0] = keys[i - 1];
      let t = (y - y0) / (y1 - y0);
      if (smooth) t = t * t * (3 - 2 * t);
      return v0 + (v1 - v0) * t;
    }
  }
  return keys[keys.length - 1][1];
}

const spow = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);

/** point on a soft super-ellipse cross-section; theta = 0 is the front centre */
function ring(w: number, d: number, th: number, out = 0) {
  const s = Math.sin(th), c = Math.cos(th);
  const back = c < 0 ? 0.9 : 1;
  return new THREE.Vector3(spow(s, 0.82) * (w + out), 0, spow(c, 0.82) * (d + out) * back);
}

interface BodyOpts {
  hem: number;
  top: number;
  width: Key[];
  depth: Key[];
  gap: (y: number, w: number) => number; // front opening half-width in metres
  rows?: number;
  cols?: number;
  inset?: number;
}

/** A lofted tube with a front opening; returns outer + lining geometry */
function body(o: BodyOpts) {
  const R = o.rows ?? 110, C = o.cols ?? 128;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let r = 0; r <= R; r++) {
    const y = o.hem + ((o.top - o.hem) * r) / R;
    const w = interp(o.width, y) - (o.inset ?? 0), d = interp(o.depth, y) - (o.inset ?? 0);
    const gx = Math.min(o.gap(y, w), w * 0.98);
    const tg = gx > 0 ? Math.asin(Math.pow(gx / w, 1 / 0.82)) : 0.0001;
    for (let c = 0; c <= C; c++) {
      const th = tg + ((Math.PI * 2 - 2 * tg) * c) / C;
      const p = ring(w, d, th);
      pos.push(p.x, y, p.z);
      uv.push((th / (Math.PI * 2)) * 3.2, y * 2.4);
    }
  }
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      const a = r * (C + 1) + c, b = a + C + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a tube whose radius varies along a curve */
function taperTube(curve: THREE.Curve<THREE.Vector3>, radius: (t: number) => number, segs = 64, radial = 28, flatten = 1) {
  const frames = curve.computeFrenetFrames(segs, false);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, P = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], r = radius(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r * flatten;
      pos.push(P.x + cx * N.x + cy * B.x, P.y + cx * N.y + cy * B.y, P.z + cx * N.z + cy * B.z);
      uv.push((j / radial) * 1.0, t * 1.45);
    }
  }
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** strip that lies on the body surface between two angles, for lapels, plackets and trims */
function surfaceStrip(
  y0: number, y1: number, width: Key[], depth: Key[],
  from: (y: number, w: number) => number, span: (y: number, w: number) => number,
  out = 0.006, rows = 90, cols = 10, bulge = 0.004,
) {
  const pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const y = y0 + ((y1 - y0) * r) / rows;
    const w = interp(width, y), d = interp(depth, y);
    const a0 = from(y, w), a1 = a0 + span(y, w);
    for (let c = 0; c <= cols; c++) {
      const t = c / cols;
      const th = a0 + (a1 - a0) * t;
      const p = ring(w, d, th, out + Math.sin(t * Math.PI) * bulge);
      pos.push(p.x, y, p.z);
      uv.push(t, y * 4);
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + cols + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function mirrorX(g: THREE.BufferGeometry) {
  const m = g.clone();
  m.scale(-1, 1, 1);
  const i = m.getIndex()!;
  const a = i.array as Uint32Array | Uint16Array;
  for (let k = 0; k < a.length; k += 3) {
    const t = a[k + 1]; a[k + 1] = a[k + 2]; a[k + 2] = t;
  }
  i.needsUpdate = true;
  m.computeVertexNormals();
  return m;
}

function onSurface(width: Key[], depth: Key[], x: number, y: number, out = 0.004) {
  const w = interp(width, y), d = interp(depth, y);
  const th = Math.asin(Math.pow(Math.min(Math.abs(x) / w, 0.99), 1 / 0.82)) * Math.sign(x);
  const p = ring(w, d, th, out);
  p.y = y;
  const n = new THREE.Vector3(Math.sin(th) / w, 0, Math.cos(th) / d).normalize();
  return { p, rotY: Math.atan2(n.x, n.z) };
}

export interface BuiltSuit {
  group: THREE.Group;
  fabric: THREE.MeshPhysicalMaterial[];
  dispose: () => void;
}

export function buildSuit(spec: SuitSpec): BuiltSuit {
  const g = new THREE.Group();
  const lapelled = LAPEL_TYPES.includes(spec.type);
  const long = spec.type === "sherwani" ? -0.36 : spec.type === "indo" ? -0.24 : 0;
  const hem = long;
  const fab = fabricMaterial(spec.color, spec.weave ?? (spec.type === "shawl" ? "velvet" : spec.type === "sherwani" || spec.type === "indo" ? "jacquard" : "twill"));
  const lining = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.trim ?? spec.color).multiplyScalar(0.55), roughness: 0.4, side: THREE.BackSide });
  const trimMat = spec.type === "tux" || spec.type === "shawl" ? satinMaterial(spec.trim ?? spec.color) : spec.type === "sherwani" || spec.type === "indo" ? goldMaterial() : fab;
  const shirtMat = new THREE.MeshPhysicalMaterial({ color: spec.shirt ?? "#f3f1ec", roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color("#ffffff") });
  const fabrics: THREE.MeshPhysicalMaterial[] = [fab];
  const disposables: { dispose: () => void }[] = [fab, lining, shirtMat];

  const width: Key[] = [
    [hem, long ? 0.27 : 0.248], ...(long ? ([[0.0, 0.245]] as Key[]) : []), [0.12, 0.236], [0.36, 0.204], [0.52, 0.234],
    [0.6, 0.242], [0.645, 0.232], [0.69, 0.15], [0.712, 0.095], [NECK, 0.074],
  ];
  const depth: Key[] = [[hem, long ? 0.15 : 0.142], [0.36, 0.132], [0.52, 0.156], [0.6, 0.15], [0.645, 0.13], [0.69, 0.1], [NECK, 0.074]];

  const btnY = spec.type === "tux" || spec.type === "shawl" ? 0.36 : 0.34;
  const gap = lapelled
    ? (y: number) => (y >= btnY ? 0.075 * Math.pow((y - btnY) / (NECK - btnY), 1.15) : 0.065 * Math.pow((btnY - y) / (btnY - hem), 1.7))
    : () => 0;

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    disposables.push(geo);
    return m;
  };

  // ---- shirt, tie, waistcoat (inside) ----
  if (lapelled) {
    const sw: Key[] = [[0.25, 0.19], [0.6, 0.2], [0.68, 0.12], [NECK - 0.004, 0.066]];
    const sd: Key[] = [[0.25, 0.125], [0.6, 0.13], [0.68, 0.1], [NECK - 0.004, 0.066]];
    add(body({ hem: 0.25, top: NECK - 0.004, width: sw, depth: sd, gap: () => 0, rows: 50, cols: 64 }), shirtMat);
    // shirt collar
    add(surfaceStrip(NECK - 0.012, NECK + 0.028, [[0, 0.07]], [[0, 0.07]], () => 0.22, () => Math.PI * 2 - 0.44, 0.002, 12, 48, 0), new THREE.MeshPhysicalMaterial({ color: spec.shirt ?? "#f3f1ec", roughness: 0.55, side: THREE.DoubleSide }));
    if (spec.type === "three") {
      const vw: Key[] = [[0.27, 0.205], [0.5, 0.22], [0.62, 0.2], [0.66, 0.14]];
      const vd: Key[] = [[0.27, 0.14], [0.5, 0.152], [0.62, 0.14], [0.66, 0.11]];
      add(body({ hem: 0.27, top: 0.66, width: vw, depth: vd, gap: (y) => (y > 0.43 ? 0.06 * Math.pow((y - 0.43) / 0.23, 1.1) : 0), rows: 60, cols: 72 }), fab);
      const gb = goldMaterial();
      gb.color.set(new THREE.Color(spec.color).multiplyScalar(0.5));
      disposables.push(gb);
      [0.4, 0.35, 0.3].forEach((y) => {
        const s = onSurface(vw, vd, 0, y, 0.004);
        const b = add(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16), gb, false);
        b.position.copy(s.p); b.rotation.x = Math.PI / 2;
      });
    }
    if (spec.tie) {
      const tie = new THREE.Shape();
      tie.moveTo(-0.014, 0); tie.lineTo(0.014, 0); tie.lineTo(0.026, -0.3); tie.lineTo(0, -0.33); tie.lineTo(-0.026, -0.3); tie.closePath();
      const tg = new THREE.ExtrudeGeometry(tie, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 });
      const tm = new THREE.MeshPhysicalMaterial({ color: spec.tie, roughness: 0.38, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") });
      disposables.push(tm);
      const t = add(tg, tm);
      t.position.set(0, NECK - 0.012, 0.128);
      t.rotation.x = -0.06;
      const knot = add(new THREE.SphereGeometry(0.018, 16, 12), tm);
      knot.scale.set(1, 1.1, 0.6);
      knot.position.set(0, NECK - 0.008, 0.074);
    }
    if (spec.type === "tux" || spec.bow) {
      const bm = satinMaterial("#0b0b0d");
      disposables.push(bm);
      for (const s of [-1, 1]) {
        const w = add(new THREE.ConeGeometry(0.024, 0.05, 4), bm);
        w.rotation.z = (s * Math.PI) / 2;
        w.scale.set(1, 1, 0.4);
        w.position.set(s * 0.026, NECK - 0.01, 0.075);
      }
      const k = add(new THREE.BoxGeometry(0.014, 0.018, 0.012), bm);
      k.position.set(0, NECK - 0.01, 0.08);
    }
  }

  // ---- jacket body ----
  const outer = body({ hem, top: NECK, width, depth, gap });
  add(outer, fab);
  add(outer.clone(), lining, false);

  // ---- lapels and collar ----
  if (lapelled) {
    const L: Key[] =
      spec.type === "tux"
        ? [[btnY, 0], [0.46, 0.05], [0.6, 0.082], [0.636, 0.112], [0.642, 0.05], [0.68, 0.048], [NECK - 0.02, 0.04]]
        : spec.type === "shawl"
          ? [[btnY, 0], [0.45, 0.052], [0.58, 0.072], [0.66, 0.06], [NECK - 0.02, 0.046]]
          : [[btnY, 0], [0.45, 0.05], [0.58, 0.077], [0.618, 0.08], [0.624, 0.032], [0.632, 0.062], [0.68, 0.05], [NECK - 0.02, 0.04]];
    const from = (y: number, w: number) => {
      const gx = Math.min(gap(y), w * 0.98);
      return Math.asin(Math.pow(gx / w, 1 / 0.82)) - 0.001;
    };
    const span = (y: number, w: number) => interp(L, y, false) / w;
    const lap = surfaceStrip(btnY, NECK - 0.02, width, depth, from, span, 0.007, 140, 10, 0.006);
    add(lap, trimMat);
    add(mirrorX(lap), trimMat);
    // collar around the back of the neck
    add(surfaceStrip(NECK - 0.03, NECK + 0.035, [[0, 0.086], [NECK + 0.04, 0.078]], [[0, 0.084], [NECK + 0.04, 0.076]], () => 0.95, () => Math.PI * 2 - 1.9, 0.003, 14, 48, 0.004), spec.type === "shawl" ? trimMat : fab);
  } else {
    // mandarin collar
    add(surfaceStrip(NECK - 0.012, NECK + 0.045, [[0, 0.08], [NECK + 0.05, 0.076]], [[0, 0.08], [NECK + 0.05, 0.076]], () => 0.12, () => Math.PI * 2 - 0.24, 0.002, 14, 64, 0), trimMat === fab ? fab : trimMat);
  }

  // ---- sleeves ----
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.178, 0.6, -0.012),
      new THREE.Vector3(s * 0.236, 0.54, -0.006),
      new THREE.Vector3(s * 0.272, 0.36, 0.012),
      new THREE.Vector3(s * 0.272, 0.14, 0.04),
      new THREE.Vector3(s * 0.268, 0.075, 0.05),
    ]);
    const sleeve = taperTube(c, (t) => 0.064 - 0.016 * t, 70, 32, 0.92);
    add(sleeve, fab);
    add(sleeve.clone(), lining, false);
    const end = c.getPointAt(1), tan = c.getTangentAt(1);
    const cuff = add(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 28, 1, true), shirtMat);
    cuff.position.copy(end).addScaledVector(tan, 0.0);
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    // cuff buttons
    for (let i = 0; i < 3; i++) {
      const p = c.getPointAt(0.93 - i * 0.022);
      const b = add(new THREE.SphereGeometry(0.005, 10, 8), lapelled ? satinMaterial("#141414") : goldMaterial(), false);
      b.position.set(p.x + s * 0.05, p.y, p.z + 0.008);
    }
  }

  // ---- buttons, pockets, trims ----
  const btnMat = lapelled ? satinMaterial(new THREE.Color(spec.color).multiplyScalar(0.35).getStyle()) : goldMaterial();
  disposables.push(btnMat);
  const buttons = lapelled
    ? spec.type === "tux" || spec.type === "shawl" ? [btnY - 0.015] : [btnY - 0.015, btnY - 0.105]
    : Array.from({ length: spec.type === "sherwani" ? 9 : 7 }, (_, i) => NECK - 0.05 - i * 0.07);
  buttons.forEach((y) => {
    const s = onSurface(width, depth, lapelled ? -0.012 : 0.0, y, 0.006);
    const b = add(new THREE.CylinderGeometry(0.0115, 0.0115, 0.005, 24), btnMat, false);
    b.position.copy(s.p);
    b.rotation.set(Math.PI / 2, 0, 0);
    b.rotation.y = s.rotY;
  });

  const flap = (x: number, y: number, w: number, h: number, mat: THREE.Material) => {
    const s = onSurface(width, depth, x, y, 0.004);
    const f = add(new THREE.BoxGeometry(w, h, 0.006), mat, false);
    f.position.copy(s.p);
    f.rotation.y = s.rotY;
    return f;
  };
  if (lapelled) {
    if (spec.type === "blazer") {
      flap(-0.13, 0.17, 0.12, 0.13, fab);
      flap(0.13, 0.17, 0.12, 0.13, fab);
    } else {
      flap(-0.13, 0.21, 0.13, 0.035, fab);
      flap(0.13, 0.21, 0.13, 0.035, fab);
    }
    flap(0.125, 0.53, 0.09, 0.016, fab);
    if (spec.type === "suit" || spec.type === "tux") {
      const sq = flap(0.125, 0.545, 0.06, 0.022, shirtMat);
      sq.scale.z = 0.6;
    }
  } else {
    // embroidered placket + hem band for sherwani / gold placket for bandhgala
    const gm = goldMaterial();
    disposables.push(gm);
    if (spec.type !== "bandh") {
      add(surfaceStrip(hem, hem + 0.035, width, depth, () => 0, () => Math.PI * 2, 0.005, 4, 128, 0), gm, false);
    }
    add(surfaceStrip(hem, NECK - 0.012, width, depth, () => -0.025, () => 0.05, 0.003, 60, 2, 0), spec.type === "bandh" ? fab : gm, false);
    if (spec.type === "bandh") flap(0.125, 0.53, 0.08, 0.014, fab);
  }

  // ---- hanger hook (chrome) ----
  const chrome = chromeMaterial();
  disposables.push(chrome);
  const stem = add(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 12), chrome, false);
  stem.position.set(0, NECK + 0.065, -0.01);
  const hook = add(new THREE.TorusGeometry(0.026, 0.0045, 10, 40, Math.PI * 1.35), chrome, false);
  hook.position.set(0.026, NECK + 0.105, -0.01);
  hook.rotation.z = Math.PI * 0.02;
  const bar = taperTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.22, 0.64, -0.01), new THREE.Vector3(0, 0.71, -0.01), new THREE.Vector3(0.22, 0.64, -0.01)]), () => 0.012, 32, 12);
  const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2f", roughness: 0.45 });
  disposables.push(wood);
  add(bar, wood, false);

  return {
    group: g,
    fabric: fabrics,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

/** height of the hook tip above the neck, so a hanging suit can be placed under a rail */
export const HOOK_TOP = NECK + 0.135;
