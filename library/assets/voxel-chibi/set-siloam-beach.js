// @reel fell-in-the-dark
// set-siloam-beach.js: a sunny beach with a big sandcastle two children tunnel through from both sides (spot `sandBeach`). Contract D of reels/fell-in-the-dark/treatment.md.
//   Voxel sand, shells, driftwood, dune grass, moving sea and foam, headlands, blue sky. Nothing modern.
// Proof: reels/_fitd_mouth_proof. Light + voxel kit: set-siloam-core.js. Registered in set-fjallbacka.js (ROOMS.sandBeach) and acting.mjs.
// USE (perf):  export const SET = 'fjallbacka', SPOT = 'sandBeach';
//   import { BEACH, BEACH_CAM, beachMood } from '../../../library/assets/voxel-chibi/set-siloam-beach.js';
//   export const mood = (f) => beachMood({ cut, gap });     spread these keys on last: moodMix() drops them.
//     cut 0|1    1 = the front half of the castle is away: you see the little tunnel (floor 0.04, roof 0.28) from the side, a sand wall in its middle
//     gap 0..1   that wall crumbles from the centre outward (1 = open, fingers can meet at BEACH.meet); crumbs fall while 0 < gap < 1
// Cameras: az -30..30. This file touches no browser global at top level (perf modules import it in node).
import { G, clamp, lerp, ss, hash, pick, vn, registerLamps, rigOf, coreKit } from './set-siloam-core.js';

/** marks, chibi metres, ground = height 0. kidA / kidB = ground points left and right of the castle (turn them inward). tunnel: floor, roof, half depth,
 *  left / right = its two mouths, meet = where the fingers touch (on the cut plane z 0; hands in a cut shot go at z about -0.05). */
export const BEACH = {
  castle: { w: 1.05, h: 0.75 }, kidA: [-0.8, G, 0.05], kidB: [0.8, G, 0.05],
  tunnel: { floor: 0.04, roof: 0.28, halfZ: 0.13, left: [-0.525, G + 0.15, 0], right: [0.525, G + 0.15, 0] }, meet: [0, G + 0.15, -0.05],
};
const camL = (pos, look, fov) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll: 0 });
/** cameras proven in reels/_fitd_mouth_proof */
export const BEACH_CAM = {
  two: camL([0.014, 1.4, 5.0], [0.0, 0.34, 0.0], 42),
  cut: camL([0.012, 0.9, 3.6], [0.0, 0.13, 0.0], 32),
};
export const BEACH_SPOT = { at: [-110, 150, -100], yaw: 40, k: 1.7, ok: [-30, 30], room: 'sandBeach' };
export const BEACH_MOODS = {
  sandBeach: { gain: '#fffaf0', lift: '#010203', sat: 1.16, exposure: 1.0, vig: 0.17, hour: 11.0, fjGain: '#fffaf2', fjExposure: 1.0, card: [1.0, 0.96, 0.9], fog: '#cfe6f4', cut: 0, gap: 0 },
};
export const beachMood = (o = {}) => ({ ...BEACH_MOODS.sandBeach, ...o });

registerLamps({ sandBeach: [[0, 1, 0, 0.1, [0, 0, 0], 'none']] });

