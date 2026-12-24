// @reel win-no-ending
// props-hezcity.mjs: props of `win-no-ending` for set-hezcity.js (browser, engine3d). Use inside a perf's extras(S, W), next to props.js. Proof: reels/_set_hezcity_proof.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { handCart, farCart, goldSheet, bigLetter, floorLetter } from '../../../library/assets/voxel-chibi/props-hezcity.mjs';
//   export async function extras(S, W) { const K = kit(S, W), L = { light: W.cardLight }, let12 = floorLetter(K, L); return (f, ps, c) => { let12.set({ flatten: 1 }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. set() is pure: call it every frame with everything. Positions default to the marks in HEZWALL / HEZTEMPLE. All k values 0..1, eased by the caller.
//   handCart    two-wheeled cart with an open cedar chest; pos = ground under the axle (HEZTEMPLE.cart).   set({ ry, fill: 0.2, drop: k, from: [x, y, z] })
//               fill 0..1 = height of the coins inside; drop 0..1 = nine coins fall one after another from the world point `from` (his hand) into the chest. HEZ_CHEST(pos) = the opening.
//               flip = mirrored (shafts to the left).   goldHaul = an armful of cups, plates, bars, coins that falls into that chest, see its header.
//   farCart     donkey, cart of gold and driver with a lantern on the road of hezWall.                      set({ k, f, s: 1 })    k 0.12 = comes out from behind the parapet .. 1 = over the far hill; f turns wheels and legs
//   goldSheet   the gold of the LEFT door leaf (12 x 40 tiles, same relief as the set).                      set({ peel: k, f })    peel 0 = flat on the door, 1 = bent down over the figure at HEZTEMPLE.peel, bare wood behind it.
//               While it is shown use mood { gold: 0.5 } (the set then draws gold on the right leaf only), so the gold is never doubled.
//               Options goldSheet(K, { front, R, top, skew, metal }): bend height, bend radius, how far it folds over (rad), skew = the doorway side bends lower, metal = beaten gold back. goldPoint(u, s, same options) = a point on it, for hands.
//   bigLetter   sealed roll -> long parchment, YOUR GOD / CAN'T / SAVE YOU, read from az 0.                    set({ fly: k, unroll: k, f })    fly 0 = beyond the parapet, 1 = thumps down at HEZWALL.letter.land; unroll 0.26 / 0.45 / 0.65 = line 1 / 2 / 3 whole, 1 = at letter.end
//   prayPalms   his two open palms catching the lens light, on the hands of any hezekiah pose (made for HEZTEMPLE.prayPose).  set({ pose, cam, warm: 0..1 })    pose = the pose poses(f) returns for him, cam = cam(f)
//   floorLetter the same words on a sheet, read from az 180 (inside the temple).                              set({ flatten: k })    0 = crumpled, 1 = flat; pos HEZTEMPLE.letterIn.pos
import { HEZWALL, HEZTEMPLE, HEZ_DOOR, hezGold, hezRoad } from './set-hezcity.js';
const G = -0.8, D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry (as props-tyre.mjs) ----------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.88], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.88], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.8]];
/** merged boxes [x, y0, z, w, h, d, '#colour', [rx, ry, rz]?] (x z centre, y0 bottom), light baked per face; grow = metres added on every side */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), q4 = new T.Quaternion(), e4 = new T.Euler(), p3 = new T.Vector3(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col, rot], bi) => { c.set(col ?? '#ffffff'); if (rot) q4.setFromEuler(e4.set(...rot)); FACES.forEach(([n, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { p3.set((a - 0.5) * (w + 2 * grow), (b - 0.5) * (h + 2 * grow), (e - 0.5) * (d + 2 * grow)); if (rot) p3.applyQuaternion(q4); P.push(x + p3.x, y + h / 2 + p3.y, z + p3.z); N.push(...n); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** voxel model: fn(ix, iy, iz) -> '#colour' | null over a [nx, ny, nz] grid of u metres, low corner at o */
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
const INK = '#1c100a';
/** shared builder: part(parent, list) = lit boxes + the cast's dark outline */
function maker(K, light, outline = 0.008, tint = 1) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }); if (light && tint === 1) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.8 * tint);
  const part = (par, list, { skip = null, line = true, hull = null } = {}) => { const m = new T.Mesh(boxGeo(T, list, { skip }), mat); m.castShadow = true; par.add(m); if (line && outline) par.add(new T.Mesh(boxGeo(T, hull ?? list, { grow: outline, skip }), ink)); return m; };   // hull = simpler boxes for the outline
  const vox = (par, u, n, o, fn, line) => { const v = voxels(u, n, o, fn); return part(par, v.L, { skip: v.skip, line }); };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  return { T, mat, ink, part, vox, grp };
}
const radialTex = (T, stops = [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };
const contact = (T, par, w, d, a, color = '#1a0f08') => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), color, transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.03; m.renderOrder = 2; par.add(m); return m; };
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const toLens = (cam) => { const d = [0, 1, 2].map((i) => cam.pos[i] - cam.look[i]); return [-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2])]; };
const WD = ['#8f5f36', '#9d6c40', '#7d512d', '#a87848'], COIN = ['#f6c445', '#e8ae30', '#ffd86a', '#d99a24'];
/** merged boxes lit through `light` (cardLight) times a fixed dimming, for props that stand far away */
const glowSprite = (T, par, hex, w, h, o, x, y, z) => { const m = new T.Sprite(new T.SpriteMaterial({ map: radialTex(T), color: hex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: o })); m.position.set(x, y, z); m.scale.set(w, h, 1); m.renderOrder = 3; par.add(m); return m; };
/** spoked wheel boxes in the yz plane */
const wheel = (r, n = 12) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; L.push([0, Math.cos(a) * r - r * 0.13, Math.sin(a) * r, 0.045, r * 0.26, r * 0.56, WD[i % 3], [a, 0, 0]]); } for (let i = 0; i < 4; i++) L.push([0, -0.014, 0, 0.026, 0.028, r * 1.8, WD[2], [i * 0.785, 0, 0]]); L.push([0, -0.035, 0, 0.07, 0.07, 0.07, WD[3]]); return L; };

