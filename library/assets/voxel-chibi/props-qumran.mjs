// @reel rock-tested-bible
// props-qumran.mjs: the small props of `rock-tested-bible` for the spots qumranCliff / qumranCave (set-qumran.js). Proof: reels/_set_qumran_proof. Scroll pages, whisper and word plates: props-qumran-pages.mjs.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { rock, throwRock, darkBurst, dust, jar, goatBell, match, eyeCoins, leatherRoll, groundShade, hoofPrints, rigPoints } from '../../../library/assets/voxel-chibi/props-qumran.mjs';
//   export async function extras(S, W) { const K = kit(S, W), RP = await rigPoints(CAST.shepherd), j = jar(K, { broken: true }); return (f, ps, c) => { j.set({ pos: CAVE.broken }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. set() is pure: call it every frame with everything. Chibi metres, ground y -0.8. pos = base centre unless noted.
// Lit props take the room's own light (match, beam, sun, fire) by themselves: pass { room: 'qumranCliff' } or { room: 'qumranCave' }; the default is named in each line.
//
//   rock        r 0.075, pos = centre, room cliff.        rk.set({ ...throwRock(f, { from, to: CLIFF.deep, n: 11 }) })   throwRock = spin + flat arc, hidden after n frames
//   darkBurst   room-less, black. pos = the point that is hit.   db.set({ pos, f: frames since the hit (negative = the tall black thing still stands), cam })   bits + a ring of pale dust; never a pot
//   dust        soft sand cloud from a point.             d.set({ pos, f: frames since it starts, dir: [0, 0, 1], size: 1, n: 1 })   lives about 40 f; size 1.6 = the second, bigger cough
//   jar         0.6 tall + lid 0.1, r 0.15, room cave.    jar(K, { seed, broken }).set({ pos, ry, lid: 1 | 0, lidAt: [x, y, z], lidRx, lidRz })   lidAt = world place of the lid (lidRz 0..pi tips it), default = on the jar
//               broken: true = black while the match is out (hush), rim gone, two horn-like spikes at screen left and right (ry 0 faces the lens), the rock's hole in front (hole: [angle, height] world offset in JAR_HOLE)
//   goatBell    0.1 tall bronze bell with its snapped strap lying on the sand, room cliff.   gb.set({ pos, ry, s, swing rad, strap: 1 | 0, held: 1 = upright for the hand, pos = handle })
//   match       stick 0.11 with a flame. pos = the hand.  m.set({ pos, f, lit 0..1, s, cam })  Pair with mood caveMood(k, { matchAt: matchTip(pos) })
//   eyeCoins    gold coins over both eyes.                 ec.set({ pose: ps.shepherd, cam: c, rig: RP, k: [l, r] 0..1 pop in, drop: [fl, fr] frames since each one fell (undefined = still there), f })
//   leatherRoll closed roll, 0.36 long, r 0.052, lies along x, pos = centre, room cave.      lr.set({ pos, ry, rz, s })   plain old leather: no letters, no glow
//   groundShade soft contact shadow under a figure or prop.   gs.set({ pos, w, d, k 0..1 })
//   hoofPrints  small cloven prints from a to b.           hoofPrints(K, { from: [x, z], to: [x, z] })
//   rigPoints   await rigPoints('kimo') -> { eyes(pose, cam), hand(pose, cam, 'L' | 'R'), head(pose, cam) } world points on the card of any lineup member, for props that sit on a face or in a hand
import { litMaterial, jarBoxes, jarR, JAR_H, CLAY, CLAYD } from './set-qumran.js';
const G = -0.8, D2R = Math.PI / 180, PI = Math.PI;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
/** instanced boxes [tone, x, y0, z, w, h, d, ry = 0, m = 1] in a group, lit by the room (room null = unlit) */
function vox(T, par, room, list, o = {}) {
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), room ? litMaterial(T, room, o) : new T.MeshBasicMaterial({ color: '#ffffff', fog: false, ...o }), list.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
  list.forEach(([t, x, y, z, w, h, d, ry = 0, m = 1], i) => { im.setMatrixAt(i, M.compose(p.set(x, y + h / 2, z), q.setFromAxisAngle(up, ry), s.set(w, h, d))); im.setColorAt(i, c.set(t).multiplyScalar(m)); });
  im.frustumCulled = false; par.add(im); return im;
}
const texCache = new WeakMap();
function soft(T) { let t = texCache.get(T); if (t) return t; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.3, 0.72], [0.62, 0.26], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); t = new T.CanvasTexture(cv); texCache.set(T, t); return t; }
const sprite = (T, par, color, add, ro) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft(T), color, transparent: true, depthWrite: false, fog: false, opacity: 0, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.renderOrder = ro; par.add(s); return s; };
const group = (K) => { const g = new K.T.Group(); K.stage.add(g); return g; };

// ---- the rock -----------------------------------------------------------------------------------------------------------
export function rock(K, { room = 'qumranCliff', tones = ['#b5a084', '#a8937a', '#c4b094', '#9a866c'] } = {}) {
  const g = group(K), L = [], u = 0.027; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) { const e = Math.hypot(x / 2.9, y / 2.4, z / 2.6) + 0.16 * (hash(x * 3.1 + y * 7.7 + z * 13.3) - 0.5); if (e < 1 && e > 0.45) L.push([pick(tones, hash(x * 5 + y * 11 + z * 3)), x * u, y * u - u / 2, z * u, u, u, u]); }
  vox(K.T, g, room, L); return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** placement of a thrown rock at frame f (0 = leaves the hand): spread it into rock.set() */
