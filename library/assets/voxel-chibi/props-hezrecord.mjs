// @reel win-no-ending
// props-hezrecord.mjs: props of the Assyrian record room (browser, engine3d; also loads in node for the bake). Set, marks and cameras: set-hezrecord.js. Proof: reels/_set_hezrecord_proof.
// HOW TO USE (inside a perf's extras(S, W), next to props.js)
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { rigHands, stamp, slotPress, dust, cityRow, cityAt, jerusalemModel, birdCage, easelTablet, plate46 } from '../../../library/assets/voxel-chibi/props-hezrecord.mjs';
//   const RH = await rigHands(ACTORS);      // top level of the perf: RH.hand(id, pose, cam, 'R') = world point of the drawn hand; RH.reach(id, pose, cam, 'R', [x, y, z]) = the arm that gets there
//   export async function extras(S, W) { const K = kit(S, W), L = { light: W.cardLight }, st = stamp(K, L), sp = slotPress(K); return (f, ps, c) => { ... }; }
// Contract: name(K, options) -> { obj, set({...}) }. Pass { light: W.cardLight } so a prop takes the same light as the characters. set() is pure: call it every frame with everything. Metres, ground y -0.8.
//
//   stamp      the king's big square clay seal on a long wooden handle. The seal stays flat to the wall, the handle is drawn from his hand to the seal, whatever the arm does.
//              st.set({ hand: RH.hand('king', ps.king, c, 'R'), at: RECORD.A, gap: 0.16, tilt: 0.1 })     at = slot centre, gap = air between seal and wall (0 = pressed in), tilt rad, dx dy = offset.
//              Straight swing between two slots: at: stampPath(RECORD.A, RECORD.blank, k) (k eased 0..1, bows out from the wall).
//   slotPress  a picture pressed into a slot, with its dust. Give the mood A: 0 until the shot is over, so the wall itself shows damp clay under it.
//              sp.set({ pos: RECORD.A, k, t: f - hit })     k 0 = nothing .. 0.6 = shallow first stamp .. 1 = full depth; t = frames since the last slam (dust and crumbs live 30 f; null = none).
//   dust       the same puff alone (cage landing, the cough).   d.set({ pos, t, s: 0.6, dir: 'wall' | 'floor' })
//   cityRow    46 little clay cities in a winding row, RECORD.city0 -> cityEnd.   cr.set({ fall: 0..46 })   fall = how many have gone over; the next ones are already leaning. 46 = all down, the last stops short.
//              cityAt(u) = point of city u (0..45, may be fractional) for the camera ride and the plate. cityCount(fall) = the number for the plate.
//   jerusalemModel(glow)  jm.set({ pos: RECORD.jerusalem, glow: 0..1, shade: 0..1 })   shade = his shadow falling over it (the windows stay lit). A tiny actor stands on the front wall: RECORD.tiny, size RECORD.tinySize.
//   birdCage   bc.set({ pos: RECORD.cage, drop: 0..1, door: 0, squash: 0 })   drop 0 = 1.1 m up .. 1 = standing on the table (ease it yourself, outBounce-like); finger true = his fingertip on the ring (the card's arm ends behind it); door rad, small: it is locked, so jiggle with 0.07 * Math.sin(...).
//              The door is on the left of the front, its ring sticks out at the left edge: aim the finger at RECORD.latch.
//   easelTablet  ez.set({ pos: RECORD.easel, ry: -0.12, glow: 0..1 })   left half the king, right half bare; glow lights the bare half.
//   plate46    solid number plate on a foot.   pl.set({ pos: RECORD.plate46, n: cityCount(fall), pop: 0..1, s })
import { RECORD, artBoxes, wallBoxes, wallGround, ART_E } from './set-hezrecord.js';
export { rigHands } from './props-polycarp.mjs';
const G = -0.8, hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry (as props-bethlehem.mjs) -----------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.86], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.86], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.12], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.8]];
/** merged boxes [x, y0, z, w, h, d, '#colour', [rx, ry, rz]?] (x z centre, y0 bottom), light baked per face; grow = metres added on every side */
function boxGeo(T, list, grow = 0) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), q4 = new T.Quaternion(), e4 = new T.Euler(), p3 = new T.Vector3(); let v = 0;
  for (const [x, y, z, w, h, d, col, rot] of list) { c.set(col ?? '#ffffff'); if (rot) q4.setFromEuler(e4.set(...rot)); for (const [n, q, sh] of FACES) {
    for (const [a, b, e] of q) { p3.set((a - 0.5) * (w + 2 * grow), (b - 0.5) * (h + 2 * grow), (e - 0.5) * (d + 2 * grow)); if (rot) p3.applyQuaternion(q4); P.push(x + p3.x, y + h / 2 + p3.y, z + p3.z); N.push(...n); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** shared builder: part(parent, list) = boxes in the characters' light + their dark outline */
function maker(K, light, outline = 0.007) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: '#1c100a', side: T.BackSide, fog: false }); if (light) mat.color = light; else mat.color.setScalar(0.84);
  const part = (par, list, { line = true, hull = null } = {}) => { const m = new T.Mesh(boxGeo(T, list), mat); m.castShadow = true; par.add(m); if (line && outline) par.add(new T.Mesh(boxGeo(T, hull ?? list, outline), ink)); return m; };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  return { T, mat, ink, part, grp };
}
const radialTex = (T) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };
const contact = (T, par, w, d, a, y = 0.004) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T), color: '#0c0503', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = y; m.renderOrder = 2; par.add(m); return m; };
const glowSprite = (T, par, color, w, h, pos) => { const s = new T.Sprite(new T.SpriteMaterial({ map: radialTex(T), color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); s.scale.set(w, h, 1); s.position.set(...pos); s.renderOrder = 3; par.add(s); return s; };

// ---- the hand stamp ------------------------------------------------------------------------------------------------------
const SEAL = 0.4, SD = 0.1;
/** seal position on a swing from slot a to slot b: straight line that bows out from the wall */
export const stampPath = (a, b, k, bow = 0.14) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) + bow * 4 * clamp(k) * (1 - clamp(k))];
export function stamp(K, { light = null } = {}) {
  const { T, mat, ink, part, grp } = maker(K, light, 0.009), g = new T.Group(); K.stage.add(g); const seal = grp(g), H = SEAL / 2, RC = ['#c4532c', '#b54a27', '#d05f36'], GO = '#eab04a';
  // seen from the room: the back of the seal, stepped, gold rim, four studs, his tall crown in gold above the handle socket; the wall side carries the raised mark (a tall crown over a square beard)
  const L = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) L.push([-H + (i + 0.5) * SEAL / 4, -H + j * SEAL / 4, SD / 2, SEAL / 4, SEAL / 4, SD, RC[Math.floor(3 * hash(i * 3 + j * 7))]]);
  part(seal, L, { hull: [[0, -H, SD / 2, SEAL, SEAL, SD]] }); const rim = (h, w, t, z, col) => [[0, h - w, z, 2 * h, w, t, col], [0, -h, z, 2 * h, w, t, col], [h - w / 2, -h, z, w, 2 * h, t, col], [-h + w / 2, -h, z, w, 2 * h, t, col]];
  part(seal, [...rim(H - 0.012, 0.028, 0.02, SD, GO), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [a * (H - 0.026), b * (H - 0.026) - 0.022, SD + 0.008, 0.044, 0.044, 0.03, '#fbd67c']))], { line: false });
  part(seal, [[0, -0.03, SD, 0.23, 0.17, 0.012, '#5a2414'], [0, -0.016, SD, 0.19, 0.026, 0.03, GO], [0, 0.01, SD, 0.17, 0.056, 0.024, '#a85f22'], [0, 0.066, SD, 0.19, 0.02, 0.03, '#d89a34'], [0, 0.086, SD, 0.21, 0.042, 0.034, GO], ...[-0.06, 0, 0.06].map((x) => [x, 0.026, SD + 0.004, 0.026, 0.026, 0.026, '#fbd67c']), ...[-0.07, -0.023, 0.023, 0.07].map((x) => [x, 0.092, SD + 0.016, 0.008, 0.03, 0.006, '#a85f22'])], { line: false });
  part(seal, [[0, -0.15, SD + 0.015, 0.12, 0.12, 0.05, '#8a4a24'], [0, -0.13, SD + 0.045, 0.08, 0.08, 0.05, '#c98a2c']], { line: false });
  part(seal, [[0, 0.02, -0.012, 0.2, 0.13, 0.024, RC[2]], [0, -0.06, -0.012, 0.13, 0.08, 0.024, RC[0]], [0, -0.16, -0.012, 0.2, 0.1, 0.024, RC[2]]], { line: false });
  const unit = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), rod = grp(g), mk = (w, col) => { const m = new T.Mesh(boxGeo(T, [[0, 0, 0, w, 1, w, col]]), mat), o = new T.Mesh(unit, ink); rod.add(m, o); return { m, o, w }; }, shaft = mk(0.036, '#9a5f30'), TAIL = 0.13;
  const knob = grp(rod); part(knob, [[0, -0.03, 0, 0.066, 0.05, 0.066, GO], [0, 0.02, 0, 0.05, 0.02, 0.05, '#c98a2c']]); const wrap = grp(rod); part(wrap, [0, 1, 2].map((i) => [0, i * 0.03, 0, 0.046, 0.016, 0.046, '#7c2a1e']), { line: false });
  const fist = grp(g), fm = new T.MeshBasicMaterial({ color: '#241009', fog: false }), fb = new T.Mesh(new T.SphereGeometry(0.034, 14, 10), fm); fist.add(fb);
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), UP = new T.Vector3(0, 1, 0), sock = new T.Vector3();
  return { obj: g, set({ hand = [0, 0, 0], at = RECORD.A, gap = 0, tilt = 0, dx = 0, dy = 0, show = true, squash = 0 } = {}) {
    g.visible = show; if (!show) return this; seal.position.set(at[0] + dx, at[1] + dy, at[2] + 0.045 + gap); seal.rotation.set(-tilt, tilt * 0.6, tilt * 0.35); seal.scale.set(1 + 0.05 * squash, 1 + 0.05 * squash, 1 - 0.2 * squash); seal.updateMatrix();
    sock.set(0, -0.09, SD + 0.06).applyMatrix4(seal.matrix); a.set(hand[0], hand[1], hand[2] + 0.045); d.copy(sock).sub(a); const len = d.length() || 1e-3; d.divideScalar(len); rod.quaternion.setFromUnitVectors(UP, d); rod.position.copy(a).addScaledVector(d, -TAIL); const full = len + TAIL;
    shaft.m.scale.set(1, full, 1); shaft.o.scale.set(shaft.w + 0.018, full, shaft.w + 0.018); wrap.position.y = TAIL + 0.05; fist.position.copy(b.copy(a)); return this; } };
}

