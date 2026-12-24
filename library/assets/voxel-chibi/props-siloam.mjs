// @reel fell-in-the-dark
// props-siloam.mjs: the props of `fell-in-the-dark` (sets: set-siloam*.js, core: set-siloam-core.js). Proof: reels/_fitd_props_proof.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { candle, candleTip, ... } from '../../../library/assets/voxel-chibi/props-siloam.mjs';
//   import { rigPoints } from '../../../library/assets/voxel-chibi/props-qumran.mjs';   // hand / head points on a lineup card
//   export async function extras(S, W) { const K = kit(S, W), cd = candle(K, { room: 'siloamTunnel' }); return (f, ps, c) => cd.set({ pos, f, cam: c }); }
// Contract: name(K, options) -> { obj, set({...}) }. set() is pure: call it every frame with everything. Chibi metres, floor y -0.8, water y -0.6.
// room (option of every lit prop) = a registered Siloam light room; default null = unlit. Glowing things are always unlit.
// cam = cam(f): give it to every flat prop so it turns to the lens (default faces +z).
//
//   candle      stub 0.1 + flame. pos = base of the wax (the hand point).   set({ pos, f, lit 0..1, lean rad (+ = flame to screen right), gutter 0..1, rz, rx, s, cam, show })
//               candleTip(pos, { rz, s }) -> world wick tip [x, y, z]  (mood candleAt = [x, tip[1] + 0.8, z])
//   candleSmoke hiss + curl.  set({ pos = where it went out, f = frames since (negative = nothing), size, cam })   lives 60 f
//   splash      cartoon crown + droplets.  set({ pos = impact point on the water, f = frames since impact, size 1, cam })   lives 30 f
//   foam        cartoon wave crest.  set({ pos = front centre on the water, f, w width across the lens, k 0..1 height, cam })
//   ring        ripples + white collar on the water, follows pos.  set({ pos = the figure's pos (y ignored), f, r 0.2, collar 0..1, ripples 0..1, since (frames since impact: one burst of rings), y })
//   drips       drops falling from the hair.  set({ pos = head centre (rp.head), f, k 0..1, w 0.3, floor = water y, cam })
//   handCard    big 2D hand, index pointing, pos = the FINGERTIP.  handCard(K, { skin, sleeve, side: 'left' | 'right' (frame side the arm comes from), rig: true = the cast's bare black arm, rim = outline colour in the dark, from = canvas px where the arm starts (950 = a hand only) })
//               set({ pos, rz (turns about the tip), ry, s (1 = cuff to tip 0.3 m), show })   two of them, one per side, meet at one pos
//   rubble      wet loose stones.  set({ pos = centre on the floor, roll 0..1 (the one stone tips off and rolls to +x), show })
//   pick        short bronze pick.  set({ pos = the grip (hand point), swing rad (0 = level, + = raised), dir 1 (strikes +x) | -1, s })   pickTip(pos, { swing, dir, s })
//   oilLamp     small clay lamp.  set({ pos = base, ry, f, lit 0..1, s })   lampFlame(pos, { ry, s })
//   echo        gold sound arcs.  set({ pos = the mouth they come from, k 0..1 travel (outside = hidden), dir 1 (+x) | -1, s, cam })
//   burstRock   rock chunks + gold dust.  set({ pos = centre of the plug, f = frames since the hit (negative = hidden), size 1, floor, cam, back: true = chunks only fly away from the lens })
//   mapSheet    paper map 0.8 x 0.46.  set({ pos = centre, ry, rz, f (slight flutter), s, show })
//   phoneLight  phone with lamp.  set({ pos = the hand, aim: [x, y, z] direction of the beam, k 0..1, s, cam })
//   plate       sign on a solid board.  plate(K, { bg, ink }).set({ pos = centre, text ('\n' splits), w 0.8, k 0..1 pop, cam, show })
import { litMaterial, WATER, G, clamp, lerp, ss, hash, pick as choose } from './set-siloam-core.js';

const PI = Math.PI, TAU = PI * 2, INK = '#0a0c12';
const group = (K) => { const g = new K.T.Group(); K.stage.add(g); return g; };
const unlit = (T, o = {}) => new T.MeshBasicMaterial({ fog: false, ...o });
const mat = (T, room, o = {}) => (room ? litMaterial(T, room, o) : unlit(T, o));
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
/** yaw / pitch that turn a flat card at p to the lens */
const facing = (cam, p) => { if (!cam) return [0, 0]; const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz)]; };
const face = (o, cam, p) => { const [x, y] = facing(cam, p); o.rotation.set(x, y, 0, 'YXZ'); };
const toLens = (cam, p, d) => { if (!cam) return [p[0], p[1], p[2] + d]; const x = cam.pos[0] - p[0], z = cam.pos[2] - p[2], l = Math.hypot(x, z) || 1; return [p[0] + (x / l) * d, p[1], p[2] + (z / l) * d]; };