export function throwRock(f, { from, to, n = 11, arc = 0.16, spin = 0.55 } = {}) { const k = clamp(f / n); return { pos: from.map((v, i) => lerp(v, to[i], k) + (i === 1 ? arc * 4 * k * (1 - k) : 0)), rx: -spin * f, rz: -0.6 * spin * f, show: f < n }; }

// ---- s02: something tall and black bursts. Nothing readable: no clay, no pot shape --------------------------------------------
export function darkBurst(K, { n = 170, h = 0.66, w = 0.36, color = '#0c0908', stand = true, chip = 1 } = {}) {
  const T = K.T, g = group(K), P = [], geo = new T.BoxGeometry(1, 1, 1), im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color, fog: false }), n), o3 = new T.Object3D(); im.frustumCulled = false; g.add(im);
  for (let i = 0; i < n; i++) { const y = -h * hash(i * 2.3) ** 0.8 + 0.1 * hash(i * 9.1), k = clamp(-y / h), x = (hash(i * 5.7) - 0.5) * w * lerp(0.5, 1.1, k); P.push({ x: x + 0.05 * Math.sin(y * 14), y, z: (hash(i * 7.9) - 0.5) * 0.2, s: [0.035 + 0.075 * hash(i * 3.1) ** 2, 0.035 + 0.1 * hash(i * 4.7) ** 2, 0.035 + 0.045 * hash(i * 6.1)], a: hash(i * 11.3) * 6.283, v: 0.9 + 1.7 * hash(i * 13.1), up: 0.5 + 2.2 * hash(i * 17.9) }); }
  const NR = 30, ring = Array.from({ length: NR }, () => sprite(T, g, '#dcc9a2', false, 5)), core = Array.from({ length: 7 }, () => sprite(T, g, '#cdb88e', false, 5)), NB = 46, bits = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: '#e6d3aa', fog: false }), NB); bits.frustumCulled = false; g.add(bits);
  return { obj: g, set(o = {}) {
    place(g, o); const f = o.f ?? -1, t = Math.max(0, f) / 30, hit = f >= 0;
    P.forEach((p, i) => { const e = 1 - Math.exp(-5 * t), gone = hit ? clamp(1 - f / 34) : 1; if (hit) o3.position.set(p.x + Math.sin(p.a) * p.v * 0.36 * e + p.x * 1.4 * e, p.y + (0.16 + 0.2 * p.up) * e - 2.3 * t * t + 0.25 * e * clamp(p.y / h + 1), p.z + 0.55 * p.v * 0.5 * e); else o3.position.set(p.x, p.y, p.z); o3.rotation.set(t * 9 * hash(i), 0.4 * hash(i * 3) + t * 7 * (hash(i + 3) - 0.5), (hash(i * 5) - 0.5) * 0.5 + t * 8 * (hash(i + 5) - 0.5)); const sh = hit ? 0.72 * chip * Math.max(0.01, gone) : stand ? 1 : 1e-4; o3.scale.set(p.s[0] * sh, p.s[1] * sh * (hit ? 0.75 : 1), p.s[2] * sh); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); im.instanceMatrix.needsUpdate = true;
    const k = clamp(f / 26), R = 0.12 + 0.62 * (1 - (1 - k) ** 3); ring.forEach((s, i) => { const a = (i / NR) * 6.283 + 0.2 * hash(i), r = R * (0.9 + 0.2 * hash(i * 3.3)); s.visible = hit && k < 1; s.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.92 + 0.03, 0.06 * Math.sin(a * 3)); s.scale.setScalar((0.13 + 0.26 * k) * (0.8 + 0.5 * hash(i * 7))); s.material.opacity = 0.62 * (1 - k) ** 1.2; });
    core.forEach((s, i) => { const a = i * 0.9, r = 0.1 * hash(i * 3) + 0.2 * k; s.visible = hit && k < 1; s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.02); s.scale.setScalar(0.22 + 0.5 * k); s.material.opacity = 0.34 * (1 - k); });
    for (let i = 0; i < NB; i++) { const a = hash(i * 1.9) * 6.283, v = 0.35 + 0.75 * hash(i * 3.7), e = 1 - Math.exp(-6 * t), z = hit && k < 1 ? (0.006 + 0.013 * hash(i * 5)) * (1 - k) : 1e-4; o3.position.set(Math.cos(a) * v * e, Math.sin(a) * v * e - 1.3 * t * t, 0.25 * hash(i * 7) * e); o3.rotation.set(t * 8 * hash(i), t * 6, 0); o3.scale.setScalar(z); o3.updateMatrix(); bits.setMatrixAt(i, o3.matrix); } bits.instanceMatrix.needsUpdate = true; return this; } };
}
/** sand cloud rolling out of a point: f frames since it starts */
export function dust(K, { n = 26, life = 42, colors = ['#e9d3a6', '#dcc190', '#f2e2be', '#cfb180'] } = {}) {
  const T = K.T, g = group(K), S = Array.from({ length: n }, (_, i) => sprite(T, g, pick(colors, hash(i * 3.1)), false, 5)), NB = 26, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#d8bd8c', fog: false }), NB), o3 = new T.Object3D(); im.frustumCulled = false; g.add(im);
  return { obj: g, set(o = {}) {
    const f = o.f ?? -1, k = clamp(f / life), d = o.dir ?? [0, 0, 1], q = o.size ?? 1, on = f >= 0 && k < 1 && (o.show ?? true); g.visible = on; if (o.pos) g.position.set(...o.pos); if (!on) return this; const e = 1 - (1 - k) ** 2.6;
    S.forEach((s, i) => { const a = hash(i * 2.7) * 6.283, r = (0.1 + 0.42 * hash(i * 5.3)) * q * e, w = (0.25 + 0.75 * hash(i * 7.1)) * 0.95 * q * e; s.position.set(d[0] * w + Math.cos(a) * r, d[1] * w + Math.sin(a) * r * 0.72 + (0.1 * hash(i) - 0.12 * k) * q, d[2] * w + 0.1 * Math.sin(a * 2)); s.scale.setScalar((0.16 + 0.34 * e * (0.6 + 0.8 * hash(i * 9.7))) * q); s.material.rotation = hash(i) * 6; s.material.opacity = 0.6 * ss(0, 0.07, k) * (1 - k) ** 1.1; });
    for (let i = 0; i < NB; i++) { const a = hash(i * 1.3) * 6.283, v = 0.3 + 0.8 * hash(i * 3.9), t = f / 30; o3.position.set(d[0] * v * t * 1.5 * q + Math.cos(a) * v * t * 0.9, d[1] * v * t + (0.7 * v * t - 2.2 * t * t) * 0.8, d[2] * v * t * 1.5 * q + Math.sin(a) * v * t * 0.4); o3.rotation.set(t * 7 * hash(i), t * 5, 0); o3.scale.setScalar((0.008 + 0.016 * hash(i * 5)) * (1 - k)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); } im.instanceMatrix.needsUpdate = true; return this; } };
}

