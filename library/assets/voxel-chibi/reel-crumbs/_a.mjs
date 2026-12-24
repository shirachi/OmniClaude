// _a.mjs: shared cameras, marks, faces, hand solver, bread and the hook pose for crumbs-under-the-table (owner: S4 engineer A). Loads in node (bake) and in the browser: no fs, no top-level browser globals.
import { orbit, camPath, ss, clamp, lerp, track, MOODS, moodMix, GROUND as G } from '../acting.mjs';
import { TYRE_ROAD, TYRE_HOME } from '../set-tyre.js';
import { kit } from '../props.js';
import { livePose } from '../life.mjs';
export { orbit, camPath, ss, clamp, lerp, track, MOODS, moodMix, G, TYRE_ROAD, TYRE_HOME, kit };
export const SET = 'fjallbacka', D2R = Math.PI / 180;
export const CAST = { mother: 'martha_tyre', jesus: 'jesuscross', silas: 'silas', peter: 'peter', samaritan: 'samaritan', girl: 'valerie_tyre' };
/** camera setup with the numbers of bible/camera.json (storyboard_gen.mjs owns them) */
export const C = (x, z, az, dist, h, lookH, fov) => orbit([x, G, z], { az, dist, h, lookH, fov });
/** mark from the timeline's screen coordinates: x metres right of `at`, depth metres toward the lens, at camera azimuth az */
export const at = ([ax, az0], az, x, depth) => { const a = az * D2R; return [ax + x * Math.cos(a) + depth * Math.sin(a), G, az0 - x * Math.sin(a) + depth * Math.cos(a)]; };

// ---- faces. Custom parts only: the named 'sad' / 'hurt' faces draw tears. The men are bearded: eyes, brows and pose carry it, never a mouth.
const F = (eyes, brows, browLift = 0, mouth = 'MBP') => ({ eyes, brows, mouth, browLift });
const EX = { plead: F('wide', 'none'), steadfast: F('open', 'none'), tender: F('open', 'none'), worry: F('open', 'worried', -6), calm: F('open', 'hopeful', 0), kind: F('open', 'worried', -16),
  brace: F('open', 'stern', 2), firm: F('open', 'angry', 0), surprise: F('wide', 'worried', -12), poorly: F('open', 'worried', -26, 'pout') };
export const ex = (n) => { if (!EX[n]) throw new Error(`expr ${n}`); return EX[n]; };
export const A = (a, b, o = {}) => ({ a, b, ...o });

// ---- where a hand is, and arm angles that put it somewhere (rig_lineup arm geometry; numbers from cast.json + lineup.json; Peter is drawn by rig4) ------------------
const U = 1.45 / 1009;                                      // rig units -> metres on the card
const ARM = {
  mother: { top: -406.8, hem: -150.4, leg: 164, SH: 72.8, SY: -373.1, L: 98.5 }, jesus: { top: -386.6, hem: -160.6, leg: 172.5, SH: 68.4, SY: -358.2, L: 62.8 },
  silas: { top: -339.6, hem: -119.0, leg: 131.0, SH: 68.4, SY: -313.1, L: 79.1 }, samaritan: { top: -382.9, hem: -153.4, leg: 166.1, SH: 71.7, SY: -353.4, L: 85.8 },
};
/** hand centre on the card in metres [x, y] (x = screen right, y up from the ground point) */
export function hand(who, p, side = 'R', arm = null) {
  const c = ARM[who], s = side === 'L' ? -1 : 1, q = arm ?? p.arms[side], yaw = p.yaw * D2R, aa = q.a + 24 * clamp((90 - q.a) / 70), a1 = aa * D2R, a2 = (aa + (q.b ?? 0)) * D2R, ph = ((q.fwd ?? 0) * Math.PI) / 2, r = Math.sin(a1) + Math.sin(a2);
  const x = s * (c.SH + c.L * r * Math.cos(ph)) * Math.cos(yaw) + c.L * r * Math.sin(ph) * Math.sin(yaw), drop = c.leg * (0.5 * (p.sit ?? 0) + 0.62 * (p.kneel ?? 0)) + (p.crouch ?? 0) - (p.rise ?? 0), y = c.SY + drop + c.L * (Math.cos(a1) + Math.cos(a2));
  const l = (p.lean ?? 0) * D2R, yy = y - c.hem, sq = p.sq ?? 1, k = U * (p.size ?? 1); return [((x * Math.cos(l) - yy * Math.sin(l)) * k) / Math.sqrt(sq), -(c.hem + x * Math.sin(l) + yy * Math.cos(l)) * k * sq];
}
/** the point of a card (standing at p.pos) that the lens shows at world point w: [x, y] card metres */
export function onCard(c, p, w) {
  const b = [p.pos[0], p.pos[1] + (p.y ?? 0), p.pos[2]], nx = c.pos[0] - b[0], nz = c.pos[2] - b[2], l = Math.hypot(nx, nz), n = [nx / l, nz / l], d = w.map((v, i) => v - c.pos[i]);
  const s = ((b[0] - c.pos[0]) * n[0] + (b[2] - c.pos[2]) * n[1]) / (d[0] * n[0] + d[2] * n[1]), q = c.pos.map((v, i) => v + d[i] * s); return [(q[0] - b[0]) * n[1] - (q[2] - b[2]) * n[0], q[1] - b[1]];
}
/** the inverse: world point of card point [x, y] */
export const fromCard = (c, p, [x, y]) => { const a = Math.atan2(c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]); return [p.pos[0] + x * Math.cos(a), p.pos[1] + (p.y ?? 0) + y, p.pos[2] - x * Math.sin(a)]; };
/** world point seen at screen px, py (1080 x 1920), d metres in front of the lens */
export function atScreen(c, px, py, d) {
  const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const fw = n(c.look.map((v, i) => v - c.pos[i])), r = n(X(fw, [0, 1, 0])), u = X(r, fw), t = Math.tan((c.fov * Math.PI) / 360), sx = ((px - 540) / 960) * t * d, sy = ((960 - py) / 960) * t * d; return c.pos.map((v, i) => v + fw[i] * d + r[i] * sx + u[i] * sy);
}
/** arm { a, b } that brings a hand to card point [x, y] (as near as the arm reaches); bend = preferred elbow, lo..hi = allowed a */
export function armTo(who, p, side, [x, y], { o = { front: true }, bend = 15, lo = -20, hi = 130 } = {}) {
  let best = null; const cost = (a, b) => { const [hx, hy] = hand(who, p, side, A(a, b, o)); return Math.hypot(hx - x, hy - y) + 0.00012 * Math.abs(b - bend); };
  const scan = (a0, a1, b0, b1, q) => { for (let a = a0; a <= a1; a += q) for (let b = b0; b <= b1; b += q) { const e = cost(a, b); if (!best || e < best.e) best = { e, a, b }; } };
  scan(lo, hi, -140, 140, 5); const { a, b } = best; scan(a - 5, a + 5, b - 5, b + 5, 1); return A(best.a, best.b, o);
}