/** face shading baked into vertex colours, so unlit solids still read as solids */
function shaded(T, geo) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const n = g.attributes.normal, col = [];
  for (let i = 0; i < n.count; i++) { const q = clamp(0.82 + 0.2 * n.getY(i) + 0.06 * n.getZ(i) - 0.14 * n.getX(i), 0.55, 1.05); col.push(q, q, q); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
/** one solid with a black hull outline. size = [sx, sy, sz] applied to a unit geometry */
function solid(T, par, room, geo, color, { pos = [0, 0, 0], size = [1, 1, 1], rot = [0, 0, 0], line = 0.007 } = {}) {
  const m = new T.Mesh(shaded(T, geo), mat(T, room, { color, vertexColors: true })); m.position.set(...pos); m.scale.set(...size); m.rotation.set(...rot); par.add(m);
  if (line) { geo.computeBoundingBox(); const b = geo.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], c = [(b.max.x + b.min.x) / 2, (b.max.y + b.min.y) / 2, (b.max.z + b.min.z) / 2], k = size.map((v, i) => (v * d[i] + line * 2) / (v * d[i]));
    const h = new T.Mesh(geo.clone().translate(-c[0], -c[1], -c[2]).scale(...k).translate(...c), unlit(T, { color: INK, side: T.BackSide })); h.position.copy(m.position); h.scale.copy(m.scale); h.rotation.copy(m.rotation); par.add(h); }
  return m;
}
/** a painted flat card: world size w x h, canvas cw x ch. paint(fn) redraws. */
function card(T, par, { w, h, cw, ch, room = null, add = false, depthWrite = false, alphaTest = 0.02, order = 4 }) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const o = { map: tex, transparent: true, depthWrite, alphaTest, side: T.DoubleSide, ...(add ? { blending: T.AdditiveBlending } : {}) };
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), add ? unlit(T, o) : mat(T, room, o)); mesh.renderOrder = order; mesh.frustumCulled = false; par.add(mesh);
  return { mesh, c, tex, cw, ch, paint(fn) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.lineCap = 'round'; c.lineJoin = 'round'; fn(c, cw, ch); tex.needsUpdate = true; return this; } };
}
const softCache = new WeakMap();
function soft(T) { let t = softCache.get(T); if (t) return t; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); t = new T.CanvasTexture(cv); softCache.set(T, t); return t; }
const glow = (T, par, color, order = 6) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft(T), color, transparent: true, depthWrite: false, fog: false, opacity: 0, blending: T.AdditiveBlending })); s.renderOrder = order; par.add(s); return s; };
/** fill a path, then draw its black line */
const inked = (c, fill, lw, path, line = INK) => { c.beginPath(); path(c); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
const dropPath = (x, y, r, a = 0) => (c) => { const P = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; c.moveTo(...P(0, -2.3 * r)); c.quadraticCurveTo(...P(0.25 * r, -1.2 * r), ...P(r, -0.15 * r)); c.bezierCurveTo(...P(1.25 * r, 1.25 * r), ...P(-1.25 * r, 1.25 * r), ...P(-r, -0.15 * r)); c.quadraticCurveTo(...P(-0.25 * r, -1.2 * r), ...P(0, -2.3 * r)); };

// ---- flame (cartoon teardrop + halo), shared by candle and oil lamp ------------------------------------------------------------
function flame(K, par, h) {
  const T = K.T, k = card(T, par, { w: h * 0.72, h, cw: 144, ch: 200, order: 7 }); k.mesh.geometry.translate(0, h * 0.42, 0); k.mesh.material = unlit(T, { map: k.tex, transparent: true, depthWrite: false, side: T.DoubleSide });
  k.paint((c) => { const tear = (col, w, top, bot, lw) => inked(c, col, lw, () => { c.moveTo(72, top); c.bezierCurveTo(72 + w * 0.35, top + 50, 72 + w, bot - 68, 72 + w * 0.86, bot - 32); c.bezierCurveTo(72 + w * 0.62, bot + 6, 72 - w * 0.62, bot + 6, 72 - w * 0.86, bot - 32); c.bezierCurveTo(72 - w, bot - 68, 72 - w * 0.35, top + 50, 72, top); });
    tear('#ff8a12', 56, 8, 190, 0); tear('#ffc93a', 40, 52, 184, 0); tear('#fff6c8', 20, 106, 178, 0); });
  const halo = glow(T, par, '#ffa230'), core = glow(T, par, '#ffd878');
  return { set({ at, f = 0, lit = 1, lean = 0, gutter = 0, cam, s = 1 }) {
    const n = (a) => Math.sin(f * a) * 0.5 + Math.sin(f * a * 2.3 + 1.7) * 0.3, on = lit > 0.01, g = clamp(gutter), fl = 1 + 0.08 * n(0.9) + g * 0.55 * n(2.1), sz = lit * (1 - 0.62 * g) * s;
    k.mesh.visible = halo.visible = core.visible = on; if (!on) return; k.mesh.position.set(...at); face(k.mesh, cam, at); k.mesh.rotateZ(-lean - 0.06 * n(0.6) - g * 0.5 * n(1.3)); k.mesh.scale.set(Math.max(0.001, sz * (1 + 0.25 * g)), Math.max(0.001, sz * fl), 1);
    const m = [at[0] + Math.sin(lean) * h * 0.4 * sz, at[1] + h * 0.35 * sz, at[2]]; halo.position.set(...m); core.position.set(...m); halo.scale.setScalar(h * 5.2 * s * (0.6 + 0.4 * lit) * (1 - 0.4 * g)); halo.material.opacity = 0.34 * lit * (1 - 0.6 * g) * (1 + 0.1 * n(1.4)); core.scale.setScalar(h * 1.7 * sz); core.material.opacity = 0.34 * lit * (1 - 0.5 * g); } };
}

// ---- candle stub -------------------------------------------------------------------------------------------------------------
const WICK = 0.118;
export const candleTip = (pos, { rz = 0, s = 1 } = {}) => [pos[0] - Math.sin(rz) * WICK * s, pos[1] + Math.cos(rz) * WICK * s, pos[2]];
export function candle(K, { room = null } = {}) {
  const T = K.T, g = group(K), fg = group(K), cyl = (rt, rb, h) => new T.CylinderGeometry(rt, rb, h, 20), ball = () => new T.SphereGeometry(1, 12, 10);
  solid(T, g, room, cyl(0.027, 0.03, 0.094), '#f4e6c2', { pos: [0, 0.047, 0] });
  solid(T, g, room, cyl(0.031, 0.029, 0.012), '#fff5da', { pos: [0, 0.096, 0], line: 0.006 });
  for (const [x, y, h] of [[-0.021, 0.074, 0.02], [0.014, 0.084, 0.012]]) { solid(T, g, room, cyl(0.007, 0.007, h), '#fff5da', { pos: [x, y, 0.025], line: 0 }); solid(T, g, room, ball(), '#fff5da', { pos: [x, y - h / 2, 0.026], size: [0.009, 0.01, 0.008], line: 0 }); }
  solid(T, g, room, cyl(0.0035, 0.0035, 0.02), '#2a1c12', { pos: [0, 0.11, 0], line: 0 });
  const fl = flame(K, fg, 0.11);
  return { obj: g, set(o = {}) { const on = place(g, o); fg.visible = on; fl.set({ at: candleTip(o.pos ?? g.position.toArray(), o), f: o.f, lit: o.lit ?? 1, lean: o.lean, gutter: o.gutter, cam: o.cam, s: o.s ?? 1 }); return this; } };
}

// ---- hiss + smoke curl -------------------------------------------------------------------------------------------------------
export function candleSmoke(K, { room = null } = {}) {
  const T = K.T, g = group(K), H = 0.56, k = card(T, g, { w: 0.34, h: H, cw: 272, ch: 448, room, order: 6 }); k.mesh.geometry.translate(0, H / 2 - 0.03, 0);
  return { obj: g, set(o = {}) {
    const f = o.f ?? -1, on = f >= 0 && f < 60 && (o.show ?? true), p = o.pos ?? [0, 0, 0]; g.visible = on; if (!on) return this; k.mesh.position.set(...p); face(k.mesh, o.cam, p); k.mesh.scale.setScalar(o.size ?? 1);
    k.paint((c) => { const top = ss(0, 24, f), from = ss(24, 58, f), fade = 1 - ss(38, 60, f), pt = (t) => [136 + Math.sin(t * 11 - f * 0.16) * (10 + 62 * t), 424 - 396 * t];
      c.globalAlpha = fade; for (const [col, extra] of [[INK, 9], ['#cfe0f5', 0]]) for (let i = 0; i < 60; i++) { const a = lerp(from, top, i / 60), b = lerp(from, top, (i + 1) / 60); if (b <= a) continue; c.strokeStyle = col; c.lineWidth = 8 + 26 * a + extra; c.beginPath(); c.moveTo(...pt(a)); c.lineTo(...pt(b)); c.stroke(); }
      for (let i = 0; i < 4; i++) { const t = clamp((f - 8 - i * 6) / 40); if (t <= 0 || t >= 1) continue; const [x, y] = pt(t); inked(c, '#dde9fa', 5, () => c.arc(x + (i % 2 ? 34 : -30), y, (10 + 5 * i) * (1 - 0.6 * t), 0, TAU)); }
      if (f < 12) { c.globalAlpha = 1 - ss(7, 12, f); c.strokeStyle = '#ffffff'; c.lineWidth = 9; for (const a of [-2.75, -2.2, -0.95, -0.4]) { const r = 40 + f * 5; c.beginPath(); c.moveTo(136 + Math.cos(a) * r, 424 + Math.sin(a) * r); c.lineTo(136 + Math.cos(a) * (r + 40), 424 + Math.sin(a) * (r + 40)); c.stroke(); } } });
    return this; } };
}

// ---- splash: crown (back + front card) and droplets --------------------------------------------------------------------------
export function splash(K, { room = null, gain = 1 } = {}) {
  const T = K.T, g = group(K), mk = (order) => { const k = card(T, g, { w: 1.6, h: 1.2, cw: 640, ch: 480, room, order }); k.mesh.geometry.translate(0, 0.6 - 0.1, 0); k.mesh.material.color.setScalar(gain); return k; }, back = mk(3), front = mk(6);
  const crown = (c, f, front) => {
    const rise = 1 - (1 - clamp(f / 8)) ** 3, fall = ss(9, 27, f), H = (front ? 130 : 300) * rise * (1 - fall), R = 80 + (front ? 90 : 120) * rise + 40 * fall, base = 440, n = front ? 5 : 6, edge = '#123e6e';
    c.lineJoin = 'round';
    if (H > 4) { const P = [];
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, h = H * (0.66 + 0.34 * hash(i * 3.7 + (front ? 9 : 0))) * (front ? 0.6 + 0.4 * Math.abs(u) : 1), bx = 320 + R * u * 0.85; P.push({ u, h, bx, tx: 320 + R * u * (1.4 + 0.3 * fall), ty: base - h, w: (R / n) * 1.15, r: 10 + 9 * hash(i * 1.9) }); }
      const petals = (col, extra) => { for (const q of P) { const a = Math.atan2(q.ty - (base - q.h * 0.75), q.tx - (q.bx + (q.tx - q.bx) * 0.3)), nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9;
          inked(c, col, extra, () => { c.moveTo(q.bx - q.w, base - 6); c.quadraticCurveTo(q.bx + (q.tx - q.bx) * 0.05 - 4, base - q.h * 0.8, q.tx - nx, q.ty - ny); c.lineTo(q.tx + nx, q.ty + ny); c.quadraticCurveTo(q.bx + (q.tx - q.bx) * 0.3 + 4, base - q.h * 0.62, q.bx + q.w, base - 6); c.closePath(); }, edge);
          inked(c, col, extra, () => c.arc(q.tx, q.ty, q.r, 0, TAU), edge); } };
      const bowl = (col, extra) => inked(c, col, extra, () => { c.moveTo(320 - R, base); c.quadraticCurveTo(320 - R * 0.9, base - H * 0.28, 320 - R * 0.5, base - H * 0.2); c.quadraticCurveTo(320, base - H * 0.36, 320 + R * 0.5, base - H * 0.2); c.quadraticCurveTo(320 + R * 0.9, base - H * 0.28, 320 + R, base); c.quadraticCurveTo(320, base + 36, 320 - R, base); c.closePath(); }, edge);
      const col = front ? '#e4f5ff' : '#93cdf2'; c.strokeStyle = edge; petals(col, 16); bowl(col, 16); petals(col, 0); bowl(col, 0);
      if (H > 30) { c.strokeStyle = '#ffffff'; c.lineWidth = 11; for (const k of [-0.5, 0.45]) { c.beginPath(); c.moveTo(320 + R * k, base - 4); c.quadraticCurveTo(320 + R * k * 1.15, base - H * 0.3, 320 + R * k * 1.5, base - H * 0.42); c.stroke(); } } }
    const t = f / 30; for (let i = 0; i < (front ? 5 : 11); i++) { const q = i + (front ? 40 : 0), vx = (hash(q * 5.3) - 0.5) * 640, vy = 480 + 520 * hash(q * 7.1), x = 320 + vx * t * 0.9, y = base - 60 - vy * t + 760 * t * t, r = (7 + 10 * hash(q * 2.9)) * (1 - ss(20, 30, f)); if (r > 1 && y < base) inked(c, i % 3 ? '#bfe6ff' : '#ffffff', 6, dropPath(x, y, r, Math.atan2(vx, vy - 1520 * t)), edge); }
  };
  return { obj: g, set(o = {}) {
    const f = o.f ?? -1, on = f >= 0 && f < 30 && (o.show ?? true), p = o.pos ?? [0, G + WATER, 0]; g.visible = on; if (!on) return this;
    for (const [k, d, isF] of [[back, -0.12, false], [front, 0.16, true]]) { const q = toLens(o.cam, p, d * (o.size ?? 1)); k.mesh.position.set(...q); k.mesh.rotation.set(0, facing(o.cam, q)[1], 0); k.mesh.scale.setScalar(o.size ?? 1); k.paint((c) => crown(c, f + 1, isF)); }
    return this; } };
}

