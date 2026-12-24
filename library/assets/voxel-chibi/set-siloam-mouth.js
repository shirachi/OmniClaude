// @reel fell-in-the-dark
// set-siloam-mouth.js: the mouth of Hezekiah's tunnel on a bright 1880 morning (spot `siloamMouth`). Contract C of reels/fell-in-the-dark/treatment.md.
//   Rock face with an arched black opening, shallow pool, three worn steps, olive trees, old Jerusalem wall and houses up the hill. Inside: a rock ledge with
//   two stub candles that first read as dragon eyes, and a snout-like rock under them. Reverse angle (az 180) looks out at bright empty steps.
// Proof: reels/_fitd_mouth_proof. Light + voxel kit: set-siloam-core.js. Registered in set-fjallbacka.js (ROOMS.siloamMouth) and acting.mjs.
// USE (perf):  export const SET = 'fjallbacka', SPOT = 'siloamMouth';
//   import { MOUTH, MOUTH_CAM, mouthMood } from '../../../library/assets/voxel-chibi/set-siloam-mouth.js';
//   export const mood = (f) => mouthMood({ eyes, blink, inside, taken, gust });     spread these keys on last: moodMix() drops them.
//     eyes   0..1  the two gold dragon eyes (they fade out as `inside` rises)
//     blink  0..1  eyelids (0.5 = half shut, 1 = shut)
//     inside 0..1  candle light: ledge, snout rock, two stub candles and their flames; also warms the cards
//     taken  0|1   the left candle (x -0.14) is gone (he holds it)
//     gust   0..1  draught: the flames bend and nearly die
// Cameras: az -30..30 outside, 168..192 from inside. This file touches no browser global at top level (perf modules import it in node).
import { G, clamp, lerp, ss, hash, pick, vn, registerLamps, rigOf, litMaterial, coreKit } from './set-siloam-core.js';

/** marks, chibi metres, floor = height 0. boy = on the first step (top 0.1); peek = his feet in the pool at the threshold (reverse shots);
 *  candleL / candleR = flame points (also the eyes); stepTop(k) = top of step k 1..3 (step k spans z -0.35+0.5(k-1) .. -0.35+0.5k). */
export const MOUTH = {
  faceZ: -1.2, arch: { hw: 0.475, spring: 0.825, top: 1.3 }, ledge: { z: -2.52, h: 0.62 },
  boy: [-0.3, G + 0.1, -0.1], peek: [0, G, -1.02], stepTop: (k) => 0.1 * k, waterH: 0.045,
  candleL: [-0.14, G + 0.735, -2.46], candleR: [0.14, G + 0.735, -2.46],
};
const camL = (pos, look, fov) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll: 0 });
/** cameras proven in reels/_fitd_mouth_proof */
export const MOUTH_CAM = {
  wide: camL([0.12, 1.55, 5.6], [-0.03, 0.42, -0.8], 42),
  push: camL([0.0, 0.92, 2.95], [-0.18, 0.56, -0.5], 36),
  eyes: camL([0.0, 1.16, 2.05], [0.0, 0.6, -2.5], 34),
  reverse: camL([0.0, 1.06, -4.02], [0.0, 0.37, -0.9], 40),
};
export const MOUTH_SPOT = { at: [-110, 150, -100], yaw: 40, k: 1.7, ok: [-30, 30], room: 'siloamMouth' };
export const MOUTH_MOODS = {
  siloamMouth: { gain: '#fff8ec', lift: '#010102', sat: 1.14, exposure: 1.0, vig: 0.2, hour: 10.0, fjGain: '#fffaf2', fjExposure: 1.0, card: [1.0, 0.97, 0.92], fog: '#cfe2f2', eyes: 0, blink: 0, inside: 0, taken: 0, gust: 0 },
};
export const mouthMood = (o = {}) => { const k = clamp(o.inside ?? 0); return { ...MOUTH_MOODS.siloamMouth, card: [1.0, lerp(0.97, 0.87, k), lerp(0.92, 0.68, k)], ...o }; };

registerLamps({ siloamMouth: [[0, 0.82, -2.3, 1.15, [1.5, 0.82, 0.3], 'candles']] });

