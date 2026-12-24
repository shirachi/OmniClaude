// @reel half-a-coat
// voxel-chibi winter props for half-a-coat (Martin at the gate of Amiens), browser, engine3d, 2026-12-19. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import * as A from '../../../library/assets/voxel-chibi/props-amiens.mjs';
//   export async function extras(S, W) { const K = kit(S, W), ice = A.iceBlock(K); return (f, poses, cam) => { ice.set({ pos: poses.martin.pos, cam, f, f0: 24, crackle: 1 }); }; }
// Contract (as props-bible.mjs): name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. Every set() is a pure function of what you pass: call it every frame, with every
// moving value. cam = the shot's cam(f): the prop turns square to it (yaw only). Sizes in chibi metres: ground y -0.8, Martin 0.92 tall. Proof: reels/_hac_props_proof.
//
//   iceBlock    pos (the actor's ground point) cam f, f0 = snap frame (k, the pop and the flying chips follow) or k 0..1 yourself, crackle 0..1 (white cracks + tremble)    0.74 x 1.06 x 0.42
//   bag         pos (bag centre) cam f, tip 0 upright and closed .. 1 upside down, mouth toward the lens, shake 0..1                                                          BAG.w x BAG.h x BAG.d
//   flake       pos cam rz s, or from / to / k 0..1 (falls with a sway, lands at k 0.8, bounces, leans in the snow)                                                           0.2 across
//   snowPuff    pos (between the feet) cam k 0..1 (whole puff), dir -1 / 1 = the way he was walking (0 = both sides)                                                          about 0.5 wide
//   hookBoard   pos (centre) cam pop 0..1 rz s           "His ONLY coat?"                                                                                                    0.62 x 0.34
//   verseBoard  pos (centre) cam pop 0..1 rz s           "MATTHEW 25:40"                                                                                                      0.62 x 0.3
//   pageFlake   pos (point on the page) f k 0..1: falls to 0.4, rests to 0.55, melts to a drop by 0.8, the damp spot is gone at 1                                             0.1 across
//   steam       pos = breathAt(pose, cam, side), cam, dir = the same side, f, every = frames per breath (or k 0..1 for one breath)                                              drifts 0.2 away
//   snowOn      pose (the actor's pose of this frame) cam side -1 / 1 (screen left / right) k 0..1                                                                            fits martin / martintorn
import { textPlate, openBible } from './props-bible.mjs';
export { textPlate, openBible };
const G = -0.8, D2R = Math.PI / 180, M = 1.45 / 1009;   // M = lineup rig unit in metres
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const WHITE = 0.72;   // unlit whites stay under the sets' bloom threshold (linear), like the cards
const yawTo = (cam, p) => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);