// ---- foam crest --------------------------------------------------------------------------------------------------------------
export function foam(K, { room = null, gain = 1 } = {}) {
  const T = K.T, g = group(K), mk = (order) => { const k = card(T, g, { w: 1.1, h: 0.3, cw: 880, ch: 240, room, order }); k.mesh.geometry.translate(0, 0.12, 0); k.mesh.material.color.setScalar(gain); return k; }, back = mk(4), front = mk(5);
  const crest = (c, f, isF) => {
    const n = isF ? 9 : 7, H = isF ? 74 : 128, base = 210, edge = '#123e6e', P = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = 40 + 800 * u, env = Math.sin(PI * (0.08 + 0.84 * u)) ** 0.5; P.push([x, base - H * env * (0.72 + 0.28 * Math.sin(f * 0.35 + i * 2.1 + (isF ? 2 : 0)))]); }
    inked(c, isF ? '#f4fbff' : '#8fcbf0', 9, () => { c.moveTo(14, base); c.lineTo(...P[0]); for (let i = 1; i <= n; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; c.bezierCurveTo(ax + 16, ay - 44, bx - 8, by - 50, bx, by); } c.lineTo(866, base); c.quadraticCurveTo(440, base + 34, 14, base); }, edge);
    if (isF) { c.strokeStyle = '#8fcbf0'; c.lineWidth = 9; for (let i = 1; i < n; i += 2) { c.beginPath(); c.arc(P[i][0], (P[i][1] + base) / 2 + 6, 20, 0.3, PI * 1.25); c.stroke(); } }
    else for (let i = 0; i < 9; i++) { const t = (((f / 14 + hash(i * 3.3)) % 1) + 1) % 1, x = 70 + 740 * hash(i * 7.1) + 30 * t, y = base - H - 20 - 70 * Math.sin(PI * t), r = 8 + 9 * hash(i); if (y > 14) inked(c, '#ffffff', 5, () => c.arc(x, y, r * (1 - 0.6 * t), 0, TAU), edge); }
  };
  return { obj: g, set(o = {}) {
    const f = o.f ?? 0, k = o.k ?? 1, on = (o.show ?? true) && k > 0.01, p = o.pos ?? [0, G + WATER, 0], w = (o.w ?? 1) / 1.02; g.visible = on; if (!on) return this;
    for (const [cd, d, isF] of [[back, -0.06, false], [front, 0.05, true]]) { const q = toLens(o.cam, p, d); cd.mesh.position.set(...q); cd.mesh.rotation.set(0, facing(o.cam, q)[1], 0); cd.mesh.scale.set(w, k, 1); cd.paint((c) => crest(c, f, isF)); }
    return this; } };
}