// ================================================= the mother's face: plead overlay ==================================================
// Her own brows (both inner ends raised, the two sides mirrored), wet eyes and mouths, drawn over the rig's face. Use it with ex('plead' | 'tender' | 'steadfast'): brows 'none' switches the rig's brows off.
const FACE = { q: { neck: [181, 273], eyes: [249, 313], eyeY: 176.9, mouth: [288.1, 219.2], far: 0.86 }, front: { neck: [202, 280], eyes: [173, 263], eyeY: 180.9, mouth: [218, 223.2], far: 1 } }, NECK = 398.6, INK = '#0d0b0b', SKIN = '#fdc384', ARMC = '#130805';
const viewOf = (yaw) => { if (yaw < -22.4 || yaw > 67.4) throw new Error(`plead: yaw ${yaw} (front or right three-quarter view only)`); return yaw < 22.5 ? ['front', 0] : ['q', 45]; };
/** draws in head-art units (the rig's own coordinates). o: brow 0..1 how far the inner ends rise, wet 0..1 big shining eyes (0 = the rig's eyes), mouth 'rig' | 'call' | 'soft', look, blink */
export function drawPlead(x, yaw, { brow = 1, wet = 0, mouth = 'rig', look = [0, 0], blink = 0, open = 1 } = {}) {
  const F = FACE[viewOf(yaw)[0]]; x.lineCap = x.lineJoin = 'round';
  F.eyes.forEach((ex0, i) => { const s = i ? -1 : 1, k = i ? F.far : 1, ey = F.eyeY; x.save(); x.translate(ex0, ey); x.scale(s * k, 1);   // +x = toward the nose on both sides
    const u = 2 - 6 * wet, r = 0.72 * brow; x.translate(5, 0); x.fillStyle = INK; x.beginPath(); x.moveTo(-19, -25 + u); x.quadraticCurveTo(-3, -31 + u - 5 * r, 12, -33 + u - 13 * r); x.arc(13.4, -29.2 + u - 13 * r, 4.2, -1.9, 1.9); x.quadraticCurveTo(0, -24 + u - 4.5 * r, -17, -20.6 + u); x.arc(-18, -22.8 + u, 2.4, 1.2, 4.2); x.closePath(); x.fill(); x.restore();   // thick soft inner end, thin outer tail
    if (wet > 0 && blink <= 0.5) { x.save(); x.translate(ex0 + look[0] * 4, ey + look[1] * 3.4); x.scale(k, 1 - 0.8 * Math.min(1, blink * 2)); const rx = 17, ry = 22.5;
      x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.save(); x.beginPath(); x.ellipse(0, 0, rx - 2, ry - 2, 0, 0, 7); x.clip();
      const g = x.createRadialGradient(0, 15, 1, 0, 13, 17); g.addColorStop(0, '#8a4a26'); g.addColorStop(1, 'rgba(60,26,14,0)'); x.fillStyle = g; x.fillRect(-20, -5, 40, 30);
      x.strokeStyle = 'rgba(206,240,255,0.95)'; x.lineWidth = 4.2; x.beginPath(); x.ellipse(0, 0, rx - 3, ry - 3.4, 0, 0.16 * Math.PI, 0.84 * Math.PI); x.stroke(); x.restore();   // the water standing on the lower lid: it never falls
      x.fillStyle = '#fff'; for (const [a, b, r1, r2] of [[5.2, -9.5, 5.6, 6.8], [-6, 5.5, 2.6, 3], [7.5, 8, 1.7, 1.9]]) { x.beginPath(); x.ellipse(a, b, r1, r2, 0, 0, 7); x.fill(); } x.restore(); } });
  if (mouth === 'rig') return; const [mx, my] = F.mouth; x.save(); x.translate(mx, my); x.save(); x.scale(1, 0.36); const pg = x.createRadialGradient(0, 0, 0, 0, 0, 28); pg.addColorStop(0, SKIN); pg.addColorStop(0.72, SKIN); pg.addColorStop(1, 'rgba(253,195,132,0)'); x.fillStyle = pg; x.fillRect(-28, -28, 56, 56); x.restore(); x.strokeStyle = INK;
  if (mouth === 'soft') { x.lineWidth = 4.4; x.beginPath(); x.moveTo(-8, 1.2); x.quadraticCurveTo(0, -2.4, 8, 1.2); x.stroke(); x.strokeStyle = 'rgba(190,92,58,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-4, 9); x.quadraticCurveTo(0, 10.6, 4, 9); x.stroke(); }
  else { const w = 12.5, h = 13 * open; const path = () => { x.beginPath(); x.moveTo(-w * 0.62, -h * 0.75); x.quadraticCurveTo(0, -h * 1.25, w * 0.62, -h * 0.75); x.quadraticCurveTo(w * 1.2, h * 0.5, w, h * 0.95); x.quadraticCurveTo(0, h * 0.72, -w, h * 0.95); x.quadraticCurveTo(-w * 1.2, h * 0.5, -w * 0.62, -h * 0.75); x.closePath(); };
    path(); x.fillStyle = '#4a1212'; x.fill(); x.save(); path(); x.clip(); x.fillStyle = '#d2604e'; x.beginPath(); x.ellipse(0, h * 1.05, w * 0.72, h * 0.62, 0, 0, 7); x.fill(); x.restore(); x.lineWidth = 4.4; path(); x.stroke(); }
  x.restore();
}
/** the rig's head placement for a pose: pivots in rig units, angles in deg (rig_lineup drawChar) */
export const headFrame = (p) => { const c = ARM.mother, [v, d0] = viewOf(p.yaw); return { v, hem: c.hem, dy: -NECK + c.leg * 0.62 * (p.kneel ?? 0) + (p.crouch ?? 0) - (p.rise ?? 0) + (p.headDy ?? 0), turn: 1 - (0.08 * Math.abs(p.yaw - d0)) / 22.5, neck: FACE[v].neck, lean: p.lean ?? 0, tilt: p.tilt ?? 0, sq: p.sq ?? 1 }; };
/** PLEAD: const pl = plead(K, cards(K, ids).mother); every frame pl.set(P.mother, { brow, wet, mouth, open }) with the pose extras() receives. Lives in her card, in her card's light. */
export function plead(K, card) {
  const T = K.T, PX = 5, W = 300, Hh = 230, X0 = 80, Y0 = 70, cv = document.createElement('canvas'); cv.width = W * PX; cv.height = Hh * PX; const x = cv.getContext('2d'), map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: card.children[0].material.fog }); mat.color = card.children[0].material.color; const m = new T.Mesh(new T.PlaneGeometry(W * U, Hh * U), mat), root = new T.Group(), hip = new T.Group(), head = new T.Group(); m.renderOrder = 5; card.add(root); root.add(hip); hip.add(head); head.add(m); root.position.z = 0.006; let key = '';
  return { set(p, o = {}) { root.visible = !p.hidden; if (p.hidden) return this; const h = headFrame(p), q = { look: p.look ?? [0, 0], blink: p.blink ?? 0, ...o }, k = h.v + JSON.stringify(q);
    if (k !== key) { key = k; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(PX, 0, 0, PX, -X0 * PX, -Y0 * PX); drawPlead(x, p.yaw, q); map.needsUpdate = true; }
    root.scale.set(1 / Math.sqrt(h.sq), h.sq, 1); hip.position.y = -h.hem * U; hip.rotation.z = -h.lean * D2R; head.position.y = (h.hem - h.dy) * U; head.rotation.z = -h.tilt * D2R; head.scale.x = h.turn; m.position.set((X0 + W / 2 - h.neck[0]) * U, -(Y0 + Hh / 2 - h.neck[1]) * U, 0); return this; } };
}
/** ink strokes [[x0, y0, x1, y1, width], ...] in card metres: her spread fingers at hand point h, pointing along ang (deg, 0 = screen right, + = up); k 0 closed .. 1 wide open */
export const fingers = (h, ang = 0, k = 1, s = 1) => [[-62, 0.034], [-24, 0.05], [2, 0.056], [27, 0.05]].map(([a, l]) => { const q = (ang + a * (0.35 + 0.65 * k)) * D2R; return [h[0], h[1], h[0] + Math.cos(q) * l * s * k, h[1] + Math.sin(q) * l * s * k, 0.0155 * s]; });
/** both arms folded to clasped hands at her chest (card point c), drawn as smooth strokes in front of her; keep the rig's arms behind the body with CLASP_ARMS */
export const CLASP_ARMS = { L: { a: -38, b: 0, front: false }, R: { a: -38, b: 0, front: false } };
export function claspStrokes(p, c) { const a = ARM.mother, cy = Math.cos(p.yaw * D2R), y = -(a.SY + a.leg * 0.62 * (p.kneel ?? 0) + (p.crouch ?? 0) - (p.rise ?? 0)) * U, w = 0.034, O = []; for (const s of [-1, 1]) { const sx = s * a.SH * cy * U, ex0 = sx + s * 0.012, ey = y - 0.135; O.push([sx, y - 0.02, ex0, ey, w], [ex0, ey, c[0] + s * 0.016, c[1] - 0.006, w]); }
  O.push([c[0] - 0.015, c[1], c[0] - 0.006, c[1] + 0.02, 0.044], [c[0] + 0.017, c[1] - 0.002, c[0] + 0.008, c[1] + 0.018, 0.044]); for (let i = 0; i < 3; i++) O.push([c[0] - 0.013 + 0.002 * i, c[1] + 0.022 - 0.0125 * i, c[0] + 0.015 + 0.002 * i, c[1] + 0.028 - 0.0125 * i, 0.0032, '#6a4434']); return O; }   // two mittens, fingers laced
