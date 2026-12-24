// @reel pool-five-porches
// props-bethesda-page.mjs: the parchment drawing of the pool, John's scroll, the five-sided pool model and the 1800s study. Proof: reels/pool-five-porches/_proof/page.
// name(K, o) -> { obj, set({...}) }. set() is a pure function of its arguments: pass every key you need on every frame. Units: stage metres, front = +z.
//   PAGE_CAM                      the lens for the parchment shot (any lens works: the sheet is pinned to the frame you pass in)
//   fit(view = TOP)               screen px (1080x1920) of the pool box as `view` sees it at roof height: { nw, ne, sw, se, mn, ms }
//   parchment(K, { view })        .set({ cam, box 0..1, line 0..1, gold 0..1, hand (default true), handOut 0..1, f, show })   cam = this frame's camera (needed)
//                                  box draws top, left, bottom, right; line = the middle stroke; the hand follows the tip and is gone when a stroke set is finished
//   hand(K)                       .set({ cam, at: [sx, sy] screen px of the pencil tip, out 0..1, lift 0..1, show })
//   johnPage(K)                   .set({ arches 0..5 (fraction = the next one popping), write 0..1, f, show })   fixed to JOHN_CAM; quillTip(write) = world point of the nib
//                                  polycarp: pos [-0.3, G + 1.06, -0.3], size 1.12, arm R a 58 b 42 fwd .4 front; his hand holds the reed at write ~0.45 (keep 0.4..0.5 while he writes)
//   pentagon(K)                   .set({ pos (table foot), s, k 0..1, spin (rad), wobble 0..1, duck (legs swum, e.g. f / 20), tilt (rad), f, show })
//   studyWall(K)                  .set({ pos (floor, middle), f, show })   5 m wide, 3.4 m high; stand the critics at z pos+0.6 or more
// The only words: JOHN 5:2 and FIVE PORCHES. Every other mark is a plain wavy stroke.
import { TOP, PLAN, G } from './set-bethesda-plan.js';
import { basis, proj, unproj, mpp } from '../voxel-chibi-perf/_hand.mjs';