// ---- the handcart with the chest -----------------------------------------------------------------------------------------
const CHEST = { w: 0.4, d: 0.28, h: 0.24, y: 0.3 };
/** middle of the chest opening for a cart at pos (world) */
export const HEZ_CHEST = (pos = HEZTEMPLE.cart) => [pos[0], pos[1] + CHEST.y + CHEST.h, pos[2]];
export function handCart(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), g = new T.Group(); K.stage.add(g); const { w, d, h, y: cy } = CHEST, CE = ['#8a4a28', '#7b4022', '#9a5630'], r = 0.17;
  const bed = []; for (let i = 0; i < 5; i++) bed.push([0, 0.255, (i - 2) * 0.078, 0.74, 0.04, 0.076, WD[i % 4]]); for (const s of [-1, 1]) { bed.push([0.1, 0.22, s * 0.15, 1.0, 0.035, 0.035, WD[2]]); bed.push([s * 0.34, 0.295, 0, 0.03, 0.05, 0.38, WD[0]]); bed.push([-0.28, 0, s * 0.13, 0.035, 0.24, 0.035, WD[2]]); } bed.push([0.58, 0.215, 0, 0.04, 0.045, 0.36, WD[3]]); part(g, bed);
  const wh = [-1, 1].map((s) => { const q = grp(g, 0.06, r + 0.01, s * 0.225); q.rotation.y = Math.PI / 2; const in2 = grp(q); part(in2, wheel(r)); return in2; }); part(g, [[0.06, r - 0.01, 0, 0.035, 0.035, 0.46, WD[2]]]);
  const ch = grp(g, 0, cy, 0), box = []; for (const s of [-1, 1]) { for (let j = 0; j < 3; j++) { box.push([0, j * h / 3, s * (d / 2 - 0.015), w, h / 3 - 0.003, 0.03, CE[(j + (s > 0)) % 3]]); box.push([s * (w / 2 - 0.015), j * h / 3, 0, 0.03, h / 3 - 0.003, d - 0.06, CE[(j + 1) % 3]]); } for (const x of [-0.13, 0.13]) box.push([x, 0, s * (d / 2 + 0.003), 0.035, h, 0.008, '#b87a34']); } box.push([0, 0.0, 0, w - 0.05, 0.02, d - 0.05, '#2a140a']); part(ch, box); part(ch, [[0, h * 0.5, d / 2 + 0.008, 0.06, 0.07, 0.014, '#d99a48']]);
  const lid = grp(ch, 0, h, -d / 2); part(lid, [[0, 0, 0.1, w + 0.02, 0.035, 0.2, CE[2]], [0, 0.033, 0.1, w - 0.04, 0.03, 0.14, CE[0]], [-0.13, 0.034, 0.1, 0.035, 0.034, 0.16, '#b87a34'], [0.13, 0.034, 0.1, 0.035, 0.034, 0.16, '#b87a34']]); lid.rotation.x = -1.92;
  const heap = grp(ch), hp = []; for (let i = 0; i < 130; i++) { const u = (hash(i * 3.1) - 0.5) * 2, v = (hash(i * 7.3) - 0.5) * 2, up = 1 - 0.5 * (u * u + v * v); hp.push([u * (w / 2 - 0.05), -0.02 + 0.07 * up * hash(i * 5) + 0.02, v * (d / 2 - 0.045), 0.045, 0.012, 0.045, COIN[i % 4], [0.5 * (hash(i) - 0.5), 3 * hash(i * 2), 0.5 * (hash(i * 9) - 0.5)]]); } const coinM = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); heap.add(new T.Mesh(boxGeo(T, [[0, -0.1, 0, w - 0.06, 0.1, d - 0.06, COIN[3]], ...hp]), coinM));
  const N = 9, coins = Array.from({ length: N }, (_, i) => { const c = new T.Group(); c.add(new T.Mesh(boxGeo(T, [[0, -0.007, 0, 0.056, 0.014, 0.036, COIN[i % 3]], [0, -0.0068, 0, 0.036, 0.0136, 0.056, COIN[i % 3]]]), coinM)); c.add(new T.Mesh(boxGeo(T, [[0, -0.007, 0, 0.056, 0.014, 0.056, '#ffffff']], { grow: 0.005 }), new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }))); K.stage.add(c); return c; });
  const gl = glowSprite(T, ch, '#ffb83c', 0.6, 0.42, 0.3, 0, h + 0.03, 0); contact(T, g, 1.2, 0.7, 0.7).position.y = 0.014;
  return { obj: g, set(o = {}) {
    const pos = o.pos ?? HEZTEMPLE.cart, show = place(g, { ...o, pos }), fill = clamp(o.fill ?? 0.15), dr = clamp(o.drop ?? 0); heap.position.y = lerp(0.03, h - 0.02, fill); wh.forEach((q) => { q.rotation.x = o.roll ?? 0; }); if (o.flip) g.scale.x *= -1; gl.material.opacity = 0.14 + 0.3 * fill;
    const C = HEZ_CHEST(pos), A = o.from ?? [pos[0] - 0.22, pos[1] + 0.82, pos[2]], bot = pos[1] + CHEST.y + heap.position.y + 0.03;
    coins.forEach((c, i) => { const u = (dr * 1.75 - i * 0.092) / 0.9; c.visible = show && dr > 0 && u > 0 && u < 1; if (!c.visible) return; const e = u * u, x = A[0] + 0.05 * (hash(i) - 0.5); c.position.set(lerp(x, C[0] + 0.22 * (hash(i * 3) - 0.5), Math.min(1, u * 1.15)), lerp(A[1], bot, e) + 0.05 * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (u < 0.46), lerp(A[2], C[2] + 0.1 * (hash(i * 5) - 0.5), Math.min(1, u * 1.15))); c.rotation.set(u * 9 + i, i, u * 6); });
    return this; } };
}

