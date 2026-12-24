// voxel-chibi home props (browser, engine3d): kitchen + bedroom pieces lifted from im-fine (_kitchen.mjs) and wasnt-plan-b (_plan.mjs).
// Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { stool, panel, clock } from '../../../library/assets/voxel-chibi/props-home.mjs';
//   export async function extras(S, W) { const K = kit(S, W), st = stool(K, { seat: '#e8603c' }); return (f) => { st.set({ pos: [0, -0.8, 0.1], ry: 0.2 }); }; }
// Contract: every builder is name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. Options = look (colours, sizes, text), set = placement and state.
// pos is the prop's base centre on the floor (or surface) unless noted; set({}) keeps the last placement. All set() calls are pure: call them every frame.
// Sizes are chibi metres (a lineup figure is about 0.96 m tall, a stool seat 0.2 m). README.md has the table.
const G = -0.8;
export const NAVY = '#16233f', CREAM = '#f7efd8', AMBER = '#ffb52e';
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const FONT = (px) => `900 ${px}px "Arial Black", Arial`;

function tools(K) {
  const T = K.T, lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), basic = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) });
  const group = (par) => { const g = new T.Group(); (par ?? K.stage).add(g); return g; };
  const mesh = (geo, m, par, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial; par.add(o); return o; };
  const box = (par, w, h, d, x, y, z, m) => { const o = mesh(new T.BoxGeometry(w, h, d), m, par, x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; return { cx: cv.getContext('2d'), tex, w, h }; };
  const radial = (stops) => { const c = canvas(128, 128), g = c.cx.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([p, v]) => g.addColorStop(p, v)); c.cx.fillStyle = g; c.cx.fillRect(0, 0, 128, 128); c.tex.needsUpdate = true; return c.tex; };
  return { T, lam, basic, group, mesh, box, canvas, radial };
}
/** shared placement: pos, uniform scale s, rotation rx ry rz (YXZ), show */
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- text slab ---------------------------------------------------------------------------------------------------------
/** Opaque text slab, origin = its centre. lines: 'a\nb' or [{ t, c (ink), k (share of the line height), glow }]. border null = none. strings: hangs on two strings.
 *  .lines(ls, bg) redraws on change; .paint(key, fn(cx, W, H)) custom face; .set({ pos, rx, ry, rz, s, sx, sy, show }) */