// ---- jar ------------------------------------------------------------------------------------------------------------------
/** the hole the rock made in the broken jar, offset from its pos (ry 0, s 1): a finger goes here */
export const JAR_HOLE = [0.03, 0.27, 0.15], JAR_HORN = 0.68;
export function jar(K, { room = 'qumranCave', seed = 4, broken = false, hush = broken ? 0.04 : 0.14 } = {}) {
  const T = K.T, g = group(K), lid = new T.Group(); K.stage.add(lid);
  if (!broken) { const L = [], N = 28, dy = 0.02; for (let r = 0; r < 30; r++) { const y = r * dy, R = jarR(y + dy * 0.6); for (let i = 0; i < N; i++) { const a = (i + 0.5 * (r % 2)) / N * 2 * PI; L.push([pick(r % 6 === 1 ? CLAYD : CLAY, hash(seed + i * 1.7 + r * 5.9)), Math.sin(a) * (R - 0.012), y, Math.cos(a) * (R - 0.012), 2 * PI * R / N * 1.14, dy + 0.0006, 0.024, a, 0.92 + 0.16 * hash(seed + i * 7 + r * 3)]); } } for (let i = 0; i < 4; i++) L.push(['#1c1009', 0, 0.02, 0, 0.15, JAR_H - 0.07, 0.062, i * PI / 4, 0.4]); vox(T, g, room, L, { hush }); } else {
    // thin wall of small pieces: rim torn off at about 0.4, two tall spikes left and right, the rock's hole in the front, dark inside
    const N = 26, dy = 0.02, L = [], wrap = (a) => ((a + 3 * PI) % (2 * PI)) - PI, horn = (a, y) => { for (const [c, top, wd] of [[1.42, 0.68, 0.5], [-1.5, 0.645, 0.52]]) { const k = clamp((y - 0.36) / (top - 0.36)); if (y < top && Math.abs(wrap(a - c * (1 + 0.05 * k))) < wd * (1 - k) ** 0.85 + 0.03) return true; } return false; };
    for (let r = 0; r < 35; r++) { const y = r * dy; for (let i = 0; i < N; i++) { const a = (i + 0.5 * (r % 2)) / N * 2 * PI, A = wrap(a), up = y > 0.34, edge = 0.385 + 0.045 * Math.sin(a * 3.1 + 1) + 0.04 * (hash(i * 3.3) - 0.5) - 0.06 * Math.exp(-((A / 0.6) ** 2)); if (y > edge && !horn(a, y)) continue;
        const hx = (A - 0.2) / 0.36, hy = (y + dy / 2 - JAR_HOLE[1]) / 0.052; if (hx * hx + hy * hy < 1 + 0.35 * (hash(i + r * 7) - 0.5)) continue;
        // the spikes lean out a little, so they read as horns against the light
        const R = jarR(Math.min(y, 0.44)) + (up && horn(a, y) ? 0.1 * Math.max(0, y - 0.42) : 0), w = (2 * PI * R / N) * 1.12, t = pick(r % 5 === 0 ? CLAYD : CLAY, hash(i * 1.7 + r * 5.9)), m = 0.92 + 0.16 * hash(i * 7 + r * 3), torn = y + dy > edge - 0.02;
        L.push([torn ? '#dda878' : t, Math.sin(a) * (R - 0.011), y, Math.cos(a) * (R - 0.011), w, dy + 0.0006, 0.022, a, m]); L.push(['#4a2c1a', Math.sin(a) * (R - 0.029), y, Math.cos(a) * (R - 0.029), w * 0.86, dy + 0.0006, 0.016, a, 0.6]); } }
    for (let i = 0; i < 4; i++) L.push(['#2a180e', 0, 0.03, 0, 0.15, 0.04, 0.062, i * PI / 4, 0.5]); vox(T, g, room, L, { hush });
    // its broken pieces on the rubble round the foot
    const B = []; for (let i = 0; i < 15; i++) { const a = -2.3 + 4.6 * hash(i * 2.9), r = 0.19 + 0.2 * hash(i * 4.1), w = 0.03 + 0.055 * hash(i * 6.7); B.push([pick(CLAY, hash(i * 5)), Math.sin(a) * r, 0.0 + 0.004 * i / 15, Math.cos(a) * r, w * 1.3, 0.02 + 0.018 * hash(i), w, a * 2, 1.02]); } const q = new T.Group(); g.add(q); q.name = 'bits'; vox(T, q, room, B, { hush });
  }
  if (!broken) vox(T, lid, room, jarBoxes(seed, { body: false }).map((b) => [b[0], b[1], b[2] - JAR_H, ...b.slice(3)]), { hush });
  return { obj: g, lid, set(o = {}) { const on = place(g, o), s = o.s ?? 1, p = o.pos ?? g.position.toArray(); lid.visible = on && !broken && (o.lid ?? 1) > 0; lid.position.set(...(o.lidAt ?? [p[0], p[1] + JAR_H * s, p[2]])); lid.rotation.set(o.lidRx ?? 0, o.ry ?? 0, o.lidRz ?? 0, 'YXZ'); lid.scale.setScalar(Math.max(0.001, s)); const b = g.getObjectByName('bits'); if (b) b.visible = o.bits ?? true; return this; } };
}