function tools(K) {
  const T = K.T, lam = (c, e = 0.42) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e, fog: false });
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const inkM = {}, ink = (c) => (inkM[c] ??= new T.MeshBasicMaterial({ color: c, side: T.BackSide, fog: false }));
  const mesh = (par, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); par.add(o); return o; };
  /** box with a thin dark outline (inverted hull that stops behind the front face, so crossing parts do not draw lines over each other) */
  const boxO = (par, w, h, d, x, y, z, m, { t = 0.006, c = '#1d110b', rz = 0 } = {}) => { const g = group(par); g.position.set(x, y, z); g.rotation.z = rz; const o = mesh(g, new T.BoxGeometry(w, h, d), m); o.castShadow = true; if (t) mesh(g, new T.BoxGeometry(w + 2 * t, h + 2 * t, d + t), ink(c), 0, 0, -t); return g; };
  const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; draw?.(cx, w, h); return { cx, tex, w, h }; };
  const flat = (c, k = WHITE) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), fog: false });
  const decal = (tex, o = {}) => new T.MeshBasicMaterial({ map: tex, color: new T.Color(WHITE, WHITE, WHITE), transparent: true, depthWrite: false, fog: false, ...o });
  return { T, lam, group, ink, mesh, boxO, canvas, decal, flat };
}
/** placement; cam turns the prop square to the lens (ry is then added to that) */
function place(g, o = {}) { const { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true, cam } = o; g.visible = show && s > 0.004; if (pos) g.position.set(...pos); g.rotation.set(rx, ry + (cam ? yawTo(cam, g.position.toArray()) : 0), rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return g.visible; }

// ---- a six-armed snowflake: white bars with a blue outline, flat in its local xy plane, r = half its width ------------------
function flakeInto(t, par, r, { face = '#f6fbff', edge = '#2f679a', d = 0.16 } = {}) {
  const g = t.group(par), m = t.flat(face), th = r * 0.17, o = { t: r * 0.06, c: edge };
  for (let i = 0; i < 6; i++) { const a = t.group(g); a.rotation.z = i * Math.PI / 3 + Math.PI / 6; t.boxO(a, r, th, r * d, r / 2, 0, 0, m, o);
    for (const s of [-1, 1]) { t.boxO(a, r * 0.36, th * 0.9, r * d, r * 0.72, s * r * 0.13, 0, m, { ...o, rz: s * 0.95 }); t.boxO(a, r * 0.24, th * 0.85, r * d, r * 0.4, s * r * 0.09, 0, m, { ...o, rz: s * 0.95 }); } }
  return g;
}

// ---- s08: the ice block ------------------------------------------------------------------------------------------------
/** Pale see-through ice that snaps up round a standing chibi. The card stands inside it; its face stays clear (frost only along the edges). */
export function iceBlock(K, { w = 0.74, h = 1.06, d = 0.42, turn = 0.26, tint = '#8fd0f5', edge = '#eefaff', ink = '#3d86bd' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), b = t.group(g), ks = [];
  const frost = (seed, body, rim) => t.canvas(512, 736, (c, W, H) => {   // clear middle, frosted rim, two shine bars
    c.fillStyle = `rgba(120,196,242,${body})`; c.fillRect(0, 0, W, H);
    for (const [x0, y0, x1, y1] of [[0, 0, 1, 0], [W, 0, -1, 0], [0, 0, 0, 1], [0, H, 0, -1]]) { const L = 92, gr = c.createLinearGradient(x0, y0, x0 + x1 * L, y0 + y1 * L); gr.addColorStop(0, `rgba(236,249,255,${rim})`); gr.addColorStop(1, 'rgba(236,249,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round';   // frost ferns in the corners
    const fern = (x, y, a, L, n) => { if (n < 0 || L < 7) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; c.lineWidth = 1.5 + n * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); for (const s of [-1, 1]) for (const q of [0.45, 0.8]) fern(lerp(x, x2, q), lerp(y, y2, q), a + s * 0.95, L * 0.42, n - 1); };
    [[0, 0, 0.8], [W, 0, 2.3], [0, H, -0.85], [W, H, -2.3]].forEach(([x, y, a], i) => { for (const q of [-0.5, 0, 0.5]) fern(x, y, a + q, 70 + 60 * hash(seed + i * 3 + q * 7), 2); });
  }).tex;
  const shine = t.canvas(512, 736, (c, W, H) => { c.fillStyle = 'rgba(255,255,255,.62)'; const bar = (x, y, L, ww) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + ww, y); c.lineTo(x + ww - L * 0.42, y + L); c.lineTo(x - L * 0.42, y + L); c.fill(); }; bar(112, 40, 92, 24); bar(152, 40, 62, 10); bar(W - 66, H - 190, 130, 26); bar(W - 96, H - 168, 84, 10); }).tex;
  const side = (tex, o = {}) => t.decal(tex, o), FT = frost(3, 0.16, 0.6), ST = frost(8, 0.55, 0.7);
  const back = t.mesh(b, new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(0.7), transparent: true, opacity: 0.42, side: T.BackSide, depthWrite: false, fog: false }), 0, h / 2, 0); back.renderOrder = 5;
  const top = new T.MeshBasicMaterial({ color: new T.Color('#dff3fd').multiplyScalar(WHITE), transparent: true, opacity: 0.85, depthWrite: false, fog: false }), front = t.mesh(b, new T.BoxGeometry(w, h, d), [side(ST), side(ST), top, side(ST), side(FT), side(ST)], 0, h / 2, 0); front.renderOrder = 6;
  const sh = t.mesh(b, new T.PlaneGeometry(w * 0.96, h * 0.96), side(shine), 0, h / 2, d / 2 + 0.002); sh.renderOrder = 7;
  // edges: thick pale bars with a blue outline, a little uneven
  const em = t.flat(edge), E = 0.026, bar = (ww, hh, dd, x, y, z) => t.boxO(b, ww, hh, dd, x, y, z, em, { t: 0.006, c: ink });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bar(E, h, E, sx * w / 2, h / 2, sz * d / 2);
  for (const sz of [-1, 1]) for (const y of [0.012, h]) bar(w, E, E, 0, y, sz * d / 2); for (const sx of [-1, 1]) for (const y of [0.012, h]) bar(E, E, d, sx * w / 2, y, 0);
  // snow cap (two uneven lumps) and ice teeth at the foot
  const snow = t.flat('#f3f9fe', 0.78), chip = t.flat('#b4e0f8');
  for (const [x, z, ww, hh, dd] of [[-0.14, -0.02, 0.4, 0.05, 0.36], [-0.2, 0.0, 0.24, 0.085, 0.26], [0.2, 0.02, 0.26, 0.04, 0.3]]) t.boxO(b, ww, hh, dd, x, h + hh / 2 + 0.01, z, snow, { t: 0.006, c: '#8dbddd' });
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.3, x = Math.cos(a) * (w / 2 + 0.03), z = Math.sin(a) * (d / 2 + 0.03), hh = 0.05 + 0.1 * hash(i * 3.3), o = t.boxO(g, 0.07 + 0.05 * hash(i), hh, 0.07, x, hh / 2 - 0.01, z, i % 3 ? chip : em, { t: 0.005, c: ink, rz: 0.5 * (hash(i * 7) - 0.5) }); o.rotation.y = a * 0.7; ks.push(o); }
  // cracks on the front face: they run in from the edges and stop short of the face (clear oval)
  const CR = t.canvas(512, 736), segs = []; for (let i = 0; i < 9; i++) { const e = i % 4, u = 0.15 + 0.7 * hash(i * 5.1 + 2); let x = e === 0 ? 0 : e === 1 ? 512 : u * 512, y = e < 2 ? (0.25 + 0.7 * u) * 736 : e === 2 ? 0 : 736, a = Math.atan2(470 - y, 256 - x); for (let q = 0; q < 7; q++) { a += (hash(i * 11 + q) - 0.5) * 1.5; const x2 = x + Math.cos(a) * 34, y2 = y + Math.sin(a) * 34; if (((x2 - 256) / 178) ** 2 + ((y2 - 290) / 205) ** 2 < 1) break; segs.push([x, y, x2, y2, q / 7, i]); if (hash(i * 17 + q) < 0.45) { const a2 = a + (hash(i + q) < 0.5 ? -1 : 1), x3 = x2 + Math.cos(a2) * 26, y3 = y2 + Math.sin(a2) * 26; if (((x3 - 256) / 178) ** 2 + ((y3 - 290) / 205) ** 2 >= 1) segs.push([x2, y2, x3, y3, (q + 1) / 7, i]); } x = x2; y = y2; } }
  const cr = t.mesh(b, new T.PlaneGeometry(w, h), side(CR.tex), 0, h / 2, d / 2 + 0.004); cr.renderOrder = 8; let cur = -1;
  const crack = (k) => { const q = Math.round(clamp(k) * 24) / 24; if (q === cur) return; cur = q; const c = CR.cx; c.clearRect(0, 0, 512, 736); c.lineCap = 'round'; for (const [col, lw, o] of [['rgba(60,128,180,.9)', 8, 1.5], ['#ffffff', 4.5, 0]]) { c.strokeStyle = col; c.lineWidth = lw; for (const [x0, y0, x1, y1, d0] of segs) { const u = clamp((q * 1.15 - d0) * 7); if (u <= 0) continue; c.beginPath(); c.moveTo(x0 + o, y0 + o); c.lineTo(lerp(x0, x1, u) + o, lerp(y0, y1, u) + o); c.stroke(); } } CR.tex.needsUpdate = true; };
  const fly = Array.from({ length: 14 }, (_, i) => t.boxO(g, 0.03 + 0.03 * hash(i), 0.03 + 0.025 * hash(i + 5), 0.03, 0, 0, 0, i % 2 ? em : chip, { t: 0.005, c: ink }));
  return { obj: g, set(o = {}) {
    const f = o.f ?? 0, age = o.f0 == null ? null : f - o.f0, k = o.k ?? (age == null ? 1 : clamp(age / 6)), c = clamp(o.crackle ?? 0);
    place(g, { ...o, ry: (o.ry ?? 0) + (o.cam ? turn : 0), show: (o.show ?? true) && k > 0.001 }); if (!g.visible) return this;
    const up = outBack(k, 2.6), wide = 1 + 0.1 * Math.sin(Math.PI * clamp(k)); b.scale.set(wide, Math.max(0.02, up), wide); b.position.x = 0.005 * c * Math.sin(f * 2.7); b.rotation.z = 0.006 * c * Math.sin(f * 2.1 + 1);
    ks.forEach((m, i) => m.scale.setScalar(Math.max(0.001, outBack(clamp(k * 1.6 - 0.05 * i))))); crack(c); sh.material.opacity = 0.75 + 0.25 * Math.sin(f * 0.12);
    const u = age == null ? -1 : (age - 2) / 30; fly.forEach((m, i) => { const a = hash(i * 3.7) * 6.283, v = 0.6 + 0.7 * hash(i * 1.9), y = 0.2 + 0.7 * hash(i * 7.7) + (1.1 + 0.9 * hash(i * 2.3)) * u - 4.4 * u * u; m.visible = u >= 0 && u < 0.6 && y > 0; m.position.set((i % 2 ? 1 : -1) * (w / 2 - 0.04 + v * u), y, d / 2 + 0.2 * Math.sin(a) * u); m.rotation.set(u * 9, 0, u * 12 * (hash(i) - 0.5)); });
    return this; } };
}