export function strokes(K, card, n) {
  const T = K.T, cg = new T.CircleGeometry(0.5, 20), bg = new T.PlaneGeometry(1, 1), L = Array.from({ length: n }, () => { const m = new T.MeshBasicMaterial({ color: INK, fog: false }), g = [new T.Mesh(bg, m), new T.Mesh(cg, m), new T.Mesh(cg, m)]; card.add(...g); return g; });
  return { set(S, z = 0.012) { L.forEach((g, i) => { const s = S?.[i]; g.forEach((o) => { o.visible = !!s; }); if (!s) return; const [x0, y0, x1, y1, w, col] = s, d = Math.hypot(x1 - x0, y1 - y0); z += 0.0004; g[0].material.color.set(col ?? ARMC); g[0].position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g[0].rotation.z = Math.atan2(y1 - y0, x1 - x0); g[0].scale.set(Math.max(1e-4, d), w, 1); g[1].position.set(x0, y0, z); g[2].position.set(x1, y1, z); g[1].scale.setScalar(w); g[2].scale.setScalar(w); }); } };
}

// ================================================= bread (browser) ==============================================================
const hh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** round country loaf as a voxel dome with the cast's dark outline. The scored top faces +z (toward the lens inside a card), centre at the origin; lay it down with rx = -PI / 2.
 *  r = radius (m), u = voxel (m). opts.light = W.cardLight, so it sits in the same light as the characters. Returns { obj, set({ pos, s, rx, ry, rz, show }) } */
