// @reel he-fed-the-soldiers
// voxel-chibi supper props (browser, engine3d), 2026-12-17: the loaf that is handed on, the stew bowl, the food, the candle, and the hand helper.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { loaf, steamBowl, spread, candle, handLoaf, rigHands } from '../../../library/assets/voxel-chibi/props-polycarp.mjs';
//   export const ACTORS = { polycarp: 'polycarp', young: 'soldier' };                  // whatever the shot uses
//   const RH = await rigHands(ACTORS);                                                  // top level of the perf module: arm solver for poses(f) (node bake and browser)
//   export async function extras(S, W) {
//     const K = kit(S, W), H = await handLoaf(K, { actors: ACTORS }), bowl = steamBowl(K), food = spread(K), cd = candle(K);
//     return (f, ps, c) => {                                                            // ALWAYS use these ps and c (they carry the life and retime layers), never your own poses(f)
//       bowl.set({ pos: [0, TOP, Z] }).land(f, 12).step(f); food.set({ pos: [0, TOP, Z], fill: ss(20, 60, f), hop: f - 12 }); cd.set({ pos: [-0.3, TOP, Z], burn: 0.2, f });
//       H.use(ps, c).handOff(f, 40, 'polycarp:R', 'young:L');                           // or H.use(ps, c).hold('polycarp:both', { tear: 0.5 });
//     }; }
// Contract (as props-home.mjs): name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. pos = base centre. Everything is closed form in what you pass: call it every frame, any order.
// Sizes are chibi metres: ground y -0.8, table top 0.4 above it, a figure about 0.96 m. TOP = table top in world y (upperRoom cloth: UPPER.cup[1]).
// The food is unlit with baked face shading, so a loaf has the same colours in every hand, set and mood (only the shot grade touches it). Give set({ light }) 0.6-1 to sink it into a
// dark shot; use the same light for every loaf of a match cut. Proof: reels/_props_polycarp_proof/qa/sheets/props.png
const G = -0.8, D2R = Math.PI / 180, TAU = Math.PI * 2, MPU = 1.45 / 1009;   // MPU: metres per rig unit (tools/chibi-bake.mjs HEIGHT_M / rig3 HEIGHT)
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel mesher: crust and cut faces get their own colours, so a torn or bitten loaf shows bread, not crust --------------------------------
const FACES = [
  [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.86], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.86], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.06],
  [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0.96], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.78]];
function Geo(T) {
  const P = [], C = [], I = [], c = new T.Color(); let v = 0;
  return {
    quad(x, y, z, w, h, d, fi, col, gr = 0) {
      const [, q, sh] = FACES[fi]; c.set(col);
      for (const [a, b, e] of q) { P.push(x - gr + a * (w + 2 * gr), y - gr + b * (h + 2 * gr), z - gr + e * (d + 2 * gr)); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); }
      I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4;
    },
    done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; },
  };
}
/** [nx, ny, nz] grid of u metres centred on x z, base at y 0. here(x, y, z) = filled; whole(x, y, z) = filled before tearing or biting; out / cut = colour of an outer / inner face -> { geo, hull } */
function voxels(T, u, [nx, ny, nz], here, whole, out, cut, grow = 0.005) {
  const A = Geo(T), B = Geo(T), inn = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz, ox = -nx * u / 2, oz = -nz * u / 2;
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
    if (!here(x, y, z)) continue;
    FACES.forEach(([n], fi) => {
      const a = x + n[0], b = y + n[1], c = z + n[2], I = inn(a, b, c); if (I && here(a, b, c)) return;
      A.quad(ox + x * u, y * u, oz + z * u, u, u, u, fi, I && whole(a, b, c) ? cut(x, y, z, fi) : out(x, y, z, fi)); B.quad(ox + x * u, y * u, oz + z * u, u, u, u, fi, '#000000', grow);
    });
  }
  return { geo: A.done(), hull: B.done() };
}
/** plain boxes [x, y0, z, w, h, d, '#colour'] */
function boxes(T, list, grow = 0.005) {
  const A = Geo(T), B = Geo(T);
  for (const [x, y, z, w, h, d, col] of list) for (let i = 0; i < 6; i++) { A.quad(x - w / 2, y, z - d / 2, w, h, d, i, col); B.quad(x - w / 2, y, z - d / 2, w, h, d, i, '#000000', grow); }
  return { geo: A.done(), hull: B.done() };
}
/** turned pot: radii per layer in metres, wall in cells; fill = layer of the content's surface; colour(angle, layer, inside, face, x, z) */
function turned(T, u, radii, colour, { wall = 1.2, floor = 1, fill = -1, notch = null, grow = 0.005 } = {}) {
  const n = 2 * Math.ceil(Math.max(...radii) / u) + 1, c = (n - 1) / 2, R = (x, z) => Math.hypot(x - c, z - c), ang = (x, z) => Math.atan2(z - c, x - c), r = radii.map((v) => v / u);
  const cav = (x, y, z) => y >= floor && y > fill && R(x, z) < r[y] - wall, here = (x, y, z) => R(x, z) <= r[y] && !cav(x, y, z) && !notch?.(ang(x, z), y, R(x, z));
  return voxels(T, u, [n, radii.length, n], here, () => false, (x, y, z, f) => colour(ang(x, z), y, y >= floor - 1 && R(x, z) < r[y] - wall, f, x - c, z - c), () => '#ffffff', grow);
}
const INK = '#1c100a', LEVEL = [0.86, 0.8, 0.71];   // LEVEL: under the sets' bloom threshold, a shade warmer than the cast cards
const bodyMat = (T) => new T.MeshBasicMaterial({ vertexColors: true, fog: false, color: new T.Color().setRGB(...LEVEL) });
/** outline hull, pushed 5 cm back in depth only: ink round the silhouette, none on the voxel steps inside the shape */
function inkMat(T) {
  const m = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 hullP = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - 0.05, 1.0); gl_Position.z = hullP.z / hullP.w * gl_Position.w;'); };
  m.customProgramCacheKey = () => 'polycarp-ink'; return m;
}
const TEX = new WeakMap();
function soft(T, K) {
  if (TEX.has(K)) return TEX.get(K);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [[0, 1], [0.25, 0.72], [0.5, 0.32], [0.75, 0.08], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(cv); TEX.set(K, t); return t;
}
const sprite = (K, par, color, add = false) => { const T = K.T, s = new T.Sprite(new T.SpriteMaterial({ map: soft(T, K), color, transparent: true, depthWrite: false, opacity: 0, fog: false, ...(add ? { blending: T.AdditiveBlending } : {}) })); s.renderOrder = 3; par.add(s); return s; };
const flat = (K, par, w, color, o, add = false) => { const T = K.T, m = new T.Mesh(new T.PlaneGeometry(w, w).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft(T, K), color, transparent: true, depthWrite: false, opacity: o, fog: false, ...(add ? { blending: T.AdditiveBlending } : {}) })); m.position.y = 0.003; m.renderOrder = 2; par.add(m); return m; };
const group = (K, par = K.stage) => { const g = new K.T.Group(); par.add(g); return g; };
const solid = (T, par, m, mat, ink, line = true) => { const a = new T.Mesh(m.geo, mat), b = new T.Mesh(m.hull, ink); a.castShadow = true; b.visible = line; par.add(a, b); return { a, b }; };

