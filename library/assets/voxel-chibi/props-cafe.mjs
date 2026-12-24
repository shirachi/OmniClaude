// @reel forty-minutes-late
// voxel-chibi cafe props (browser, engine3d), 2026-12-17, forty-minutes-late. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import * as C from '../../../library/assets/voxel-chibi/props-cafe.mjs';
//   export async function extras(S, W) { const K = kit(S, W), box = C.ringBox(K); return (f, poses, cam) => { box.set({ pos: C.handPoint(poses.he, cam, 'R'), open: 0.4, glow: 1 }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ...state }) }. pos = base centre unless noted. Every state key falls back to its default on every call, so set() is a pure
// function of what you pass: call it every frame, ease the 0..1 keys in the perf. f = any frame count (idle motion only). Chibi metres, ground y -0.8. Faces point to +z (ry turns them).
// Proof: reels/_forty_props_proof (bash go.sh). Cast looks: ACTORS 'youngwoman_wet' (NOT youngwoman:wet) and 'youngman:noscarf'.
// | call (options)                              | set() state (default)                                                                                     | size (m) |
// | ringBox(K, { color })                       | open 0..1 (0), glow 0..1 (0), spread halo size (1), f. open 0.15 = the crack of light                      | 0.12 wide |
// | phone(K, { text })  pos = centre            | type 0..1 (0) text in the input bar (needs sent 0), sent 0..1 (1) bubble pops, dim 0..1 (0), lit halo (0.25) | 0.34 x 0.62; s 0.3 in a hand |
// | toyCars(K, { n, colors })                   | jolt 0..1 (0 = 1 = rest) the bump runs back to front, lights 0..1 (0.7), f                                 | row of 6 = 1.6 along x, noses +x |
// | heart(K, { w })  pos = centre               | crack 0..1, drop 0..1 (right half falls by fall 0.62), snap 0..1 (halves fly in and lock; 1 = whole), beat 0..1, f | 0.36 |
// | card(K, { w, h, rows })  pos = bottom centre | pop 0..1 (1), grow 0..1 (size 1 -> 2.3 and leans over), write 0..1 FORGOT, write2 0..1 DOESN'T CARE, tear 0..1, hover 0..1 (the blank halves side by side), gap (0.2), f | 0.62 x 0.56 |
// | cardHalf(side, { pos, s, gap })             | -> centre [x, y, z] of a hovering half of card(), for the swap to ruleCard                                 | |
// | cardPen(line 1|2, k, { pos, s, ry })        | -> world point of the pen tip while write / write2 = k (pure, works in node)                               | |
// | ruleCard(K, { kind: 'myday'|'you', side: 'L'|'R' })  pos = centre | flip 0..1 (0 blank -> 1 drawn), pop (1), f. Same torn shape as card's half (you = L, myday = R): swap on one frame | 0.31 x 0.56 |
// | marker(K, { color })  pos = its tip         | rz (0.5 = leans right)                                                                                    | 0.18 long |
// | shoe(K, { color })  pos = sole centre, toe +x | drip 0..1 (0), f                                                                                        | 0.15 long; s 0.5 on her foot |
// | checkTray(K)                                | land 0..1 (1) falls and bounces                                                                           | 0.26 wide |
// | paperDolls(K, { n })                        | apart 0..1 (1) = back to back, 0 = facing each other, f                                                     | 3 couples 0.8 wide, 0.21 high |
// | magnifier(K, { r })  pos = lens centre      | rz (handle down right)                                                                                    | lens r 0.15 |
// | couplesPlate(K)  pos = centre               | plate UNHAPPY COUPLES                                                                                     | 0.46 x 0.1 |
// | bus(K)                                      | steam 0..1 (1), hazard 0..1 (1, blinks with f), f. Nose +z                                                 | 0.9 x 1.15 x 2.2 |
// | scarfOn(K, { who, light })                  | pose (her life-wrapped pose from extras), cam, k 0..1 (1 = worn), from: [handL, handR] (then k 0..0.55 = the cloth travels from his hands to her shoulders, 0.55..1 = it settles), f. light: () => W.cardLight | on the card |
// | drips(K, { n })                             | pos = her ground point, cam, k 0..1 (1), f                                                                 | 0.4 wide |
// | puddle(K)                                   | k 0..1 (1) size, splash (frames since a foot hit it, null), f                                             | r 0.26 |
// | chestLight(K, { color })                    | pos, or pose + cam (her chest), k 0..1 (1), f. Also a warm light for faces (s 2)                           | halo 0.5 |
// | spilledCup(K)                               | tip 0..1 (0), spill 0..1 (0) coffee runs to +x                                                             | 0.11; pool 0.34 |
// | wallClock(K)  pos = centre                  | sweep 0..1 (0 = 7:00, 1 = 7:40), plate (true): its text flips 7:00 -> 7:40 at the end                      | r 0.2 + plate |
// | versePlate(K)                               | = props-bible openBible with tag 1 SAMUEL 16:7: pos, ry, rx, s, warm                                        | 0.66 x 0.46 |
// | handPoint(pose, cam, side, { who, lift, toward }), footPoint(...), chestPoint(...) | -> world points on the card of who = 'youngman' | 'youngwoman'; any yaw, seated, kneeling, leaning | |
import { openBible } from './props-bible.mjs';
import { plate } from './props-story.mjs';
import { PAL, SCARF } from './props-cafe-scarf.mjs';
const G = -0.8, PI = Math.PI, D2R = PI / 180, INK = '#0d0b0b', RED = '#e0322c', BU = 1.45 / 1009;   // BU: metres per rig unit (chibi-bake HEIGHT_M / HEIGHT)
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; }, mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

function tools(K) {
  const T = K.T, lam = (c, e = 0.35) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e }), basic = (c, k = 1, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), ...o });
  const ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const mesh = (par, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !o.material.transparent; par.add(o); return o; };
  /** box with the cast's black outline: a slightly larger inside-out copy (t = its width, 0 = none) */
  const box = (par, w, h, d, x, y, z, m, t = 0.006) => { const o = mesh(par, new T.BoxGeometry(w, h, d), m, x, y, z); if (t) o.add(new T.Mesh(new T.BoxGeometry(w + 2 * t, h + 2 * t, d + 2 * t), ink)); return o; };
  const cyl = (par, r0, r1, h, x, y, z, m, t = 0.006, n = 28) => { const o = mesh(par, new T.CylinderGeometry(r0, r1, h, n), m, x, y, z); if (t) o.add(new T.Mesh(new T.CylinderGeometry(r0 + t, r1 + t, h + 2 * t, n), ink)); return o; };
  const canvas = (W, H) => { const cv = document.createElement('canvas'); cv.width = Math.round(W); cv.height = Math.round(H); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; return { cx: cv.getContext('2d'), tex, W: cv.width, H: cv.height }; };
  const shapeOf = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  /** flat shape with depth d and outline t; m may be [caps, sides] */
  const slab = (par, shape, d, m, t = 0.008, seg = 24) => { const geo = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -d / 2), o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; par.add(o);
    const hg = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: t, bevelThickness: t, bevelSegments: 1, curveSegments: seg }).translate(0, 0, -d / 2); o.add(new T.Mesh(hg, ink)); return o; };
  let gt = null; const glowTex = () => { if (gt) return gt; const c = canvas(128, 128), g = c.cx.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.18, 0.62], [0.45, 0.2], [0.75, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.cx.fillStyle = g; c.cx.fillRect(0, 0, 128, 128); return (gt = c.tex); };
  const glow = (par, color, size, x = 0, y = 0, z = 0, map) => { const s = new T.Sprite(new T.SpriteMaterial({ map: map ?? glowTex(), color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); s.renderOrder = 6; par.add(s); return s; };
  return { T, lam, basic, ink, group, mesh, box, cyl, canvas, shapeOf, slab, glow };
}

// ---- hand lettering: single-stroke marker capitals, y up, height 1 ---------------------------------------------------------
const cv = (cx, cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * D2R; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const GL = {
  F: [0.56, [[[0.02, 1], [0, 0]], [[0, 0.99], [0.56, 1.02]], [[0.01, 0.53], [0.46, 0.54]]]],
  O: [0.76, [cv(0.38, 0.5, 0.38, 0.5, 100, 460, 28)]],
  R: [0.62, [[[0, 1], [0.01, 0]], [[0, 1], ...cv(0.3, 0.75, 0.3, 0.25, 88, -90, 14), [0.01, 0.5]], [[0.26, 0.5], [0.62, 0]]]],
  G: [0.76, [[...cv(0.4, 0.5, 0.4, 0.5, 48, 325, 22), [0.74, 0.42], [0.42, 0.43]]]],
  T: [0.66, [[[0, 1], [0.66, 1.01]], [[0.33, 1], [0.34, 0]]]],
  D: [0.68, [[[0.01, 1], [0, 0]], [[0, 1], ...cv(0.2, 0.5, 0.48, 0.5, 88, -88, 18), [0, 0]]]],
  E: [0.54, [[[0.01, 1], [0, 0]], [[0, 1], [0.54, 1.01]], [[0, 0.52], [0.44, 0.53]], [[0, 0], [0.55, 0.01]]]],
  S: [0.6, [[...cv(0.31, 0.75, 0.27, 0.25, 35, 265, 14), ...cv(0.3, 0.25, 0.3, 0.25, 82, -148, 14)]]],
  N: [0.64, [[[0, 0], [0.01, 1]], [[0.01, 1], [0.63, 0]], [[0.63, 0], [0.64, 1]]]],
  "'": [0.1, [[[0.08, 1.05], [0.03, 0.78]]]],
  C: [0.7, [cv(0.4, 0.5, 0.4, 0.5, 46, 314, 20)]],
  A: [0.72, [[[0, 0], [0.36, 1.02]], [[0.36, 1.02], [0.72, 0]], [[0.13, 0.35], [0.59, 0.35]]]],
  M: [0.82, [[[0, 0], [0.05, 1]], [[0.05, 1], [0.41, 0.3]], [[0.41, 0.3], [0.77, 1]], [[0.77, 1], [0.82, 0]]]],
  Y: [0.66, [[[0, 1], [0.33, 0.48]], [[0.66, 1.01], [0.33, 0.48]], [[0.33, 0.48], [0.33, 0]]]],
  U: [0.66, [[[0, 1], [0, 0.35], ...cv(0.33, 0.33, 0.33, 0.33, 180, 360, 14), [0.66, 1]]]], ' ': [0.34, []],
};
const strokesOf = (text) => { const out = []; let x = 0; [...text].forEach((ch, i) => { const [w, st] = GL[ch] ?? GL[' '], dy = 0.05 * (hash(i * 3.1 + text.length) - 0.5), r = 0.05 * (hash(i * 5.7 + text.length) - 0.5); for (const s of st) out.push(s.map(([a, b]) => [x + a - r * (b - 0.5), b + dy + r * (a - w / 2)])); x += w + 0.2; }); return { s: out, w: x - 0.2 }; };
/** text laid into rows [{ t, x, y, w, h }] (0..1 of the sheet, y down; aspect = sheet w / h) -> strokes in sheet units with their lengths */
function layout(rows, aspect) { const out = []; for (const r of rows) { const q = strokesOf(r.t), sx = Math.min((r.h / aspect) * 1.15, r.w / q.w), x0 = r.x + (r.w - q.w * sx) / 2; for (const s of q.s) { const p = s.map(([a, b]) => [x0 + a * sx, r.y + (1 - b) * r.h]); let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot((p[i][0] - p[i - 1][0]) * aspect, p[i][1] - p[i - 1][1]); out.push({ p, L, A: aspect }); } } return out; }
const LIFT = 0.05;   // pen-up time between strokes, as a length
function penPath(st, k) {
  let left = clamp(k) * st.reduce((a, s) => a + s.L + LIFT, 0); const done = []; let tip = st[0]?.p[0] ?? [0, 0];
  for (const s of st) { if (left <= 0) break; const pts = [s.p[0]]; let u = Math.min(left, s.L); tip = s.p[0];
    for (let i = 1; i < s.p.length && u > 1e-6; i++) { const a = s.p[i - 1], b = s.p[i], l = Math.hypot((b[0] - a[0]) * s.A, b[1] - a[1]), q = Math.min(1, u / (l || 1e-6)); tip = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; pts.push(tip); u -= l; }
    done.push(pts); left -= s.L + LIFT; }
  return { done, tip };
}
const inkStrokes = (c, W, H, st, k, lw, color = '#14100e') => { if (k <= 0) return; c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; for (const pts of penPath(st, k).done) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); if (pts.length === 1) c.lineTo(pts[0][0] * W + 0.1, pts[0][1] * H); c.stroke(); } };

