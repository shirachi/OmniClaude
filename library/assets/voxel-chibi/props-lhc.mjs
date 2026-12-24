// @reel letter-he-carried
// props-lhc.mjs: the props of `letter-he-carried` except the bill (props-lhcbill.mjs, lead). Proof: reels/_lhc_props_proof.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { letterRoll, letterSheet, card, tray, signPost, gatePillar, woodChair, namePlate, ink, lightPool } from '../../../library/assets/voxel-chibi/props-lhc.mjs';
//   export function extras(S, W) { const K = kit(S, W), r = letterRoll(K, { light: W.cardLight }); return (f, P, cam) => { r.set({ pos: [0, -0.2, 0.2] }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. set() is pure: call it every frame with every key you need (a missing key = its default).
// Chibi metres, ground y -0.8, front = +z. Paper takes `light: W.cardLight` (option) so it is lit like the cast; without it, a fixed daylight level.
//
//   letterRoll   origin = centre of the roll (lies along x, seal to +z). 0.30 long, r 0.035.
//   letterSheet  origin = axis of the TOP curl; the sheet hangs down to y - 0.72 (its middle is y - 0.36).  set({ open 0..1, lit 0..1 (warm light on one middle row), glow 0..1 })
//   card         origin = centre, stands facing +z (rx -PI/2 lays it flat).  0.17 x 0.105
//   tray         origin = base centre.  0.30 x 0.20, floor of the tray at y + 0.014.  set({ receipt: 1 | 0 })
//   signPost     origin = foot of the post. 1.35 tall, arrow board points -x.  { text }
//   gatePillar   origin = base centre. 0.42 square (cap 0.52), 2.4 tall, ivy on the front +x corner.
//   woodChair    origin = floor centre of the seat, sitter faces +z. seat 0.26.  set({ pull 0..1 (slides 0.25 backwards, local -z) })
//   namePlate    origin = centre.  { text, w, h }  set({ pop 0..1 })
//   ink          origin = base centre of the pot, reed standing in it.  set({ pen: [x, y, z] world place of the nib (reed leaves the pot), tilt rad })
//   lightPool    origin = the floor point.  { r }  set({ k 0..1 })
const G = -0.8, PI = Math.PI;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k) => { const t = clamp(k) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
function place(g, { pos = [0, G, 0], s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show && s > 0.004; g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); }

export const SHEET = { w: 0.5, h: 0.72, litRow: 0.5 };   // litRow = height of the lit line below the top curl, as a share of h
const EDGE = '#17100a', PAPYRUS = '#ecdcb0', INK = '#2a170b';

function tools(K, light) {
  const T = K.T;
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const mesh = (par, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); par.add(o); return o; };
  /** unlit paper / printed material that follows the card light */
  const paper = (o = {}) => { const m = new T.MeshBasicMaterial({ fog: false, ...o }); if (light) m.color = light; else m.color.setScalar(0.84); return m; };
  const flat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, ...o });
  const lam = (c, e = 0.3, o = {}) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e, ...o });
  const box = (par, w, h, d, x, y, z, m) => { const o = mesh(par, new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m, x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const outline = flat(EDGE, { side: T.BackSide });
  /** near-black rim round a box: a slightly bigger inside-out copy */
  const rim = (o, t = 0.005) => { const p = o.geometry.parameters, h = new T.Mesh(new T.BoxGeometry(p.width + 2 * t, p.height + 2 * t, p.depth + 2 * t), outline); o.add(h); return o; };
  const soft = () => tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.35, 0.62], [0.7, 0.2], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  return { T, tex, group, mesh, paper, flat, lam, box, rim, outline, soft, plane: (w, h) => new T.PlaneGeometry(w, h) };
}

