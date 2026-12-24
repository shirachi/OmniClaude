// @reel gate-never-there
// voxel-chibi props for the front porch (set-letterslot.js). Use inside a perf's extras(S, W):
//   import * as L from '../../../library/assets/voxel-chibi/props-letterslot.mjs';
//   export async function extras(S, W) { const K = kit(S, W), c = L.couch(K), fl = L.slotFlap(K); return (f) => { c.set({ pos: couchPos(0.1), ry: PORCH.couchRy, squash: 0 }); fl.set({ pos: PORCH.slot, clap: 0 }); }; }
// Contract as props-devilgift: name(K) -> { obj, set({ pos, s, ry, rz, show, ... }) }. set({}) keeps the last placement; state values left out fall back to
// their default, so pass them every frame. Pure per frame. Chibi metres. Solids carry a dark outline hull so they read beside the outlined cast.
const INK = '#24100c';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

function tools(K) {
  const T = K.T;
  const lam = (c, e = 0.28) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e, fog: false });
  const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  const group = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); (par ?? K.stage).add(g); return g; };
  /** box with rounded edges (radius r): a subdivided box whose vertices are pushed onto the rounded surface */
  const round = (w, h, d, r) => { const geo = new T.BoxGeometry(w, h, d, 14, 14, 14), p = geo.attributes.position, v = new T.Vector3(), c = new T.Vector3(), n = geo.attributes.normal; r = Math.min(r, w / 2, h / 2, d / 2);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(clamp(v.x, -w / 2 + r, w / 2 - r), clamp(v.y, -h / 2 + r, h / 2 - r), clamp(v.z, -d / 2 + r, d / 2 - r)); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); } return geo; };
  const pill = (par, w, h, d, r, x, y, z, m, t = 0.009) => { const o = new T.Mesh(round(w, h, d, r), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); if (t) o.add(new T.Mesh(round(w + 2 * t, h + 2 * t, d + 2 * t, r + t), inkMat)); return o; };
  return { T, lam, group, pill };
}

// ---- couch ------------------------------------------------------------------------------------------------------------------
/** Big plump orange-red 3-seat couch, 1.5 long (local x), 0.54 deep (seat faces +z), arms 0.40 high, back 0.62. pos = floor centre.
 *  set({ squash 0..1 }): the +x end (the one that rams) stays where it is and the couch squashes short and fat behind it. */
export function couch(K, { color = '#e8512a' } = {}) {
  const t = tools(K), { T } = t, g = t.group(), body = t.group(g), L = 1.5;
  const c = new T.Color(color), tone = (k) => `#${c.clone().multiplyScalar(k).getHexString()}`;
  const base = t.lam(tone(0.86)), arm = t.lam(tone(1.0)), seat = t.lam(tone(1.12)), back = t.lam(tone(1.04)), wood = t.lam('#6a4426'), pillow = t.lam('#f6c23c'), btn = t.lam(tone(0.6));
  for (const x of [-0.65, 0.65]) for (const z of [-0.2, 0.2]) t.pill(body, 0.08, 0.07, 0.08, 0.02, x, 0.035, z, wood);
  t.pill(body, L - 0.06, 0.16, 0.52, 0.045, 0, 0.14, 0, base);
  t.pill(body, L - 0.1, 0.4, 0.17, 0.075, 0, 0.36, -0.19, base);
  for (const s of [-1, 1]) { t.pill(body, 0.19, 0.27, 0.54, 0.085, s * (L / 2 - 0.095), 0.22, 0.005, arm); t.pill(body, 0.22, 0.11, 0.56, 0.055, s * (L / 2 - 0.095), 0.345, 0.01, seat); }
  for (let i = -1; i <= 1; i++) { t.pill(body, 0.365, 0.13, 0.4, 0.062, i * 0.372, 0.265, 0.07, seat); const b = t.pill(body, 0.365, 0.31, 0.17, 0.08, i * 0.372, 0.465, -0.13, back); b.rotation.x = -0.1; t.pill(body, 0.036, 0.036, 0.02, 0.01, i * 0.372, 0.485, -0.035, btn, 0.004); }
  const p = t.pill(body, 0.22, 0.2, 0.09, 0.045, -0.43, 0.42, -0.01, pillow); p.rotation.set(-0.2, 0.15, 0.22);
  return { obj: g, set({ squash = 0, ...o } = {}) { place(g, o); const q = clamp(squash), sx = 1 - 0.14 * q; body.scale.set(sx, 1 + 0.07 * q, 1 + 0.08 * q); body.position.x = (L / 2) * (1 - sx); return this; } };
}

// ---- letter-slot flap ---------------------------------------------------------------------------------------------------------
/** Brass flap over the set's slot, hinged along its top edge. pos = centre of the opening (PORCH.slot). set({ clap 0..1 }): 0 shut, 1 flung up and out. */
export function slotFlap(K, { w = 0.26, h = 0.062 } = {}) {
  const t = tools(K), g = t.group(), hinge = t.group(g, 0, h / 2, 0.012);
  const brass = t.lam('#ffcb42', 0.5), edge = t.lam('#ffe694', 0.65);
  t.pill(hinge, w, h, 0.016, 0.007, 0, -h / 2, 0.01, brass, 0.004); t.pill(hinge, w * 0.5, 0.012, 0.012, 0.005, 0, -h * 0.72, 0.022, edge, 0.003);
  for (const s of [-1, 1]) t.pill(g, 0.022, 0.02, 0.026, 0.008, s * (w / 2 + 0.004), h / 2, 0.018, edge, 0.003);
  return { obj: g, set({ clap = 0, ...o } = {}) { place(g, o); hinge.rotation.x = -1.35 * clamp(clap); return this; } };
}