// ---- points on the characters' cards ---------------------------------------------------------------------------------------
const RIG = {   // from <name>/v3/lineup.json + cast.json through the rig's own sums (rig units, y up from the feet)
  youngman: { k: 0.7784, top: 435.34, hem: 174.58, leg: 190.48, bodyW: 113, shY: 37, armW: 53, armH: 284, H: 318, hip: 66.11 },
  youngwoman: { k: 0.804, top: 405.93, hem: 158.3, leg: 172.85, bodyW: 104, shY: 34, armW: 52, armH: 261, H: 291, hip: 60.5 },
};
const rigOf = (who) => RIG[String(who ?? '').startsWith('youngwoman') ? 'youngwoman' : 'youngman'];
/** how a card stands for a pose and camera: az, yaw on the card, and world(x right, y up, toward the lens) for rig units */
function cardFrame(pose, cam, R) {
  const p = pose.pos ?? [0, G, 0], az = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), yawD = pose.yaw ?? (pose.heading ?? az / D2R) - az / D2R, sq = pose.sq ?? 1, M = BU * (pose.size ?? 1), le = (pose.lean ?? 0) * D2R;
  const down = R.leg * (0.5 * clamp(pose.sit ?? 0) + 0.62 * clamp(pose.kneel ?? 0)) + (pose.crouch ?? 0) - (pose.rise ?? 0);
  const leanPt = (x, y) => { const v = y - R.hem; return [x * Math.cos(le) + v * Math.sin(le), R.hem - x * Math.sin(le) + v * Math.cos(le)]; };
  const world = (x, y, toward = 0.03) => { const dx = (x * M) / Math.sqrt(sq), dy = y * M * sq; return [p[0] + dx * Math.cos(az) + toward * Math.sin(az), p[1] + (pose.y ?? 0) + dy, p[2] - dx * Math.sin(az) + toward * Math.cos(az)]; };
  return { p, az, yawD, yaw: yawD * D2R, sq, M, down, leanPt, world };
}
/** world point of a hand for a pose and the shot camera: lift = metres above its centre, toward = metres toward the lens */
export function handPoint(pose, cam, side = 'R', { who = 'youngman', lift = 0, toward = 0.03 } = {}) {
  const R = rigOf(who), F = cardFrame(pose, cam, R), AW = R.armW * R.k, piv = AW * 0.42, L = (R.armH * R.k - piv - AW * 0.3) / 2, SH = Math.max(R.bodyW * R.k - AW * 0.28, R.bodyW * R.k * 0.6), SY = R.top - F.down - R.shY * R.k - piv * 0.3;
  const a = pose.arms?.[side] ?? { a: 6, b: 4 }, s = side === 'L' ? -1 : 1, aa = a.a + 24 * clamp((90 - a.a) / 70), a1 = aa * D2R, a2 = (aa + (a.b ?? 0)) * D2R, ph = ((a.fwd ?? 0) * PI) / 2, r = L * (Math.sin(a1) + Math.sin(a2));
  const X = s * (SH + r * Math.cos(ph)), Z = r * Math.sin(ph), x = X * Math.cos(F.yaw) + Z * Math.sin(F.yaw), q = F.leanPt(x, SY - L * (Math.cos(a1) + Math.cos(a2))), w = F.world(q[0], q[1], toward); w[1] += lift; return w;
}
/** world point of a foot's sole (standing legs; follows pose.legs out / lift) */
export function footPoint(pose, cam, side = 'R', { who = 'youngwoman', toward = 0.03, lift = 0.022 } = {}) { const R = rigOf(who), F = cardFrame(pose, cam, R), l = pose.legs?.[side] ?? {}, s = side === 'L' ? -1 : 1; return F.world(s * R.hip * Math.cos(F.yaw) + (l.out ?? 0) + 6 * Math.sin(F.yaw), (l.lift ?? 0) + lift / F.M, toward); }
/** world point of the chest */
export function chestPoint(pose, cam, { who = 'youngwoman', toward = 0.03 } = {}) { const R = rigOf(who), F = cardFrame(pose, cam, R), q = F.leanPt(8 * Math.sin(F.yaw), R.top - F.down - 78); return F.world(q[0], q[1], toward); }

// ---- ring box --------------------------------------------------------------------------------------------------------------
export function ringBox(K, { color = '#7a1526', inside = '#1d2550' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), m = t.lam(color, 0.4), lin = t.lam(inside, 0.18), gold = t.lam('#ffb81e', 0.55), w = 0.12, d = 0.1, h = 0.052;
  t.box(g, w, h, d, 0, h / 2, 0, m, 0.005); t.box(g, w + 0.004, 0.007, d + 0.004, 0, h - 0.004, 0, gold, 0); const pad = t.box(g, w - 0.018, 0.02, d - 0.018, 0, h + 0.002, 0, lin, 0); t.box(pad, 0.05, 0.004, 0.012, 0, 0.0105, 0.004, t.lam('#0e1330', 0.3), 0);
  const ring = t.group(g); ring.position.set(0, h + 0.033, 0.004); const tor = t.mesh(ring, new T.TorusGeometry(0.023, 0.0055, 10, 28), gold); tor.add(new T.Mesh(new T.TorusGeometry(0.023, 0.0085, 10, 28), t.ink));
  const gem = t.mesh(ring, new T.OctahedronGeometry(0.0145), t.basic('#bfeaff', 0.85), 0, 0.034, 0); gem.add(new T.Mesh(new T.OctahedronGeometry(0.019), t.ink));
  const lid = t.group(g); lid.position.set(0, h, -d / 2); t.box(lid, w, 0.034, d, 0, 0.018, d / 2, m, 0.005); t.box(lid, w - 0.018, 0.004, d - 0.018, 0, -0.001, d / 2, lin, 0); t.box(lid, 0.02, 0.016, 0.008, 0, 0.008, d + 0.003, gold, 0.003);
  const halo = t.glow(g, '#ff9d2a', 0.5, 0, h + 0.03, -0.006), core = t.glow(g, '#ffb84a', 0.2, 0, h + 0.03, 0.055), star = t.glow(g, '#ffffff', 0.1, 0, h + 0.067, 0.06), seam = t.mesh(g, new T.BoxGeometry(w + 0.002, 0.001, 0.002), t.basic('#ffd36a', 1), 0, h, d / 2 + 0.006);
  { const c = t.canvas(64, 64), x = c.cx; x.translate(32, 32); x.fillStyle = '#fff'; for (const [a, b] of [[30, 3], [3, 30]]) { x.beginPath(); x.moveTo(-a, 0); x.lineTo(0, -b); x.lineTo(a, 0); x.lineTo(0, b); x.fill(); } star.material.map = c.tex; star.material.needsUpdate = true; }
  return { obj: g, set(o = {}) {
    place(g, o); const op = clamp(o.open ?? 0), gl = clamp(o.glow ?? 0), f = o.f ?? 0, vis = gl * ss(0, 0.12, op), sp = o.spread ?? 1; lid.rotation.x = -1.95 * op; ring.visible = pad.visible = op > 0.02;
    halo.visible = core.visible = vis > 0.01; halo.scale.setScalar(sp * lerp(0.28, 0.62, op) * (1 + 0.03 * Math.sin(f * 0.21))); halo.material.opacity = 0.62 * vis; core.scale.setScalar(sp * lerp(0.2, 0.5, op)); core.material.opacity = 0.2 * vis;
    star.visible = vis > 0.01 && op > 0.45; star.material.opacity = vis * (0.55 + 0.45 * Math.sin(f * 0.17)); star.material.rotation = 0.3 * Math.sin(f * 0.07); star.scale.setScalar(0.05 + 0.018 * Math.sin(f * 0.17));
    seam.visible = gl > 0.01 && op > 0.01 && op < 0.6; seam.scale.y = 1 + 60 * op; seam.position.y = h + 0.03 * op; seam.material.color.set('#ffd36a').multiplyScalar(0.4 + 0.7 * gl); return this;
  } };
}