// ---- 1. the loaf -------------------------------------------------------------------------------------------------------
/** The one loaf of the film, 0.19 m wide, 0.07 m high: a round country loaf, three pale slashes. LOAF.r / LOAF.h for layout. */
export const LOAF = { r: 0.095, h: 0.0684, u: 0.0076, n: 25, bites: 15 };
const PROFILE = [0.86, 0.95, 1, 1, 0.95, 0.99, 0.94, 0.83, 0.62], CRUST = ['#b4692a', '#b96e2d', '#ae6427'], TOPC = ['#cd8737', '#d18c3b', '#c88133'], HIGH = ['#dfa352', '#e3a958', '#db9d4b'], CRUMB = ['#fbecca', '#f6e2b8', '#f2d8a6', '#fbecca', '#e2c088'];
let LG = null;   // geometry cache shared by every loaf (same THREE): the look can't differ between loaves
function loafGeo(T) {
  if (LG?.T === T) return LG;
  const { u, n } = LOAF, c = (n - 1) / 2, R = c + 0.45, NY = PROFILE.length, made = {};
  const top = (x, z) => { const r = Math.hypot(x - c, z - c) / R; let y = NY - 1; while (y >= 0 && r > PROFILE[y]) y--; return y; };
  const score = (x, z) => { const p = (x - c) * 0.82 + (z - c) * 0.57, q = -(x - c) * 0.57 + (z - c) * 0.82, d = Math.min(Math.abs(p), Math.abs(p - 6.2), Math.abs(p + 6.2)); return Math.abs(q) < (Math.abs(p) < 3 ? 8.6 : 6) && d < 1.05 ? 1 : 0; };   // three slanted baker's slashes, one voxel deep (2026-12-17: eight dark wedges read as a walnut)
  const full = (x, y, z) => { const t = top(x, z); return t >= 0 && Math.hypot(x - c, z - c) / R <= PROFILE[y] && y <= t - (t > 3 ? score(x, z) : 0); };
  const jag = (y, z) => c + 0.5 + Math.round(1.7 * Math.sin(z * 0.9 + 0.6) + 1.1 * Math.sin(y * 1.7 + z * 0.4) + 0.8 * (hash(z * 3 + y) - 0.5)), side = (x, y, z) => (x < jag(y, z) ? 'A' : 'B');
  const BT = []; for (let i = 0; i < 5; i++) for (const z of i % 2 ? [8, -8, 0] : [0, -8, 8]) BT.push([11.5 - i * 5.6 + (z ? 0 : 0.8), z]);   // bite centres, the B side first
  const left = (x, y, z, k) => { for (let i = 0; i < k; i++) if (Math.hypot(x - c - BT[i][0], z - c - BT[i][1]) < 5.9 - 0.12 * y) return false; return true; };
  const out = (x, y, z, f) => {
    const j = hash(x * 7.3 + y * 13.7 + z * 3.1); if (f === 3) return '#8f5220';
    const q = score(x, z); if (q && y >= top(x, z) - q) return j < 0.5 ? '#f0cf94' : '#e8c283';
    if (f === 2) return y >= 7 ? pick(HIGH, j) : y >= 5 ? pick(TOPC, j) : pick(CRUST, j);
    return y >= 6 ? (j < 0.5 ? TOPC[2] : TOPC[0]) : y <= 1 ? '#9a5a24' : y === 4 ? '#c98a44' : pick(CRUST, j);
  };
  const cut = (x, y, z, f) => (f === 2 && y <= 1 ? '#e9cd98' : y === 0 ? '#c98f4c' : pick(CRUMB, hash(x * 3.7 + y * 9.1 + z * 5.3)));
  LG = { T, get(part, k) { return (made[`${part}${k}`] ??= voxels(T, u, [n, NY, n], (x, y, z) => full(x, y, z) && (part === 'W' || side(x, y, z) === part) && left(x, y, z, k), full, out, cut, 0.0055)); } };
  return LG;
}
/** loaf(K, { parent, shadow }). set({ pos (base centre), ry rx rz, s,
 *    tear 0..1 (splits along local x: opens at the top, then two halves side by side; crumbs fall), gap (m each half moves out at tear 1; default 0.052), fall (m the crumbs drop below the base; 0 = onto the table),
 *    eaten 0..1 (15 bites, from the +x half to the -x half; 1 = only crumbs), half 'A' | 'B' (draw one half only, centred on pos: A = -x, B = +x),
 *    glow 0..1 (warm gold outline and halo: the two-table match), light 0..1, contact (false in a hand: no shadow blob), show }) */