// ---- ripples + waterline collar ----------------------------------------------------------------------------------------------
export function ring(K, { room = null, gain = 1 } = {}) {
  const T = K.T, g = group(K), W = 2, k = card(T, g, { w: W, h: W, cw: 768, ch: 768, room, order: 3 }); k.mesh.rotation.x = -PI / 2; k.mesh.material.color.setScalar(gain); k.mesh.material.polygonOffset = true; k.mesh.material.polygonOffsetFactor = -3;
  return { obj: g, set(o = {}) {
    const p = o.pos ?? [0, G, 0], f = o.f ?? 0, r = o.r ?? 0.2, col = o.collar ?? 1, rip = o.ripples ?? 1, px = 768 / W; g.visible = o.show ?? true; if (!g.visible) return this; g.position.set(p[0], o.y ?? G + WATER + 0.006, p[2]);
    k.paint((c) => { const wob = (R, amp, ph) => { c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, q = R * px * (1 + amp * Math.sin(a * 5 + ph) + amp * 0.6 * Math.sin(a * 9 - ph * 1.4)); c[i ? 'lineTo' : 'moveTo'](384 + Math.cos(a) * q, 384 + Math.sin(a) * q * 0.82); } c.closePath(); };
      for (let i = 0; i < 3; i++) { const burst = o.since != null, t = burst ? (o.since - i * 6) / 34 : (((f / 42 + i / 3) % 1) + 1) % 1; if (rip <= 0 || t < 0 || t >= 1) continue; const R = r * (1.15 + (burst ? 3.2 : 2) * t); c.globalAlpha = clamp(rip) * (1 - t) ** 1.1; wob(R, 0.02, f * 0.1 + i); c.strokeStyle = '#cfeaff'; c.lineWidth = 11 * (1 - 0.6 * t); c.stroke(); }
      if (col > 0) { c.globalAlpha = clamp(col); wob(r, 0.055, f * 0.22); c.strokeStyle = '#3f79ab'; c.lineWidth = 30; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 17; c.stroke(); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2 * Math.sin(f * 0.1 + i), q = r * px * (1.2 + 0.12 * Math.sin(f * 0.3 + i * 2)); c.fillStyle = '#eaf7ff'; c.beginPath(); c.arc(384 + Math.cos(a) * q, 384 + Math.sin(a) * q * 0.82, 4 + 4 * hash(i), 0, TAU); c.fill(); } } });
    return this; } };
}