// ---- phone -----------------------------------------------------------------------------------------------------------------
export function phone(K, { text = 'Are you close?', w = 0.34, h = 0.62, body = '#23262e' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), c = t.canvas(720, (720 * (h - 0.03)) / (w - 0.03)), x = c.cx, W = c.W, H = c.H; let key = '';
  const rr = (a, b, ww, hh, r) => { const s = new T.Shape(); s.moveTo(a + r, b); s.lineTo(a + ww - r, b); s.absarc(a + ww - r, b + r, r, -PI / 2, 0); s.lineTo(a + ww, b + hh - r); s.absarc(a + ww - r, b + hh - r, r, 0, PI / 2); s.lineTo(a + r, b + hh); s.absarc(a + r, b + hh - r, r, PI / 2, PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, PI, 1.5 * PI); return s; };
  t.slab(g, rr(-w / 2, -h / 2, w, h, 0.045), 0.03, t.lam(body, 0.35), 0.01); const scr = new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), new T.MeshBasicMaterial({ map: c.tex, transparent: true })); scr.position.z = 0.0265; scr.renderOrder = 2; g.add(scr);
  t.box(g, 0.05, 0.05, 0.008, -w * 0.28, h * 0.36, -0.03, t.lam('#0f1116', 0.3), 0); const halo = t.glow(g, '#7fb0ff', 1, 0, 0, -0.03);
  const draw = (ty, sent, dim) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 66); x.clip(); x.fillStyle = '#dfeaf6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#35507c'; x.fillRect(0, 0, W, 190); x.fillStyle = '#f7c98f'; x.beginPath(); x.arc(100, 112, 52, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#5a2c17'; x.beginPath(); x.arc(100, 112, 50, PI, PI * 2); x.quadraticCurveTo(112, 70, 50, 112); x.fill();
    x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.roundRect(180, 96, 250, 30, 15); x.fill();   // her picture and a blank bar instead of a name: no second text
    x.fillStyle = '#ffffff'; x.fillRect(0, H - 150, W, 150); x.fillStyle = '#e6ebf2'; x.beginPath(); x.roundRect(30, H - 120, W - 190, 90, 45); x.fill(); x.fillStyle = '#2f7bf0'; x.beginPath(); x.arc(W - 85, H - 75, 46, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(W - 102, H - 98); x.lineTo(W - 58, H - 75); x.lineTo(W - 102, H - 52); x.fill();
    x.textBaseline = 'middle'; x.textAlign = 'left'; if (ty > 0 && sent <= 0) { x.fillStyle = '#1a2233'; x.font = '700 54px Arial'; x.fillText(text.slice(0, Math.round(ty * text.length)), 66, H - 73); }
    if (sent > 0) { const k = outBack(sent, 2), bw = 570, bh = 150; x.save(); x.translate(W - 36, 420); x.scale(k, k); x.fillStyle = '#1f6feb'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.roundRect(-bw, -bh, bw, bh, 48); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-70, -8); x.lineTo(8, 30); x.lineTo(-14, -44); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 72px Arial'; x.fillText(text, -bw / 2, -bh / 2 + 4); x.restore(); }
    x.fillStyle = `rgba(6,9,18,${0.86 * dim})`; x.fillRect(0, 0, W, H); x.restore(); c.tex.needsUpdate = true;
  };
  return { obj: g, set(o = {}) { place(g, o); const q = (v) => Math.round(v * 60) / 60, ty = q(clamp(o.type ?? 0)), se = q(clamp(o.sent ?? 1)), dm = q(clamp(o.dim ?? 0)), k = `${ty}|${se}|${dm}`; if (k !== key) { key = k; draw(ty, se, dm); } scr.material.color.setScalar(0.8); const l = (o.lit ?? 0.25) * (1 - dm); halo.visible = l > 0.01; halo.material.opacity = l; halo.scale.set(w * 3.4, h * 2.2, 1); return this; } };
}

// ---- toy traffic jam -------------------------------------------------------------------------------------------------------
export function toyCars(K, { n = 6, pitch = 0.27, colors = ['#f2b632', '#3f8fd6', '#e8e2d2', '#4fae6a', '#e07b39', '#8a62c4'] } = {}) {
  const t = tools(K), g = t.group(), L = 0.25, cars = Array.from({ length: n }, (_, i) => { const q = t.group(g), b = t.group(q), m = t.lam(colors[i % colors.length], 0.38), van = i % 3 === 2, glass = t.lam('#a9def2', 0.5);
    t.box(b, L - 0.012, 0.062, 0.12, 0, 0.064, 0, m); t.box(b, van ? 0.17 : 0.125, van ? 0.075 : 0.058, 0.104, van ? -0.022 : -0.012, van ? 0.132 : 0.123, 0, m);
    for (const s of [-1, 1]) for (const a of van ? [0.025, -0.06] : [0.018, -0.042]) t.box(b, 0.046, 0.034, 0.004, a, 0.124, s * 0.0535, glass, 0.003);
    t.box(b, 0.004, 0.034, 0.08, van ? 0.0645 : 0.052, 0.124, 0, glass, 0.003); for (const s of [-1, 1]) t.box(b, 0.01, 0.018, 0.125, s * (L / 2 - 0.004), 0.045, 0, t.lam('#4b505a', 0.3), 0.004);
    for (const a of [-0.07, 0.07]) for (const s of [-1, 1]) { const wh = t.cyl(q, 0.03, 0.03, 0.026, a, 0.034, s * 0.055, t.lam('#23252c', 0.3), 0.004, 16); wh.rotation.x = PI / 2; const hub = t.cyl(q, 0.013, 0.013, 0.036, a, 0.034, s * 0.055, t.lam('#d7dbe0', 0.35), 0, 12); hub.rotation.x = PI / 2; }
    const tm = t.basic('#ff2a1c'); for (const s of [-1, 1]) { t.box(b, 0.016, 0.024, 0.026, -L / 2 + 0.006, 0.08, s * 0.05, tm, 0.003); t.box(b, 0.012, 0.022, 0.024, L / 2 - 0.006, 0.076, s * 0.045, t.lam('#fff1c0', 0.6), 0.003); }
    return { q, b, tm, gl: t.glow(q, '#ff2a1c', 0.12, -L / 2 - 0.004, 0.08, 0.07) }; });
  const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(PI * Math.sqrt(u)) * (1 - 0.3 * u));
  return { obj: g, pitch, set(o = {}) { place(g, o); const j = clamp(o.jolt ?? 0), li = o.lights ?? 0.7, f = o.f ?? 0;
    cars.forEach((c, i) => { const u = (j - i * 0.07) / 0.6, e = j >= 1 ? 0 : bump(u), y = j >= 1 ? 0 : bump(u * 1.4), k = clamp(li + 0.5 * e);
      c.q.position.set((i - (n - 1) / 2) * pitch + 0.05 * e, 0, 0); c.b.position.y = 0.02 * y + 0.0012 * Math.sin(f * 0.9 + i * 2.1); c.b.rotation.z = -0.09 * e + 0.004 * Math.sin(f * 0.55 + i); c.tm.color.set('#ff2a1c').multiplyScalar(0.35 + 0.65 * k); c.gl.material.opacity = 0.75 * k; c.gl.scale.setScalar(0.09 + 0.1 * k); }); return this; } };
}