export function loaf(K, { parent = K.stage, shadow = true } = {}) {
  const T = K.T, L = loafGeo(T), g = group(K, parent), tilt = group(K, g), mat = bodyMat(T), ink = inkMat(T), e = L.get('W', 0), part = () => { const q = group(K, tilt); return { q, m: solid(T, q, e, mat, ink) }; }, W = part(), A = part(), B = part();
  const use = (p, name, k, v) => { p.q.visible = v; if (!v) return; const m = L.get(name, k); p.m.a.geometry = m.geo; p.m.b.geometry = m.hull; };
  const sh = flat(K, g, 0.3, '#1a0d06', 0.6), gl = flat(K, g, 0.62, '#ffb040', 0, true), halo = sprite(K, g, '#ffb24a', true), gold = new T.Color('#ffc65c'), dark = new T.Color(INK), cm = bodyMat(T);
  const crumbs = Array.from({ length: 16 }, (_, i) => { const s = 0.006 + 0.006 * hash(i * 2.9), m = new T.Mesh(boxes(T, [[0, -s / 2, 0, s, s * 0.9, s, pick([...CRUMB, '#d99a48'], hash(i * 5.1))]], 0).geo, cm); m.castShadow = true; g.add(m); return m; });
  return { obj: g, set(o = {}) {
    if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this;
    const { tear = 0, eaten = 0, half = null, glow = 0, light = 1, contact = true, fall = 0 } = o, t = clamp(tear), k = Math.round(clamp(eaten) * LOAF.bites), ate = k >= LOAF.bites, torn = t > 0.002 || !!half;
    tilt.rotation.set(o.rx ?? 0, 0, o.rz ?? 0); use(W, 'W', k, !torn && !ate); use(A, 'A', k, torn && !ate && half !== 'B'); use(B, 'B', k, torn && !ate && half !== 'A');
    const op = half ? 0 : 0.42 * Math.sin(Math.PI * clamp(t * 1.15)) * (1 - 0.35 * t), dx = half ? -0.04 : ss(0.1, 1, t) * (o.gap ?? 0.052) + 0.006 * ss(0, 0.2, t);
    for (const [p, s] of [[A, -1], [B, 1]]) { p.q.position.set(s * dx, Math.abs(Math.sin(op)) * LOAF.r * 0.55, 0); p.q.rotation.set(0, half ? 0 : -s * 0.12 * t, -s * op); }
    mat.color.setRGB(...LEVEL).multiplyScalar(light * (1 + 0.16 * glow)); cm.color.setRGB(...LEVEL).multiplyScalar(light); ink.color.copy(dark).lerp(gold, clamp(glow * 1.2) * 0.95);
    sh.visible = contact && shadow && !ate; sh.scale.set(half ? 0.6 : 1 + 2.6 * dx, 1, half ? 0.9 : 1); sh.material.opacity = 0.6 * (1 - 0.6 * glow);
    halo.visible = glow > 0.01 && !ate; halo.position.y = LOAF.h / 2; halo.scale.setScalar(0.5); halo.material.opacity = 0.62 * glow; gl.visible = halo.visible && contact; gl.material.opacity = 0.5 * glow;
    crumbs.forEach((m, i) => {   // 0-8 fall out of the tear, 9-15 lie round a loaf that is being eaten
      const bite = i >= 9, h1 = hash(i * 3.3), h2 = hash(i * 7.7), h3 = hash(i * 1.9); m.visible = bite ? contact && eaten > (i - 9) / 8 : t > 0.04 && !half; if (!m.visible) return;
      if (bite) { const a = h1 * TAU, r = 0.1 + 0.05 * h2; m.position.set(Math.abs(Math.cos(a)) * r, 0.004, Math.sin(a) * r); m.rotation.set(0, h3 * 6, 0); m.scale.setScalar(1); return; }
      const u = Math.max(0, t * 0.62 - 0.1 * h1), y = 0.035 + 0.02 * h2 + (0.2 + 0.3 * h3) * u - 3.4 * u * u, end = fall ? -fall : 0.004, at = Math.max(end, y);
      m.position.set((h2 - 0.5) * 0.03 + (h1 - 0.5) * 0.28 * u, at, (h3 - 0.35) * 0.1 + (0.1 + 0.2 * h2) * u); m.rotation.set(at > end ? u * 9 : 0, h1 * 6, 0); m.scale.setScalar(fall ? clamp((at + fall) / 0.06) + 0.001 : 1);
    });
    return this;
  } };
}

// ---- 2. the stew bowl ----------------------------------------------------------------------------------------------------
/** Big clay bowl of stew with a cream zigzag, two lugs and a wooden spoon: 0.34 m wide, 0.13 m high (BOWL). Chain set -> land -> step.
 *  set({ pos, ry, s, light, show }); land(f, f0, { h: 0.34, fall: 7 }) drops it from h above pos, it touches down exactly on frame f0 (small squash, spoon wobble, the stew hops, a ring of dust and a puff of steam; no splash);
 *  before f0 - fall it hangs at h (in his hands); step(f, k 0..1) = rising steam, k = strength. bowl.y = height above pos after land(). */
