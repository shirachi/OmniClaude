// @reel fell-in-the-dark
// set-siloamcut.js: the hill sliced open (Geometry B of reels/fell-in-the-dark/treatment.md): a tunnel slot through pale layered rock, two teams digging,
// a city wall walk with the king above, Jerusalem, hills, morning sky. Proof: reels/_fitd_cut_proof. Imports only set-siloam-core.js.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'siloamCut';
//   import { SILOAMCUT, cutMood } from '../../../library/assets/voxel-chibi/set-siloamcut.js';
//   export const mood = (f) => cutMood({ dig: 0.2 })      keys (all 0..1): cover, letters, dig, plug, flood, lamps.
//     cover 1 = blue-dark tunnel wall over the whole frame, gold letters in the middle; it goes block by block from the letters outward and uncovers the sunlit hill (0.5 = teams just showing).
//     dig 0 = 2.6 m of rock between the teams, 1 = 0.5 m.   plug 1 = that rock is there, 0 = burst away (blocks fly from the centre).
//     flood = water front running left to right with foam, 1 = steady water, 0.2 high (opaque: it cuts the legs).   lamps = the oil lamps.
//     moodMix() drops these keys: build the mood with cutMood() every frame.
//   export const poses = (f) => { const m = SILOAMCUT.marks(dig); return { l1: { pos: m.l1, yaw: 90 }, ..., r1: { pos: m.r1, yaw: -90 }, king: { pos: SILOAMCUT.king } } }
//   export const cam = (f) => SILOAMCUT.cam('wide')       letters | wide | close | burst | king, cam(name, az) with az -12..12; SILOAMCUT.mix(camA, camB, k) to move.
//   SILOAMCUT.floodFront(flood) = x of the water front.   SILOAMCUT.plugWidth(dig).
//   KING: pose him only for cams 'wide' and 'king'; in 'close' and 'burst' the top of the frame would cut him. Stills: reels/_fitd_cut_proof/renders/keyframes3d/s01..s07_0015.jpg
// SIZES: chibi metres, floor y = -0.8; heights are over the floor. Slot 0..1.15, z -0.6..0.45. Rock -5..2.05. Camera az 0 looks toward -z.
import { G, WATER, ROCKD, clamp, lerp, ss, hash, pick, vn, registerLamps, rigOf, coreKit, drawMarks } from './set-siloam-core.js';

const ROOF = 1.15, FRONT = 0.45, BACK = -0.6, TOP = 2.05, KING = [0.35, G + TOP, 0.1], LET = { x: 0, h: 0.62, w: 0.95, hh: 0.6 };
const plugWidth = (dig = 0) => lerp(2.6, 0.5, clamp(dig));
const marks = (dig = 0) => { const e = plugWidth(dig) / 2; return { l1: [-(e + 0.3), G, 0.14], l2: [-(e + 0.76), G, -0.14], r1: [e + 0.3, G, 0.14], r2: [e + 0.76, G, -0.14] }; };
const lampAt = (dig = 0) => { const x = plugWidth(dig) / 2 + 1.06; return [[-x, 0.36, 0.2], [x, 0.36, 0.2]]; };
const floodFront = (flood = 0) => lerp(-3.1, 3.4, clamp(flood));

/** camera: centre = look point [x, height], width = metres across the portrait frame at the slot, fov vertical, tilt = camera height over the look point */
const camAt = (x, y, width, fov, tilt, az = 0) => { const d = (width * 16 / 9) / (2 * Math.tan(fov * Math.PI / 360)), a = az * Math.PI / 180; return { pos: [x + d * Math.sin(a), G + y + tilt, FRONT + d * Math.cos(a)], look: [x, G + y, FRONT], fov, roll: 0 }; };
const CAMS = {
  letters: [0, 0.3, 1.55, 32, 0.15],   // gold letters on the cover, square on (start of s13)
  wide: [0, 0.22, 5.0, 30, 1.3],       // both teams, king, city, sky
  close: [0, 0.1, 2.6, 30, 0.5],       // dig 1: two leaders and the 0.5 m of rock
  burst: [0, 0.14, 2.75, 30, 0.4],     // the breakthrough
  king: [0.1, 0.36, 3.7, 30, 0.9],     // king on the wall and the water under him
};
export const SILOAMCUT = {
  floor: G, roof: ROOF, front: FRONT, back: BACK, water: WATER, top: TOP, king: KING,
  letters: { at: [LET.x, G + LET.h, FRONT + 0.066], w: LET.w, h: LET.hh },
  plugWidth, marks, lamps: lampAt, floodFront,
  cam: (name, az = 0) => { const [x, y, w, fov, tilt] = CAMS[name]; return camAt(x, y, w, fov, tilt, clamp(az, -12, 12)); },
  mix: (a, b, k) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], k)), look: a.look.map((v, i) => lerp(v, b.look[i], k)), fov: lerp(a.fov, b.fov, k), roll: 0 }),
};
export const SILOAMCUT_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-12, 12], room: 'siloamCut' };
export const SILOAMCUT_MOODS = {
  siloamCut: { gain: '#fff8ea', lift: '#020200', sat: 1.1, exposure: 1.0, vig: 0.2, hour: 11.4, fjGain: '#fffdf6', fjExposure: 1.0, card: [1.0, 0.92, 0.8], fog: '#cfe2f2', cover: 0, letters: 1, dig: 0, plug: 1, flood: 0, lamps: 1 },
};
export const cutMood = (o = {}) => ({ ...SILOAMCUT_MOODS.siloamCut, ...o });