// ---- dust and the pressed picture ----------------------------------------------------------------------------------------
/** one slam: puffs roll out along the surface, crumbs fly and fall. t = frames since the slam, gone after 30. dir 'wall' (out of a slot) | 'floor' */
export function dust(K, { seed = 1, n = 26, puffs = 14, tones = ['#e9c9a0', '#d9b084', '#f4dcb8'], crumb = ['#a85a34', '#8a4527', '#c97a48'], half = 0.24 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const geo = new T.BoxGeometry(1, 1, 1), cloud = radialTex(T), M = (c, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(0.82), fog: false, ...o });
  const pm = tones.map((c) => M(c, { transparent: true, opacity: 0.85, depthWrite: false })), cm = crumb.map((c) => M(c)), P = Array.from({ length: puffs }, (_, i) => { const m = i % 2 ? new T.Mesh(geo, pm[i % 3]) : new T.Sprite(new T.SpriteMaterial({ map: cloud, color: new T.Color(tones[i % 3]).multiplyScalar(0.8), transparent: true, opacity: 0.6, depthWrite: false, fog: false })); m.renderOrder = 4; g.add(m); return m; }), C = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(geo, cm[i % 3]); g.add(m); return m; });
  return { obj: g, set({ pos = [0, 0, 0], t = null, s = 1, dir = 'wall', show = true } = {}) {
    const on = show && t != null && t >= 0 && t < 30; g.visible = on; if (!on) return this; g.position.set(...pos); g.scale.setScalar(s); const fl = dir === 'floor', u = clamp(t / 22), e = 1 - (1 - u) ** 3;
    P.forEach((m, i) => { const a = (i + 0.5 * hash(i + seed)) / puffs * Math.PI * 2, sq = half / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), r = sq + e * (0.12 + 0.12 * hash(i * 3 + seed)), z = 0.09 + 0.1 * e * hash(i * 5 + seed), q = (0.075 + 0.07 * hash(i * 7 + seed)) * Math.min(1, 0.45 + t / 5) * (1 - u) ** 0.7; if (fl) m.position.set(r * Math.cos(a), 0.03 + 0.1 * e * hash(i * 5 + seed), r * Math.sin(a)); else m.position.set(r * Math.cos(a), r * Math.sin(a) + 0.03 * e, z); m.scale.setScalar(Math.max(0.0001, i % 2 ? q * 0.42 : q * 3.2)); if (i % 2) m.rotation.set(i, i * 2 + t * 0.05, 0); else m.material.opacity = 0.62 * (1 - u); m.visible = u < 1; });
    const ts = t / 30; C.forEach((m, i) => { const a = (i + hash(i * 2 + seed)) / n * Math.PI * 2, sq = half / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), v = 0.5 + 0.8 * hash(i * 3.3 + seed), x = (sq + v * ts * 0.8) * Math.cos(a), o = (sq + v * ts * 0.8) * Math.sin(a), fall = 2.6 * ts * ts, out = 0.06 + (0.3 + 0.7 * hash(i * 9 + seed)) * ts, q = (0.012 + 0.02 * hash(i * 5 + seed)) * (1 - clamp((t - 22) / 8));
      if (fl) m.position.set(x, Math.max(0.01, v * ts * 1.1 - fall), o); else m.position.set(x, o + 0.5 * ts - fall, out); m.rotation.set(t * 0.3 * v, i, t * 0.24); m.scale.setScalar(Math.max(0.0001, q)); }); return this; } };
}
/** a freshly pressed picture, as the wall draws it (wallBoxes fresh). art = index or name (WALL_ART) */
export function slotPress(K, { art = 0, seed = 1 } = {}) {
  const T = K.T, g = new T.Group(), rel = new T.Group(); K.stage.add(g); g.add(rel); const by = new Map(), geo = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), mats = [];
  for (const b of [...wallGround(true), ...wallBoxes(art, { fresh: true })]) { const L = by.get(b[6]) ?? []; by.set(b[6], L); L.push(b); }
  for (const [c, L] of by) { const m = new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: ART_E }), im = new T.InstancedMesh(geo, m, L.length); mats.push(m); im.receiveShadow = true; im.frustumCulled = false; L.forEach(([x, y, z, w, h, d], i) => im.setMatrixAt(i, M.compose(p.set(x, y + h / 2, z), q, s.set(w, h, d)))); rel.add(im); }
  const D = dust(K, { seed }), hal = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), new T.MeshBasicMaterial({ map: radialTex(T), color: '#ffbe70', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); hal.position.z = 0.08; hal.renderOrder = 2; g.add(hal);
  return { obj: g, dust: D, set({ pos = RECORD.A, k = 1, t = null, glow = null, show = true } = {}) { g.visible = show && k > 0.01; g.position.set(pos[0], pos[1], pos[2] + 0.003); rel.scale.z = Math.max(0.02, k); const gl = glow ?? (t == null || t < 0 ? 0 : 0.5 * Math.exp(-t / 9)); for (const m of mats) m.emissiveIntensity = ART_E * lerp(0.35, 1, clamp(k)) + 0.25 * gl; hal.material.opacity = 0.5 * gl; hal.visible = gl > 0.01; D.set({ pos: [pos[0], pos[1], pos[2] + 0.02], t, show }); return this; } };
}