/** world y of the top of the coins in a cart's chest at `fill` */
export const hezHeap = (fill, pos = HEZTEMPLE.cart) => pos[1] + CHEST.y + lerp(0.03, CHEST.h - 0.02, clamp(fill)) + 0.05;
/** an armful of temple gold (cups, plates, bars, coins) that goes into the chest heave by heave. at(f) = world middle of the armful, heaves = [[first frame, frames], ...] (top pieces leave first, each falls `fall` f),
 *  to = chest opening, top(f) = world y of the coins. The last pieces stay lying on the heap. set({ f, at, heaves, to, top }) */
export function goldHaul(K, { light = null, n = 30, fall = 8 } = {}) {
  const { T, part } = maker(K, null, 0.007, 1.25), g = new T.Group(); K.stage.add(g); if (light) g.userData.light = light;
  const KIND = [
    () => [[0, -0.02, 0, 0.13, 0.042, 0.06, COIN[2]], [0, 0.022, 0, 0.1, 0.008, 0.04, '#ffe9a0']],
    () => [[0, -0.05, 0, 0.06, 0.014, 0.06, COIN[1]], [0, -0.036, 0, 0.022, 0.036, 0.022, COIN[3]], [0, 0, 0, 0.085, 0.06, 0.085, COIN[0]], [0, 0.06, 0, 0.096, 0.014, 0.096, COIN[2]]],
    () => [[0, -0.008, 0, 0.16, 0.014, 0.1, COIN[0]], [0, -0.0079, 0, 0.1, 0.0142, 0.16, COIN[0]], [0, 0.006, 0, 0.08, 0.006, 0.08, '#ffe9a0']],
    () => [[0, -0.007, 0, 0.06, 0.014, 0.04, COIN[2]], [0, -0.0068, 0, 0.04, 0.0136, 0.06, COIN[2]]]];
  const P = Array.from({ length: n }, (_, i) => { const o = new T.Group(), kd = i % 5 === 0 ? 1 : i % 5 === 2 ? 2 : i % 5 === 3 ? 0 : 3; part(o, KIND[kd]()); g.add(o); const lv = 1 - i / n, a = i * 2.4, rr = 0.11 * (1 - 0.55 * lv) * Math.sqrt(0.3 + 0.7 * hash(i * 3.3)); return { o, off: [Math.cos(a) * rr * 1.15, 0.17 * lv, Math.sin(a) * rr * 0.6], r: [(hash(i) - 0.5) * 1.1, hash(i * 2) * 3, (hash(i * 4) - 0.5) * 1.1] }; });
  return { obj: g, set({ f = 0, at, heaves = [[0, 8]], to, top, show = true } = {}) { g.visible = show; if (!show) return this; const per = Math.ceil(n / heaves.length);
    P.forEach(({ o, off, r }, i) => { const [h0, hd] = heaves[Math.floor(i / per)], rel = h0 + hd * (i % per) / per, u = (f - rel) / fall, A = at(Math.min(f, rel)), s = A.map((v, q) => v + off[q]), stay = i >= n - 9;
      if (u <= 0) { o.visible = true; o.position.set(...s); o.rotation.set(...r); return; }
      const e = Math.min(1, u), tx = to[0] + 0.24 * (hash(i * 3) - 0.5), tz = to[2] + 0.1 * (hash(i * 5) - 0.5), y1 = top(f) + (stay ? 0.03 * hash(i * 7) : -0.03), d = f - rel - fall; o.visible = u < 1 || stay;
      o.position.set(lerp(s[0], tx, e), lerp(s[1], y1, e * e) + 0.05 * Math.sin(Math.PI * Math.min(1, e * 1.6)) * (e < 0.625) + (d > 0 ? 0.03 * Math.abs(Math.sin(d * 0.6)) * Math.exp(-d * 0.35) : 0), lerp(s[2], tz, e)); o.rotation.set(r[0] + 2.2 * e, r[1] + 1.5 * e, r[2] + 1.8 * e * (i % 2 ? 1 : -1)); });
    return this; } };
}