// siloamCut = the sunlit face, cover and city; siloamCutIn = inside the slot (cool shade, warm lamps)
registerLamps({
  siloamCut: [[0, 1, 0, 1, [0, 0, 0], 'none']],
  siloamCutCov: [[0, LET.h, 1.0, 1.9, [1.0, 0.62, 0.2], 'letters']],
  siloamCutIn: [[-2.3, 0.55, 0.25, 1.75, [1.75, 0.92, 0.32], 'left'], [2.3, 0.55, 0.25, 1.75, [1.75, 0.92, 0.32], 'right'], [0, 0.6, 0.2, 1.7, [1.5, 1.0, 0.45], 'mid']],
});

// ---- rock colour: strata as a function of (x, height), shared by the face and the cover so a closed cover has no seam
const STRATA = [[0.34, ['#dcc597', '#d4bc8c', '#e2cda2']], [0.22, ['#f0e2c0', '#eadab5', '#f4e8ca']], [0.07, ['#b9a078', '#c0a880']], [0.4, ['#e6d2a8', '#dfc99d', '#ecdab2']], [0.26, ['#c9a470', '#be9963', '#d2ae7a']], [0.3, ['#eee0c2', '#e6d6b4', '#f3e7cc']], [0.06, ['#ad9570', '#b69e78']], [0.36, ['#d3b082', '#c8a475', '#dcbb8e']], [0.2, ['#c9b99a', '#bfae8f', '#d3c4a6']]];
const PERIOD = STRATA.reduce((s, [t]) => s + t, 0);
const stratum = (x, y) => { let q = ((y + 0.11 * Math.sin(x * 0.8 + 0.7) + 0.04 * Math.sin(x * 2.4) - 0.045 * x + 20 * PERIOD + 0.5) % PERIOD); for (let i = 0; i < STRATA.length; i++) { if ((q -= STRATA[i][0]) < 0) return i; } return 0; };
const tone = (x, y, j) => pick(STRATA[stratum(x, y)][1], j);