export const BOWL = { r: 0.17, h: 0.125 };
export function steamBowl(K, { clay = ['#a8562e', '#b4623a', '#9c4d28'], band = '#f0dfb4', band2 = '#6e2b18', steam = '#fff2de' } = {}) {
  const T = K.T, g = group(K), body = group(K, g), mat = bodyMat(T), ink = inkMat(T), r = BOWL.r, STEW = ['#a34a18', '#b55a1e', '#93400f', '#c06a28'], sh = flat(K, g, 0.56, '#1a0d06', 0.65);
  solid(T, body, turned(T, 0.0125, [0.5, 0.52, 0.72, 0.85, 0.93, 0.975, 0.985, 0.985, 0.985, 1.05].map((v) => v * r), (a, y, inside, f) => {
    const j = hash(a * 31 + y * 7.7); if (inside) return f === 2 && y === 7 ? pick(STEW, j) : '#7c3a1e';
    const q = Math.round((a / TAU + 0.5) * 32); if (y === 6 || y === 5) return (q + y) % 2 ? band : band2; return y === 9 ? '#c4744a' : y === 0 ? '#7c3a1e' : pick(clay, j);
  }, { wall: 1.6, floor: 3, fill: 7, grow: 0.006 }), mat, ink);
  solid(T, body, boxes(T, [-1, 1].flatMap((s) => [[s * (r + 0.012), 0.072, 0, 0.034, 0.02, 0.09, clay[0]], [s * (r + 0.026), 0.066, 0, 0.018, 0.03, 0.062, clay[1]]]), 0.006), mat, ink);
  const chunks = group(K, body), L = [];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.128 * Math.sqrt((i + 0.4) / 26), c = pick(['#f08a2c', '#e8772a', '#6f8f3a', '#f2dda6', '#7a3a1c', '#86a648', '#f2dda6'], hash(i * 3.3)), w = 0.018 + 0.014 * hash(i * 1.7); L.push([Math.cos(a) * q, 0.1, Math.sin(a) * q, w, 0.008 + 0.01 * hash(i * 5.1), w * (0.7 + 0.5 * hash(i)), c]); }
  solid(T, chunks, boxes(T, L, 0), mat, ink, false);
  const spoon = group(K, body); spoon.position.set(0.06, 0.1, -0.045); const sp = group(K, spoon); sp.rotation.set(-0.35, 0, -0.75); solid(T, sp, boxes(T, [[0, -0.03, 0, 0.02, 0.23, 0.016, '#9a6a3a'], [0, 0.19, 0, 0.026, 0.026, 0.02, '#b07c46']], 0.005), mat, ink);
  const NS = 18, ND = 14, NB = 6, st = Array.from({ length: NS }, () => sprite(K, g, steam)), du = Array.from({ length: ND }, () => sprite(K, g, '#ead9b8')), bu = Array.from({ length: NB }, () => sprite(K, g, steam));
  const o = { obj: g, y: 0,
    set(q = {}) { place(g, q); mat.color.setRGB(...LEVEL).multiplyScalar(q.light ?? 1); o.y = 0; body.scale.set(1, 1, 1); body.position.y = 0; spoon.rotation.z = 0; chunks.position.y = 0; sh.material.opacity = 0.65; sh.scale.setScalar(1); for (const m of [...du, ...bu]) m.visible = false; return o; },
    land(f, f0 = 0, { h = 0.34, fall = 7 } = {}) {
      const t = f - f0, d = clamp(1 + t / fall), sq = t < 0 ? 1 + 0.05 * d : 1 - 0.17 * Math.exp(-t / 2.8) * Math.cos((t - 1) * 0.95); o.y = t < 0 ? h * (1 - d * d) : 0;
      body.position.y = o.y; body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); const near = 1 - clamp(o.y / (h || 1)); sh.material.opacity = 0.65 * (0.25 + 0.75 * near); sh.scale.setScalar(lerp(0.75, 1, near));
      spoon.rotation.z = t >= 0 ? 0.1 * Math.exp(-t / 2) + 0.16 * Math.exp(-t / 5) * Math.sin(t * 1.1) : 0.1 * d; chunks.position.y = t >= 0 ? 0.016 * Math.exp(-t / 3) * Math.abs(Math.sin(t * 0.75)) : 0;
      du.forEach((m, i) => { const v = (t + 0.5) / (13 + 5 * hash(i)), a = (i + 0.6 * hash(i * 3)) / ND * TAU, e = 1 - (1 - clamp(v)) ** 2.4, q = 0.15 + (0.15 + 0.07 * hash(i * 7)) * e; m.visible = t >= 0 && v < 1; if (!m.visible) return; m.position.set(Math.cos(a) * q, 0.022 + 0.035 * e * hash(i * 5), Math.sin(a) * q * 0.8); m.scale.setScalar(0.1 + 0.14 * e); m.material.opacity = 0.5 * (1 - v) ** 1.3; });
      bu.forEach((m, i) => { const v = (t + 0.5) / (20 + 8 * hash(i + 9)), e = 1 - (1 - clamp(v)) ** 2; m.visible = t >= 0 && v < 1; if (!m.visible) return; m.position.set((hash(i * 3.1) - 0.5) * 0.22 * (0.6 + e), 0.14 + (0.16 + 0.14 * hash(i)) * e, (hash(i * 5.7) - 0.5) * 0.14); m.scale.setScalar(0.12 + 0.16 * e); m.material.opacity = 0.5 * (1 - v) ** 1.2; });
      return o;
    },
    step(f, k = 1) {
      const a = clamp(k);
      st.forEach((m, i) => { const v = ((i / NS + f / 78 + 0.02 * hash(i)) % 1 + 1) % 1, ph = i * 2.1; m.visible = a > 0.01; m.position.set((hash(i * 3.7) - 0.5) * 0.17 * (1 - 0.4 * v) + 0.04 * v * Math.sin(v * 6.5 + ph * 0.3 + f * 0.02), 0.115 + o.y + 0.52 * v, (hash(i * 9.1) - 0.5) * 0.11); m.scale.set(0.085 + 0.13 * v, 0.13 + 0.17 * v, 1); m.material.rotation = 0.5 * Math.sin(ph + v * 3); m.material.opacity = 0.42 * a * Math.min(1, v * 6) * (1 - v) ** 1.25; });
      return o;
    } };
  o.steam = { step: (f, k) => o.step(f, k) };
  return o.set({ pos: [0, G, 0] });
}

// ---- 3. the food ----------------------------------------------------------------------------------------------------------
/** Jug, olives, cheese, figs, three cups, a whole loaf and two plates with half-eaten bread, laid round a free middle (|x| < 0.2: the stew bowl). 1.75 m wide, 0.45 m deep: fits a 0.5-0.6 m deep table.
 *  Options: wide (x factor), only ['jug', ...] (names: cup1 cup2 olives cheese jug figs cup3 loaf plate1 plate2). set({ pos (table top, middle), ry, s,
 *    fill 0..1 (items pop on one by one, middle outwards; 45-60 f for the whole table reads well), eaten 0..1 (bread on the plates; default 0.4), hop (frames since something landed: things jump a little), hide [names], light, show }). .items[name] = its group */