// ---- 46 little clay cities -----------------------------------------------------------------------------------------------
const NC = 46, CH = 0.135, CD = 0.042, AMP = 0.21, WAVES = 1.75;
const ROW = (() => { const [x0, y, z0] = RECORD.city0, x1 = RECORD.cityEnd[0], pt = (v) => [lerp(x0, x1, v), y, z0 - AMP * Math.sin(v * WAVES * 2 * Math.PI) * (0.75 + 0.25 * v)], n = 600, S = [0]; for (let i = 1; i <= n; i++) { const a = pt((i - 1) / n), b = pt(i / n); S.push(S[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2])); } return { pt, n, S, len: S[n], step: S[n] / (NC - 1) }; })();
/** world point of city u (0..45, fractional allowed), and .dir = the way it falls (rad, 0 = +z, as rotation.y) */
export function cityAt(u) { const t = clamp(u / (NC - 1)) * ROW.len; let a = 0, b = ROW.n; while (b - a > 1) { const m = (a + b) >> 1; if (ROW.S[m] <= t) a = m; else b = m; } const v = (a + (t - ROW.S[a]) / (ROW.S[b] - ROW.S[a] || 1)) / ROW.n, p = ROW.pt(v), q = ROW.pt(Math.min(1, v + 0.002)), o = ROW.pt(Math.min(1, v + 0.002) - 0.002); const r = [...p]; r.dir = Math.atan2(q[0] - o[0], q[2] - o[2]); return r; }
export const cityCount = (fall) => Math.round(clamp(Math.floor(fall + 1e-6), 0, NC));
export function cityRow(K, { light = null } = {}) {
  const { T, mat, ink, part, grp } = maker(K, light, 0.005), g = new T.Group(); K.stage.add(g); void part;
  const TN = [['#f0c48c', '#e2ae74', '#fbdcae'], ['#e8b67c', '#d79f66', '#f6d09c'], ['#f4d09e', '#e4b884', '#fde4bc']], W = 0.1;
  // one city = a slab of wall with two towers and a gate, thin enough to tip like a domino. Local +z = the way it falls, pivot on its front bottom edge
  const geos = TN.map(([a, b, c], k) => { const h = CH - 0.03, L = [[0, 0, -CD / 2, W, h * 0.72, CD * 0.8, a], [0, 0, -CD / 2, W + 0.012, 0.016, CD, b]]; for (const s of [-1, 1]) { L.push([s * (W / 2 - 0.013), 0, -CD / 2, 0.028, h, CD, b]); L.push([s * (W / 2 - 0.013), h, -CD / 2, 0.034, 0.012, CD, c]); for (const e of [-1, 1]) L.push([s * (W / 2 - 0.013) + e * 0.011, h + 0.012, -CD / 2, 0.011, 0.018, CD, c]); } for (const e of [-0.018, 0, 0.018]) L.push([e, h * 0.72, -CD / 2, 0.01, 0.013, CD * 0.8, c]); if (k === 1) L.push([0, h * 0.72, -CD / 2, 0.034, 0.045, CD * 0.7, b], [0, h * 0.72 + 0.045, -CD / 2, 0.022, 0.016, CD * 0.7, c]); const D = []; for (const z of [0.0006 - CD * 0.1, -CD * 0.9 - 0.0006]) { D.push([0, 0, z, 0.026, 0.04, 0.002, '#5a2c18']); for (const s of [-1, 1]) D.push([s * 0.024, 0.048, z, 0.009, 0.013, 0.002, '#5a2c18']); } for (const s of [-1, 1]) { D.push([s * (W / 2 + 0.0012), 0.03, -CD / 2, 0.002, 0.026, 0.014, '#5a2c18']); D.push([s * (W / 2 + 0.0012), 0.076, -CD / 2, 0.002, 0.012, 0.009, '#5a2c18']); L.push([s * (W / 2 - 0.013), 0.058, -CD / 2, 0.034, 0.007, CD + 0.005, c]); } return [boxGeo(T, [...L, ...D]), boxGeo(T, L, 0.003)]; });
  const list = Array.from({ length: NC }, (_, i) => { const p = cityAt(i), o = grp(g, ...p), tip = grp(o), [a, b] = geos[i % 3]; o.rotation.y = p.dir; const m = new T.Mesh(a, mat); m.castShadow = true; tip.add(m, new T.Mesh(b, ink)); const sh = contact(T, o, 0.2, 0.14, 0.55); tip.position.z = CD / 2; return { tip, sh }; });
  const LEAN = 67 * Math.PI / 180, LAST = 84 * Math.PI / 180;
  return { obj: g, set({ fall = 0, show = true } = {}) { g.visible = show; list.forEach(({ tip, sh }, i) => { const u = fall * 47.4 / NC - i, A = i === NC - 1 ? LAST : LEAN, k = clamp(u / 1.8), q = u - 1.8; tip.rotation.x = A * k * k * (1.6 - 0.6 * k) + (q > 0 && i === NC - 1 ? -0.1 * Math.exp(-q / 0.7) * Math.abs(Math.sin(q * 3)) : 0); sh.position.z = 0.05 * k; sh.scale.z = 1 + 0.5 * k; }); return this; } };
}