// ---- the heart -------------------------------------------------------------------------------------------------------------
export function heart(K, { w = 0.36, color = RED, fall = 0.62 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), inner = t.group(g), u = w / 2, Z = [[0, 0.52], [0.13, 0.3], [-0.12, 0.08], [0.11, -0.16], [-0.1, -0.42], [0.06, -0.66], [0, -0.9]];   // zigzag break, unit heart
  const half = (s) => { const p = new T.Shape(); p.moveTo(0, 0.52 * u); p.bezierCurveTo(s * 0.16 * u, 0.98 * u, s * u, 0.98 * u, s * u, 0.36 * u); p.bezierCurveTo(s * u, -0.12 * u, s * 0.42 * u, -0.52 * u, 0, -0.9 * u); for (let i = Z.length - 2; i > 0; i--) p.lineTo(Z[i][0] * u, Z[i][1] * u); p.closePath(); return p; };
  const mat = t.lam(color, 0.62), parts = [-1, 1].map((s) => { const q = t.group(inner); t.slab(q, half(s), 0.07, mat, 0.011); return q; }), shine = t.basic('#ffd9d2', 0.95);
  const sh = t.mesh(parts[0], new T.CircleGeometry(0.11 * u, 20), shine, -0.55 * u, 0.5 * u, 0.0475); sh.scale.set(1, 1.7, 1); sh.rotation.z = -0.6; t.mesh(parts[0], new T.CircleGeometry(0.06 * u, 16), shine, -0.74 * u, 0.24 * u, 0.0475);
  const segs = []; let tot = 0; for (let i = 0; i < Z.length - 1; i++) { const a = Z[i], b = Z[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * u; segs.push({ a, b, l, s0: tot }); tot += l; }
  const cm = t.basic(INK), cr = segs.map((s) => { const m = t.mesh(inner, new T.PlaneGeometry(1, 1), cm); m.castShadow = false; m.rotation.z = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]); return m; });
  const rays = Array.from({ length: 10 }, (_, i) => { const m = t.mesh(g, new T.PlaneGeometry(0.018, 0.09), t.basic('#ffe07a', 1, { transparent: true, depthWrite: false })); m.rotation.z = (i / 10) * 2 * PI; m.renderOrder = 4; return m; });
  return { obj: g, set(o = {}) {
    place(g, o); const c = clamp(o.crack ?? 0), d = clamp(o.drop ?? 0), f = o.f ?? 0, sn = o.snap, fl = o.fall ?? fall, [A, B] = parts, gap = 0.006 * ss(0.3, 1, c); let ray = -1;
    inner.position.y = 0.012 * Math.sin(f * 0.07); inner.scale.setScalar(1 + 0.06 * (o.beat ?? 0)); A.position.set(-gap, 0, 0); A.rotation.z = 0.05 * ss(0.4, 1, c); B.position.set(gap, 0, 0); B.rotation.z = -0.05 * ss(0.4, 1, c);
    if (d > 0) { const tt = Math.min(1, d / 0.62), u2 = clamp((d - 0.62) / 0.38), bo = d > 0.62 ? 0.09 * Math.abs(Math.sin(PI * 2 * u2)) * (1 - u2) : 0; B.position.set(gap + 0.1 * Math.min(1, d * 1.2), -fl * tt * tt + bo, 0.02 * d); B.rotation.z = -0.05 * ss(0.4, 1, c) - 1.15 * ss(0, 0.75, d) + 0.12 * Math.sin(PI * 3 * u2) * (1 - u2); }
    if (sn !== undefined && sn < 1) { const k = clamp(sn), q = k < 0.55 ? 1 - (k / 0.55) ** 3 : 0, v = k < 0.55 ? 0 : (k - 0.55) / 0.45, sq = Math.sin(v * PI * 2) * (1 - v); A.position.set(-0.34 * q, 0.05 * q, 0); A.rotation.z = 0.5 * q; B.position.set(0.34 * q, -0.07 * q, 0); B.rotation.z = -0.6 * q; inner.scale.set(1 - 0.16 * sq, 1 + 0.13 * sq, 1); ray = v; }
    const on = c > 0.01 && d <= 0 && sn === undefined; cr.forEach((m, i) => { const s = segs[i], k = clamp((c * 1.15 * tot - s.s0) / s.l); m.visible = on && k > 0.01; if (m.visible) { m.position.set((s.a[0] + (s.b[0] - s.a[0]) * k * 0.5) * u, (s.a[1] + (s.b[1] - s.a[1]) * k * 0.5) * u, 0.048); m.scale.set(s.l * k + 0.008, 0.009 + 0.011 * c, 1); } });
    rays.forEach((m, i) => { m.visible = ray > 0 && ray < 0.95; if (!m.visible) return; const a = (i / 10) * 2 * PI, r = (0.2 + 0.2 * (1 - (1 - ray) ** 2) + (i % 2) * 0.03) * (w / 0.36); m.position.set(-Math.sin(a) * r, Math.cos(a) * r, 0); m.scale.set(1, 1 - ray * 0.8, 1); m.material.opacity = 1 - ray * ray; }); return this;
  } };
}