// ---- papyrus ------------------------------------------------------------------------------------------------------------
function fibres(c, w, h, seed = 1) {
  c.fillStyle = PAPYRUS; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const v = i % 2, a = hash(i * 3.1 + seed), b = hash(i * 7.7 + seed); c.fillStyle = hash(i * 1.9) > 0.5 ? 'rgba(150,108,50,.13)' : 'rgba(255,248,220,.22)'; if (v) c.fillRect(a * w, b * h, Math.max(1, w * 0.004), h * (0.08 + 0.2 * hash(i))); else c.fillRect(a * w, b * h, w * (0.08 + 0.25 * hash(i)), Math.max(1, h * 0.004)); }
}
/** a rolled length of papyrus along x: skin, spiral end caps and a dark rim. Radius 1 (scale y and z), length 1 (scale x). */
function makeRoll(Q, par, len, r) {
  const { T, tex, mesh, paper, outline, group } = Q, g = group(par);
  const skin = paper({ map: tex(256, 256, (c, w, h) => { fibres(c, w, h, 4); const q = c.createLinearGradient(0, 0, w, 0); for (const [p, k] of [[0, 0.06], [0.2, 0], [0.45, 0.14], [0.75, 0.42], [0.92, 0.2], [1, 0.06]]) q.addColorStop(p, `rgba(110,66,20,${k})`); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(95,58,22,.55)'; c.fillRect(0, h * 0.02, w, h * 0.035); }) });
  const cap = paper({ map: tex(256, 256, (c) => { c.fillStyle = '#e3cd98'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#5a3816'; c.lineWidth = 10; c.beginPath(); for (let i = 0; i <= 150; i++) { const a = i * 0.13, q = 8 + i * 0.73; c[i ? 'lineTo' : 'moveTo'](128 + q * Math.cos(a), 128 + q * Math.sin(a)); } c.stroke(); c.lineWidth = 14; c.strokeStyle = EDGE; c.beginPath(); c.arc(128, 128, 121, 0, 7); c.stroke(); }) });
  const cyl = new T.CylinderGeometry(1, 1, 1, 28); cyl.rotateZ(PI / 2);
  const body = mesh(g, cyl, [skin, cap, cap]); body.castShadow = true;
  const hull = mesh(g, cyl, outline);
  const size = (rad) => { body.scale.set(len, rad, rad); hull.scale.set(len + 0.01, rad + 0.0045, rad + 0.0045); };
  size(r);
  return { g, size };
}
/** red wax seal and a thin string round a roll of radius r */
function seal(Q, par, r) {
  const { T, tex, mesh, paper, flat, group, plane } = Q, g = group(par), cord = flat('#7a2f1c');
  for (const [x, t] of [[-0.012, 0.06], [0.006, -0.05]]) { const ring = mesh(g, new T.TorusGeometry(r + 0.002, 0.0028, 6, 32), cord, x, 0, 0); ring.rotation.set(0, PI / 2 + t, 0); }
  for (const [x, a, l] of [[-0.018, -0.45, 0.06], [0.016, 0.5, 0.048]]) { const tail = mesh(g, plane(0.0055, l), cord, x + Math.sin(a) * l * 0.5, -l * 0.55, r + 0.004); tail.rotation.z = a; }
  const wax = mesh(g, plane(0.056, 0.056), paper({ alphaTest: 0.5, map: tex(256, 256, (c) => {
    const blob = (R, col) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * PI, q = R * (1 + 0.075 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9)); c[i ? 'lineTo' : 'moveTo'](128 + q * Math.cos(a), 128 + q * Math.sin(a)); } c.closePath(); c.fillStyle = col; c.fill(); };
    blob(114, EDGE); blob(102, '#b1231a'); blob(72, '#7f130e'); blob(58, '#c4352a'); c.strokeStyle = '#7f130e'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 30, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,205,185,.75)'; c.beginPath(); c.ellipse(96, 82, 22, 11, -0.6, 0, 7); c.fill(); }) }), 0, 0, r + 0.008);
  wax.renderOrder = 3;
  return g;
}
export function letterRoll(K, { light = null } = {}) {
  const Q = tools(K, light), g = Q.group();
  makeRoll(Q, g, 0.3, 0.035);
  seal(Q, g, 0.035);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

// ---- the open letter ------------------------------------------------------------------------------------------------------
/** rows of plain ink strokes (never letters): wavy bars, word-like gaps. ys = row centres as shares of the sheet height */
const ROWS = [0.075, 0.15, 0.22, 0.29, 0.36, 0.43, SHEET.litRow, 0.57, 0.64, 0.71, 0.78, 0.85, 0.925];
function strokes(c, w, h, rows) {
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = h * 0.017;
  rows.forEach((yy, r) => {
    const n = ROWS.indexOf(yy); let x = w * 0.09, i = 0; const end = w * (n === 0 ? 0.55 : n === ROWS.length - 1 ? 0.5 : n === 6 ? 0.91 : 0.84 + 0.07 * hash(n * 5.3)), from = n === ROWS.length - 1 ? w * 0.06 : 0;
    x += from;
    while (x < end - w * 0.04) { let L = w * (0.07 + 0.12 * hash(n * 31 + i * 7.1)); if (end - x - L < w * 0.08) L = end - x; const amp = h * 0.0065 * (0.5 + hash(n + i * 3)), f = Math.max(1, Math.round(L / (w * 0.035))), ph = hash(n * 3 + i) * 6;
      c.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24; c[k ? 'lineTo' : 'moveTo'](x + L * u, yy * h + amp * Math.sin(u * f * 2 * PI + ph)); } c.stroke(); x += L + w * 0.035; i++; }
  });
}
export function letterSheet(K, { light = null, w = SHEET.w, h = SHEET.h } = {}) {
  const Q = tools(K, light), { T, tex, mesh, paper, flat, group } = Q, g = group(), PX = 1500, cw = w * PX, ch = h * PX;
  const strip = (width, m, z, ro) => { const geo = new T.PlaneGeometry(width, 1); geo.translate(0, -0.5, 0); const o = mesh(g, geo, m, 0, 0, z); o.renderOrder = ro; return { o, uv: geo.attributes.uv }; };
  const face = strip(w, paper({ map: tex(cw, ch, (c, a, b) => {
    fibres(c, a, b, 2); const v = c.createRadialGradient(a / 2, b / 2, a * 0.3, a / 2, b / 2, b * 0.68); v.addColorStop(0, 'rgba(255,250,228,.25)'); v.addColorStop(1, 'rgba(140,100,45,.3)'); c.fillStyle = v; c.fillRect(0, 0, a, b);
    c.fillStyle = EDGE; c.fillRect(0, 0, a * 0.014, b); c.fillRect(a * 0.986, 0, a * 0.014, b); }) }), 0, 2);
  const back = strip(w, paper({ side: T.BackSide, map: tex(cw / 3, ch / 3, (c, a, b) => { fibres(c, a, b, 9); c.fillStyle = EDGE; c.fillRect(0, 0, a * 0.014, b); c.fillRect(a * 0.986, 0, a * 0.014, b); }) }), -0.001, 2);
  const inkOf = (rows) => tex(cw, ch, (c, a, b) => strokes(c, a, b, rows));
  const inkAll = strip(w, flat('#ffffff', { map: inkOf(ROWS), transparent: true, depthWrite: false }), 0.003, 5);
  // the one lit row: the rest of the page sinks a little, a gold band rises behind the line, its ink is printed again on top
  const shade = strip(w * 0.972, flat('#3a2206', { transparent: true, depthWrite: false, opacity: 0 }), 0.001, 3);
  const bh = h * 0.075, ry = -h * SHEET.litRow;
  const band = mesh(g, Q.plane(w * 0.93, bh), flat('#ffffff', { transparent: true, depthWrite: false, opacity: 0, map: tex(1024, 128, (c, a, b) => { const q = c.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#ffd45a'); q.addColorStop(0.5, '#fff1a8'); q.addColorStop(1, '#ffc22e'); c.fillStyle = q; c.beginPath(); c.roundRect(8, 8, a - 16, b - 16, 40); c.fill(); c.strokeStyle = '#d98a08'; c.lineWidth = 9; c.stroke(); }) }), 0, ry, 0.002);
  const rowInk = mesh(g, Q.plane(w, h), flat('#ffffff', { map: inkOf([SHEET.litRow]), transparent: true, depthWrite: false }), 0, -h / 2, 0.004);
  const halo = (W, H, col, z, ro) => { const o = mesh(g, Q.plane(W, H), flat(col, { map: Q.soft(), transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending }), 0, 0, z); o.renderOrder = ro; return o; };
  band.renderOrder = 4; rowInk.renderOrder = 6;
  const rowGlow = halo(w * 1.3, bh * 3.2, '#ffa51e', 0.006, 7), back1 = halo(1, 1, '#ffb53a', -0.06, 1);
  const top = makeRoll(Q, g, w + 0.035, 0.022), bot = makeRoll(Q, g, w + 0.035, 0.04), sl = seal(Q, bot.g, 0.044);
  return { obj: g, w, h, set(o = {}) {
    place(g, o); const k = clamp(o.open ?? 1), lit = clamp(o.lit ?? 0), gl = clamp(o.glow ?? 0), len = Math.max(0.0005, k * h);
    for (const p of [face, back, inkAll, shade]) { p.o.scale.y = len; p.uv.setY(2, 1 - k); p.uv.setY(3, 1 - k); p.uv.needsUpdate = true; p.o.visible = k > 0.004; }
    const seen = k * h > h * SHEET.litRow + bh * 0.6 ? lit : 0;
    shade.o.material.opacity = 0.3 * seen; band.material.opacity = 0.92 * seen; rowInk.material.opacity = seen; band.visible = rowInk.visible = seen > 0.01;
    rowGlow.position.set(0, ry, 0.006); rowGlow.material.opacity = 0.13 * seen; rowGlow.visible = seen > 0.01;
    top.g.visible = k > 0.03; top.g.position.set(0, 0, 0.004);
    const r = lerp(0.04, 0.024, k); bot.size(r); bot.g.position.set(0, -k * h - (k > 0.03 ? r * 0.5 : 0), 0.006); sl.visible = k <= 0.03;
    back1.position.set(0, -len / 2, -0.06); back1.scale.set(w * 2.2, len + h * 0.55, 1); back1.material.opacity = 0.6 * gl; back1.visible = gl > 0.01;
    return this; } };
}

// ---- card and tray ----------------------------------------------------------------------------------------------------------
export function card(K, { light = null } = {}) {
  const Q = tools(K, light), { tex, mesh, paper, group, plane } = Q, g = group(), w = 0.17, h = 0.105, U = 5000;
  const face = (front) => tex(w * U, h * U, (c, a, b) => {
    const shape = (m, r) => { c.beginPath(); c.roundRect(m, m, a - 2 * m, b - 2 * m, r); };
    shape(1, b * 0.11); c.fillStyle = EDGE; c.fill(); shape(b * 0.035, b * 0.085); const q = c.createLinearGradient(0, 0, a, b); q.addColorStop(0, '#3f8cf0'); q.addColorStop(0.55, '#1f5fc4'); q.addColorStop(1, '#123f8e'); c.fillStyle = q; c.fill(); c.save(); c.clip();
    if (front) { c.fillStyle = 'rgba(190,225,255,.55)'; c.beginPath(); c.moveTo(a * 0.6, 0); c.lineTo(a * 0.76, 0); c.lineTo(a * 0.52, b); c.lineTo(a * 0.36, b); c.fill(); c.fillStyle = 'rgba(190,225,255,.3)'; c.beginPath(); c.moveTo(a * 0.8, 0); c.lineTo(a * 0.85, 0); c.lineTo(a * 0.61, b); c.lineTo(a * 0.56, b); c.fill();
      const x = a * 0.1, y = b * 0.3, cw = a * 0.2, chh = b * 0.27; c.beginPath(); c.roundRect(x, y, cw, chh, chh * 0.2); const gg = c.createLinearGradient(x, y, x + cw, y + chh); gg.addColorStop(0, '#ffe79a'); gg.addColorStop(0.5, '#e8b23a'); gg.addColorStop(1, '#b98214'); c.fillStyle = gg; c.fill(); c.strokeStyle = '#5a3d06'; c.lineWidth = b * 0.014; c.stroke();
      c.beginPath(); for (const t of [0.33, 0.67]) { c.moveTo(x, y + chh * t); c.lineTo(x + cw * 0.34, y + chh * t); c.moveTo(x + cw * 0.66, y + chh * t); c.lineTo(x + cw, y + chh * t); } c.moveTo(x + cw * 0.34, y); c.lineTo(x + cw * 0.34, y + chh); c.moveTo(x + cw * 0.66, y); c.lineTo(x + cw * 0.66, y + chh); c.stroke();
    } else { c.fillStyle = '#121212'; c.fillRect(0, b * 0.14, a, b * 0.2); c.fillStyle = '#e9eef5'; c.fillRect(a * 0.08, b * 0.48, a * 0.62, b * 0.14); }
    c.restore(); });
  mesh(g, plane(w, h), paper({ map: face(true), alphaTest: 0.5 }), 0, 0, 0.002).castShadow = true;
  const b = mesh(g, plane(w, h), paper({ map: face(false), alphaTest: 0.5 }), 0, 0, -0.002); b.rotation.y = PI;
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
export function tray(K, { light = null } = {}) {
  const Q = tools(K, light), { T, tex, mesh, paper, box, rim, group, lam } = Q, g = group(), w = 0.3, d = 0.2;
  rim(box(g, w - 0.01, 0.01, d - 0.01, 0, 0.009, 0, lam('#3b2a21', 0.3)), 0.004);
  for (const s of [-1, 1]) { rim(box(g, w, 0.02, 0.016, 0, 0.018, s * (d / 2 - 0.008), lam('#56382a', 0.3)), 0.003); rim(box(g, 0.016, 0.02, d - 0.034, s * (w / 2 - 0.008), 0.018, 0, lam('#4a3024', 0.3)), 0.003); }
  const rw = 0.115, rd = 0.215, U = 4000, geo = new T.PlaneGeometry(rw, rd, 1, 16); geo.rotateX(-PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = 0.5 - p.getZ(i) / rd; p.setY(i, 0.02 * ss(0.62, 1, u) + 0.016 * ss(0.3, 0, u)); }   // both ends ride up over the rim
  const rec = mesh(g, geo, paper({ side: T.DoubleSide, alphaTest: 0.5, map: tex(rw * U, rd * U, (c, a, b) => {
    const t = b * 0.035; c.beginPath(); c.moveTo(4, 4); c.lineTo(a - 4, 4); c.lineTo(a - 4, b - t); for (let i = 9; i >= 0; i--) c.lineTo(4 + ((a - 8) * i) / 10, b - (i % 2 ? t * 0.1 + 4 : t)); c.closePath();
    c.fillStyle = '#fbfaf4'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = a * 0.022; c.lineJoin = 'round'; c.stroke();
    const bar = (x0, x1, y, th = 0.017, seed = 0) => { c.strokeStyle = '#2c2a2a'; c.lineCap = 'round'; c.lineWidth = b * th; let x = x0, i = 0; while (x < x1 - 4) { let L = a * (0.07 + 0.1 * hash(seed + i * 3.3)); if (x1 - x - L < a * 0.07) L = x1 - x; c.beginPath(); c.moveTo(a * 0 + x, y); c.lineTo(x + L, y); c.stroke(); x += L + a * 0.055; i++; } };
    bar(a * 0.28, a * 0.72, b * 0.1, 0.03, 2); bar(a * 0.34, a * 0.66, b * 0.155, 0.014, 5);
    c.setLineDash([a * 0.035, a * 0.03]); c.strokeStyle = '#6b6766'; c.lineWidth = b * 0.006; for (const y of [0.2, 0.69]) { c.beginPath(); c.moveTo(a * 0.1, b * y); c.lineTo(a * 0.9, b * y); c.stroke(); } c.setLineDash([]);
    for (let i = 0; i < 7; i++) { const y = b * (0.26 + i * 0.062); bar(a * 0.11, a * (0.45 + 0.17 * hash(i * 2.2)), y, 0.015, i * 11); bar(a * 0.76, a * 0.89, y, 0.015, i * 17); }
    bar(a * 0.11, a * 0.42, b * 0.765, 0.032, 71); bar(a * 0.66, a * 0.89, b * 0.765, 0.032, 77); bar(a * 0.25, a * 0.75, b * 0.87, 0.014, 90); }) }), -0.062, 0.022, 0.0);
  rec.rotation.y = 0.07; rec.castShadow = true;
  return { obj: g, set(o = {}) { place(g, o); rec.visible = !!(o.receipt ?? 1); return this; } };
}

// ---- sign post, pillar, chair ----------------------------------------------------------------------------------------------
export function signPost(K, { text = 'ANYWHERE ELSE', light = null } = {}) {
  const Q = tools(K, light), { T, tex, mesh, paper, box, rim, group, lam, flat } = Q, g = group(), W = 1.0, H = 0.34, TIP = 0.17, X = -0.1, Y = 1.11;
  // post: stacked slightly different lengths of timber, a capped top, stones round the foot
  ['#7a5433', '#6d4a2c', '#83603c', '#73502f'].forEach((c, i) => box(g, 0.1, 0.32, 0.1, 0, 0.16 + i * 0.32, -0.045, lam(c, 0.3)));
  rim(box(g, 0.13, 0.055, 0.13, 0, 1.3225, -0.045, lam('#4f341e', 0.3)), 0.005);
  for (const x of [-0.053, 0.053]) box(g, 0.008, 1.28, 0.105, x, 0.64, -0.045, flat(EDGE));
  [[-0.11, 0.05, 0.12], [0.1, 0.03, 0.1], [0.02, 0.09, 0.09], [-0.03, -0.14, 0.13], [0.13, -0.08, 0.08]].forEach(([x, z, s], i) => rim(box(g, s, s * 0.62, s * 0.85, x, s * 0.31, z - 0.02, lam(['#a89c88', '#948874', '#b7ab95'][i % 3], 0.3)), 0.004));
  const pts = [[-W / 2, 0], [-W / 2 + TIP, H / 2], [W / 2, H / 2], [W / 2 - 0.035, H / 6], [W / 2, -H / 6 + 0.02], [W / 2, -H / 2], [-W / 2 + TIP, -H / 2]];
  const sh = new T.Shape(); pts.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); sh.closePath();
  const slab = mesh(g, new T.ExtrudeGeometry(sh, { depth: 0.045, bevelEnabled: false }), lam('#6b4527', 0.32), X, Y, 0.008); slab.castShadow = slab.receiveShadow = true;
  const U = 1400, face = tex(W * U, H * U, (c, a, b) => {
    const P = pts.map(([x, y]) => [(x / W + 0.5) * a, (0.5 - y / H) * b]), path = () => { c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); };
    path(); c.fillStyle = '#f8ecc8'; c.fill(); c.save(); c.clip(); c.lineJoin = 'miter'; path(); c.strokeStyle = '#8a5a30'; c.lineWidth = b * 0.13; c.stroke(); path(); c.strokeStyle = EDGE; c.lineWidth = b * 0.04; c.stroke();
    c.restore(); c.fillStyle = '#1d1108'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const words = String(text).split(/[ \n]+/), lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : words;
    const cx = a * 0.545, max = a * 0.74; let fs = lines.length > 1 ? b * 0.41 : b * 0.55; c.font = `900 ${fs}px Arial`; const widest = Math.max(...lines.map((l) => c.measureText(l).width)); if (widest > max) fs *= max / widest; c.font = `900 ${fs}px Arial`;
    lines.forEach((l, i) => c.fillText(l, cx, b / 2 + (i - (lines.length - 1) / 2) * fs * 0.93 + fs * 0.36));
  });
  mesh(g, new T.ShapeGeometry(sh), lamFace(T, face, light), X, Y, 0.0545);
  const uvs = g.children[g.children.length - 1].geometry.attributes; for (let i = 0; i < uvs.position.count; i++) uvs.uv.setXY(i, uvs.position.getX(i) / W + 0.5, uvs.position.getY(i) / H + 0.5); uvs.uv.needsUpdate = true;
  const line = new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => new T.Vector3(X + x, Y + y, 0.056))), new T.LineBasicMaterial({ color: EDGE })); g.add(line);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** printed face that reads in day and dusk alike: unlit, a touch under paper white */
function lamFace(T, map, light) { const m = new T.MeshBasicMaterial({ map, fog: false }); if (light) m.color = light; else m.color.setScalar(0.82); return m; }

export function gatePillar(K) {
  const Q = tools(K), { T, box, rim, group, lam, flat } = Q, g = group(), w = 0.42, H = 2.4, tones = ['#c9bfa9', '#bfb49d', '#d3c9b4', '#b9ad95'], mats = tones.map((c) => lam(c, 0.3)), j = 0.012;
  rim(box(g, 0.5, 0.16, 0.5, 0, 0.08, 0, lam('#a3967f', 0.3)), 0.006);
  box(g, w - 2 * j, H - 0.3, w - 2 * j, 0, 0.16 + (H - 0.3) / 2, 0, lam('#837962', 0.3));
  const n = 9, ch = (H - 0.3) / n;
  for (let i = 0; i < n; i++) { const y = 0.16 + (i + 0.5) * ch, split = i % 2 ? [0.55, 0.45] : [0.42, 0.58], alongX = i % 2; let q = -w / 2;
    split.forEach((s, k) => { const L = s * w, m = mats[(i * 3 + k) % 4]; if (alongX) box(g, L - j, ch - j, w, q + L / 2, y, 0, m); else box(g, w, ch - j, L - j, 0, y, q + L / 2, m); q += L; }); }
  rim(box(g, 0.52, 0.09, 0.52, 0, H - 0.095, 0, lam('#d8cfba', 0.3)), 0.006); rim(box(g, 0.36, 0.05, 0.36, 0, H - 0.025, 0, lam('#c3b8a1', 0.3)), 0.005);
  for (const x of [-1, 1]) box(g, 0.012, H - 0.3, 0.012, x * (w / 2), 0.16 + (H - 0.3) / 2, w / 2, flat('#5d5443'));
  // ivy: leaves hanging from the cap down the front, thickest at the +x corner
  const N = 210, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: '#ffffff', emissive: new T.Color('#1d3410') }), N), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < N; i++) {
    const vine = i % 4, t = hash(i * 2.7), len = [1.35, 0.8, 0.5, 0.95][vine], vx = [0.17, 0.06, -0.14, 0.2][vine], y = H - 0.08 - t * len, sway = 0.05 * Math.sin(y * 7 + vine * 2), s = lerp(0.058, 0.03, t) * (0.7 + 0.6 * hash(i * 5.1));
    let x = vx + sway + (hash(i * 7.3) - 0.5) * 0.11 * (1 - 0.6 * t), z = w / 2 + 0.008 + 0.02 * hash(i * 3.3);
    if (vine === 3) { z = x - 0.02; x = w / 2 + 0.008 + 0.02 * hash(i * 3.3); } else x = Math.min(x, w / 2);
    if (y > H - 0.16) { if (vine === 3) x += 0.05; else z += 0.05; }
    o.position.set(x, y, z); o.rotation.set((hash(i) - 0.5) * 0.7, (vine === 3 ? PI / 2 : 0) + (hash(i * 9) - 0.5) * 0.9, hash(i * 4) * PI); o.scale.set(s, s, 0.014); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(['#4f8a32', '#3f7428', '#65a23c', '#35641f'][Math.floor(hash(i * 11.3) * 4)]));
  }
  im.castShadow = true; im.frustumCulled = false; g.add(im);
  return { obj: g, set(o2 = {}) { place(g, o2); return this; } };
}

export function woodChair(K) {
  const Q = tools(K), { T, box, rim, group, lam, mesh, outline } = Q, g = group(), body = group(g), wood = lam('#8a5a32', 0.3), dark = lam('#6b4224', 0.3), lite = lam('#a5713f', 0.3), red = lam('#a8342a', 0.32), gold = lam('#e0a53a', 0.38);
  const post = (x, z, h) => { rim(box(body, 0.036, h, 0.036, x, h / 2, z, wood), 0.0045); rim(box(body, 0.048, 0.022, 0.048, x, 0.045, z, dark), 0.004); rim(box(body, 0.048, 0.022, 0.048, x, 0.16, z, dark), 0.004); };
  for (const x of [-0.133, 0.133]) { post(x, 0.118, 0.205); post(x, -0.122, 0.55); rim(box(body, 0.05, 0.045, 0.05, x, 0.57, -0.122, gold), 0.004); box(body, 0.018, 0.018, 0.21, x, 0.095, 0, dark); }
  box(body, 0.25, 0.018, 0.018, 0, 0.095, 0.118, dark);
  rim(box(body, 0.32, 0.036, 0.3, 0, 0.215, 0, lite), 0.0045);
  rim(box(body, 0.27, 0.03, 0.245, 0, 0.246, 0.012, red), 0.004); box(body, 0.272, 0.008, 0.247, 0, 0.239, 0.012, gold);
  for (const x of [-0.13, 0.13]) rim(box(body, 0.022, 0.032, 0.022, x, 0.222, 0.155, gold), 0.003);
  rim(box(body, 0.32, 0.062, 0.03, 0, 0.51, -0.122, lite), 0.0045); rim(box(body, 0.23, 0.026, 0.02, 0, 0.335, -0.122, wood), 0.004);
  for (const s of [-1, 1]) { const b = rim(box(body, 0.02, 0.185, 0.014, 0, 0.415, -0.122, wood), 0.004); b.rotation.z = s * 0.72; }
  const boss = mesh(body, new T.CylinderGeometry(0.031, 0.031, 0.03, 16), gold, 0, 0.415, -0.122); boss.rotation.x = PI / 2; const ring = mesh(boss, new T.CylinderGeometry(0.036, 0.036, 0.024, 16), outline);
  ring.castShadow = false;
  return { obj: g, set(o = {}) { place(g, o); body.position.z = -0.25 * clamp(o.pull ?? 0); return this; } };
}

// ---- name plate, ink, light --------------------------------------------------------------------------------------------------
export function namePlate(K, { text = 'ONESIMUS', w = 0.46, h = 0.14, light = null } = {}) {
  const Q = tools(K, light), { tex, mesh, box, group, plane, flat, T } = Q, g = group(), U = 2400;
  box(g, w + 0.03, h + 0.03, 0.022, 0, 0, -0.012, flat(EDGE));
  const map = tex(w * U, h * U, (c, a, b) => {
    c.fillStyle = '#f9efd4'; c.fillRect(0, 0, a, b); c.strokeStyle = '#2a1a0d'; c.lineWidth = b * 0.045; c.strokeRect(b * 0.075, b * 0.075, a - b * 0.15, b * 0.85); c.fillStyle = '#1d1108'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    let fs = b * 0.63; c.font = `900 ${fs}px Arial`; const tw = c.measureText(text).width; if (tw > a * 0.84) fs *= (a * 0.84) / tw; c.font = `900 ${fs}px Arial`; c.fillText(text, a / 2, b / 2 + fs * 0.36); });
  mesh(g, plane(w, h), lamFace(T, map, light), 0, 0, 0.001);
  return { obj: g, set(o = {}) { const p = clamp(o.pop ?? 1); place(g, { ...o, s: (o.s ?? 1) * (p > 0 ? Math.max(0.02, outBack(p)) : 0) }); return this; } };
}

export function ink(K) {
  const Q = tools(K), { T, mesh, group, lam, flat, outline } = Q, g = group(), pot = group(g), pen = group();
  const profile = [[0.001, 0], [0.036, 0], [0.05, 0.014], [0.054, 0.038], [0.046, 0.062], [0.03, 0.072], [0.029, 0.08], [0.037, 0.087], [0.037, 0.092], [0.024, 0.092], [0.022, 0.078]].map(([x, y]) => new T.Vector2(x, y));
  const clay = mesh(pot, new T.LatheGeometry(profile, 28), lam('#a9552f', 0.3, { side: T.DoubleSide })); clay.castShadow = clay.receiveShadow = true;
  const hull = mesh(pot, clay.geometry, outline); hull.scale.set(1.09, 1.035, 1.09); hull.position.y = -0.0015;
  mesh(pot, new T.CylinderGeometry(0.0525, 0.0535, 0.011, 28, 1, true), lam('#2c1a12', 0.3), 0, 0.04, 0);
  mesh(pot, new T.TorusGeometry(0.031, 0.0045, 8, 28), lam('#2c1a12', 0.3), 0, 0.074, 0).rotation.x = PI / 2;
  const well = mesh(pot, new T.CircleGeometry(0.024, 24), flat('#06050a'), 0, 0.088, 0); well.rotation.x = -PI / 2;
  mesh(pot, new T.CircleGeometry(0.006, 10), flat('#8c93b8'), -0.008, 0.0885, -0.006).rotation.x = -PI / 2;
  // the reed: origin = the nib, it runs up +y
  const part = (geo, m, y, t = 0.0032, r = 0.0085) => { const o = mesh(pen, geo, m, 0, y, 0); if (t) { const h = mesh(o, geo, outline); h.scale.set(1 + t / r, 1.015, 1 + t / r); } return o; };
  part(new T.CylinderGeometry(0.0085, 0.0006, 0.04, 10), lam('#140d0a', 0.2), 0.02, 0.0022, 0.006);
  part(new T.CylinderGeometry(0.0085, 0.0085, 0.2, 10), lam('#dcbb72', 0.36), 0.14);
  for (const y of [0.1, 0.19]) part(new T.CylinderGeometry(0.0102, 0.0102, 0.007, 10), lam('#9a7636', 0.3), y, 0);
  K.stage.add(pen);
  return { obj: g, pen, set(o = {}) {
    place(g, o); const s = o.s ?? 1, show = (o.show ?? true) && s > 0.004; pen.visible = show; pen.scale.setScalar(Math.max(0.001, s));
    if (o.pen) { pen.position.set(...o.pen); pen.rotation.set(0, 0, -(o.tilt ?? 0.55)); }
    else { g.updateMatrix(); pen.position.set(-0.006, 0.055, 0.004).applyMatrix4(g.matrix); pen.quaternion.copy(g.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0.08, 0, -(o.tilt ?? 0.36)))); }
    return this; } };
}

export function lightPool(K, { r = 0.5 } = {}) {
  const Q = tools(K), { T, mesh, flat, group } = Q, g = group(), map = Q.soft();
  const layer = (rad, col, y, add) => { const geo = new T.CircleGeometry(rad, 48); geo.rotateX(-PI / 2); const o = mesh(g, geo, flat(col, { map, transparent: true, depthWrite: false, opacity: 0, blending: add ? T.AdditiveBlending : T.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2 }), 0, y, 0); o.renderOrder = add ? 2 : 1; return o; };
  const wash = layer(r * 1.15, '#ffa200', 0.008, false), core = layer(r * 0.85, '#ffb83c', 0.011, true);
  return { obj: g, set(o = {}) { place(g, o); const k = clamp(o.k ?? 1); wash.material.opacity = k; core.material.opacity = 0.62 * k; g.visible = g.visible && k > 0.005; return this; } };
}