// ---- the cart on the far road --------------------------------------------------------------------------------------------
export function farCart(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.02, 0.92), g = new T.Group(), b = new T.Group(); K.stage.add(g); g.add(b); const CT = ['#a08d80', '#8f7c6c'];
  part(b, [[0, 0.3, 0, 0.6, 0.07, 0.86, WD[0]], [-0.29, 0.36, 0, 0.05, 0.2, 0.86, WD[1]], [0.29, 0.36, 0, 0.05, 0.2, 0.86, WD[1]], [0, 0.36, -0.41, 0.6, 0.15, 0.05, WD[2]], [-0.2, 0.3, 0.85, 0.045, 0.045, 0.9, WD[2]], [0.2, 0.3, 0.85, 0.045, 0.045, 0.9, WD[2]]]);
  const hp = []; for (let i = 0; i < 26; i++) hp.push([(hash(i * 3) - 0.5) * 0.46, 0.36 + 0.16 * hash(i * 5) * (1 - Math.abs(hash(i * 7) - 0.5)), (hash(i * 7) - 0.5) * 0.66 - 0.05, 0.15, 0.09, 0.15, COIN[i % 4], [0, hash(i) * 2, 0]]); b.add(new T.Mesh(boxGeo(T, hp), new T.MeshBasicMaterial({ vertexColors: true, fog: false, color: '#fff0d0' })));
  const wh = [-1, 1].map((s) => { const q = grp(b, s * 0.36, 0.25, -0.05); part(q, wheel(0.25, 10)); return q; });
  part(b, [[0, 0.5, 0.36, 0.3, 0.34, 0.2, '#4f7f86'], [0, 0.82, 0.36, 0.24, 0.2, 0.22, '#d99a68'], [0, 0.98, 0.36, 0.3, 0.12, 0.28, '#f0e0c0']]);
  const dk = grp(b, 0, 0, 1.15); part(dk, [[0, 0.3, 0, 0.3, 0.28, 0.6, CT[0]], [0, 0.48, 0.36, 0.17, 0.26, 0.2, CT[1]], [0, 0.62, 0.48, 0.18, 0.18, 0.3, CT[0]], [-0.06, 0.78, 0.4, 0.05, 0.18, 0.05, CT[1]], [0.06, 0.78, 0.4, 0.05, 0.18, 0.05, CT[1]]]);
  const legs = [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.22], [0.1, -0.22]].map(([x, z]) => { const l = grp(dk, x, 0.32, z); part(l, [[0, -0.32, 0, 0.08, 0.32, 0.08, CT[1]]]); return l; });
  part(b, [[0.33, 0.45, -0.42, 0.035, 0.5, 0.035, WD[2]]]); const lan = new T.Mesh(new T.BoxGeometry(0.1, 0.13, 0.1), new T.MeshBasicMaterial({ color: new T.Color('#ffd27a').multiplyScalar(1.3), fog: false })); lan.position.set(0.33, 0.98, -0.45); b.add(lan); const g1 = glowSprite(T, b, '#ffb24c', 0.9, 0.9, 0.7, 0.33, 0.98, -0.5), g2 = glowSprite(T, b, '#ff9a3c', 2.6, 1.8, 0.12, 0.2, 0.7, -0.5); contact(T, g, 1.3, 2.6, 0.6);
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 0), f = o.f ?? 0, p = hezRoad(k), q = hezRoad(Math.min(1.02, k + 0.02)); if (!place(g, { pos: p, s: o.s ?? 1, ry: Math.atan2(q[0] - p[0], q[2] - p[2]), show: o.show })) return this;
    g.rotation.x = -Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])); const run = 24 * k / 0.25; wh.forEach((w) => { w.rotation.x = run; }); b.position.y = 0.016 * Math.abs(Math.sin(run * 1.4)); b.rotation.z = 0.02 * Math.sin(run * 0.9); legs.forEach((l, i) => { l.rotation.x = 0.45 * Math.sin(run * 1.1 + (i % 3 ? Math.PI : 0)); }); const w = 1 + 0.06 * Math.sin(f * 0.31) * Math.sin(f * 0.13); g1.material.opacity = 0.7 * w; g2.material.opacity = 0.12 * w; return this; } };
}