// ---- the assumption card and its halves ------------------------------------------------------------------------------------
const CW = 0.62, CH = 0.56, PAPER = '#fbf6ea', ROWS = [[{ t: 'FORGOT', x: 0.09, y: 0.1, w: 0.82, h: 0.24 }], [{ t: "DOESN'T", x: 0.08, y: 0.43, w: 0.84, h: 0.2 }, { t: 'CARE', x: 0.2, y: 0.71, w: 0.6, h: 0.2 }]];
const JAG = [0, 0.03, -0.025, 0.018, -0.034, 0.022, -0.016, 0.03, -0.022, 0.006].map((v, i, a) => [v, i / (a.length - 1)]);   // torn edge: x offset (m, card 0.62 wide), height 0..1
/** half outline, origin = the half's own centre (x = -+ w/4 of the card) */
const halfPts = (side, w, h) => { const s = side === 'L' ? -1 : 1, e = JAG.map(([x, y]) => [(x * w) / CW - (s * w) / 4, (y - 0.5) * h]); return s < 0 ? [[-w / 4, -h / 2], ...e, [-w / 4, h / 2]] : [...e, [w / 4, h / 2], [w / 4, -h / 2]]; };
/** paper half with a texture on its front: the whole card (own false) or its own sheet (own true); back and edges plain */
function paperHalf(t, par, side, w, h, tex, own = false) {
  const T = t.T, front = new T.MeshBasicMaterial({ map: tex }), m = t.slab(par, t.shapeOf(halfPts(side, w, h)), 0.014, [front, t.basic('#d9d0bc', 0.9)], 0.006), p = m.geometry.attributes.position, n = m.geometry.attributes.normal, uv = m.geometry.attributes.uv, cx = side === 'L' ? -w / 4 : w / 4; front.color.setScalar(0.86);
  for (let i = 0; i < p.count; i++) { const bk = n.getZ(i) < -0.5; uv.setXY(i, bk ? 0.015 : own ? p.getX(i) / (w / 2 + 0.08) + 0.5 : (p.getX(i) + cx) / w + 0.5, bk ? 0.015 : p.getY(i) / h + 0.5); } uv.needsUpdate = true; return m;
}
const paperBg = (x, W, H) => { x.fillStyle = PAPER; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(160,140,100,.10)'; for (let i = 0; i < 60; i++) x.fillRect(hash(i) * W, hash(i + 70) * H, 30 + 60 * hash(i + 140), 3); };
export const cardHalf = (side, { pos = [0, 0, 0], s = 1, gap = 0.2, w = CW, h = CH } = {}) => [pos[0] + (side === 'L' ? -1 : 1) * (w / 4 + gap / 2) * s, pos[1] + (h / 2) * s, pos[2]];
export function cardPen(line, k, { pos = [0, G, 0], s = 1, ry = 0, w = CW, h = CH, rows = ROWS } = {}) { const { tip } = penPath(layout(rows[line - 1], w / h), k), x = (tip[0] - 0.5) * w * s, y = (1 - tip[1]) * h * s, z = 0.02 * s; return [pos[0] + x * Math.cos(ry) + z * Math.sin(ry), pos[1] + y, pos[2] - x * Math.sin(ry) + z * Math.cos(ry)]; }
export function card(K, { w = CW, h = CH, rows = ROWS, big = 2.3, leanTo = 0.3 } = {}) {
  const t = tools(K), g = t.group(), b = t.group(g), c = t.canvas(1024, (1024 * h) / w), st = rows.map((r) => layout(r, w / h)); let key = ''; const hv = ['L', 'R'].map((s) => { const q = t.group(b); paperHalf(t, q, s, w, h, c.tex); return q; });
  const bits = Array.from({ length: 14 }, (_, i) => t.box(b, 0.03 + 0.02 * hash(i), 0.022 + 0.02 * hash(i + 9), 0.004, 0, 0, 0, t.basic(PAPER, 0.9), 0.003));
  return { obj: g, set(o = {}) {
    const pop = clamp(o.pop ?? 1), gr = clamp(o.grow ?? 0), tr = clamp(o.tear ?? 0), f = o.f ?? 0, hov = o.hover; place(g, { ...o, show: (o.show ?? true) && pop > 0.01 });
    const w1 = Math.round(clamp(o.write ?? 0) * 160) / 160, w2 = Math.round(clamp(o.write2 ?? 0) * 160) / 160, k = hov !== undefined ? 'blank' : `${w1}|${w2}`; if (k !== key) { key = k; paperBg(c.cx, c.W, c.H); if (hov === undefined) { inkStrokes(c.cx, c.W, c.H, st[0], w1, 50); if (st[1]) inkStrokes(c.cx, c.W, c.H, st[1], w2, 46); } c.tex.needsUpdate = true; }
    const ps = outBack(pop, 2.2), sq = pop < 1 ? 1 + 0.18 * Math.sin(pop * PI) : 1, S = lerp(1, big, gr); b.scale.set((S * ps) / sq, S * ps * sq, S); b.rotation.x = leanTo * gr + 0.012 * Math.sin(f * 0.06) * (1 + gr);
    hv.forEach((q, i) => { const s = i ? 1 : -1; let p = [(s * w) / 4, h / 2, 0], r = [0, 0, 0]; q.scale.setScalar(1);
      if (tr > 0) { const e = 1 - (1 - tr) ** 1.7, v = ss(0, 0.14, tr); p = [(s * w) / 4 + s * (0.03 * v + 0.75 * e), h / 2 + 0.5 * e - 0.62 * tr * tr + (i ? 0 : 0.08 * e), 0.62 * e]; r = [-0.5 * e + 0.5 * tr, s * (0.35 * v + 0.9 * tr), -s * (0.12 * v + 1.35 * tr)]; }
      if (hov !== undefined) { const u = outBack(hov, 1.4), gap = o.gap ?? 0.2; p = [s * lerp(w * 0.42, w / 4 + gap / 2, u), lerp(-0.5 * h, h / 2, u) + 0.012 * Math.sin(f * 0.08 + i * 1.7), 0]; r = [0, 0, -s * lerp(0.9, 0.03, u) + 0.015 * Math.sin(f * 0.06 + i)]; q.scale.setScalar(Math.max(0.01, clamp(hov * 3))); }
      q.position.set(...p); q.rotation.set(...r); });
    bits.forEach((m, i) => { m.visible = tr > 0.02 && tr < 1; if (!m.visible) return; const a = (hash(i * 3.3) - 0.5) * 2.6, v = 0.5 + 0.7 * hash(i + 31), e = 1 - (1 - tr) ** 2; m.position.set(Math.sin(a) * v * e, h * (0.2 + 0.65 * hash(i + 50)) + 0.45 * e * hash(i + 5) - 0.7 * tr * tr, 0.15 + v * 0.7 * e); m.rotation.set(tr * 7 * hash(i + 2), tr * 6, tr * 5 * hash(i + 4)); m.scale.setScalar(1 - 0.5 * tr); }); return this;
  } };
}
/** one torn half that flips from blank to its rule: 'myday' = MY DAY, a small car under a rain cloud; 'you' = YOU and an arrow down */
export function ruleCard(K, { kind = 'myday', side = kind === 'you' ? 'L' : 'R', w = CW, h = CH } = {}) {
  const t = tools(K), g = t.group(), b = t.group(g), sw = w / 2 + 0.08, c = t.canvas(700, (700 * h) / sw), x = c.cx, W = c.W, H = c.H; let key = null; paperHalf(t, b, side, w, h, c.tex, true);
  const off = side === 'L' ? -0.02 : 0.02, rows = kind === 'you' ? [{ t: 'YOU', x: 0.2 + off, y: 0.1, w: 0.6, h: 0.24 }] : [{ t: 'MY', x: 0.25 + off, y: 0.07, w: 0.5, h: 0.17 }, { t: 'DAY', x: 0.2 + off, y: 0.29, w: 0.6, h: 0.17 }], st = layout(rows, sw / h), path = (pts) => { x.beginPath(); pts.forEach(([a, e], i) => (i ? x.lineTo(a, e) : x.moveTo(a, e))); x.closePath(); x.fill(); x.stroke(); };
  const draw = (full) => { paperBg(x, W, H); if (full) { inkStrokes(x, W, H, st, 1, 44); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 16; const cx = W * (0.5 + off);
    if (kind === 'you') { x.fillStyle = RED; path([[-60, 0.44], [60, 0.44], [60, 0.67], [140, 0.67], [0, 0.9], [-140, 0.67], [-60, 0.67]].map(([a, e]) => [cx + a, H * e])); }
    else { const cy = H * 0.585, gy = H * 0.9; x.fillStyle = '#7f93ad'; x.beginPath(); x.arc(cx - 80, cy + 12, 46, PI / 2, PI * 1.5); x.arc(cx - 22, cy - 26, 56, PI, PI * 1.85); x.arc(cx + 74, cy + 4, 54, PI * 1.45, PI * 2.5); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#2f7bd0'; x.lineWidth = 15; for (const [a, e] of [[-90, 0], [-30, 16], [34, 0], [92, 16]]) { x.beginPath(); x.moveTo(cx + a, cy + 88 + e); x.lineTo(cx + a - 12, cy + 122 + e); x.stroke(); }
      x.strokeStyle = INK; x.lineWidth = 15; x.fillStyle = '#f2b632'; path([[-150, 0], [-150, -60], [-92, -68], [-56, -112], [48, -112], [88, -68], [150, -56], [150, 0]].map(([a, e]) => [cx + a, gy + e])); x.fillStyle = '#bfe6f5'; x.lineWidth = 9; path([[-62, -66], [-38, -96], [34, -96], [60, -66]].map(([a, e]) => [cx + a, gy + e])); for (const a of [-86, 86]) { x.fillStyle = INK; x.beginPath(); x.arc(cx + a, gy, 36, 0, 7); x.fill(); x.fillStyle = '#d7dbe0'; x.beginPath(); x.arc(cx + a, gy, 14, 0, 7); x.fill(); } } } c.tex.needsUpdate = true; };
  return { obj: g, set(o = {}) { const p = clamp(o.pop ?? 1), fl = clamp(o.flip ?? 0), f = o.f ?? 0, L = side === 'L'; place(g, { ...o, show: (o.show ?? true) && p > 0.01 }); const full = fl > 0.5; if (full !== key) { key = full; draw(full); }
    const e = ss(0, 1, fl); b.rotation.y = full ? (e - 1) * PI : e * PI; b.scale.setScalar(Math.max(0.01, outBack(p, 2)) * (1 + 0.14 * Math.sin(PI * fl))); b.position.y = 0.012 * Math.sin(f * 0.08 + (L ? 0 : 1.7)) + 0.05 * Math.sin(PI * fl); b.rotation.z = (L ? 0.03 : -0.03) + 0.015 * Math.sin(f * 0.06 + (L ? 0 : 1)); return this; } };
}
export function marker(K, { color = '#23252c' } = {}) {
  const t = tools(K), g = t.group(); t.cyl(g, 0.007, 0.004, 0.014, 0, 0.008, 0, t.basic('#14100e'), 0, 12); t.cyl(g, 0.017, 0.009, 0.026, 0, 0.028, 0, t.lam('#d9d4c8', 0.4), 0.004, 16); t.cyl(g, 0.02, 0.02, 0.1, 0, 0.09, 0, t.lam('#f4efe2', 0.45), 0.005, 18); t.cyl(g, 0.0205, 0.0205, 0.03, 0, 0.085, 0, t.lam(RED, 0.45), 0, 18); t.cyl(g, 0.021, 0.021, 0.045, 0, 0.16, 0, t.lam(color, 0.5), 0.005, 18);
  return { obj: g, set(o = {}) { place(g, { ...o, rz: -(o.rz ?? 0.5) }); return this; } };
}

// ---- shoe, check, dolls, magnifier -----------------------------------------------------------------------------------------
export function shoe(K, { color = '#ff6f5e', sole = '#b33a35' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), p = new T.Shape(); p.moveTo(-0.072, 0.012); p.lineTo(0.06, 0.012); p.quadraticCurveTo(0.08, 0.014, 0.076, 0.03); p.quadraticCurveTo(0.066, 0.047, 0.036, 0.047); p.quadraticCurveTo(0.012, 0.028, -0.018, 0.032); p.quadraticCurveTo(-0.046, 0.04, -0.054, 0.075); p.quadraticCurveTo(-0.07, 0.082, -0.076, 0.066); p.quadraticCurveTo(-0.08, 0.04, -0.072, 0.012);
  t.slab(g, p, 0.052, t.lam(color, 0.5), 0.006); t.box(g, 0.142, 0.01, 0.05, 0.002, 0.006, 0, t.lam(sole, 0.4), 0.005); const bow = t.lam('#fff1dc', 0.55); for (const s of [-1, 1]) t.box(g, 0.014, 0.013, 0.018, 0.04, 0.052, s * 0.011, bow, 0.0035);
  const st = t.mesh(g, new T.TorusGeometry(0.03, 0.0045, 8, 20, PI), t.lam(color, 0.5), -0.02, 0.034, 0); st.rotation.y = PI / 2; st.add(new T.Mesh(new T.TorusGeometry(0.03, 0.008, 8, 20, PI), t.ink));
  const dm = t.basic('#bfe6ff', 0.9), ds = Array.from({ length: 4 }, () => t.mesh(g, new T.SphereGeometry(0.006, 8, 8), dm));
  return { obj: g, set(o = {}) { place(g, o); const k = clamp(o.drip ?? 0), f = o.f ?? 0, up = new T.Vector3(0, -1, 0).applyQuaternion(g.quaternion.clone().invert());
    ds.forEach((m, i) => { const q = (((f / 26 + i * 0.27) % 1) + 1) % 1, d = q < 0.35 ? 0 : 0.32 * ((q - 0.35) / 0.65) ** 2; m.visible = k > i / 4; m.position.set(-0.06 + 0.04 * i + up.x * d, up.y * d, 0.01 + up.z * d); m.scale.set(1, 1.6, 1).multiplyScalar(Math.max(0.01, q < 0.35 ? q / 0.35 : 1 - 0.4 * q)); }); return this; } };
}
export function checkTray(K) {
  const t = tools(K), T = t.T, g = t.group(), b = t.group(g), dk = t.lam('#4a3040', 0.4); t.box(b, 0.26, 0.012, 0.15, 0, 0.008, 0, dk); for (const s of [-1, 1]) { t.box(b, 0.26, 0.02, 0.01, 0, 0.018, s * 0.073, dk, 0.004); t.box(b, 0.01, 0.02, 0.15, s * 0.128, 0.018, 0, dk, 0.004); }
  const c = t.canvas(640, 480), x = c.cx; x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 640, 480); x.fillStyle = '#1d1a24'; x.fillRect(0, 0, 640, 190); x.fillStyle = '#fff6df'; x.font = '900 140px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHECK', 320, 102, 590); x.strokeStyle = '#8a8375'; x.lineWidth = 14; x.lineCap = 'round';
  [400, 330, 440].forEach((e, i) => { const y = 250 + i * 62; x.beginPath(); x.moveTo(60, y); x.lineTo(e, y); x.moveTo(490, y); x.lineTo(580, y); x.stroke(); }); x.lineWidth = 16; x.strokeStyle = RED; x.beginPath(); x.moveTo(420, 440); x.lineTo(585, 440); x.stroke(); c.tex.needsUpdate = true;
  const e = t.basic('#d9d0bc', 0.9), pp = t.box(b, 0.2, 0.15, 0.005, 0, 0.09, -0.02, e, 0.005); pp.material = [e, e, e, e, new T.MeshBasicMaterial({ map: c.tex }), e]; pp.material[4].color.setScalar(0.78); pp.rotation.x = -0.3; t.box(b, 0.05, 0.02, 0.03, 0, 0.022, 0.016, t.lam('#d7a53a', 0.45), 0.004);
  for (const s of [-1, 1]) { const m = t.mesh(b, new T.SphereGeometry(0.014, 12, 10), t.lam(s < 0 ? '#8fd6c0' : '#f2a7b5', 0.45), s * 0.075, 0.028, 0.035); m.add(new T.Mesh(new T.SphereGeometry(0.018, 12, 10), t.ink)); }
  return { obj: g, set(o = {}) { const k = clamp(o.land ?? 1); place(g, { ...o, show: (o.show ?? true) && k > 0.005 }); const tt = Math.min(1, k / 0.5), u = clamp((k - 0.5) / 0.5); b.position.y = k < 0.5 ? 0.45 * (1 - tt * tt) : 0.04 * Math.abs(Math.sin(PI * 2 * u)) * (1 - u); b.rotation.z = k < 0.5 ? 0.22 * (1 - tt) : 0.07 * Math.sin(PI * 2 * u) * (1 - u); b.scale.set(1, k >= 0.5 && u < 0.3 ? 1 - 0.2 * Math.sin((u / 0.3) * PI) : 1, 1); return this; } };
}
/** faceless paper cut-outs in couples, each drawn in profile: 0 facing its partner, 1 turned away with folded arms */
export function paperDolls(K, { n = 3, h = 0.2, gap = 0.29, tones = [['#7fb3d9', '#f29aa5'], ['#8fc79a', '#f2c25c'], ['#b79adf', '#f0936a']] } = {}) {
  const t = tools(K), T = t.T, g = t.group(), w = h * 0.62, A = [], SKIN = '#fbf4e2';
  const art = (man, col) => { const c = t.canvas(310, 500), x = c.cx; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 15; x.strokeStyle = INK; const fin = (q) => { x.fillStyle = q; x.fill(); x.stroke(); }, rect = (a, b, ww, hh, r, q) => { x.beginPath(); x.roundRect(a, b, ww, hh, r); fin(q); };   // faces right (+x)
    if (man) { rect(104, 330, 46, 140, 8, SKIN); rect(158, 330, 46, 140, 8, SKIN); rect(96, 190, 118, 160, 26, col); } else { rect(112, 400, 32, 72, 8, SKIN); rect(164, 400, 32, 72, 8, SKIN); x.beginPath(); x.moveTo(118, 196); x.lineTo(194, 196); x.lineTo(238, 412); x.lineTo(70, 412); x.closePath(); fin(col); }
    for (const a of man ? [104, 160] : [108, 162]) rect(a, 458, 78, 28, 12, '#3a3440');
    x.beginPath(); x.moveTo(122, 236); x.quadraticCurveTo(200, 318, 284, 268); x.quadraticCurveTo(298, 246, 272, 232); x.quadraticCurveTo(206, 254, 164, 212); x.closePath(); fin(SKIN);   // folded arm, sticking out to the front
    x.beginPath(); x.arc(158, 108, 78, 0, 7); fin(SKIN); x.beginPath(); x.arc(158, 108, 78, PI * (man ? 0.82 : 0.72), PI * (man ? 1.78 : 1.8)); x.quadraticCurveTo(man ? 150 : 140, man ? 92 : 80, man ? 92 : 110, man ? 150 : 172); x.closePath(); fin(man ? '#6b4a34' : '#a5522f'); if (man) { x.beginPath(); x.moveTo(150, 34); x.quadraticCurveTo(236, 4, 262, 66); x.quadraticCurveTo(212, 62, 176, 74); x.closePath(); fin('#6b4a34'); } else { x.beginPath(); x.arc(58, 88, 36, 0, 7); fin('#a5522f'); } c.tex.needsUpdate = true; return c.tex; };
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const q = t.group(g), b = t.group(q), tex = art(s < 0, tones[i % 3][s < 0 ? 0 : 1]);
    for (let l = 0; l < 5; l++) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: T.DoubleSide, color: new T.Color(l === 4 ? '#e8e8e8' : '#8d8472') })); m.position.set(0, h / 2, l * 0.0022); m.castShadow = l === 4; b.add(m); } b.position.y = 0.012; A.push({ q, b, i, s }); }
  for (let i = 0; i < n; i++) t.box(g, 0.2, 0.012, 0.06, (i - (n - 1) / 2) * gap, 0.006, 0.004, t.lam('#c98f55', 0.35), 0.004);   // one stand per couple
  return { obj: g, set(o = {}) { place(g, o); const a = clamp(o.apart ?? 1), f = o.f ?? 0; for (const d of A) { const dir = d.s * (a * 2 - 1); d.q.position.set((d.i - (n - 1) / 2) * gap + d.s * lerp(0.066, 0.05, a), 0, 0.004 * d.s); d.b.scale.x = Math.abs(dir) < 0.06 ? 0.06 : dir; d.b.rotation.z = d.s * -0.12 * a + 0.012 * Math.sin(f * 0.07 + d.i * 2 + d.s); } return this; } };
}
export function magnifier(K, { r = 0.15 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), gold = t.lam('#e0a53a', 0.5), ring = t.mesh(g, new T.TorusGeometry(r, 0.015, 12, 48), gold); ring.add(new T.Mesh(new T.TorusGeometry(r, 0.021, 12, 48), t.ink)); const lens = t.mesh(g, new T.CircleGeometry(r, 40), t.basic('#bfe6ff', 1, { transparent: true, opacity: 0.16, depthWrite: false })); lens.renderOrder = 3;
  const gl = t.mesh(g, new T.RingGeometry(r * 0.72, r * 0.82, 24, 1, PI * 0.6, PI * 0.35), t.basic('#ffffff', 1, { transparent: true, opacity: 0.75, depthWrite: false }), 0, 0, 0.004); gl.renderOrder = 4; const h = t.group(g); h.rotation.z = 0.75; t.cyl(h, 0.012, 0.012, 0.05, 0, -r - 0.035, 0, gold, 0.005, 14); t.cyl(h, 0.021, 0.026, 0.16, 0, -r - 0.135, 0, t.lam('#7a3b2a', 0.45), 0.006, 18);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
export const couplesPlate = (K, o = {}) => plate(K, { text: 'UNHAPPY COUPLES', w: 0.46, h: 0.1, bg: '#1d1a24', ink: '#fff3d6', edge: '#e0b860', res: 1024, ...o });
export const versePlate = (K, o = {}) => openBible(K, { tag: '1 SAMUEL 16:7', tagAt: [0, 0.03], tagW: 0.36, tagH: 0.075, warmColor: '#6b4a1c', tagInk: '#d8ccb0', ...o });

// ---- the broken-down bus ---------------------------------------------------------------------------------------------------
export function bus(K, { color = '#e0b03a', band = '#f5ecd6' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), m = t.lam(color, 0.4), w = 0.9, L = 2.2, win = t.basic('#ffdf9a', 0.72), dark = t.lam('#2b2f3a', 0.35), z1 = L / 2;
  t.box(g, w, 0.56, L, 0, 0.42, 0, m, 0.014); t.box(g, w - 0.02, 0.4, L - 0.04, 0, 0.88, 0, t.lam(band, 0.4), 0.014); t.box(g, w - 0.08, 0.05, L - 0.12, 0, 1.1, 0, m, 0.012); t.box(g, w + 0.006, 0.05, L + 0.006, 0, 0.66, 0, t.lam('#b23a2c', 0.4), 0);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) t.box(g, 0.01, 0.24, 0.3, (s * w) / 2, 0.88, -0.84 + i * 0.4, win, 0.01);
  t.box(g, w - 0.16, 0.28, 0.012, 0, 0.87, z1, t.basic('#b9d6e6', 0.6), 0.012); t.box(g, 0.022, 0.28, 0.02, 0, 0.87, z1, dark, 0); t.box(g, w - 0.3, 0.075, 0.012, 0, 1.045, z1, dark, 0.006); for (let i = 0; i < 7; i++) t.box(g, 0.035, 0.03, 0.004, -0.2 + i * 0.066, 1.045, z1 + 0.014, t.basic('#ffb52e', i % 3 === 1 ? 0.25 : 0.9), 0);   // destination board: lamps, no text
  t.box(g, w + 0.03, 0.08, 0.05, 0, 0.18, z1 + 0.01, dark, 0.008); for (let i = 0; i < 4; i++) t.box(g, 0.34, 0.016, 0.01, 0, 0.3 + i * 0.04, z1 + 0.006, dark, 0); for (const s of [-1, 1]) { const l = t.cyl(g, 0.055, 0.055, 0.02, s * 0.32, 0.36, z1 + 0.004, t.basic('#fff0c2', 0.85), 0.01, 20); l.rotation.x = PI / 2; t.box(g, 0.02, 0.16, 0.05, s * (w / 2 + 0.06), 0.86, z1 + 0.02, dark, 0.008); }
  for (const z of [-0.65, 0.68]) for (const s of [-1, 1]) { const o = t.cyl(g, 0.16, 0.16, 0.1, s * (w / 2 - 0.02), 0.17, z, t.lam('#23252c', 0.3), 0.01, 22); o.rotation.z = PI / 2; const hb = t.cyl(g, 0.07, 0.07, 0.13, s * (w / 2 - 0.02), 0.17, z, t.lam('#c9ced6', 0.35), 0, 16); hb.rotation.z = PI / 2; }
  const hood = t.group(g); hood.position.set(0, 0.5, z1 + 0.02); hood.rotation.x = -0.9; t.box(hood, 0.46, 0.2, 0.02, 0, -0.1, 0, m, 0.01);   // engine flap propped open
  const hm = t.basic('#ffa51e'), hz = []; for (const s of [-1, 1]) for (const z of [-1, 1]) { t.box(g, 0.07, 0.07, 0.03, s * 0.4, 0.5, z * z1, hm, 0.008); hz.push(t.glow(g, '#ff9a1c', 0.5, s * 0.42, 0.5, z * (z1 + 0.06))); }
  const N = 16, sm = Array.from({ length: N }, () => { const o = new T.Mesh(new T.IcosahedronGeometry(0.11, 1), new T.MeshLambertMaterial({ color: '#eef2f7', emissive: '#aeb9c9', emissiveIntensity: 0.55, transparent: true, depthWrite: false, flatShading: true })); o.renderOrder = 3; g.add(o); return o; });
  return { obj: g, set(o = {}) { place(g, o); const k = clamp(o.steam ?? 1), f = o.f ?? 0, hk = (o.hazard ?? 1) * (((f % 24) + 24) % 24 < 13 ? 1 : 0.08); hm.color.set('#ffa51e').multiplyScalar(0.3 + 0.7 * hk); hz.forEach((s) => { s.material.opacity = 0.85 * hk; });
    sm.forEach((q, i) => { const u = (((f / 70 + i / N) % 1) + 1) % 1, r = hash(i * 2.7); q.visible = k > 0.01; q.position.set((r - 0.5) * 0.34 + 0.16 * Math.sin(u * 5 + i) * u + 0.25 * u * u, 0.46 + 1.15 * u, z1 + 0.14 + 0.1 * (hash(i + 8) - 0.5)); q.scale.setScalar((0.35 + 1.5 * u) * (0.75 + 0.5 * r) * (0.4 + 0.6 * k)); q.rotation.set(i, u * 2 + i, 0); q.material.opacity = k * 0.95 * ss(0, 0.1, u) * (1 - ss(0.45, 1, u)); }); return this; } };
}