// ---- s05: the soldier's bag and the one snowflake --------------------------------------------------------------------------
export const BAG = { w: 0.34, h: 0.27, d: 0.17 };
/** Roman soldier's leather satchel: crossed straps with a bronze ring, flap, shoulder strap that always hangs down. Hollow with a pale lining: upside down (tip 1) its mouth turns to the lens
 *  and one sees that nothing is in it. pos = the bag's centre; upside down the hands belong on its two top corners, pos + [+-0.15, +0.12, 0] (.grip('R') gives the point). */
export function bag(K, { leather = '#8d5029', dark = '#6d3a1b', trim = '#c88d4c', bronze = '#dba544', lining = '#d9ae78', peek = 1.08 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), b = t.group(g), { w, h, d } = BAG, th = 0.014, lin = new T.MeshLambertMaterial({ color: lining, emissive: new T.Color(lining), emissiveIntensity: 0.3, fog: false }), linD = new T.MeshLambertMaterial({ color: '#8f6439', emissive: new T.Color('#8f6439'), emissiveIntensity: 0.3, fog: false });
  for (const s of [-1, 1]) { t.boxO(b, w, h, th, 0, 0, s * (d / 2), s > 0 ? leather : dark); t.boxO(b, th, h, d, s * (w / 2), 0, 0, dark); }
  t.boxO(b, w, th, d, 0, -h / 2, 0, dark);
  t.mesh(b, new T.BoxGeometry(w - th, h - th, 0.002), lin, 0, 0, -d / 2 + th / 2 + 0.002); t.mesh(b, new T.BoxGeometry(w - th, h - th, 0.002), lin, 0, 0, d / 2 - th / 2 - 0.002); t.mesh(b, new T.BoxGeometry(w - th, 0.002, d - th), linD, 0, -h / 2 + th / 2 + 0.002, 0);
  for (const s of [-1, 1]) t.mesh(b, new T.BoxGeometry(0.002, h - th, d - th), linD, s * (w / 2 - th / 2 - 0.002), 0, 0);
  // rim band, crossed straps, ring and studs on the front and on the back (the back shows when it is turned over)
  const ang = Math.atan2(h * 0.86, w * 0.9), L = Math.hypot(h * 0.86, w * 0.9);
  for (const s of [-1, 1]) { const z = s * (d / 2 + th / 2), f = t.group(b); f.position.z = z; f.rotation.y = s > 0 ? 0 : Math.PI; t.boxO(f, w + 0.006, 0.03, 0.012, 0, h / 2 - 0.015, 0.004, trim, { t: 0.004 }); t.boxO(f, w + 0.006, 0.022, 0.012, 0, -h / 2 + 0.011, 0.004, trim, { t: 0.004 });
    for (const q of [-1, 1]) t.boxO(f, L, 0.026, 0.008, 0, -0.004, 0.004 + 0.003 * q, trim, { t: 0.004, rz: q * ang }); t.mesh(f, new T.TorusGeometry(0.034, 0.011, 8, 20), bronze, 0, -0.004, 0.014); t.mesh(f, new T.TorusGeometry(0.034, 0.017, 8, 20), t.ink('#1d110b'), 0, -0.004, 0.012);
    for (const x of [-1, 1]) for (const y of [-1, 1]) t.mesh(f, new T.SphereGeometry(0.011, 10, 8), bronze, x * w * 0.4, y * h * 0.37, 0.013); }
  // flap in two panels, hinged on the back rim
  const f1 = t.group(b), f2 = t.group(f1); f1.position.set(0, h / 2, -d / 2); t.boxO(f1, w, d + 0.012, 0.012, 0, (d + 0.012) / 2, 0, leather); f2.position.y = d + 0.012; t.boxO(f2, w, 0.1, 0.012, 0, 0.05, 0, leather); t.boxO(f2, w, 0.02, 0.016, 0, 0.092, 0, trim, { t: 0.004 }); t.mesh(f2, new T.SphereGeometry(0.016, 10, 8), bronze, 0, 0.07, -0.01);
  // shoulder strap: short links on a hanging curve between the two rim corners (stage space, so it always falls down)
  const N = 16, strap = new T.InstancedMesh(new T.BoxGeometry(1, 0.02, 0.012), t.lam(trim), N), strapI = new T.InstancedMesh(new T.BoxGeometry(1, 0.032, 0.02), t.ink('#1d110b'), N), m4 = new T.Object3D(), v = new T.Vector3(); strap.frustumCulled = strapI.frustumCulled = false; g.add(strap, strapI);
  return { obj: g, grip(side = 'R') { g.updateMatrix(); b.updateMatrix(); return v.set((side === 'R' ? 1 : -1) * (b.rotation.z > 1.57 ? -1 : 1) * w * 0.46, -h * 0.42, 0).applyMatrix4(b.matrix).applyMatrix4(g.matrix).toArray(); },
    set(o = {}) { const f = o.f ?? 0, k = clamp(o.tip ?? 0), sk = clamp(o.shake ?? 0), e = ss(0, 1, k); if (!place(g, o)) return this;
      b.position.set(0.018 * sk * Math.sin(f * 1.35), 0.03 * sk * Math.sin(f * 1.9), 0); b.rotation.set(-peek * ss(0.35, 1, k), 0, Math.PI * e + 0.17 * sk * Math.sin(f * 1.35 + 0.6), 'XYZ');
      const open = ss(0.15, 0.6, k), lag = 0.3 * sk * Math.sin(f * 1.35 - 0.9); f1.rotation.x = lerp(Math.PI / 2, 0, open) - peek * ss(0.35, 1, k) + lag; f2.rotation.x = lerp(Math.PI / 2, -2.75, open) + lag * 0.5;
      b.updateMatrix(); const A = v.set(-w / 2, h / 2 - 0.02, 0).applyMatrix4(b.matrix).toArray(), B = v.set(w / 2, h / 2 - 0.02, 0).applyMatrix4(b.matrix).toArray(), sag = 0.2 - 0.04 * Math.abs(Math.sin(Math.PI * e)), P = (u) => { const q = 4 * u * (1 - u), bulge = 0.07 * Math.sin(2 * Math.PI * u); return [lerp(A[0], B[0], u) + (A[0] < B[0] ? -1 : 1) * bulge + 0.04 * sk * q * Math.sin(f * 1.35 - 1.3), lerp(A[1], B[1], u) - sag * q ** 0.75, lerp(A[2], B[2], u) - 0.05 * q * (1 - k) - 0.02]; };
      for (let i = 0; i < N; i++) { const p = P(i / N), q = P((i + 1) / N), L2 = Math.hypot(q[0] - p[0], q[1] - p[1]); m4.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); m4.rotation.set(0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])); m4.scale.set(L2 + 0.008, 1, 1); m4.updateMatrix(); strap.setMatrixAt(i, m4.matrix); m4.position.z -= 0.01; m4.updateMatrix(); strapI.setMatrixAt(i, m4.matrix); } strap.instanceMatrix.needsUpdate = strapI.instanceMatrix.needsUpdate = true; return this; } };
}
/** One big snowflake. Either place it yourself (pos, rz, s) or give from, to (ground point) and k 0..1: it sways down, lands at k 0.8 with a small hop and stays leaning in the snow. */
export function flake(K, { r = 0.1, face, edge } = {}) {
  const t = tools(K), g = t.group(), fl = flakeInto(t, g, r, { ...(face ? { face } : {}), ...(edge ? { edge } : {}) });
  return { obj: g, set(o = {}) { let q = o; fl.rotation.set(0, 0, 0); if (o.from && o.to) { const k = clamp(o.k ?? 0), u = clamp(k / 0.8), hop = k > 0.8 ? 0.05 * Math.sin(Math.PI * (k - 0.8) / 0.2) : 0, end = o.to[1] + r * 0.98, sw = Math.sin(u * 9) * 0.05 * Math.sin(Math.PI * u);
        q = { ...o, show: (o.show ?? true) && k > 0, pos: [lerp(o.from[0], o.to[0], u) + sw, lerp(o.from[1], end, u ** 1.35) + hop, lerp(o.from[2], o.to[2], u)], rz: (o.rz ?? 0) + 2.2 * u + 6 * sw, s: (o.s ?? 1) * outBack(k * 9) }; fl.rotation.x = -0.45 * ss(0.8, 1, k); }
      place(g, q); return this; } };
}