// ---- little Jerusalem ----------------------------------------------------------------------------------------------------
export function jerusalemModel(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, null, 0.006), g = new T.Group(); K.stage.add(g); const W = 0.43, D = 0.36, B = ['#e3b980', '#d6a86c', '#f0cc96', '#c89860'], base = new T.Color(0.84, 0.84, 0.84), tone = (i) => pick(B, hash(i * 3.7)), body = grp(g);
  const kit = maker(K, null, 0.006), L = [[0, 0, 0, W + 0.04, 0.02, D + 0.04, '#b98a56']], n = 8; for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * W / n; for (const s of [-1, 1]) L.push([x, 0.02 + r * 0.03, s * (D / 2 - 0.025), W / n - 0.002, 0.029, 0.05 + 0.004 * hash(i + r * 9 + s), tone(i + r * 11 + s)]); if (i < 6) for (const s of [-1, 1]) L.push([s * (W / 2 - 0.025), 0.02 + r * 0.03, -D / 2 + (i + 0.5) * D / 6, 0.05, 0.029, D / 6 - 0.002, tone(i * 5 + r + s)]); }
  for (let i = 0; i < 8; i++) if (i % 2 || i === 0) L.push([-W / 2 + (i + 0.5) * W / 8, 0.14, -(D / 2 - 0.025), 0.03, 0.022, 0.05, B[2]]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * (W / 2 - 0.02), z = b * (D / 2 - 0.02); L.push([x, 0, z, 0.08, 0.19, 0.08, tone(a + b * 3 + 9)], [x, 0.19, z, 0.094, 0.02, 0.094, B[2]]); for (const c of [-1, 1]) for (const e of [-1, 1]) L.push([x + c * 0.032, 0.21, z + e * 0.032, 0.024, 0.02, 0.024, B[2]]); }
  // houses up the hill, and the temple at the top back
  const H = [[-0.14, -0.02, 0.1, 0.17], [-0.03, 0.04, 0.09, 0.15], [0.12, 0.03, 0.11, 0.18], [0.15, -0.08, 0.09, 0.23], [-0.15, -0.1, 0.09, 0.25], [0.04, -0.02, 0.08, 0.2]]; H.forEach(([x, z, w, h], i) => { L.push([x, 0.02, z, w, h, 0.09, tone(i * 7 + 2)], [x, h + 0.02, z, w + 0.012, 0.014, 0.1, B[2]]); });
  L.push([0, 0.02, -0.1, 0.18, 0.24, 0.1, B[1]], [0, 0.26, -0.1, 0.13, 0.15, 0.08, B[2]], [0, 0.41, -0.1, 0.15, 0.02, 0.1, '#e9b24a'], [-0.045, 0.26, -0.055, 0.018, 0.14, 0.018, '#e9b24a'], [0.045, 0.26, -0.055, 0.018, 0.14, 0.018, '#e9b24a']);
  kit.part(body, L); part(body, [[0, 0.02, D / 2 + 0.001, 0.07, 0.085, 0.006, '#5a3018'], [0, 0.1, D / 2 + 0.002, 0.085, 0.012, 0.008, '#e9b24a']], { line: false });
  const lit = new T.MeshBasicMaterial({ fog: false }), wins = [[0, 0.29, -0.058, 0.04, 0.08], ...H.flatMap(([x, z, w, h]) => [[x - w * 0.22, h - 0.035, z + 0.047, 0.026, 0.036], [x + w * 0.22, h - 0.035, z + 0.047, 0.026, 0.036]]), [-0.12, 0.07, D / 2 + 0.004, 0.026, 0.036], [0.12, 0.07, D / 2 + 0.004, 0.026, 0.036], [-W / 2 + 0.02, 0.12, D / 2 + 0.022, 0.028, 0.042], [W / 2 - 0.02, 0.12, D / 2 + 0.022, 0.028, 0.042]]; for (const [x, y, z, w, h] of wins) { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.004), lit); m.position.set(x, y + h / 2, z); body.add(m); }
  const hal = glowSprite(T, g, '#ffb452', 1.15, 0.95, [0, 0.2, -0.05]), pool = new T.Mesh(new T.PlaneGeometry(1.1, 0.8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T), color: '#ffb452', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); pool.position.y = 0.006; pool.renderOrder = 2; g.add(pool); contact(T, g, 0.72, 0.6, 0.7);
  const C0 = new T.Color('#6a3a1e'), C1 = new T.Color('#ffd65e'), cl = light ?? base;
  return { obj: g, set(o = {}) { if (!place(g, { pos: RECORD.jerusalem, ...o })) return this; const gl = clamp(o.glow ?? 0.7), sh = clamp(o.shade ?? 0); kit.mat.color.copy(cl).multiplyScalar((0.8 - 0.04 * gl) * (1 - 0.5 * sh)); lit.color.copy(C0).lerp(C1, gl); hal.material.opacity = 0.2 * gl * (1 - 0.35 * sh); pool.material.opacity = 0.4 * gl; return this; } };
}