// ---- his scarf on her shoulders --------------------------------------------------------------------------------------------
const VIEWS = ['front', 'q', 'side', 'qb', 'back', 'qb', 'side', 'q'];
export function scarfOn(K, { who = 'youngwoman', light = null, size = 1.15 } = {}) {
  const t = tools(K), T = t.T, root = t.group(), hip = t.group(root), R = rigOf(who), KS = 0.7784 * size, maps = {}, m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 5; hip.add(m);
  const texOf = (v) => maps[v] ?? (maps[v] = (() => { const S = SCARF[v], c = t.canvas(S.w, S.h), id = c.cx.createImageData(S.w, S.h); let i = 0;
    for (const [, a, n] of S.d.matchAll(/([A-N])([0-9a-z]*)/g)) { const ix = a.charCodeAt(0) - 65, col = ix === 13 ? PAL[1] : PAL[ix], cnt = n ? parseInt(n, 36) : 1; for (let j = 0; j < cnt; j++, i++) if (col) { id.data[i * 4] = parseInt(col.slice(1, 3), 16); id.data[i * 4 + 1] = parseInt(col.slice(3, 5), 16); id.data[i * 4 + 2] = parseInt(col.slice(5), 16); id.data[i * 4 + 3] = ix === 13 ? 120 : 255; } }
    const b = t.canvas(S.w * 3, S.h * 3); c.cx.putImageData(id, 0, 0); b.cx.imageSmoothingEnabled = true; b.cx.imageSmoothingQuality = 'high'; if (v === 'front') { b.cx.fillStyle = '#7a1b07'; b.cx.beginPath(); [[52, 12], [172, 12], [160, 44], [112, 56], [70, 44]].forEach(([q, e], j) => (j ? b.cx.lineTo(q * 3, e * 3) : b.cx.moveTo(q * 3, e * 3))); b.cx.fill(); } b.cx.drawImage(c.cx.canvas, 0, 0, b.W, b.H); b.tex.needsUpdate = true; return b.tex; })());
  texOf('front'); m.material.map = maps.front;
  // the cloth on its way from his hands to her shoulders: a hanging ribbon rebuilt from its two ends
  const NS = 18, rg = new T.PlaneGeometry(1, 1, NS, 4), ri = new T.PlaneGeometry(1, 1, NS, 4), cl = new T.Mesh(rg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })), ci = new T.Mesh(ri, new T.MeshBasicMaterial({ color: INK, side: T.DoubleSide })); K.stage.add(ci); K.stage.add(cl); cl.frustumCulled = ci.frustumCulled = false; cl.castShadow = true;
  { const c = [], rows = ['#c83f1f', '#d94a24', '#98270d', '#d94a24', '#b4371a'].map((q) => new T.Color(q)); for (let i = 0; i < rg.attributes.position.count; i++) c.push(...rows[Math.floor(i / (NS + 1))].toArray()); rg.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  return { obj: root, cloth: cl, set({ pose, cam, k = 1, from = null, show = true, f = 0 } = {}) {
    const on = !!(show && pose && cam && !pose.hidden), kw = from ? clamp((k - 0.55) / 0.45) : clamp(k); root.visible = on && kw > 0; cl.visible = ci.visible = !!(on && from && k < 0.55); if (!on) return this; const F = cardFrame(pose, cam, R), L = light?.(), tint = new T.Color('#fff6ea'); if (L) tint.multiply(L);
    if (root.visible) { const a = ((F.yawD % 360) + 360) % 360, i = Math.round(a / 45) % 8, v = VIEWS[i], mir = i > 4 ? -1 : 1, d = ((a - i * 45 + 540) % 360) - 180, turn = 1 - (0.08 * Math.abs(d)) / 22.5, S = SCARF[v], tx = texOf(v); if (m.material.map !== tx) { m.material.map = tx; m.material.needsUpdate = true; } m.material.color.copy(tint);
      root.position.set(...F.world(0, 0, 0.008)); root.rotation.y = F.az; root.scale.set(F.M / Math.sqrt(F.sq), F.M * F.sq, F.M); hip.position.y = R.hem; hip.rotation.z = -(pose.lean ?? 0) * D2R;
      const e = outBack(kw, 2.4), dropY = (from ? 26 : 90) * (1 - e), wob = kw < 1 ? 1 + 0.12 * Math.sin(kw * PI) : 1, cx = mir * turn * KS * (S.x + S.w / 2 - S.ax), cy = R.top - R.hem - F.down - KS * (S.y + S.h / 2) + (v === 'front' ? 46 : 14); m.position.set(cx, cy + dropY, 0); m.scale.set(mir * turn * KS * S.w * wob, (KS * S.h) / wob, 1); }
    if (cl.visible) { const e = ss(0.1, 1, k / 0.55), sh = [-1, 1].map((s) => { const q = F.leanPt(s * 78 * Math.max(0.5, Math.abs(Math.cos(F.yaw))), R.top - F.down - 24); return F.world(q[0], q[1], 0.05); }), far = (from[0][0] - from[1][0]) * Math.cos(F.az) > 0, fr = far ? [from[1], from[0]] : from, A = mix3(fr[0], sh[0], e), B = mix3(fr[1], sh[1], e), up = -0.05 * Math.sin(PI * e), sag = lerp(0.1, 0.05, e), wd = 0.1, nx = [Math.sin(F.az), Math.cos(F.az)]; cl.material.color.copy(tint);
      for (const [geo, o] of [[rg, 0], [ri, 0.011]]) { const p = geo.attributes.position; for (let r = 0; r <= 4; r++) for (let c = 0; c <= NS; c++) { const u = c / NS, q = mix3(A, B, o ? (u - 0.5) * 1.07 + 0.5 : u), sg = sag * 4 * u * (1 - u), v = (r / 4 - 0.5) * (wd + 2 * o), w = 0.012 * Math.sin(u * 9 + f * 0.25 + r) - (o ? 0.006 : 0); p.setXYZ(r * (NS + 1) + c, q[0] + nx[0] * w, q[1] + up - sg - v + 0.008 * Math.sin(u * 7 + f * 0.2), q[2] + nx[1] * w); } p.needsUpdate = true; } }
    return this;
  } };
}