export function spread(K, { wide = 1, only = null } = {}) {
  const T = K.T, g = group(K), mat = bodyMat(T), ink = inkMat(T), items = {}, bread = {}, CL = ['#b0683e', '#bd7548', '#a45d36'], pal = (a) => (an, y) => pick(a, hash(an * 23 + y * 5.1));
  const dish = (rad, cols = CL) => turned(T, 0.009, [0.62, 0.9, 1].map((v) => v * rad), (a, y, ins) => (ins ? '#d8a070' : y === 2 ? '#cf8a5c' : pal(cols)(a, y)), { wall: 1.1, floor: 1, grow: 0.0045 });
  const cup = () => turned(T, 0.0085, [0.024, 0.018, 0.024, 0.03, 0.032, 0.032, 0.034], (a, y, ins, f) => (ins ? (f === 2 ? '#6a1a2c' : '#7c4a2c') : y === 5 ? '#f0dfb4' : pal(['#c98a5a', '#d2955f'])(a, y)), { wall: 1.1, floor: 3, fill: 5, grow: 0.0045 });
  const put = (name, x, z, shade, build) => {
    if (only && !only.includes(name)) return; const q = group(K, g); q.position.set(x * wide, 0, z); items[name] = q;
    build((m, at = [0, 0, 0], ry = 0) => { const b = group(K, q); b.position.set(...at); b.rotation.y = ry; solid(T, b, m, mat, ink); }, q); if (shade) flat(K, q, shade, '#1a0d06', 0.5);
  };
  put('cup1', -0.255, 0.15, 0.13, (a) => a(cup())); put('cup2', 0.265, 0.16, 0.13, (a) => a(cup()));
  put('olives', -0.46, 0.11, 0.2, (a) => {
    a(dish(0.07)); const L = [];
    for (let i = 0; i < 22; i++) { const an = i * 2.4, u = i / 22, r = 0.05 * Math.sqrt(1 - u * 0.9), c = pick(['#8aa03e', '#6f8634', '#4c3a44', '#9db24c', '#3c2e38'], hash(i * 3.1)); L.push([Math.cos(an) * r, 0.014 + 0.026 * u, Math.sin(an) * r, 0.02, 0.019, 0.02, c], [Math.cos(an) * r, 0.033 + 0.026 * u, Math.sin(an) * r, 0.007, 0.001, 0.007, '#e8e6a8']); }
    a(boxes(T, L, 0.002));
  });
  put('cheese', 0.45, -0.09, 0.24, (a) => {
    a(boxes(T, [[0, 0, 0, 0.21, 0.014, 0.15, '#8a5a32'], [0.125, 0.002, 0, 0.05, 0.01, 0.035, '#7a4c28']]), [0, 0, 0], 0.2); const R = 0.062, u = 0.0085;
    a(turned(T, u, [0.96, 1, 1, 1, 1, 0.94].map((v) => v * R), (an, y, ins, f, x, z) => { const r = Math.hypot(x, z) * u; return f === 2 ? (r > R * 0.84 ? '#eab54a' : '#f8dc8c') : r < R * 0.84 || (an > 0.36 && an < 1.64 && f !== 3) ? (hash(x * 3 + y * 7 + z) < 0.14 ? '#e6c064' : '#fbe7ae') : '#e2a53c'; }, { wall: 99, floor: 9, notch: (an, y, r) => an > 0.5 && an < 1.5 && r > 0.4 }), [-0.015, 0.014, 0]);
    a(boxes(T, [[0, 0, 0, 0.05, 0.04, 0.026, '#fbe7ae'], [0, 0.04, 0, 0.05, 0.006, 0.026, '#eab54a']], 0.004), [0.052, 0.014, 0.062], 0.5);
  });
  put('jug', -0.4, -0.12, 0.2, (a) => {
    a(turned(T, 0.0115, [0.044, 0.056, 0.066, 0.072, 0.072, 0.067, 0.057, 0.045, 0.036, 0.033, 0.036, 0.046], (an, y, ins) => (ins ? '#5c2c18' : y === 4 || y === 6 ? '#f0dfb4' : y === 5 ? (Math.round((an / TAU + 0.5) * 16) % 2 ? '#6e2b18' : '#f0dfb4') : pal(['#a8562e', '#b4623a', '#9c4d28'])(an, y)), { wall: 1.1, floor: 8 }));
    a(boxes(T, [[0.05, 0.112, 0, 0.04, 0.014, 0.02, '#9c4d28'], [0.074, 0.062, 0, 0.016, 0.064, 0.02, '#a8562e'], [-0.05, 0.126, 0, 0.026, 0.013, 0.026, '#b4623a']]));
  });
  put('figs', 0.5, 0.12, 0.22, (a) => {
    a(dish(0.072, ['#8a5a32', '#7a4c28', '#96663a'])); const P = ['#5c2c5e', '#6c3a70', '#4c2250'], fig = () => turned(T, 0.0075, [0.015, 0.024, 0.026, 0.023, 0.014, 0.006, 0.005], (an, y) => (y >= 5 ? '#8aa03e' : pal(P)(an, y)), { wall: 99, floor: 9, grow: 0.003 });
    [[-0.03, 0.012, 0.02], [0.03, 0.012, 0.018], [0, 0.012, -0.034], [0.002, 0.046, 0]].forEach((p, i) => a(fig(), p, i)); a(boxes(T, [[0, 0, 0, 0.044, 0.014, 0.044, P[0]], [0, 0.014, 0, 0.036, 0.004, 0.036, '#f0a0a0'], [0, 0.018, 0, 0.02, 0.002, 0.02, '#c8404e']], 0.003), [0.092, 0, 0.05], 0.4);
  });
  put('cup3', 0.62, -0.13, 0.13, (a) => a(cup()));
  put('loaf', -0.63, -0.12, 0, (a, q) => { bread.loaf = loaf(K, { parent: q }); });
  for (const [n, x, z] of [['plate1', -0.74, 0.11], ['plate2', 0.77, 0.06]]) put(n, x, z, 0.32, (a, q) => { a(turned(T, 0.0105, [0.07, 0.115, 0.125], (an, y, ins) => (ins ? '#dba878' : y === 2 ? '#cf8a5c' : '#b0683e'), { wall: 2.2, floor: 1 })); bread[n] = loaf(K, { parent: q }); });
  const names = Object.keys(items), base = names.map((n) => items[n].position.x);
  return { obj: g, items, set(o = {}) {
    if (!place(g, o)) return this; const { fill = 1, eaten = 0.4, hop = -1, hide = [], light = 1 } = o, k = clamp(fill); mat.color.setRGB(...LEVEL).multiplyScalar(light);
    names.forEach((n, i) => {
      const q = items[n], u = (k - 0.8 * i / Math.max(1, names.length - 1)) / 0.2, p = k >= 1 ? 1 : outBack(u, 2.1), sy = k >= 1 ? 1 : 1 + 0.16 * Math.sin(Math.PI * clamp(u)), t = hop - Math.abs(base[i]) * 4, w = Math.max(0.01, p);
      q.visible = p > 0.02 && !hide.includes(n); q.scale.set(w / Math.sqrt(sy), w * sy, w / Math.sqrt(sy)); q.position.y = 0.07 * (1 - clamp(p)) + (t > 0 ? 0.02 * Math.exp(-t / 3.6) * Math.abs(Math.sin(t * 0.72)) : 0); q.rotation.z = t > 0 ? 0.07 * Math.exp(-t / 4) * Math.sin(t * 0.9 + i) : 0;
    });
    bread.loaf?.set({ pos: [0, 0, 0], ry: 0.3, light }); bread.plate1?.set({ pos: [0, 0.0105, 0.01], half: 'A', ry: 0.5, eaten: 0.4 + 0.55 * eaten, light, contact: false }); bread.plate2?.set({ pos: [0, 0.0105, 0.01], half: 'B', ry: -0.35, eaten: 0.55 * eaten, light, contact: false });
    return this;
  } };
}

// ---- 4. the candle ----------------------------------------------------------------------------------------------------------
/** K.candle (dish, wax, flame, halo, warm light) that burns down: 0.19 m tall with its flame at burn 0, a stub at burn 1; drips run down the side and a pool grows on the dish.
 *  set({ pos, s (default 1.6), burn 0..1, f (flicker), lit 0..1, show }). Two candles: give them different seeds. .flame() = world point of the flame. */