// ---- the gold sheet ------------------------------------------------------------------------------------------------------
/** world offset from the sheet's pos at u (0 hinge side .. 1 middle of the doorway) and s metres up the sheet: [x, y, z, turning angle]. Pure; perfs use it to put hands on the edge (s = HEZTEMPLE.doorH). pry { s, a, w } = the doorway edge pulled a metres off the wood around height s (pass the same to goldSheet.set) */
export function goldPoint(u, s, { peel = 1, f = 0, front = 1.16, R = 0.4, top = 2.42, skew = 0, pry = null } = {}) {
  if (pry && pry.a) { const q = goldPoint(u, s, { peel, f, front, R, top, skew }), w = pry.w ?? 0.34, e = Math.exp(-(((s - pry.s) / w) ** 2)), b = pry.a * e * u ** 2.2, du = pry.a * e * 2.2 * u ** 1.2 / (HEZTEMPLE.doorW / 2), ds = b * -2 * (s - pry.s) / (w * w); return [q[0] + 0.3 * b, q[1], q[2] + b, q[3] + Math.atan(ds) * (q[3] < 0.1 ? 1 : 0), -Math.atan(du)]; }
  const k = clamp(peel), LEN = HEZTEMPLE.doorH, x = (u - 0.5) * (HEZTEMPLE.doorW / 2 - 0.008), yf = lerp(LEN, front, k) + skew * (u - 0.5) * k; if (s <= yf) return [x, s, 0, 0];
  const L = s - yf, r = R * lerp(1.5, 1, k), a = Math.min(top, L / r), rest = Math.max(0, L - top * r); return [x, yf + r * Math.sin(a) + rest * Math.cos(a), r * (1 - Math.cos(a)) + rest * Math.sin(a) + 0.012 * L * Math.sin(f * 0.16 + L * 2), a];
}
export function goldSheet(K, { front = 1.16, R = 0.4, top = 2.42, skew = 0, metal = false } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const { nx, ny } = HEZ_DOOR, lw = HEZTEMPLE.doorW / 2 - 0.008, LEN = HEZTEMPLE.doorH, tw = lw / nx, th = LEN / ny, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ fog: false }), nx * ny), ink = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }), nx * ny); const back = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ fog: false }), nx * ny); for (const m of [im, ink, back]) { m.frustumCulled = false; g.add(m); }
  const M = new T.Matrix4(), q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0), p = new T.Vector3(), s3 = new T.Vector3(), c = new T.Color(), tile = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [a, d, m] = hezGold(i, j); tile.push([new T.Color(a).multiplyScalar(m), d]); } im.setColorAt(0, c);
  return { obj: g, set(o = {}) { if (!place(g, { ...o, pos: o.pos ?? HEZTEMPLE.sheet })) return this; const f = o.f ?? 0, Q = { peel: o.peel ?? 0, f, front, R, top, skew, pry: o.pry ?? null }, qy = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i, [x, y, z, a, yw = 0] = goldPoint((i + 0.5) / nx, (j + 0.5) * th, Q); q.setFromAxisAngle(ax, a); if (yw) q.premultiply(qy.setFromAxisAngle(up, yw)); const ny2 = -Math.sin(a), nz = Math.cos(a), tw = lw / nx / Math.cos(yw), li = 0.44 + 0.3 * Math.max(0, nz) + 0.3 * Math.max(0, -ny2) + 0.24 * Math.exp(-(((a - 0.75) / 0.3) ** 2)) * (a > 0 ? 1 : 0) + 0.05 * Math.sin(f * 0.11 + j * 0.4);
      const [col, d] = tile[n], t = 0.016 + d, of = t / 2; im.setMatrixAt(n, M.compose(p.set(x, y + ny2 * of, z + nz * of), q, s3.set(tw - 0.001, th + 0.003, t))); im.setColorAt(n, c.copy(col).multiplyScalar(li * (1 + 0.1 * Math.sin(i * 0.6 + f * 0.05))));
      const rim = !skew || j === ny - 1 || i === 0 || i === nx - 1; ink.setMatrixAt(n, M.compose(p.set(x, y, z), q, s3.set(tw + (rim ? 0.022 : 0), th + (rim ? 0.02 : 0), 0.026)));   // skewed: ink on the rim only, or it shows between the columns
      // the back of the sheet. metal: beaten ghost of the relief and a bright band where it bends
      const A = HEZ_DOOR.art[19 - (j % 20)][i], bl = 0.62 + 0.3 * Math.max(0, -nz) + 0.22 * Math.sin(a) + 0.04 * (j % 2);
      back.setMatrixAt(n, M.compose(p.set(x, y - ny2 * 0.012, z - nz * 0.012), q, s3.set(tw * 1.03, th * 1.3, 0.012)));
      back.setColorAt(n, metal ? c.set(A === '.' ? '#c8861a' : '#e6a626').multiplyScalar(0.92 * bl + 0.5 * Math.exp(-(((a - 1.25) / 0.34) ** 2)) + 0.07 * (hash(n * 1.7) - 0.5)) : c.set('#b98a30').multiplyScalar(bl)); }
    im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = ink.instanceMatrix.needsUpdate = back.instanceMatrix.needsUpdate = back.instanceColor.needsUpdate = true; return this; } };
}