export function sandBeachSets({ THREE, tools }) {
  const { kit, boulder, radialT } = coreKit(THREE), unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };

  function makeSandBeach(grp) {
    const room = 'sandBeach', { canvasTex } = tools(grp), R = rigOf(room), V = kit(grp, room), F = kit(grp, room), rt = radialT(canvasTex);
    const SAND = ['#e2c084', '#dab87c', '#e8c890', '#d2ae72', '#dfbc80'], WET = ['#a98a5c', '#9f8154', '#b39464'], CASTLE = ['#d9ae68', '#d2a660', '#e0b770', '#c99d58'], DAMP = ['#b98c4e', '#c29657', '#ad8146'];
    const STONE = ['#a59c8e', '#b4ab9c', '#8f877b'], GRASS = ['#8ea050', '#a4b060', '#7a8c44', '#c0bc72'], WOOD = ['#a78a68', '#b89c7a', '#95785a'];

    // ---- sky, sun, block clouds
    { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#1f66c6'], [0.3, '#3b8ada'], [0.43, '#6fb2ea'], [0.48, '#b4dbf2'], [0.5, '#def0f4'], [0.53, '#8cc4d0'], [1, '#4a94a8']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const d = new THREE.Mesh(new THREE.SphereGeometry(62, 40, 28), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); d.position.y = G; d.renderOrder = -10; grp.add(d); }
    { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, color: '#fff2c0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.9 })); s.position.set(-13, G + 11, -48); s.scale.set(10, 10, 1); s.renderOrder = -9; grp.add(s); }
    const CL = kit(grp, null);
    for (const [ad, y, s] of [[-22, 6.0, 1.1], [3, 9.5, 1.3], [19, 4.6, 0.8], [-38, 11, 1.2], [34, 9, 1.0], [-8, 3.4, 0.6], [48, 6, 0.9], [-52, 5, 0.9]]) { const a = ad * Math.PI / 180, ox = Math.sin(a) * 50, oz = -Math.cos(a) * 50; for (let j = 0; j < 9; j++) { const u = (j - 4) / 4.5, e = 1 - u * u, w = (1.4 + 1.2 * hash(ad + j * 1.7)) * s, x = ox + u * 4.6 * s * Math.cos(a), z = oz + u * 4.6 * s * Math.sin(a); CL.add('#dbeaf6', x, y - 0.22 * s, z, w * 0.94, 0.28 * s, 1.0 * s); CL.add('#fbfbf7', x, y, z, w, (0.4 + 0.55 * e) * s, 1.1 * s); if (hash(ad + j * 2.9) < 0.3 + 0.55 * e) CL.add('#ffffff', x, y + (0.4 + 0.55 * e) * s, z, w * 0.6, (0.3 + 0.35 * e) * s, 0.9 * s); } }
    CL.done();

    // ---- sand: fine tiles round the castle (ripples), coarser beyond, wet towards the water
    const shore = (x) => -3.3 + 0.25 * Math.sin(x * 0.7 + 1) + 0.12 * Math.sin(x * 1.9);
    const hgt = (x, z) => 0.007 * Math.sin(z * 11 + 1.7 * Math.sin(x * 1.4)) * ss(0.5, 0.9, Math.hypot(x * 0.8, z)) + 0.05 * ss(2.2, 4.5, Math.abs(x)) * vn(x * 0.9, z * 0.9, 3) - 0.12 * ss(1.4, -0.2, z - shore(x));
    const tile = (x, z, s) => { const j = hash(x * 4.7 + z * 9.1), d = z - shore(x), moat = Math.hypot(x / 0.72, z / 0.56), pal = d < 0.45 + 0.2 * hash(x * 2) ? WET : SAND, m = (0.93 + 0.12 * hash(j * 31)) * (1 + 0.035 * Math.sin(z * 11 + 1.7 * Math.sin(x * 1.4))) * (moat < 1 ? 0.84 + 0.14 * moat : 1); V.add(pick(pal, vn(x * 2.1, z * 2.1, 5) * 0.6 + 0.4 * j), x, -0.5, z, s + 0.0006, 0.5 + hgt(x, z) + 0.006 * (j - 0.5), s + 0.0006, 0, m); };
    for (let x = -1.8; x < 1.79; x += 0.075) for (let z = -1.2; z < 1.79; z += 0.075) tile(x + 0.0375, z + 0.0375, 0.075);
    for (let x = -5.4; x < 5.39; x += 0.18) for (let z = -3.9; z < 6.3; z += 0.18) if (!(x > -1.85 && x < 1.75 && z > -1.25 && z < 1.75) && z > shore(x) - 0.3) tile(x + 0.09, z + 0.09, 0.18);
    for (let x = -14; x < 14; x += 0.6) for (let z = -3.6; z < 9; z += 0.6) if ((Math.abs(x + 0.3) > 5.4 || z > 6.2) && z > shore(x)) tile(x + 0.3, z + 0.3, 0.6);
    // heaps dug out of the tunnel, shells, pebbles, a starfish, driftwood, twigs
    for (const [x, z, r] of [[-0.62, 0.42, 0.13], [0.66, 0.4, 0.11], [-0.5, -0.5, 0.09], [0.5, 0.56, 0.07]]) boulder(V, x, 0, z, r, r * 0.55, r * 0.8, 0.028, x * 31, SAND, 0.2);
    for (let i = 0; i < 520; i++) { const x = -4 + 8 * hash(i * 1.31), z = -2.6 + 7.4 * hash(i * 2.71), s = 0.012 + 0.035 * hash(i * 5.3) ** 3; if (Math.hypot(x / 0.65, z / 0.5) < 1) continue; V.add(pick(hash(i * 3.3) < 0.3 ? ['#f7ead8', '#efd0c0', '#fdf4e6'] : STONE, hash(i * 7.1)), x, hgt(x, z) - 0.004, z, s * 1.3, s * 0.6, s, hash(i) * 6, 0.95); }
    const shell = (x, z, s, a) => { for (let i = -3; i <= 3; i++) { const q = a + i * 0.3; V.add(i % 2 ? '#f4c9b4' : '#fbe8da', x + Math.sin(q) * 0.028 * s, hgt(x, z), z + Math.cos(q) * 0.028 * s, 0.014 * s, 0.016 * s - 0.001 * Math.abs(i), 0.055 * s, q); } };
    for (const [x, z, s, a] of [[-0.33, 0.55, 1.2, 0.4], [0.27, 0.66, 0.9, -0.7], [-1.05, 0.7, 1.4, 1.1], [1.02, 0.95, 1.1, -0.2], [0.05, 1.4, 1.3, 0.2], [-0.7, 1.9, 1.5, -0.9], [0.9, -0.7, 1.0, 0.8]]) shell(x, z, s, a);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.3; for (let i = 0; i < 4; i++) V.add(['#e0703a', '#ee8448'][i % 2], 0.42 + Math.sin(a) * i * 0.022, 0.001, 0.92 + Math.cos(a) * i * 0.022, 0.032 - 0.005 * i, 0.022 - 0.004 * i, 0.032 - 0.005 * i, a); }
    for (let i = 0; i < 22; i++) { const u = i / 21, r = 0.11 - 0.04 * u; V.add(pick(WOOD, hash(i * 2.3)), -1.75 + 1.1 * u, -0.005, -0.85 - 0.2 * u + 0.02 * Math.sin(i), 0.058, r * 0.7, r, 0.18, 0.95 + 0.1 * hash(i)); }
    for (let i = 0; i < 6; i++) V.add(WOOD[2], -1.33 + 0.018 * i, 0.04 + 0.028 * i, -0.93, 0.032 - 0.003 * i, 0.04, 0.032 - 0.003 * i);
    for (let i = 0; i < 16; i++) { const u = i / 15; V.add(pick(WOOD, hash(i * 3.3)), 0.12 + 0.62 * u, -0.006, 2.05 - 0.42 * u + 0.012 * Math.sin(i * 1.7), 0.052, 0.058 - 0.022 * u, 0.07 - 0.024 * u, 0.6, 0.95 + 0.12 * hash(i)); } V.add(WOOD[1], 0.5, 0.03, 1.79, 0.022, 0.085, 0.022);
    shell(-0.38, 1.55, 1.7, 0.6); shell(-0.1, 2.35, 1.4, -0.4); shell(0.62, 0.62, 1.0, 0.9); shell(-0.6, 0.55, 0.9, -1.2);
    // rocks and dune grass framing the sides
    for (const [x, z, r] of [[-1.85, -0.6, 0.3], [-2.2, -0.2, 0.2], [1.95, -0.9, 0.36], [2.3, -0.45, 0.2], [-2.8, -2.4, 0.45], [2.9, -2.9, 0.5], [-1.6, -3.5, 0.32], [1.3, -3.9, 0.26], [-3.6, 1.0, 0.4], [3.4, 1.4, 0.36]]) boulder(V, x, -0.08, z, r, r * 0.9, r * 0.8, r > 0.3 ? 0.075 : 0.055, x * 7 + z, STONE, 0.3);
    const sways = [], clump = (x, z, h, n, r, sd) => { const g = new THREE.Group(); g.position.set(x, G + hgt(x, z) - 0.01, z); grp.add(g); const K = kit(g, room);
      for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, q = r * Math.sqrt((i + 0.3) / n), h1 = h * (0.45 + 0.55 * hash(sd + i * 1.7)), lx = Math.sin(a) * h1 * 0.34, lz = Math.cos(a) * h1 * 0.2, c = pick(GRASS, hash(sd + i * 5.9)); for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6; K.add(c, Math.sin(a) * q + lx * u * u, -G + h1 * k / 6, Math.cos(a) * q + lz * u * u, 0.02 - 0.0022 * k, h1 / 6 + 0.006, 0.02 - 0.0022 * k); } } K.done(); sways.push([g, sd]); };
    for (const [x, z, h, n, r] of [[-1.45, 0.3, 0.4, 34, 0.2], [1.5, 0.15, 0.44, 34, 0.2], [-1.75, 1.3, 0.5, 40, 0.26], [1.8, 1.5, 0.46, 34, 0.24], [-2.4, -1.4, 0.6, 30, 0.3], [2.5, -1.7, 0.55, 30, 0.3], [-0.9, 1.75, 0.3, 30, 0.17], [0.95, 2.05, 0.3, 28, 0.17], [-0.95, 3.0, 0.36, 26, 0.18], [1.1, 3.2, 0.4, 26, 0.2]]) clump(x, z, h, n, r, x * 5.3 + z);

    // ---- headlands and a far island (nothing built on them)
    const head = (cx, cz, rx, h, sd) => { for (let x = -rx; x < rx; x += 1.1) for (let d = 0; d < 3; d++) { const e = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)), hh = h * e * (0.55 + 0.45 * vn(x * 0.35 + sd, d, 2)) * (0.6 + 0.2 * d), n = Math.round(hh / 0.45); for (let i = 0; i < n; i++) F.add(pick(i >= n - 2 ? ['#7f9c5c', '#8dab66', '#728f52'] : ['#c9b48a', '#bfa87e', '#d4c098'], hash(x * 3 + i * 7 + d + sd)), cx + x, -0.3 + i * 0.45, cz - d * 1.1, 1.14, 0.46, 1.3, 0, 0.88 + 0.16 * i / Math.max(1, n)); } };
    head(-15, -27, 9, 5.4, 1); head(16, -34, 10, 4.6, 7); head(-2, -52, 7, 2.2, 3);
    V.done(); F.done();

    // ---- the sandcastle: a voxel solid with a tunnel along x; front half can be taken away
    const S = 0.021, T = BEACH.tunnel;
    const tunnel = (x, y, z) => Math.abs(x) < 0.6 && Math.abs(z) < T.halfZ && y > T.floor + 0.012 * vn(x * 17, 2, 82) && y < T.roof - 0.06 * (z / T.halfZ) ** 4 - 0.03 * vn(x * 12, 3, 81) - 0.035 * ss(0.3, 0.5, Math.abs(x));
    const cyl = (x, z, cx, cz, r) => Math.hypot(x - cx, z - cz) < r, merlon = (x, z, cx, cz, n) => Math.floor((Math.atan2(z - cz, x - cx) / 6.283 + 0.5) * n + 0.25) % 2 === 0;
    const solid = (x, y, z) => {
      if (y < 0) return false;
      if (y < 0.34) { const u = y / 0.34, hx = 0.525 - 0.055 * u * u, hz = 0.33 - 0.075 * u * u; if ((x / hx) ** 6 + (z / hz) ** 6 < 1) return true; }
      for (const s of [-1, 1]) { const cx = s * 0.36; if (y < 0.55 - 0.01 && cyl(x, z, cx, 0.02, 0.112 - 0.018 * (y / 0.55))) return true; if (y >= 0.54 && y < 0.6 && cyl(x, z, cx, 0.02, 0.115) && !cyl(x, z, cx, 0.02, 0.06) && merlon(x, z, cx, 0.02, 10)) return true; }
      if (y < 0.66 && cyl(x, z, 0, -0.04, 0.16 - 0.025 * (y / 0.66))) return true;
      if (y >= 0.66 && y < 0.72 && cyl(x, z, 0, -0.04, 0.155) && !cyl(x, z, 0, -0.04, 0.095) && merlon(x, z, 0, -0.04, 12)) return true;
      if (y >= 0.34 && y < 0.43 && Math.abs(x) < 0.34 && Math.abs(Math.abs(z) - 0.16) < 0.04) return y < 0.4 || Math.floor((x + 1) / 0.05) % 2 === 0;
      return false; };
    const dark = (x, y, z) => { if (z < 0) return false; const door = Math.abs(x) < 0.04 && y > 0.34 && y < 0.45 - 6 * x * x && z > 0.06, win = (cx, cy) => Math.abs(x - cx) < 0.018 && Math.abs(y - cy) < 0.03; return door || win(-0.36, 0.45) || win(0.36, 0.45) || win(0, 0.54); };
    const FRONT = [], BACK = [], SEC = [], WALLC = [], nx = Math.ceil(0.56 / S), ny = Math.ceil(0.74 / S), nz = Math.ceil(0.36 / S);
    for (let i = -nx; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = -nz; k < nz; k++) {
      const x = (i + 0.5) * S, y = (j + 0.5) * S, z = (k + 0.5) * S, h = hash(i * 7.31 + j * 57.7 + k * 13.9);
      if (!solid(x, y, z) || tunnel(x, y, z)) continue;
      const open = (a, b, c) => !solid(a, b, c) || tunnel(a, b, c), inTun = tunnel(x - S, y, z) || tunnel(x + S, y, z) || tunnel(x, y - S, z) || tunnel(x, y + S, z) || tunnel(x, y, z - S) || tunnel(x, y, z + S);
      const surf = open(x - S, y, z) || open(x + S, y, z) || (j > 0 && open(x, y - S, z)) || open(x, y + S, z) || open(x, y, z - S) || open(x, y, z + S);
      const m = (0.92 + 0.14 * h) * (dark(x, y, z) ? 0.42 : 1) * (0.84 + 0.24 * ss(0, 0.62, y)), cube = [pick(CASTLE, h), x, y, z, inTun ? m * (0.2 + 0.24 * ss(0.05, 0.5, Math.abs(x))) : m];
      if (surf) (z > 0 ? FRONT : BACK).push(cube);
      if (z < 0 && z > -S) { const rim = tunnel(x, y - S * 1.8, z) || tunnel(x, y + S * 1.8, z), edge = open(x - S * 1.6, y, z) || open(x + S * 1.6, y, z) || open(x, y + S * 1.6, z), pebble = hash(i * 3.7 + j * 11.1) > 0.965; SEC.push([pebble ? (h > 0.5 ? '#efdcae' : '#8a6436') : pick(DAMP, vn(x * 9, y * 26, 8) * 0.75 + 0.25 * h), x, y, z + 0.002, edge || rim ? 1.42 : (0.86 + 0.2 * h) * (0.9 + 0.2 * vn(x * 3, y * 9, 9))]); }
    }
    const inst = (L, s) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), V.mesh.material, L.length), sh = new Float32Array(L.length).fill(1), M = new THREE.Matrix4(), c = new THREE.Color();
      L.forEach(([t, x, y, z, m], i) => { M.makeScale(s - 0.0002, s - 0.0002, s - 0.0002); M.setPosition(x, G + y, z); im.setMatrixAt(i, M); im.setColorAt(i, c.set(t).multiplyScalar(m)); }); im.geometry.setAttribute('aS', new THREE.InstancedBufferAttribute(sh, 1)); im.frustumCulled = false; grp.add(im); return im; };
    const front = inst(FRONT, S), back = inst(BACK, S), sec = inst(SEC, S);
    // the wall in the middle of the tunnel: small clods that drop away from the centre out
    const W = 0.017;
    for (let i = -4; i < 4; i++) for (let j = 0; j < 14; j++) for (let k = 0; k < 7; k++) { const x = (i + 0.5) * W, y = T.floor + (j + 0.5) * W, z = -(k + 0.5) * W; if (y > T.roof - 0.06 * (z / T.halfZ) ** 4 + 0.004 || Math.abs(x) > 0.036 + 0.05 * vn(j * 0.55, k * 0.6, 71) + 0.024 * ss(0.06, 0, y - T.floor)) continue; const h = hash(i * 5.3 + j * 11.7 + k * 3.9); WALLC.push([pick(CASTLE, h), x, y, z - (k ? 0 : 0.016 * hash(i * 9 + j * 2)), 1.0 + 0.3 * h]); }
    const wall = inst(WALLC, W), WD = WALLC.map(([, x, y]) => clamp(Math.hypot(x / 0.09, (y - 0.155) / 0.13) * 0.8 + 0.18 * hash(x * 91 + y * 57), 0.02, 0.98));
    const NC = 44, crumb = inst(Array.from({ length: NC }, (_, i) => [pick(CASTLE, hash(i)), 0, 0, 0, 1.1]), 0.014), CM = new THREE.Matrix4();
    // the sand that came off the front, lying either side of the opening (only when cut)
    const RUB = []; for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, x = s * (0.3 + 0.32 * hash(i * 1.9) ** 1.3), z = 0.05 + 0.4 * hash(i * 2.7), y = 0.012 + 0.07 * hash(i * 4.1) * Math.max(0, 1 - ((Math.abs(x) - 0.46) / 0.17) ** 2 - ((z - 0.18) / 0.3) ** 2); RUB.push([pick(CASTLE, hash(i)), x, y, z, 0.95 + 0.2 * hash(i * 3)]); }
    const rubble = inst(RUB, 0.025);
    // twig flag on the keep: a forked stick with three broad leaves, no paper
    const flag = new THREE.Group(); flag.position.set(0, G + 0.64, -0.04); grp.add(flag); { const K = kit(flag, room); for (let i = 0; i < 9; i++) K.add('#7a5a38', 0.004 * Math.sin(i), -G + i * 0.028, 0, 0.016, 0.03, 0.016); K.add('#7a5a38', 0.028, -G + 0.17, 0, 0.05, 0.012, 0.012); for (const [x, y, w, h] of [[0.055, 0.215, 0.085, 0.04], [0.07, 0.18, 0.075, 0.032], [0.045, 0.25, 0.055, 0.022]]) K.add('#6f9a3c', x, -G + y - 0.02, 0, w, h, 0.01); K.done(); }
    // contact shadow under the castle
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#7a4a18', transparent: true, depthWrite: false, opacity: 0.55, fog: false })); m.position.set(0.06, G + 0.02, 0.02); m.renderOrder = 1; grp.add(m); }

    // ---- the sea: tiles whose colour deepens with distance, rolling foam lines, glints
    const W2 = kit(grp, null), SEA = [['#4fc4c0', '#5ccbc4', '#48bcbc'], ['#2aa4b8', '#33adbc', '#259cb4'], ['#1f7fae', '#2688b4', '#1b76a6'], ['#2a72a8', '#3380b0', '#27689e']];
    const water = (z0, z1, w, d) => { for (let z = z0, r = 0; z > z1; z -= d, r++) { const X = Math.min(44, 7 + -z * 1.5); for (let x = -X + (r % 2) * w / 2; x < X; x += w) if (z < shore(x) + 0.1) { const u = clamp((-z - 3.3) / 14), n = Math.floor(u * 3 + 0.8 * vn(x * 0.5, z * 1.7, 9)); W2.add(pick(SEA[Math.min(3, n)], hash(x * 3.1 + z * 7.7)), x, -0.19 + 0.02 * vn(x * 1.3, z * 2.1, 10), z, w - 0.004, 0.1, d - 0.002); } } };
    water(-2.8, -8, 0.3, 0.14); water(-8, -18, 0.8, 0.34); water(-18, -34, 1.6, 0.8); water(-34, -58, 3.0, 1.8); W2.done();
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(130, 62).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2a78a8', fog: false })); bed.position.set(0, G - 0.2, -35); grp.add(bed);
    const basic = (hex, o) => new THREE.MeshBasicMaterial({ color: hex, fog: false, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
    const FX = []; for (let x = -9; x < 9; x += 0.11) for (let r = 0; r < 3; r++) if (hash(x * 9.1 + r * 4) < [0.92, 0.6, 0.4][r]) FX.push([x, r, 0.09 + 0.07 * hash(x * 3.3 + r)]);
    const foam = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basic('#f6fdfa', 1), FX.length); foam.frustumCulled = false; grp.add(foam);
    const NG = 260, glint = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basic('#ffffff', 0.85), NG); glint.frustumCulled = false; grp.add(glint);
    // far gulls
    const birds = [[-6, 3.4, -22, 0.7, 0.4], [-4.4, 4.0, -24, 0.55, 1.9], [5, 3.0, -20, 0.6, 3.3]].map(([x, y, z, s, p]) => { const g = new THREE.Group(), m = basic('#ffffff', 1), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s), m); b.position.set(q * (0.1 + 0.18 * i) * s, (i === 1 ? 0.05 : 0.02 * i) * s, 0); o.add(b); } g.add(o); return o; }); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12 * s, 0.1 * s, 0.4 * s), m)); grp.add(g); return { g, w, x, y, z, p }; });

    const inv = new THREE.Matrix4(), M4 = new THREE.Matrix4();
    return { frame(k2, n, M, t) {
      const cut = (M.cut ?? 0) > 0.5, gap = clamp(M.gap ?? 0), u = R.u;
      u.uAmb.value = [0.54, 0.57, 0.66]; u.uSun.value = [0.56, 0.47, 0.29]; u.uBnc.value = [0.2, 0.15, 0.08]; u.uMd.value = unit([-0.5, 0.66, 0.5]);
      u.uL.value = R.lamps.flatMap(([x, y, z, r]) => [x, G + y, z, r]); u.uC.value = R.lamps.flatMap(() => [0, 0, 0]);
      grp.updateWorldMatrix(true, false); u.uInv.value = inv.copy(grp.matrixWorld).invert().toArray();
      front.visible = !cut; sec.visible = cut; rubble.visible = cut; wall.visible = cut || gap < 1; void back;
      WALLC.forEach(([, x, y, z], i) => { const on = gap < WD[i]; M4.makeScale(on ? W - 0.001 : 1e-5, on ? W - 0.001 : 1e-5, on ? W - 0.001 : 1e-5); M4.setPosition(x, G + y, z); wall.setMatrixAt(i, M4); }); wall.instanceMatrix.needsUpdate = true;
      // crumbs: a heap grows on the tunnel floor, loose grains fall while the gap is opening
      for (let i = 0; i < NC; i++) { const heap = i < 26, a = heap ? ss(i / 40, i / 40 + 0.25, gap) : (gap > 0.02 && gap < 0.98 ? 1 : 0), v = (hash(i * 2.3) + t * 1.7) % 1;
        const x = heap ? (hash(i * 1.7) - 0.5) * (0.1 + 0.1 * gap) : (hash(i * 4.1) - 0.5) * 0.11, y = heap ? T.floor + 0.006 + 0.018 * hash(i * 3.9) * (1 - Math.abs(x) * 8) : lerp(0.2, T.floor, v * v), z = -0.012 - 0.09 * hash(i * 5.3) + (heap ? 0 : 0.02);
        M4.makeScale(a * 0.014 + 1e-5, a * 0.012 + 1e-5, a * 0.014 + 1e-5); M4.setPosition(x, G + y, z); crumb.setMatrixAt(i, M4); } crumb.instanceMatrix.needsUpdate = true; crumb.visible = gap > 0.001;
      FX.forEach(([x, r, w], i) => { const z = shore(x) - 0.02 - r * 0.62 + (r ? (t * 0.16 + r * 0.31) % 0.4 : 0.14 * Math.sin(t * 1.1 + x * 0.4)) + 0.04 * Math.sin(x * 4.3 + r); M4.makeScale(w, 0.014 + 0.02 * (r ? 1 : 0), 0.06 + 0.03 * hash(i * 1.3)); M4.setPosition(x, G - (r ? 0.075 : 0.085), z); foam.setMatrixAt(i, M4); }); foam.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NG; i++) { const q = hash(i * 1.7), z = -4.4 - 26 * q * q, x = (hash(i * 3.3) - 0.5) * (8 - z * 1.6), a = Math.max(0, Math.sin(t * (1.2 + 1.5 * hash(i * 6.3)) + hash(i * 8.9) * 6.283)) ** 2; M4.makeScale((0.08 + 0.1 * hash(i * 5.1)) * (1 - z * 0.05) * a + 1e-5, 0.004, 0.02 * (1 - z * 0.08)); M4.setPosition(x, G - 0.06, z); glint.setMatrixAt(i, M4); } glint.instanceMatrix.needsUpdate = true;
      for (const [g, sd] of sways) g.rotation.z = 0.045 * Math.sin(t * 1.3 + sd) + 0.02 * Math.sin(t * 3.1 + sd * 2);
      flag.rotation.z = 0.05 * Math.sin(t * 2.1); flag.rotation.y = 0.25 * Math.sin(t * 1.3);
      for (const b of birds) { b.g.position.set(b.x + 1.2 * Math.sin(t * 0.2 + b.p), G + b.y + 0.25 * Math.sin(t * 0.5 + b.p), b.z); b.g.rotation.y = 1.2 + 0.4 * Math.sin(t * 0.16 + b.p); const f = 0.35 * Math.sin(t * 5 + b.p * 3); b.w[0].rotation.z = -f - 0.15; b.w[1].rotation.z = f + 0.15; }
    } };
  }
  return { makeSandBeach };
}