export function candle(K, { h = 0.1, stub = 0.2, seed = 0, intensity = 0.5, dist = 2.2, glow = 0.13, color = '#d9bd88' } = {}) {
  const T = K.T, c = K.candle({ h, seed, intensity, dist, glow, color }), [, wax, wick, flame, halo, light] = c.obj.children, y0 = [wick, flame, halo, light].map((m) => m.position.y), flatC = (col) => new T.MeshBasicMaterial({ color: col, fog: false }), dm = flatC('#ecd6a6'), ink = inkMat(T);
  wax.material = flatC(color); flame.material.color.multiplyScalar(0.55);   // unlit wax: its own flame would blow it out
  const cyl = (r1, r2, hh, y, m) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, hh, 14).translate(0, y, 0), m); c.obj.add(q); return q; }; cyl(0.042, 0.036, 0.007, 0.0035, flatC('#9a5630')); cyl(0.046, 0.04, 0.013, 0.0035, ink); const line = cyl(0.0175, 0.0175, 1, 0.5, ink);
  const lip = new T.Mesh(new T.CylinderGeometry(0.0145, 0.0138, 0.005, 10), dm), pool = new T.Mesh(new T.CylinderGeometry(0.02, 0.023, 1, 12).translate(0, 0.5, 0), dm); pool.position.y = 0.008; c.obj.add(lip, pool);
  const D = [[1.3, 0.0, 0.06], [0.35, 0.12, 0.045], [2.35, 0.28, 0.07], [-0.5, 0.4, 0.05], [1.8, 0.55, 0.06], [3.9, 0.2, 0.05]].map(([a, b, l]) => {
    const q = new T.Group(), run = new T.Mesh(new T.BoxGeometry(0.0065, 1, 0.0065).translate(0, -0.5, 0), dm), bead = new T.Mesh(new T.SphereGeometry(0.0052, 8, 6), dm);
    bead.scale.y = 1.35; q.add(run, bead); q.position.set(Math.cos(a) * 0.0132, 0, Math.sin(a) * 0.0132); q.rotation.y = -a; c.obj.add(q); return { q, run, bead, b, l }; });
  const p = new T.Vector3();
  return { obj: c.obj, light,
    set(o = {}) {
      if (!place(c.obj, { ...o, s: o.s ?? 1.6 })) return this; const b = clamp(o.burn ?? 0), k = lerp(1, stub, b), top = 0.008 + h * k, dy = h * (k - 1), pk = ss(0.1, 1, b);
      wax.scale.y = k; line.scale.y = top + 0.004; [wick, flame, halo, light].forEach((m, i) => { m.position.y = y0[i] + dy; }); lip.position.y = top - 0.001; pool.visible = pk > 0.01; pool.scale.set(0.7 + 0.85 * pk, 0.003 + 0.008 * pk, 0.7 + 0.85 * pk);
      D.forEach((d) => { const l = Math.min(b < d.b ? 0 : d.l * (0.25 + 0.75 * ss(d.b, d.b + 0.4, b)), top - 0.013); d.q.visible = l > 0.003; d.q.position.y = top; d.run.scale.y = Math.max(0.001, l); d.bead.position.y = -l; });
      c.step(o.f ?? 0, o.lit ?? 1); return this;
    },
    flame() { c.obj.updateMatrixWorld(true); flame.getWorldPosition(p); K.stage.worldToLocal(p); return p.toArray(); } };
}

// ---- 5. the loaf in the hands ------------------------------------------------------------------------------------------------
const CAST = new URL('../cast-layered/', import.meta.url), NODE = typeof window === 'undefined' && typeof process !== 'undefined', RIG = {};
async function bytes(rel) {
  const u = new URL(rel, CAST); if (NODE) { const fs = await import('node:fs'); return fs.existsSync(u) ? new Uint8Array(fs.readFileSync(u)) : null; }
  const r = await fetch(u, { cache: 'no-store' }); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
}
const readJ = async (rel) => { const b = await bytes(rel); return b ? JSON.parse(new TextDecoder().decode(b)) : null; };
/** arm numbers of one cast member, worked out as rig_lineup.mjs does, from his own lineup.json, cast.json and arm.png ('soldier:v2' = soldier at that variant's size) */
function loadRig(cast) {
  return (RIG[cast] ??= (async () => {
    const [name, variant] = String(cast).split(':'), d = `${name}/v3/`, [L, J, G0, V] = await Promise.all([readJ(`${d}lineup.json`), readJ(`${d}cast.json`), readJ('lineup-face/lineup.json'), variant ? readJ(`${d}variants.json`) : null]);
    if (!L || !J) throw new Error(`props-polycarp: no lineup rig for '${cast}' (library/assets/cast-layered/${d})`);
    const png = await bytes(`${d}${L.arm ?? 'views/arm.png'}`), dv = new DataView(png.buffer, png.byteOffset), k = L.k, H = L.H, R = { ...G0.ratios, ...(L.ratios ?? {}) }, B = J.body, xs = L.xs ?? 1, al = L.armLen ?? 1, AW = dv.getUint32(16) * k, AH = dv.getUint32(20) * k * al, piv = AW * 0.42 * al;
    const top = -L.feet - R.neckIn * H + (L.drop ?? 0), hem = top + B.h * k;
    return { name: cast, H, hem, height: L.feet + L.headUp, leg: -(hem - 0.05 * H), out: L.armOut ?? 0, L: (AH - piv - AW * 0.3 * al) / 2, SH: Math.max(B.sh_w * k * xs - AW * 0.28, B.sh_w * k * xs * 0.6), SY: top + B.sh_y * k + piv * 0.3, fist: AW * (L.armW ?? 1) * 0.5 * MPU, size: V?.variants?.[variant]?.size ?? V?.[variant]?.size ?? 1 };
  })());
}
/** hand on the card: [x, y] metres from the feet (x = screen right, y up). drawn = where the drawn hand ends up (the rig never foreshortens a forearm); false = the rig's own hold point */
function cardHand(R, p, side, yaw, drawn = true) {
  const s = side === 'L' ? -1 : 1, a = p.arms?.[side] ?? { a: 6, b: 4 }, aa = a.a + R.out * clamp((90 - a.a) / 70), a1 = aa * D2R, a2 = (aa + (a.b ?? 0)) * D2R, ph = (a.fwd ?? 0) * Math.PI / 2, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), m = s * Math.cos(ph) * cy + Math.sin(ph) * sy;
  let vx = R.L * Math.sin(a2) * m, vy = R.L * Math.cos(a2); if (drawn) { const n = Math.hypot(vx, vy) || 1; vx *= R.L / n; vy *= R.L / n; }
  const lift = (p.crouch ?? 0) - (p.rise ?? 0) + R.leg * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)), le = (p.lean ?? 0) * D2R, sq = p.sq ?? 1, z = MPU * (p.size ?? 1) * R.size;
  const x0 = s * R.SH * cy + R.L * Math.sin(a1) * m + vx, y0 = R.SY + R.L * Math.cos(a1) + vy + lift - R.hem;
  let x = (x0 * Math.cos(le) - y0 * Math.sin(le)) / Math.sqrt(sq), y = (R.hem + x0 * Math.sin(le) + y0 * Math.cos(le)) * sq;
  if (p.roll) { const r = p.roll * D2R, c = 0.5 * R.height, t = (p.rollHalf ?? 0.15) * R.height, q = y + c, x1 = x; x = x1 * Math.cos(r) - q * Math.sin(r); y = x1 * Math.sin(r) + q * Math.cos(r) + Math.abs(Math.sin(r)) * (c - t) - c; }
  return [x * z, -y * z];
}
const bearing = (p, c) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]), yawOf = (p, c) => p.yaw ?? (p.heading == null ? 0 : p.heading - bearing(p.pos ?? [0, G, 0], c) / D2R);
/** Hands of every actor of a shot: const RH = await rigHands(ACTORS) (top level of a perf module; works in node and in the browser, for any lineup rig, also ones added later).
 *    RH.hand(id, pose, cam, 'R' | 'L')        -> world point of the drawn hand
 *    RH.reach(id, pose, cam, side, [x, y, z]) -> arm { a, b, fwd, front: true } that puts the hand there as the lens sees it (stretches toward it when it is too far). Use it in poses(f).
 *    RH.reachCard(id, pose, side, [x, y], cam) -> the same for a point on the card, metres from his feet (x screen right)
 *    RH.both(id, pose, { y, gap })            -> { L, R } arms: both hands under the loaf at the chest (y = metres above the feet, default just under the shoulders)
 *    RH.one(id, pose, side, { x, y })         -> one arm held out with the loaf (defaults: x 0.2 out, y shoulder height - 0.05) */
