// @reel answer-that-ended-it
// set-goodnews.js: three built sets for "The Answer That Ended It" (2026-12-22): spots gnKitchen (small flat kitchen + dinner table + shelf of boxes),
// gnStairs (apartment stairwell from the side), gnStudio (deep teal-plum studio: host for the TV wall and the high-five row).
// Built to SET_QUALITY_BAR.md: instanced blocks with tone jitter (Lambert + own colour as emissive); canvas only for sky, city, sign, glows and light sheets.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Mood keys (spread onto a mood: ({ ...GN_MOODS.gnEvening, box: 1 }); moodMix() drops them): tint (block colour), em (block glow),
// kitchen: sun 0..1 (late sun), lamp 0..1 (table pendant), gold 0..1 (warm rims on every edge), box 0..1 (gold wash of the gift box);
// stairs: door 0..1 (the flat door swings open), lamps 0..1; studio: pool 0..1.
export const GROUND = -0.8;
const G0 = GROUND;

/** Kitchen, stage-local chibi metres, heights above ground (points carry y = GROUND). Back wall z -2.0, ceiling 2.6, side walls x +-2.6 (stepping outward toward the lens). Camera az -35..35, dist <= 6.
 *  shelf = [x0, x1] on the back wall, boards = the 3 board top heights; slots = 15 points (bottom board first, 5 per board left to right), y is the board top: stand a box (size <= 0.18) on it.
 *  table = [x0, x1, z0, z1] top tableH; tableTop = its centre; plates = the two plate centres (left, right), forks beside them; lamp = pendant bulb.
 *  seats = two seat points (left, right), pose { pos: seats[i], sit: 1, y: sitY, yaw: seatYaw[i] }. stand = [him (left), her (right)] for two-shots; centre = free single mark.
 *  door = spot just inside the landing door (left wall, doorZ = [z0, z1, h]). win = [x0, x1, y0, y1]; counter = [x0, x1, z0, z1] top counterH. */
export const GN_KITCHEN = { x: 2.6, back: -2.0, front: 8, h: 2.6,
  shelf: [-1.45, -0.35], boards: [0.95, 1.3, 1.65],
  slots: [0.95, 1.3, 1.65].flatMap((y) => [-1.34, -1.12, -0.9, -0.68, -0.46].map((x) => [x, G0 + y, -1.87])),
  table: [-0.5, 0.5, -1.05, -0.45], tableH: 0.42, tableTop: [0, G0 + 0.42, -0.75], plates: [[-0.29, G0 + 0.42, -0.72], [0.29, G0 + 0.42, -0.72]],
  seatH: 0.27, sitY: 0.2, seats: [[-0.72, G0, -0.75], [0.72, G0, -0.75]], seatYaw: [40, -40], lamp: [0, G0 + 1.75, -0.75],
  stand: [[-0.38, G0, 0.35], [0.38, G0, 0.35]], centre: [0, G0, 0.4],
  win: [0.2, 1.2, 0.9, 1.9], counter: [0.15, 2.45, -2.0, -1.6], counterH: 0.42,
  door: [-2.25, G0, -0.05], doorZ: [-0.45, 0.35, 1.45] };

/** Stairwell seen from the side. Walk line z (use it for every actor on the stairs). Lower landing x -2.6..-1.4 at ground; 14 steps (rise 0.1, run 0.17) from x0 -1.4
 *  up to x1 0.98; upper landing x 0.98..2.6 at height top 1.4. stepAt(x) = floor height in metres ABOVE GROUND (actor pos = [x, GROUND + stepAt(x), z]); rampAt = the same without steps (for cameras).
 *  steps[i] = standing point on tread i. Marks carry their true y. lower = letter landing, bottom = foot of the stairs, mid = half way, upper = outside their door, atDoor = close to it.
 *  door = [x0, x1] of flat door no. 7 on the back wall, opens with mood key door 0..1. mail = mailbox bank [x0, x1, y0, y1], street = glass street door [x0, x1, y1]. */
const stepAt = (x) => (x < -1.4 ? 0 : Math.min(14, Math.floor((x + 1.4) / 0.17 + 1e-6) + 1) * 0.1);
const rampAt = (x) => Math.min(1.4, Math.max(0, (x + 1.4) / 2.38 * 1.4));
export const GN_STAIRS = { z: -0.35, back: -1.0, front: 0.1, x0: -1.4, x1: 0.98, run: 0.17, rise: 0.1, n: 14, top: 1.4, stepAt, rampAt,
  steps: Array.from({ length: 14 }, (_, i) => [-1.4 + 0.17 * (i + 0.5), G0 + 0.1 * (i + 1), -0.35]),
  lower: [-2.0, G0, -0.35], bottom: [-1.55, G0, -0.35], mid: [-0.21, G0 + 0.8, -0.35], upper: [1.45, G0 + 1.4, -0.35], atDoor: [1.75, G0 + 1.4, -0.55],
  door: [1.55, 2.15], doorH: 1.4, mail: [-1.86, -1.36, 0.62, 1.12], street: [-2.52, -1.96, 1.5] };

/** Studio. Back wall z -2.4; wall = [x0, x1, y0, y1] is the plain area kept for the TV wall (stand TVs in front of z back). host = front mark (s17/s18),
 *  row = five marks behind him (the high-five row), pair = two-shot marks. pool = centre of the lit floor. */
export const GN_STUDIO = { x: 3.6, back: -2.4, front: 8, h: 3.4, wall: [-1.6, 1.6, 0.25, 2.7], host: [0, G0, 0.35],
  row: [[-1.05, G0, -0.85], [-0.55, G0, -1.0], [0.0, G0, -1.1], [0.55, G0, -1.0], [1.05, G0, -0.85]], pair: [[-0.5, G0, 0], [0.5, G0, 0]], pool: [0, G0, -0.1] };

const sp = (room) => ({ at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room });
export const GNKITCHEN_SPOT = sp('gnKitchen'), GNSTAIRS_SPOT = sp('gnStairs'), GNSTUDIO_SPOT = sp('gnStudio');

const md = (o) => ({ gain: '#ffffff', lift: '#030303', sat: 1.05, exposure: 1.0, vig: 0.22, hour: 23.5, fjGain: '#ffffff', fjExposure: 1.0, card: [1, 0.95, 0.88], fog: '#181820', key: 0, tint: '#ffffff', em: 1, ...o });
export const GN_MOODS = {
  gnEvening:    md({ gain: '#fff0dc', lift: '#060302', sat: 1.1, vig: 0.2, card: [1.0, 0.93, 0.83], fog: '#2a1c16', key: 1, tint: '#fff2e2', em: 0.86, sun: 1, lamp: 0.35, gold: 0, box: 0 }),
  gnDinner:     md({ gain: '#dce0ff', lift: '#02030a', sat: 0.94, vig: 0.42, fjGain: '#f2f0fa', card: [1.0, 0.95, 0.94], fog: '#0c1020', tint: '#8792c0', em: 0.74, sun: 0, lamp: 1, gold: 0, box: 0 }),
  gnGold:       md({ gain: '#fff0cc', lift: '#090501', sat: 1.14, vig: 0.26, card: [1.0, 0.91, 0.74], fog: '#2c1e0c', key: 1, tint: '#f8dcb0', em: 0.84, sun: 0.3, lamp: 0.7, gold: 1, box: 1 }),
  gnStairsDay:  md({ gain: '#fff6ea', lift: '#030302', sat: 1.08, vig: 0.24, card: [1.0, 0.96, 0.9], fog: '#cfdde8', key: 1, tint: '#fff6ea', em: 0.68, sun: 1, lamps: 0.3, door: 0 }),
  gnStairsDusk: md({ gain: '#e4dcff', lift: '#05040c', sat: 0.98, vig: 0.38, fjGain: '#f4eefc', card: [0.9, 0.82, 0.84], fog: '#141228', tint: '#9a90c0', em: 0.72, sun: 0, lamps: 1, door: 0 }),
  gnStudioDim:  md({ gain: '#eef0ff', lift: '#03040a', sat: 1.06, vig: 0.34, card: [0.98, 0.94, 0.94], fog: '#101824', key: 0, tint: '#ffffff', em: 0.8, pool: 1 }),
};