// ---- s02: a whole lidded jar, then it bursts into readable pieces: the rim with its neck, a big curved belly piece, the lid, smaller shards --------
/** jb.set({ pos = base centre, f = frames since the hit (negative = whole jar), gain: [whole, pieces] brightness, show }) */
export function jarBurst(K, { room = 'qumranCave', seed = 4, ledge = 0 } = {}) {
  const T = K.T, g = group(K), N = 32, dy = 0.02, wrap = (a) => ((a + 3 * PI) % (2 * PI)) - PI, S = [
    { c: [0.35, 0.54], v: [-0.3, 0.74, 0.62], w: [0.75, -0.25, 0.45], t: [0.9, 0, 0.12] },                     // 0 the rim and neck, tips toward the lens so the ring shows
    { c: [-0.3, 0.27], v: [0.6, 0.42, 0.9], w: [0.35, 1.5, -0.7], t: [0, 0, 0] }];                          // 1 the curved belly
  for (let i = 0; i < 15; i++) S.push({ c: [-PI + 2 * PI * ((i * 0.618) % 1), 0.03 + 0.46 * hash(i * 3.7 + 1)] });
  const of = (a, y) => { if (y > 0.43 && Math.abs(wrap(a - 0.35)) < 2.0) return 0; if (y > 0.13 + 0.03 * Math.sin(a * 5) && y < 0.41 + 0.02 * Math.sin(a * 7) && Math.abs(wrap(a + 0.3)) < 0.86 + 0.12 * Math.sin(y * 40)) return 1; let b = 2, d = 9; for (let i = 2; i < S.length; i++) { const q = Math.hypot(0.14 * wrap(a - S[i].c[0]), y - S[i].c[1]); if (q < d) { d = q; b = i; } } return b; };
  const L = S.map(() => []); for (let r = 0; r < 30; r++) { const y = r * dy, R = jarR(y + dy * 0.6); for (let i = 0; i < N; i++) { const a = wrap((i + 0.5 * (r % 2)) / N * 2 * PI), w = 2 * PI * R / N * 1.14, k = of(a, y + dy / 2), m = (0.92 + 0.16 * hash(seed + i * 7 + r * 3)) * (r > 27 ? 1.18 : 1); L[k].push([pick(r % 6 === 1 ? CLAYD : CLAY, hash(seed + i * 1.7 + r * 5.9)), Math.sin(a) * (R - 0.01), y, Math.cos(a) * (R - 0.01), w, dy + 0.0006, 0.022, a, m]); L[k].push(['#7a4a2c', Math.sin(a) * (R - 0.028), y, Math.cos(a) * (R - 0.028), w * 0.86, dy + 0.0006, 0.016, a, 0.9]); } }
  L.push(jarBoxes(seed, { body: false })); S.push({ v: [0.4, 1.2, 0.15], w: [-1.1, 0.4, 1.4] });
  const P = L.map((l, i) => { const c = [0, 1, 2].map((q) => l.reduce((s, b) => s + b[1 + q], 0) / Math.max(1, l.length)), o = new T.Group(), s = S[i]; g.add(o); const im = vox(T, o, room, l.map((b) => [b[0], b[1] - c[0], b[2] - c[1], b[3] - c[2], ...b.slice(4)]));
    const h = (k) => hash(i * 5.3 + k) - 0.5; return { o, im, c, v: s.v ?? [c[0] * 6.5 + 0.5 * h(1), 0.35 + (c[1] - 0.3) * 2.4 + 0.5 * h(2), c[2] * 4 + 0.35 + 0.5 * h(3)], w: s.w ?? [5 * h(4), 5 * h(5), 5 * h(6)], t: s.t ?? [0, 0, 0] }; });
  let lg = null; if (ledge) { const B = []; for (let r = 0; r < 9; r++) { const y = -0.1 * (r + 1), w = 0.19 + 0.05 * r * (0.6 + 0.8 * hash(r * 3.3)); for (let x = -w; x < w; x += 0.1) for (let z = -0.14 - 0.02 * r; z < 0.16 + 0.03 * r; z += 0.1) { const j = hash(x * 31 + z * 17 + r * 5); B.push([pick(['#97784f', '#8b6d47', '#a3845a', '#ad8d64'], j), x + 0.05, y - 0.02 * j * (r ? 1 : 0.3), z + 0.04 * hash(j * 9), 0.099, 0.1, 0.099, 0, 0.26 + 0.16 * j]); } } lg = new T.Group(); K.stage.add(lg); vox(T, lg, room, B); }
  return { obj: g, set(o = {}) { place(g, { pos: o.pos, show: o.show ?? true }); if (lg) { lg.visible = g.visible; if (o.pos) lg.position.set(...o.pos); } const f = o.f ?? -1, t = Math.max(0, f + (f >= 0 ? 0.6 : 0)) / 30, e = 1 - Math.exp(-7 * t), G2 = o.gain ?? [1, 2.2], gn = lerp(G2[0], G2[1], clamp((f + 1) / 2));
    P.forEach((p) => { p.o.position.set(p.c[0] + p.v[0] * 0.55 * e + p.v[0] * 0.14 * t, p.c[1] + p.v[1] * 0.4 * e - 1.3 * t * t, p.c[2] + p.v[2] * 0.5 * e); p.o.rotation.set(p.t[0] * e + p.w[0] * 1.5 * t, p.t[1] * e + p.w[1] * 1.5 * t, p.t[2] * e + p.w[2] * 1.5 * t); p.im.material.color.setScalar(gn); }); return this; } };
}