export async function rigHands(actors) {
  const R = {}; for (const [id, cast] of Object.entries(actors)) R[id] = await loadRig(cast);
  const rig = (id) => { if (!R[id]) throw new Error(`rigHands: '${id}' is not in actors`); return R[id]; };
  const O = { rig,
    shoulder: (id, p) => -(rig(id).SY + rig(id).leg * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)) + (p.crouch ?? 0) - (p.rise ?? 0)) * MPU * (p.size ?? 1) * rig(id).size,
    hand(id, p, c, side = 'R', drawn = true) { const at = p.pos ?? [0, G, 0], az = bearing(at, c), [x, y] = cardHand(rig(id), p, side, yawOf(p, c), drawn); return [at[0] + x * Math.cos(az), at[1] + (p.y ?? 0) + y, at[2] - x * Math.sin(az)]; },
    reachCard(id, p, side, [x, y], c = null) {   // coarse grid, then halving steps: deterministic; elbows stay low and a little bent
      const q = rig(id), yaw = c ? yawOf(p, c) : p.yaw ?? 0, fwd = Math.abs(Math.cos(yaw * D2R)) < 0.5 ? 1 : 0, err = (a, b) => { const h = cardHand(q, { ...p, arms: { [side]: { a, b, fwd } } }, side, yaw); return Math.hypot(h[0] - x, h[1] - y); }; let best = null;
      for (let a = -60; a <= 150; a += 15) for (let b = -135; b <= 135; b += 15) { const e = err(a, b) + 0.00004 * Math.abs(b) + (b > 100 ? 0.002 : 0) + 0.0001 * Math.max(0, a - 70); if (!best || e < best.e) best = { e, a, b }; }
      let st = 8; best.e = err(best.a, best.b);
      while (st > 0.2) { let hit = false; for (const [da, db] of [[st, 0], [-st, 0], [0, st], [0, -st], [st, -st], [-st, st]]) { const e = err(best.a + da, best.b + db); if (e < best.e - 1e-7) { best = { e, a: best.a + da, b: best.b + db }; hit = true; } } if (!hit) st /= 2; }
      return { a: best.a, b: best.b, fwd, front: true };
    },
    reach(id, p, c, side, w) { const at = p.pos ?? [0, G, 0], az = bearing(at, c), n = [Math.sin(az), Math.cos(az)], d = w.map((v, i) => v - c.pos[i]), k = ((at[0] - c.pos[0]) * n[0] + (at[2] - c.pos[2]) * n[1]) / (d[0] * n[0] + d[2] * n[1]), h = c.pos.map((v, i) => v + d[i] * k); return O.reachCard(id, p, side, [(h[0] - at[0]) * Math.cos(az) - (h[2] - at[2]) * Math.sin(az), h[1] - at[1] - (p.y ?? 0)], c); },
    both(id, p, { y = null, gap = 0.15, x = 0 } = {}) { const yy = y ?? O.shoulder(id, p) - 0.085; return { L: O.reachCard(id, p, 'L', [x - gap / 2, yy]), R: O.reachCard(id, p, 'R', [x + gap / 2, yy]) }; },
    one(id, p, side = 'R', { x = 0.2, y = null } = {}) { return O.reachCard(id, p, side, [(side === 'L' ? -1 : 1) * x, y ?? O.shoulder(id, p) - 0.05]); } };
  return O;
}
/** arms that read well on any rig at yaw 0 (spread a copy, change a / b to taste): hold = one arm held out with the loaf, both = the same for L and R (loaf at the chest), give = reaching to the other man, take = the hand that receives */
export const ARMS = { hold: { a: -15, b: 112, front: true }, both: { a: 30, b: -132, front: true }, give: { a: 62, b: 22, front: true }, take: { a: 68, b: 12, front: true }, rest: { a: 6, b: 8 } };
/** One loaf that lives in hands. const H = await handLoaf(K, { actors: ACTORS }) inside extras, then every frame H.use(ps, c) with the callback's own arguments, followed by ONE of:
 *    .hold('silas:R', state)                              in his right hand ('silas:L' left, 'silas:both' on both hands). state = any loaf state: { tear, eaten, half, glow, light, rx, lift }
 *                                                         tear with 'both': each half follows its own hand, so move the hands apart (RH.both gap 0.15 -> 0.3) while tear goes 0 -> 1
 *    .handOff(f, f0, 'jesuscross:R', 'silas:L', state)    leaves the first hand on f0, lands in the second on f0 + dur (default 14) and settles (about 10 f). Before f0 the first holds it, after that the second.
 *                                                         Each end is 'id:R' | 'id:L' | 'id:both' or a world point [x, y, z] (base of the loaf: picked up from or put down on a table). state also takes dur, arc (0.07 m)
 *    .chain(f, [[0, 'polycarp:R'], [30, 'john:L'], [44, 'john:R'], [74, 'jesus:L']], state)   the same loaf down a line: each entry = [frame it starts to leave for this hand, hand]; entries 20 f or more apart read best, closer ones fly faster
 *    .hide()
 *  The id is the ACTORS key. The loaf keeps its size and colours whoever holds it, faces the lens for any camera, and sits a loaf's radius in front of the card, so no body cuts it. A small ink fist covers its edge where the hand grips.
 *  More than one loaf in the shot: one handLoaf per loaf. .at() = its base point this frame (dust, light, focus).
 *  Arms: best taken from rigHands: arms: RH.both('jesus', p) | { L: rest, R: RH.one('jesus', p, 'R') }. For a hand-off bring both hands to one meeting point M between the two, 4 f before f0:
 *    const M = [x between them, G + 0.5, z]; giver R = RH.reach('jesus', pj, cam(f), 'R', M), taker L = RH.reach('silas', ps, cam(f), 'L', [M[0] + 0.05, M[1], M[2]]); lerp a and b from / to the rest arm.
 *  By hand (any rig, yaw 0): ARMS.hold / both / give / take. In a side view (yaw near 90) add fwd: 1. Keep front: true on every arm that holds. */