export function panel(K, { w = 0.46, h = 0.24, d = 0.05, lines = 'TEXT', bg = NAVY, ink = CREAM, border = CREAM, strings = false, edge = null, res = 900 } = {}) {
  const { T, lam, basic, group, box, canvas } = tools(K), g = group(), c = canvas(res, Math.round((res * h) / w)), { cx } = c, side = lam(edge ?? bg); let key = null;
  const draw = (ls, b) => {
    const arr = typeof ls === 'string' ? ls.split('\n').map((t) => ({ t })) : ls, W = c.w, H = c.h, P = W * 0.06, lh = (H - 1.6 * P) / Math.max(1, arr.length);
    cx.fillStyle = b ?? bg; cx.fillRect(0, 0, W, H); if (border) { cx.strokeStyle = border; cx.lineWidth = W * 0.022; cx.strokeRect(W * 0.022, W * 0.022, W * 0.956, H - W * 0.044); }
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    arr.forEach((l, i) => { if (!l.t) return; let fs = lh * 0.86 * (l.k ?? 1); cx.font = FONT(fs); const m = cx.measureText(l.t).width, mx = W - 2.2 * P; if (m > mx) { fs *= mx / m; cx.font = FONT(fs); } if (l.glow) { const r = lh * 0.85, gr = cx.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(255,150,30,${0.6 * l.glow})`); gr.addColorStop(1, 'rgba(255,150,30,0)'); cx.save(); cx.translate(W / 2, 0.8 * P + lh * (i + 0.5)); cx.scale(2, 1); cx.fillStyle = gr; cx.fillRect(-r, -r, 2 * r, 2 * r); cx.restore(); } cx.fillStyle = l.c ?? ink; cx.fillText(l.t, W / 2, 0.8 * P + lh * (i + 0.5) + fs * 0.04); });
    c.tex.needsUpdate = true;
  };
  const face = new T.MeshBasicMaterial({ map: c.tex }); face.color.setScalar(0.92);
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, face, side]); m.castShadow = true; g.add(m);
  if (strings) for (const s of [-1, 1]) box(g, 0.012, 1.4, 0.012, s * w * 0.36, h / 2 + 0.7, 0, basic('#e9dfc6', 0.8));
  const o = { obj: g, face, lines(ls, b) { const k = JSON.stringify([ls, b]); if (k !== key) { key = k; draw(ls, b); } return o; }, paint(k, fn) { if (k !== key) { key = k; fn(cx, c.w, c.h); c.tex.needsUpdate = true; } return o; },
    set({ pos, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, show = true } = {}) { g.visible = show; if (!show) return o; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.set(s * sx, s * sy, s); return o; } };
  return o.lines(lines);
}

// ---- frost (shared by stool and thermo) ----------------------------------------------------------------------------------
const ICE = ['#e6f5ff', '#bfe2ff', '#d6edff'];
function frostSet(K, par, pts) {
  const { lam, box } = tools(K), ms = pts.map(([x, y, z, w, h, d, u], i) => ({ m: box(par, w, h, d, x, y, z, lam(ICE[i % 3], { emissive: '#4f86b8', emissiveIntensity: 0.35 })), u }));
  return (k) => ms.forEach(({ m, u }) => { const q = clamp((k * 1.12 - u) / 0.12); m.visible = q > 0.01; m.scale.setScalar(Math.max(0.01, outBack(q))); });
}

// ---- kitchen (im-fine) -------------------------------------------------------------------------------------------------
/** wooden stool, seat top 0.20. kind 'motif' (honey cushion) | 'plain'. set({ pos, ry, rx, rz, s, frost 0..1, show }) */
export function stool(K, { kind = 'motif', seat, leg } = {}) {
  const { group, box } = tools(K), g = group(), L = leg ?? (kind === 'motif' ? '#8a5a2e' : '#7b5b43'), S = seat ?? (kind === 'motif' ? '#f2b632' : '#b98a5e');
  for (const x of [-0.085, 0.085]) for (const z of [-0.085, 0.085]) box(g, 0.03, 0.16, 0.03, x, 0.08, z, L);
  for (const s of [-1, 1]) { box(g, 0.17, 0.02, 0.02, 0, 0.09, s * 0.085, L); box(g, 0.02, 0.02, 0.17, s * 0.085, 0.09, 0, L); }
  box(g, 0.22, 0.022, 0.22, 0, 0.162, 0, L); box(g, 0.21, 0.03, 0.21, 0, 0.186, 0, S);
  const pts = []; for (let i = 0; i < 9; i++) pts.push([-0.09 + 0.06 * (i % 4), 0.208, -0.07 + 0.07 * Math.floor(i / 4), 0.05 + 0.03 * hash(i), 0.02 + 0.015 * hash(i + 4), 0.05, 0.6 * hash(i + 9)]);
  for (let i = 0; i < 5; i++) { const h = 0.04 + 0.05 * hash(i + 20); pts.push([-0.09 + 0.045 * i, 0.15 - h / 2, 0.112, 0.014, h, 0.014, 0.5 + 0.4 * hash(i + 2)]); }
  const fr = frostSet(K, g, pts); fr(0);
  return { obj: g, set(o = {}) { place(g, o); fr(o.frost ?? 0); return this; } };
}
/** music note 0.15 tall, origin = note head. set({ pos, s, rz, show }) */
export function note(K, { color = '#ffd257', edge = '#1a1410' } = {}) {
  const { group, box, basic } = tools(K), g = group(), a = basic(color, 0.9), k = basic(edge);
  for (const [x, y, w, h] of [[-0.02, 0, 0.055, 0.04], [0.004, 0.06, 0.014, 0.12], [0.03, 0.105, 0.05, 0.025]]) { box(g, w, h, 0.02, x, y, 0, a); box(g, w + 0.016, h + 0.016, 0.01, x, y, -0.012, k); }
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** default game-screen art: road, kart, banner with `text` */
const raceArt = (txt, bar) => (cx, W, H) => {
  cx.fillStyle = '#7fd0f5'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#58b04a'; cx.fillRect(0, H * 0.36, W, H); cx.fillStyle = '#4a4e58'; cx.beginPath(); cx.moveTo(W * 0.42, H * 0.36); cx.lineTo(W * 0.6, H * 0.36); cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
  cx.fillStyle = '#f6f1de'; for (const [y, w, h] of [[0.42, 10, 24], [0.55, 18, 40], [0.74, 28, 60]]) cx.fillRect(W * 0.51 - w / 2, H * y, w, h);
  cx.fillStyle = '#e8483f'; cx.fillRect(W * 0.4, H * 0.5, W * 0.2, H * 0.14); cx.fillStyle = '#22262e'; cx.fillRect(W * 0.37, H * 0.58, W * 0.06, H * 0.1); cx.fillRect(W * 0.57, H * 0.58, W * 0.06, H * 0.1); cx.fillStyle = '#ffd84a'; cx.fillRect(W * 0.46, H * 0.42, W * 0.08, H * 0.09);
  if (!txt) return; cx.fillStyle = bar; cx.fillRect(0, H * 0.72, W, H * 0.28); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = FONT(H * 0.22); cx.fillText(txt, W / 2, H * 0.865);
};
/** small monitor on a foot, 0.33 x 0.28. screen = the panel (paint your own art on it). set({ pos, ry, s, text, show }) */
export function gameScreen(K, { text = 'LAP 1', frame = '#22262e', bar = NAVY } = {}) {
  const { group, box } = tools(K), g = group();
  box(g, 0.33, 0.25, 0.03, 0, 0.155, -0.022, frame); box(g, 0.05, 0.05, 0.05, 0, 0.02, -0.03, frame); box(g, 0.16, 0.015, 0.09, 0, 0.008, -0.02, frame);
  const p = panel(K, { w: 0.3, h: 0.22, d: 0.008, border: null, lines: '' }); g.add(p.obj); p.obj.position.set(0, 0.158, 0);
  let cur = text;
  return { obj: g, screen: p, set(o = {}) { place(g, o); if (o.text !== undefined) cur = o.text; p.paint(`race|${cur}`, raceArt(cur, bar)); return this; } };
}
/** game pad 0.12 wide. set({ pos, ry, s, show }) */
export function controller(K, { color = '#2c3040', a = '#e8483f', b = '#7fd0f5' } = {}) {
  const { group, box } = tools(K), g = group();
  box(g, 0.12, 0.03, 0.06, 0, 0.02, 0, color); for (const s of [-1, 1]) box(g, 0.035, 0.03, 0.05, s * 0.05, 0.016, 0.03, color); box(g, 0.02, 0.012, 0.02, 0.035, 0.04, 0, a); box(g, 0.02, 0.012, 0.02, -0.035, 0.04, 0, b);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** thermometer board on a pole; board bottom at `bottom` (1.03 clears a chibi head). Reading turns warm above `warm`.
 *  set({ pos (pole foot), ry, s, deg, level (face brightness), frost 0..1, show }) */
export function thermo(K, { w = 0.52, h = 0.46, bottom = 1.03, lo = 8, hi = 26, warm = 17, unit = '°C', label = 'CELSIUS', ink = NAVY, hot = '#e0453a', cold = '#1f6fd6' } = {}) {
  const { box, group } = tools(K), g = group(); box(g, 0.035, bottom - 0.31, 0.035, 0, 0.31 + (bottom - 0.31) / 2 - 0.01, -0.03, '#8a94a0');
  const p = panel(K, { w, h, d: 0.05, bg: '#ffffff', border: null, edge: '#7d8ba0', lines: '' }); g.add(p.obj); p.obj.position.set(0, bottom + h / 2, 0);
  const ic = []; for (let i = 0; i < 16; i++) { const x = -w / 2 + (w * (i + 0.5)) / 16, l = 0.03 + 0.07 * hash(i + 60); ic.push([x, -h / 2 - l / 2 + 0.01, 0.02, 0.016, l, 0.016, 0.8 * hash(i + 80)]); ic.push([x, h / 2 + 0.008, 0, 0.04, 0.02 + 0.03 * hash(i + 70), 0.06, 0.8 * hash(i + 90)]); } const fr = frostSet(K, p.obj, ic);
  let D = 12;
  return { obj: g, panel: p, set(o = {}) {
    place(g, o); const { level = 0.5, frost = 0 } = o; if (o.deg !== undefined) D = o.deg; const deg = D; fr(frost); p.face.color.setScalar(level);
    const t = clamp((deg - lo) / (hi - lo)), col = deg > warm ? hot : cold;
    p.paint(`t${deg}`, (cx, W, H) => {
      cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); cx.strokeStyle = ink; cx.lineWidth = W * 0.035; cx.strokeRect(W * 0.018, W * 0.018, W * 0.964, H - W * 0.036);
      const x = W * 0.17, y0 = H * 0.14, y1 = H * 0.76, r = W * 0.085, ln = (a, b, w2, c2) => { cx.strokeStyle = c2; cx.lineWidth = w2; cx.beginPath(); cx.moveTo(x, a); cx.lineTo(x, b); cx.stroke(); }, dot = (q, c2) => { cx.fillStyle = c2; cx.beginPath(); cx.arc(x, y1, q, 0, 7); cx.fill(); };
      cx.lineCap = 'round'; ln(y0, y1, W * 0.1, ink); dot(r + W * 0.022, ink); ln(y0, y1, W * 0.055, '#dfe8f2'); ln(lerp(y1, y0, t), y1, W * 0.055, col); dot(r, col);
      cx.strokeStyle = ink; cx.lineWidth = W * 0.012; for (let i = 0; i < 6; i++) { const y = lerp(y0, y1 - r, i / 5); cx.beginPath(); cx.moveTo(x + W * 0.075, y); cx.lineTo(x + W * (i % 2 ? 0.1 : 0.125), y); cx.stroke(); }
      cx.fillStyle = col; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = FONT(H * 0.44); cx.fillText(`${deg}${unit}`, W * 0.63, H * 0.46, W * 0.6); if (label) { cx.fillStyle = ink; cx.font = FONT(H * 0.15); cx.fillText(label, W * 0.62, H * 0.82, W * 0.6); }
    });
    return this;
  } };
}
/** toy kart 0.14 long with a label board over it, nose toward -x. set({ pos (wheels on the surface), ry, s, show }) */
export function kart(K, { label = 'GO', color = AMBER, ink = '#1a1614', skin = '#f2c9a0' } = {}) {
  const { group, box } = tools(K), g = group();
  box(g, 0.14, 0.03, 0.07, 0, 0.035, 0, color); box(g, 0.04, 0.025, 0.05, -0.06, 0.055, 0, color); box(g, 0.035, 0.04, 0.035, 0.02, 0.07, 0, skin); box(g, 0.04, 0.015, 0.04, 0.02, 0.097, 0, '#ffffff');
  for (const x of [-0.045, 0.045]) for (const z of [-0.04, 0.04]) box(g, 0.036, 0.036, 0.02, x, 0.018, z, '#23252c');
  if (label) { const p = panel(K, { w: 0.17, h: 0.062, d: 0.02, lines: label, bg: color, ink, border: ink, edge: ink }); g.add(p.obj); p.obj.position.set(0, 0.136, 0); }
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** voxel lantern 0.17 tall with an additive halo. set({ pos (base), glow 0..1, rz, s, show }) */
export function lantern(K, { glass = '#ffd98a', frame = '#4a3a2c', halo = [255, 170, 70] } = {}) {
  const { T, group, box, basic, radial } = tools(K), g = group(), d = frame, gm = basic(glass);
  box(g, 0.085, 0.016, 0.07, 0, 0.008, 0, d); box(g, 0.085, 0.016, 0.07, 0, 0.112, 0, d); box(g, 0.05, 0.016, 0.05, 0, 0.126, 0, d); box(g, 0.066, 0.09, 0.055, 0, 0.06, 0, gm); for (const x of [-0.036, 0.036]) box(g, 0.01, 0.1, 0.066, x, 0.06, 0, d);
  for (const x of [-0.022, 0.022]) box(g, 0.008, 0.03, 0.008, x, 0.146, 0, d); box(g, 0.05, 0.008, 0.008, 0, 0.162, 0, d);
  const [r, gg, b] = halo, hs = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, `rgba(${r},${gg + 20},${b + 20},.9)`], [0.35, `rgba(${r},${gg - 20},${b - 20},.3)`], [1, `rgba(${r},${gg - 40},${b - 40},0)`]]), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  hs.position.set(0, 0.06, 0.06); g.add(hs);
  return { obj: g, set(o = {}) { place(g, o); const k = o.glow ?? 1; gm.color.set(glass).multiplyScalar(0.25 + 0.75 * k); hs.scale.setScalar(0.3 + 0.35 * k); hs.material.opacity = 0.1 + 0.4 * k; return this; } };
}

// ---- bedroom (wasnt-plan-b) --------------------------------------------------------------------------------------------
/** four-legged desk with a drawer, w x d, top at h (0.42 = chibi desk). set({ pos (floor centre), ry, s, show }) */
export function desk(K, { w = 0.55, d = 0.43, h = 0.42, wood = '#b98552', dark = '#8f6139', knob = '#e9cf86' } = {}) {
  const { lam, box, group } = tools(K), g = group(), wd = lam(wood), dk = lam(dark), x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2;
  box(g, w + 0.04, 0.035, d + 0.04, 0, h - 0.018, 0, wd);
  for (const x of [x0 + 0.03, x1 - 0.03]) for (const z of [z0 + 0.03, z1 - 0.03]) box(g, 0.045, h - 0.035, 0.045, x, (h - 0.035) / 2, z, dk);
  box(g, w, 0.09, 0.02, 0, h - 0.08, z1 - 0.02, dk); box(g, 0.05, 0.02, 0.02, 0, h - 0.08, z1 - 0.004, lam(knob));
  return { obj: g, top: h, set(o = {}) { place(g, o); return this; } };
}
/** twin-bell alarm clock, 0.16 across. set({ pos (base), tick 0..1 (minute hand one step), ry, rz, s, show }) */
export function clock(K, { body = '#c8452f', face: fc = '#f7efd8', bells = '#e9cf86', r = 0.08 } = {}) {
  const { T, lam, basic, box, mesh, group } = tools(K), g = group(), face = group(g);
  const cyl = (rr, d, m, z) => { const c = mesh(new T.CylinderGeometry(rr, rr, d, 24), m, face, 0, 0, z); c.rotation.x = Math.PI / 2; return c; };
  cyl(r, 0.05, lam(body, { emissive: '#3a0f08' }), 0); cyl(r * 0.8, 0.052, basic(fc, 0.85), 0.002);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; box(face, 0.006, 0.012, 0.004, Math.sin(a) * r * 0.68, Math.cos(a) * r * 0.68, 0.03, basic('#1a1614')).rotation.z = -a; }
  const hand = (len, w) => { const h = group(face); box(h, w, len, 0.005, 0, len / 2, 0.034, basic('#1a1614')); return h; }, hr = hand(0.03, 0.011), mn = hand(0.046, 0.008);
  face.position.y = r + 0.005; for (const x of [-0.05, 0.05]) box(g, 0.02, 0.03, 0.03, x, 0.012, 0, lam('#7a2a1e')); for (const x of [-0.045, 0.045]) mesh(new T.IcosahedronGeometry(0.026, 1), lam(bells), g, x, 2 * r + 0.012, 0);
  return { obj: g, set(o = {}) { place(g, { ry: 0.1, ...o }); const t = o.tick ?? 0; hr.rotation.z = -0.02 * t; mn.rotation.z = -0.35 * t; return this; } };
}
/** office chair on one post, seat 0.22, back 0.69. set({ pos (floor), ry, spin (seat yaw), s, show }) */
export function chair(K, { seat: sc = '#35c4b4', glowc = '#12554e', frame = '#2f3440' } = {}) {
  const { lam, box, group } = tools(K), g = group(), s = group(g), dark = lam(frame), seat = lam(sc, { emissive: glowc });
  box(g, 0.34, 0.025, 0.04, 0, 0.02, 0, dark); box(g, 0.04, 0.025, 0.34, 0, 0.02, 0, dark); box(g, 0.04, 0.18, 0.04, 0, 0.11, 0, dark);
  box(s, 0.34, 0.06, 0.32, 0, 0.22, 0, seat); box(s, 0.34, 0.4, 0.06, 0, 0.49, -0.15, seat); for (const x of [-0.17, 0.17]) { box(s, 0.03, 0.12, 0.03, x, 0.29, 0.02, dark); box(s, 0.045, 0.025, 0.2, x, 0.35, 0.02, dark); }
  return { obj: g, set(o = {}) { place(g, o); s.rotation.y = o.spin ?? 0; return this; } };
}
/** red alarm dome on a wall plate + a point light and halo that follow it. li = light intensity at k 1.
 *  set({ pos (plate centre, on the wall), k 0..1 (on), ry, s, show }) */
export function alarmLamp(K, { color = '#ff1a0c', light = '#ff4a34', li = 3 } = {}) {
  const { T, lam, mesh, box, group, radial } = tools(K), g = group(), dome = new T.MeshBasicMaterial({ color }); box(g, 0.3, 0.1, 0.06, 0, 0, 0, lam('#2b2d33'));
  mesh(new T.SphereGeometry(0.1, 14, 8, 0, 6.29, 0, 1.57), dome, g, 0, 0.05, 0.02);
  const l = K.light({ pos: [0, 0, 0], color: light, intensity: li, dist: 5 });
  const hl = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,.9)'], [0.35, 'rgba(255,255,255,.38)'], [1, 'rgba(255,255,255,0)']]), color: '#ff2c18', blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  hl.renderOrder = 4; hl.position.set(0, 0.1, 0.14); hl.scale.setScalar(1.5); g.add(hl);
  return { obj: g, set(o = {}) { const on = place(g, o), k = o.k ?? 1; l.obj.visible = on; dome.color.set(color).multiplyScalar(0.35 + 0.75 * k); l.obj.intensity = li * k; hl.material.opacity = 0.5 * k; hl.visible = k > 0.004;
    g.updateMatrixWorld(); const p = new T.Vector3(0, 0.1, 0.5).applyMatrix4(g.matrix); l.obj.position.copy(p); return this; } };
}