// ---- clay bits that hop ----------------------------------------------------------------------------------------------------
/** one curved piece of clay about 0.1 wide, lying hollow side down. cb.set({ pos = centre, rx, ry, rz, s, show }) */
export function clayBit(K, { room = 'qumranCliff', seed = 1, nx = 6, ny = 4, u = 0.02 } = {}) {
  const g = group(K), L = [], R = 0.11; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if ((i === 0 || i === nx - 1) && (j === 0 || j === ny - 1) && hash(seed + i * 3 + j * 7) < 0.6) continue; const a = (i - (nx - 1) / 2) * u / R, m = 0.95 + 0.14 * hash(seed + i * 5 + j); L.push([pick(CLAY, hash(seed * 3 + i + j * 2.3)), Math.sin(a) * R, Math.cos(a) * R - R, (j - (ny - 1) / 2) * u, u * 1.06, 0.017, u * 1.01, 0, m]); L.push(['#7a4a2c', Math.sin(a) * R, Math.cos(a) * R - R - 0.01, (j - (ny - 1) / 2) * u, u * 1.04, 0.011, u * 0.96, 0, 0.9]); }
  vox(K.T, g, room, L); return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** bounce path: keys [[f, [x, y, z], arc height of the hop that ENDS here], ...] -> position at f (held before the first and after the last key) */
export function hops(f, keys) { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, p] = keys[i - 1], [b, q, h = 0] = keys[i]; if (f < b) { const k = (f - a) / (b - a); return p.map((v, j) => lerp(v, q[j], k) + (j === 1 ? 4 * h * k * (1 - k) : 0)); } } return keys[keys.length - 1][1]; }

// ---- goat bell, hoof prints -------------------------------------------------------------------------------------------------
export function goatBell(K, { room = 'qumranCliff' } = {}) {
  const T = K.T, g = group(K), bell = new T.Group(), strap = new T.Group(); g.add(bell); g.add(strap); const BR = ['#c8963c', '#b8852f', '#d9a94c', '#a87628'], L = [];
  [[0.0, 0.047], [0.008, 0.046], [0.016, 0.042], [0.026, 0.039], [0.036, 0.037], [0.046, 0.035], [0.056, 0.032], [0.066, 0.026], [0.074, 0.017]].forEach(([y, r], k, A) => { const h = (A[k + 1]?.[0] ?? 0.08) - y; for (let i = 0; i < 4; i++) L.push([k < 2 ? '#8a5f20' : pick(BR, hash(k * 3 + i)), 0, y, 0, 2 * r, h, 0.828 * r, i * PI / 4, k === 5 ? 1.35 : 1]); });
  for (const [x, y, w, h] of [[-0.013, 0.08, 0.007, 0.02], [0.013, 0.08, 0.007, 0.02], [0, 0.098, 0.033, 0.007]]) L.push(['#8a5f20', x, y, 0, w, h, 0.008]); L.push(['#5a3c18', 0, -0.012, 0, 0.018, 0.02, 0.018]); vox(T, bell, room, L);
  // leather strap in two torn ends, lying on the sand from the handle
  const S = [], run = (a0, n, bend, sd) => { let x = Math.sin(a0) * 0.05, z = Math.cos(a0) * 0.05, a = a0; for (let i = 0; i < n; i++) { a += bend * Math.sin(i * 0.4 + sd); x += Math.sin(a) * 0.012; z += Math.cos(a) * 0.012; const w = i > n - 3 ? 0.012 : 0.021; S.push([i % 4 === 1 ? '#8a5a30' : pick(['#6e4424', '#7a4c2a', '#63401f'], hash(i + sd)), x, 0.004 + 0.012 * Math.max(0, Math.sin(i * 0.5 + sd)), z, w, 0.008, 0.0135, a]); } }; run(1.2, 17, 0.16, 1); run(-1.5, 12, -0.2, 4); vox(T, strap, room, S);
  return { obj: g, set(o = {}) { place(g, o); const h = o.held ?? 0; bell.rotation.set(h ? 0 : -0.35, 0, (h ? 0 : 1.12) + (o.swing ?? 0), 'YXZ'); bell.position.set(0, h ? -0.105 : 0.042, 0); if (h) { const a = o.swing ?? 0; bell.position.set(Math.sin(a) * 0.105, -Math.cos(a) * 0.105, 0); } strap.visible = !h && (o.strap ?? 1) > 0; return this; } };
}
export function hoofPrints(K, { from = [0.3, 0.5], to = [1.3, -0.6], n = 9, room = 'qumranCliff', y = G + 0.016 } = {}) {
  const L = [], a = Math.atan2(to[0] - from[0], to[1] - from[1]), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { const k = i / (n - 1), x = lerp(from[0], to[0], k) + c * (i % 2 ? 0.04 : -0.04), z = lerp(from[1], to[1], k) - s * (i % 2 ? 0.04 : -0.04); for (const q of [-1, 1]) { L.push(['#8a6a3e', x + c * q * 0.012, 0, z - s * q * 0.012, 0.016, 0.003, 0.044, a + q * 0.12, 0.8]); L.push(['#d9ba84', x + c * q * 0.024, -0.001, z - s * q * 0.024, 0.007, 0.006, 0.05, a + q * 0.12, 1.05]); } }
  const g = group(K); g.position.y = y; vox(K.T, g, room, L); return { obj: g, set(o = {}) { g.visible = o.show ?? true; return this; } };
}