export async function handLoaf(K, { actors, rest = 0.5 } = {}) {
  const T = K.T, RH = await rigHands(actors), lf = loaf(K), fm = new T.MeshBasicMaterial({ color: '#150601', fog: false }), fists = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(1, 14, 10), fm); K.stage.add(m); m.visible = false; return m; }); let P = null, C = null, base = [0, 0, 0];
  const near = (w, d) => { const v = C.pos.map((q, i) => q - w[i]), n = Math.hypot(...v); return w.map((q, i) => q + (v[i] / n) * d); };
  const end = (spec) => {
    if (Array.isArray(spec)) return { pos: spec, rx: 0, ry: 0, hands: [], table: true, gap: 0.052 };
    const [id, side = 'R'] = spec.split(':'), p = P[id]; if (!p) throw new Error(`handLoaf: no pose for '${id}'`);
    const hs = (side === 'both' ? ['L', 'R'] : [side]).map((s) => RH.hand(id, p, C, s)), two = hs.length > 1, m = two ? mix3(hs[0], hs[1], 0.5) : hs[0], gap = two ? Math.max(0.03, Math.hypot(...hs[0].map((v, i) => v - hs[1][i])) / 2 - 0.035) : 0.04;
    return { pos: near([m[0], m[1] + 0.03, m[2]], LOAF.r + 0.012), rx: rest, ry: bearing(p.pos ?? [0, G, 0], C), hands: hs.map((h) => [h, RH.rig(id).fist * (p.size ?? 1) * RH.rig(id).size]), gap, hid: !!p.hidden };
  };
  const draw = (q, o, hands) => {
    base = q.pos; const show = (o.show ?? true) && !q.hid; lf.set({ ...o, pos: q.pos, rx: o.rx ?? q.rx, ry: q.ry, rz: q.rz ?? 0, gap: q.gap, contact: !!q.contact, fall: q.contact ? 0 : 0.22, show });
    fists.forEach((m, i) => { const h = hands[i]; m.visible = !!h && show; if (!h) return; m.position.set(...near(h[0], 2 * LOAF.r + 0.026)); m.scale.set(h[1] * 1.36, h[1] * 1.22, h[1] * 1.22); });
  };
  const H = { loaf: lf, hands: RH, at: () => base.slice(), use(ps, c) { P = ps; C = c; return H; }, hide() { lf.set({ show: false }); for (const m of fists) m.visible = false; return H; },
    hold(spec, o = {}) { const e = end(spec); draw({ ...e, pos: [e.pos[0], e.pos[1] + (o.lift ?? 0), e.pos[2]], contact: !!e.table }, o, e.hands); return H; },
    handOff(f, f0, from, to, o = {}) {
      const { dur = 14, arc = 0.07 } = o, t = f - f0; if (t >= dur + 20) return H.hold(to, o); if (t <= -4) return H.hold(from, o);
      const a = end(from), b = end(to), k = clamp(t / dur), e = k * k * k * (k * (6 * k - 15) + 10), q = t - dur, dip = t < 0 ? -0.012 * Math.sin(Math.PI * (t + 4) / 4) : q > 0 ? -0.02 * Math.exp(-q / 4) * Math.sin(q * 0.75) : 0, dir = Math.sign((b.pos[0] - a.pos[0]) * Math.cos(a.ry) - (b.pos[2] - a.pos[2]) * Math.sin(a.ry)) || 1;
      const pos = mix3(a.pos, b.pos, e), turn = ((b.ry - a.ry + 3 * Math.PI) % TAU) - Math.PI; pos[1] += arc * 4 * e * (1 - e) + (b.table && q > 0 ? Math.abs(dip) * 0.4 : a.table && t < 0 ? 0 : dip);
      draw({ pos, rx: lerp(a.rx, b.rx, e), ry: a.ry + turn * e, rz: -dir * 0.22 * Math.sin(Math.PI * e) + (q > 0 ? dir * 0.09 * Math.exp(-q / 4) * Math.sin(q * 0.75) : 0), gap: lerp(a.gap, b.gap, e), contact: (t <= 0 && a.table) || (q >= 0 && !!b.table), hid: a.hid && b.hid }, o, e < 0.5 ? (e < 0.3 ? a.hands : []) : e > 0.7 ? b.hands : []); return H;
    },
    chain(f, list, o = {}) { let i = 0; while (i + 1 < list.length && f >= list[i + 1][0] - 4) i++; return i === 0 ? H.hold(list[0][1], o) : H.handOff(f, list[i][0], list[i - 1][1], list[i][1], { ...o, dur: Math.max(4, Math.min(o.dur ?? 14, (list[i + 1]?.[0] ?? 1e9) - list[i][0] - 8)) }); } };
  return H.hide();
}
