// _c.mjs: helpers of S4 engineer B (s03 s04 s05 s09 s10 s11): bedside stool and bread, Peter's bag, paw prints in the dust, gait, small timing tools. Loads in node (bake) and in the browser.
import { G, ss, clamp, lerp, roundLoaf } from './_a.mjs';
export * from './_a.mjs';
/** screen px of a world point (1080 x 1920): [x, y, px per metre] */
export function px(c, w) {
  const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const fw = n(c.look.map((v, i) => v - c.pos[i])), r = n(X(fw, [0, 1, 0])), u = X(r, fw), d = w.map((v, i) => v - c.pos[i]), z = D(d, fw), t = Math.tan((c.fov * Math.PI) / 360); return [540 + (960 * D(d, r)) / (z * t), 960 - (960 * D(d, u)) / (z * t), 960 / (z * t)];
}
/** authored blink: shut at each listed frame, 2-3 f either side */
export const blinks = (f, at, w = 2.6) => clamp(Math.max(0, ...at.map((b) => 1.25 - Math.abs(f - b) / w)));
/** a bump: 0 outside a..b, 1 in the middle */
export const bump = (a, b, f) => (f <= a || f >= b ? 0 : Math.sin((Math.PI * (f - a)) / (b - a)) ** 2);
/** steps for the lineup legs: dist metres walked, amp 0..1, stride metres per full cycle */
export function steps(dist, amp = 1, stride = 0.3, big = 1) {
  const p = (dist / stride) * 2 * Math.PI, s = Math.sin(p), c = Math.cos(p), k = amp * big;
  return { legs: { L: { out: 26 * c * k, lift: 30 * Math.max(0, -s) * k }, R: { out: -26 * c * k, lift: 30 * Math.max(0, s) * k } }, rise: 7 * Math.abs(s) * k, swing: c * amp };
}

// ---- her bedside (s03, s05): same stool, same small loaf, untouched
export const STOOL = [0.34, G, -0.36];
export function bedside(K, W) {
  const W1 = '#8a5a36', W2 = '#744829', W3 = '#5d3820', leg = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x * 0.095, 0, z * 0.075, 0.035, 0.27, 0.035, W3]));
  K.build({ pos: STOOL, parts: [...leg, [0, 0.1, 0.075, 0.17, 0.028, 0.024, W2], ...[-1, 0, 1].map((i) => [i * 0.082, 0.265, 0, 0.08, 0.035, 0.22, i ? W1 : W2]), [0, 0.3, 0.002, 0.2, 0.006, 0.19, '#f0e2c4'], [0, 0.262, 0.113, 0.15, 0.042, 0.005, '#e6d5b2']] });   // plank seat, a cloth, the bread on it
  const l = roundLoaf(K, { r: 0.075, u: 0.0075, thick: 0.75, light: W.cardLight, line: 0.005 }); return () => l.set({ pos: [STOOL[0], G + 0.314, STOOL[2]], rx: -Math.PI / 2 });
}

// ---- unlit boxes [x, y, z, w, h, d, colour] (centres) in a card, in the card's light
function boxes(K, parent, parts, light) {
  const T = K.T, P = [], Q = [], I = [], c = new T.Color(), F = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 1], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], 0.8], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], 0.88], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], 1.1], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], 0.66]];
  for (const [x, y, z, w, h, d, col] of parts) for (const q of F) {
    const v = P.length / 3; for (let i = 0; i < 4; i++) { P.push(x + (q[i][0] - 0.5) * w, y + (q[i][1] - 0.5) * h, z + (q[i][2] - 0.5) * d); c.set(col); Q.push(...[c.r, c.g, c.b].map((k) => Math.min(1, k * q[4]))); }
    I.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I);
  const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); if (light) m.color = light; const o = new T.Mesh(g, m); parent.add(o); return o;
}
/** Peter's open shoulder bag on his card: origin = middle of the mouth of the bag; the loaf stands behind the front panel */
export const BAG_W = 0.25;
export function bag(K, card, light) {
  const T = K.T, g = new T.Group(), B = ['#7d5130', '#8a5c38', '#74492a'], I = '#150b08', O = [[0, -0.075, -0.004, BAG_W + 0.022, 0.172, 0.012, I], [0, -0.075, 0.084, BAG_W + 0.022, 0.172, 0.01, I]]; card.add(g);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) O.push([((-2.5 + i) * BAG_W) / 6, -0.126 + j * 0.05, 0.093, BAG_W / 6, 0.05, 0.016, B[(i * 5 + j * 7) % 3]]);
  O.push([0, -0.006, 0.096, BAG_W, 0.022, 0.022, '#5f3a20'], [0, -0.07, 0.1, 0.036, 0.04, 0.016, '#d9a94c']); boxes(K, g, O, light);
  return { obj: g, set({ pos, rz = 0 }) { g.position.set(pos[0], pos[1], 0.012); g.rotation.z = rz; } };
}

// ---- a trail of puppy paw prints pressed in the dust: [[x, z, heading deg, size], ...]; stretched along the view so they read at a low lens
export function pawPrints(K, L, { dark = '#7d5c36', rim = '#f0dcb0', deep = 1.9 } = {}) {
  const T = K.T, g = new T.Group(), c = new T.CircleGeometry(0.5, 22).rotateX(-Math.PI / 2); K.stage.add(g);
  const M = [rim, dark].map((color) => new T.MeshBasicMaterial({ color, fog: false, transparent: true, opacity: 0.94, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  for (const [x, z, rot, s] of L) {
    const p = new T.Group(), q = new T.Group(); p.position.set(x, G + 0.028, z); p.scale.set(s, 1, s * deep); q.rotation.y = (-rot * Math.PI) / 180; p.add(q); g.add(p);
    for (const k of [0, 1]) for (const [u, v, w, h] of [[0, 0.2, 0.56, 0.46], [-0.36, -0.12, 0.22, 0.3], [-0.13, -0.33, 0.23, 0.32], [0.13, -0.33, 0.23, 0.32], [0.36, -0.12, 0.22, 0.3]]) {
      const o = new T.Mesh(c, M[k]); o.position.set(u, k * 0.001, v + (k ? 0 : 0.035)); o.scale.set(w + (k ? 0 : 0.07), 1, h + (k ? 0 : 0.07)); o.renderOrder = 1 + k; q.add(o); } }
  return g;
}
/** "Lord, help me": opening of the mouth (0 = lips closed) at s09 frame f */
const LIPS = [[72, 0.5], [74, 1.05], [77, 0.85], [79, 0.45], [81, 0.8], [84, 0.95], [86, 0.35], [87, 0], [89, 0.6], [91, 0.8], [93, 0.45], [95, 0]];
export function lordHelpMe(f) { if (f < 72 || f >= 95) return 0; let i = 0; while (LIPS[i + 1][0] <= f) i++; return lerp(LIPS[i][1], LIPS[i + 1][1], ss(LIPS[i][0], LIPS[i + 1][0], f)); }