// ---- match ------------------------------------------------------------------------------------------------------------------
/** [x, height, z] of the flame for caveMood's matchAt when the hand is at world point p */
export const matchTip = (p) => [p[0] + 0.02, p[1] - G + 0.13, p[2] + 0.05];
export function match(K) {
  const T = K.T, g = group(K), L = []; for (let i = 0; i < 6; i++) L.push([i > 4 ? '#2a1a10' : '#e0bd84', 0.0035 * i, 0.017 * i, 0, 0.012, 0.018, 0.012]); vox(T, g, null, L);
  const fl = new T.Group(); fl.position.set(0.02, 0.1, 0); g.add(fl); const F = [[0.0, 0.018, '#ff8a2a'], [0.012, 0.03, '#ffab38'], [0.026, 0.034, '#ffc552'], [0.042, 0.026, '#ffd877'], [0.057, 0.016, '#ffe9a8'], [0.07, 0.008, '#fff4cf']].map(([y, w, c]) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.016, w), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.7), fog: false })); m.position.y = y; fl.add(m); return m; });
  const halo = sprite(T, g, '#ffab4a', true, 6), core = sprite(T, g, '#ffe2a0', true, 6); halo.position.set(0.02, 0.135, 0); core.position.set(0.02, 0.13, 0);
  return { obj: g, set(o = {}) { place(g, o); const k = clamp(o.lit ?? 1), f = o.f ?? 0, w = 1 + 0.07 * Math.sin(f * 0.83) + 0.05 * Math.sin(f * 2.1); fl.visible = k > 0.02; fl.scale.set(0.6 + 0.4 * k, k * w * (1 + 0.8 * Math.sin(PI * clamp(k)) * (k < 1 ? 1 : 0)), 0.6 + 0.4 * k); F.forEach((m, i) => { m.position.x = 0.0016 * i * Math.sin(f * 0.5 + i * 0.6); }); halo.scale.setScalar(0.95 * w); halo.material.opacity = 0.5 * k * (o.halo ?? 1); core.scale.setScalar(0.26 * w); core.material.opacity = 0.75 * k * Math.min(1, 0.4 + 0.6 * (o.halo ?? 1)); halo.visible = core.visible = k > 0.02; return this; } };
}