// ---- cartoon puffs ------------------------------------------------------------------------------------------------------
const puffTex = (t, line) => t.canvas(128, 128, (c) => { const blob = [[64, 70, 38], [38, 78, 24], [90, 78, 25], [50, 48, 24], [80, 46, 22]], all = (e) => { c.beginPath(); for (const [x, y, r] of blob) { c.moveTo(x + r + e, y); c.arc(x, y, r + e, 0, 6.284); } c.fill(); };
  if (line) { c.fillStyle = line; all(5); } c.fillStyle = '#c3d8ec'; all(0); c.save(); c.beginPath(); for (const [x, y, r] of blob) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.284); } c.clip(); c.translate(-5, -13); c.fillStyle = '#fbfdff'; all(0); c.restore(); }).tex;
/** Snow kicked up where two feet stop dead. k 0..1 = the whole puff (about 14 f). dir = the way he was walking: more snow flies that way. */
export function snowPuff(K, { n = 9, size = 0.17, line = '#6d96bd' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), tex = puffTex(t, line), ps = Array.from({ length: n }, () => { const m = t.mesh(g, new T.PlaneGeometry(1, 1), t.decal(tex)); m.renderOrder = 4; return m; }), bits = Array.from({ length: 10 }, (_, i) => t.boxO(g, 0.02, 0.02, 0.02, 0, 0, 0, t.flat('#f4f9ff'), { t: 0.004, c: line }));
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 0), dir = o.dir ?? 0; if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 && k < 0.999 })) return this; const e = 1 - (1 - k) ** 2.6;
    ps.forEach((m, i) => { const s = i % 2 ? 1 : -1, a = hash(i * 2.7 + 1), reach = (0.1 + 0.2 * a) * (dir && s !== Math.sign(dir) ? 0.55 : 1.1); m.position.set(s * (0.05 + reach * e) + 0.05 * dir * e, 0.03 + (0.03 + 0.13 * hash(i * 5.3)) * e, 0.05 + 0.1 * hash(i * 3.1)); m.rotation.z = (hash(i) - 0.5) * 1.1 * e; const z = size * (0.5 + 0.7 * hash(i * 7.1)) * outBack(k * 4) * (1 - ss(0.55, 1, k)); m.scale.setScalar(Math.max(0.001, z)); });
    const u = k * 0.47; bits.forEach((m, i) => { const s = hash(i * 4.1) < 0.5 - 0.3 * dir ? -1 : 1, y = 0.02 + (0.75 + 0.7 * hash(i * 1.7)) * u - 3.6 * u * u; m.visible = y > 0; m.position.set(s * (0.06 + (0.4 + 0.5 * hash(i * 9.1)) * u), y, 0.13); m.rotation.z = u * 14 * s; }); return this; } };
}
/** Where a breath starts: beside the mouth on screen side `side` (-1 left, 1 right), just outside the head, in the card's plane. pose = the actor's pose, gap = metres past the head's edge. */
export function breathAt(pose, cam, side = 1, { gap = 0.0, half = 0.25, up = 0.58 } = {}) {
  const p = pose.pos ?? [0, G, 0], a = yawTo(cam, p), z = pose.size ?? 1, dy = ((pose.rise ?? 0) - (pose.crouch ?? 0)) * M, x = side * (half + gap) * z; return [p[0] + x * Math.cos(a) + 0.02 * Math.sin(a), p[1] + (pose.y ?? 0) + (up + dy) * z, p[2] - x * Math.sin(a) + 0.02 * Math.cos(a)];
}
/** Breath steam in the cold: three soft puffs that grow, drift away from the face (dir) and fade. f + every = a breath again and again; k 0..1 = one breath. */
export function steam(K, { size = 0.115, a = 0.85 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), tex = t.canvas(128, 128, (c) => { for (const [x, y, r] of [[64, 66, 46], [40, 74, 30], [90, 72, 32], [58, 44, 28]]) { const q = c.createRadialGradient(x, y, r * 0.25, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(0.65, 'rgba(246,250,255,.55)'); q.addColorStop(1, 'rgba(240,247,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); } }).tex, ps = [0, 1, 2].map(() => { const m = t.mesh(g, new T.PlaneGeometry(1, 1), t.decal(tex)); m.renderOrder = 9; return m; });
  return { obj: g, set(o = {}) { const d = Math.sign(o.dir ?? 1) || 1, every = o.every ?? 54, k = o.k ?? ((((o.f ?? 0) - (o.f0 ?? 0)) % every) + every) % every / every; if (!place(g, { ...o, show: (o.show ?? true) && k < 0.8 })) return this;
    ps.forEach((m, i) => { const u = clamp((k - i * 0.07) / 0.58), e = 1 - (1 - u) ** 1.8; m.position.set(d * (0.02 + (0.07 + 0.045 * i) * e), 0.01 + (0.05 + 0.055 * i) * e, 0.004 * i); m.rotation.z = d * (0.4 * i + 0.7 * u); m.scale.setScalar(size * (0.4 + (0.95 + 0.2 * i) * e)); m.material.opacity = a * clamp(u * 6) * (1 - ss(0.6, 1, u)); }); return this; } };
}

// ---- boards: solid dark plate, cream letters, thick edge ---------------------------------------------------------------------
function darkBoard(K, { text, w, h, bg = '#1b1826', ink = '#fbf0d6', rim = '#e9d8b0', line = '#17100c' }) {
  const t = tools(K), g = t.group(), plate = textPlate(K, { text, w, h, bg, ink, font: '900 190px Arial' }), e = 0.026; g.add(plate.obj); plate.obj.traverse((m) => { for (const q of [].concat(m.material ?? [])) if (q.map) q.color.setScalar(WHITE); }); plate.set({ pos: [0, 0, 0.02] }); t.boxO(g, w + 2 * e, h + 2 * e, 0.045, 0, 0, -0.016, t.flat(rim, 0.62), { t: 0.011, c: line });
  return { obj: g, sign: plate.sign, w: w + 2 * e, h: h + 2 * e, set(o = {}) { const p = o.pop ?? 1; place(g, { ...o, s: (o.s ?? 1) * outBack(p, 2.2), show: (o.show ?? true) && p > 0.01 }); if (o.text !== undefined) plate.set({ pos: [0, 0, 0.02], text: o.text }); return this; } };
}
/** s02: "His ONLY coat?" */
export const hookBoard = (K, o = {}) => darkBoard(K, { text: 'His ONLY\ncoat?', w: 0.62, h: 0.34, ...o });
/** s14: "MATTHEW 25:40", gold edge (the dream's light) */
export const verseBoard = (K, o = {}) => darkBoard(K, { text: 'MATTHEW\n25:40', w: 0.62, h: 0.3, rim: '#e0ac48', ...o });

// ---- s14: the flake on the page -----------------------------------------------------------------------------------------------
/** A snowflake comes down flat on a page and melts. pos = the point on the paper (lies level). k: 0 high up, 0.4 lands, 0.55 starts to melt, 0.8 a drop, 1 the damp spot has dried. */
export function pageFlake(K, { r = 0.05, drop = 0.34, wet = '#a98a56' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), fl = flakeInto(t, g, r, { d: 0.2 }), spotT = t.canvas(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 6, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.8, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }).tex;
  const spot = t.mesh(g, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), t.decal(spotT, { color: wet, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0.002, 0); spot.renderOrder = 2;
  const dr = t.mesh(g, new T.SphereGeometry(1, 24, 14, 0, 6.2832, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#6db4de', transparent: true, opacity: 0.8, fog: false }), 0, 0.003, 0), hi = t.mesh(g, new T.SphereGeometry(1, 12, 8), t.flat('#ffffff', 0.85)); dr.renderOrder = 3; hi.renderOrder = 4;
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 0); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this; const u = clamp(k / 0.4), m = ss(0.55, 0.8, k), dry = ss(0.84, 1, k), sw = Math.sin(u * 8) * (1 - u);
    fl.visible = m < 0.98; fl.position.set(0.07 * sw, 0.008 + drop * (1 - u) ** 1.2, 0.02 * sw); fl.rotation.set(-Math.PI / 2 + 0.75 * (1 - u) + 0.3 * sw, 0, 2.4 * (1 - u)); fl.scale.set(1 - 0.72 * m, 1 - 0.72 * m, 1 - 0.6 * m);
    const q = r * 0.62 * outBack(clamp(m * 1.2)) * (1 - dry); dr.visible = hi.visible = q > 0.001; dr.scale.set(q, q * 0.62, q); hi.scale.setScalar(q * 0.16); hi.position.set(-q * 0.35, q * 0.56, q * 0.3); spot.visible = m > 0.05 && dry < 0.99; spot.scale.setScalar(r * 2.3 * (0.4 + 0.6 * m)); spot.material.opacity = 0.5 * m * (1 - dry); return this; } };
}

// ---- s10: snow lying on one side of him -------------------------------------------------------------------------------------------
// painted like the cast (white, blue shade, dark outline) on two small planes a finger in front of the card: one turns with the head, one with the body
/** Snow on the head and shoulder on screen side `side`. Pass the actor's own pose and cam(f); it follows pos, y, size, sq, crouch, rise, kneel, sit, headDy, tilt and lean.
 *  fit (rig units, from the neck): head = [x, y, rx, ry] of the hair oval, sh = [x, y] shoulder top, feet = neck height. Default = martin / martintorn, front and 3/4 views. */
export function snowOn(K, { fit = { head: [0, -140, 152, 132], sh: [72, 18], feet: 356, leg: 148.6, hem: 141 }, line = '#24364d', shade = '#b9d2ea' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), R = 512, U = 460, body = t.group(g), head = t.group(body), [hx, hy, rx, ry] = fit.head;   // a plane covers U x U rig units
  const plane = (par, ro) => { const C = t.canvas(R, R), m = t.mesh(par, new T.PlaneGeometry(U * M, U * M), new T.MeshBasicMaterial({ map: C.tex, color: new T.Color(0.76, 0.76, 0.76), alphaTest: 0.5, alphaToCoverage: true, fog: false })); m.renderOrder = ro; return { C, m }; }, H = plane(head, 1), B = plane(body, 1);
  H.m.position.y = 150 * M; const px = R / U, hp = (x, y) => [R / 2 + x * px, R / 2 + (y + 150) * px], bp = (x, y) => [R / 2 + x * px, R / 2 + y * px];
  const lumps = (C, list) => { const c = C.cx; c.clearRect(0, 0, R, R); const all = (e, col, dx = 0, dy = 0) => { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of list) if (r > 1) { c.moveTo(x + dx + r + e, y + dy); c.arc(x + dx, y + dy, r + e, 0, 6.284); } c.fill(); };
    if (list.some((q) => q[2] > 1)) { all(6, line); all(0, shade); c.save(); c.beginPath(); for (const [x, y, r] of list) if (r > 1) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.284); } c.clip(); all(0, '#fbfdff', -3, -9); c.restore(); } C.tex.needsUpdate = true; };
  let cur = '';
  const draw = (k, s) => { const key = `${Math.round(k * 30)}|${s}`; if (key === cur) return; cur = key; const L = [], S = [];
    for (let i = 0; i < 15; i++) { const u = i / 14, a = lerp(-14, 66, u) * D2R, q = clamp(k * 1.7 - 0.7 * Math.abs(u - 0.4)), r = (15 + 8 * hash(i * 3.1) + 12 * Math.sin(Math.PI * clamp(u * 1.05))) * q; const [x, y] = hp(hx + s * Math.sin(a) * (rx - 8), hy - Math.cos(a) * (ry - 6)); L.push([x, y, r * px]); if (i % 4 === 1) L.push([x - s * (8 + 14 * u) * px, y + 24 * px, r * 0.66 * px]); }
    for (let i = 0; i < 8; i++) { const u = i / 7, q = clamp(k * 1.7 - 0.5 * u), r = (13 + 6 * hash(i * 5.7 + 2)) * q; const [x, y] = bp(s * (fit.sh[0] - 26 + 46 * u), fit.sh[1] - 2 + 24 * u * u); S.push([x, y, r * px]); }
    lumps(H.C, L); lumps(B.C, S); };
  return { obj: g, set(o = {}) { const p = o.pose ?? {}, k = clamp(o.k ?? 1), s = Math.sign(o.side ?? 1) || 1, pos = o.pos ?? p.pos ?? [0, G, 0], z = p.size ?? 1, sq = p.sq ?? 1, sx = 1 / Math.sqrt(sq); g.visible = (o.show ?? true) && !p.hidden && k > 0.02; if (!g.visible) return this; draw(k, s);
    const a = o.cam ? yawTo(o.cam, pos) : o.ry ?? 0, n = 0.014; g.position.set(pos[0] + n * Math.sin(a), pos[1] + (p.y ?? 0), pos[2] + n * Math.cos(a)); g.rotation.set(0, a, 0); g.scale.set(z * sx, z * sq, 1);
    const low = fit.leg * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)) + (p.crouch ?? 0) - (p.rise ?? 0), le = -(p.lean ?? 0) * D2R, up = (fit.feet - fit.hem) * M;   // lean turns about the hem
    body.position.set(-Math.sin(le) * up, (fit.hem - low) * M + Math.cos(le) * up, 0); body.rotation.z = le; head.position.set(0, -(p.headDy ?? 0) * M, 0.003); head.rotation.z = -(p.tilt ?? 0) * D2R; return this; } };
}