export function siloamMouthSets({ THREE, tools }) {
  const { kit, rockRows, putZ, boulder, radialT } = coreKit(THREE), unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };

  function makeSiloamMouth(grp) {
    const room = 'siloamMouth', { canvasTex } = tools(grp), R = rigOf(room), V = kit(grp, room), F = kit(grp, room), A = MOUTH.arch, rt = radialT(canvasTex);
    const ROCK = ['#c9ac7a', '#bd9f6d', '#d3b786', '#b19262', '#c5a672'], ROCKD = ['#9d8258', '#91764f', '#a88d63'], DRESS = ['#e6d5ae', '#dcc99f', '#eddfbb', '#d3c097'], WALL = ['#ddc99e', '#d2bd90', '#e6d4ac', '#c6b084', '#d8c296'];
    const LEAF = ['#7f9158', '#93a566', '#6b7e4a', '#a7b67c', '#748750'], BARK = ['#7a6650', '#66543f', '#8a755c'], GREEN = ['#5f8a3a', '#76a046', '#4f7a32', '#8cae52'], SOIL = ['#b99463', '#ad8a5b', '#c3a070'];

    // ---- sky: gradient dome, block clouds
    { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#2467c4'], [0.3, '#3f88d8'], [0.42, '#6aaae6'], [0.47, '#a5cdee'], [0.5, '#dcebf2'], [0.53, '#d9cfae'], [1, '#b59f74']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const d = new THREE.Mesh(new THREE.SphereGeometry(46, 40, 28), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); d.position.y = G; d.renderOrder = -10; grp.add(d); }
    const CL = kit(grp, null);
    for (const [ad, y, s] of [[-24, 11.5, 1.0], [6, 15, 1.2], [27, 10, 0.8], [-46, 14, 1.1], [52, 13, 1.0], [-6, 8.4, 0.6], [150, 7.5, 0.9], [185, 6.2, 0.7], [205, 8.5, 1.0], [170, 11, 0.8]]) { const a = ad * Math.PI / 180, ox = Math.sin(a) * 36, oz = -Math.cos(a) * 36; for (let j = 0; j < 8; j++) { const u = (j - 3.5) / 4, e = 1 - u * u, w = (1.0 + hash(ad + j * 1.7)) * s, x = ox + u * 3.2 * s * Math.cos(a), z = oz + u * 3.2 * s * Math.sin(a); CL.add('#e3edf6', x, y - 0.15 * s, z, w * 0.94, 0.2 * s, 0.7 * s); CL.add('#fbfbf7', x, y, z, w, (0.28 + 0.36 * e) * s, 0.8 * s); if (hash(ad + j * 2.9) < 0.3 + 0.55 * e) CL.add('#ffffff', x, y + (0.28 + 0.36 * e) * s, z, w * 0.6, (0.2 + 0.24 * e) * s, 0.7 * s); } }
    CL.done();

    // ---- the rock face with the arch
    const topOf = (x) => 1.66 + 0.2 * vn(x * 1.1, 1.5, 3) + 0.14 * vn(x * 3.2, 4.5, 5);
    const surf = (u, y) => { const q = Math.max(Math.abs(u) - A.hw, y - A.top), w = ss(0.02, 0.5, q); return w * (0.3 * (vn(u * 1.6, y * 1.3, 11) - 0.45) + 0.14 * (vn(u * 4.2, y * 3.6, 12) - 0.5)) + 0.05 * (vn(u * 7, y * 6, 13) - 0.5) + 0.06 * ss(0.3, 0, y); };
    const tone = (u, y, j) => (vn(u * 1.3, y * 3.1, 14) > 0.66 ? pick(ROCKD, j) : pick(ROCK, j));
    const ao = (u, y, o) => clamp(1 - 1.7 * ((surf(u - 0.22, y) + surf(u + 0.22, y) + surf(u, y + 0.2) + surf(u, y - 0.2)) / 4 - o), 0.7, 1.12) * (0.84 + 0.16 * ss(0, 0.35, y));
    const face = { surf, tone, shade: ao, put: putZ(MOUTH.faceZ), dmin: 0.24, dmax: 0.27, top: topOf };
    for (const [u0, u1, sd] of [[-2.3, -A.hw, 21], [A.hw, 2.3, 22]]) rockRows(V, { ...face, u0, u1, y0: -0.16, y1: A.spring, bw: 0.15, bh: 0.109, sd });
    rockRows(V, { ...face, u0: -2.3, u1: 2.3, y0: A.spring, y1: 2.1, bw: 0.15, bh: 0.095, sd: 23, holes: [{ x: 0, y: A.spring, rx: A.hw + 0.09, ry: A.hw + 0.09 }] });
    for (const s of [-1, 1]) rockRows(V, { ...face, u0: s < 0 ? -7 : 2.3, u1: s < 0 ? -2.3 : 7, y0: -0.2, y1: 2.1, bw: 0.34, bh: 0.24, sd: 30 + s, dmax: 0.5 });

    // ---- dressed stones round the arch (jambs + voussoirs), a keystone, a sill
    { const L = [], zf = MOUTH.faceZ + 0.045, put = (x, y, rz, w, h, j, d = 0.24) => L.push([x, y, zf - d / 2 + 0.012 * (j - 0.5), w, h, d, rz, pick(DRESS, j), 0.95 + 0.1 * hash(j * 31)]);
      for (const s of [-1, 1]) { let y = -0.08; for (let i = 0; y < A.spring - 0.01; i++) { const h = Math.min(A.spring - y, 0.15 + 0.03 * hash(i * 3 + s)), w = i % 2 ? 0.12 : 0.17; put(s * (A.hw + w / 2), y + h / 2, 0, w, h - 0.008, hash(i * 7 + s * 5)); y += h; } }
      for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * Math.PI, r = A.hw + 0.072; put(-Math.cos(a) * r, A.spring + Math.sin(a) * r, Math.PI / 2 - a, i === 5 ? 0.172 : 0.155, i === 5 ? 0.19 : 0.142, hash(i * 9.3)); }
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), litMaterial(THREE, room), L.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), zAx = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3(), s3 = new THREE.Vector3(), c = new THREE.Color();
      L.forEach(([x, y, z, w, h, d, rz, t, m], i) => { im.setMatrixAt(i, M.compose(p.set(x, G + y, z), q.setFromAxisAngle(zAx, rz), s3.set(w, h, d))); im.setColorAt(i, c.set(t).multiplyScalar(m)); }); im.frustumCulled = false; grp.add(im); }
    for (let x = -A.hw; x < A.hw - 0.01; x += 0.19) V.add(pick(ROCKD, hash(x * 9)), x + 0.095, -0.16, -1.24, 0.186, 0.175, 0.14, 0, 0.9);

    // ---- pool before the arch, three worn steps coming down to it, the landing above
    for (let x = -1.2; x < 1.19; x += 0.15) for (let z = -1.19; z < -0.36; z += 0.14) V.add(pick(ROCKD, hash(x * 5 + z * 11)), x + 0.075, -0.3, z + 0.07, 0.146, 0.12 + 0.05 * hash(x * 3 + z), 0.136, 0, 0.75);
    const topAt = (z) => (z < -0.35 ? 0 : z < 1.15 ? 0.1 * (1 + Math.floor((z + 0.35) / 0.5)) : z < 2.95 ? 0.1 * (4 + Math.floor((z - 1.15) / 0.6)) : 0.6);
    const flight = [[-0.35, 0.15, 0.1], [0.15, 0.65, 0.2], [0.65, 1.15, 0.3], [1.15, 1.75, 0.4], [1.75, 2.35, 0.5], [2.35, 2.95, 0.6], [2.95, 3.55, 0.6], [3.55, 4.2, 0.6]];
    flight.forEach(([z0, z1, top], k) => { for (let x = -1.18 + 0.09 * (k % 2), i = 0; x < 1.18; i++) { const w = 0.24 + 0.16 * hash(i * 3.3 + k), xx = Math.min(w, 1.18 - x), c = x + xx / 2, wear = 0.016 * Math.exp(-c * c * 4) + 0.01 * hash(i * 5 + k * 2), tn = 0.8 + 0.035 * Math.min(k, 5) + 0.12 * hash(i * 7 + k);
      V.add(pick(DRESS, hash(i + k * 13)), c, -0.2, (z0 + z1) / 2, xx - 0.008, 0.2 + top - wear, z1 - z0, 0, tn);
      if (k < 6) { V.add(pick(['#f7ecce', '#f1e2bf'], hash(i)), c, top - wear - 0.024, z0 + 0.022, xx - 0.012, 0.028, 0.055, 0, 1.02); V.add('#9d845c', c, top - wear - 0.006, z0 + 0.078, xx - 0.002, 0.009, 0.05, 0, 0.9); }
      if (hash(i * 9.1 + k) > 0.62) for (let q = 0; q < 4; q++) V.add(pick(GREEN, hash(q + i)), x + 0.02 * (hash(q * 3 + k) - 0.5), top - wear - 0.01, z0 + 0.09 + 0.3 * hash(i * 2 + k) + 0.02 * q, 0.018, 0.03 + 0.035 * hash(q * 5 + i), 0.018);
      x += w; } });
    for (let i = 0; i < 150; i++) { const x = (hash(i * 1.31) - 0.5) * 2.2, z = -0.2 + 4.2 * hash(i * 2.71), s = 0.012 + 0.035 * hash(i * 5.3) ** 2; if (Math.abs(x + 0.3) < 0.25 && z < 0.3) continue; V.add(pick(ROCKD.concat(ROCK), hash(i * 7.1)), x, topAt(z) - 0.012, z, s * 1.4, s * 0.7, s, hash(i) * 6, 0.92); }
    for (let x = -6; x < 6; x += 0.3) for (let z = 4.2; z < 7.6; z += 0.3) if (Math.abs(x + 0.15) < 2.2) V.add(pick(DRESS, hash(x * 7 + z * 3)), x + 0.15, -0.2, z + 0.15, 0.29, 0.8 + 0.012 * (hash(x + z * 9) - 0.5), 0.29, 0, 0.86 + 0.12 * hash(x * 11 + z));
    for (let x = -6; x < 6; x += 0.5) for (let z = 4.2; z < 8; z += 0.5) if (Math.abs(x + 0.25) > 2.3) V.add(pick(SOIL, hash(x * 7 + z * 3)), x + 0.25, -0.2, z + 0.25, 0.49, 0.9 + 0.02 * hash(x + z), 0.49);
    // side walls that climb with the steps, soil and grass behind them
    for (const s of [-1, 1]) { for (let z = -1.2, i = 0; z < 4.2; z += 0.2, i++) { const h = Math.max(0.56, topAt(z + 0.1) + 0.32), n = Math.round(h / 0.14);
        for (let r = 0; r < n; r++) V.add(pick(WALL, hash(i * 3 + r * 7 + s)), s * (1.29 + 0.014 * hash(i + r * 5)), -0.2 + r * (h + 0.2) / n, z + 0.1, 0.24, (h + 0.2) / n - 0.006, 0.194, 0, 0.86 + 0.18 * hash(i * 5 + r + s));
        V.add(pick(DRESS, hash(z * 9 + s)), s * 1.28, h, z + 0.1, 0.3, 0.055, 0.192); }
      for (let x = 1.42; x < 5; x += 0.3) for (let z = -1.2; z < 4.2; z += 0.3) V.add(pick(SOIL, hash(x * 5 + z + s)), s * (x + 0.15), -0.2, z + 0.15, 0.297, 0.76 + 0.04 * hash(x + z * 3), 0.297);
      for (let i = 0; i < 90; i++) { const x = s * (1.45 + 1.3 * hash(i * 1.7 + s)), z = -1.15 + 4.6 * hash(i * 2.9 + s); for (let k = 0; k < 4; k++) V.add(pick(GREEN, hash(i + k)), x + 0.05 * (hash(i * 3 + k) - 0.5), 0.55, z + 0.05 * (hash(i * 7 + k) - 0.5), 0.02, 0.06 + 0.1 * hash(i * 11 + k), 0.02); } }
    // clutter: fallen stones, jars, tufts in the joints, plants hanging off the rock
    for (const [x, y, z, r, sd] of [[-1.2, 0.1, -0.12, 0.13, 3], [-1.0, 0.1, 0.02, 0.07, 4], [1.05, 0.2, 0.3, 0.11, 5], [-1.05, 0.3, 0.95, 0.1, 6], [0.98, 0.4, 1.45, 0.13, 8], [-0.9, -0.12, -0.98, 0.16, 9], [0.98, -0.12, -1.05, 0.18, 10], [-0.5, 0.6, 2.65, 0.11, 11]]) boulder(V, x, y, z, r, r * 0.75, r * 0.85, 0.045, sd, ROCK, 0.3);
    const jar = (x, y, z, s, sd) => { const C = ['#c47a48', '#b96f3f', '#d08a55']; [[0.05, 0.03], [0.085, 0.05], [0.105, 0.075], [0.095, 0.06], [0.06, 0.04], [0.038, 0.06], [0.058, 0.026]].reduce((yy, [r, h], i) => { const t = C[(i + sd) % 3]; V.add(t, x, yy, z, r * 2 * s, h * s, r * 1.35 * s); V.add(t, x, yy, z, r * 1.35 * s, h * s - 0.001, r * 2 * s); return yy + h * s; }, y); V.add(C[1], x + 0.09 * s, y + 0.2 * s, z, 0.025 * s, 0.11 * s, 0.03 * s); };
    jar(0.86, 0.1, -0.14, 0.74, 1); jar(1.02, 0.1, -0.24, 0.52, 2); jar(-1.29, 0.615, 0.5, 0.75, 0); jar(0.62, 0.5, 2.0, 0.85, 2); jar(-0.72, 0.4, 1.45, 0.6, 1);
    for (let i = 0; i < 260; i++) { const s = hash(i * 1.9) < 0.5 ? -1 : 1, x = s * (0.72 + 1.3 * hash(i * 3.1)), z = -1.17 + surf(x, 0.6) * 0.5, hi = hash(i * 5.7) < 0.5, y = hi ? topOf(x) - 0.3 * hash(i * 7.3) ** 2 : 0.02 + 0.08 * hash(i * 7.3); V.add(pick(GREEN, hash(i * 2.3)), x, y, z + 0.03 + 0.05 * hash(i), 0.035, 0.028 + 0.03 * hash(i * 4), 0.035, i); }

    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (0.68 + 1.1 * hash(i * 2.2)), n = 3 + Math.floor(9 * hash(i * 4.4)), y = topOf(x); for (let k = 0; k < n; k++) V.add(pick(GREEN, hash(i * 3 + k)), x + 0.022 * Math.sin(k * 1.7 + i), y - 0.04 * k, MOUTH.faceZ + Math.max(0, surf(x, y - 0.04 * k)) + 0.035, 0.03 + 0.012 * hash(k + i), 0.038, 0.03, 0, 0.9 + 0.2 * hash(k)); }

    // ---- olive trees (on the walls beside the steps and on the terrace above)
    const sways = [], tree = (x, y, z, h, sd, lean = 0) => { const K = kit(grp, room); let X = x, Y = y; for (let i = 0; i < 12; i++) { const u = i / 11, w = lerp(0.16, 0.07, u) * (h / 0.9); X = x + lean * u * u + 0.035 * Math.sin(i * 1.3 + sd); Y = y + u * h * 0.62; V.add(pick(BARK, hash(i + sd)), X, Y, z + 0.03 * Math.cos(i * 1.7 + sd), w, h * 0.072, w * 0.85); }
      const g = new THREE.Group(); g.position.set(X, G + Y, z); grp.add(g); const L = kit(g, room); void K;
      for (const [dx, dy, dz, r] of [[0, 0.2, 0, 0.3], [-0.24, 0.08, 0.05, 0.2], [0.24, 0.12, -0.04, 0.22], [0.04, 0.4, -0.02, 0.2], [-0.12, 0.3, 0.08, 0.17]]) for (let i = 0; i < 130; i++) { const a = hash(i * 1.7 + sd + dx) * 6.283, b = hash(i * 2.9 + sd) * 2 - 1, q = Math.sqrt(1 - b * b) * (0.55 + 0.45 * Math.cbrt(hash(i * 4.1 + dy))), rr = r * h / 0.9;
        L.add(pick(LEAF, hash(i * 5.3 + dy * 9)), dx * h / 0.9 + Math.sin(a) * q * rr * 1.1, dy * h / 0.9 + b * rr * 0.7 - G, dz + Math.cos(a) * q * rr, 0.052, 0.036, 0.05, a, 0.92 + 0.16 * (b + 1) / 2); }
      L.done(); sways.push([g, sd]); };
    tree(-1.72, 0.66, -0.55, 1.05, 1.0, 0.22); tree(1.74, 0.66, -0.3, 0.95, 4.2, -0.2); tree(-2.7, 0.66, 1.2, 1.1, 7.1, 0.1); tree(2.6, 0.66, 1.6, 1.0, 9.3, -0.1);

    // ---- up the hill: terrace, the old city wall with a tower, stepped houses, domes, cypresses
    for (let x = -7; x < 7; x += 0.3) for (let z = -5.6; z < -1.42; z += 0.3) V.add(pick(SOIL, hash(x * 5 + z * 7)), x + 0.15, 1.5, z + 0.15, 0.296, 0.12 + 0.03 * hash(x + z * 3), 0.296, 0, 0.95);
    for (const [x, y, w, h] of [[-1.45, -0.2, 1.9, 1.8], [1.45, -0.2, 1.9, 1.8], [0, 1.37, 1.0, 0.23]]) V.add('#8d744e', x, y, -1.455, w, h, 0.012, 0, 0.9);
    tree(-1.2, 1.6, -1.75, 0.62, 2.2, 0.05); tree(0.98, 1.6, -1.7, 0.55, 5.5, -0.04); tree(2.2, 1.6, -1.8, 0.7, 6.6); tree(-2.35, 1.6, -1.85, 0.7, 8.8);
    for (let i = 0; i < 220; i++) { const x = -4 + 8 * hash(i * 1.3), z = -1.45 - 0.7 * hash(i * 2.7); V.add(pick(GREEN, hash(i)), x, 1.6, z, 0.03 + 0.05 * hash(i * 3), 0.03 + 0.06 * hash(i * 5), 0.03); }
    const masonry = (x0, x1, y0, y1, z, bw, bh, sd) => { for (let y = y0, r = 0; y < y1 - 0.01; y += bh, r++) for (let x = x0 - (r % 2) * bw / 2, i = 0; x < x1; x += bw, i++) { const a = Math.max(x, x0), b = Math.min(x + bw, x1); if (b - a > 0.02) F.add(pick(WALL, hash(i * 3.7 + r * 9.1 + sd)), (a + b) / 2, y, z - 0.1 + 0.018 * (hash(i + r * 3 + sd) - 0.5), b - a - 0.008, bh - 0.008, 0.2, 0, 0.9 + 0.14 * hash(i * 7 + r + sd)); } };
    masonry(-6, 6, 1.6, 2.14, -2.6, 0.2, 0.108, 41); for (let x = -6; x < 6; x += 0.26) F.add(pick(DRESS, hash(x * 3)), x + 0.08, 2.14, -2.7, 0.15, 0.13, 0.2);
    for (const [x, w, h] of [[1.3, 0.62, 2.62], [-2.3, 0.56, 2.46]]) { masonry(x - w / 2, x + w / 2, 1.6, h, -2.42, 0.17, 0.11, x * 9); for (let q = x - w / 2; q < x + w / 2 - 0.05; q += 0.19) F.add(DRESS[1], q + 0.07, h, -2.52, 0.12, 0.11, 0.2); for (const dy of [0.45, 0.72]) F.add('#4a3a2a', x, 1.6 + dy, -2.41, 0.05, 0.14, 0.02, 0, 0.6); }
    const HOUSE = ['#e8d9b6', '#dcc79e', '#f0e4c6', '#d2bb90', '#e2cda4'], house = (x, z, y, w, h, sd) => { const t = pick(HOUSE, hash(sd)), n = Math.max(2, Math.round(h / 0.14));
      for (let i = 0; i < n; i++) for (let q = x - w / 2, c = 0; q < x + w / 2 - 0.02; q += 0.24, c++) F.add(t, q + Math.min(0.24, x + w / 2 - q) / 2, y + i * h / n, z - 0.25, Math.min(0.24, x + w / 2 - q) - 0.004, h / n - 0.004, 0.5, 0, 0.93 + 0.1 * hash(i * 3 + c + sd));
      F.add(hash(sd * 5) > 0.55 ? pick(['#c4805a', '#b6714f', '#cf9068'], hash(sd)) : pick(WALL, hash(sd * 3)), x, y + h, z - 0.25, w + 0.06, 0.07, 0.56); for (let k = 0; k < 2; k++) { const wx = x + (k - 0.5) * w * 0.5 + 0.05 * (hash(sd + k) - 0.5); F.add('#57422e', wx, y + h * 0.4, z + 0.005, 0.1, 0.16, 0.02, 0, 0.7); F.add('#57422e', wx, y + h * 0.4 + 0.16, z + 0.005, 0.064, 0.035, 0.02, 0, 0.7); F.add(DRESS[2], wx, y + h * 0.4 - 0.03, z + 0.02, 0.14, 0.03, 0.05); }
      if (hash(sd * 7) > 0.62) for (const [r, hh, k] of [[0.19, 0.09, 0], [0.155, 0.07, 1], [0.1, 0.05, 2], [0.03, 0.06, 3]]) { const yy = y + h + 0.07 + [0, 0.09, 0.16, 0.21][k]; F.add('#f3ead6', x, yy, z - 0.25, r * 2, hh, r * 1.3); F.add('#f3ead6', x, yy, z - 0.25, r * 1.3, hh - 0.002, r * 2); } };
    for (const [z, y, step, sd] of [[-3.3, 1.62, 0.95, 100], [-4.4, 2.15, 1.05, 200], [-5.6, 2.7, 1.2, 300]]) for (let x = -7 + 0.4 * hash(sd), i = 0; x < 7; i++) { const w = step * (0.6 + 0.3 * hash(sd + i * 1.3)); house(x + w / 2, z + 0.3 * (hash(sd + i * 3) - 0.5), y, w, 0.42 + 0.4 * hash(sd + i * 5), sd + i * 11); F.add(pick(SOIL, hash(i + sd)), x + w / 2, 1.56, z - 0.35, w + 0.3, y - 1.56, 0.7, 0, 0.8); x += w + 0.06 + 0.16 * hash(sd + i * 9); }
    for (const [x, z, y, h] of [[-0.55, -3.0, 1.62, 1.1], [0.42, -4.05, 2.1, 1.0], [-1.75, -4.1, 2.1, 1.1], [2.2, -3.05, 1.62, 1.0], [-3.2, -3.0, 1.62, 0.9]]) for (let i = 0; i < 16; i++) { const u = i / 15, w = 0.19 * Math.sin(Math.PI * (0.18 + 0.8 * u)); F.add(pick(['#3f5a34', '#4a6a3c', '#35502e'], hash(i + x)), x + 0.012 * Math.sin(i * 2), y + u * h, z, w, h / 14, w, i * 0.8); }
    // far hills behind the city, and the bright valley side seen from inside (+z)
    for (const [z, base, amp, bw, dir, pal] of [[-9, 3.2, 1.0, 0.6, -1, ['#c9b98c', '#bfae80', '#d3c498']], [-15, 4.2, 1.6, 0.9, -1, ['#bcc0b4', '#b0b6aa', '#c8cbbe']], [15, 1.3, 0.8, 0.7, 1, ['#d8c590', '#ccb884', '#e2d19e']], [24, 2.0, 1.4, 1.2, 1, ['#c3c4a8', '#b6b99c', '#d0d0b4']]])
      for (let x = -20; x < 20; x += bw) { const h = base + amp * vn(x * 0.25 + z, 0.5, 6), n = Math.max(3, Math.round(h / (bw * 0.55))); for (let i = 0; i < n; i++) F.add(pick(pal, hash(x * 3.1 + i * 7 + z)), x, i * h / n - 0.2, z + dir * i * 0.16 * bw, bw, h / n + 0.01, 1.2, 0, 0.9 + 0.16 * i / n); if (hash(x * 9 + z) > 0.55) F.add(pick(LEAF, hash(x)), x, h - 0.25, z + dir * (n * 0.16 * bw - 0.5), bw * 0.7, bw * 0.55, bw * 0.6); }
    for (let k = 0; k < 6; k++) { const z0 = 7.6 + k * 0.42, top = 0.68 + k * 0.1; for (let x = -4; x < 4; x += 0.4) V.add(pick(DRESS, hash(x * 3 + k * 9)), x + 0.2, -0.2, z0 + 0.21, 0.39, top + 0.2 + 0.008 * hash(x + k), 0.42, 0, 0.9 + 0.1 * hash(x * 5 + k)); }
    masonry(-7, 7, 1.18, 1.66, 10.3, 0.26, 0.12, 77); for (let x = -7; x < 7; x += 0.4) F.add(pick(DRESS, hash(x * 7)), x + 0.15, 1.66, 10.2, 0.22, 0.12, 0.2);
    for (const [x, z] of [[-2.4, 7.2], [2.5, 6.9], [-4.5, 9], [4.2, 9.4]]) tree(x, 0.5, z, 1.1, x * 3);
    for (const [x, , z] of [[-9, 0, -1], [9, 0, -1]]) F.add('#c2aa80', x, -0.3, z + 4, 4, 2.2, 14, 0, 0.9);
    V.add('#5a4a34', 0, -0.62, 1, 16, 0.3, 24, 0, 0.8, 0.1);
    V.done(); F.done();

    // ---- inside the mouth: self-lit, so it stays black until a flame lights it (colours recomputed from `inside`)
    const I = [], add = (t, x, y0, z, w, h, d, m = 1) => I.push([t, x, G + y0 + h / 2, z, w, h, d, m]), DIN = ['#a98d66', '#9b805b', '#b59a72', '#8e7452'];
    for (let z = -1.54; z > -5.0; z -= 0.11) { for (const s of [-1, 1]) for (let y = 0; y < 1.5; y += 0.095) add(pick(DIN, hash(y * 31 + z * 17 + s)), s * (0.85 + 0.09 * (vn(z * 4, y * 4, 40 + s) - 0.5) + 0.05 * (hash(y * 13 + z * 3) - 0.5)), y, z, 0.14, 0.094, 0.109, 0.7 + 0.5 * hash(z * 7 + y));
      for (let x = -0.84; x < 0.85; x += 0.11) { add(pick(DIN, hash(x * 13 + z * 5)), x, 1.42 - 0.2 * Math.abs(x) + 0.07 * (vn(x * 4, z * 3, 44) - 0.5) + 0.03 * hash(x * 5 + z), z, 0.108, 0.14, 0.108, 0.2 + 0.2 * hash(x + z * 3)); add(pick(DIN, hash(x * 7 + z * 23)), x, -0.2, z, 0.108, 0.2 + 0.022 * hash(x + z * 9), 0.108, 0.85); } }
    for (let x = -0.9; x < 0.91; x += 0.075) for (let y = 0; y < 1.55; y += 0.075) { const yc = y + 0.037, open = yc < A.spring ? Math.abs(x) < A.hw + 0.02 : Math.hypot(x, yc - A.spring) < A.hw + 0.02; if (!open) add(pick(DIN, hash(x * 19 + y * 41)), x, y, -1.49 - 0.035 * hash(x * 3 + y * 7), 0.077, 0.077, 0.05, 0.45 + 0.35 * hash(x * 7 + y * 3)); }
    for (let y = -0.1; y < 1.4; y += 0.16) for (let x = -0.95; x < 0.96; x += 0.19) add('#000000', x, y, -5.1, 0.2, 0.17, 0.05, 0);
    // the ledge across the way and the rock under the candles (snout)
    const LZ = MOUTH.ledge.z, LH = MOUTH.ledge.h;
    // thin slab on top (worn, cracked), rough recessed rock under it
    for (let x = -0.82, i = 0; x < 0.82; i++) { const w = 0.05 + 0.06 * hash(i * 3.7), cx = x + w / 2; x += w; for (let q = 0; q < 4; q++) { const zz = LZ - 0.165 + q * 0.09 + 0.02 * (hash(i * 5 + q) - 0.5) + (q ? 0 : 0.035 * vn(cx * 7, 1, 52)); add(pick(DIN, hash(i * 7 + q * 3)), cx, LH - 0.075, zz, w - 0.006, 0.067 + 0.008 * hash(i + q * 9) - (Math.abs(Math.abs(cx) - 0.14) < 0.08 ? 0.008 : 0), 0.084, 0.8 + 0.55 * hash(i * 11 + q)); } }
    for (let y = 0; y < LH - 0.08; y += 0.068) for (let x = -0.82 + 0.03 * (Math.round(y / 0.068) % 2), i = 0; x < 0.82; x += 0.085, i++) { const h = hash(i * 7.3 + y * 91); add(pick(DIN, h), x + 0.042, y, LZ + 0.02 + 0.07 * (vn(x * 5, y * 6, 50) - 0.5) + 0.03 * h, 0.08, 0.064, 0.2, (0.22 + 0.55 * (y / LH) ** 1.5) * (0.8 + 0.4 * hash(i + y * 13))); }
    for (let i = 0; i < 40; i++) { const x = (hash(i * 1.9) - 0.5) * 1.4, z = LZ - 0.13 + 0.26 * hash(i * 3.3), s = 0.012 + 0.024 * hash(i * 5.1); if (Math.abs(Math.abs(x) - 0.14) < 0.07) continue; add(pick(DIN, hash(i)), x, LH - 0.008, z, s * 1.3, s * 0.8, s, 1.25); }
    for (const s of [-1, 1]) for (const [dx, dz, w] of [[0, 0, 0.1], [0.028 * s, -0.035, 0.045], [-0.04 * s, 0.02, 0.036]]) add('#cdbd97', s * 0.14 + dx, LH - 0.012 - (dz ? 0.001 : 0), -2.46 + dz, w, 0.008, w * 0.75, 1);
    // the rock under the candles that could be a snout: long, lumpy, two slanted slits
    for (let iy = 0; iy < 11; iy++) for (let ix = -9; ix <= 9; ix++) { const g = 0.027, x = ix * g, y = 0.24 + iy * g, q = (x / (0.2 + 0.03 * vn(iy * 0.9, 2, 61))) ** 2 + ((y - 0.38) / 0.16) ** 2 + 0.3 * (vn(x * 14, y * 14, 62) - 0.5); if (q > 1.05) continue;
      const u = Math.abs(x) - 0.072 - (y - 0.45) * 0.5, nostril = Math.abs(u) < 0.016 && Math.abs(y - 0.445) < 0.035, front = LZ + 0.14 + 0.2 * Math.sqrt(Math.max(0, 1 - q * 0.85)) + 0.05 * (vn(x * 11, y * 11, 63) - 0.5) - (nostril ? 0.06 : 0); add(nostril ? '#120904' : pick(DIN, hash(ix * 7 + iy * 3)), x, y, (front + LZ + 0.1) / 2, g - 0.001, g - 0.001, front - LZ - 0.1, nostril ? 0.2 : 0.7 + 0.4 * (iy / 10) + 0.2 * hash(ix + iy * 5)); }
    for (let i = 0; i < 46; i++) { const x = (hash(i * 1.7) - 0.5) * 1.4, z = -1.7 - 2.4 * hash(i * 2.9), s = 0.04 + 0.09 * hash(i * 4.1); if (z < -2.2 && z > -2.75) continue; add(pick(DIN, hash(i)), x, 0, z, s * 1.3, s * 0.7, s, 1); }
    const inM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), inside = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), inM, I.length); { const M = new THREE.Matrix4(); I.forEach(([, x, y, z, w, h, d], i) => { M.makeScale(w, h, d); M.setPosition(x, y, z); inside.setMatrixAt(i, M); inside.setColorAt(i, new THREE.Color(0, 0, 0)); }); inside.frustumCulled = false; grp.add(inside); }
    const INC = I.map(([t, x, y, z, , , d, m]) => { const zf = z + d / 2, yy = y - G, spill = 0.055 * Math.exp(-Math.max(0, -1.46 - zf) * 4.2), dist = Math.hypot(x, yy - 0.78, z + 2.42), warm = clamp(1 - dist / 2.1) ** 1.6, near = clamp(1 - Math.hypot(x, yy - 0.62, z + 2.3) / 0.62); return { c: new THREE.Color(t), m, spill, warm, near }; });
    const tmp = new THREE.Color(); let last = '';
    const paint = (kin, eye, fl) => { const key = `${kin.toFixed(3)}|${eye.toFixed(3)}|${fl.toFixed(3)}`; if (key === last) return; last = key;
      INC.forEach((q, i) => { const w = kin * fl * q.warm * 1.55, e = eye * (1 - kin) * q.near * q.near * 0.2; tmp.setRGB(q.c.r * q.m * (q.spill * 0.8 + w * 1.0 + e * 1.0), q.c.g * q.m * (q.spill * 0.85 + w * 0.68 + e * 0.6), q.c.b * q.m * (q.spill + w * 0.4 + e * 0.2) + kin * 0.004 * q.m); inside.setColorAt(i, tmp); }); inside.instanceColor.needsUpdate = true; };

    // ---- two stub candles with flames
    const add2 = (hex, o = 1) => new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: o, depthWrite: false, fog: false });
    const glow = (par, hex, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.scale.set(s, s, 1); m.renderOrder = 4; par.add(m); return m; };
    const candles = [MOUTH.candleL, MOUTH.candleR].map(([x, y, z], i) => {
      const g = new THREE.Group(); g.position.set(x, G + LH, z); grp.add(g); const wax = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), h = y - G - LH - 0.04 + (i ? 0.004 : -0.004);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, h, 14), wax); body.position.y = h / 2; g.add(body);
      for (const [dx, dy, dz, hh] of [[0.03, h - 0.022, 0.012, 0.045], [-0.022, h - 0.012, 0.026, 0.026], [0.004, 0.006, 0.042, 0.012]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), wax); d.scale.y = hh / 0.022; d.position.set(dx, dy, dz); g.add(d); }
      const wick = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.018, 0.006), new THREE.MeshBasicMaterial({ color: '#1a0e06', fog: false })); wick.position.y = h + 0.008; g.add(wick);
      const fl = new THREE.Group(); fl.position.y = h + 0.012; g.add(fl);
      const tear = (r, H, m, ro) => { const o = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.7, 0.1], [1, 0.3], [0.8, 0.52], [0.42, 0.75], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * H)), 14), m); o.renderOrder = ro; fl.add(o); return o; };
      const outer = tear(0.025, 0.085, add2('#ff8a1e', 0.92), 5), core = tear(0.013, 0.052, add2('#ffe79a', 1), 6); core.position.set(0, 0.006, 0.014);
      const halo = glow(fl, '#ff9a30', 0.34, 0.7); halo.position.y = 0.04;
      return { g, fl, wax, outer, core, halo };
    });

    // ---- the dragon's eyes: the two flame points seen as almond eyes with slit pupils
    const eyeT = canvasTex(256, 128, (c, w, h) => { const P = () => { c.beginPath(); c.moveTo(6, 70); c.bezierCurveTo(60, 6, 170, -4, 250, 40); c.bezierCurveTo(210, 112, 90, 132, 6, 70); c.closePath(); };
      P(); const g = c.createRadialGradient(132, 62, 6, 132, 62, 130); for (const [p, q] of [[0, '#fff6b0'], [0.35, '#ffd12e'], [0.72, '#ff9a0a'], [1, '#c2500a']]) g.addColorStop(p, q); c.fillStyle = g; c.fill(); c.save(); P(); c.clip();
      c.fillStyle = '#140600'; c.beginPath(); c.moveTo(134, 4); c.quadraticCurveTo(166, 62, 134, 122); c.quadraticCurveTo(102, 62, 134, 4); c.fill();
      c.fillStyle = 'rgba(255,255,240,.95)'; c.beginPath(); c.arc(103, 40, 10, 0, 6.3); c.fill(); c.restore(); });
    const eyes = [MOUTH.candleL, MOUTH.candleR].map(([x, y], i) => { const s = i ? -1 : 1, g = new THREE.Group(); g.position.set(x * 1.06, y, -2.4); grp.add(g);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.scale.x = -s; m.rotation.z = -s * 0.2; m.renderOrder = 6; g.add(m);
      const gl = glow(g, '#ffa414', 0.34, 0.5); gl.position.z = -0.01; return { g, m, gl }; });

    // ---- pool water and its glints
    const water = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.86).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2f8f94', transparent: true, opacity: 0.72, depthWrite: false, fog: false })); water.position.set(0, G + MOUTH.waterH, -0.775); water.renderOrder = 1; grp.add(water);
    const NG = 46, glint = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), add2('#d8fbf2', 0.75), NG), GM = new THREE.Matrix4(); glint.renderOrder = 2; glint.frustumCulled = false; grp.add(glint);
    const sunPool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#ffe2a0', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sunPool.position.set(-0.2, G + 0.33, 0.6); sunPool.renderOrder = 2; grp.add(sunPool);

    const inv = new THREE.Matrix4();
    return { frame(k2, n, M, t) {
      const kin = clamp(M.inside ?? 0), eye = clamp(M.eyes ?? 0), bl = clamp(M.blink ?? 0), taken = (M.taken ?? 0) > 0.5, gust = clamp(M.gust ?? 0), u = R.u;
      const fl = 0.93 + 0.05 * Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1) + 0.03 * Math.sin(t * 17.3) - 0.45 * gust * (0.7 + 0.3 * Math.sin(t * 23));
      u.uAmb.value = [0.48, 0.54, 0.72]; u.uSun.value = [0.72, 0.58, 0.32]; u.uBnc.value = [0.16, 0.12, 0.06]; u.uMd.value = unit([-0.42, 0.72, 0.55]);
      u.uL.value = R.lamps.flatMap(([x, y, z, r]) => [x, G + y, z, r]); u.uC.value = R.lamps.flatMap(([, , , , c]) => c.map((v) => v * kin * fl));
      grp.updateWorldMatrix(true, false); u.uInv.value = inv.copy(grp.matrixWorld).invert().toArray();
      paint(kin, eye * (1 - 0.85 * bl), fl);
      candles.forEach((c, i) => { const on = !(taken && i === 0); c.g.visible = on && kin > 0.02; c.wax.color.setRGB(0.93 * kin * fl, 0.82 * kin * fl, 0.6 * kin * fl);
        const s = fl * (1 - 0.55 * gust) * (1 + 0.07 * Math.sin(t * 11 + i * 2.6)); c.fl.scale.set(1 + 0.5 * gust, Math.max(0.2, s), 1); c.fl.rotation.z = 0.07 * Math.sin(t * 6.1 + i) - gust * (1.05 + 0.2 * Math.sin(t * 19 + i));
        c.outer.material.opacity = 0.92 * kin; c.core.material.opacity = kin; c.halo.material.opacity = 0.62 * kin * fl; });
      eyes.forEach((e, i) => { const a = eye * (1 - kin); e.g.visible = a > 0.01 && !(taken && i === 0); e.m.material.opacity = a * (bl > 0.97 ? 0 : 1); e.m.scale.y = Math.max(0.04, 1 - bl); e.gl.material.opacity = 0.42 * a * (1 - 0.9 * bl) * (0.93 + 0.07 * Math.sin(t * 2.3)); e.gl.scale.set(0.36, 0.36 * (1 - 0.6 * bl), 1); });
      water.material.opacity = 0.72 + 0.03 * Math.sin(t * 1.3);
      for (let i = 0; i < NG; i++) { const x = -1.08 + 2.16 * hash(i * 1.7) + 0.05 * Math.sin(t * 0.8 + i), z = -1.12 + 0.72 * hash(i * 2.9), a = Math.max(0, Math.sin(t * (1.4 + hash(i)) + i * 2.1)) ** 2; GM.makeScale(0.11 * a * (0.5 + hash(i * 3)) + 1e-5, 0.003, 0.012); GM.setPosition(x, G + MOUTH.waterH + 0.004, z); glint.setMatrixAt(i, GM); } glint.instanceMatrix.needsUpdate = true;
      for (const [g, sd] of sways) g.rotation.z = 0.022 * Math.sin(t * 1.05 + sd) + 0.01 * Math.sin(t * 2.6 + sd * 2);
    } };
  }
  return { makeSiloamMouth };
}