/** soft additive light, pos = centre: gl.set({ pos, s = width, k 0..1, color }) */
export function glowSprite(K, color = '#ffc240', ro = 7) { const q = sprite(K.T, K.stage, color, true, ro); return { obj: q, set({ pos, s = 1, k = 1 } = {}) { q.visible = k > 0.01; if (pos) q.position.set(...pos); q.scale.setScalar(s); q.material.opacity = k; return this; } }; }
/** where coin i (0 = screen left) is n frames after it left the eye point e: it pops out sideways past the head, then falls beside it (camera-space x) */
export const coinPath = (e, i, n, out = [0.47, 0.42]) => { const t = n / 30; return [e[0] + (i ? 1 : -1) * out[i] * (1 - Math.exp(-9.5 * t)), e[1] + 0.9 * t - 5.2 * t * t, e[2]]; };
// ---- gold coins for eyes ------------------------------------------------------------------------------------------------------
export function eyeCoins(K, { r = 0.05 } = {}) {
  const T = K.T, basic = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), fog: false }), coins = [0, 1].map(() => {
    const g = group(K), cyl = (rr, h, m, z) => { const q = new T.Mesh(new T.CylinderGeometry(rr, rr, h, 28).rotateX(PI / 2), m); q.position.z = z; g.add(q); return q; }, bar = (x, y, w, h, m, z, a = 0) => { const q = new T.Mesh(new T.BoxGeometry(w, h, 0.004), m); q.position.set(x, y, z); q.rotation.z = a; g.add(q); return q; };
    cyl(r * 1.1, 0.011, basic('#3a1f08'), 0); cyl(r, 0.014, basic('#b8700c'), 0); cyl(r * 0.84, 0.016, basic('#e8a51e'), 0); cyl(r * 0.68, 0.0175, basic('#c07a10'), 0); cyl(r * 0.6, 0.019, basic('#f2b52c'), 0);
    for (const z of [0.0105, -0.0105]) { bar(0, 0, r * 0.2, r * 0.66, basic('#8a4e08'), z); bar(-r * 0.36, r * 0.4, r * 0.1, r * 0.36, basic('#fff0b8'), z, -0.8); }
    const glow = sprite(T, g, '#ffc240', true, 7); glow.position.z = 0.02; return { g, glow }; });
  return { coins, set(o = {}) {
    const p = o.pose, c = o.cam, sz = p?.size ?? 1, show = (o.show ?? true) && p && !p.hidden, E = show ? o.rig.eyes(p, c, 0.045) : [], k = o.k ?? [1, 1], D = o.drop ?? [], f = o.f ?? 0;
    coins.forEach(({ g, glow }, i) => { const e = E[i], q = clamp([].concat(k)[i] ?? k), t = Math.max(0, D[i] ?? -1) / 30, fallen = D[i] != null && D[i] >= 0; g.visible = !!e && q > 0.01; if (!g.visible) return; const az = Math.atan2(c.pos[0] - e[0], c.pos[2] - e[2]), s = i ? 1 : -1;
      const n = fallen ? D[i] : 0, at = coinPath(e, i, n, o.out), y = at[1], x = at[0] - e[0], fade = 1 - ss(...(o.fade ?? [9, 16]), n); if (fade <= 0.01) { g.visible = false; return; } g.traverse((m) => { if (m.isMesh) { m.material.transparent = fade < 1; m.material.opacity = fade; } }); g.position.set(e[0] + x * Math.cos(az) + 0.35 * t * Math.sin(az), y, e[2] - x * Math.sin(az) + 0.35 * t * Math.cos(az)); g.rotation.set(fallen ? -4.6 * t : 0, az + (fallen ? 0 : 0.16 * Math.sin(f * 0.12 + i)), s * 2 * t, 'YXZ'); g.scale.setScalar(sz * Math.max(0.001, outBack(q, 2.2))); if (y < G - 0.1) g.visible = false;
      glow.scale.setScalar(r * 5.5); glow.material.opacity = fallen ? 0 : 0.1 + 0.05 * Math.sin(f * 0.2 + i * 2); }); return this; } };
}

// ---- the plain old leather roll, closed ---------------------------------------------------------------------------------------
export function leatherRoll(K, { room = 'qumranCave', len = 0.36, r = 0.052 } = {}) {
  const T = K.T, g = group(K), body = new T.Group(); g.add(body); body.rotation.z = PI / 2; const C = ['#714827', '#6b4427', '#774d2c', '#674023', '#6f4627'], L = [], n = 15, sl = len / n;
  for (let i = 0; i < n; i++) { const e = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), y = -len / 2 + i * sl, R = r * (1 + 0.05 * (hash(i * 3.1) - 0.5) - 0.05 * e ** 4); for (let q = 0; q < 14; q++) { const a = q / 14 * 2 * PI, t = hash(i * 5.3 + q * 2.1), wear = hash(Math.floor(i / 2) * 3 + q * 7.7) > 0.93; if (i === n - 1 && hash(q * 3.7) < 0.3) continue; L.push([wear ? '#835933' : pick(C, t), Math.sin(a) * (R - 0.008), y, Math.cos(a) * (R - 0.008), 2 * PI * R / 14 * 1.1, sl + 0.0008, 0.016, a, 0.94 + 0.12 * hash(q + i * 9)]); } }
  for (const s of [-1, 1]) [[r * 0.86, '#5c3a20'], [r * 0.68, '#a5774a'], [r * 0.5, '#5c3a20'], [r * 0.32, '#a5774a'], [r * 0.15, '#3a2412']].forEach(([R, t], k) => { for (let i = 0; i < 4; i++) L.push([t, 0, s * (len / 2 - 0.004 + k * 0.0016) - 0.004, 0, 2 * R, 0.008, 0.828 * R, i * PI / 4, 1]); });   // the turns of the roll seen at both ends
  for (const y of [-0.05, 0.06]) for (let q = 0; q < 14; q++) { const a = q / 14 * 2 * PI; L.push(['#c9a673', Math.sin(a) * r, y, Math.cos(a) * r, 2 * PI * r / 14 * 1.12, 0.01, 0.012, a, 1]); }                                                          // two thin cords
  for (let i = 0; i < 9; i++) L.push([pick(C, hash(i)), Math.sin(0.5) * (r + 0.004), -len / 2 + 0.02 + i * (len - 0.04) / 9, Math.cos(0.5) * (r + 0.004), 0.012 + 0.01 * hash(i * 3), (len - 0.04) / 9 + 0.001, 0.012, 0.5, 0.75]);                          // the loose outer edge
  vox(T, body, room, L); return { obj: g, set(o = {}) { place(g, o); return this; } };
}