// ---- drips from hair ---------------------------------------------------------------------------------------------------------
export function drips(K, { room = null, n = 7 } = {}) {
  const T = K.T, g = group(K), D = Array.from({ length: n }, () => { const k = card(T, g, { w: 0.045, h: 0.075, cw: 60, ch: 100, room, order: 8 }); k.paint((c) => { inked(c, '#cfeaff', 7, dropPath(30, 70, 22)); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(22, 68, 6, 0, TAU); c.fill(); }); return k; });
  return { obj: g, set(o = {}) {
    const p = o.pos ?? [0, G + 0.7, 0], f = o.f ?? 0, w = o.w ?? 0.3, k = clamp(o.k ?? 1), floor = o.floor ?? G + WATER; g.visible = k > 0 && (o.show ?? true);
    D.forEach((d, i) => { const per = 22 + Math.floor(12 * hash(i * 4.1)), t = (((f + hash(i * 9.3) * per) % per) + per) % per / per, u = (i % 2 ? 1 : -1) * (0.36 + 0.16 * hash(i * 8.3)), y0 = p[1] - 0.02 - 0.2 * Math.abs(u) * w - 0.08 * hash(i * 2.2), grow = ss(0, 0.3, t), fall = clamp((t - 0.3) / 0.7), y = y0 - 1.1 * fall * fall, q = toLens(o.cam, [p[0] + u * w * 1.5, y, p[2]], 0.2);
      d.mesh.visible = y > floor && hash(i + 0.5) < k + 0.15; d.mesh.position.set(...q); face(d.mesh, o.cam, q); d.mesh.scale.setScalar(Math.max(0.001, (0.45 + 0.35 * hash(i * 6)) * grow)); });
    return this; } };
}

// ---- the big cartoon hand ----------------------------------------------------------------------------------------------------
export function handCard(K, { room = null, skin = '#f3b98b', sleeve = '#8a5a34', side = 'left', gain = 1, rig = false, rim = null, from = -60 } = {}) {
  const T = K.T, g = group(K), CW = 1500, CH = 460, TIP = [1488, 172], M = 0.3 / 520, k = card(T, g, { w: CW * M, h: CH * M, cw: CW, ch: CH, room, order: 7, depthWrite: true, alphaTest: 0.5 });
  k.mesh.geometry.translate((CW / 2 - TIP[0]) * M, (TIP[1] - CH / 2) * M, 0); k.mesh.scale.x = side === 'right' ? -1 : 1; k.mesh.material.color.setScalar(gain);
  const shade = (hex, q) => `#${[1, 3, 5].map((i) => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * q, 0, 255)).toString(16).padStart(2, '0')).join('')}`, dim = shade(skin, 0.9);
  // rig: the cast's own arm (bare, solid black, no sleeve), folded fingers told apart by a thin line; rim = outline colour for dark sets
  if (rig) { k.paint((c) => {
    const BODY = '#140b08', LINE = '#4a3a34', parts = [[[from, 266], [1010, 262], 74], [[1040, 300], [1080, 300], 92], [[1090, 366], [1165, 366], 31], [[1100, 308], [1205, 308], 35], [[1100, 244], [1240, 244], 39], [[1060, 172], [1436, 172], 48], [[1010, 200], [1130, 122], 40]];
    const run = (col, grow, list = parts) => { c.lineCap = 'round'; c.strokeStyle = col; for (const [a, b, r] of list) { c.lineWidth = 2 * (r + grow); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } };
    if (rim) run(rim, 4); run(BODY, rim ? -9 : 0);
    c.strokeStyle = LINE; c.lineWidth = 8; for (const [x0, x1, y] of [[1130, 1250, 212], [1130, 1215, 277], [1125, 1180, 337]]) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.beginPath(); c.moveTo(1060, 226); c.quadraticCurveTo(1130, 200, 1162, 138); c.stroke();
  }); return { obj: g, set(o = {}) { place(g, o); return this; } }; }
  k.paint((c) => {
    const L = 16, finger = (x0, y0, x1, y1, r, fill) => { c.strokeStyle = INK; c.lineWidth = 2 * r + L; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = fill; c.lineWidth = 2 * r - L * 0.4; c.stroke(); };
    finger(1085, 372, 1192, 372, 29, dim); finger(1095, 312, 1228, 312, 33, dim); finger(1100, 246, 1258, 246, 36, skin);
    inked(c, skin, L, () => { c.moveTo(985, 128); c.quadraticCurveTo(1085, 112, 1160, 140); c.lineTo(1162, 214); c.quadraticCurveTo(1112, 236, 1116, 282); c.quadraticCurveTo(1112, 356, 1092, 392); c.quadraticCurveTo(1040, 410, 985, 374); c.closePath(); });
    finger(1100, 172, 1438, 172, 46, skin); c.fillStyle = skin; c.fillRect(1040, 134, 104, 76);
    c.fillStyle = '#ffe3cc'; c.strokeStyle = shade(skin, 0.62); c.lineWidth = 6; c.beginPath(); c.ellipse(1442, 153, 27, 16, 0, 0, TAU); c.fill(); c.stroke();
    finger(1045, 168, 1165, 108, 38, skin); c.strokeStyle = shade(skin, 0.7); c.lineWidth = 9; c.beginPath(); c.moveTo(1048, 222); c.quadraticCurveTo(1085, 244, 1092, 300); c.stroke();
    inked(c, sleeve, L, () => { c.moveTo(-20, 88); c.lineTo(925, 132); c.lineTo(925, 372); c.lineTo(-20, 424); c.closePath(); });
    c.strokeStyle = shade(sleeve, 0.72); c.lineWidth = 14; for (const [a, b, d] of [[420, 190, 800], [120, 330, 620], [560, 320, 860]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, b - 22, d, b + 6); c.stroke(); }
    inked(c, shade(sleeve, 1.38), L, () => c.roundRect(895, 108, 112, 290, 30)); c.strokeStyle = shade(sleeve, 0.8); c.lineWidth = 10; for (const x of [930, 972]) { c.beginPath(); c.moveTo(x, 124); c.lineTo(x, 382); c.stroke(); }
  });
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

// ---- loose wet stones --------------------------------------------------------------------------------------------------------
const STONE = ['#9a8d72', '#87795f', '#a89a7c', '#766a55'];
export function rubble(K, { room = null, seed = 3 } = {}) {
  const T = K.T, g = group(K), loose = new T.Group(); g.add(loose);
  const stone = (par, x, y, z, r, k, line = 0.006) => { const geo = new T.IcosahedronGeometry(1, 0), a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const q = 0.78 + 0.34 * hash(k + Math.round(a.getX(i) * 9) * 3.1 + Math.round(a.getY(i) * 9) * 7.7 + Math.round(a.getZ(i) * 9) * 13.3); a.setXYZ(i, a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q); }
    solid(T, par, room, geo, choose(STONE, hash(k * 2.3)), { pos: [x, y, z], size: [r * 1.15, r * 0.8, r], rot: [0, hash(k) * TAU, 0.2 * (hash(k + 4) - 0.5)], line }); };
  [[-0.2, 0.02, 0.07], [-0.08, -0.07, 0.055], [0.03, 0.05, 0.048], [0.2, -0.04, 0.072], [-0.29, -0.07, 0.042], [0.12, 0.11, 0.034], [-0.13, 0.09, 0.03]].forEach(([x, z, r], i) => stone(g, x, r * 0.55, z, r, seed + i * 7));
  stone(loose, 0, 0, 0, 0.066, seed + 91, 0.008);
  return { obj: g, set(o = {}) { place(g, o); const q = clamp(o.roll ?? 0), e = q * (2 - q); loose.position.set(0.08 + 0.3 * e, 0.12 - 0.07 * ss(0, 0.45, q), 0.07); loose.rotation.z = -5.2 * e; return this; } };
}

