// @reel gate-never-there
// voxel-chibi rich-man props (browser, engine3d), 2026-12-22. Use inside a perf's extras(S, W), next to props.js:
//   import { moneyBag, bagHeap, rings, coinDrop, coinTrail, hourglass, rulesBoard, bowl, sandTrickle } from '../../../library/assets/voxel-chibi/props-richman.mjs';
//   export async function extras(S, W) { const K = kit(S, W), bag = moneyBag(K, { light: W.cardLight }); return (f) => { bag.set({ pos: [0.2, -0.45, 0], swing: 12 * Math.sin(f * 0.3) }); }; }
// Contract (as props-tyre.mjs): name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. pos = base centre unless noted. Every set() is a pure function of what you pass: call it every frame.
// Unlit like the cast cards, black outline: pass light: W.cardLight. Sizes are chibi metres, ground y -0.8. Loads in node too (no browser global at top level). Proof reels/_gnt_rich_proof.
const G = -0.8, D2R = Math.PI / 180, FPS = 30;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.9) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

const INK = '#1c100a';
const GOLD = ['#f2bf34', '#e8b22c', '#fac93e'], GOLDD = ['#b97f14', '#c48a18'], GOLDL = '#ffe995';
const SAND = ['#e9bd62', '#dfb056', '#f2c970', '#d9a94e'];

// ---- voxel geometry ----------------------------------------------------------------------------------------------------
const FACES = [ // normal, corners (unit box, y from 0), shade
  [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.86], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.82],
  [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.08], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.68],
  [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.8]];