export function siloamcutSets({ THREE, tools }) {
  const { kit, radialT, rockRows, putZ, boulder } = coreKit(THREE);
  function makeSiloamCut(grp) {
    const room = 'siloamCut', inR = 'siloamCutIn', { canvasTex } = tools(grp), R = rigOf(room), RI = rigOf(inR), RC = rigOf('siloamCutCov'), rt = radialT(canvasTex);
    const V = kit(grp, room), I = kit(grp, inR), C = kit(grp, 'siloamCutCov'), P = kit(grp, room), O = kit(grp, null);
    const glow = (hex, o, ro = 3) => new THREE.MeshBasicMaterial({ map: rt, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const card = (w, h, x, y, z, mat, ro = 3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, G + y, z); m.renderOrder = ro; grp.add(m); return m; };

    // ---- sky
    const dome = new THREE.Mesh(new THREE.SphereGeometry(75, 48, 32), new THREE.MeshBasicMaterial({ map: canvasTex(8, 2048, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#2a74cc'], [0.3, '#4c98e0'], [0.42, '#82bdee'], [0.475, '#bfdef0'], [0.498, '#f6e6c4'], [0.53, '#d9c6a0'], [1, '#a8916a']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }), side: THREE.BackSide, depthWrite: false, fog: false }));
    dome.position.y = G; dome.renderOrder = -10; grp.add(dome);
    for (const [x, y, z, s] of [[-9, 10.5, -45, 1.5], [6, 8.6, -45, 1.25], [13, 13.5, -48, 1.6], [-3.5, 14, -50, 1.1], [1.5, 6.6, -44, 0.8], [-13, 7, -44, 1.0]]) for (let j = 0; j < 9; j++) { const u = (j - 4) / 4.5, e = 1 - u * u, w = (1.1 + 0.9 * hash(x + j * 1.7)) * s, cx = x + u * 3.6 * s; O.add('#e6eef6', cx, y - 0.2 * s, z, w * 0.95, 0.24 * s, 0.8); O.add('#fbfaf5', cx, y, z, w, (0.35 + 0.55 * e) * s, 0.8); if (e > 0.45 && hash(x + j * 2.9) < 0.8) O.add('#ffffff', cx, y + (0.35 + 0.55 * e) * s, z, w * 0.62, (0.25 + 0.3 * e) * s, 0.8); }

    // ---- the cut face: below and above the slot, pale strata
    const surf = (u, y) => -0.05 + 0.06 * vn(u * 2.1, y * 2.6, 3) + 0.022 * (stratum(u, y) % 2) - 0.02;
    const ao = (u, y) => { const d = y < 0 ? -y : y - ROOF; return (y < -0.01 ? lerp(1.0, 0.52, ss(0.3, 3.4, d)) * (d < 0.2 && d >= 0.07 ? 0.88 : 1) : 1) * (d < 0.07 ? 1.12 : 1) * (0.95 + 0.1 * vn(u * 0.9, y * 1.4, 9)); };
    const face = (u0, u1, y0, y1, bw, bh, sd) => rockRows(V, { u0, u1, y0, y1, bw, bh, sd, surf, put: putZ(FRONT), tone, shade: ao, dmin: 0.12, dmax: 0.16 });
    face(-3.6, 3.6, -2.4, 0, 0.17, 0.12, 1); face(-3.6, 3.6, -5.6, -2.4, 0.26, 0.2, 2); face(-8, -3.6, -5.6, 0, 0.34, 0.24, 3); face(3.6, 8, -5.6, 0, 0.34, 0.24, 4);
    face(-3.6, 3.6, ROOF, 1.71, 0.17, 0.112, 5); face(-8, -3.6, ROOF, 1.71, 0.34, 0.187, 6); face(3.6, 8, ROOF, 1.71, 0.34, 0.187, 7);
    V.add('#6e5a3c', 0, -5.8, 0.22, 16, 5.79, 0.14, 0, 0.9); V.add('#6e5a3c', 0, ROOF + 0.02, 0.22, 16, TOP - ROOF - 0.05, 0.14, 0, 0.9);        // backing behind every joint
    // the city wall: two courses of dressed stone on the rock, a ledge, then the walk
    const ASH = ['#f0e0bc', '#e6d2aa', '#f6e9cc', '#dcc69c'];
    for (let r = 0; r < 2; r++) for (let x = -8 + 0.17 * r; x < 8; x += 0.34) V.add(pick(ASH, hash(x * 3.1 + r * 7)), x, 1.71 + r * 0.14, FRONT - 0.07, 0.325, 0.13, 0.16, 0, 1.0 + 0.08 * hash(x + r));
    for (let x = -8; x < 8; x += 0.25) { V.add('#bda57c', x, 1.685, FRONT - 0.04, 0.248, 0.035, 0.15); V.add(pick(ASH, hash(x * 9)), x, TOP - 0.06, FRONT - 0.06, 0.244, 0.06, 0.18); }
    for (let z = FRONT - 0.3, r = 0; z > -1.5; z -= 0.26, r++) for (let x = -7 + 0.13 * (r % 2); x < 7; x += 0.34) V.add(pick(['#d6c39c', '#cbb78f', '#e0ceaa', '#c2ad86'], hash(x * 5 + r * 11)), x, TOP - 0.3, z, 0.332, 0.3 + 0.008 * (hash(x * 7 + r) - 0.5), 0.252, 0, 0.92);
    // low parapet with a gap where the king stands
    for (let x = -7; x < 7; x += 0.2) { if (x > -0.32 && x < 1.0) continue; V.add(pick(ASH, hash(x * 13)), x, TOP, FRONT - 0.13, 0.194, 0.13, 0.13, 0, 0.98); if (((Math.round(x / 0.2) % 4) + 4) % 4 < 2) V.add(pick(ASH, hash(x * 17)), x, TOP + 0.13, FRONT - 0.13, 0.194, 0.1, 0.13, 0, 1.02); }
    for (const [x, s] of [[-1.25, 1], [-1.02, 0.75], [1.55, 0.9]]) [[0.05, 0.03], [0.09, 0.05], [0.105, 0.07], [0.08, 0.05], [0.045, 0.05], [0.062, 0.025]].reduce((y, [r, h], i) => { V.add(['#b8683c', '#c4774a', '#a85c34'][i % 3], x, y, -0.12, r * 2 * s, h * s, r * 1.5 * s); V.add(['#c4774a', '#a85c34', '#b8683c'][i % 3], x, y, -0.12, r * 1.5 * s, h * s * 0.98, r * 2 * s); return y + h * s; }, TOP);

    // ---- below the slot: stones bedded in the layers, old roots, cracks (quiet, captions sit here)
    for (const [x, y, rx, ry, sd] of [[-1.55, -0.95, 0.34, 0.17, 3], [1.3, -1.7, 0.46, 0.22, 9], [-0.55, -2.7, 0.6, 0.27, 15], [2.1, -3.4, 0.44, 0.22, 21], [-2.1, -3.8, 0.4, 0.2, 27], [0.25, -0.65, 0.2, 0.11, 33]]) { V.add('#6e5836', x + 0.03, y - ry - 0.035, FRONT - 0.05, rx * 1.7, 0.07, 0.11, 0, 0.9); boulder(V, x, y - ry, FRONT - 0.12, rx, ry * 2, 0.13, 0.085, sd, ['#c4aa7c', '#b89d70', '#ccb386', '#bfa476'], 0, 1); }
    // a jar left in a small pocket of the rock
    [[0.26, 0.08], [0.42, 0.1], [0.5, 0.2], [0.4, 0.1], [0.24, 0.07]].reduce((y, [w, h]) => { V.add('#765c3a', -1.0, y, FRONT - 0.03, w, h, 0.05, 0, 0.9); return y + h; }, -1.95);
    [[0.05, 0.04], [0.095, 0.06], [0.115, 0.08], [0.095, 0.06], [0.05, 0.06], [0.07, 0.03]].reduce((y, [r, h]) => { V.add('#a86a40', -1.0, y, FRONT - 0.012, r * 2, h - 0.004, 0.05, 0, 0.9); return y + h; }, -1.95);
    for (let i = 0; i < 90; i++) { const x = -3.4 + 6.8 * hash(i * 1.7), y = -0.22 - 4.2 * hash(i * 2.9), s = 0.04 + 0.09 * hash(i * 5.3) ** 2; V.add(pick(['#bfa67d', '#f4e9cf', '#a18a64', '#cbb48c'], hash(i * 7.1)), x, y, FRONT - 0.03, s * 1.5, s, 0.08, 0, 0.98); }
    for (const [x0, y0, n, sd] of [[-2.2, -0.04, 22, 1], [1.7, -0.04, 16, 5], [2.55, 1.7, 9, 8], [-1.35, 1.7, 8, 11], [-0.3, -1.5, 18, 14]]) { let x = x0, y = y0; for (let k = 0; k < n; k++) { x += 0.05 * (hash(sd * 9 + k) - 0.5) * 2; y -= 0.05; V.add('#8a7452', x, y, FRONT - 0.012, 0.018 + 0.012 * hash(k + sd), 0.056, 0.05, 0, 0.95); } }

    // ---- inside the slot: rough back wall, floor, roof
    const INT = ['#c9ad7e', '#bd9f70', '#d2b98c', '#b29468'];
    const bsurf = (u, y) => 0.16 * vn(u * 1.7, y * 2.1, 21) + 0.08 * vn(u * 4.3, y * 4.7, 22) - 0.04;
    rockRows(I, { u0: -7, u1: 7, y0: -0.05, y1: ROOF + 0.15, bw: 0.17, bh: 0.11, sd: 23, surf: bsurf, put: putZ(BACK), tone: (u, y, j) => pick(INT, 0.55 * vn(u * 1.4, y * 2.2, 25) + 0.45 * j), shade: (u, y) => 0.72 + 0.22 * ss(0, 0.45, y) - 0.14 * ss(0.85, ROOF, y), dmin: 0.2, dmax: 0.3 });
    for (let i = 0; i < 80; i++) { const x = -5 + 10 * hash(i * 3.3), y = 0.18 + 0.8 * hash(i * 4.9), z = BACK + bsurf(x, y) + 0.035; for (let k = 0; k < 3; k++) I.add('#9a8058', x + 0.026 * k, y - 0.022 * k, z, 0.022, 0.045, 0.02, 0, 0.9); }   // pick marks
    I.add('#5c4a32', 0, -0.4, -0.75, 14, 1.75, 0.1);
    for (let x = -7; x < 7; x += 0.14) for (let z = BACK - 0.05, i = 0; z < FRONT - 0.02; z += 0.15, i++) { const j = hash(x * 4.1 + i * 9.3); const dz = Math.min(0.15, FRONT - 0.02 - z); I.add(pick(['#b59a6e', '#a88d62', '#c0a67a'], j), x + 0.07, -0.2, z + dz / 2, 0.138, 0.2 + 0.012 * (hash(j * 31) - 0.5), dz, 0, 0.9 + 0.16 * j); }
    for (let x = -7; x < 7; x += 0.15) for (let z = BACK - 0.05, i = 0; z < FRONT - 0.04; z += 0.2, i++) { const j = hash(x * 6.7 + i * 2.3), y = ROOF - 0.035 * hash(j * 17); const dz = Math.min(0.2, FRONT - 0.02 - z); I.add(pick(ROCKD, j), x + 0.075, y, z + dz / 2, 0.148, ROOF + 0.14 - y, dz, 0, 0.8 + 0.2 * j); }
    for (let i = 0; i < 150; i++) { const x = -5 + 10 * hash(i * 2.1), z = -0.52 + 0.3 * hash(i * 6.7), s = 0.025 + 0.06 * hash(i * 8.3) ** 2; I.add(pick(INT, hash(i)), x, 0, z, s * 1.4, s * 0.8, s, hash(i * 3) * 3, 1.05); }
    // bright cut edges: the line where the slice passes through floor and roof
    for (let x = -7; x < 7; x += 0.13) { V.add('#fbf0d2', x + 0.065, -0.028, FRONT - 0.035, 0.128, 0.03, 0.07, 0, 1.08); V.add('#f6e8c6', x + 0.065, ROOF - 0.006 + 0.01 * hash(x * 3), FRONT - 0.035, 0.128, 0.032, 0.07, 0, 1.05); }

    // ---- far city and hills
    const HOUSE = ['#f0dfba', '#e5cfa4', '#f6ead0', '#dbc193', '#e9d3ae'];
    V.add('#b7a078', 0, -0.6, -6, 30, 2.3, 9, 0, 0.9);
    [[-2.5, 1.7, 0.85], [-3.7, 1.95, 0.9], [-5.4, 2.1, 1.0], [-7.6, 2.3, 1.1], [-10.4, 2.6, 1.2]].forEach(([z, base, tall], r) => {
      for (let x = -13 + hash(r * 3.1), i = 0; x < 13; i++) {
        const j = r * 37 + i, w = 0.75 + 0.75 * hash(j * 2.3), h = tall * (0.45 + 0.75 * hash(j * 3.7)), cx = x + w / 2, zz = z + 0.4 * (hash(j * 5.9) - 0.5); x += w + (hash(j * 7.1) < 0.22 ? 0.22 : 0.04);
        const col = pick(HOUSE, hash(j * 11)), rows = Math.ceil(h / 0.16);
        for (let a = 0; a < rows; a++) for (let u = 0, n = Math.round(w / 0.24); u < n; u++) V.add(col, cx - w / 2 + (u + 0.5) * w / n, base + a * h / rows, zz, w / n - 0.006, h / rows - 0.006, 0.7, 0, 0.93 + 0.12 * hash(j + a * 5 + u * 3));
        for (let u = 0, n = Math.round(w / 0.2); u <= n; u++) V.add(col, cx - w / 2 + u * w / n, base + h, zz + 0.33, 0.1, 0.07 + 0.04 * hash(j + u), 0.08, 0, 1.08);
        const wy = base + h - 0.36; if (wy > base - 0.1) for (let k = 0; k < (w > 1.1 ? 2 : 1); k++) { const wx = cx + (k - (w > 1.1 ? 0.5 : 0)) * w * 0.45; V.add('#6a4a30', wx, wy, zz + 0.357, 0.14, 0.2, 0.02); V.add('#d8c096', wx, wy + 0.2, zz + 0.37, 0.2, 0.035, 0.04); }
        if (hash(j * 13) < 0.3) V.add(pick(['#b5533f', '#3f6f78', '#c08a3c'], hash(j)), cx, base + h - 0.46, zz + 0.45, w * 0.5, 0.035, 0.22);
        if (hash(j * 19) < 0.2) { V.add(col, cx, base + h, zz, w * 0.5, 0.32, 0.45, 0, 1.04); for (let k = 0; k < 3; k++) V.add(col, cx, base + h + 0.32 + k * 0.06, zz, w * (0.4 - 0.1 * k), 0.065, 0.36 - 0.1 * k, 0, 1.1); }
      }
    });
    // cypresses and olives among the houses
    for (const [x, z, y] of [[-1.55, -1.9, 2.05], [2.1, -2.0, 2.05], [-3.4, -3.1, 2.1], [0.9, -3.0, 2.1], [3.6, -4.6, 2.3]]) { for (let k = 0; k < 8; k++) V.add(pick(['#4f6b3c', '#5d7a44', '#45603a'], hash(x + k)), x + 0.02 * (hash(k + z) - 0.5), y + k * 0.12, z, 0.26 * (1 - k / 10), 0.125, 0.26 * (1 - k / 10), k * 0.6); }
    for (const [x, z] of [[-0.75, -1.35], [1.75, -1.3], [-2.3, -1.2], [2.9, -1.4]]) { V.add('#7a5a3c', x, TOP, z, 0.07, 0.24, 0.07); for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 0.24 * Math.sqrt(hash(k * 3 + x)); V.add(pick(['#8a9a5a', '#748646', '#9aaa6c'], hash(k + z)), x + r * Math.sin(a), TOP + 0.2 + 0.26 * hash(k * 5 + x), z + 0.6 * r * Math.cos(a), 0.14, 0.11, 0.14); } }
    for (const [z, base, amp, sd, bw, pal] of [[-17, 2.6, 1.1, 1, 0.55, ['#a9ad6c', '#999e5e', '#bcb67a']], [-27, 4.0, 1.6, 4, 0.9, ['#b9bd94', '#adb48c', '#c6c49c']], [-42, 5.8, 2.4, 9, 1.4, ['#aebccc', '#a3b3c6', '#bac6d2']]]) for (let x = -34; x < 34; x += bw) { const h = base + amp * vn(x * 0.17 + sd, 0.5, sd) + 0.4 * amp * vn(x * 0.55, 1.5, sd), n = Math.max(2, Math.round(h / (bw * 0.7))); for (let i = 0; i < n; i++) V.add(pick(pal, hash(x * 3.1 + i * 7 + sd)), x, i * h / n, z - i * 0.12 * bw, bw + 0.01, h / n, 1.2, 0, 0.9 + 0.16 * i / n); if (sd === 1 && hash(x * 9.3) < 0.4) V.add('#5f7040', x, h - 0.1, z - n * 0.12 * bw + 0.6, 0.4, 0.3, 0.3); }

    // ---- the cover: the dark tunnel wall of the shot before, over the whole frame; it goes block by block from the letters outward and uncovers the hill
    const COV = [], WALL = ['#a7b0cc', '#98a2c2', '#b4bcd6', '#8a93b4', '#a0a9c6'];
    const cov = (x0, x1, y0, y1, bw, bh) => { for (let r = 0, y = y0; y < y1 - 0.001; y += bh, r++) for (let x = x0 + (bw / 2) * (r % 2); x < x1; x += bw) { const j = hash(x * 5.1 + r * 13.7), b = vn(x * 1.5, y * 2.1, 31), z = FRONT + 0.05 + 0.07 * vn(x * 2.7, y * 3.1, 33) + 0.03 * (j - 0.5); if (Math.abs(x - LET.x) < LET.w / 2 + 0.05 && Math.abs(y + bh / 2 - LET.h) < LET.hh / 2 + 0.04) C.add('#8a93b4', x, y, FRONT + 0.005, bw + 0.006, bh + 0.006, 0.08, 0, 0.9); else C.add(pick(WALL, 0.65 * b + 0.35 * j), x, y, z - 0.06, bw + 0.006, bh + 0.006, 0.12, 0, 0.78 + 0.42 * vn(x * 2.1, y * 2.6, 35)); COV.push(Math.hypot(x - LET.x, (y + bh / 2 - LET.h) * 0.8) + 0.3 * (hash(j * 57) - 0.5)); } };
    cov(-2.24, 2.24, -1.32, 2.48, 0.16, 0.11875); cov(-7, -2.24, -1.32, 2.48, 0.34, 0.2375); cov(2.24, 7, -1.32, 2.48, 0.34, 0.2375); cov(-7, 7, -6.07, -1.32, 0.34, 0.2375); cov(-7, 7, 2.48, 8.18, 0.34, 0.2375);

    // ---- the plug: rock still to be dug, row by row so its ragged edges follow dig continuously
    const PL = [], NR = 10, NC = 22;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const j = hash(r * 7.7 + c * 3.1); P.add(tone(-1.4 + c * 0.13, r * 0.115, j), 0, r * ROOF / NR, -0.08, 0.1, ROOF / NR - 0.004, 1.0 + 0.05 * j, 0, (0.84 + 0.14 * hash(j * 41))); PL.push({ r, c, j }); }

    V.done(); I.done(); C.done(); P.done(); O.done();

    // ---- letters on the cover: smooth plate with cut marks, gold glow over it
    const marksT = (mode) => canvasTex(1900, 1200, (c, w, h) => { if (mode === 'cut') { c.save(); c.beginPath(); for (let i = 0; i < 80; i++) { const t = (i % 20) / 20, e = 15 + 50 * hash(i * 7.3), p = i < 20 ? [t * w, e] : i < 40 ? [w - e, t * h] : i < 60 ? [(1 - t) * w, h - e] : [e, (1 - t) * h]; c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.closePath(); c.clip(); c.fillStyle = '#7d5f3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { c.fillStyle = hash(i * 3.3) > 0.5 ? 'rgba(200,165,110,0.22)' : 'rgba(130,105,70,0.22)'; c.fillRect(hash(i * 1.7) * w, hash(i * 2.9) * h, 9, 9); } drawMarks(c, w, h, { mode: 'cut' }); c.restore(); } else { c.clearRect(0, 0, w, h); c.shadowColor = '#ffb83a'; c.shadowBlur = 12; drawMarks(c, w, h, { mode: 'glow', color: '#ffc44e', lw: 0.0052 }); drawMarks(c, w, h, { mode: 'glow', color: '#fff0c0', lw: 0.0022 }); } });
    const plateM = new THREE.MeshBasicMaterial({ map: marksT('cut'), transparent: true, depthWrite: false, fog: false }), glowM = new THREE.MeshBasicMaterial({ map: marksT('glow'), transparent: true, depthWrite: false, fog: false });
    const plate = card(LET.w + 0.06, LET.hh + 0.05, LET.x, LET.h, FRONT + 0.064, plateM, 1), lit = card(LET.w + 0.06, LET.hh + 0.05, LET.x, LET.h, FRONT + 0.068, glowM, 2), halo = card(2.3, 1.6, LET.x, LET.h, FRONT + 0.19, glow('#ff9e2c', 0), 3);

    // ---- oil lamps on stones (they follow the dig), warm pools
    const lamp = () => { const g = new THREE.Group(), K = kit(g, inR), F = kit(g, null); grp.add(g);
      for (const [t, x, y, z, w, h, d] of [['#8f7650', 0, 0, 0, 0.2, 0.14, 0.18], ['#a18a64', 0.01, 0.14, 0, 0.17, 0.11, 0.15], ['#b8683c', 0, 0.25, 0, 0.15, 0.03, 0.12], ['#c4774a', 0, 0.28, 0, 0.11, 0.025, 0.1], ['#a85c34', 0.09, 0.265, 0, 0.05, 0.025, 0.05]]) K.add(t, x, y, z, w, h, d, 0, 1.15);
      for (const [t, y, w, h] of [['#ff8a2a', 0.3, 0.06, 0.04], ['#ffb845', 0.33, 0.048, 0.05], ['#ffe9a0', 0.32, 0.028, 0.055], ['#ffd260', 0.38, 0.02, 0.035]]) F.add(t, 0.07, y, 0, w, h, w);
      K.done(); F.done();
      const spr = (hex, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.set(0.07, G + 0.36, 0.06); m.scale.set(s, s, 1); m.renderOrder = 4; g.add(m); return m; };
      return { g, a: spr('#ffb044', 0.42, 0.9), b: spr('#ff8a28', 1.35, 0.3) }; };
    const LAMPM = [lamp(), lamp()];
    // rubble at the foot of both digging faces (chips off the plug)
    const chips = [-1, 1].map((s) => { const g = new THREE.Group(), K = kit(g, inR); grp.add(g); for (let i = 0; i < 34; i++) { const d = 0.02 + 0.3 * hash(i * 3.1 + s) ** 1.6, sz = 0.03 + 0.06 * hash(i * 5.7 + s) * (1 - d); K.add(pick(['#d6c199', '#c6ae84', '#e4d2aa'], hash(i + s)), s * d, 0, -0.2 + 0.55 * hash(i * 7.3 + s), sz * 1.3, sz * 0.8, sz, i, 1.05); } K.done(); return g; });

    // ---- breakthrough light
    const burstG = card(2.0, 1.7, 0, 0.6, -0.3, glow('#ffc266', 0), 3);

    // ---- water: opaque columns (front face at the slice), bright surface line, foam at the front
    const WX0 = -7, WN = 140, WW = 14 / WN, box = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4();
    const frontTex = canvasTex(4, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#6cc4d6'], [0.25, '#3a93ad'], [1, '#1d5570']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const wm = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o }), side = wm({ color: '#2c6e86' });
    const inst = (mat, n) => { const m = new THREE.InstancedMesh(box, mat, n); m.frustumCulled = false; grp.add(m); return m; };
    const water = inst([side, side, wm({ color: '#4aa3bd' }), side, wm({ map: frontTex }), side], WN), line = inst(wm({ color: '#d4f4fb' }), WN), foam = inst(wm({ color: '#f4fdff' }), 150), glint = inst(wm({ color: '#9fdcea' }), 70);
    const put = (m, i, x, y, z, w, h, d) => { M4.makeScale(Math.max(1e-5, w), Math.max(1e-5, h), Math.max(1e-5, d)); M4.setPosition(x, y, z); m.setMatrixAt(i, M4); };

    const inv = new THREE.Matrix4(), flick = (t, s) => 0.95 + 0.05 * Math.sin(t * 8.1 + s * 2.1) * Math.sin(t * 4.7 + s) + 0.02 * Math.sin(t * 15 + s);
    const zero = (mesh, i) => { M4.makeScale(1e-5, 1e-5, 1e-5); M4.setPosition(0, -50, 0); mesh.setMatrixAt(i, M4); };
    return { frame(k2, n, M, t) {
      const cover = clamp(M.cover ?? 0), dig = clamp(M.dig ?? 0), plug = clamp(M.plug ?? 1), flood = clamp(M.flood ?? 0), lamps = clamp(M.lamps ?? 1), letters = clamp(M.letters ?? 1);
      const e = plugWidth(dig) / 2, L = lampAt(dig);
      // light
      const u = R.u, ui = RI.u, uc = RC.u; u.uAmb.value = [0.6, 0.62, 0.68]; u.uSun.value = [0.5, 0.42, 0.3]; u.uBnc.value = [0.04, 0.03, 0.02];
      uc.uAmb.value = [0.06, 0.1, 0.29]; uc.uSun.value = [0.015, 0.035, 0.11]; uc.uC.value = [1.0, 0.62, 0.2].map((v) => v * letters);
      ui.uAmb.value = [0.2, 0.22, 0.34]; ui.uSun.value = [0.03, 0.025, 0.02]; ui.uBnc.value = [0.05, 0.035, 0.02];
      const fl = [flick(t, 1), flick(t, 4)], burst = ss(1, 0.55, plug), mid = burst * (1 - 0.6 * flood);
      ui.uL.value = [L[0][0], G + 0.55, 0.22, 1.75, L[1][0], G + 0.55, 0.22, 1.75, 0, G + 0.62, 0.15, 1.9];
      ui.uC.value = [[2.1, 1.08, 0.36, lamps * fl[0]], [2.1, 1.08, 0.36, lamps * fl[1]], [1.5, 1.05, 0.5, mid]].flatMap(([r, g, b, k]) => [r * k, g * k, b * k]);
      grp.updateWorldMatrix(true, false); inv.copy(grp.matrixWorld).invert(); u.uInv.value = inv.toArray(); ui.uInv.value = inv.toArray(); uc.uInv.value = inv.toArray();
      // cover: the clear radius grows from the letters outward
      const Rc = cover >= 0.999 ? -1 : cover > 0.75 ? lerp(1.0, 0.45, (cover - 0.75) * 4) : cover > 0.5 ? lerp(2.1, 1.0, (cover - 0.5) * 4) : cover > 0.25 ? lerp(3.6, 2.1, (cover - 0.25) * 4) : lerp(10, 3.6, cover * 4);
      COV.forEach((d, i) => { const k = clamp((Rc - d) / 0.3); if (k >= 1) return zero(C.mesh, i); const [, x, y, z, w, h, dp] = C.A[i], s = 1 - k; put(C.mesh, i, x, y - 0.05 * k * k, z + 0.04 * k, w * s, h * s, dp * s); });
      C.mesh.instanceMatrix.needsUpdate = true;
      const pa = ss(0.72, 0.98, cover), ga = letters * ss(0.6, 0.92, cover); plate.visible = pa > 0.001; plateM.opacity = pa; lit.visible = ga > 0.001; glowM.opacity = ga * (0.93 + 0.07 * Math.sin(t * 2.2)); halo.visible = ga > 0.001; halo.material.opacity = ga * (0.14 + 0.02 * Math.sin(t * 1.7));
      plateM.color.setRGB(0.36, 0.35, 0.45);
      // plug
      PL.forEach(({ r, c, j }, i) => {
        const bulge = 0.05 * ((r - 4.5) / 4.5) ** 2, xl = -e - bulge - 0.07 * (hash(r * 3.3 + 1) - 0.5), xr = e + bulge + 0.07 * (hash(r * 5.9 + 2) - 0.5), W = 2.86 / NC, a = -1.43 + c * W + 0.04 * (hash(r * 9.1) - 0.5), x0 = Math.max(a, xl), x1 = Math.min(a + W, xr); if (x1 - x0 < 0.012) return zero(P.mesh, i);
        const [, , y, z, , h, dp] = P.A[i], x = (x0 + x1) / 2, far = Math.hypot(x / Math.max(e, 0.3), (r - 4.8) / 5.5) / 1.42, thr = lerp(0.3, 0.97, clamp(far + 0.14 * (j - 0.5))), k = clamp((thr - plug) / 0.28); if (k >= 1) return zero(P.mesh, i);
        const s = 1 - k * k, dir = Math.sign(x || j - 0.5);
        put(P.mesh, i, x + dir * 0.55 * k * (0.4 + hash(j * 7)), y + 0.45 * k * (hash(j * 13) - 0.2) - 0.7 * k * k, z + 0.75 * k * hash(j * 23), (x1 - x0 - 0.004) * s * (k ? 0.75 : 1), h * s, k ? Math.max(0.02, 0.12 * s) : dp);
      });
      P.mesh.instanceMatrix.needsUpdate = true;
      // lamps and rubble follow the digging
      LAMPM.forEach((l, i) => { l.g.position.set(L[i][0] - (i ? -0.07 : 0.07), 0, L[i][2]); l.g.visible = true; l.a.material.opacity = 0.9 * lamps * fl[i]; l.b.material.opacity = 0.3 * lamps * fl[i]; l.a.visible = l.b.visible = lamps > 0.01; });
      chips.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (e + 0.02); });
      burstG.material.opacity = 0.75 * mid; burstG.visible = mid > 0.001;
      // water
      const F = floodFront(flood), run = 1 - ss(0.86, 1, flood), lvl = (x) => { if (flood <= 0.001 || x > F) return 0; const d = F - x; return (WATER + 0.014 * Math.sin(x * 5.2 - t * 5) + 0.008 * Math.sin(x * 11 - t * 8) + run * 0.2 * Math.exp(-(((d - 0.2) / 0.2) ** 2))) * ss(-0.02, 0.22, d + 0.22 * (1 - run)); };
      for (let i = 0; i < WN; i++) { const x = WX0 + (i + 0.5) * WW, h = lvl(x); if (h <= 0.002) { zero(water, i); zero(line, i); continue; } put(water, i, x, G + (h - 0.02) / 2, (BACK + FRONT + 0.06) / 2, WW + 0.002, h + 0.02, FRONT + 0.06 - BACK); put(line, i, x, G + h - 0.008, FRONT + 0.064, WW + 0.002, 0.018, 0.012); }
      for (let i = 0; i < 150; i++) { if (flood <= 0.001 || run <= 0.01) { zero(foam, i); continue; } const q = (hash(i * 1.9) + t * (0.9 + hash(i * 2.7))) % 1, x = F + 0.1 - 0.5 * hash(i * 3.3) ** 1.5 - 0.06 * q, y = lvl(Math.min(x, F - 0.02)) * (0.35 + 0.75 * hash(i * 4.1)) + 0.24 * Math.sin(q * Math.PI) * hash(i * 5.5), s = (0.028 + 0.07 * hash(i * 6.1) ** 2) * run * (1 - 0.6 * q); put(foam, i, x, G + y, BACK + 0.1 + 0.98 * hash(i * 7.9), s, s, s); }
      for (let i = 0; i < 70; i++) { const x = -5 + 10 * ((hash(i * 2.3) + t * 0.05) % 1), h = lvl(x); if (h <= 0.002) { zero(glint, i); continue; } const onFace = i % 2, s = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); put(glint, i, x, G + (onFace ? h * (0.3 + 0.55 * hash(i * 9)) : h + 0.004), onFace ? FRONT + 0.064 : BACK + 0.2 + 0.8 * hash(i * 5), 0.11 * s, 0.008, onFace ? 0.008 : 0.03); }
      for (const m of [water, line, foam, glint]) m.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeSiloamCut };
}