// ---- the pick ----------------------------------------------------------------------------------------------------------------
// canvas 520 x 320, 1 px = 0.001 m; grip at (60, 110), head at x 330, tip at (342, 290)
export const pickTip = (pos, { swing = 0, dir = 1, s = 1 } = {}) => { const x = 0.282, y = -0.18, c = Math.cos(swing), n = Math.sin(swing); return [pos[0] + dir * (x * c - y * n) * s, pos[1] + (x * n + y * c) * s, pos[2]]; };
export function pick(K, { room = null } = {}) {
  const T = K.T, g = group(K), k = card(T, g, { w: 0.52, h: 0.32, cw: 520, ch: 320, room, order: 7, depthWrite: true, alphaTest: 0.5 }); k.mesh.geometry.translate(0.26 - 0.06, 0.11 - 0.16, 0);
  k.paint((c) => { const L = 11;
    inked(c, '#8f5c2e', L, () => c.roundRect(14, 92, 350, 36, 14)); inked(c, '#6e4320', L, () => c.roundRect(14, 88, 74, 44, 12));
    inked(c, '#cf8d3a', L, () => { c.moveTo(304, 58); c.quadraticCurveTo(340, 40, 376, 62); c.quadraticCurveTo(392, 100, 384, 140); c.quadraticCurveTo(376, 224, 342, 292); c.quadraticCurveTo(336, 214, 312, 150); c.quadraticCurveTo(294, 100, 304, 58); c.closePath(); });
    inked(c, '#a96d28', 8, () => c.roundRect(300, 84, 92, 52, 10)); c.strokeStyle = '#f6d28a'; c.lineWidth = 11; c.beginPath(); c.moveTo(362, 150); c.quadraticCurveTo(360, 204, 348, 250); c.stroke(); c.beginPath(); c.moveTo(322, 66); c.quadraticCurveTo(342, 56, 362, 68); c.stroke(); });
  return { obj: g, set(o = {}) { const d = (o.dir ?? 1) < 0 ? -1 : 1; place(g, { pos: o.pos, rz: d * (o.swing ?? 0), show: o.show }); const q = o.s ?? 1; g.scale.set(d * q, q, q); return this; } };
}

// ---- oil lamp ----------------------------------------------------------------------------------------------------------------
export const lampFlame = (pos, { ry = 0, s = 1 } = {}) => [pos[0] + Math.cos(ry) * 0.086 * s, pos[1] + 0.056 * s, pos[2] - Math.sin(ry) * 0.086 * s];
export function oilLamp(K, { room = null } = {}) {
  const T = K.T, g = group(K), fg = group(K), C = '#c4784a', Cd = '#93512f', ball = () => new T.SphereGeometry(1, 18, 12), cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 18);
  solid(T, g, room, cyl(0.034, 0.038, 0.012), Cd, { pos: [0, 0.006, 0] });
  solid(T, g, room, ball(), C, { pos: [0, 0.032, 0], size: [0.062, 0.028, 0.056] });
  solid(T, g, room, cyl(0.015, 0.022, 0.066), C, { pos: [0.064, 0.037, 0], rot: [0, 0, -PI / 2 + 0.22], line: 0.006 });
  solid(T, g, room, new T.TorusGeometry(0.018, 0.007, 8, 18), Cd, { pos: [-0.068, 0.036, 0], rot: [0, 0, 0], line: 0 });
  solid(T, g, room, cyl(0.022, 0.026, 0.01), '#dc9866', { pos: [-0.004, 0.06, 0], line: 0.004 }); solid(T, g, room, cyl(0.012, 0.012, 0.004), '#2a150c', { pos: [-0.004, 0.066, 0], line: 0 });
  const fl = flame(K, fg, 0.078);
  return { obj: g, set(o = {}) { const on = place(g, o); fg.visible = on; fl.set({ at: lampFlame(o.pos ?? g.position.toArray(), o), f: o.f, lit: o.lit ?? 1, cam: o.cam, s: o.s ?? 1 }); return this; } };
}