export function roundLoaf(K, { r = 0.13, u = 0.011, thick = 0.5, light = null, parent = null, line: lw = 0.0105 } = {}) {
  const T = K.T, g = new T.Group(); (parent ?? K.stage).add(g); const n = Math.ceil(r / u), P = [], Q = [], I = [], OP = [], OI = [], c = new T.Color();
  const CR = ['#9c571f', '#b46a28', '#c98136', '#d99a4c', '#e6b066'], box = (V, N, cx, cy, z0, w, z1, col) => { for (const [nx, q, sh] of [[[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1], [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.8], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.88], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.66]]) {
    const v = V.length / 3; for (const [a, b, e] of q) { V.push(cx - w / 2 + a * w, cy - w / 2 + b * w, e ? z1 : z0); if (col) { c.set(col); Q.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } } N.push(v, v + 1, v + 2, v, v + 2, v + 3); } };
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = i * u, y = j * u, d = Math.hypot(x, y) / r; if (d > 1) continue; const z = Math.round((r * thick * Math.sqrt(1 - 0.92 * d * d)) / u) * u, e = hh(i * 7.3 + j * 13.1);
    const cut = (Math.abs(x) < u * 0.8 || Math.abs(y) < u * 0.8) && d < 0.68, rim = (Math.abs(x) < u * 1.8 || Math.abs(y) < u * 1.8) && d < 0.72, lit = 0.35 * (y - x * 0.4) / r;
    const k = cut ? '#f7e3b6' : rim ? '#b9732c' : CR[Math.max(0, Math.min(4, Math.floor(4.6 - 3.6 * d ** 2.2 + lit * 2 + 0.9 * (e - 0.5))))];
    box(P, I, x, y, -u, u * 1.001, cut ? z - u * 0.6 : z, k); box(OP, OI, x, y, -u * 1.5, u + lw, -u * 0.4, null); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); geo.setIndex(I);
  const og = new T.BufferGeometry(); og.setAttribute('position', new T.Float32BufferAttribute(OP, 3)); og.setIndex(OI);
  const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); if (light) m.color = light;   // live reference: follows the mood
  const body = new T.Mesh(geo, m), line = new T.Mesh(og, new T.MeshBasicMaterial({ color: '#150b08', fog: false })); body.castShadow = true; g.add(line, body);
  return { obj: g, set({ pos = [0, 0, 0], s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return this; } };
}
/** the actors' cards: shot2d adds them to the stage in ACTORS order before extras runs */
export function cards(K, ids) { const g = K.stage.children.filter((o) => o.isGroup && o.children[0]?.customDepthMaterial && o.children[0].material?.alphaTest === 0.5); if (g.length !== ids.length) throw new Error(`cards ${g.length} != ${ids.length}`); return Object.fromEntries(ids.map((id, i) => [id, g[i]])); }
/** a hand closed over a prop: ink mitten (palm + three finger ends) in front of it, on the rig's own hand. set({ pos: [x, y, z] card metres, ang, s }) */
export function grip(K, card, { color = '#0d0b0b' } = {}) {
  const T = K.T, g = new T.Group(), m = new T.MeshBasicMaterial({ color, fog: false }), geo = new T.SphereGeometry(1, 16, 12), add = (x, y, rx, ry) => { const o = new T.Mesh(geo, m); o.position.set(x, y, 0); o.scale.set(rx, ry, 0.008); g.add(o); };
  add(0, 0, 0.024, 0.021); for (const y of [0.014, 0, -0.014]) add(0.022, y, 0.014, 0.0075); card.add(g);
  return { set({ pos, ang = 0, s = 1, show = true }) { g.visible = show; g.position.set(...pos); g.rotation.z = ang; g.scale.setScalar(s); } };
}