// ---- water, light, coffee, time --------------------------------------------------------------------------------------------
export function drips(K, { n = 12, color = '#a9d8f7' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), mt = t.basic(color, 0.95), ds = Array.from({ length: n }, () => { const m = t.mesh(g, new T.SphereGeometry(0.0075, 8, 8), mt); m.castShadow = false; m.add(new T.Mesh(new T.SphereGeometry(0.0105, 8, 8), t.ink)); return m; });
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1), f = o.f ?? 0; place(g, { ...o, ry: o.cam && o.pos ? Math.atan2(o.cam.pos[0] - o.pos[0], o.cam.pos[2] - o.pos[2]) : (o.ry ?? 0) });
    ds.forEach((m, i) => { const T0 = 34 + 22 * hash(i), c = f / T0 + hash(i * 3.1), cyc = Math.floor(c), u = c - cyc, y0 = [0.62, 0.4, 0.23, 0.2][i % 4] + 0.04 * (hash(i + cyc) - 0.5), x = (hash(i * 7 + cyc) - 0.5) * [0.36, 0.5, 0.24, 0.26][i % 4], hang = 0.4, q = u < hang ? 0 : ((u - hang) * T0) / 30, y = y0 - 2.5 * q * q, b = Math.max(0.01, u < hang ? u / hang : 1); m.visible = i < n * k && y > 0.004; m.position.set(x, y, 0.04); m.scale.set(b, b * (1 + Math.min(1.2, q * 5)), b); }); return this; } };
}
export function puddle(K, { r = 0.26, color = '#39506e', rim = '#8fb4d6' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), disc = (rr, c, op, y, seed) => { const p = new T.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * PI, q = rr * (1 + 0.09 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + 2)); i ? p.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.62) : p.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.62); } const m = t.mesh(g, new T.ShapeGeometry(p), t.basic(c, 1, { transparent: true, opacity: op, depthWrite: false }), 0, y, 0); m.rotation.x = -PI / 2; return m; };
  const ds = [disc(r * 1.05, INK, 0.75, 0.004, 1), disc(r, color, 0.95, 0.006, 1), disc(r * 0.42, rim, 0.5, 0.008, 4)]; ds[2].position.x = -r * 0.3; ds[2].position.z = -r * 0.16; ds.forEach((m, i) => { m.renderOrder = 1 + i; });
  const rings = [0, 1, 2].map(() => { const m = t.mesh(g, new T.RingGeometry(0.88, 1, 32), t.basic('#d8f0ff', 1, { transparent: true, depthWrite: false }), 0, 0.01, 0); m.rotation.x = -PI / 2; m.renderOrder = 4; return m; }), sp = t.basic('#8fc6ee', 0.9), dr = Array.from({ length: 30 }, (_, i) => { const m = t.mesh(g, new T.SphereGeometry(0.006 + 0.009 * hash(i + 3), 10, 8), sp); m.castShadow = false; return m; }), Y = new T.Vector3(0, 1, 0), D = new T.Vector3();
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1), f = o.f ?? 0; place(g, { ...o, show: (o.show ?? true) && k > 0.005 }); ds.forEach((m) => m.scale.setScalar(Math.max(0.01, outBack(k, 0.6)))); rings.forEach((m, i) => { const u = (((f / 42 + i / 3) % 1) + 1) % 1; m.position.set((hash(i + 1) - 0.5) * r * 0.9 * k, 0.01, (hash(i + 5) - 0.5) * r * 0.5 * k); m.scale.setScalar(Math.max(0.001, 0.09 * u * k)); m.material.opacity = 0.8 * (1 - u); });
    const T1 = o.splash == null ? -1 : o.splash / 30; dr.forEach((m, i) => { const a = hash(i * 3.7) * 2 * PI, v = 0.5 + 0.8 * hash(i * 1.3), vy = 1.1 + 1.3 * hash(i * 5.1), y = vy * T1 - 2.6 * T1 * T1; m.visible = T1 > 0 && y > 0; m.position.set(Math.cos(a) * (0.06 + v * T1), Math.max(0, y), Math.sin(a) * (0.04 + 0.7 * v * T1)); if (m.visible) { D.set(Math.cos(a) * v, vy - 5.2 * T1, Math.sin(a) * 0.7 * v); const sp1 = D.length(); m.quaternion.setFromUnitVectors(Y, D.normalize()); m.scale.set(0.8, 1 + 0.9 * sp1, 0.8); } }); return this; } };
}
export function chestLight(K, { color = '#ffc766', who = 'youngwoman' } = {}) {
  const t = tools(K), g = t.group(), h = t.glow(g, color, 0.5), c = t.canvas(128, 128), x = c.cx; x.filter = 'blur(5px)'; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(64, 100); x.bezierCurveTo(10, 62, 26, 22, 64, 46); x.bezierCurveTo(102, 22, 118, 62, 64, 100); x.fill(); x.filter = 'none'; c.tex.needsUpdate = true; const co = t.glow(g, '#ffc766', 0.11, 0, 0, 0.004, c.tex); co.renderOrder = 7;
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1), f = o.f ?? 0, b = 1 + 0.07 * Math.max(0, Math.sin(f * 0.16)) ** 4; place(g, { ...o, s: 1, pos: o.pos ?? (o.pose && o.cam ? chestPoint(o.pose, o.cam, { who, toward: 0.045 }) : undefined), show: (o.show ?? true) && k > 0.005 }); h.scale.setScalar((0.2 + 0.36 * k) * b * (o.s ?? 1)); h.material.opacity = 0.6 * k; co.scale.setScalar((0.07 + 0.09 * k) * b * (o.s ?? 1)); co.material.opacity = 0.85 * k; return this; } };
}
export function spilledCup(K, { color = '#f3ead6', coffee = '#4a2414' } = {}) {
  const t = tools(K), T = t.T, g = t.group(); t.cyl(g, 0.075, 0.06, 0.012, 0, 0.008, 0, t.lam(color, 0.4), 0.005); const pv = t.group(g), b = t.group(pv); b.position.set(-0.034, 0, 0); const prof = [[0, 0], [0.034, 0], [0.044, 0.03], [0.048, 0.08], [0.043, 0.08], [0.038, 0.03], [0, 0.012]].map(([x, y]) => new T.Vector2(x, y)), cm = t.lam(color, 0.42); cm.side = T.DoubleSide; t.mesh(b, new T.LatheGeometry(prof, 28), cm); b.add(new T.Mesh(new T.CylinderGeometry(0.0535, 0.039, 0.09, 28, 1, true).translate(0, 0.04, 0), t.ink));
  const han = t.mesh(b, new T.TorusGeometry(0.021, 0.006, 8, 20), cm, -0.06, 0.044, 0); han.add(new T.Mesh(new T.TorusGeometry(0.021, 0.0105, 8, 20), t.ink)); const liq = t.mesh(b, new T.CircleGeometry(0.041, 24), t.lam(coffee, 0.4), 0, 0.066, 0); liq.rotation.x = -PI / 2; t.cyl(b, 0.0468, 0.0462, 0.012, 0, 0.05, 0, t.lam('#d0573f', 0.45), 0, 28);
  const blob = (e, c, y) => { const p = new T.Shape(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * 2 * PI, q = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5), X = 0.15 + Math.cos(a) * 0.17 * q * e, Y = Math.sin(a) * 0.085 * q * (1 + 0.3 * Math.cos(a)) * e; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } const m = t.mesh(g, new T.ShapeGeometry(p), t.lam(c, 0.45), 0.06, y, 0); m.rotation.x = -PI / 2; m.castShadow = false; return m; }, pool = [blob(1.06, INK, 0.0015), blob(1, coffee, 0.003), blob(0.45, '#7a4226', 0.0045)], fall = t.mesh(g, new T.SphereGeometry(0.02, 12, 10), t.lam(coffee, 0.45));
  return { obj: g, set(o = {}) { place(g, o); const k = clamp(o.tip ?? 0), s = clamp(o.spill ?? 0), e = 1 - (1 - s) ** 2; pv.rotation.z = -(PI / 2 - 0.08) * k * k * (2.2 - 1.2 * k); pv.position.set(0.034 + 0.03 * k, 0.014 + 0.012 * Math.sin(PI * k), 0); liq.visible = k < 0.5; pool.forEach((m) => { m.visible = s > 0.01; m.scale.set(Math.max(0.01, e), Math.max(0.01, lerp(0.35, 1, e)), 1); }); fall.visible = k > 0.5 && s > 0.01 && s < 0.5; fall.position.set(0.14, 0.02, 0); fall.scale.set(1.6, 0.8 * (1 - s), 1); return this; } };
}
export function wallClock(K, { r = 0.2, rim = '#7a3b2a', face = '#fbf4e2', from = 7, mins = 40 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), c1 = t.cyl(g, r, r, 0.05, 0, 0, 0, t.lam(rim, 0.45), 0.01, 48), bm = t.basic(INK); c1.rotation.x = PI / 2; t.mesh(g, new T.CircleGeometry(r * 0.86, 48), t.basic(face, 0.9), 0, 0, 0.036); t.mesh(g, new T.RingGeometry(r * 0.85, r * 0.89, 48), bm, 0, 0, 0.0365);
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, m = t.mesh(g, new T.PlaneGeometry(i % 3 ? 0.008 : 0.014, i % 3 ? 0.022 : 0.036), bm, Math.sin(a) * r * 0.74, Math.cos(a) * r * 0.74, 0.04); m.rotation.z = -a; }
  const N = 64, wg = new T.BufferGeometry(), ix = []; for (let i = 0; i < N; i++) ix.push(0, i + 2, i + 1); wg.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 2) * 3), 3)); wg.setIndex(ix); const wedge = t.mesh(g, wg, t.basic('#ff8a6b', 0.95), 0, 0, 0.038); wedge.frustumCulled = false; wedge.castShadow = false;
  const hand = (len, w, z, m) => { const h = t.group(g); h.position.z = z; t.mesh(h, new T.PlaneGeometry(w, len), m, 0, len / 2 - 0.012, 0).castShadow = false; return h; }, hr = hand(r * 0.46, 0.02, 0.042, bm), mn = hand(r * 0.72, 0.013, 0.044, t.basic(RED, 0.95)); t.cyl(g, 0.014, 0.014, 0.006, 0, 0, 0.046, bm, 0, 18).rotation.x = PI / 2;
  const hh = (m) => `${Math.floor(from + m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`, pl = plate(K, { text: hh(0), w: 0.26, h: 0.11, bg: '#1d1a24', ink: '#fff3d6', edge: '#e0b860' }); g.add(pl.obj);
  return { obj: g, plate: pl, set(o = {}) { place(g, o); const s = clamp(o.sweep ?? 0), m = s * mins, a = (m / 60) * 2 * PI, sw = ss(0.94, 1, s), p = wg.attributes.position; mn.rotation.z = -a; hr.rotation.z = -((from + m / 60) / 12) * 2 * PI; for (let i = 0; i <= N; i++) { const q = (a * i) / N; p.setXYZ(i + 1, Math.sin(q) * r * 0.66, Math.cos(q) * r * 0.66, 0); } p.needsUpdate = true; wedge.visible = s > 0.002;
    pl.set({ pos: [0, -r - 0.085, 0.01], show: o.plate ?? true, text: sw < 0.5 ? hh(0) : hh(mins), rx: sw < 0.5 ? sw * PI : (sw - 1) * PI, s: 1 + 0.25 * Math.sin(PI * sw) }); return this; } };
}