export function goodnewsSets({ THREE, tools, hh }) {
  const clamp = (v) => Math.min(1, Math.max(0, v)), pick = (a, r) => a[Math.floor(clamp(r) * 0.9999 * a.length)];

  /** shared kit: block batcher (one InstancedMesh per tone), flat boxes, glow sprites, light sheets, mood tinting */
  function kit(grp) {
    const T = tools(grp), { G, canvasTex, shade } = T, mats = [], cache = new Map(), geo = new THREE.BoxGeometry(1, 1, 1), FX = [];
    const mat = (c, e = 0.3) => { let m = cache.get(c + e); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, fog: false }); mats.push({ m, c: new THREE.Color(c), e }); cache.set(c + e, m); } return m; };
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const tn = (hex, n = 5, s = 0.07) => Array.from({ length: n }, (_, i) => shade(hex, 1 - s + 2 * s * i / (n - 1)));
    const batch = (parent = grp) => {
      const by = new Map(), V = (c, x0, x1, y0, y1, z0, z1) => { let l = by.get(c); if (!l) by.set(c, (l = [])); l.push(x0, x1, y0, y1, z0, z1); };
      V.flush = () => { const M = new THREE.Matrix4();
        for (const [c, l] of by) { const im = new THREE.InstancedMesh(geo, mat(c), l.length / 6);
          for (let i = 0; i < l.length; i += 6) { M.makeScale(Math.abs(l[i + 1] - l[i]), Math.abs(l[i + 3] - l[i + 2]), Math.abs(l[i + 5] - l[i + 4])); M.setPosition((l[i] + l[i + 1]) / 2, G + (l[i + 2] + l[i + 3]) / 2, (l[i + 4] + l[i + 5]) / 2); im.setMatrixAt(i / 6, M); }
          im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; parent.add(im); } by.clear(); };
      return V; };
    const box = (c, x0, x1, y0, y1, z0, z1, parent = grp) => { const o = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c); o.scale.set(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    const radial = (stops) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), dark = radial([[0, 'rgba(0,0,0,.9)'], [0.55, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    const glow = (hex, x, y, z, s, fn) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: hex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); o.scale.set(s, s, 1); o.position.set(x, G + y, z); o.renderOrder = 5; grp.add(o); FX.push([o.material, fn]); return o; };
    const sheet = (map, hex, w, h, x, y, z, fn, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: hex, transparent: true, depthWrite: false, fog: false, opacity: 0, side: THREE.DoubleSide, ...o })); m.position.set(x, G + y, z); m.renderOrder = 4; grp.add(m); FX.push([m.material, fn]); return m; };
    const shadow = (x, z, w, d, a = 0.45, y = 0.016) => { const m = sheet(dark, '#000000', w, d, x, y, z, () => a); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; };
    const tint = new THREE.Color(), GOLD = new THREE.Color('#ffd27a');
    const apply = (M, extra = 0) => { tint.set(M.tint ?? '#ffffff').lerp(GOLD, 0.18 * extra); const em = (M.em ?? 1) + 0.12 * extra; for (const { m, c, e } of mats) { m.color.copy(c).multiply(tint); m.emissive.copy(c).multiply(tint); m.emissiveIntensity = e * em; } };
    const fx = (s) => { for (const [m, fn] of FX) m.opacity = Math.max(0, fn(s)); };
    /** plank floor running along x */
    const planks = (V, tones, x0, x1, z0, z1, s = 0.16, seed = 0, y = 0) => { for (let r = 0, z = z0; z < z1 - 1e-6; r++, z += s) { let x = x0 - hh(r * 3.7 + seed); while (x < x1) { const L = 0.6 + 0.8 * hh(x * 5.3 + r * 11.1 + seed), a = Math.max(x, x0), b = Math.min(x + L, x1);
      if (b - a > 0.02) V(pick(tones, hh(x * 2.9 + r * 7.3 + seed)), a + 0.004, b - 0.004, y - 0.07, y - 0.014 * hh(x * 1.3 + r * 4.9), z + 0.005, Math.min(z1, z + s) - 0.005); x += L; } } };
    /** running-bond block wall facing +z, front face at z (jitter recesses only) */
    const wallZ = (V, tones, x0, x1, y0, y1, z, { bw = 0.24, bh = 0.14, t = 0.1, jit = 0.022, seed = 0 } = {}) => { let r = Math.round(y0 / bh); for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const top = Math.min(y1, y + bh);
      for (let x = x0 - (r % 2 ? bw / 2 : 0); x < x1 - 1e-6; x += bw) { const p = Math.max(x, x0), q = Math.min(x + bw, x1); if (q - p < 0.01) continue; const k = hh(x * 13.3 + y * 7.7 + seed);
        V(pick(tones, hh(x * 3.7 + y * 19 + seed)), p, q, y, top, z - t, z - jit * k); } } };
    /** leafy clump of cubes */
    const clump = (V, tones, x, y, z, r, n, seed, s = 0.08, ky = 0.8) => { for (let i = 0; i < n; i++) { const a = hh(i * 3.1 + seed) * 6.283, d = Math.sqrt(hh(i * 7.7 + seed)) * r, q = s * (0.75 + 0.5 * hh(i + seed)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = y + (hh(i * 1.3 + seed) - 0.3) * r * ky * (1 - d / (r + 1e-6) * 0.6); V(pick(tones, hh(i * 5.3 + seed)), px - q / 2, px + q / 2, py, py + q, pz - q / 2, pz + q / 2); } };
    const vine = (V, tones, x, y, z, len, seed) => { for (let k = 0, yy = y; yy > y - len; k++, yy -= 0.05) { const px = x + 0.025 * Math.sin(k * 1.3 + seed), pz = z + 0.02 * Math.cos(k * 1.7 + seed), q = 0.035 + 0.025 * hh(k * 3.3 + seed); V(pick(tones, hh(k * 2.9 + seed)), px - q / 2, px + q / 2, yy - q, yy, pz - q / 2, pz + q / 2); } };
    /** potted plant standing on height y */
    const plant = (V, x, z, y, r, seed, leaves = 16) => { const P = tn('#b8664a', 3, 0.08), GR = tn('#4a8a52', 5, 0.18); for (let j = 0; j < 3; j++) V(P[j], x - r * 0.55 - 0.006 * j, x + r * 0.55 + 0.006 * j, y + j * r * 0.33, y + (j + 1) * r * 0.33, z - r * 0.55 - 0.006 * j, z + r * 0.55 + 0.006 * j); clump(V, GR, x, y + r * 1.35, z, r, leaves, seed, r * 0.6, 1.3); };
    return { ...T, mat, flat, tn, batch, box, radial, soft, glow, sheet, shadow, apply, fx, planks, wallZ, clump, vine, plant };
  }

  // ---------------------------------------------------------------- the flat kitchen
  function makeGnKitchen(grp) {
    const K = kit(grp), { canvasTex, batch, box, tn, glow, sheet, shadow, soft, flat, planks, wallZ, light, plant, vine, clump } = K, R = GN_KITCHEN, X = R.x, B = R.back, F = R.front, H = R.h, [wx0, wx1, wy0, wy1] = R.win;
    const V = batch(), WAL = tn('#e3c7a6', 6, 0.055), WAS = tn('#cfae90', 5, 0.06), PLK = tn('#a9764c', 6, 0.15), CEI = tn('#d9d2c6', 4, 0.04), BEAM = tn('#8a6442', 4, 0.1), TILE = tn('#8fbdb6', 5, 0.09), CAB = tn('#4f7f86', 5, 0.09), TOP = tn('#c89a66', 4, 0.09), WOOD = tn('#9a6a44', 5, 0.11), GRN = tn('#4a8a52', 5, 0.18), trim = '#f4eee2';
    box('#3e2f24', -6, 6, -0.3, -0.075, B - 0.3, F); planks(V, PLK, -6, 6, B, F, 0.17, 5);
    // back wall with the window hole
    for (const [a, b, c, d, s] of [[-X - 0.1, wx0, 0, H, 1], [wx1, X + 0.1, 0, H, 2], [wx0, wx1, 0, wy0, 3], [wx0, wx1, wy1, H, 4]]) { wallZ(V, WAL, a, b, c, d, B, { bw: 0.2, bh: 0.12, seed: s }); box('#a58a70', a, b, c, d, B - 0.18, B - 0.11); }
    // side walls stepping outward toward the lens
    const sideX = (z) => X + Math.max(0, z - 0.6) * 0.62;
    const [dz0, dz1, dh] = R.doorZ;
    for (const s of [-1, 1]) for (let z = B, i = 0; z < F - 0.5; i++) { const d = z < 1.6 ? 0.2 : 0.45, x = sideX(z);
      for (let y = 0, j = 0; y < H - 1e-6; y += 0.13, j++) { if (s < 0 && z + d / 2 > dz0 && z + d / 2 < dz1 && y + 0.06 < dh) continue; const jt = 0.02 * hh(i * 3.1 + j * 7.7 + s + 3); V(pick(WAS, hh(i * 5.9 + j * 2.3 + s * 3 + 7)), s < 0 ? -x - 0.3 : x + jt, s < 0 ? -x - jt : x + 0.3, y, Math.min(H, y + 0.13), z, z + d); } z += d; }
    // landing door in the left wall
    { const DR = tn('#7e9a86', 4, 0.08); for (let i = 0; i < 4; i++) V(DR[i], -X - 0.1, -X + 0.012 * hh(i), 0, dh, dz0 + i * (dz1 - dz0) / 4, dz0 + (i + 1) * (dz1 - dz0) / 4); box(trim, -X, -X + 0.05, 0, dh + 0.07, dz0 - 0.07, dz0); box(trim, -X, -X + 0.05, 0, dh + 0.07, dz1, dz1 + 0.07); box(trim, -X, -X + 0.05, dh, dh + 0.07, dz0, dz1); box('#e8c860', -X + 0.02, -X + 0.07, 0.68, 0.72, dz1 - 0.14, dz1 - 0.07); }
    // ceiling, beams, skirting
    for (let i = 0; i < 24; i++) for (let k = 0; k < 24; k++) { const x0 = -6 + i * 0.5, z0 = B - 0.1 + k * 0.42; V(pick(CEI, hh(i * 3.3 + k * 8.1)), x0, x0 + 0.5, H + 0.015 * hh(i * 9 + k * 2), H + 0.12, z0, z0 + 0.42); }
    for (const z of [-1.1, 0.5, 2.1]) for (let i = 0; i < 24; i++) { const x0 = -3.6 + i * 0.3; V(pick(BEAM, hh(i * 4.3 + z * 7)), x0, x0 + 0.3, H - 0.11 - 0.008 * hh(i + z), H + 0.02, z - 0.06, z + 0.06); }
    for (let i = 0; i < 26; i++) { const x0 = -X + i * 0.2; V(pick(BEAM, hh(i * 2.2)), x0, x0 + 0.2, 0, 0.08, B, B + 0.016 + 0.006 * hh(i)); }

    // ---- window: city at late sun (cross-faded to night), frame, sill herbs, short curtains
    const cityT = (day) => canvasTex(320, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of day ? [[0, '#6f9fd8'], [0.55, '#f7c890'], [1, '#ffd9a0']] : [[0, '#0b1330'], [1, '#2c3c6a']]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (day) { c.fillStyle = '#fff3cc'; c.beginPath(); c.arc(w * 0.7, h * 0.46, 28, 0, 7); c.fill(); } else { c.fillStyle = '#eef2ff'; c.beginPath(); c.arc(w * 0.72, h * 0.22, 17, 0, 7); c.fill(); for (let i = 0; i < 30; i++) c.fillRect(hh(i * 3.1) * w, hh(i * 7.7) * h * 0.4, 3, 3); }
      for (let i = 0; i < 8; i++) { const ht = 0.22 + 0.36 * hh(i * 5.3 + 1), x0 = i * w / 8; c.fillStyle = day ? ['#8a6e86', '#a07a7c', '#6e6488'][i % 3] : '#10162c'; c.fillRect(x0, h * (1 - ht), w / 8 + 1, h * ht);
        for (let y = h * (1 - ht) + 10; y < h - 8; y += 20) for (let x = x0 + 7; x < x0 + w / 8 - 8; x += 15) if (hh(x * 0.37 + y * 1.3) > 0.5) { c.fillStyle = day ? 'rgba(255,228,170,.75)' : '#ffd88a'; c.fillRect(x, y, 7, 9); } } });
    const paneMat = (map) => new THREE.MeshBasicMaterial({ map, fog: false, transparent: true });
    const paneN = paneMat(cityT(false)), paneD = paneMat(cityT(true));
    box(paneN, wx0 - 0.04, wx1 + 0.04, wy0 - 0.04, wy1 + 0.04, B - 0.104, B - 0.1); box(paneD, wx0 - 0.04, wx1 + 0.04, wy0 - 0.04, wy1 + 0.04, B - 0.096, B - 0.092).renderOrder = 2;
    for (const x of [wx0, (wx0 + wx1) / 2, wx1]) box(trim, x - 0.022, x + 0.022, wy0, wy1, B - 0.08, B + 0.02); for (const y of [wy0, (wy0 + wy1) / 2 + 0.06, wy1]) box(trim, wx0 - 0.022, wx1 + 0.022, y - 0.022, y + 0.022, B - 0.08, B + 0.024); box(trim, wx0 - 0.07, wx1 + 0.07, wy0 - 0.07, wy0 - 0.022, B - 0.06, B + 0.1);
    const CUR = tn('#d8795a', 4, 0.09); for (const [a, s] of [[wx0 - 0.17, 1], [wx1 + 0.02, 2]]) for (let i = 0; i < 4; i++) V(pick(CUR, hh(i * 3.7 + s)), a + i * 0.038, a + (i + 1) * 0.038, wy0 - 0.02, wy1 + 0.07, B + 0.03, B + 0.055 + (i % 2) * 0.022);
    box('#4a4048', wx0 - 0.22, wx1 + 0.22, wy1 + 0.07, wy1 + 0.095, B + 0.04, B + 0.07);
    for (const [x, r] of [[wx0 + 0.14, 0.07], [wx0 + 0.34, 0.055], [wx1 - 0.14, 0.08]]) plant(V, x, B + 0.05, wy0 - 0.02, r, x * 11, 12);

    // ---- counter run, tiles, stove, hood, kettle, cupboards (right of centre)
    const [cx0, cx1, cz0, cz1] = R.counter, cH = R.counterH;
    for (let i = 0; i < 6; i++) { const w = (cx1 - cx0) / 6, x = cx0 + i * w; V(pick(CAB, hh(i * 3.7 + 11)), x, x + w - 0.01, 0.06, cH - 0.035, cz0, cz1 - 0.012 * hh(i * 5.3)); V(pick(TOP, hh(i * 6.1 + 2)), x - (i ? 0 : 0.03), x + w, cH - 0.035, cH - 0.004 * hh(i), cz0, cz1 + 0.035); box('#e8c860', x + 0.11, x + w - 0.11, cH - 0.11, cH - 0.09, cz1 - 0.012, cz1 + 0.014); }
    box('#22282c', cx0 + 0.02, cx1 - 0.02, 0, 0.06, cz0, cz1 - 0.05);
    for (let i = 0; i < 23; i++) for (let j = 0; j < 4; j++) { const x = cx0 + i * 0.1, y = cH + j * 0.11; if (x + 0.098 > wx0 - 0.02 && x < wx1 + 0.02 && y + 0.1 > wy0 - 0.07) continue; V(pick(TILE, hh(i * 4.1 + j * 9.3 + 1)), x, x + 0.096, y, y + 0.106, B - 0.002, B + 0.008 + 0.008 * hh(i * 7.7 + j * 2.9)); }
    // stove + pot + hood
    box('#d8dce0', 1.32, 1.82, 0.06, cH + 0.004, cz1 - 0.02, cz1 + 0.012); box('#2a2e34', 1.34, 1.8, cH, cH + 0.012, cz0 + 0.05, cz1); box('#1c2026', 1.39, 1.75, 0.1, 0.27, cz1 + 0.012, cz1 + 0.018); for (let i = 0; i < 4; i++) box('#3a4048', 1.38 + i * 0.11, 1.42 + i * 0.11, 0.3, 0.34, cz1 + 0.012, cz1 + 0.03);
    const POT = tn('#c8503c', 3, 0.08); V(POT[1], 1.39, 1.57, cH + 0.012, cH + 0.12, B + 0.1, B + 0.27); V(POT[2], 1.38, 1.58, cH + 0.12, cH + 0.14, B + 0.09, B + 0.28); box('#2a2826', 1.46, 1.5, cH + 0.14, cH + 0.165, B + 0.16, B + 0.2); box('#2a2826', 1.34, 1.39, cH + 0.08, cH + 0.1, B + 0.16, B + 0.2); box('#2a2826', 1.57, 1.62, cH + 0.08, cH + 0.1, B + 0.16, B + 0.2);
    const HOOD = tn('#b8c0c6', 3, 0.05); V(HOOD[0], 1.34, 1.8, 0.98, 1.08, B, B + 0.3); V(HOOD[1], 1.44, 1.7, 1.08, 1.18, B, B + 0.22); V(HOOD[2], 1.51, 1.63, 1.18, H, B, B + 0.14);
    // upper cupboards and an open rail with cups
    for (let i = 0; i < 2; i++) { const x = 1.86 + i * 0.34; V(pick(CAB, hh(i * 8.3 + 5)), x, x + 0.33, 1.12, 1.82, B, B + 0.24); box('#e8c860', i ? x + 0.03 : x + 0.28, i ? x + 0.05 : x + 0.3, 1.2, 1.34, B + 0.24, B + 0.262); }
    box('#3a3030', wx1 + 0.04, 2.5, 0.8, 0.815, B + 0.03, B + 0.045); for (let i = 0; i < 5; i++) { const x = 1.9 + i * 0.12; box(['#f1ede4', '#d9a441', '#c8664a', '#f1ede4', '#5b8fa8'][i], x, x + 0.065, 0.7, 0.78, B + 0.02, B + 0.085); }
    // counter clutter: kettle, jars, board, fruit
    box('#e2b640', 0.3, 0.44, cH, cH + 0.13, B + 0.14, B + 0.28); box('#2a2826', 0.33, 0.41, cH + 0.13, cH + 0.16, B + 0.17, B + 0.25); box('#2a2826', 0.44, 0.48, cH + 0.04, cH + 0.11, B + 0.19, B + 0.23);
    for (let i = 0; i < 3; i++) { const x = 0.62 + i * 0.09; box(['#f1ede4', '#e6c98a', '#d6a0a0'][i], x, x + 0.07, cH, cH + 0.11 + 0.03 * (i % 2), B + 0.06, B + 0.13); box('#8c6a48', x, x + 0.07, cH + 0.11 + 0.03 * (i % 2), cH + 0.13 + 0.03 * (i % 2), B + 0.06, B + 0.13); }
    box('#c49a66', 1.0, 1.2, cH, cH + 0.25, B + 0.03, B + 0.055).rotation.x = 0.1;
    for (let i = 0; i < 6; i++) { const x = 2.0 + 0.055 * (i % 3), y = cH + 0.02 + (i > 2 ? 0.05 : 0); V(['#e08a2a', '#c8402a', '#e0c040', '#7aa040', '#e08a2a', '#c8402a'][i], x, x + 0.052, y, y + 0.052, B + 0.16, B + 0.212); } box('#8c6a48', 1.97, 2.19, cH, cH + 0.025, B + 0.13, B + 0.25);
    plant(V, 2.34, B + 0.2, cH, 0.09, 41, 14);
    // fridge at the far right
    const FRG = tn('#d6dde0', 3, 0.035); for (let j = 0; j < 8; j++) V(pick(FRG, hh(j * 3.3 + 8)), 2.48, 2.6, j * 0.2, (j + 1) * 0.2, B, B + 0.5);

    // ---- the shelf: three boards, brackets, nothing on them (the boxes are props); a clock above, a cork note board + trailing plant outside its ends
    const [sx0, sx1] = R.shelf;
    for (const y of R.boards) { for (let i = 0; i < 5; i++) V(pick(WOOD, hh(y * 7 + i * 3.1)), sx0 - 0.05 + i * (sx1 - sx0 + 0.1) / 5, sx0 - 0.05 + (i + 1) * (sx1 - sx0 + 0.1) / 5, y - 0.045, y, B, B + 0.24); box('#6a4630', sx0 - 0.05, sx1 + 0.05, y - 0.06, y - 0.045, B + 0.215, B + 0.24);
      for (const x of [sx0 + 0.02, sx1 - 0.02]) { box('#3a3036', x - 0.012, x + 0.012, y - 0.16, y - 0.045, B, B + 0.022); box('#3a3036', x - 0.012, x + 0.012, y - 0.07, y - 0.045, B, B + 0.17); } }
    const clockT = canvasTex(128, 128, (c) => { c.fillStyle = '#f8f1e0'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#3a2c28'; c.lineWidth = 9; c.stroke(); c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(90, 78); c.stroke(); });
    const clockM = new THREE.MeshBasicMaterial({ map: clockT, transparent: true, fog: false }); const clock = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), clockM); clock.position.set(-0.9, G0 + 2.08, B + 0.02); grp.add(clock);
    // pictures and a cork board left of the shelf
    { const pic = (x, y, w, h, c1, c2) => { box('#6a4630', x - w / 2 - 0.03, x + w / 2 + 0.03, y - h / 2 - 0.03, y + h / 2 + 0.03, B, B + 0.035); box('#f4f1ea', x - w / 2, x + w / 2, y - h / 2, y + h / 2, B, B + 0.042);
        box(c1, x - w / 2 + 0.035, x + w / 2 - 0.035, y - h / 2 + 0.035, y + h / 2 - 0.035, B, B + 0.048); box(c2, x - w / 4, x + w / 5, y - h / 2 + 0.035, y, B, B + 0.052); };
      pic(-1.88, 1.56, 0.34, 0.42, '#f0b070', '#4a6a9a'); pic(-1.84, 1.1, 0.24, 0.28, '#9ccbf0', '#3e5a2e'); pic(-0.08, 1.56, 0.22, 0.28, '#e8c4a0', '#7a2e2a');
      box('#a87a4c', -2.45, -2.1, 0.95, 1.4, B, B + 0.03); for (const [a, b, c] of [[-2.4, 1.2, '#f4f1ea'], [-2.25, 1.05, '#f6d860'], [-2.24, 1.24, '#9ad0e0']]) box(c, a, a + 0.11, b, b + 0.12, B, B + 0.04); }
    // under the shelf: a low crate of bottles, a herb pot and a small stool
    { const CR = tn('#b08a52', 4, 0.1); for (let j = 0; j < 3; j++) V(CR[j], -1.4, -0.98, 0.02 + j * 0.085, 0.09 + j * 0.085, B + 0.04, B + 0.32); for (let i = 0; i < 3; i++) { const x = -1.35 + i * 0.13; box(['#3f6a4a', '#8a3a30', '#3f5a70'][i], x, x + 0.08, 0.26, 0.44, B + 0.12, B + 0.2); box('#d8c890', x + 0.025, x + 0.055, 0.44, 0.5, B + 0.145, B + 0.175); } shadow(-1.19, B + 0.25, 0.65, 0.45); }
    plant(V, -0.62, B + 0.22, 0, 0.17, 63, 20);
    // tall plant in the back-left corner, hanging planter with vines
    { const x = -2.28, z = -1.7; plant(V, x, z, 0, 0.2, 77, 18); box('#5a4030', x - 0.02, x + 0.02, 0.2, 0.95, z - 0.02, z + 0.02); for (let j = 0; j < 4; j++) clump(V, GRN, x + 0.07 * Math.sin(j * 2.1), 0.6 + j * 0.17, z + 0.05 * Math.cos(j * 1.7), 0.2 - j * 0.02, 12, j * 13 + 3, 0.09, 0.5); }
    for (const [x, z] of [[-1.75, -1.35], [1.55, -1.2]]) { box('#cfc4a8', x - 0.004, x + 0.004, 2.12, H - 0.1, z - 0.004, z + 0.004); const P = tn('#b8664a', 3, 0.08); V(P[1], x - 0.09, x + 0.09, 1.98, 2.12, z - 0.09, z + 0.09); clump(V, GRN, x, 2.14, z, 0.14, 16, x * 5, 0.07, 0.8); for (let i = 0; i < 5; i++) vine(V, GRN, x + 0.1 * Math.cos(i * 1.257), 2.1, z + 0.1 * Math.sin(i * 1.257), 0.14 + 0.26 * hh(i * 3.7 + x), i * 5); }

    // ---- rug, table, two chairs, plates + forks + glasses, pendant
    const RC = tn('#e2d3bc', 4, 0.05), RA = tn('#b8624a', 3, 0.06), RN = tn('#3f5a68', 3, 0.06);
    for (let i = 0; i < 22; i++) for (let k = 0; k < 11; k++) { const e = Math.min(i, k, 21 - i, 10 - k), pal = e === 0 ? RN : e === 2 ? RA : (i + k) % 6 === 0 && e > 2 ? RN : RC; V(pick(pal, hh(i * 5.7 + k * 3.1 + 9)), -1.1 + i * 0.1, -1.0 + i * 0.1, 0, 0.007 + 0.005 * hh(i * 2.3 + k * 7.9), -1.3 + k * 0.1, -1.2 + k * 0.1); }
    const [tx0, tx1, tz0, tz1] = R.table, tH = R.tableH;
    for (let k = 0; k < 4; k++) V(pick(TOP, hh(k * 3.7 + 6)), tx0, tx1, tH - 0.045, tH - 0.003 * hh(k * 9.1), tz0 + k * (tz1 - tz0) / 4, tz0 + (k + 1) * (tz1 - tz0) / 4);
    for (const x of [tx0 + 0.07, tx1 - 0.07]) for (const z of [tz0 + 0.07, tz1 - 0.07]) box('#6a4630', x - 0.028, x + 0.028, 0, tH - 0.045, z - 0.028, z + 0.028);
    box('#7a5438', tx0 + 0.07, tx1 - 0.07, tH - 0.1, tH - 0.045, tz0 + 0.08, tz0 + 0.1);
    for (const [s, p] of [[-1, R.seats[0]], [1, R.seats[1]]]) { const x = p[0], z = p[2], sH = R.seatH;
      for (let k = 0; k < 3; k++) V(pick(WOOD, hh(k * 3 + s)), x - 0.15, x + 0.15, sH - 0.04, sH, z - 0.16 + k * 0.107, z - 0.16 + (k + 1) * 0.107);
      for (const dx of [-0.12, 0.12]) for (const dz of [-0.13, 0.13]) box('#5a3c28', x + dx - 0.022, x + dx + 0.022, 0, sH - 0.04, z + dz - 0.022, z + dz + 0.022);
      for (const dz of [-0.14, -0.045]) box('#5a3c28', x + s * 0.15 - 0.022, x + s * 0.15 + 0.022, sH - 0.04, 0.66, z + dz - 0.022, z + dz + 0.022); for (const y of [0.46, 0.58]) box(WOOD[2], x + s * 0.15 - 0.018, x + s * 0.15 + 0.018, y, y + 0.07, z - 0.15, z - 0.035); shadow(x, z, 0.55, 0.5, 0.4); }
    for (const [px, , pz] of R.plates) { const s = px < 0 ? -1 : 1; box('#f6f2ea', px - 0.11, px + 0.11, tH, tH + 0.012, pz - 0.08, pz + 0.08); box('#f6f2ea', px - 0.08, px + 0.08, tH, tH + 0.012, pz - 0.11, pz + 0.11);
      V('#d8a050', px - 0.055, px + 0.01, tH + 0.012, tH + 0.042, pz - 0.05, pz + 0.01); V('#5a9a4a', px + 0.0, px + 0.055, tH + 0.012, tH + 0.035, pz - 0.015, pz + 0.05); V('#c84a34', px - 0.04, px + 0.0, tH + 0.012, tH + 0.037, pz + 0.02, pz + 0.055);
      box('#c9d0d8', px - s * 0.155 - 0.006, px - s * 0.155 + 0.006, tH, tH + 0.008, pz - 0.06, pz + 0.07); for (const d of [-0.014, 0, 0.014]) box('#c9d0d8', px - s * 0.155 + d - 0.003, px - s * 0.155 + d + 0.003, tH, tH + 0.008, pz - 0.1, pz - 0.06);
      box(new THREE.MeshLambertMaterial({ color: '#bfe0f0', emissive: '#bfe0f0', emissiveIntensity: 0.25, transparent: true, opacity: 0.6 }), px - s * 0.12 - 0.025, px - s * 0.12 + 0.025, tH, tH + 0.085, tz0 + 0.07, tz0 + 0.12); }
    shadow(0, -0.75, 1.5, 0.95, 0.45);
    // pendant lamp over the table
    const [lx, ly, lz] = [R.lamp[0], R.lamp[1] - G0, R.lamp[2]];
    box('#2c2c30', -0.005, 0.005, ly + 0.14, H - 0.1, lz - 0.005, lz + 0.005);
    const shadeM = new THREE.MeshLambertMaterial({ color: '#d98a3c', emissive: '#d98a3c', emissiveIntensity: 0.4, side: THREE.DoubleSide, fog: false });
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.17, 16, 1, true), shadeM); sh.position.set(lx, G0 + ly + 0.07, lz); grp.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), flat('#ffe6b0')); bulb.position.set(lx, G0 + ly - 0.01, lz); grp.add(bulb);
    glow('#ffb45c', lx, ly, lz + 0.03, 0.75, (s) => 0.1 + 0.55 * s.lamp);
    const pool = sheet(soft, '#ffb45c', 1.5, 1.0, 0, tH + 0.02, -0.75, (s) => 0.05 + 0.2 * s.lamp * (1 - 0.5 * s.sun), { blending: THREE.AdditiveBlending }); pool.rotation.x = -Math.PI / 2;
    sheet(soft, '#ffa850', 2.6, 2.2, 0, 1.15, B + 0.03, (s) => 0.2 * s.lamp * (1 - s.sun) + 0.1 * s.gold, { blending: THREE.AdditiveBlending });

    // runner rug in front of the standing floor (keeps the lower frame busy)
    for (let i = 0; i < 16; i++) for (let k = 0; k < 7; k++) { const e = Math.min(i, k, 15 - i, 6 - k), pal = e === 0 ? RA : e === 1 ? RC : (i + k) % 3 === 0 ? RA : RN; V(pick(pal, hh(i * 5.1 + k * 3.7 + 2)), -0.8 + i * 0.1, -0.7 + i * 0.1, 0, 0.006 + 0.004 * hh(i + k * 7), 1.35 + k * 0.1, 1.45 + k * 0.1); }
    // ---- foreground framing: low things at the sides (never over the actors)
    { const WK = tn('#b08a52', 4, 0.1); for (let j = 0; j < 3; j++) V(pick(WK, hh(j * 5.7)), -1.52 - 0.01 * j, -1.18 + 0.01 * j, j * 0.075, (j + 1) * 0.075, 1.0, 1.3); for (let i = 0; i < 6; i++) V(['#e8dcc4', '#c8774f', '#5b8fa8'][i % 3], -1.49 + 0.1 * (i % 3), -1.4 + 0.1 * (i % 3), 0.2, 0.28 + 0.04 * hh(i), 1.03 + 0.12 * (i >> 1) * 0.9, 1.15 + 0.1 * (i >> 1)); shadow(-1.35, 1.15, 0.65, 0.55); }
    plant(V, 1.45, 1.1, 0, 0.19, 91, 22); shadow(1.45, 1.1, 0.6, 0.5);
    for (const [x, z, c] of [[-0.95, 1.75, '#c8664a'], [-0.83, 1.79, '#c8664a'], [1.0, 1.95, '#3f5a70'], [1.12, 1.9, '#3f5a70']]) { box(c, x - 0.04, x + 0.04, 0, 0.045, z - 0.08, z + 0.08); box('#f4f1ea', x - 0.032, x + 0.032, 0.045, 0.06, z - 0.01, z + 0.06); }
    for (const x of [-0.85, 0.85]) { box('#2c2c30', x - 0.004, x + 0.004, 2.06, H - 0.1, 0.496, 0.504); box('#e8c860', x - 0.02, x + 0.02, 2.02, 2.07, 0.48, 0.52); const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat('#ffe2a8')); b.position.set(x, G0 + 1.98, 0.5); grp.add(b); glow('#ffb45c', x, 1.98, 0.52, 0.42, (s) => 0.2 + 0.3 * s.lamp); }
    V.flush();

    // ---- window light, floor sun patch, gold rims along every edge
    glow('#ffc080', (wx0 + wx1) / 2, (wy0 + wy1) / 2, B + 0.16, 1.9, (s) => 0.14 * s.sun);
    const patchT = canvasTex(192, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.shadowColor = '#ffffff'; c.shadowBlur = 10; for (const a of [0.08, 0.54]) for (const [p, q] of [[0.08, 0.4], [0.47, 0.92]]) c.fillRect(a * w, p * h, 0.38 * w, (q - p) * h); });
    const patch = sheet(patchT, '#ffb86a', 1.2, 1.3, -0.1, 0.022, 0.35, (s) => 0.2 * s.sun, { blending: THREE.AdditiveBlending }); patch.rotation.x = -Math.PI / 2; patch.rotation.z = 0.35; patch.renderOrder = 2;
    const moon = sheet(patchT, '#8aa4ff', 1.3, 1.5, 0.35, 0.03, 1.05, (s) => 0.11 * (1 - s.sun) * (1 - s.box), { blending: THREE.AdditiveBlending }); moon.rotation.x = -Math.PI / 2; moon.rotation.z = -0.45; moon.renderOrder = 2;
    const rimM = new THREE.MeshBasicMaterial({ color: '#ffdc8a', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    const rims = [];
    const rim = (x0, x1, y, z, h = 0.012) => rims.push(box(rimM, x0, x1, y - h / 2, y + h / 2, z - 0.006, z + 0.006));
    rim(tx0, tx1, R.tableH + 0.004, tz1 + 0.006); for (const y of R.boards) rim(sx0 - 0.05, sx1 + 0.05, y, B + 0.25); rim(cx0, cx1, cH + 0.004, cz1 + 0.045); rim(wx0 - 0.07, wx1 + 0.07, wy0 - 0.02, B + 0.106); rim(wx0, wx1, wy1 + 0.02, B + 0.03);
    for (const x of [wx0 - 0.03, wx1 + 0.03]) rims.push(box(rimM, x - 0.006, x + 0.006, wy0, wy1, B + 0.02, B + 0.032));
    const boxGlow = sheet(soft, '#ffcc66', 4.2, 3.0, 0, 0.9, B + 0.05, (s) => 0.2 * s.box, { blending: THREE.AdditiveBlending }); boxGlow.renderOrder = 3;
    const boxFloor = sheet(soft, '#ffcc66', 3.0, 2.4, 0, 0.028, 0.3, (s) => 0.16 * s.box, { blending: THREE.AdditiveBlending }); boxFloor.rotation.x = -Math.PI / 2;
    // motes of gold in the wash
    const motes = Array.from({ length: 36 }, (_, i) => ({ s: glow('#ffe2a0', 0, 0, 0, 0.026 + 0.022 * hh(i), (s) => s.box * (0.5 + 0.4 * Math.sin(s.t * 3 + i))), i }));

    const sunL = light('#ffb066', 0.7, 1.5, -1.2), lampL = light('#ffc078', 0, 1.55, -0.6), fill = light('#fff0dc', -0.4, 1.4, 2.8), cool = light('#6a86e0', -1.9, 1.4, -0.2), coolR = light('#6a86e0', 2.0, 1.2, -0.6), goldL = light('#ffc450', 0, 0.9, 0.9), goldB = light('#ffb840', -0.9, 1.3, -1.4), goldR = light('#ffb840', 1.1, 1.0, -1.2);
    return { frame(k2, n, M, t) {
      const sun = clamp(M.sun ?? 0), lamp = clamp(M.lamp ?? 0.3), gold = clamp(M.gold ?? 0), bx2 = clamp(M.box ?? 0), s = { sun, lamp, gold, box: bx2, t };
      K.apply(M, bx2 * (1 - gold * 0.5)); K.fx(s);
      for (const m of motes) { const i = m.i; m.s.position.set(-1.4 + 2.8 * hh(i * 3.1) + 0.05 * Math.sin(t * 0.8 + i), G0 + ((0.2 + 1.8 * hh(i * 7.7) + t * 0.06) % 2.1), -1.5 + 2.2 * hh(i * 5.3)); }
      rimM.opacity = 0.75 * gold; for (const r of rims) r.visible = gold > 0.01;
      sunL.intensity = 2.2 * k2 * sun; lampL.intensity = k2 * (0.3 + 1.7 * lamp) * (1 - 0.3 * sun); fill.intensity = k2 * (1.6 + 2.2 * sun + 1.0 * gold); cool.intensity = 2.4 * k2 * (1 - sun) * (1 - gold); coolR.intensity = 1.4 * k2 * (1 - sun) * (1 - gold);
      goldL.intensity = 1.8 * k2 * bx2; goldB.intensity = 1.8 * k2 * gold; goldR.intensity = 1.6 * k2 * gold;
      paneD.opacity = sun; paneD.color.setScalar(0.9); shadeM.emissiveIntensity = 0.15 + 0.5 * lamp; bulb.material.color.set('#ffe6b0').multiplyScalar(0.45 + 0.55 * lamp); clockM.color.setScalar(0.45 + 0.45 * Math.max(sun, bx2)); } };
  }

  // ---------------------------------------------------------------- the stairwell
  function makeGnStairs(grp) {
    const K = kit(grp), { canvasTex, batch, box, tn, glow, sheet, shadow, soft, flat, planks, wallZ, light, plant, clump } = K, R = GN_STAIRS, B = R.back, F = R.front, T = R.top, H = 4.6, [dx0, dx1] = R.door, dH = R.doorH;
    const V = batch(), UP = tn('#d2b894', 6, 0.065), LOW = tn('#5f9089', 5, 0.08), STP = tn('#b9a08a', 5, 0.08), NOSE = tn('#d9c6a8', 3, 0.05), SIDE = tn('#a07c68', 5, 0.09), TIL = tn('#c9b49a', 5, 0.09), TIL2 = tn('#8f7a70', 4, 0.08), WOOD = tn('#8a5c3c', 4, 0.1), IRON = tn('#3f3a44', 3, 0.1), GRN = tn('#4a8a52', 5, 0.18), BRK = tn('#a8705a', 5, 0.12), trim = '#f4eee2';
    box('#3a2e2a', -7, 7, -0.3, -0.075, B - 0.3, 8);
    // tiled ground floor
    for (let i = 0; i < 52; i++) for (let k = 0; k < 40; k++) { const x0 = -6.5 + i * 0.25, z0 = B + k * 0.25; V(pick((i + k) % 2 ? TIL : TIL2, hh(i * 3.3 + k * 8.1)), x0 + 0.004, x0 + 0.246, -0.07, -0.012 * hh(i * 9 + k * 2), z0 + 0.004, z0 + 0.246); }
    // back wall: teal wainscot following the stairs, warm plaster above; holes for the two doors
    const floorAt = (x) => (x < R.x0 ? 0 : x >= R.x1 ? T : R.rampAt(x));
    const [gx0, gx1, gy1] = R.street;
    for (let x = -4.4, i = 0; x < 4.4 - 1e-6; x += 0.14, i++) for (let j = 0; j * 0.13 < H; j++) { const y = j * 0.13, xc = x + 0.07, yc = y + 0.065;
      if (xc > gx0 && xc < gx1 && yc < gy1) continue; if (xc > dx0 && xc < dx1 && yc > T - 0.05 && yc < T + dH) continue;
      const low = yc < floorAt(xc) + 0.62, edge = !low && yc - 0.13 < floorAt(xc) + 0.62;
      V(edge ? trim : pick(low ? LOW : UP, hh(i * 7.31 + j * 3.17)), x, x + 0.14, y, y + 0.13, B - 0.12, B - 0.022 * hh(i * 1.7 + j * 9.1) + (edge ? 0.018 : 0)); }
    for (const [a, b, c, d] of [[-4.4, gx0, 0, H], [gx1, dx0, 0, H], [dx1, 4.4, 0, H], [gx0, gx1, gy1, H], [dx0, dx1, 0, T], [dx0, dx1, T + dH, H]]) box('#7a6a60', a, b, c, d, B - 0.2, B - 0.12);
    // side walls (brick), outside the camera fan
    for (const s of [-1, 1]) for (let z = B, i = 0; z < 7; i++, z += 0.3) { const x = 3.0 + Math.max(0, z - 0.3) * 0.62; for (let y = 0, j = 0; y < H; y += 0.15, j++) V(pick(BRK, hh(i * 5.9 + j * 2.3 + s * 3)), s < 0 ? -x - 0.25 : x + 0.02 * hh(i + j), s < 0 ? -x - 0.02 * hh(i + j) : x + 0.25, y, y + 0.146, z, z + 0.29); }
    // the 14 steps: treads with nosing; side face in blocks
    for (let i = 0; i < R.n; i++) { const x0 = R.x0 + i * R.run, x1 = x0 + R.run, h = (i + 1) * R.rise;
      for (let k = 0; k < 4; k++) V(pick(STP, hh(i * 3.7 + k * 5.1)), x0, x1, h - 0.035, h - 0.003 * hh(i + k), B + k * (F - B) / 4, B + (k + 1) * (F - B) / 4);
      V(pick(NOSE, hh(i * 2.9)), x0 - 0.018, x0 + 0.035, h - 0.035, h + 0.002, B, F + 0.02);
      for (let y = 0, j = 0; y < h - 0.035 - 1e-6; y += 0.1, j++) V(pick(SIDE, hh(i * 7.1 + j * 3.3)), x0, x1, y, Math.min(h - 0.035, y + 0.1), F - 0.1, F - 0.02 * hh(i * 4 + j));
      box('#5a463e', x0, x1, 0, h - 0.035, B, F - 0.1); }
    // upper landing: plank deck on a block face
    planks(V, WOOD, R.x1, 3.4, B, F, 0.15, 7, T);
    for (let x = R.x1, i = 0; x < 3.4 - 1e-6; x += 0.14, i++) for (let j = 0; j * 0.1 < T - 0.07 - 1e-6; j++) { const y = j * 0.1; V(pick(SIDE, hh(i * 7.1 + j * 3.3 + 40)), x, x + 0.14, y, Math.min(T - 0.07, y + 0.1), F - 0.1, F - 0.02 * hh(i * 4 + j)); }
    box('#5a463e', R.x1, 3.4, 0, T - 0.07, B, F - 0.1); box(trim, R.x1 - 0.02, 3.4, T - 0.07, T - 0.03, F - 0.02, F + 0.025);
    // handrail on the back wall, parallel to the pitch
    { const a = Math.atan2(1.4, 2.38), L = Math.hypot(2.38, 1.4), r = box('#8a5c3c', -L / 2, L / 2, -0.025, 0.025, B + 0.05, B + 0.095); r.position.set((R.x0 + R.x1) / 2, G0 + 0.7 + 0.56, B + 0.072); r.rotation.z = a;
      for (let i = 0; i < 5; i++) { const x = R.x0 + 0.1 + i * 0.54; box('#3f3a44', x, x + 0.03, R.rampAt(x) + 0.5, R.rampAt(x) + 0.56, B, B + 0.06); } box('#8a5c3c', R.x1, 1.42, T + 0.54, T + 0.59, B + 0.05, B + 0.095); }
    // under the landing / stairs: cupboard door, bicycle, recycling crates, mat, plants
    { const CU = tn('#6e8a7a', 4, 0.08); for (let i = 0; i < 3; i++) V(CU[i], 1.95 + i * 0.17, 2.12 + i * 0.17, 0.02, 1.05, F - 0.02, F + 0.012); box(trim, 1.91, 2.5, 1.05, 1.1, F - 0.02, F + 0.03); box('#e8c860', 2.02, 2.06, 0.55, 0.59, F + 0.012, F + 0.035);
      const wheel = new THREE.TorusGeometry(0.17, 0.022, 6, 22); for (const x of [0.55, 1.05]) { const w = new THREE.Mesh(wheel, K.mat('#2c2a30')); w.position.set(x, G0 + 0.19, F + 0.1); grp.add(w); box('#c9ccd2', x - 0.012, x + 0.012, 0.18, 0.2, F + 0.09, F + 0.11); }
      const bar = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), o = box('#d8503c', -L / 2, L / 2, -0.014, 0.014, F + 0.088, F + 0.112); o.position.set((x0 + x1) / 2, G0 + (y0 + y1) / 2, F + 0.1); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); };
      bar(0.55, 0.19, 0.74, 0.4); bar(0.74, 0.4, 0.98, 0.39); bar(0.98, 0.39, 1.05, 0.19); bar(0.74, 0.4, 0.82, 0.19); bar(0.55, 0.19, 0.82, 0.19); bar(0.82, 0.19, 0.98, 0.39); bar(0.98, 0.39, 0.95, 0.5);
      box('#2c2a30', 0.68, 0.8, 0.43, 0.46, F + 0.08, F + 0.12); box('#2c2a30', 0.9, 1.02, 0.5, 0.525, F + 0.07, F + 0.13); shadow(0.8, F + 0.14, 1.0, 0.3, 0.45);
      for (const [x, c] of [[1.3, '#3f7ab0'], [1.6, '#d9a441']]) { const C = tn(c, 3, 0.07); for (let j = 0; j < 3; j++) V(C[j], x, x + 0.25, j * 0.08, j * 0.08 + 0.075, F, F + 0.22); for (let i = 0; i < 4; i++) V(['#e8e2d6', '#9ccbf0', '#c8774f', '#e8e2d6'][i], x + 0.02 + i * 0.055, x + 0.07 + i * 0.055, 0.24, 0.27 + 0.05 * hh(i + x), F + 0.04, F + 0.15); } shadow(1.57, F + 0.12, 0.8, 0.4, 0.4); }
    // shelf of shoes, a lit niche and a framed poster on the block face under the landing
    { const z = F - 0.02; box('#6a4630', 1.05, 1.62, 0.3, 0.335, z, F + 0.2); box('#6a4630', 1.05, 1.62, 0.03, 0.065, z, F + 0.2); for (const x of [1.06, 1.585]) box('#6a4630', x, x + 0.025, 0, 0.34, F + 0.16, F + 0.19);
      for (const [x, y, c] of [[1.1, 0.065, '#d8503c'], [1.21, 0.065, '#d8503c'], [1.36, 0.065, '#3f6ab0'], [1.47, 0.065, '#3f6ab0'], [1.14, 0.335, '#e8c860'], [1.25, 0.335, '#e8c860']]) { box(c, x, x + 0.08, y, y + 0.07, F, F + 0.17); box('#f4f1ea', x, x + 0.08, y, y + 0.022, F, F + 0.19); }
      plant(V, 1.5, F + 0.1, 0.335, 0.085, 47, 12);
      box('#6a4630', 1.1, 1.56, 0.62, 1.14, z, F + 0.012); box('#e8dcc4', 1.135, 1.525, 0.655, 1.105, z, F + 0.018); box('#5a8fb0', 1.165, 1.495, 0.685, 1.075, z, F + 0.022); box('#e8a860', 1.27, 1.39, 0.9, 1.02, z, F + 0.026); box('#4a7a4a', 1.165, 1.495, 0.685, 0.8, z, F + 0.028);
      const nb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat('#ffc870')); nb.position.set(0.85, G0 + 0.92, F + 0.05); grp.add(nb); box('#3f3a44', 0.81, 0.89, 0.83, 0.875, z, F + 0.06); glow('#ffb45c', 0.85, 0.92, F + 0.09, 0.55, (s) => 0.2 + 0.4 * s.lamps); }
    plant(V, -0.55, F + 0.14, 0, 0.12, 33, 14); plant(V, 0.05, F + 0.13, 0, 0.15, 55, 20); plant(V, 2.75, F + 0.14, 0, 0.17, 17, 22);
    // ---- glass street door (left), warm daylight / dusk behind
    const skyT = (day) => canvasTex(128, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of day ? [[0, '#8fc6f0'], [1, '#eaf4fb']] : [[0, '#1c2258'], [1, '#c8707c']]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = day ? '#b0a0b4' : '#2a2444'; c.fillRect(0, h * 0.55, w * 0.55, h); c.fillStyle = day ? '#c8a890' : '#1e1c38'; c.fillRect(w * 0.55, h * 0.45, w, h); c.fillStyle = day ? '#6aa060' : '#1c3438'; for (let i = 0; i < 14; i++) c.fillRect(hh(i * 3.1) * w, h * (0.66 + 0.1 * hh(i * 7)), 18, 18);
      c.fillStyle = day ? '#fdf2d0' : '#ffd88a'; for (let i = 0; i < 8; i++) c.fillRect(10 + (i % 2) * 30 + (i > 3 ? 62 : 0), h * 0.6 + (i % 4 >> 1) * 40, 12, 18); });
    const stD = new THREE.MeshBasicMaterial({ map: skyT(true), fog: false, transparent: true }), stN = new THREE.MeshBasicMaterial({ map: skyT(false), fog: false, transparent: true });
    box(stN, gx0, gx1, 0, gy1, B - 0.11, B - 0.106); box(stD, gx0, gx1, 0, gy1, B - 0.102, B - 0.098).renderOrder = 2;
    for (const x of [gx0, (gx0 + gx1) / 2, gx1]) box('#4a3a34', x - 0.025, x + 0.025, 0, gy1, B - 0.08, B + 0.02); for (const y of [0.04, 0.55, gy1]) box('#4a3a34', gx0 - 0.025, gx1 + 0.025, y - 0.03, y + 0.03, B - 0.08, B + 0.024); box('#e8c860', (gx0 + gx1) / 2 - 0.09, (gx0 + gx1) / 2 - 0.06, 0.6, 0.82, B + 0.02, B + 0.05);
    glow('#dcecff', (gx0 + gx1) / 2, 0.9, B + 0.1, 1.5, (s) => 0.1 * s.sun);
    { const sp2 = sheet(soft, '#fff0c8', 1.2, 1.1, (gx0 + gx1) / 2 + 0.15, 0.018, B + 0.65, (s) => 0.3 * s.sun, { blending: THREE.AdditiveBlending }); sp2.rotation.x = -Math.PI / 2; }
    // ---- mailboxes + door mat on the lower landing
    { const [mx0, mx1, my0, my1] = R.mail, w = (mx1 - mx0) / 3, h = (my1 - my0) / 3; box('#6a5a50', mx0 - 0.025, mx1 + 0.025, my0 - 0.025, my1 + 0.025, B, B + 0.05);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = mx0 + i * w, y = my0 + j * h; box(pick(['#b9c2c8', '#aab4bc', '#c6ced2'], hh(i * 3 + j)), x + 0.008, x + w - 0.008, y + 0.008, y + h - 0.008, B, B + 0.075 + 0.006 * hh(i + j * 5)); box('#2c2a30', x + 0.035, x + w - 0.035, y + h - 0.05, y + h - 0.035, B + 0.07, B + 0.085); box('#f4f1ea', x + 0.05, x + w - 0.05, y + 0.03, y + 0.065, B + 0.07, B + 0.084); }
      box('#f4f1ea', mx0 + 0.09, mx0 + 0.21, my1 - 0.06, my1 + 0.09, B + 0.085, B + 0.09).rotation.z = 0.14; }
    box('#7a5a40', -2.5, -1.98, 0, 0.018, -0.8, -0.55); plant(V, -2.72, -0.7, 0, 0.19, 23, 24); shadow(-2.72, -0.7, 0.6, 0.5);
    // umbrella stand by the mailboxes
    { const x = -1.7, z = B + 0.16; V(IRON[1], x - 0.075, x + 0.075, 0, 0.26, z - 0.075, z + 0.075); box('#d8503c', x - 0.04, x + 0.0, 0.2, 0.48, z - 0.02, z + 0.02).rotation.z = 0.08; box('#3f6ab0', x + 0.01, x + 0.05, 0.2, 0.44, z - 0.02, z + 0.02).rotation.z = -0.1; shadow(x, z, 0.35, 0.3, 0.4); }
    // ---- wall dressing: stair window, pictures, notice board, wall lamps
    const lit = canvasTex(160, 160, (c, w, h) => { c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, h); });
    const winM = new THREE.MeshBasicMaterial({ map: lit, fog: false, color: '#9cc8ee' });
    { const [a, b, c0, d] = [-0.55, 0.15, 2.05, 2.85]; box(winM, a, b, c0, d, B, B + 0.012); for (const x of [a, (a + b) / 2, b]) box(trim, x - 0.025, x + 0.025, c0, d, B, B + 0.05); for (const y of [c0, (c0 + d) / 2, d]) box(trim, a - 0.025, b + 0.025, y - 0.025, y + 0.025, B, B + 0.055); box(trim, a - 0.07, b + 0.07, c0 - 0.07, c0 - 0.025, B, B + 0.12); plant(V, a + 0.16, B + 0.07, c0 - 0.025, 0.07, 9, 10); glow('#dcecff', (a + b) / 2, (c0 + d) / 2, B + 0.1, 1.3, (s) => 0.07 * s.sun); }
    for (const [x, y, w, h, c1, c2] of [[-1.55, 1.75, 0.34, 0.42, '#f0b070', '#4a6a9a'], [-1.12, 2.05, 0.26, 0.3, '#9ccbf0', '#3e5a2e'], [0.62, 2.3, 0.3, 0.38, '#e8c4a0', '#7a2e2a']]) { box('#6a4630', x - w / 2 - 0.035, x + w / 2 + 0.035, y - h / 2 - 0.035, y + h / 2 + 0.035, B, B + 0.035); box('#dcd4c4', x - w / 2, x + w / 2, y - h / 2, y + h / 2, B, B + 0.042); box(c1, x - w / 2 + 0.04, x + w / 2 - 0.04, y - h / 2 + 0.04, y + h / 2 - 0.04, B, B + 0.048); box(c2, x - w / 4, x + w / 5, y - h / 2 + 0.04, y + 0.01, B, B + 0.053); }
    box('#a87a4c', -2.5, -2.0, 1.68, 2.08, B, B + 0.035); for (const [a, b, c] of [[-2.45, 1.86, '#f4f1ea'], [-2.28, 1.74, '#f6d860'], [-2.22, 1.9, '#9ad0e0'], [-2.42, 1.72, '#f0a0a0']]) box(c, a, a + 0.13, b, b + 0.14, B, B + 0.045);
    const lamps = []; for (const [x, y] of [[-2.24, 2.4], [-0.9, 1.9], [1.22, T + 1.25], [2.55, T + 1.0]]) { box('#3f3a44', x - 0.05, x + 0.05, y - 0.09, y - 0.05, B, B + 0.09); const b = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), flat('#ffc870')); b.position.set(x, G0 + y, B + 0.08); grp.add(b); lamps.push(b); glow('#ffb45c', x, y, B + 0.12, 0.8, (s) => 0.12 + 0.55 * s.lamps); }
    // hanging plant from above the landing + foreground pot at the far right
    for (const [x, y, z] of [[-1.75, 3.0, -0.5], [0.55, 3.25, -0.6]]) { box('#cfc4a8', x - 0.004, x + 0.004, y + 0.14, H, z - 0.004, z + 0.004); V('#b8664a', x - 0.1, x + 0.1, y, y + 0.14, z - 0.1, z + 0.1); clump(V, GRN, x, y + 0.16, z, 0.17, 20, x * 5, 0.08, 0.8); for (let i = 0; i < 5; i++) K.vine(V, GRN, x + 0.11 * Math.cos(i * 1.257), y + 0.12, z + 0.11 * Math.sin(i * 1.257), 0.2 + 0.35 * hh(i * 3.7 + x), i * 5); }
    // ---- flat door number 7: hinge on the right, warm room behind, light under the door
    const inT = canvasTex(128, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.5, h * 0.7); g.addColorStop(0, '#fff0c0'); g.addColorStop(0.5, '#f0a860'); g.addColorStop(1, '#8a4a38'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(90,50,40,.55)'; c.fillRect(14, h * 0.62, 56, h); c.fillRect(82, h * 0.3, 30, 34); });
    box(new THREE.MeshBasicMaterial({ map: inT, fog: false }), dx0, dx1, T, T + dH, B - 0.115, B - 0.11);
    const leaf = new THREE.Group(); leaf.position.set(dx1, G0 + T, B - 0.02); grp.add(leaf);
    { const w = dx1 - dx0, D = tn('#c8593f', 4, 0.06), lb = (c, x0, x1, y0, y1, z0, z1) => { const o = box(c, x0, x1, y0, y1, z0, z1, leaf); o.position.y -= G0; return o; };
      for (let i = 0; i < 5; i++) lb(D[i % 4], -w + i * w / 5, -w + (i + 1) * w / 5, 0.012, dH, -0.05, -0.004 * hh(i));
      for (const [y0, y1] of [[0.14, 0.58], [0.7, 1.02]]) lb('#b04c36', -w + 0.09, -0.09, y0, y1, 0, 0.012);
      lb('#e8c860', -w + 0.06, -w + 0.11, 0.66, 0.71, 0, 0.045);
      const numT = canvasTex(96, 96, (c, W, Hh) => { c.fillStyle = '#b9a988'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#3a2c28'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, Hh - 8); c.fillStyle = '#2a201c'; c.font = 'bold 68px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', W / 2, Hh / 2 + 5); });
      lb(new THREE.MeshBasicMaterial({ map: numT, fog: false }), -w / 2 - 0.085, -w / 2 + 0.085, 1.12, 1.29, 0.005, 0.012); }
    for (const x of [dx0, dx1]) box(trim, x - 0.05 + (x === dx0 ? -0.0 : 0.05), x + (x === dx0 ? 0.0 : 0.05), T, T + dH + 0.06, B, B + 0.05); box(trim, dx0 - 0.05, dx1 + 0.05, T + dH, T + dH + 0.07, B, B + 0.055);
    const slit = box(flat('#ffd890'), dx0 + 0.01, dx1 - 0.01, T, T + 0.014, B - 0.005, B + 0.02);
    glow('#ffc070', (dx0 + dx1) / 2, T + 0.03, B + 0.12, 0.75, () => 0.45);
    { const s2 = sheet(soft, '#ffc070', 0.9, 0.7, (dx0 + dx1) / 2, T + 0.012, B + 0.3, (s) => 0.3 + 0.35 * s.door, { blending: THREE.AdditiveBlending }); s2.rotation.x = -Math.PI / 2; }
    glow('#ffd490', (dx0 + dx1) / 2, T + 0.75, B + 0.1, 1.8, (s) => 0.55 * s.door);
    box('#8a6a48', dx0 + 0.02, dx1 - 0.02, T, T + 0.016, B + 0.08, B + 0.36);
    plant(V, 2.45, B + 0.2, T, 0.14, 71, 16); box('#e8c860', 1.36, 1.41, T + 0.8, T + 0.86, B, B + 0.04);
    shadow(-2.0, -0.35, 0.8, 0.5, 0.18);
    V.flush();
    const day = light('#e8f2ff', -2.3, 1.6, 0.8), win = light('#e8f2ff', -0.2, 2.5, -0.2), fill = light('#fff0dc', 0.3, 2.0, 3.0), l1 = light('#ffb868', -1.6, 1.9, -0.45), l2 = light('#ffb868', 1.3, T + 1.2, -0.45), doorL = light('#ffc078', (dx0 + dx1) / 2, T + 0.6, B + 0.35);
    return { frame(k2, n, M, t) {
      const sun = clamp(M.sun ?? 1), lv = clamp(M.lamps ?? 0.3), door = clamp(M.door ?? 0), s = { sun, lamps: lv, door, t };
      K.apply(M); K.fx(s);
      leaf.rotation.y = -door * 1.75; slit.visible = door < 0.05;
      day.intensity = 2.0 * k2 * sun; win.intensity = 0.9 * k2 * sun; fill.intensity = k2 * (1.6 + 1.2 * sun); l1.intensity = k2 * (0.4 + 1.8 * lv); l2.intensity = k2 * (0.4 + 1.6 * lv); doorL.intensity = k2 * (0.5 + 2.4 * door);
      stD.opacity = sun; winM.color.set('#3a4684').lerp(new THREE.Color('#9cc8ee'), sun); for (const b of lamps) b.material.color.set('#ffc870').multiplyScalar(0.55 + 0.45 * lv); } };
  }

  // ---------------------------------------------------------------- the studio
  function makeGnStudio(grp) {
    const K = kit(grp), { batch, box, tn, glow, sheet, shadow, soft, flat, wallZ, light } = K, R = GN_STUDIO, B = R.back, F = R.front, H = R.h;
    const V = batch(), TEAL = tn('#1f5a68', 6, 0.14), PLUM = tn('#4a2a5e', 6, 0.14), MIDT = tn('#33446a', 5, 0.12), FL = tn('#3a3050', 6, 0.13), BLK = tn('#2a2838', 4, 0.12), DECK = tn('#514468', 4, 0.09), CASE = tn('#3c3a48', 4, 0.1);
    box('#14101c', -7, 7, -0.3, -0.075, B - 0.3, F);
    for (let i = 0; i < 46; i++) for (let k = 0; k < 36; k++) { const x0 = -6.9 + i * 0.3, z0 = B + k * 0.3; V(pick(FL, hh(i * 3.3 + k * 8.1)), x0 + 0.004, x0 + 0.296, -0.07, -0.012 * hh(i * 9 + k * 2), z0 + 0.004, z0 + 0.296); }
    // back wall: teal in the middle turning to plum at the sides and top
    for (let i = 0; i < 44; i++) for (let j = 0; j < 24; j++) { const x0 = -5.28 + i * 0.24, y0 = j * 0.18, d = Math.hypot((x0 + 0.12) / 1.9, (y0 - 1.2) / 1.9) + 0.35 * (hh(i * 3 + j * 7) - 0.5), pal = d < 0.8 ? TEAL : d < 1.15 ? MIDT : PLUM; V(pick(pal, hh(i * 7.31 + j * 3.17)), x0 + 0.004, x0 + 0.236, y0 + 0.004, y0 + 0.176, B - 0.14, B - 0.05 * hh(i * 1.7 + j * 9.1)); }
    box('#181424', -5.4, 5.4, 0, 4.4, B - 0.2, B - 0.14);
    // fluted columns at the sides, with light bars between
    const bars = [];
    for (const s of [-1, 1]) { for (const [x, z, w] of [[1.95, -2.28, 0.26], [2.75, -2.1, 0.3]]) for (let y = 0, j = 0; y < H + 0.4; y += 0.22, j++) V(pick(PLUM, hh(j * 3.3 + x * s)), s * x - w / 2, s * x + w / 2, y, y + 0.214, B, z + 0.012 * hh(j + x));
      for (const [x, y0, y1, c] of [[1.7, 0.2, 2.5, '#59d8d0'], [2.35, 0.4, 2.9, '#c88af0']]) { bars.push(box(flat(c), s * x - 0.022, s * x + 0.022, y0, y1, B + 0.02, B + 0.05)); for (let y = y0 + 0.2; y < y1; y += 0.45) glow(c, s * x, y, B + 0.08, 0.55, () => 0.22); } }
    // skirting riser with a row of footlights
    for (let i = 0; i < 26; i++) { const x0 = -2.6 + i * 0.2; V(pick(DECK, hh(i * 2.2)), x0, x0 + 0.196, 0, 0.14 + 0.012 * hh(i), B, B + 0.34); }
    for (let i = 0; i < 11; i++) { const x = -1.75 + i * 0.35; box(flat('#ffe4b0'), x - 0.035, x + 0.035, 0.05, 0.09, B + 0.34, B + 0.355); glow('#ffc888', x, 0.08, B + 0.38, 0.28, () => 0.5); }
    // truss with lamps across the top
    for (const y of [2.82, 3.02]) box('#4a4658', -3.0, 3.0, y, y + 0.035, -1.55, -1.515); for (let i = 0; i <= 24; i++) { const x = -3 + i * 0.25; const o = box('#4a4658', x - 0.012, x + 0.012, 2.83, 3.04, -1.545, -1.525); o.rotation.z = i % 2 ? 0.7 : -0.7; }
    const cones = []; const coneT = K.canvasTex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(w * 0.42, 0); c.lineTo(w * 0.58, 0); c.lineTo(w, h); c.lineTo(0, h); c.fill(); });
    for (const [x, c, a] of [[-1.35, '#7ae0e8', -0.1], [-0.45, '#ffe2b8', -0.03], [0.45, '#ffe2b8', 0.03], [1.35, '#d0a0ff', 0.1]]) { V(BLK[1], x - 0.09, x + 0.09, 2.62, 2.82, -1.62, -1.44); box('#4a4658', x - 0.015, x + 0.015, 2.82, 2.86, -1.55, -1.52); box(flat('#fff4d8'), x - 0.055, x + 0.055, 2.6, 2.62, -1.58, -1.47); glow(c, x, 2.6, -1.44, 0.5, () => 0.6);
      const m = sheet(coneT, c, 0.95, 2.45, x + Math.sin(a) * 1.22, 1.38, -1.45, () => 0.09, { blending: THREE.AdditiveBlending }); m.rotation.z = a; cones.push(m); }
    // side gear: light stands, flight cases, cables, a camera on a tripod
    for (const s of [-1, 1]) { const x = s * 1.55, z = -1.55; box('#55516a', x - 0.018, x + 0.018, 0, 1.55, z - 0.018, z + 0.018); for (const [dx, dz] of [[-0.18, 0], [0.18, 0], [0, 0.18]]) box('#55516a', x + Math.min(0, dx) - 0.015, x + Math.max(0, dx) + 0.015, 0.01, 0.035, z + Math.min(0, dz) - 0.015, z + Math.max(0, dz) + 0.015);
      V(BLK[2], x - 0.14, x + 0.14, 1.55, 1.82, z - 0.08, z + 0.06); box(flat(s < 0 ? '#bff4f4' : '#e8d0ff'), x - 0.11, x + 0.11, 1.58, 1.79, z + 0.06, z + 0.072); glow(s < 0 ? '#7ae0e8' : '#d0a0ff', x, 1.68, z + 0.12, 0.7, () => 0.45); shadow(x, z, 0.6, 0.5, 0.4); }
    for (const [x, z, w, h, seed] of [[-1.55, -0.75, 0.42, 0.3, 1], [-1.62, -0.75, 0.3, 0.2, 5], [1.62, -0.6, 0.38, 0.36, 3]]) { const y0 = seed === 5 ? 0.3 : 0; V(pick(CASE, hh(seed)), x - w / 2, x + w / 2, y0, y0 + h, z - 0.16, z + 0.16); for (const y of [y0, y0 + h - 0.02]) box('#a8a4bc', x - w / 2 - 0.006, x + w / 2 + 0.006, y, y + 0.02, z - 0.166, z + 0.166); box('#e8c860', x - 0.04, x + 0.04, y0 + h * 0.55, y0 + h * 0.55 + 0.04, z + 0.16, z + 0.172); if (seed !== 5) shadow(x, z, w + 0.4, 0.6, 0.4); }
    for (let i = 0; i < 40; i++) { const x = -2.0 + i * 0.1; for (const [z0, c] of [[0.95, '#181420'], [-1.75, '#221c30']]) V(c, x, x + 0.11, 0, 0.018, z0 + 0.14 * Math.sin(i * 0.33 + z0) - 0.014, z0 + 0.14 * Math.sin(i * 0.33 + z0) + 0.014); }
    // foreground corners: low case and floor lamp
    V(CASE[0], -1.45, -1.1, 0, 0.2, 1.05, 1.35); box('#a8a4bc', -1.456, -1.094, 0.18, 0.2, 1.044, 1.356); box('#e8c860', -1.3, -1.24, 0.09, 0.13, 1.35, 1.362); shadow(-1.28, 1.2, 0.65, 0.55);
    V(BLK[0], 1.15, 1.42, 0, 0.14, 1.1, 1.32); box(flat('#ffe4b0'), 1.18, 1.39, 0.14, 0.17, 1.13, 1.29); glow('#ffc888', 1.28, 0.2, 1.21, 0.55, () => 0.5);
    V.flush();
    // lit floor pool + soft wall glow
    const ADD = { blending: THREE.AdditiveBlending };
    const pool = sheet(soft, '#9adfe0', 3.4, 2.6, 0, 0.022, -0.1, (s) => 0.34 * s.pool, ADD); pool.rotation.x = -Math.PI / 2;
    const pool2 = sheet(soft, '#fff0d8', 1.5, 1.2, 0, 0.028, 0.2, (s) => 0.22 * s.pool, ADD); pool2.rotation.x = -Math.PI / 2;
    sheet(soft, '#3ab8c0', 4.4, 3.4, 0, 1.25, B + 0.03, () => 0.26, ADD);
    const fill = light('#fff0e4', 0, 1.8, 2.6), key = light('#ffe8cc', 0.2, 2.4, 0.4), tl = light('#4ad0d8', -1.9, 1.4, -1.0), pr = light('#b060e8', 1.9, 1.4, -1.0), wl = light('#48a8c0', 0, 1.3, -1.6);
    return { frame(k2, n, M, t) { K.apply(M); K.fx({ pool: clamp(M.pool ?? 1), t }); fill.intensity = 3.0 * k2; key.intensity = 2.2 * k2; tl.intensity = 2.6 * k2; pr.intensity = 2.6 * k2; wl.intensity = 1.2 * k2; } };
  }
  return { makeGnKitchen, makeGnStairs, makeGnStudio };
}