// ================================================= motion helpers (S4b) =========================================================
/** smooth key track that never stops at a key unless the value turns there (monotone cubic). keys [[f, v], ...] */
export function glide(K, f) {
  const n = K.length - 1; if (f <= K[0][0]) return K[0][1]; if (f >= K[n][0]) return K[n][1]; const sl = (i) => (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]), m = (i) => { if (i <= 0 || i >= n) return 0; const a = sl(i - 1), b = sl(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0; while (K[i + 1][0] <= f) i++; const h = K[i + 1][0] - K[i][0], u = (f - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * m(i + 1);
}
/** planted steps across the screen: x = where she is (m, screen right), B = the x values where both feet are down. The standing foot never slides. first = leg that swings in the first step */
export function steps(x, B, { first = 'R', lift = 40 } = {}) {
  const n = B.length - 2, dir = Math.sign(B[B.length - 1] - B[0]) || 1; let i = 0; while (i < n && (x - B[i + 1]) * dir >= 0) i++; const len = B[i + 1] - B[i], u = clamp((x - B[i]) / len), prev = i ? B[i] - B[i - 1] : len, sw = (i % 2 === 0) === (first === 'R') ? 'R' : 'L', st = sw === 'R' ? 'L' : 'R', next = i < n ? B[i + 2] - B[i + 1] : len;
  // a foot lands half a step ahead of the body: at B[i + 1] + next / 2; the standing foot stays at B[i] + len / 2; the swinging one left B[i] - prev / 2 ... so every foot keeps one place until it lifts
  const body = B[i] + len * u, stand = B[i] + len / 2, from = B[i] - prev / 2, to = B[i + 1] + next / 2; return { [st]: { out: (stand - body) / U, lift: 0 }, [sw]: { out: (lerp(from, to, u * u * (3 - 2 * u)) - body) / U, lift: lift * Math.sqrt(Math.max(0, Math.sin(Math.PI * u))) } };
}
/** n small alternating steps in place between f0 and f1 (for a shuffle in depth) */
export function shuffle(f, f0, f1, n = 3, lift = 20) { const u = clamp((f - f0) / (f1 - f0)) * n, i = Math.min(n - 1, Math.floor(u)), l = lift * Math.sin(Math.PI * (u - i)); return i % 2 ? { L: { lift: l }, R: {} } : { L: {}, R: { lift: l } }; }
/** shoulder of a rig arm on its card (metres) */
export const shoulder = (who, p, side) => hand(who, { ...p, arms: {} }, side, { a: 90, b: -180 });
/** one arm as smooth strokes from the rig's shoulder to card point h: bend +1 / -1 = elbow side, open 0..1 spreads the fingers along ang. Keep the rig's own arm out of the way with CLASP_ARMS */
export function bones(who, p, side, h, { bend = 1, open = 0, ang = 0, w = 0.034, from = null } = {}) {
  const S = from ?? shoulder(who, p, side), dx = h[0] - S[0], dy = h[1] - S[1], d = Math.hypot(dx, dy) || 1e-6, L = Math.max((ARM[who]?.L ?? 82) * U * (p.size ?? 1), d / 1.98), k = Math.sqrt(Math.max(0, L * L - (d * d) / 4)) * bend, E = [S[0] + dx / 2 - (dy / d) * k, S[1] + dy / 2 + (dx / d) * k], q = ang * D2R;
  return [[...S, ...E, w], [...E, ...h, w], [h[0], h[1], h[0] + 0.008 * Math.cos(q), h[1] + 0.008 * Math.sin(q), 0.044], ...(open > 0.02 ? fingers(h, ang, open, 0.9) : [])];
}
export const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** extras shared by the road shots. face(f, P) = plead() options for the mother; ink(f, P, c) = { actor: strokes }; more(K, cards) -> (f, P, cam) => {} for props */
export async function actExtras(S, W, ACTORS, { face = null, ink = null, more = null } = {}) {
  const K = kit(S, W), c = cards(K, Object.keys(ACTORS)), pl = face ? plead(K, c.mother) : null, L = ink ? Object.fromEntries(Object.keys(ACTORS).map((a) => [a, strokes(K, c[a], 24)])) : {}, m = more ? more(K, c) : null;
  return (f, P, cam) => { pl?.set(P.mother, face(f, P)); if (ink) { const I = ink(f, P, cam); for (const a in L) L[a].set(I[a]); } m?.(f, P, cam); };
}
/** dust kicked up by feet: hits [[f, [x, y, z], n], ...] */
export function dust(K, hits, { color = '#e6d6b4', size = 0.03, speed = 0.55, up = 0.9, life = 15 } = {}) { const B = hits.map(([f, pos, n = 6], i) => K.burst({ n, color, size, speed, up, gravity: 3.4, life }).fire(pos, f, i + 3)); return (f) => B.forEach((b) => b.step(f)); }

// ================================================= the hook: s01 (t = f) and the last frame of s22 (t = 0) =============================
export const HOOK_AT = [0.018, 0.009], HOOK_AZ = -28;
const mixCam = (a, b, k) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], k)), look: a.look.map((v, i) => lerp(v, b.look[i], k)), fov: lerp(a.fov, b.fov, k), roll: 0 });
export const HOOK_CAM = { pos: [-1.6881, 0.3319, 3.2966], look: [0.0646, -0.3741, 0.0003], fov: 41.25925925925926, roll: 0 };   // f0 = the last frame of s22 (bible/camera.json)
export const rushIn = C(0.27, 0.0, HOOK_AZ, 2.5, 0.86, 0.56, 36), hookBack = mixCam(HOOK_CAM, rushIn, -(2 / 27) / (25 / 27));   // solved so the one rush (-10..50) passes HOOK_CAM at t 0
export const hookCam = (t) => camPath([[0, hookBack], [-10, rushIn, 60]], t);
export const H = (x, d) => at(HOOK_AT, HOOK_AZ, x, d);
const MX = [[-47, -0.74], [-37, -0.68], [-29, -0.672], [0, -0.555], [15, -0.2], [30, 0]], STEPS = [-0.74, -0.675, -0.543, -0.37, -0.2, -0.125, 0];
/** five poses of the hook at t. s22 plays t -47..0 (the arms start shut and swing open), s01 plays t 0..74. t 0 = loop frame. f15: she breaks out between the men, Silas thrown aside to the left; f30: her face and arm at left, fingertips almost on his back; f58: he has heard her */
export function hook(t) {
  const burst = ss(4, 11, t), knock = ss(7, 12, t), turn = ss(25, 58, t), rest = ss(14, 30, t), heard = ss(56, 63, t), x = glide(MX, t), strain = t > 30 ? Math.sin((t - 30) * 0.42) * (1 - heard) * ss(30, 36, t) : 0;
  const mother = { pos: H(x, glide([[-47, 0.36], [0, 0.36], [30, 0.2]], t)), yaw: 58, lean: glide([[-47, 4], [-40, 4], [-29, -4], [-21, -2], [0, 13], [15, 14], [30, 2], [50, 4], [74, 3]], t) + 0.8 * strain, tilt: glide([[-47, -2], [-29, -3], [0, -7.4], [15, -10], [30, -8], [56, -8], [64, -11]], t), crouch: glide([[-47, 40], [-29, 44], [0, 66], [15, 30], [30, 30]], t), look: [0.9, glide([[-47, -0.2], [-37, -0.2], [-31, -0.7], [-23, -0.7], [-17, -0.3], [0, -0.35], [56, -0.35], [62, -0.7]], t)], expr: ex('plead'), blink: 0, legs: steps(x, STEPS, { first: 'L' }), sway: -8,
    arms: { R: A(glide([[-47, 52], [-29, 56], [-8, 86], [0, 90], [11, 93], [30, 88], [74, 88]], t) + 1.4 * strain, glide([[-47, 70], [-29, 60], [-8, 14], [0, 8], [11, 2], [30, 2]], t), { fwd: 0.6, front: true, top: true }), L: A(58, 44, { fwd: 0.6, front: true }) } };
  const jesus = { pos: H(0.6, lerp(-0.36, -0.42, ss(-20, 30, t))), yaw: lerp(145, 248, turn), lean: 3 - 3 * turn, tilt: -2 * ss(56, 64, t), look: [0, 0], expr: ex('calm'), blink: 0, legs: t < -14 ? { L: { lift: 22 * ss(-26, -14, t), out: 10 * ss(-26, -14, t) }, R: { lift: 22 * Math.sin(Math.PI * clamp((t + 47) / 18)) } } : { L: { lift: 22 * (1 - ss(4, 14, t)), out: 10 }, R: {} }, arms: { L: A(20, 10), R: A(24, 12) } };
  // Silas: bars the way (s22: opens it), then she bursts past and he reels backward to the left, arms flying, two quick steps to catch himself; the lens leaves him behind
  const sx = glide([[-47, -0.06], [-40, -0.06], [-22, 0.08], [0, 0.08], [4, 0.08], [9, -0.17], [15, -0.5], [23, -0.7], [34, -0.8]], t), reel = ss(4, 9, t) * (1 - ss(18, 32, t));
  const silas = { pos: H(sx, glide([[-47, -0.13], [4, -0.13], [10, -0.28], [15, -0.24], [34, -0.3]], t)), y: 0.1 * Math.sin(Math.PI * clamp((t - 5) / 9)), yaw: -32 + 8 * reel, crouch: glide([[-47, 24], [-41, 32], [-29, 4], [-18, 8], [-3, 46], [0, 46], [4, 50], [9, 4], [15, 20], [34, 10]], t), lean: glide([[-47, -5], [-41, -7], [-27, 10], [-15, 8], [-3, 4], [0, 4], [4, 7], [10, -17], [17, -13], [32, 0]], t), tilt: glide([[-47, 2], [-41, 4], [-25, -7], [-15, -5], [-3, 4], [0, 4], [4, 6], [11, -9], [18, 5], [32, 2]], t), look: t < 6 ? [-0.8, 0.3] : [0.8, 0.1], expr: ex(t < 6 ? 'brace' : 'surprise'), blink: 0,
    legs: t < 4 ? { L: { out: -14, lift: 18 * Math.sin(Math.PI * clamp((t + 40) / 10)) }, R: { out: 26, lift: 18 * Math.sin(Math.PI * clamp((t + 31) / 10)) } } : { L: { out: lerp(-14, -40, ss(4, 9, t)) + 30 * ss(18, 28, t), lift: 34 * Math.sin(Math.PI * clamp((t - 5) / 8)) }, R: { out: lerp(26, 44, ss(4, 9, t)) - 34 * ss(13, 20, t), lift: 34 * Math.sin(Math.PI * clamp((t - 11) / 9)) } },
    arms: { R: A(glide([[-47, 66], [-41, 60], [-27, 136], [-23, 130], [-15, 130], [-3, 86], [0, 86], [4, 84], [10, 128], [18, 112], [32, 30]], t), 4 + 24 * reel, { front: true }), L: A(glide([[-47, 64], [-40, 58], [-25, 128], [-21, 123], [-13, 123], [-2, 66], [0, 66], [3, 62], [9, 122], [16, 108], [32, 24]], t), 4 + 24 * reel, { front: true }) } };
  const pa = glide([[-47, 64], [-39, 58], [-24, 130], [-20, 125], [-12, 125], [-1, 58], [0, 58], [6, 58], [12, 112], [16, 108], [28, 24]], t);
  const peter = { pos: H(t < 1 ? glide([[-47, -0.2], [-40, -0.2], [-26, -0.16], [-16, -0.16], [-3, -0.23], [1, -0.23]], t) : lerp(-0.23, -0.4, ss(9, 27, t)), lerp(-0.95, -0.5, rest)), size: 1.08, rise: lerp(40, 10, rest), yaw: -20, lean: -2 + 6 * knock + (t < 0 ? glide([[-47, -3], [-39, -4], [-24, 8], [-14, 6], [-2, 0], [0, 0]], t) : 0), look: [-0.5 + 1.1 * ss(14, 20, t), 0.5], expr: ex(t < 8 ? 'brace' : 'worry'), blink: 0, legs: shuffle(t, 10, 28, 4, 18), arms: { L: A(pa, glide([[-47, 4], [-25, 10], [0, 24], [7, 24], [12, 10]], t), { fwd: glide([[-47, 0.1], [-25, 0.2], [0, 0.75], [7, 0.75], [12, 0.2]], t), front: true }), R: A(t < 1 ? glide([[-47, 66], [-41, 60], [-26, 130], [-22, 125], [-14, 125], [-2, 58], [1, 58]], t) : lerp(58, -30, ss(10, 18, t)), lerp(24, 0, ss(10, 18, t)), { fwd: lerp(0.75, 0, ss(10, 18, t)), front: t < 14 }) } };
  const samaritan = { pos: H(0.31, lerp(-1.13, -0.7, rest)), size: 1.08, rise: lerp(34, -46, rest), yaw: -28, lean: lerp(-1, 4, rest), look: [-0.8, 0.4], expr: ex('brace'), blink: 0, legs: shuffle(t, 13, 30, 4, 18), arms: { L: A(t < 1 ? glide([[-47, 90], [-35, 92], [-21, 120], [-5, 88], [0, 84]], t) : lerp(84, -34, rest), 4 - 4 * rest, rest > 0.3 ? { front: false } : {}), R: A(84, 4) } };
  return { mother, jesus, silas, peter, samaritan };
}
const GRAB = [0.258, 0.53];
/** a short sleeve of the owner's own cloth round the start of a stroke arm from o toward e */
export const sleeve = (o, e, q, w, col) => { const l = Math.hypot(e[0] - o[0], e[1] - o[1]) || 1, z = mix2(o, e, Math.min(1, q / l)); return [[...o, ...z, w + 0.016], [...o, ...z, w, col]]; };
/** the one arm that crosses in front of her: the Samaritan's hand coming down on her forearm; card points of her card. Peter's arm stays on his own card, behind her, and drops */
export function hookArms(t, P) {
  const k = ss(17, 28, t); if (k <= 0) return []; const c = hookCam(t), m = P.mother, sh = (p, x, y) => onCard(c, m, fromCard(c, p, [x * p.size, (y + (p.rise ?? 0) * U) * p.size]));
  const s = sh(P.samaritan, -0.005, 0.485), g = [lerp(s[0], GRAB[0], k), lerp(s[1], GRAB[1], k)];
  return [[...s, ...g, 0.032], [g[0], g[1], g[0] - 0.006, g[1] - 0.012, 0.046], ...[0, 1].map((i) => [g[0] - 0.012 + 0.014 * i, g[1] - 0.004, g[0] - 0.016 + 0.014 * i, g[1] - 0.026, 0.003, '#6a4434'])];
}
/** her face and fingers at hook time t: mouth small at the loop frame, wide open and calling from f8, catching her breath when he turns (f58) */
export const hookFace = (t) => ({ brow: 1, mouth: 'call', open: glide([[-47, 0.4], [-35, 0.4], [-27, 0.85], [-17, 0.75], [-4, 0.62], [0, 0.62], [4, 0.62], [12, 1.12], [30, 1], [54, 1], [62, 0.6]], t) });
export const hookFingers = (t, P) => { const h = hand('mother', P.mother, 'R'); return t < 5 ? null : [...fingers([h[0] + 0.004, h[1]], 4, ss(5, 11, t)), ...hookArms(t, P)]; };
/** extras for s01 (off 0) and for s22 (off = minus its last frame): export const extras = (S, W) => hookExtras(S, W, ACTORS, off) */
export async function hookExtras(S, W, ACTORS, off = 0) {
  const K = kit(S, W), c = cards(K, Object.keys(ACTORS)), pl = plead(K, c.mother), fi = strokes(K, c.mother, 24), g = (x, d) => { const p = H(x, d); return [p[0], G, p[2]]; };
  const du = dust(K, [[1, g(-0.5, 0.36), 5], [8, g(-0.37, 0.32), 7], [13, g(-0.45, -0.2), 8], [15, g(-0.2, 0.28), 7], [19, g(-0.66, -0.22), 6], [26, g(-0.02, 0.22), 5]]); return (f, P) => { const t = f + off; pl.set(P.mother, hookFace(t)); fi.set(hookFingers(t, P)); du(t); };
}
const hstr = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
/** hook(t) with the same life layer s01 gets, for t <= 0 (s22 switches its own off): at t 0 it equals s01 f0 exactly */
export const hookLive = (t) => Object.fromEntries(Object.entries(hook(t)).map(([a, p]) => [a, livePose(p, t, hstr(a), 1)]));