// ---- gold sound arcs ---------------------------------------------------------------------------------------------------------
export function echo(K) {
  const T = K.T, g = group(K), k = card(T, g, { w: 1.0, h: 0.8, cw: 640, ch: 512, order: 9 });
  return { obj: g, set(o = {}) {
    const q = o.k ?? -1, d = o.dir ?? 1, s = o.s ?? 1, p = o.pos ?? [0, 0, 0], on = q > 0 && q < 1 && (o.show ?? true); g.visible = on; if (!on) return this; const c0 = [p[0] + d * 0.5 * s, p[1], p[2]]; k.mesh.position.set(...c0); face(k.mesh, o.cam, c0); k.mesh.scale.setScalar(s);
    k.paint((c) => { if (d < 0) { c.translate(640, 0); c.scale(-1, 1); } for (let i = 0; i < 4; i++) { const t = q * 1.6 - i * 0.2; if (t <= 0 || t >= 1) continue; const r = 60 + 520 * t, span = 0.62 - 0.14 * t; c.globalAlpha = ss(0, 0.12, t) * (1 - ss(0.65, 1, t)); for (const [col, lw] of [['#5a3200', 34], ['#ffc93a', 21], ['#fff2b8', 7]]) { c.strokeStyle = col; c.lineWidth = lw * (1 - 0.35 * t); c.beginPath(); c.arc(10, 256, r, -span, span); c.stroke(); } } });
    return this; } };
}

// ---- the plug bursts ---------------------------------------------------------------------------------------------------------
export function burstRock(K, { room = null, n = 70 } = {}) {
  const T = K.T, g = group(K), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s3 = new T.Vector3(), c = new T.Color(), TON = ['#cbb48c', '#bfa67d', '#d6c199', '#a18a64', '#947d59'];
  const line = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), unlit(T, { color: INK, side: T.BackSide }), n), body = new T.InstancedMesh(shaded(T, new T.BoxGeometry(1, 1, 1)), mat(T, room, { vertexColors: true }), n); for (const m of [line, body]) { m.frustumCulled = false; g.add(m); } for (let i = 0; i < n; i++) body.setColorAt(i, c.set(choose(TON, hash(i * 3.3))));
  const flash = glow(T, g, '#ffd060', 8), dust = Array.from({ length: 30 }, () => glow(T, g, '#e8a830', 7)), spark = Array.from({ length: 40 }, () => glow(T, g, '#ffe58a', 8));
  return { obj: g, set(o = {}) {
    const f = o.f ?? -1, on = f >= 0 && (o.show ?? true), S = o.size ?? 1, p = o.pos ?? [0, G + 0.5, 0], floor = o.floor ?? G; g.visible = on; if (!on) return this; const t = (f + 0.7) / 30, drag = (1 - Math.exp(-4 * t)) / 4;
    for (let i = 0; i < n; i++) { const big = i < 14, r = S * (big ? 0.075 + 0.07 * hash(i) : 0.025 + 0.045 * hash(i)), sx = (hash(i * 5.1) - 0.5) * 0.3, sy = (hash(i * 7.7) - 0.5) * 0.66, vx = (sx >= 0 ? 1 : -1) * (0.5 + 2.6 * hash(i * 11.3)), vy = sy * 3 + 0.5 + 1.8 * hash(i * 13.7), vz = o.back ? -0.7 * hash(i * 17.1) : (hash(i * 17.1) - 0.3) * 1.5, rest = floor + r * 0.4;
      let y = p[1] + S * (sy + vy * drag * 1.6) - 3.2 * t * t; const down = y <= rest; if (down) y = rest;
      v.set(p[0] + S * (sx + vx * drag * (big ? 1 : 1.3)), y, p[2] + S * vz * drag); q.setFromEuler(e.set(down ? 0 : t * 8 * (hash(i + 1) - 0.5), hash(i * 2) * 3, down ? 0.15 : t * 9 * (hash(i + 2) - 0.5))); s3.set(r, r * 0.8, r * 0.9);
      body.setMatrixAt(i, M.compose(v, q, s3)); line.setMatrixAt(i, M.compose(v, q, s3.addScalar(0.012))); }
    body.instanceMatrix.needsUpdate = line.instanceMatrix.needsUpdate = true;
    flash.position.set(p[0], p[1], p[2] + 0.15); flash.scale.setScalar(S * (0.7 + f * 0.12)); flash.material.opacity = 0.8 * (1 - ss(0, 14, f));
    dust.forEach((d, i) => { const a = hash(i * 2.7) * TAU, R = (0.15 + 0.6 * hash(i * 5.3)) * S * (1 - Math.exp(-3.5 * t)); d.position.set(p[0] + Math.cos(a) * R * 1.3, Math.max(floor + 0.05, p[1] + Math.sin(a) * R * 0.75 + 0.08 * t), p[2] + 0.2 * hash(i)); d.scale.setScalar((0.18 + 0.3 * hash(i * 9)) * S * (0.6 + Math.min(1.2, t))); d.material.opacity = 0.2 * (1 - ss(18, 60, f)); });
    spark.forEach((d, i) => { const a = hash(i * 1.9) * TAU, R = (0.2 + 0.8 * hash(i * 3.9)) * S * (1 - Math.exp(-3 * t)); d.position.set(p[0] + Math.cos(a) * R, Math.max(floor + 0.02, p[1] + Math.sin(a) * R * 0.8 - 0.14 * t * t), p[2] + 0.25 * hash(i * 7)); d.scale.setScalar((0.025 + 0.045 * hash(i * 4)) * S * (0.7 + 0.3 * Math.sin(f * 0.8 + i))); d.material.opacity = 1 - ss(20, 50, f); });
    return this; } };
}