export function groundShade(K, { color = '#2a1a0e' } = {}) {
  const T = K.T, m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: soft(T), color, transparent: true, depthWrite: false, fog: false, opacity: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = 2; K.stage.add(m);
  return { obj: m, set({ pos = [0, G, 0], w = 0.62, d = 0.34, k = 1, show = true } = {}) { m.visible = show && k > 0.01; m.position.set(pos[0], pos[1] + 0.03, pos[2]); m.scale.set(w, 1, d); m.material.opacity = 0.62 * k; return this; } };
}

// ---- points on a lineup card -----------------------------------------------------------------------------------------------------
const U = 1.45 / 1009, ORDER = ['front', 'q', 'side', 'qb', 'back', 'qb', 'side', 'q'], TUNE = { neckIn: 0.03 };
/** browser only (reads the rig's json). pose = what poses(f) returns, cam = cam(f). toward = metres from the card to the lens. */
export async function rigPoints(name) {
  const base = `/library/assets/cast-layered/${String(name).split(':')[0]}/v3`, get = async (p) => { const r = await fetch(p, { cache: 'no-store' }); return r.ok ? r.json() : {}; }, [J, Lx, ov, LF] = await Promise.all([get(`${base}/cast.json`), get(`${base}/lineup.json`), get(`${base}/overrides.json`).catch(() => ({})), get('/library/assets/cast-layered/lineup-face/lineup.json')]);
  for (const [v, o] of Object.entries(ov.views ?? {})) Object.assign(J.views[v], o); for (const [v, o] of Object.entries(Lx.neck ?? {})) J.views[v].neck = o;
  const k = Lx.k, H = Lx.H, nIn = Lx.ratios?.neckIn ?? LF.ratios?.neckIn ?? TUNE.neckIn, chinY = -Lx.feet, neckY = chinY - (Lx.chinOff ?? 0), top = chinY - nIn * H + (Lx.drop ?? 0), hemY = top + J.body.h * k, B = J.body;
  const frame = (p, c) => { const pos = p.pos ?? [0, G, 0], az = Math.atan2(c.pos[0] - pos[0], c.pos[2] - pos[2]), yaw = p.yaw ?? (p.heading ?? az / D2R) - az / D2R, a = ((yaw % 360) + 360) % 360, i = Math.round(a / 45) % 8, d = ((a - i * 45 + 540) % 360) - 180, legLen = -(hemY - 0.05 * H);
    return { pos, az, yaw, view: ORDER[i], m: i > 4 ? -1 : 1, turn: 1 - (0.08 * Math.abs(d)) / 22.5, lift: (p.crouch ?? 0) - (p.rise ?? 0) + legLen * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)) }; };
  const world = (F, p, x, y, toward) => { const l = (p.lean ?? 0) * D2R, yy = y - hemY, X = x * Math.cos(l) - yy * Math.sin(l), Y = hemY + x * Math.sin(l) + yy * Math.cos(l), sq = p.sq ?? 1, s = (p.size ?? 1) * U, dx = X * s / Math.sqrt(sq), dy = -Y * s * sq; return [F.pos[0] + dx * Math.cos(F.az) + toward * Math.sin(F.az), F.pos[1] + (p.y ?? 0) + dy, F.pos[2] - dx * Math.sin(F.az) + toward * Math.cos(F.az)]; };
  const onHead = (p, c, pts, toward) => { const F = frame(p, c), v = J.views[F.view], t = (p.tilt ?? 0) * D2R; return pts(F).map(([hx0, hy0]) => { const hx = (hx0 - v.neck[0]) * F.m * F.turn, hy = hy0 - v.neck[1]; return world(F, p, hx * Math.cos(t) - hy * Math.sin(t), neckY + F.lift + (p.headDy ?? 0) + hx * Math.sin(t) + hy * Math.cos(t), toward); }); };
  return { name,
    /** world points of the visible eyes, screen-left one first ([] from behind) */
    eyes(p, c, toward = 0.03) { const r = onHead(p, c, (F) => { const e = Lx.views[F.view]; return e ? e.eyes.map((x) => [x, e.eyeY]) : []; }, toward), F = frame(p, c); return F.m < 0 ? r.reverse() : r; },
    head(p, c, toward = 0) { return onHead(p, c, (F) => [[J.views[F.view].neck[0], J.views[F.view].neck[1] - 0.45 * H]], toward)[0]; },
    /** centre of a hand ('L' = the character's left = screen left when he faces us) */
    hand(p, c, side = 'R', toward = 0.04) {
      const F = frame(p, c), s = side === 'L' ? -1 : 1, sp = p.arms?.[side] ?? { a: 6, b: 4 }, xs = Lx.xs ?? 1, al = Lx.armLen ?? 1, AW = J.arm.size[0] * k, AH = J.arm.size[1] * k * al, piv = AW * 0.42 * al, LL = (AH - piv - AW * 0.3 * al) / 2, SH = Math.max(B.sh_w * k * xs - AW * 0.28, B.sh_w * k * xs * 0.6), SY = top + F.lift + B.sh_y * k + piv * 0.3;
      const aa = sp.a + (Lx.armOut ?? 0) * clamp((90 - sp.a) / 70), a1 = aa * D2R, a2 = (aa + (sp.b ?? 0)) * D2R, ph = (sp.fwd ?? 0) * PI / 2, r = LL * (Math.sin(a1) + Math.sin(a2)), X = s * (SH + r * Math.cos(ph)), Z = r * Math.sin(ph), cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R);
      return world(F, p, X * cy + Z * sy, SY + LL * (Math.cos(a1) + Math.cos(a2)), toward); } };
}