// ================================================= the paw plate (s02) ===========================================================
/** solid dark plate, gold rule, one big cream paw print. set({ pos, cam, rz, show }) turns it square to the lens */
export function pawPlate(K, { w = 0.46, h = 0.42 } = {}) {
  const T = K.T, cv = document.createElement('canvas'); cv.width = 1104; cv.height = 1008; const x = cv.getContext('2d'), X = cv.width, Y = cv.height, dot = (a, b, r, q, rot = 0) => { x.beginPath(); x.ellipse(X / 2 + a, Y / 2 + b, r, q, rot, 0, 7); x.fill(); };
  x.fillStyle = '#1d1524'; x.fillRect(0, 0, X, Y); x.strokeStyle = '#d9a94c'; x.lineWidth = 22; x.strokeRect(38, 38, X - 76, Y - 76); x.fillStyle = '#fbf0d6';
  dot(-228, -40, 74, 100, -0.42); dot(-88, -196, 78, 112, -0.12); dot(88, -196, 78, 112, 0.12); dot(228, -40, 74, 100, 0.42); dot(0, 128, 150, 122); dot(-92, 196, 88, 74, 0.3); dot(92, 196, 88, 74, -0.3);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const face = new T.MeshBasicMaterial({ map: t, fog: false }), side = new T.MeshBasicMaterial({ color: '#3a2c1c', fog: false }); face.color.setScalar(0.92); const g = new T.Mesh(new T.BoxGeometry(w, h, 0.035), [side, side, side, side, face, side]); g.castShadow = true; K.stage.add(g);
  return { obj: g, set({ pos, cam, show = true, rz = 0 }) { g.visible = show; if (!show) return; const d = [0, 1, 2].map((i) => cam.pos[i] - cam.look[i]); g.position.set(...pos); g.rotation.set(-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2]), rz, 'YXZ'); } };
}