const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-9)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const outBack = (k) => { const t = clamp(k) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const INK = '#160c07';

export const PAGE_CAM = { pos: [0, G + 1.2, 3], look: [0, G + 1.2, 0], fov: 43, roll: 0 };
export const JOHN_CAM = { pos: [0, G + 1.15, 3.5], look: [0, G + 1.15, 0], fov: 40, roll: 0 };
export function fit(view = TOP) {
  const B = PLAN.box, y = G + 2, mx = PLAN.centre[0], P = (x, z) => proj(view, [x, y, z]).slice(0, 2);
  return { nw: P(B.x0, B.z0), ne: P(B.x1, B.z0), sw: P(B.x0, B.z1), se: P(B.x1, B.z1), mn: P(mx, B.z0), ms: P(mx, B.z1) };
}

// ==== tools ==============================================================================================================================================
function tools(K) {
  const T = K.T;
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); draw?.(c.getContext('2d'), c.width, c.height); return c; };
  const texOf = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
  const tex = (w, h, draw) => texOf(canvas(w, h, draw));
  const basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o });
  const lam = (c, e = 0.3, o = {}) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, fog: false, ...o });
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const mesh = (par, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); par.add(o); return o; };
  const unit = new T.BoxGeometry(1, 1, 1), mats = new Map(), M = (c, e = 0.3) => { const k = c + e; if (!mats.has(k)) mats.set(k, lam(c, e)); return mats.get(k); };
  const hullM = basic(INK, { side: T.BackSide });
  /** outlined block: centre x y z, size w h d, colour; t = outline thickness (0 = none) */
  const block = (par, x, y, z, w, h, d, c, t = 0.006, e = 0.3) => { const o = mesh(par, unit, M(c, e), x, y, z); o.scale.set(w, h, d); o.castShadow = o.receiveShadow = true; if (t) { const k = new T.Mesh(unit, hullM); k.scale.set(1 + (2 * t) / w, 1 + (2 * t) / h, 1 + (2 * t) / d); o.add(k); } return o; };
  const soft = () => tex(256, 256, (x) => { const r = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [p, a] of [[0, 1], [0.3, 0.55], [0.65, 0.14], [1, 0]]) r.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = r; x.fillRect(0, 0, 256, 256); });
  let softT = null; const glow = (par, w, h, c, x, y, z, op = 0.5, add = true) => mesh(par, new T.PlaneGeometry(w, h), basic(c, { map: (softT ??= soft()), transparent: true, opacity: op, depthWrite: false, ...(add ? { blending: T.AdditiveBlending } : {}) }), x, y, z);
  /** instanced blocks without outline: list of [x, y, z, w, h, d, colour] */
  const inst = (par, L, e = 0.3) => { const m = new T.MeshLambertMaterial({ color: '#ffffff', fog: false }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${e.toFixed(3)};`); }; m.customProgramCacheKey = () => `bpage-inst-${e}`;
    const im = new T.InstancedMesh(unit, m, L.length), mx = new T.Matrix4(), col = new T.Color(); L.forEach(([X, Y, Z, w, h, d, c], i) => { mx.makeScale(w, h, d); mx.setPosition(X, Y, Z); im.setMatrixAt(i, mx); im.setColorAt(i, col.set(c)); }); im.frustumCulled = false; im.receiveShadow = true; par.add(im); return im; };
  /** pin a flat card to the lens: canvas pixel (0,0) of a `cw` x `ch` card lands on screen pixel (sx, sy) */
  const pin = (o, cam, sx, sy, cw, ch, d = 1.5, rot = 0) => { const { fw, r, u } = basis(cam), px = mpp(cam, d), c = Math.cos(rot), s = Math.sin(rot), mx = sx + (cw / 2) * c - (ch / 2) * s, my = sy + (cw / 2) * s + (ch / 2) * c;
    o.position.set(...unproj(cam, mx, my, d)); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...r), new T.Vector3(...u), new T.Vector3(...fw).negate())); o.rotateZ(-rot); o.scale.set(cw * px, ch * px, 1); };
  const card = (map, order) => { const m = mesh(K.stage, new T.PlaneGeometry(1, 1), basic('#ffffff', { map, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = order; m.frustumCulled = false; m.visible = false; return m; };
  return { T, canvas, texOf, tex, basic, lam, group, mesh, block, glow, inst, pin, card, M };
}
const place = (g, { pos, s = 1, ry = 0, show = true }) => { g.visible = show && s > 0.004; if (pos) g.position.set(...pos); g.rotation.set(0, ry, 0); g.scale.setScalar(Math.max(0.001, s)); };
function plateCanvas(x, w, h, text, { bg = '#1d100a', ink = '#ffe9b8', edge = '#e0a53a' } = {}) {
  x.fillStyle = INK; x.fillRect(0, 0, w, h); x.fillStyle = edge; x.fillRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); x.fillStyle = bg; x.fillRect(h * 0.11, h * 0.11, w - h * 0.22, h * 0.78);
  let fs = h * 0.62; x.font = `900 ${fs}px Arial`; const m = x.measureText(text).width; if (m > w * 0.86) fs *= (w * 0.86) / m; x.font = `900 ${fs}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(text, w / 2, h / 2 + fs * 0.05);
}

// ==== the pencil hand (screen space) =====================================================================================================================
const HAND = { w: 1100, h: 1500, tip: [60, 60], a: 56 * PI / 180 };
function drawHand(x) {
  const [tx, ty] = HAND.tip; x.translate(tx, ty); x.rotate(HAND.a); x.lineCap = x.lineJoin = 'round';   // +x = from the nib up the pencil
  const skin = '#24140e', hi = '#4a2e22';
  // shadow of the nib on the sheet
  x.fillStyle = 'rgba(60,30,10,.22)'; x.beginPath(); x.ellipse(60, 26, 70, 14, 0.2, 0, 7); x.fill();
  // pencil: lead, wood cone, yellow body, band, rubber
  const poly = (pts, c) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(); };
  poly([[62, -23], [300, -23], [300, 23], [62, 23]], '#f2a91f'); x.fillStyle = '#ffd25a'; x.fillRect(66, -15, 228, 13);
  poly([[0, 0], [64, -23], [64, 23]], '#e8bf8c'); poly([[0, 0], [23, -9], [23, 9]], '#2a201c');
  poly([[300, -25], [330, -25], [330, 25], [300, 25]], '#b9bcc4'); poly([[330, -23], [372, -18], [372, 18], [330, 23]], '#e8707a');
  // the arm behind the fist, then the sleeve (off frame at the far end)
  x.strokeStyle = skin; x.lineWidth = 62; x.beginPath(); x.moveTo(230, 46); x.quadraticCurveTo(400, 100, 620, 70); x.stroke();
  x.save(); x.translate(630, 70); x.rotate(-0.093);   // +x = up the sleeve
  const shape = (pts, c) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 9; x.stroke(); };
  shape([[100, -62], [1300, -100], [1300, 100], [100, 62]], '#6b4330'); x.strokeStyle = '#8a5a3e'; x.lineWidth = 24; x.beginPath(); x.moveTo(170, -34); x.lineTo(1290, -66); x.stroke();
  x.strokeStyle = '#472a1c'; x.lineWidth = 10; x.beginPath(); x.moveTo(190, 56); x.quadraticCurveTo(250, 14, 330, 6); x.moveTo(400, 66); x.quadraticCurveTo(450, 34, 520, 28); x.stroke();
  shape([[8, -48], [28, -60], [132, -78], [146, -66], [146, 66], [132, 78], [28, 60], [8, 48]], '#ecd9b0');
  x.strokeStyle = '#b99a68'; x.lineWidth = 8; x.beginPath(); x.moveTo(94, -68); x.quadraticCurveTo(108, 0, 94, 68); x.stroke(); x.restore();
  // mitten fist: palm under the pencil, thumb over it, two fingers curled in front
  const blob = (cx, cy, rx, ry, rot, c = skin) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); };
  blob(222, 46, 76, 58, 0.25); blob(150, 40, 46, 24, 0.55); blob(170, 62, 46, 24, 0.35); blob(196, -20, 62, 26, 0.22); blob(150, -22, 26, 21, 0.3);
  x.strokeStyle = hi; x.lineWidth = 9; x.beginPath(); x.moveTo(166, -34); x.quadraticCurveTo(210, -36, 244, -16); x.moveTo(206, 20); x.quadraticCurveTo(250, 24, 278, 52); x.stroke();
}
export function hand(K) {
  const Q = tools(K), m = Q.card(Q.tex(HAND.w, HAND.h, drawHand), 62);
  return { obj: m, set({ cam, at = [540, 960], out = 0, lift = 0, show = true } = {}) {
    m.visible = show && out < 0.999 && !!cam; if (!m.visible) return this; const k = out * out;
    Q.pin(m, cam, at[0] - HAND.tip[0] + 900 * k + 8 * lift, at[1] - HAND.tip[1] + 1500 * k - 22 * lift, HAND.w, HAND.h); return this; } };
}