// ---- the two letters -----------------------------------------------------------------------------------------------------
const WORDS = ['YOUR GOD', "CAN'T", 'SAVE YOU'];
/** pale parchment, three lines of big dark letters in the first `text` metres; the letters are drawn tall because the lens sees the sheet at a flat angle */
function letterTex(T, w, len, { text = len, top = 0.06, ppm = 900 } = {}) {
  return canvasTex(T, Math.round(w * ppm), Math.round(len * ppm), (c, W, H) => {
    c.fillStyle = '#f4e4ba'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i) < 0.5 ? '190,150,90' : '255,246,220'},${0.05 + 0.08 * hash(i * 3)})`; c.fillRect(hash(i * 5) * W, hash(i * 7) * H, 20 + 120 * hash(i * 11), 8 + 40 * hash(i * 13)); }
    for (const x of [0, W]) { const g = c.createLinearGradient(x, 0, x ? W - W * 0.06 : W * 0.06, 0); g.addColorStop(0, 'rgba(150,100,48,.55)'); g.addColorStop(1, 'rgba(150,100,48,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const row = (text - 2 * top) * ppm / 3; let fs = 400; const font = () => { c.font = `900 ${fs}px "Outfit", "Arial Black", Arial, sans-serif`; }; font(); fs *= W * 0.86 / Math.max(...WORDS.map((t) => c.measureText(t).width)); font(); const sy = row * 0.8 / (fs * 0.715); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    WORDS.forEach((t, i) => { c.save(); c.translate(W / 2, top * ppm + row * (i + 0.9)); c.scale(i === 1 ? 1.18 : 1, sy); c.lineJoin = 'round'; c.lineWidth = fs * 0.035; c.strokeStyle = c.fillStyle = '#22100a'; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); });
    if (len > text + 0.2) for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(80,46,22,.35)'; c.fillRect(W * 0.16, (text + 0.12 + i * 0.12) * ppm, W * (0.68 - 0.1 * hash(i)), 9); }
  });
}
/** a sheet that can bend: verts(u, v) -> [x, y, z], u across 0..1, v along 0..1; shade from the slope */
function sheet(T, nx, ny, map, tint) {
  const n = (nx + 1) * (ny + 1), P = new Float32Array(n * 3), C = new Float32Array(n * 3).fill(1), U = new Float32Array(n * 2), I = [], P2 = new Float32Array(n * 3); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(P2, 3)); g2.setIndex(I);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide, fog: false, color: tint })), k = new T.Mesh(g2, new T.MeshBasicMaterial({ color: INK, side: T.DoubleSide, fog: false })); m.frustumCulled = k.frustumCulled = false;
  return { m, k, put(fn, grow, v1 = 1, even = 0) { const mid = [0, 0, 0]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = j * (nx + 1) + i, u = i / nx, v = j / ny, q = fn(u, v); P.set(q, a * 3); U[a * 2] = u; U[a * 2 + 1] = 1 - v * v1; mid[0] += q[0]; mid[2] += q[2]; }
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = j * (nx + 1) + i, l = a - (i > 0 ? 1 : 0), r = a + (i < nx ? 1 : 0), t = a - (j > 0 ? nx + 1 : 0), b = a + (j < ny ? nx + 1 : 0), sx = (P[r * 3 + 1] - P[l * 3 + 1]) / (Math.abs(P[r * 3] - P[l * 3]) + 1e-4), sz = (P[b * 3 + 1] - P[t * 3 + 1]) / (Math.abs(P[b * 3 + 2] - P[t * 3 + 2]) + 1e-4), e = lerp(clamp(1 - 0.35 * sx - 0.5 * sz, 0.55, 1.2), 1, even); C[a * 3] = e; C[a * 3 + 1] = e; C[a * 3 + 2] = e;
        P2[a * 3] = P[a * 3] + (i === 0 ? -grow : i === nx ? grow : 0); P2[a * 3 + 1] = P[a * 3 + 1] - 0.006; P2[a * 3 + 2] = P[a * 3 + 2] + (j === 0 ? -grow : j === ny ? grow : 0); }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.uv.needsUpdate = g2.attributes.position.needsUpdate = true; } };
}
export function bigLetter(K, { light = null, tint = [0.92, 0.81, 0.6], text = 1.08 } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), L = HEZWALL.letter, w = L.w, len = L.end[2] - L.land[2], g = new T.Group(), roll = grp(g), head = grp(g); K.stage.add(g);
  const sh = sheet(T, 8, 40, letterTex(T, w, len, { text }), new T.Color(...tint)); g.add(sh.k, sh.m); const rod = (p) => part(p, [[0, -0.022, 0, w + 0.16, 0.044, 0.044, '#7d4a28'], ...[-1, 1].flatMap((s) => [[s * (w / 2 + 0.08), -0.04, 0, 0.05, 0.08, 0.08, '#b87a34'], [s * (w / 2 + 0.115), -0.025, 0, 0.03, 0.05, 0.05, '#d99a48']])]); rod(roll); rod(head);
  const cg = new T.CylinderGeometry(1, 1, w, 14).rotateZ(Math.PI / 2), cyl = new T.Mesh(cg, new T.MeshBasicMaterial({ color: new T.Color(...tint).multiply(new T.Color('#e6cf9c')), fog: false })), ck = new T.Mesh(cg, new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false })), wraps = []; roll.add(cyl, ck);
  for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.BoxGeometry(w + 0.002, 0.012, 0.01), new T.MeshBasicMaterial({ color: '#b08a50', fog: false })); roll.add(b); wraps.push(b); } const sealG = grp(roll), seal = grp(sealG), bandM = part(seal, [[0, -0.07, 0, 0.14, 0.14, 0.03, '#a8352a'], [0, -0.045, 0.012, 0.09, 0.09, 0.02, '#c4483a']]), band = part(sealG, [[0, -0.5, 0, 0.07, 1, 1, '#8c2a22']], { line: false });
  const shd = contact(T, g, w * 1.25, 0.6, 0.65); shd.position.y = -0.004;
  return { obj: g, set(o = {}) { if (!place(g, { pos: L.land, ...o })) return this; const fl = clamp(o.fly ?? 1), u = clamp(o.unroll ?? 0), on = len * u, r = Math.sqrt(0.03 * 0.03 + (1 - u) * 0.0155), sq = 1 - 0.22 * Math.max(0, 1 - Math.abs(fl - 1.0) / 0.001) * (u > 0 ? 0 : o.squash ?? 0), y0 = L.from[1] - L.land[1], z0 = L.from[2] - L.land[2];
    roll.position.set((L.from[0] - L.land[0]) * (1 - fl), fl < 1 ? lerp(y0, r, fl * fl) + 0.3 * Math.sin(Math.PI * fl) : r * sq, fl < 1 ? z0 * (1 - fl) : on); roll.scale.set(1, sq, 1); const spin = fl < 1 ? -5.5 * (1 - fl) : on / (r + 0.05); for (const m of [cyl]) m.scale.set(1, r, r); ck.scale.set(1.012, r + 0.009, r + 0.009);
    wraps.forEach((b, i) => { const a = spin + i * 1.2566; b.position.set(0, Math.cos(a) * r, Math.sin(a) * r); b.rotation.x = a; }); sealG.visible = u < 0.004; { const a = 0.75; seal.position.set(0, Math.sin(a) * (r + 0.012), Math.cos(a) * (r + 0.012)); seal.rotation.x = -a; band.scale.set(1, 2.02 * r, 2.02 * r); }
    const open = u > 0.004 && fl >= 1; sh.m.visible = sh.k.visible = head.visible = open; head.position.set(0, 0.024, 0); if (open) sh.put((a, v) => { const s = v * on, edge = Math.abs(a - 0.5) * 2; return [(a - 0.5) * w, 0.006 + 0.007 * Math.sin(s * 7 + a * 2) + 0.028 * edge ** 6 + 0.03 * Math.exp(-((on - s) / 0.05)), s]; }, 0.012, u);
    shd.position.z = fl < 1 ? z0 * (1 - fl) : on; shd.material.opacity = 0.65 * ss(0.5, 1, fl); return this; } };
}
export function floorLetter(K, { light = null, tint = [0.95, 0.87, 0.72] } = {}) {
  const { T } = maker(K, light), { w, len, pos } = HEZTEMPLE.letterIn, g = new T.Group(), sh = sheet(T, 24, 28, letterTex(T, w, len, { top: 0.07 }), new T.Color(...tint)); K.stage.add(g); g.add(sh.k, sh.m); const shd = contact(T, g, w * 1.22, len * 1.2, 0.7); shd.position.y = -0.005;
  return { obj: g, set(o = {}) { if (!place(g, { pos, ry: Math.PI, ...o })) return this; const k = clamp(o.flatten ?? 1), c = 1 - k, op = o.open ?? 1, fo = Math.max(0, 1 - op);
    sh.put((u, v) => { const x = u - 0.5, z = v - 0.5, cr = Math.max(0, Math.abs(x) * 2 - 0.72) + Math.max(0, Math.abs(z) * 2 - 0.78), bump = 0.055 * Math.sin(x * 11 + z * 5 + 1) + 0.045 * Math.sin(z * 13 - x * 7) + 0.03 * Math.sin(x * 23 + 2) * Math.sin(z * 19); return [x * w * (1 - 0.16 * c) * op + 0.02 * c * Math.sin(z * 9), 0.004 + fo * 0.13 * Math.abs(Math.sin(x * Math.PI * 4)) + 0.0035 * Math.sin(x * 9 + z * 6) + 0.05 * cr * cr + c * Math.max(0, 0.09 + bump + 0.5 * cr * cr), z * len * (1 - 0.24 * c) + 0.02 * c * Math.sin(x * 8)]; }, 0.012, 1, ss(0.55, 1, k));
    return this; } };
}

// ---- open palms ----------------------------------------------------------------------------------------------------------
const HZ = { SH: 85.07, SY: -366.78, L: 90.15, hem: -149.6, leg: 161.4, armOut: 24, U: 1.45 / 1009 };   // hezekiah's arm in rig units (rig_lineup.mjs; from his cast.json + lineup.json)
/** hand centre of a hezekiah pose in card metres [right, up] seen from azimuth az (deg); a pose without yaw uses heading */
export function hezHand(p, side, az = 0) {
  const s = side === 'L' ? -1 : 1, q = p.arms?.[side] ?? { a: 6, b: 4 }, yw = (p.yaw ?? (p.heading ?? az) - az) * D2R, cy = Math.cos(yw), sy = Math.sin(yw), aa = q.a + HZ.armOut * clamp((90 - q.a) / 70), a1 = aa * D2R, a2 = (aa + (q.b ?? 0)) * D2R, ph = (q.fwd ?? 0) * Math.PI / 2, r = Math.sin(a1) + Math.sin(a2);
  const x = s * (HZ.SH + HZ.L * r * Math.cos(ph)) * cy + HZ.L * r * Math.sin(ph) * sy, y = HZ.SY + HZ.leg * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)) + (p.crouch ?? 0) - (p.rise ?? 0) + HZ.L * (Math.cos(a1) + Math.cos(a2)) - HZ.hem, l = (p.lean ?? 0) * D2R, k = HZ.U * (p.size ?? 1), sq = p.sq ?? 1;
  return [(x * Math.cos(l) - y * Math.sin(l)) * k / Math.sqrt(sq), -(HZ.hem + x * Math.sin(l) + y * Math.cos(l)) * k * sq];
}
export function prayPalms(K, { light = null, size = 0.155, skin = '#d98a4e', lift = '#ffd489', halo = 0.16 } = {}) {   // skin = palm colour, lift = the lit overlay, halo = glow around each hand
  const T = K.T, F = [[-66, 17], [-38, 22], [-11, 22], [16, 17]], paint = (warm) => canvasTex(T, 320, 320, (c) => {
    c.translate(160, 160); c.scale(3.2, 3.2); c.lineCap = 'round'; const go = (w, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; for (const [a, l] of F) { const A = a * D2R; c.beginPath(); c.moveTo(8 * Math.cos(A), 6 * Math.sin(A)); c.lineTo((12 + l) * Math.cos(A), (12 + l) * Math.sin(A) * 0.86); c.stroke(); } c.beginPath(); c.moveTo(-6, 0); c.lineTo(-17, -17); c.stroke(); c.beginPath(); c.ellipse(0, 0, 8 + w / 2, 6 + w / 2, -0.2, 0, 7); c.fill(); };
    if (!warm) go(17, '#160c08'); go(8.5, warm ? lift : skin); });
  const geo = new T.PlaneGeometry(size, size), base = new T.MeshBasicMaterial({ map: paint(0), transparent: true, alphaTest: 0.05, fog: false }), lit = new T.MeshBasicMaterial({ map: paint(1), transparent: true, depthWrite: false, fog: false }); if (light) base.color = light;
  const g = new T.Group(), H = ['L', 'R'].map((s) => { const h = new T.Group(), a = new T.Mesh(geo, base), b = new T.Mesh(geo, lit); a.renderOrder = 5; b.renderOrder = 6; b.position.z = 0.001; h.add(a, b, glowSprite(T, h, '#ffb860', size * 2.4, size * 2.4, halo, 0, 0, 0.004)); g.add(h); return [s, h]; }); K.stage.add(g);
  return { obj: g, set({ pose, cam, warm = 1, show = true, at = null, rot = null, flip = null } = {}) { g.visible = show && !!pose && !pose.hidden; if (!g.visible) return this; const p = pose.pos, a = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]); lit.opacity = clamp(warm);
    for (const [s, h] of H) { const [x, y] = hezHand(pose, s, a / D2R), d = 0.03; h.position.set(p[0] + x * Math.cos(a) + d * Math.sin(a), p[1] + (pose.y ?? 0) + y, p[2] - x * Math.sin(a) + d * Math.cos(a)); h.rotation.y = a; h.scale.setScalar(pose.size ?? 1); if (at?.[s]) h.position.set(...at[s]); for (const m of [h.children[0], h.children[1]]) { m.rotation.z = rot?.[s] ?? 0; m.scale.x = flip?.[s] ? -1 : 1; m.material.side = T.DoubleSide; } h.children[2].material.opacity = halo * clamp(warm); } return this; } };
}