/** boxes [x, yBase, z, w, h, d, colour]; grow = the outline hull */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], C = [], I = [], c = new T.Color(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col], bi) => { c.set(col ?? '#ffffff'); FACES.forEach(([, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { P.push(x - w / 2 - grow + a * (w + 2 * grow), y - grow + b * (h + 2 * grow), z - d / 2 - grow + e * (d + 2 * grow)); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** voxel model: fn(ix, iy, iz) -> '#colour' | null over a [nx, ny, nz] grid of u metres, o = its low corner */
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
/** per-prop materials: unlit vertex colours + an ink hull pushed `d` metres back in depth, so nearer parts hide its inner edges */
function rig(K, light) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); if (light) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.92);
  const inks = {}, inkAt = (d) => inks[d] ??= (() => { const m = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 farP = projectionMatrix * vec4(mvPosition.xyz * (1.0 + ${d.toFixed(3)} / length(mvPosition.xyz)), 1.0); gl_Position.z = farP.z / farP.w * gl_Position.w;`); }; m.customProgramCacheKey = () => 'rich-ink' + d; return m; })();
  /** geometry pair for a box list (share it between copies) */
  const geo = (list, { outline = 0.007, skip = null } = {}) => ({ body: boxGeo(T, list, { skip }), hull: outline ? boxGeo(T, list, { grow: outline, skip }) : null });
  const mesh = (par, g, d = 0.012) => { const o = new T.Group(), m = new T.Mesh(g.body, mat); m.castShadow = true; o.add(m); if (g.hull) o.add(new T.Mesh(g.hull, inkAt(d))); par.add(o); return o; };
  return { T, mat, geo, mesh, part: (par, list, o = {}) => mesh(par, geo(list, o), o.depth), grp: (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; } };
}
const radialTex = (T) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [p, a] of [[0, 1], [0.5, 0.7], [0.8, 0.2], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); };
const blobs = (T) => { const tex = radialTex(T); return (par, w, d = w, a = 0.55) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, color: '#3a2410', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.012; m.renderOrder = 2; par.add(m); return m; }; };

// ---- money bags --------------------------------------------------------------------------------------------------------
const KNOT = 0.215, BAGH = 0.262;
/** flat disc standing in the xy plane (thickness along z), for coins peeking out and the stamp */
const faceDisc = (cx, cy, z, r, u, th, col, rim) => { const L = [], n = Math.ceil(r / u); for (let i = -n; i < n; i++) for (let k = -n; k < n; k++) { const x = (i + 0.5) * u, y = (k + 0.5) * u, d = Math.hypot(x, y); if (d <= r) L.push([cx + x, cy + y - u / 2, z, u, u, th, d > r - u * 1.1 ? rim : col]); } return L; };
/** one sack, 0.26 m, base at y -KNOT (origin = neck knot) */
function sackGeo(R, tone, seed) {
  const u = 0.0135, N = [18, 20, 16], o = [-9 * u, 0, -8 * u];
  const prof = [[0, 0.072], [0.018, 0.1], [0.06, 0.114], [0.1, 0.106], [0.14, 0.085], [0.175, 0.058], [0.2, 0.033], [0.226, 0.03], [0.245, 0.047], [0.27, 0.066]];
  const rad = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (y - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0])); return 0; };
  const v = voxels(u, N, o, (ix, iy, iz) => { const x = o[0] + (ix + 0.5) * u, y = (iy + 0.5) * u, z = o[2] + (iz + 0.5) * u; if (y > BAGH) return null; const r = rad(y), a = Math.atan2(z, x), q = Math.hypot(x, z / 0.82);
    if (q > r * (1 + 0.035 * Math.sin(a * 5 + seed)) + 0.002) return null; if (y > 0.235 && q < r - 0.02) return null;   // open frill
    const fold = y > 0.13 && Math.sin(a * 9 + seed) > 0.55; return fold ? tone[2] : pick([tone[0], tone[0], tone[0], tone[1]], hash(ix * 3 + iy * 7 + iz * 11 + seed)); });
  const list = v.L.map((b) => [b[0], b[1] - KNOT, ...b.slice(2)]), body = R.geo(list, { skip: v.skip });
  const extra = [];
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; extra.push([Math.cos(a) * 0.037, -0.012, Math.sin(a) * 0.032, 0.018, 0.022, 0.018, i % 2 ? '#6b3f1f' : '#7d4b26']); }
  extra.push([-0.014, -0.022, 0.042, 0.028, 0.03, 0.022, '#7d4b26'], [-0.032, -0.062, 0.058, 0.012, 0.045, 0.012, '#6b3f1f'], [0.006, -0.055, 0.056, 0.012, 0.038, 0.012, '#6b3f1f']);
  // the coin stamp on the belly
  const stamp = [...faceDisc(0, 0.078 - KNOT, 0.096, 0.038, 0.0085, 0.008, GOLD[0], GOLDD[0]), [0, 0.078 - KNOT - 0.017, 0.1, 0.01, 0.034, 0.006, GOLDD[1]]];
  const coin = [...faceDisc(0.016, 0.062, 0.008, 0.04, 0.0085, 0.012, GOLD[2], GOLDD[0]), [0.008, 0.066, 0.0155, 0.009, 0.02, 0.003, GOLDL]];
  return { body, extra: R.geo(extra, { outline: 0.004 }), stamp: R.geo(stamp, { outline: 0 }), coin: R.geo(coin, { outline: 0.005 }) };
}
const TAN = [['#c8985a', '#bd8d50', '#9d713c'], ['#bb8a4e', '#b08046', '#916834'], ['#d3a566', '#c99a5b', '#a87c46']];
const sack = (R, par, g) => { R.mesh(par, g.body, 0.035); R.mesh(par, g.extra, 0.008); R.mesh(par, g.stamp); R.mesh(par, g.coin, 0.012); };

/** Fat tan sack, 0.26 m, tied neck, a coin peeking out. set({ pos, ry, s, swing deg, swingX deg, squash 0..1, show }): pos = the NECK KNOT (held in a fist), the sack hangs 0.215 below. */
export function moneyBag(K, { light = null, tone = 0, seed = 1 } = {}) {
  const R = rig(K, light), g = new R.T.Group(), root = R.grp(g); K.stage.add(g); sack(R, root, sackGeo(R, TAN[tone % 3], seed));
  return { obj: g, set(o = {}) { if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this; const q = o.squash ?? 0; root.rotation.set((o.swingX ?? 0) * D2R, 0, (o.swing ?? 0) * D2R); root.scale.set(1 + 0.22 * q, 1 - 0.25 * q, 1 + 0.22 * q); return this; } };
}

// [x, base y, z, scale, ry, lean] : back-heavy cone, top about 1.3 m
const HEAP = [[-0.25, 0, 0.06, 1.55, -0.3, 0.06], [0.23, 0, 0.08, 1.6, 0.25, -0.05], [-0.02, 0, -0.2, 1.7, 0.1, 0], [0.0, 0.02, 0.22, 1.35, -0.05, 0.03],
  [-0.19, 0.27, -0.02, 1.5, -0.15, 0.14], [0.19, 0.29, -0.03, 1.5, 0.2, -0.13], [0.01, 0.3, 0.1, 1.35, 0.05, -0.04],
  [-0.11, 0.55, 0.0, 1.4, -0.25, 0.1], [0.14, 0.58, 0.02, 1.35, 0.3, -0.15],
  [0.0, 0.76, 0.03, 1.35, 0.0, 0.06], [-0.05, 0.93, 0.02, 1.15, -0.2, -0.1], [0.03, 1.04, 0.01, 1.0, 0.15, 0.14]];
/** 0..12 bags popping onto a wobbling pile, 1.3 m at 12. set({ pos = ground under the pile, ry, s, n 0..12 (fraction = the next bag dropping and popping), wobble 0..1, f, show }). .top(n) = height. */
export function bagHeap(K, { light = null } = {}) {
  const R = rig(K, light), g = new R.T.Group(), root = R.grp(g); K.stage.add(g);
  const geos = TAN.map((t, i) => sackGeo(R, t, 2 + i * 3)), shade = blobs(R.T)(g, 1.0, 0.85);
  const bags = HEAP.map(([x, y, z, s, ry, lean], i) => { const o = R.grp(root), in_ = R.grp(o, 0, KNOT, 0); sack(R, in_, geos[i % 3]); return { o, x, y, z, s, ry, lean }; });
  return { obj: g, top: (n = 12) => Math.max(0, ...HEAP.slice(0, Math.ceil(clamp(n, 0, 12))).map((b) => b[1] + BAGH * b[3])),
    set(o = {}) {
      if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this;
      const n = clamp(o.n ?? 12, 0, 12), w = o.wobble ?? 0, f = o.f ?? 0;
      bags.forEach((b, i) => { const k = clamp(n - i); b.o.visible = k > 0; if (!k) return; const pop = outBack(k), drop = 0.35 * (1 - clamp(k * 1.6)) ** 2, sq = Math.sin(clamp((k - 0.55) / 0.45) * Math.PI) * 0.18, sway = w * Math.sin(f * 0.34 - b.y * 2.2) * (0.015 + 0.075 * b.y * b.y);
        b.o.position.set(b.x + sway, b.y + drop, b.z); b.o.rotation.set(0, b.ry, b.lean - sway * 0.9); const s = b.s * lerp(0.4, 1, pop); b.o.scale.set(s * (1 + sq), s * (1 - sq), s * (1 + sq)); });
      shade.visible = n > 0; shade.scale.setScalar(lerp(0.4, 1, clamp(n / 4)));
      return this;
    } };
}

// ---- ballistic path ----------------------------------------------------------------------------------------------------
/** point after t seconds: thrown from p with velocity v, bouncing on floor y (restitution e, ground speed kept mu per bounce), then rolling to rest. Pure. */
function flight(p, v, t, floor, { grav = 4.6, e = 0.5, mu = 0.6, bounces = 3, drag = 2.6 } = {}) {
  let [x, y, z] = p, [vx, vy, vz] = v, left = t, dist = 0;
  const h0 = Math.hypot(vx, vz);
  for (let b = 0; b < bounces; b++) {
    const th = (vy + Math.sqrt(vy * vy + 2 * grav * Math.max(0, y - floor))) / grav;
    if (left < th) return { p: [x + vx * left, y + vy * left - 0.5 * grav * left * left, z + vz * left], air: true, bounce: b, dist: dist + Math.hypot(vx, vz) * left, rest: 0 };
    x += vx * th; z += vz * th; dist += Math.hypot(vx, vz) * th; left -= th; vy = (grav * th - vy) * e; y = floor; vx *= mu; vz *= mu;
  }
  const h = Math.hypot(vx, vz) || 1e-6, T = h / drag, tt = Math.min(left, T), d = h * tt - 0.5 * drag * tt * tt;
  return { p: [x + vx / h * d, floor, z + vz / h * d], air: false, bounce: bounces, dist: dist + d, rest: left - T, roll: T, t: tt, h0 };
}

// ---- rings -------------------------------------------------------------------------------------------------------------
const STONES = [['#2f6fe0', '#8fc0ff'], ['#1fa35a', '#8ff0b4'], ['#8a48d0', '#d0a8ff'], ['#17b3b8', '#a6f4f2'], ['#e8f2ff', '#ffffff'], ['#3b4fc4', '#9aa8ff']];
const RO = 0.05, RI = 0.035;
/** 6 chunky gold rings with coloured stones. set({ from = release point, f = frames since release (< 0 hidden), dir = heading deg they fly to (0 = +z, 90 = +x), lens = camera position (optional: ring 0
 *  whips past just beside and below it at about f 13; without it ring 0 simply flies highest and furthest), s, ground = -0.8, show }). Bounce, roll, tip back (stone up, face to the lens): all at rest by about f 75. .at(i) = ring i's position after set. */
export function rings(K, { light = null, seed = 4 } = {}) {
  const R = rig(K, light), g = new R.T.Group(); K.stage.add(g);
  const u = 0.0077, v = voxels(u, [13, 13, 2], [-6.5 * u, -7 * u, -u], (x, y, z) => { const d = Math.hypot(x - 6, y - 6) * u; return d <= RO && d >= RI ? (y >= 8 && x <= 5 ? GOLDL : pick(GOLD, hash(x + y * 9 + z))) : null; });
  const band = R.geo(v.L.map((b) => [b[0], b[1] + u / 2, ...b.slice(2)]), { skip: v.skip, outline: 0.0045 }), shadow = blobs(R.T);
  const items = STONES.map(([c, l], i) => { const holder = R.grp(g), spin = R.grp(holder); R.mesh(spin, band, 0.012);
    R.part(spin, [[0, RO - 0.008, 0, 0.034, 0.012, 0.03, GOLDD[0]], [0, RO + 0.004, 0, 0.038, 0.016, 0.036, c], [0, RO + 0.02, 0, 0.024, 0.01, 0.024, c], [-0.007, RO + 0.0302, 0.003, 0.009, 0.002, 0.009, l], [-0.008, RO + 0.012, 0.0185, 0.011, 0.007, 0.002, l]], { outline: 0.005, depth: 0.008 });
    const sh = shadow(g, 0.14, 0.14, 0.4); return { holder, spin, sh, i }; });
  return { obj: g, at: (i = 0) => items[i].holder.position.toArray(),
    set(o = {}) {
      const { from = [0, -0.4, 0], f = 0, dir = 0, lens = null, s = 1, ground = G, show = true } = o; g.visible = show && f >= 0; if (!g.visible) return this;
      for (const { holder, spin, sh, i } of items) {
        const sc = s * (0.9 + 0.15 * hash(seed + i)), rad = RO * sc, th = 0.014 * sc, t = f / FPS, a = (dir + (i - 2.6) * 21 + 10 * (hash(seed + i * 5) - 0.5)) * D2R, sp = 0.5 + 0.55 * hash(seed + i * 7);
        let p = from, vel = [Math.sin(a) * sp, 0.9 + 1.0 * hash(seed + i * 3), Math.cos(a) * sp], q, hero = i === 0;
        if (hero && lens) { const T1 = 13 / FPS, d = [from[0] - lens[0], from[1] - lens[1], from[2] - lens[2]], l = Math.hypot(...d) || 1, near = Math.min(0.5, l * 0.45), side = [-d[2] / l, d[0] / l];
          const m = [lens[0] + d[0] / l * near + side[0] * 0.1, lens[1] + d[1] / l * near - 0.1, lens[2] + d[2] / l * near + side[1] * 0.1]; vel = [(m[0] - from[0]) / T1, (m[1] - from[1]) / T1 + 0.5 * 4.6 * T1, (m[2] - from[2]) / T1]; }
        else if (hero) vel = [Math.sin(dir * D2R) * 1.6, 2.1, Math.cos(dir * D2R) * 1.6];
        q = flight(p, vel, t, ground + rad, { mu: hero && lens ? 0.25 : 0.6 });
        const head = Math.atan2(vel[0], vel[2]) - Math.PI / 2;
        if (q.air) { holder.position.set(...q.p); holder.rotation.set(0, head, 0); spin.rotation.set(t * (5 + 3 * hash(i)), t * (3 + 4 * hash(i + 9)), -q.dist / rad); }
        else { const fall = clamp(q.rest * FPS / 9), k = fall * fall, lie = 0.8 * k + (fall >= 1 ? 0.09 * Math.sin(q.rest * 40) * Math.exp(-(q.rest - 0.3) * 8) : 0), turn = clamp((q.t + Math.max(0, q.rest)) * 3), roll = -q.dist / rad;
          const face = (lens ? Math.atan2(lens[0] - q.p[0], lens[2] - q.p[2]) : dir * D2R) + 0.5 * (hash(seed + i * 11) - 0.5), dy = Math.atan2(Math.sin(face - head), Math.cos(face - head));
          holder.position.set(q.p[0], ground + rad * Math.cos(lie) + th * Math.sin(lie), q.p[2]); holder.rotation.set(-lie, head + dy * turn, 0, 'YXZ'); spin.rotation.set(0, 0, lerp(roll, Math.round(roll / (2 * Math.PI)) * 2 * Math.PI + (hash(i + seed) - 0.5), turn)); }
        holder.scale.setScalar(sc); sh.position.set(holder.position.x, ground + 0.012, holder.position.z); sh.material.opacity = 0.45 * clamp(1 - (holder.position.y - ground) * 1.6); sh.scale.setScalar(sc);
      }
      return this;
    } };
}

// ---- coins -------------------------------------------------------------------------------------------------------------
const CR = 0.038, CT = 0.014;
function coinGeo(R) {
  const u = 0.0064, n = 12, v = voxels(u, [n, 1, n], [-n / 2 * u, 0, -n / 2 * u], (x, y, z) => { const d = Math.hypot(x - 5.5, z - 5.5) * u; return d > CR ? null : d > CR - 0.009 ? pick(GOLDD, hash(x + z)) : pick(GOLD, hash(x * 3 + z)); });
  const flat = v.L.map((b) => [b[0], -CT / 2, b[2], u, CT, u, b[6]]);
  return { disc: R.geo(flat, { skip: v.skip, outline: 0.005 }), mark: R.geo([[0, CT / 2, 0, 0.008, 0.002, 0.032, GOLDL], [0, CT / 2, 0, 0.022, 0.0022, 0.008, GOLDL], [0, -CT / 2 - 0.002, 0, 0.008, 0.002, 0.032, GOLDL]], { outline: 0 }) };
}
const coin = (R, par, g) => { const c = R.grp(par); R.mesh(c, g.disc, 0.02); R.mesh(c, g.mark); return c; };
/** One gold coin: falls from `from`, hops twice, lies flat (at rest about f 30 from 0.4 m up). set({ from, f, dir = drift heading deg, drift = metres/s 0.18, s = 1, ground, show }). .rest(o) = where it ends. */
export function coinDrop(K, { light = null } = {}) {
  const R = rig(K, light), g = new R.T.Group(); K.stage.add(g); const holder = R.grp(g), c = coin(R, holder, coinGeo(R)), sh = blobs(R.T)(g, 0.12, 0.12, 0.45);
  const path = (o, t) => { const { from = [0, -0.4, 0], dir = 30, drift = 0.18, s = 1, ground = G } = o, v = [Math.sin(dir * D2R) * drift, 0, Math.cos(dir * D2R) * drift]; return flight(from, v, t, ground + CT / 2 * s + 0.003, { e: 0.42, mu: 0.65, bounces: 3, drag: 1.2 }); };
  return { obj: g, rest: (o) => path(o, 9).p,
    set(o = {}) { const { f = 0, s = 1, ground = G, show = true } = o; g.visible = show && f >= 0; if (!g.visible) return this; const q = path(o, f / FPS), p = q.p, up = p[1] - ground;
      holder.position.set(...p); holder.scale.setScalar(s); const amp = q.air ? (q.bounce === 0 ? 1.25 : q.bounce === 1 ? 0.8 : 0.4) : 0.3 * Math.exp(-Math.max(0, q.t + Math.max(0, q.rest)) * 7);
      c.rotation.set(amp * Math.cos(f * 0.9), f < 30 ? f * 0.12 : 3.6, amp * Math.sin(f * 0.9)); if (q.air) holder.position.y += Math.abs(Math.sin(amp)) * CR * s;
      sh.position.set(p[0], ground + 0.012, p[2]); sh.material.opacity = 0.45 * clamp(1 - up * 1.5); return this; } };
}
/** A list of coins lying on the road. set({ pts = [[x, z] or [x, y, z]] (max `max`), n = how many show (default all), s, ground, f (glint), show }). Point order = order dropped. */
export function coinTrail(K, { light = null, max = 16, seed = 8 } = {}) {
  const R = rig(K, light), g = new R.T.Group(); K.stage.add(g); const cg = coinGeo(R), shadow = blobs(R.T);
  const items = Array.from({ length: max }, () => ({ c: coin(R, g, cg), sh: shadow(g, 0.12, 0.12, 0.4) }));
  return { obj: g, set(o = {}) { const { pts = [], n = pts.length, s = 1, ground = G, show = true } = o; g.visible = show; items.forEach(({ c, sh }, i) => { const p = pts[i]; c.visible = sh.visible = !!p && i < n; if (!c.visible) return; const x = p[0], z = p[p.length - 1], y = p.length > 2 ? p[1] : ground;
    c.position.set(x, y + CT / 2 * s + 0.003, z); c.rotation.set(0.07 * (hash(seed + i) - 0.5), hash(seed + i * 3) * 6.28, 0.07 * (hash(seed + i * 5) - 0.5)); c.scale.setScalar(s); sh.position.set(x, y + 0.012, z); }); return this; } };
}

// ---- hourglass ---------------------------------------------------------------------------------------------------------
/** 0.55 tall, gold frame with two side posts, clear glass (a face behind stays visible), sand. set({ pos = base centre, ry (the posts are on local +-x: turn so they face aside), s, run 0..1 (0 = all on top), f (stream and grains),
 *  stream = true, show }). */
export function hourglass(K, { light = null } = {}) {
  const R = rig(K, light), T = R.T, g = new T.Group(); K.stage.add(g);
  const Y0 = 0.052, Y1 = 0.498, MID = (Y0 + Y1) / 2, H = (Y1 - Y0) / 2;
  const rad = (v) => 0.013 + 0.105 * Math.sin(clamp(v / 0.66) * Math.PI / 2) ** 1.5 - (v > 0.72 ? 0.035 * ((v - 0.72) / 0.28) ** 2 : 0);
  const disc = (r, y, h, col, u = 0.011) => { const L = [], n = Math.ceil(r / u); for (let i = -n; i < n; i++) for (let k = -n; k < n; k++) { const x = (i + 0.5) * u, z = (k + 0.5) * u; if (Math.hypot(x, z) <= r) L.push([x, y, z, u, h, u, typeof col === 'function' ? col(i, k) : col]); } return L; };
  // frame
  const frame = [];
  for (const y of [0, Y1]) frame.push(...disc(0.15, y === 0 ? 0 : y + 0.012, 0.028, (i, k) => pick(GOLD, hash(i * 7 + k))), ...disc(0.128, y === 0 ? 0.028 : y, y === 0 ? 0.024 : 0.012, (i, k) => pick(GOLDD, hash(i + k * 5))), ...(y ? disc(0.07, 0.538, 0.014, GOLDL) : []));
  for (const x of [-0.135, 0.135]) { frame.push([x, 0.05, 0, 0.022, Y1 - 0.05 + 0.012, 0.022, GOLD[1]], [x, 0.05, 0, 0.038, 0.03, 0.038, GOLDD[1]], [x, Y1 - 0.02, 0, 0.038, 0.032, 0.038, GOLDD[1]], [x, MID - 0.025, 0, 0.034, 0.05, 0.034, GOLD[2]]); }
  R.part(g, frame, { outline: 0.005, depth: 0.012 });
  // glass: faint shell, two silhouette lines, two highlights
  const prof = []; for (let i = 0; i <= 40; i++) { const y = Y0 + (Y1 - Y0) * i / 40; prof.push(new T.Vector2(rad(Math.abs(y - MID) / H), y)); }
  const clear = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, fog: false });
  const shell = new T.Mesh(new T.LatheGeometry(prof, 28), clear('#d8f2ff', 0.055)); shell.renderOrder = 6; g.add(shell);
  const line = (ang, r, col, op, from = 0, to = 40, k = 1) => { const c = new T.CatmullRomCurve3(prof.slice(from, to + 1).map((p) => new T.Vector3(Math.sin(ang) * p.x * k, p.y, Math.cos(ang) * p.x * k))); const m = new T.Mesh(new T.TubeGeometry(c, 40, r, 6), clear(col, op)); m.renderOrder = 7; g.add(m); };
  line(Math.PI / 2, 0.0038, '#3a2a1c', 0.9); line(-Math.PI / 2, 0.0038, '#3a2a1c', 0.9); line(-0.85, 0.006, '#ffffff', 0.75, 24, 37, 1.01); line(-0.85, 0.005, '#ffffff', 0.6, 4, 12, 1.01); line(0.95, 0.003, '#ffffff', 0.5, 26, 34, 1.01);
  // sand: thin voxel layers toggled by level
  const LH = 0.0105, layer = (y, r, i) => { const m = R.part(g, disc(Math.max(0.008, r), 0, LH, (a, b) => pick(SAND, hash(a * 3 + b * 11 + i * 5)), 0.0095), { outline: 0 }); m.position.y = y; return m; };
  const top = [], bot = []; for (let y = MID + 0.008, i = 0; y < MID + 0.66 * H; y += LH, i++) top.push({ y, r: rad((y - MID) / H) - 0.008, m: layer(y, rad((y - MID) / H) - 0.008, i) });
  for (let y = Y0 + 0.002, i = 0; y < MID - 0.05; y += LH, i++) bot.push({ y, r: rad((MID - y) / H) - 0.008, m: layer(y, rad((MID - y) / H) - 0.008, i + 40) });
  const cone = Array.from({ length: 6 }, (_, i) => layer(Y0, 0.07 * (1 - i / 6), 90 + i));
  const stream = R.part(g, [[0, 0, 0, 0.008, 1, 0.008, SAND[2]]], { outline: 0 }), grains = Array.from({ length: 16 }, (_, i) => R.part(g, [[0, 0, 0, 0.007, 0.007, 0.007, SAND[i % 4]]], { outline: 0 }));
  return { obj: g, set(o = {}) {
    if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this;
    const run = clamp(o.run ?? 0), f = o.f ?? 0, on = (o.stream ?? true) && run < 0.999;
    const lvTop = MID + 0.56 * H * (1 - run) ** 0.8; top.forEach((l) => { l.m.visible = l.y < lvTop; const near = clamp((l.y - (lvTop - 0.03)) / 0.03); l.m.scale.set(1 - 0.18 * near * clamp(run * 8), 1, 1 - 0.18 * near * clamp(run * 8)); });
    const lvBot = Y0 + 0.62 * H * run ** 0.85; bot.forEach((l) => { l.m.visible = l.y < lvBot; });
    const br = rad((MID - lvBot) / H) - 0.012, ck = clamp(run * 12); let peak = bot.filter((l) => l.m.visible).length * LH + Y0;
    cone.forEach((m, i) => { m.visible = ck > 0 && i < Math.ceil(6 * ck); m.position.y = peak + i * LH * 0.9; const s = br / 0.07 * 0.88; m.scale.set(s, 1, s); });
    peak += Math.ceil(6 * ck) * LH * 0.9;
    stream.visible = on; stream.position.y = peak; stream.scale.set(1 + 0.2 * Math.sin(f * 2.1), Math.max(0.001, MID + 0.012 - peak), 1);
    grains.forEach((m, i) => { m.visible = on; if (i < 10) { const k = (f * 0.085 + hash(i)) % 1; m.position.set(0.011 * (hash(i + 3 + Math.floor(f * 0.085 + hash(i))) - 0.5) * 2, lerp(MID, peak, k * k), 0.008 * (hash(i + 7) - 0.5)); } else { const k = (f * 0.11 + hash(i * 3)) % 1, a = hash(i * 5) * 6.28; m.position.set(Math.sin(a) * 0.035 * k, peak + 0.02 * Math.sin(Math.PI * k) - 0.012 * k, Math.cos(a) * 0.035 * k); } });
    return this;
  } };
}

// ---- rules board -------------------------------------------------------------------------------------------------------
const FONT = { R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'] };
/** 0.8 x 1.05 wooden board, solid cream face, title RULES, five lines of plain strokes, green ticks popping one by one. set({ pos = bottom centre, ry, s, ticks 0..5 (fraction = the next tick popping), show }). legs = metres of posts under it. */
export function rulesBoard(K, { light = null, legs = 0 } = {}) {
  const R = rig(K, light), g = new R.T.Group(), root = R.grp(g, 0, legs, 0); K.stage.add(g);
  const W = 0.8, H = 1.05, B = 0.06, wood = ['#8a5c34', '#7c502c', '#966538', '#714826'], frame = [];
  for (let i = 0; i < 16; i++) { const x = -W / 2 + (i + 0.5) * W / 16; frame.push([x, 0, 0, W / 16, B, 0.075, pick(wood, hash(i))], [x, H - B, 0, W / 16, B, 0.075, pick(wood, hash(i + 20))]); }
  for (let i = 0; i < 19; i++) { const h = (H - 2 * B) / 19; for (const s of [-1, 1]) frame.push([s * (W - B) / 2, B + i * h, 0, B, h, 0.075, pick(wood, hash(i + s * 7))]); }
  for (const x of [-1, 1]) for (const y of [0.018, H - 0.042]) frame.push([x * (W / 2 - 0.03), y, 0.04, 0.024, 0.024, 0.012, GOLD[0]]);
  R.part(root, frame, { outline: 0.008, depth: 0.03 });
  R.part(root, [[0, B, -0.008, W - 2 * B, H - 2 * B, 0.05, '#f7ecd0']], { outline: 0 });
  if (legs) for (const x of [-0.28, 0.28]) R.part(g, [[x, 0, -0.04, 0.06, legs + 0.15, 0.05, wood[1]]]);
  const Z = 0.022, u = 0.022, title = [];
  [...'RULES'].forEach((ch, i) => FONT[ch].forEach((row, r) => [...row].forEach((c, k) => { if (c === '1') title.push([-14.5 * u + (i * 6 + k + 0.5) * u, H - 0.105 - (r + 1) * u, Z, u, u, 0.012, '#3a2012']); })));
  title.push([0, H - 0.3, Z, 0.6, 0.014, 0.008, '#8a5c34']); R.part(root, title, { outline: 0 });
  const ticks = [];
  for (let i = 0; i < 5; i++) { const y = 0.63 - i * 0.122, L = [];
    L.push([-0.25, y + 0.028, Z, 0.072, 0.01, 0.008, '#6a4a30'], [-0.25, y - 0.034, Z, 0.072, 0.01, 0.008, '#6a4a30'], [-0.281, y - 0.024, Z, 0.01, 0.052, 0.008, '#6a4a30'], [-0.219, y - 0.024, Z, 0.01, 0.052, 0.008, '#6a4a30']);
    let x = -0.165; for (let k = 0; x < 0.24 + 0.06 * hash(i * 9); k++) { const w = Math.min(0.05 + 0.08 * hash(i * 5 + k), 0.31 - x); if (w < 0.02) break; L.push([x + w / 2, y - 0.012, Z, w, 0.024, 0.008, '#7a6450']); x += w + 0.026; }
    R.part(root, L, { outline: 0 });
    const t = R.grp(root, -0.245, y, Z + 0.016), cells = [[0, 2], [1, 1], [2, 0], [3, 1], [4, 2], [5, 3], [6, 4]], v = 0.017;
    R.part(t, cells.map(([a, b]) => [(a - 2.4) * v, (b - 1.2) * v, 0, v * 1.15, v * 1.8, 0.02, b > 2 ? '#4fce55' : '#2fae44']), { outline: 0.006, depth: 0.004 }); ticks.push(t); }
  return { obj: g, set(o = {}) { if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this; const n = o.ticks ?? 0; ticks.forEach((t, i) => { const k = clamp(n - i); t.visible = k > 0; t.scale.setScalar(Math.max(0.01, outBack(k, 3))); }); return this; } };
}

// ---- begging bowl ------------------------------------------------------------------------------------------------------
/** Empty clay begging bowl, 0.22 wide, 0.09 tall. set({ pos = base centre, ry, s, show }). */
export function bowl(K, { light = null } = {}) {
  const R = rig(K, light), g = new R.T.Group(); K.stage.add(g); const u = 0.0125, n = 18, ny = 7;
  const out = (y) => 0.11 * Math.sin(lerp(0.62, 1.55, y / (ny - 1))), v = voxels(u, [n, ny, n], [-n / 2 * u, 0, -n / 2 * u], (x, y, z) => { const d = Math.hypot(x - n / 2 + 0.5, z - n / 2 + 0.5) * u, r = out(y); if (d > r) return null; if (y > 0 && d < r - 0.021) return null;
    return y === ny - 1 ? '#d8945e' : y === 3 ? '#8a4a28' : d < r - 0.012 || y === 0 ? '#7c4426' : pick(['#b5693c', '#a96036', '#bd7244'], hash(x * 5 + y * 3 + z)); });
  R.part(g, v.L, { skip: v.skip, outline: 0.006, depth: 0.02 }); blobs(R.T)(g, 0.3, 0.3, 0.5);
  return { obj: g, set(o = {}) { place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show }); return this; } };
}

// ---- sand trickles -----------------------------------------------------------------------------------------------------
/** Thin streams of sand off ledges, with a small heap under each. set({ from = [[x, y, z], ...] ledge lip points (max `max`), ground = -0.8, f, k 0..1 flow (0 = dry), width 0.028, mound = true, show }). */
export function sandTrickle(K, { light = null, max = 8, seed = 3 } = {}) {
  const R = rig(K, light), g = new R.T.Group(); K.stage.add(g);
  const colGeo = R.geo([[0, -1, 0, 0.56, 1, 0.56, '#fff0bc'], [-0.39, -1, 0, 0.22, 1, 0.5, '#9a6a24'], [0.39, -1, 0, 0.22, 1, 0.5, '#9a6a24']], { outline: 0 }), grainGeo = ['#fff0bc', '#b8842c', '#f8d67c', '#a87426'].map((c) => R.geo([[0, 0, 0, 1, 1, 1, c]], { outline: 0 }));
  const heapList = []; for (let y = 0; y < 5; y++) { const r = 0.08 * (1 - y / 5.2), u = 0.016; for (let x = -5; x < 5; x++) for (let z = -5; z < 5; z++) if (Math.hypot(x + 0.5, z + 0.5) * u <= r) heapList.push([(x + 0.5) * u, y * 0.011, (z + 0.5) * u, u, 0.011, u, pick(SAND, hash(x * 7 + z * 3 + y))]); }
  const heapGeo = R.geo(heapList, { outline: 0.003 });
  const S = Array.from({ length: max }, () => ({ col: R.mesh(g, colGeo), heap: R.mesh(g, heapGeo, 0.02), lip: R.mesh(g, grainGeo[0]), grains: Array.from({ length: 22 }, (_, i) => R.mesh(g, grainGeo[i % 4])) }));
  return { obj: g, set(o = {}) { const { from = [], ground = G, f = 0, k = 1, width = 0.028, mound = true, show = true } = o; g.visible = show && k > 0;
    S.forEach((s, j) => { const p = from[j], on = !!p; s.col.visible = s.heap.visible = s.lip.visible = on; s.grains.forEach((m) => { m.visible = on; }); if (!on) return;
      const [x, y, z] = p, h = Math.max(0.02, y - ground), w = width * clamp(k) * (1 + 0.18 * Math.sin(f * 0.7 + j * 2.1));
      s.col.position.set(x, y, z); s.col.scale.set(w, h, w); s.lip.position.set(x, y - w / 2, z); s.lip.scale.set(w * 2, w, w);
      s.heap.visible = mound; s.heap.position.set(x, ground, z); s.heap.scale.setScalar((0.6 + 0.4 * hash(seed + j)) * lerp(0.4, 1, clamp(k)));
      s.grains.forEach((m, i) => { const sp = 1.15 / Math.sqrt(h), ph = f * sp / FPS * 1.6 + hash(seed + i * 3 + j * 31), t = ph % 1, c = Math.floor(ph), d = w * (0.3 + 1.1 * t);
        m.position.set(x + (hash(i + c * 7 + j) - 0.5) * 2 * d, y - h * t * t, z + (hash(i * 5 + c + j) - 0.5) * 2 * d); m.scale.setScalar(w * (0.35 + 0.4 * hash(i + j))); }); });
    return this; } };
}