// ==== the parchment ======================================================================================================================================
function drawWood(x, w, h) {
  for (let i = 0, X = 0; X < w; i++) { const pw = 150 + 90 * hash(i * 3.3); x.fillStyle = ['#2b170c', '#341c0f', '#26140a', '#3a2112'][i % 4]; x.fillRect(X, 0, pw, h); x.fillStyle = '#100803'; x.fillRect(X, 0, 7, h);
    for (let j = 0; j < 90; j++) { x.fillStyle = hash(i * 17 + j) > 0.5 ? 'rgba(150,90,45,.16)' : 'rgba(0,0,0,.22)'; x.fillRect(X + 10 + hash(j * 5.1 + i) * (pw - 26), hash(j * 2.7 + i * 9) * h, 6, 40 + 160 * hash(j + i * 3)); } X += pw; }
}
/** voxel-nibbled outline of the sheet */
function sheetPath(x, X0, Y0, X1, Y1) {
  const n = (i) => 6 * Math.floor(hash(i * 1.93 + 4) * 4); let i = 0; x.beginPath(); x.moveTo(X0 + n(i), Y0 + n(i + 1));
  const run = (from, to, f) => { for (let v = from; (to > from ? v < to : v > to); v += to > from ? 48 : -48) { const q = n(++i), v2 = to > from ? Math.min(to, v + 48) : Math.max(to, v - 48); x.lineTo(...f(v, q)); x.lineTo(...f(v2, q)); } };
  run(X0, X1, (v, q) => [v, Y0 + q]); run(Y0, Y1, (v, q) => [X1 - q * 0.6, v]); run(X1, X0, (v, q) => [v, Y1 - q]); run(Y1, Y0, (v, q) => [X0 + q * 0.6, v]); x.closePath();
}
function drawSheet(x, w, h) {
  drawWood(x, w, h);
  x.save(); x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 46; x.shadowOffsetX = 14; x.shadowOffsetY = 26; sheetPath(x, 12, 100, w - 12, 1600); x.fillStyle = '#f1dfb4'; x.fill(); x.restore();
  x.save(); sheetPath(x, 12, 100, w - 12, 1600); x.clip();
  for (let i = 0; i < 90; i++) { const X = hash(i * 3.1) * w, Y = 100 + hash(i * 5.3) * 1500, r = 40 + 150 * hash(i * 2.2), g = x.createRadialGradient(X, Y, 0, X, Y, r), c = i % 3 ? '166,116,58' : '255,248,222'; g.addColorStop(0, `rgba(${c},.17)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = hash(i * 3.7) > 0.5 ? 'rgba(120,78,34,.2)' : 'rgba(255,250,230,.35)'; x.fillRect(hash(i) * w, 100 + hash(i * 5.9) * 1500, 3 + 7 * hash(i * 2.9), 3); }
  x.lineJoin = 'round'; for (const [lw, a] of [[90, 0.1], [50, 0.14], [20, 0.3]]) { sheetPath(x, 12, 100, w - 12, 1600); x.strokeStyle = `rgba(116,70,26,${a})`; x.lineWidth = lw; x.stroke(); }
  x.restore(); sheetPath(x, 12, 100, w - 12, 1600); x.strokeStyle = '#6a421c'; x.lineWidth = 6; x.stroke();
  // soft side light from the left
  const l = x.createLinearGradient(0, 0, w, h * 0.55); l.addColorStop(0, 'rgba(255,226,160,.2)'); l.addColorStop(0.45, 'rgba(255,226,160,0)'); l.addColorStop(1, 'rgba(40,18,4,.32)'); x.fillStyle = l; x.fillRect(0, 0, w, h);
}
const OVER = 24, LIFT = 0.14;
/** the five strokes in drawing order, a little past each corner so they read as five separate lines */
function strokesOf(P) {
  const ext = (a, b, i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, N = 40, pts = [];
    for (let j = 0; j <= N; j++) { const u = j / N, d = -OVER + u * (L + 2 * OVER), w = 3 * Math.sin(u * PI) * Math.sin(u * 9 + i * 2.3); pts.push([a[0] + ux * d - uy * w, a[1] + uy * d + ux * w]); } return pts; };
  return [ext(P.nw, P.ne, 0), ext(P.nw, P.sw, 1), ext(P.sw, P.se, 2), ext(P.ne, P.se, 3), ext(P.mn, P.ms, 4)];
}
/** shares drawn of each stroke, plus the pencil tip and whether it is in the air */
function progress(S, box, line) {
  const k = [0, 1, 2, 3].map((i) => clamp((clamp(box) * 4 - i - LIFT) / (1 - LIFT))).concat(clamp((clamp(line) - LIFT) / (1 - LIFT)));
  const at = (i, u) => { const q = u * (S[i].length - 1), j = Math.min(S[i].length - 2, Math.floor(q)), t = q - j; return [lerp(S[i][j][0], S[i][j + 1][0], t), lerp(S[i][j][1], S[i][j + 1][1], t)]; };
  const i = line > 0 ? 4 : Math.min(3, Math.floor(clamp(box) * 4)), v = line > 0 ? clamp(line) : clamp(box) * 4 - i;
  let tip = at(i, k[i]), lift = 0;
  if (v < LIFT) { const a = i ? at(i - 1, 1) : [S[0][0][0] - 60, S[0][0][1] + 90], b = at(i, 0), u = ss(0, LIFT, v); tip = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; lift = Math.sin(PI * u); }
  return { k, tip, lift };
}
export function parchment(K, { view = TOP } = {}) {
  const Q = tools(K), P = fit(view), S = strokesOf(P), base = Q.canvas(1080, 1920, drawSheet), cv = Q.canvas(1080, 1920), x = cv.getContext('2d'), t = Q.texOf(cv), m = Q.card(t, 60), H = hand(K); let key = null;
  const trace = (i, u) => { const p = S[i], n = u * (p.length - 1), j = Math.floor(n); x.beginPath(); x.moveTo(...p[0]); for (let a = 1; a <= j; a++) x.lineTo(...p[a]); if (j < p.length - 1) x.lineTo(lerp(p[j][0], p[j + 1][0], n - j), lerp(p[j][1], p[j + 1][1], n - j)); x.stroke(); };
  const paint = (k, gold) => {
    x.drawImage(base, 0, 0); x.lineCap = x.lineJoin = 'round';
    if (gold > 0) { x.fillStyle = `rgba(70,34,8,${0.66 * gold})`; x.fillRect(0, 0, 1080, 1920); }   // the sheet dims so the gold can shine
    const on = [0, 1, 2, 3, 4].filter((i) => k[i] > 0.001), pass = (w, c, shadow = 0, sc = c, dx = 0, dy = 0) => { x.save(); x.translate(dx, dy); x.lineWidth = w; x.strokeStyle = c; x.shadowBlur = shadow; x.shadowColor = sc; for (const i of on) trace(i, k[i]); x.restore(); };
    pass(32, 'rgba(70,38,14,.25)', 0, '', 4, 6); pass(27, '#2b1c14'); pass(9, 'rgba(120,104,96,.55)', 0, '', -3, -3);
    for (const i of on) for (let j = 0; j < 150 * k[i]; j++) { const p = S[i], n = (j / 150) * (p.length - 1), a = Math.floor(n), u = n - a, b = Math.min(p.length - 1, a + 1); x.fillStyle = 'rgba(232,208,160,.5)'; x.fillRect(lerp(p[a][0], p[b][0], u) + (hash(i * 31 + j) - 0.5) * 18, lerp(p[a][1], p[b][1], u) + (hash(i * 57 + j * 3) - 0.5) * 18, 4, 4); }
    if (gold > 0) { x.save(); x.globalAlpha = gold; pass(46, '#d97a00', 40, '#ff9a00'); pass(38, '#3a1800'); pass(28, '#f2a200'); pass(10, '#ffd23e'); x.restore();
      for (let j = 0; j < 26; j++) { const i = j % 5, p = S[i][Math.floor(hash(j * 7.7) * (S[i].length - 1))], r = 7 + 14 * hash(j * 3.9), a = gold * k[i] * (0.4 + 0.6 * hash(j)); const X = p[0] + (hash(j * 2.1) - 0.5) * 80, Y = p[1] + (hash(j * 4.3) - 0.5) * 80; x.fillStyle = `rgba(255,246,190,${a})`; x.beginPath(); x.moveTo(X, Y - r); x.quadraticCurveTo(X, Y, X + r, Y); x.quadraticCurveTo(X, Y, X, Y + r); x.quadraticCurveTo(X, Y, X - r, Y); x.quadraticCurveTo(X, Y, X, Y - r); x.fill(); } }
    t.needsUpdate = true;
  };
  return { obj: m, hand: H, pts: P, set({ cam, box = 0, line = 0, gold = 0, hand: withHand = true, handOut, f = 0, show = true } = {}) {
    m.visible = show && !!cam; const pr = progress(S, box, line), drawing = (box > 0.001 && box < 0.999) || (line > 0.001 && line < 0.999);
    const out = handOut ?? (drawing ? 0 : 1); H.set({ cam, at: pr.tip, lift: pr.lift + 0.06 * Math.sin(f * 0.9), out, show: m.visible && withHand });
    if (!m.visible) return this; Q.pin(m, cam, 0, 0, 1080, 1920, 1.6);
    const g = Math.round(clamp(gold) * 60) / 60, q = `${pr.k.map((v) => v.toFixed(3)).join()}|${g}`; if (q !== key) { key = q; paint(pr.k, g); } return this; } };
}

// ==== John's scroll ======================================================================================================================================
const JD = 3.5, Y0 = G + 1.15, PX = (2 * Math.tan(PI / 9) * JD) / 1920;
/** world point that JOHN_CAM sees at screen (sx, sy), at depth z */
const at = (sx, sy, z = 0) => { const k = (JD - z) / JD; return [(sx - 540) * PX * k, Y0 + (960 - sy) * PX * k, z]; };
const LINE = { x0: 150, x1: 930, y: 772 };
const lineY = (u) => LINE.y + 9 * Math.sin(u * 38) * (hash(Math.floor(u * 13)) > 0.3 ? 1 : 0.25) + 5 * Math.sin(u * 91);
export const quillTip = (write) => { const u = clamp(write); return at(lerp(LINE.x0, LINE.x1, u), lineY(u), 0.05); };
export function johnPage(K) {
  const Q = tools(K), { T, group, mesh, basic, block, glow, inst, tex, canvas, texOf } = Q, g = group(), m = (v) => v * PX;
  const box = (sx, sy, z, w, h, d, c, t = 0.008, e = 0.3, par = g) => block(par, ...at(sx, sy, z), m(w), m(h), d, c, t, e);
  // wall of dark stone, a niche shelf with jars, an oil lamp
  const W = []; for (let r = 0; r < 17; r++) for (let i = -1; i < 9; i++) { const q = hash(r * 9.1 + i * 3.3), [X, Y] = at(i * 170 + (r % 2) * 85, r * 100 - 40, -0.75); W.push([X, Y, -0.75 - 0.03 * q, m(166) * 1.21, m(96) * 1.21, 0.1, ['#33415c', '#3a4a68', '#2d3a53', '#404f6b'][Math.floor(q * 4)]]); }
  inst(g, W, 0.22); mesh(g, new T.PlaneGeometry(8, 8), basic('#131a28'), 0, Y0, -0.9);
  glow(g, m(1300), m(1100), '#c98a45', ...at(560, 620, -0.66), 0.42);
  box(960, 612, -0.5, 230, 34, 0.22, '#5a3a22'); for (const [x, h, w, c] of [[900, 120, 66, '#a9603a'], [985, 86, 76, '#c58a52']]) { box(x, 595 - h / 2, -0.5, w, h, 0.12, c); box(x, 588 - h, -0.5, w * 0.5, 18, 0.08, c); }
  box(100, 640, -0.5, 200, 32, 0.22, '#5a3a22'); box(110, 602, -0.45, 120, 44, 0.12, '#b9763f'); box(166, 592, -0.45, 40, 22, 0.08, '#b9763f');
  const flame = [box(182, 556, -0.45, 24, 44, 0.03, '#ffb43a', 0, 1), box(182, 564, -0.43, 12, 24, 0.03, '#fff2b0', 0, 1)], halo = glow(g, m(430), m(430), '#ff9a30', ...at(182, 560, -0.4), 0.45);
  // slanted desk: top board and front, filling the foot of the frame
  box(540, 930, -0.13, 1100, 390, 0.08, '#6a4123', 0.01); box(540, 1150, 0.02, 1100, 60, 0.14, '#7c4e2a', 0.01); box(540, 1600, -0.06, 1100, 860, 0.08, '#4a2c18', 0);
  for (const x of [200, 540, 880]) box(x, 1420, 0.0, 250, 380, 0.03, '#56351d', 0.006, 0.25);
  // the sheet between two rollers
  const sheetW = 930, sheetH = 390, sy0 = 735, sh = canvas(sheetW * 2, sheetH * 2, (x, a, b) => {
    x.fillStyle = '#efdcae'; x.fillRect(0, 0, a, b); for (let i = 0; i < 60; i++) { const X = hash(i * 3.1) * a, Y = hash(i * 5.3) * b, r = 60 + 160 * hash(i * 2.2), q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, i % 3 ? 'rgba(168,118,56,.18)' : 'rgba(255,250,228,.25)'); q.addColorStop(1, 'rgba(168,118,56,0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    const e = x.createLinearGradient(0, 0, a, 0); e.addColorStop(0, 'rgba(90,52,18,.5)'); e.addColorStop(0.08, 'rgba(90,52,18,0)'); e.addColorStop(0.92, 'rgba(90,52,18,0)'); e.addColorStop(1, 'rgba(90,52,18,.5)'); x.fillStyle = e; x.fillRect(0, 0, a, b); x.strokeStyle = INK; x.lineWidth = 12; x.strokeRect(0, 0, a, b);
  });
  const st = texOf(sh); mesh(g, new T.PlaneGeometry(m(sheetW), m(sheetH)), basic('#e9e4da', { map: st }), ...at(540, sy0 + sheetH / 2, 0));
  for (const s of [-1, 1]) { const X = 540 + s * (sheetW / 2 + 12), cyl = (r, h, c, y) => { const o = mesh(g, new T.CylinderGeometry(m(r), m(r), m(h), 18), Q.lam(c, 0.3), ...at(X, y, 0.03)); const k = new T.Mesh(o.geometry, basic(INK, { side: T.BackSide })); k.scale.set(1.14, 1.012, 1.14); o.add(k); return o; };
    cyl(30, sheetH + 14, '#d3b274', sy0 + sheetH / 2); for (const y of [sy0 - 24, sy0 + sheetH + 14]) cyl(19, 38, '#7a4a26', y); }
  // the line of ink being written
  const inkC = canvas(sheetW * 2, 120), ix = inkC.getContext('2d'), it = texOf(inkC); let inkKey = null;
  mesh(g, new T.PlaneGeometry(m(sheetW), m(60)), basic('#ffffff', { map: it, transparent: true, depthWrite: false }), ...at(540, LINE.y, 0.004));
  const inkAt = (w) => { const q = Math.round(w * 400); if (q === inkKey) return; inkKey = q; ix.clearRect(0, 0, inkC.width, 120); ix.strokeStyle = '#1b0f08'; ix.lineWidth = 17; ix.lineCap = ix.lineJoin = 'round'; let pen = false; ix.beginPath();
    for (let i = 0; i <= q; i++) { const u = i / 400, X = (lerp(LINE.x0, LINE.x1, u) - (540 - sheetW / 2)) * 2, Y = 60 + (lineY(u) - LINE.y) * 2; if (i % 47 > 40) { pen = false; continue; } pen ? ix.lineTo(X, Y) : ix.moveTo(X, Y); pen = true; } ix.stroke(); it.needsUpdate = true; };
  // reed pen: nib at the group origin, shaft up and to the left (into his hand)
  const quill = group(g); { const L = 130; const sh2 = block(quill, 0, m(L / 2), 0, m(17), m(L), m(17), '#c9a25c', 0.005, 0.4); sh2.castShadow = false; block(quill, 0, m(14), 0, m(10), m(28), m(12), '#24140a', 0, 0.2); quill.rotation.z = -0.64; }
  // five little porches that stand up out of the scroll
  const arches = [0, 1, 2, 3, 4].map((i) => { const a = group(g); a.position.set(...at(540 + (i - 2) * 172, 1008, 0.07)); const b = (x, y, w, h, c, d = 40, t = 0.007, z = 0) => block(a, m(x), m(y), z, m(w), m(h), m(d), c, t, 0.34);
    b(0, 62, 90, 124, '#4a2c22', 14, 0, -m(18)); b(0, 7, 150, 16, '#c79a58'); for (const s of [-1, 1]) { b(s * 54, 68, 28, 106, '#f0d193'); b(s * 54, 112, 42, 16, '#ffe4ac', 50); b(s * 34, 128, 30, 18, '#e3bd7c'); }
    b(0, 141, 52, 18, '#ffe4ac'); b(0, 161, 148, 22, '#e3bd7c'); b(0, 182, 164, 20, '#c6532f', 54); b(0, 200, 116, 16, '#dd6b3c', 50); return a; });
  const flash = arches.map((a) => glow(g, m(260), m(260), '#ffd36a', a.position.x, a.position.y + m(100), 0.05, 0));
  // plates
  const plate = (text, sx, sy, w, h, o) => mesh(g, new T.PlaneGeometry(m(w), m(h)), basic('#ffffff', { map: tex(w * 3, h * 3, (x, a, b) => plateCanvas(x, a, b, text, o)) }), ...at(sx, sy, 0.1));
  plate('JOHN 5:2', 540, 250, 520, 132); plate('FIVE PORCHES', 540, 1070, 640, 92, { ink: '#e9d29c', edge: '#c6532f' });
  return { obj: g, arches, set({ arches: n = 0, write = 0.5, f = 0, show = true } = {}) {
    g.visible = show; inkAt(clamp(write)); quill.position.set(...quillTip(write)); quill.position.y += m(3) * Math.abs(Math.sin(f * 0.9));
    arches.forEach((a, i) => { const k = clamp(n - i), s = outBack(k); a.visible = k > 0.001; a.scale.set(Math.max(0.01, 0.92 * s * (1 + 0.2 * Math.sin(PI * k))), Math.max(0.01, s * (1 - 0.1 * Math.sin(PI * k))), Math.max(0.01, s)); flash[i].material.opacity = 0.8 * Math.sin(PI * clamp(k * 0.9 + (k >= 1 ? 1 : 0))) ** 2; });
    const fl = 1 + 0.08 * Math.sin(f * 0.71) + 0.05 * Math.sin(f * 1.37); flame[0].scale.y = m(44) * fl; halo.material.opacity = 0.45 * fl; return this; } };
}

// ==== the five-sided pool ================================================================================================================================
export function pentagon(K) {
  const Q = tools(K), { T, group, mesh, basic, lam, block, glow } = Q, g = group(), R = 0.4, RW = 0.245, TH = 0.5;
  const hull = (o, sx, sy) => { const k = new T.Mesh(o.geometry, basic(INK, { side: T.BackSide })); k.scale.set(sx, sy, sx); o.add(k); };
  const prism = (par, r, h, c, y, e = 0.3, t = 0.009) => { const o = mesh(par, new T.CylinderGeometry(r, r, h, 5, 1, false, PI), lam(c, e), 0, y, 0); if (t) hull(o, 1 + t / (r * 0.81), 1 + (2 * t) / h); return o; };
  // table: round top, turned leg, foot; a wedge that holds the model up to the room
  const cyl = (r, h, c, y) => { const o = mesh(g, new T.CylinderGeometry(r, r, h, 28), lam(c), 0, y, 0); hull(o, 1 + 0.008 / r, 1 + 0.016 / h); return o; };
  cyl(0.4, 0.05, '#8a5630', TH - 0.025); cyl(0.33, 0.04, '#6a3f22', TH - 0.07); cyl(0.07, TH - 0.1, '#5a351c', (TH - 0.1) / 2); cyl(0.11, 0.07, '#6a3f22', 0.18); cyl(0.25, 0.04, '#6a3f22', 0.02);
  const wedge = block(g, 0, TH + 0.1, -0.12, 0.3, 0.22, 0.1, '#5a351c');
  const tilt = group(g), model = group(tilt);
  prism(model, R + 0.035, 0.04, '#b9854a', -0.02); prism(model, R + 0.012, 0.035, '#efd39a', 0.016);
  prism(model, RW + 0.022, 0.016, '#7a5a38', 0.036, 0.3, 0); const water = prism(model, RW, 0.016, '#0fb6c4', 0.043, 0.6, 0);
  const V = (i, r) => { const a = PI + i * 0.4 * PI; return [r * Math.sin(a), r * Math.cos(a)]; };
  const rings = [0, 1, 2].map((i) => { const o = mesh(model, new T.RingGeometry(0.9, 1, 5, 1, PI / 2 ), basic('#c8fbff', { transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.053 + i * 0.001, 0); o.rotation.x = -PI / 2; return o; });
  for (let i = 0; i < 5; i++) {
    // one porch per side: rim stone, three columns, a terracotta roof; a gap at each corner so they count as five
    const a = PI + (i + 0.5) * 0.4 * PI, side = group(model); side.rotation.y = a;   // local +z points out of this side
    const inR = RW * Math.cos(PI / 5), outR = R * Math.cos(PI / 5), wid = 2 * (outR - 0.03) * Math.tan(PI / 5) - 0.05;
    block(side, 0, 0.056, inR + 0.008, 2 * inR * Math.tan(PI / 5) + 0.012, 0.028, 0.024, '#fff0c8', 0.004);
    for (const u of [-0.42, 0, 0.42]) { block(side, u * wid, 0.1, outR - 0.035, 0.022, 0.13, 0.022, '#fff0c8', 0.004); }
    block(side, 0, 0.176, outR - 0.038, wid, 0.026, 0.082, '#c6482a', 0.008, 0.36); block(side, 0, 0.198, outR - 0.038, wid * 0.9, 0.018, 0.04, '#e8683a', 0.005, 0.4);
  }
  const posts = [0, 1, 2, 3, 4].map((i) => { const [x, z] = V(i, R - 0.01); const b = block(model, x, 0.06, z, 0.045, 0.06, 0.045, '#fff0c8', 0.005); b.rotation.y = i * 0.4 * PI; return b; });
  // the duck
  const duck = group(model), body = group(duck); duck.scale.setScalar(1.4); block(body, 0, 0.028, 0, 0.066, 0.046, 0.092, '#ffd21e', 0.006, 0.5); block(body, 0, 0.05, -0.046, 0.04, 0.03, 0.026, '#ffd21e', 0.005, 0.5);
  block(body, 0, 0.074, 0.028, 0.052, 0.05, 0.05, '#ffdc3c', 0.006, 0.5); block(body, 0, 0.066, 0.066, 0.03, 0.016, 0.03, '#ff7a14', 0.004, 0.5); for (const s of [-1, 1]) block(body, s * 0.0265, 0.084, 0.04, 0.004, 0.014, 0.014, INK, 0, 0);
  const bonk = [0, 1, 2, 3].map(() => block(model, 0, 0, 0, 0.012, 0.012, 0.046, '#fff6b0', 0.003, 0.9));
  const shine = glow(g, 1.3, 1.1, '#ffd58a', 0, TH + 0.2, -0.3, 0.25);
  const ORDER = [0, 2, 4, 1, 3], corner = (n) => V(ORDER[((n % 5) + 5) % 5], RW - 0.1);
  return { obj: g, set({ pos, s = 1, k = 1, spin = 0, wobble = 0, duck: d = 0.5, tilt: tl = 0.62, f = 0, show = true } = {}) {
    place(g, { pos, s, show }); const up = outBack(k), squash = Math.sin(PI * clamp(k)) * 0.22, w = clamp(wobble);
    tilt.position.set(0, TH + 0.2 * Math.max(0.01, up), 0.0); tilt.rotation.set(tl * ss(0.2, 1, k) + 0.08 * w * Math.sin(f * 0.8), 0, 0.12 * w * Math.sin(f * 0.62));
    model.visible = wedge.visible = k > 0.01; model.rotation.y = spin; const sc = Math.max(0.01, up); model.scale.set(sc * (1 - squash * 0.5), sc * (1 + squash), sc * (1 - squash * 0.5)); shine.material.opacity = 0.25 * clamp(k);
    const n = Math.floor(d), u = d - n, a = corner(n), b = corner(n + 1), e = ss(0, 1, u) * 0.6 + u * 0.4, x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e), hit = Math.max(0, 1 - Math.min(u, 1 - u) / 0.14), rec = u < 0.5 ? hit : 0;
    duck.position.set(x, 0.05 + 0.006 * Math.sin(f * 0.5), z); duck.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + 0.18 * Math.sin(f * 0.7) * (1 - hit); body.scale.set(1 + 0.25 * hit, 1 - 0.22 * hit, 1 - 0.25 * hit); body.rotation.z = 0.25 * rec * Math.sin(u * 60);
    // stars at the corner it has just met (or is about to)
    const c = V(ORDER[(((u < 0.5 ? n : n + 1) % 5) + 5) % 5], RW - 0.1); bonk.forEach((m, i) => { const q = -1.2 + i * 0.8, r = 0.085 + 0.05 * (1 - hit); m.visible = hit > 0.15; m.position.set(c[0] + r * Math.sin(q), 0.16 + r * Math.cos(q), c[1]); m.rotation.set(0, 0, -q); m.rotateX(PI / 2); m.scale.setScalar(Math.max(0.001, hit)); m.scale.multiply(new T.Vector3(0.022, 0.022, 0.075)); });
    rings.forEach((o, i) => { const q = (((f / 36 + i / 3) % 1) + 1) % 1; o.position.x = 0; o.scale.setScalar(0.04 + (RW * 0.86 - 0.04) * q); o.material.opacity = 0.55 * (1 - q) * ss(0, 0.15, q); });
    water.material.emissiveIntensity = 0.6 + 0.06 * Math.sin(f * 0.19); posts.forEach((p, i) => (p.position.y = 0.06 + 0.012 * w * Math.max(0, Math.sin(f * 0.9 + i * 1.3)))); return this; } };
}

// ==== the study ==========================================================================================================================================
const BOOKS = ['#7a2f26', '#2f4a3a', '#27405f', '#8a5a26', '#5a2f4a', '#3b2b20', '#97702f', '#44546a'];
export function studyWall(K) {
  const Q = tools(K), { T, group, mesh, basic, block, glow, inst } = Q, g = group(), WOOD = '#4a2a17', TRIM = '#6b3f22';
  // layer 1 (z -0.75): two bookcases of 8 shelves, books leaning here and there
  const B = [], F = []; mesh(g, new T.PlaneGeometry(9, 7), basic('#1a100b'), 0, 1.6, -0.95);
  for (let r = 0; r < 10; r++) { const y = 0.02 + r * 0.34; F.push([0, y, -0.72, 5.2, 0.04, 0.26, TRIM]);
    for (let x = -2.55, i = 0; x < 2.5; i++) { const q = r * 31 + i * 7.7, w = 0.04 + 0.05 * hash(q), h = 0.19 + 0.1 * hash(q + 1), c = BOOKS[Math.floor(hash(q + 2) * BOOKS.length)];
      if (hash(q + 3) > 0.93) { for (let j = 0; j < 3; j++) B.push([x + 0.1, y + 0.04 + j * 0.045, -0.73, 0.18 - 0.02 * j, 0.042, 0.16, BOOKS[(j * 3 + i) % 8]]); x += 0.22; continue; }
      B.push([x + w / 2, y + 0.02 + h / 2, -0.74 - 0.03 * hash(q + 4), w * 0.92, h, 0.16, c]); if (hash(q + 5) > 0.4) B.push([x + w / 2, y + 0.02 + h * 0.76, -0.655 - 0.03 * hash(q + 4), w * 0.94, 0.016, 0.012, '#d0a24a']); x += w; } }
  for (const x of [-2.6, -0.86, 0.86, 2.6]) F.push([x, 1.6, -0.66, 0.11, 3.4, 0.14, WOOD], [x, 1.6, -0.585, 0.045, 3.4, 0.02, TRIM]);
  inst(g, B, 0.3); inst(g, F, 0.26);
  // layer 2 (z -0.45): a moulded rail, a framed map with no words, a globe, a wall lamp
  block(g, 0, 0.6, -0.5, 5.2, 0.09, 0.14, TRIM);
  const pic = group(g); pic.position.set(0, 1.7, -0.52); block(pic, 0, 0, 0, 0.62, 0.46, 0.05, '#c9963f'); block(pic, 0, 0.06, 0.03, 0.52, 0.24, 0.02, '#7fa9c4', 0, 0.3); block(pic, 0, -0.12, 0.03, 0.52, 0.12, 0.02, '#5d7a3c', 0, 0.3);
  for (const [x, y, w] of [[-0.14, -0.04, 0.22], [-0.14, 0.0, 0.12], [0.13, -0.045, 0.26], [0.13, -0.01, 0.17], [0.13, 0.025, 0.08]]) block(pic, x, y, 0.043, w, 0.036, 0.006, '#4c6640', 0, 0.3); block(pic, 0.15, 0.12, 0.043, 0.06, 0.06, 0.006, '#ffd98a', 0, 0.7);
  block(g, 0, 1.37, -0.56, 1.72, 0.06, 0.36, TRIM, 0.008); for (const cx of [-0.86, 0, 0.86]) { block(g, cx, 1.31, -0.55, 0.09, 0.07, 0.3, WOOD); block(g, cx, 1.25, -0.6, 0.075, 0.06, 0.2, WOOD); }   // the fourth shelf stands proud as a mantel, on brackets off the uprights
  // layer 3 (z -0.3): the desk with papers and the green lamp, a chair back, a stack on the floor
  const desk = group(g); desk.position.set(0, 0, -0.3);
  block(desk, 0, 0.42, 0, 2.3, 0.07, 0.42, '#7c4a28'); block(desk, 0, 0.3, 0.02, 2.16, 0.17, 0.36, WOOD); for (const x of [-1.02, 1.02]) block(desk, x, 0.11, 0.02, 0.14, 0.22, 0.34, WOOD); for (const x of [-0.6, 0, 0.6]) block(desk, x, 0.3, 0.21, 0.12, 0.028, 0.02, '#d0a24a', 0.003);
  for (const [x, ry, i] of [[-0.45, 0.3, 0], [-0.3, -0.2, 1], [0.34, 0.15, 2], [0.5, -0.35, 3]]) { const p = block(desk, x, 0.46 + i * 0.004, 0.04, 0.24, 0.006, 0.3, '#f1e3bd', 0.004, 0.35); p.rotation.y = ry; for (let j = -3; j <= 3; j++) block(p, 0, 0.6, j * 0.11, 0.62 + 0.2 * hash(i * 9 + j), 0.3, 0.025, '#5a4634', 0, 0.1); }
  const lamp = group(desk); lamp.position.set(-0.56, 1.4, -0.16); block(lamp, 0, 0.02, 0, 0.18, 0.04, 0.12, '#d0a24a'); block(lamp, 0, 0.17, 0, 0.03, 0.28, 0.03, '#d0a24a'); block(lamp, 0, 0.34, 0.02, 0.32, 0.09, 0.15, '#2f8a55', 0.008, 0.45); block(lamp, 0, 0.29, 0.02, 0.26, 0.02, 0.11, '#fff0b8', 0, 1);
  const halo = glow(desk, 0.9, 0.8, '#ffb85a', -0.56, 1.66, -0.05, 0.34);
  for (let j = 0; j < 4; j++) { const b = block(desk, 0.84, 0.482 + j * 0.052, 0, 0.24 - 0.02 * j, 0.048, 0.18, BOOKS[(j * 5) % 8]); b.rotation.y = 0.2 * (hash(j) - 0.5); }
  block(desk, 0.62, 0.5, 0.06, 0.06, 0.09, 0.06, '#1d2733'); const q = block(desk, 0.645, 0.61, 0.06, 0.018, 0.2, 0.012, '#efe6d0', 0.003, 0.4); q.rotation.z = -0.35;
  // plank floor to the lens (z -0.9 .. 6.1) and a rug under the table; unlit, the lamp light is painted in
  const FW = 8, FD = 7, Z0 = -0.9, U = 200, lay = (w, d, y, z, map, o = {}) => { const m = mesh(g, new T.PlaneGeometry(w, d), basic('#a89a92', { map, ...o }), 0, y, z); m.rotation.x = -PI / 2; return m; };
  const light = (x, w, h, cx, cz, rad) => { let q = x.createRadialGradient(cx, cz, 0, cx, cz, rad); q.addColorStop(0, 'rgba(255,184,96,.30)'); q.addColorStop(0.55, 'rgba(255,170,80,.08)'); q.addColorStop(1, 'rgba(10,4,0,.34)'); x.fillStyle = q; x.fillRect(0, 0, w, h); };
  lay(FW, FD, -0.006, Z0 + FD / 2, Q.tex(FW * U, FD * U, (x, w, h) => {
    for (let i = 0, X = 0; X < w; i++, X += 46) { x.fillStyle = ['#7a4a2a', '#6b3f23', '#83522e', '#72452a'][Math.floor(hash(i * 3.1) * 4)]; x.fillRect(X, 0, 46, h); x.fillStyle = '#2c180c'; x.fillRect(X, 0, 4, h);
      for (let Y = hash(i * 7.7) * 260; Y < h; Y += 300 + 120 * hash(i)) x.fillRect(X, Y, 46, 4);
      for (let j = 0; j < 26; j++) { x.fillStyle = hash(i * 13 + j) > 0.5 ? 'rgba(190,130,75,.20)' : 'rgba(40,20,8,.24)'; x.fillRect(X + 8 + 30 * hash(j * 2.3 + i), hash(j * 5.1 + i * 3) * h, 3, 30 + 90 * hash(j + i)); } }
    light(x, w, h, w / 2 - 80, (0.6 - Z0) * U, 500);
    const q = x.createLinearGradient(0, (0.9 - Z0) * U, 0, (3.6 - Z0) * U); q.addColorStop(0, 'rgba(12,5,2,0)'); q.addColorStop(1, 'rgba(12,5,2,.62)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }));
  const RW = 1.9, RD = 2.7, RZ = 1.35, V = 400;
  lay(RW, RD, -0.002, RZ, Q.tex(RW * V, RD * V, (x, w, h) => {
    const band = (m, c) => { x.fillStyle = c; x.fillRect(m, m, w - 2 * m, h - 2 * m); };
    for (let i = 0; i < w; i += 26) { x.fillStyle = '#d8bd8a'; x.fillRect(i + 7, 0, 10, 30); x.fillRect(i + 7, h - 30, 10, 30); }
    x.fillStyle = INK; x.fillRect(0, 24, w, h - 48); x.fillStyle = '#7e2a22'; x.fillRect(6, 30, w - 12, h - 60); band(48, '#d2a65a'); band(60, '#24405a'); band(122, '#d2a65a'); band(134, '#8d3127');
    const dia = (cx, cy, a, b, c) => { x.beginPath(); x.moveTo(cx, cy - b); x.lineTo(cx + a, cy); x.lineTo(cx, cy + b); x.lineTo(cx - a, cy); x.closePath(); x.fillStyle = c; x.fill(); };
    for (let X = 91; X < w - 60; X += 82.5) { dia(X, 91, 20, 24, '#e0b96a'); dia(X, h - 91, 20, 24, '#e0b96a'); } for (let Y = 173; Y < h - 140; Y += 82) { dia(91, Y, 24, 20, '#e0b96a'); dia(w - 91, Y, 24, 20, '#e0b96a'); }
    for (let Y = 195, j = 0; Y < h - 170; Y += 85, j++) for (let X = 195 + (j % 2) * 46; X < w - 170; X += 92) { dia(X, Y, 20, 24, '#a9492f'); dia(X, Y, 8, 10, '#d2a65a'); }
    for (const [a, c] of [[1, '#d2a65a'], [0.82, '#24405a'], [0.56, '#e0b96a'], [0.38, '#8d3127'], [0.17, '#d2a65a']]) dia(w / 2, h / 2, 250 * a, 390 * a, c);
    light(x, w, h, w / 2 - 80, h * 0.3, 620); const q = x.createLinearGradient(0, h * 0.2, 0, h); q.addColorStop(0, 'rgba(12,5,2,0)'); q.addColorStop(1, 'rgba(12,5,2,.66)'); x.fillStyle = q; x.fillRect(0, 24, w, h - 48); }, ), { transparent: true });
  glow(g, 2.6, 2.2, '#c8884a', 0, 1.15, -0.42, 0.22);
  return { obj: g, set({ pos = [0, G, 0], f = 0, show = true } = {}) { g.position.set(...pos); g.visible = show; halo.material.opacity = 0.34 + 0.025 * Math.sin(f * 0.43) + 0.015 * Math.sin(f * 1.1); return this; } };
}