// ---- the explorers' map ------------------------------------------------------------------------------------------------------
export function mapSheet(K, { room = null, gain = 1 } = {}) {
  const T = K.T, g = group(K), W = 0.8, H = 0.46, k = card(T, g, { w: W, h: H, cw: 800, ch: 460, room, order: 7, depthWrite: true, alphaTest: 0.5 }); k.mesh.geometry.dispose(); k.mesh.geometry = new T.PlaneGeometry(W, H, 16, 1); k.mesh.material.color.setScalar(gain);
  k.paint((c) => {
    inked(c, '#ecd9a8', 14, () => { const n = 16, P = (x, y, i) => c.lineTo(x + 7 * (hash(i) - 0.5), y + 9 * (hash(i + 5) - 0.5)); c.moveTo(12, 14); for (let i = 1; i <= n; i++) P(12 + 776 * i / n, 14, i); for (let i = 1; i <= 8; i++) P(788, 14 + 432 * i / 8, i + 30); for (let i = 1; i <= n; i++) P(788 - 776 * i / n, 446, i + 50); c.closePath(); });
    c.strokeStyle = '#c9ad74'; c.lineWidth = 8; for (const x of [272, 532]) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 438); c.stroke(); }
    c.strokeStyle = '#a5814c'; c.lineWidth = 5; for (const [x, y, r] of [[190, 150, 36], [190, 150, 72], [190, 150, 108], [610, 320, 40], [610, 320, 80]]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + 0.14 * Math.sin(a * 3 + r) + 0.07 * Math.sin(a * 5)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q * 0.8); } c.stroke(); }
    c.strokeStyle = '#3f79ab'; c.lineWidth = 14; c.beginPath(); c.moveTo(40, 380); c.bezierCurveTo(220, 250, 330, 440, 480, 250); c.bezierCurveTo(580, 120, 660, 190, 762, 60); c.stroke();
    c.strokeStyle = '#8a3a22'; c.lineWidth = 9; c.setLineDash([24, 18]); c.beginPath(); c.moveTo(80, 80); c.bezierCurveTo(300, 40, 300, 300, 520, 360); c.lineTo(720, 380); c.stroke(); c.setLineDash([]);
    for (const [x, y] of [[80, 80], [720, 380]]) inked(c, '#c4472a', 7, () => c.arc(x, y, 17, 0, TAU)); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(690, 130, 46, 0, TAU); c.moveTo(690, 66); c.lineTo(690, 194); c.moveTo(626, 130); c.lineTo(754, 130); c.stroke();
  });
  const P0 = k.mesh.geometry.attributes.position.array.slice();
  return { obj: g, set(o = {}) { place(g, o); const f = o.f ?? 0, a = k.mesh.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = P0[i * 3]; a.setZ(i, 0.022 * Math.sin((x / W) * TAU * 1.5 + f * 0.09)); } a.needsUpdate = true; return this; } };
}

// ---- phone torch -------------------------------------------------------------------------------------------------------------
export function phoneLight(K, { room = null, len = 0.95 } = {}) {
  const T = K.T, g = group(K), bm = group(K);
  solid(T, g, room, new T.BoxGeometry(1, 1, 1), '#8fa3c8', { pos: [0, 0.005, 0], size: [0.092, 0.164, 0.018], line: 0.01 }); solid(T, g, room, new T.BoxGeometry(1, 1, 1), '#1a2338', { pos: [0.018, 0.048, 0.011], size: [0.038, 0.038, 0.004], line: 0 });
  const lamp = new T.Mesh(new T.CircleGeometry(0.012, 16), unlit(T, { color: '#ffffff', side: T.DoubleSide })); lamp.position.set(0.018, 0.048, 0.0145); g.add(lamp);
  const cone = new T.ConeGeometry(0.24, len, 28, 8, true).translate(0, -len / 2, 0).rotateX(-PI / 2), col = [], at = cone.attributes.position; for (let i = 0; i < at.count; i++) { const q = (1 - clamp(at.getZ(i) / len)) ** 1.5; col.push(q * 0.7, q * 0.82, q); } cone.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const beam = new T.Mesh(cone, unlit(T, { vertexColors: true, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.renderOrder = 6; bm.add(beam); const halo = glow(T, bm, '#cfe2ff', 8);
  return { obj: g, set(o = {}) {
    const d = new T.Vector3(...(o.aim ?? [1, -0.15, 0.2])).normalize(), k = o.k ?? 1, p = o.pos ?? g.position.toArray(), s = o.s ?? 1, on = o.show ?? true;
    place(g, { pos: p, s, ry: o.cam ? facing(o.cam, p)[1] : Math.atan2(d.x, d.z), show: on }); g.updateMatrix(); const l = lamp.position.clone().applyMatrix4(g.matrix);
    bm.visible = on && k > 0.01; bm.position.copy(l); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d); beam.scale.setScalar(s); beam.material.opacity = 0.22 * k; halo.scale.setScalar(0.12 * s); halo.material.opacity = 0.65 * k; lamp.visible = k > 0.01; return this; } };
}

// ---- solid sign --------------------------------------------------------------------------------------------------------------
export function plate(K, { bg = '#fff3d0', ink = '#12182a' } = {}) {
  const T = K.T, g = group(K); let key = null, h = 0.25;
  const k = card(T, g, { w: 1, h: 1, cw: 1024, ch: 512, order: 20, depthWrite: true, alphaTest: 0.5 });
  const draw = (text) => { const L = String(text).split('\n'), ch = 90 + 150 * L.length; k.tex.dispose(); k.c.canvas.height = ch; h = ch / 1024;
    k.paint((c) => { inked(c, bg, 26, () => c.roundRect(14, 14, 996, ch - 28, 46)); c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.roundRect(42, 42, 940, ch - 84, 26); c.stroke(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
      let fs = 128; c.font = `900 ${fs}px Arial`; const mw = Math.max(...L.map((l) => c.measureText(l).width)); if (mw > 880) fs *= 880 / mw; c.font = `900 ${fs}px Arial`; L.forEach((l, i) => c.fillText(l, 512, ch / 2 + (i - (L.length - 1) / 2) * 150 + 5)); }); };
  return { obj: g, set(o = {}) { const t = o.text ?? '', q = clamp(o.k ?? 1), on = (o.show ?? true) && q > 0.01 && !!t; g.visible = on; if (!on) return this; if (t !== key) { key = t; draw(t); }
    const p = o.pos ?? [0, G + 1.2, 0], w = o.w ?? 0.8, e = q - 1, pop = 1 + 2.7 * e * e * e + 1.7 * e * e; g.position.set(...p); face(g, o.cam, p); g.scale.set(w * pop, w * h * pop, 1); return this; } };
}