// ---- the cage ------------------------------------------------------------------------------------------------------------
export const CAGE = { w: 0.56, d: 0.48, h: 0.52, up: 1.1 };
export function birdCage(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.004), g = new T.Group(); K.stage.add(g); const { w: W, d: D, h: H, up } = CAGE, GO = ['#e8b04a', '#d49a36', '#f6c868'], a = grp(g), L = [], bar = 0.012, X0 = -W / 2, DX = [X0 + 0.015, X0 + 0.185], BK = [], DK = '#8f6424', z1 = D / 2;
  const ring = (y, w, d, t, h, c) => [[0, y, d / 2 - t / 2, w, h, t, c], [0, y, -d / 2 + t / 2, w, h, t, c], [w / 2 - t / 2, y, 0, t, h, d, c], [-w / 2 + t / 2, y, 0, t, h, d, c]];
  L.push(...ring(0, W, D, 0.03, 0.028, GO[0]), ...ring(0.42, W, D, 0.024, 0.02, GO[2])); for (const x of [X0 + 0.006, DX[1] + 0.008, 0.095, 0.185, -X0 - 0.006]) L.push([x, 0.02, z1 - 0.012, bar, 0.41, bar, GO[0]]); L.push([(DX[0] + DX[1]) / 2, 0.3, z1 - 0.012, DX[1] - DX[0] + 0.02, 0.014, 0.014, GO[2]]); for (const k of [1, 2]) L.push([lerp(DX[0], DX[1], k / 3), 0.31, z1 - 0.012, bar, 0.12, bar, GO[0]]);   // front: a clear gap in the middle for the little man
  for (let i = 1; i < 6; i++) BK.push([X0 + i * W / 6, 0.02, -z1 + 0.012, 0.008, 0.41, 0.008, DK]); for (let i = 1; i < 4; i++) for (const s of [-1, 1]) BK.push([s * (W / 2 - 0.012), 0.02, -D / 2 + i * D / 4, 0.009, 0.41, 0.009, DK]); part(a, BK, { line: false });
  // stepped dome and the carrying ring
  for (let i = 1; i <= 4; i++) { const k = Math.cos(i / 4.6 * Math.PI / 2), y = 0.42 + 0.17 * Math.sin(i / 4.6 * Math.PI / 2); L.push(...ring(y, W * k, D * k, 0.016, 0.014, GO[i % 3])); } for (let i = 0; i < 4; i++) { const f = (j) => [W / 2 * Math.cos(j / 4.6 * Math.PI / 2), 0.42 + 0.17 * Math.sin(j / 4.6 * Math.PI / 2)], [p, y] = f(i), [p2, y2] = f(i + 1), len = Math.hypot(p2 - p, y2 - y), an = Math.atan2(y2 - y, p - p2); for (const s of [-1, 1]) L.push([s * (p + p2) / 2, (y + y2) / 2 - 0.006, 0, len + 0.01, 0.013, 0.013, GO[0], [0, 0, -s * an]]); L.push([0, (y + y2) / 2 - 0.006, (p + p2) / 2 * D / W, 0.013, 0.013, len + 0.004, GO[0], [an * 0.9, 0, 0]], [0, (y + y2) / 2 - 0.006, -(p + p2) / 2 * D / W, 0.013, 0.013, len + 0.004, GO[1], [-an * 0.9, 0, 0]]); }
  L.push([0, 0.585, 0, 0.1, 0.03, 0.1, GO[2]], [0, 0.615, 0, 0.03, 0.03, 0.03, GO[1]], [0, 0.645, 0, 0.09, 0.016, 0.018, GO[2]], [0, 0.71, 0, 0.09, 0.016, 0.018, GO[2]], [-0.04, 0.645, 0, 0.016, 0.08, 0.018, GO[2]], [0.04, 0.645, 0, 0.016, 0.08, 0.018, GO[2]]); part(a, L);
  // the door: hinged at its right side, ring and lock plate at the cage's left edge
  const dw = DX[1] - DX[0], dr = grp(a, DX[1], 0.04, z1 + 0.004), Q = [[-dw / 2, 0, 0, dw, 0.016, 0.018, GO[2]], [-dw / 2, 0.235, 0, dw, 0.016, 0.018, GO[2]], [-dw + 0.008, 0, 0, 0.016, 0.25, 0.018, GO[2]], [-0.008, 0, 0, 0.016, 0.25, 0.018, GO[2]]]; for (const k of [1, 2]) Q.push([-dw * k / 3, 0, 0, bar, 0.24, bar, GO[0]]); part(dr, Q); part(dr, [[-dw - 0.004, 0.13, 0.012, 0.05, 0.07, 0.022, '#8a4a24']]); part(dr, [[-dw - 0.034, 0.1, 0.016, 0.062, 0.013, 0.014, GO[2]], [-dw - 0.034, 0.16, 0.016, 0.062, 0.013, 0.014, GO[2]], [-dw - 0.062, 0.1, 0.016, 0.013, 0.073, 0.014, GO[2]]]); const tip = new T.Mesh(new T.SphereGeometry(0.026, 12, 10), new T.MeshBasicMaterial({ color: '#241009', fog: false })); tip.position.set(-dw - 0.064, 0.13, 0.034); tip.scale.x = 1.5; dr.add(tip);
  const sh = contact(T, g, 0.95, 0.8, 0.5, 0.008);
  return { obj: g, set(o = {}) { if (!place(g, { pos: RECORD.cage, ...o })) return this; const dk = clamp(o.drop ?? 1, 0, 1.2), sq = o.squash ?? 0; a.position.y = up * (1 - dk); a.scale.set(1 + 0.06 * sq, 1 - 0.1 * sq, 1 + 0.06 * sq); a.rotation.z = o.sway ?? 0; dr.rotation.y = o.door ?? 0; tip.visible = !!o.finger; sh.material.opacity = 0.5 * clamp(dk); return this; } };
}

// ---- the half-empty tablet -----------------------------------------------------------------------------------------------
export function easelTablet(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.007), g = new T.Group(); K.stage.add(g); const W = 0.42, H = 0.4, b = grp(g, 0, 0.15, 0.02), WD = ['#8a5430', '#7a4828', '#9a6038'], CL = ['#9a5230', '#8f4a2a', '#a55a36'], PL = ['#f1d6ae', '#ebcda2', '#f6dfbb'];
  part(g, [[-0.13, 0, -0.035, 0.03, 0.62, 0.03, WD[0], [-0.1, 0, -0.09]], [0.13, 0, -0.035, 0.03, 0.62, 0.03, WD[1], [-0.1, 0, 0.09]], [0, 0, -0.14, 0.03, 0.6, 0.03, WD[1], [0.22, 0, 0]], [0, 0.115, 0.04, W + 0.06, 0.035, 0.09, WD[2]], [0, 0.585, -0.07, 0.16, 0.03, 0.03, WD[2]]]); b.rotation.x = -0.1;
  const L = [], n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const edge = 4 + (j % 3 === 1 ? 0 : 0), p = i >= edge; L.push([-W / 2 + (i + 0.5) * W / n, j * H / n, 0.03, W / n, H / n, 0.05 + (p ? 0.006 : 0), pick(p ? PL : CL, hash(i * 3 + j * 7))]); } part(b, L, { hull: [[0, 0, 0.03, W, H, 0.052]] });
  const FR = '#e0a63c', t = 0.018; part(b, [[0, H, 0.032, W + 2 * t, t, 0.068, FR], [0, -t, 0.032, W + 2 * t, t, 0.068, FR], [-W / 2 - t / 2, 0, 0.032, t, H, 0.068, FR], [W / 2 + t / 2, 0, 0.032, t, H, 0.068, FR]]);
  const side = 0.39, cols = [0, 14], cx = -W / 4 + (13 - 7) * side / 26, art = artBoxes('tower', { side, cols }).map(([x, y, z, w, h, d, c]) => [x + cx, y + H / 2, z * 0.9 + 0.056, w, h, d * 0.9, c]); part(b, art, { line: false });
  contact(T, g, 0.6, 0.5, 0.65); const hal = new T.Mesh(new T.PlaneGeometry(0.46, 0.66), new T.MeshBasicMaterial({ map: radialTex(T), color: '#ffdca0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); hal.position.set(W / 4, H / 2, 0.068); hal.renderOrder = 3; b.add(hal);
  return { obj: g, set(o = {}) { if (!place(g, { pos: RECORD.easel, ...o })) return this; hal.material.opacity = 0.3 * clamp(o.glow ?? 0.4); return this; } };
}

// ---- the number plate ----------------------------------------------------------------------------------------------------
export function plate46(K, { light = null, w = 0.34, h = 0.25, bg = '#fff0cf', ink = '#3a1509' } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), g = new T.Group(); K.stage.add(g); const b = grp(g), FR = '#e0a63c', t = 0.022, y0 = 0.03;
  part(b, [[0, 0, 0, w * 0.6, 0.03, 0.1, '#7a4828'], [0, y0, 0, w, h, 0.03, '#a5542e']]); part(b, [[0, y0 + h - t, 0.005, w, t, 0.04, FR], [0, y0, 0.005, w, t, 0.04, FR], [-w / 2 + t / 2, y0, 0.005, t, h, 0.04, FR], [w / 2 - t / 2, y0, 0.005, t, h, 0.04, FR]], { line: false });
  const cv = document.createElement('canvas'); cv.width = 680; cv.height = Math.round(680 * (h - 2 * t) / (w - 2 * t)); const c = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const fm = new T.MeshBasicMaterial({ map: tex, fog: false }); fm.color.setRGB(0.84, 0.78, 0.68); const face = new T.Mesh(new T.PlaneGeometry(w - 2 * t, h - 2 * t), fm); face.position.set(0, y0 + h / 2, 0.0165); b.add(face); let cur = null;
  const draw = (n) => { c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const fs = cv.height * 1.12; c.font = `900 ${fs}px "Outfit", "Arial Black", Arial, sans-serif`; const m = c.measureText(String(n)), k = Math.min(1, cv.width * 0.86 / m.width), a = m.actualBoundingBoxAscent; c.save(); c.translate(cv.width / 2, cv.height / 2 + a * k / 2); c.scale(k, k); c.fillText(String(n), 0, 0); c.restore(); tex.needsUpdate = true; };
  return { obj: g, set(o = {}) { if (!place(g, { pos: RECORD.plate46, ...o })) return this; const n = o.n ?? 46; if (n !== cur) draw((cur = n)); const p = clamp(o.pop ?? 0); b.scale.set(1 + 0.1 * p, 1 + 0.14 * p, 1); return this; } };
}
