// @reel crumbs-under-the-table
// set-tyre.js: the two Tyre sets for the Fjällbacka adapter (ROOMS.tyreRoad, ROOMS.tyreHome), 2026-12-17, crumbs-under-the-table (Matthew 15:21-28).
//   tyreRoad: a dusty coast road running away from the lens (az 0) between low dry-stone walls, olive trees and terraces on the right, the sea on the left, a causeway to
//     Tyre's island harbour town far behind (flat-roofed houses, sea wall, two harbour towers, ships). Not Jerusalem: no Temple, no domes.
//   tyreHome: a small plaster room, cutaway toward the lens: a child's low bed across the frame, an oil lamp in a wall niche over the pillow, a window over the sea.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter. Canvas only for sky gradients, glows and soft shadows. Proof: reels/_set_tyre_proof.
export const GROUND = -0.8;
const G0 = GROUND;

/** Coast road (SPOTS_FJ.tyreRoad), stage-local chibi metres. Camera az 0 looks up the road (-z) to the town; az -35..35, eye / low / high. Road centre x = 0, clear |x| < 1.5
 *  (walls at |x| 1.95, flaring out past z 1.2, so the lens never meets them). Cards fill a 9:16 frame fast: at dist 3.4 / fov 40 the frame is 1.4 m wide.
 *  jesus / mother = the two-shot (she kneels: pose kneel: 1; he stands, or kneels at jesusKneel). disciples = [left, right, back]. block = the three arms-out marks of the
 *  hook line; behind = where the mother comes from. table = centre of longTable (long axis along x), puppy = under it.
 *  walk = a 9 m straight up the road for following shots. waterY = the sea. sun = where the golden sun stands (left of the town). */
export const TYRE_ROAD = {
  jesus: [0.34, G0, -0.1], mother: [-0.34, G0, 0.08], jesusKneel: [0.36, G0, 0.02],
  disciples: [[-0.72, G0, -1.25], [0.82, G0, -1.1], [0.04, G0, -1.5]], block: [[-0.42, G0, -0.5], [0.02, G0, -0.62], [0.46, G0, -0.5]], behind: [-0.1, G0, 0.35],
  table: [0, G0, -0.75], puppy: [0.16, G0, -0.58], walk: [[0, G0, 2.4], [0, G0, -6.6]], town: [-1, G0 + 0.6, -36], waterY: G0 - 0.55, sun: [-17, 5.2, -58], wallX: 1.95,
};
/** orbit(...) arguments for the beat "her shadow alone on the road": longShadow(K) of props-tyre.mjs at TYRE_ROAD_SHADOW.pos, turned by ry; the mother kneeling on pos comes into the top of the frame. */
export const TYRE_ROAD_SHADOW = { pos: [-0.14, G0, 0.12], ry: 0.2, at: [0, G0, 0.9], cam: { az: 0, dist: 2.6, h: 1.9, lookH: 0, fov: 42 } };
/** One-room house (SPOTS_FJ.tyreHome). Camera az -22..22 (-12..22 with the mother on bedside), eye or low (there is a ceiling at h 2.1). Bed along x: mattress top bedH, pillow end at screen right.
 *  lie = the girl ill in bed: { pos, ...pose }; sitUp = sitting up in bed, both for valerie_tyre with blanket(K) from props-tyre.mjs (set({ up: 0 | 1 })).
 *  bedside = the mother kneeling by the bed; stand = standing behind the foot end; door = where somebody comes in (right wall). lamp = flame, window = its centre. */
export const TYRE_HOME = {
  x: 1.75, back: -1.4, h: 2.1, bed: { x: [-0.62, 0.62], z: [-1.12, -0.54], c: [0, G0, -0.84] }, bedH: 0.2,
  lie: { pos: [0.2, G0, -0.84], y: 0.2, roll: 82, rollHalf: 0.22, headUp: 0.65, yaw: 0, arms: { L: { a: -24, b: 0 }, R: { a: -20, b: 0 } } }, sitUp: { pos: [0.2, G0, -0.84], y: 0.0, yaw: -14 },
  bedside: [-0.36, G0, -0.28], stand: [-0.95, G0, -0.5], door: [1.5, G0, 0.2], lamp: [0.4, G0 + 1.0, -1.42], window: [-0.3, G0 + 1.12, -1.45],
};
export const TYRE_ROAD_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'tyreRoad' };
export const TYRE_HOME_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-25, 25], room: 'tyreHome' };
/** key: road 1 = day .. 0 = golden evening; home 0 = night .. 1 = dawn. moodMix works inside each pair. */
export const TYRE_MOODS = {
  tyreDay:    { gain: '#fff6e6', lift: '#020200', sat: 1.14, exposure: 1.03, vig: 0.16, hour: 10.5, fjGain: '#fffdfa', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#dfe6dc', key: 1 },       // clear dry morning, blue sea
  tyreGolden: { gain: '#ffe8ca', lift: '#060300', sat: 1.12, exposure: 1.0, vig: 0.22, hour: 10.5, fjGain: '#fff6ec', fjExposure: 1.0, card: [1.0, 0.93, 0.83], fog: '#f2c6a0', key: 0 },        // low sun over the sea, honey light
  homeNight:  { gain: '#ffe6c8', lift: '#0a0604', sat: 1.02, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#ffeacf', fjExposure: 1.0, card: [1.0, 0.86, 0.68], fog: '#120d0a', key: 0 },       // one oil lamp, blue night in the window
  homeDim:    { gain: '#ffe6c8', lift: '#0a0604', sat: 1.02, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#ffeacf', fjExposure: 1.0, card: [1.0, 0.86, 0.68], fog: '#120d0a', key: 0, day: 1 },       // homeNight's lamp-lit room with a dim hazy day in the window (moodMix drops `day`: spread it on afterwards)
  homeDawn:   { gain: '#fff0e0', lift: '#050303', sat: 1.06, exposure: 1.03, vig: 0.2, hour: 23.5, fjGain: '#fff2e4', fjExposure: 1.0, card: [1.0, 0.95, 0.87], fog: '#f2cdb4', key: 1 },       // first sun through the window, across the bed
};

export function tyreSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color();
  /** voxel kit (as set-shore.js): add(tone, x, y0, z, w, h, d), x z centre, y0 bottom. tone '#key1' or '#key1|#key0'; one InstancedMesh per tone. look(k, tint, e): colours for key k. */
  function kit(grp, G, { E0 = 0.34, basic = false, shadow = true, cast = shadow } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4();
    return {
      add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() {
        for (const [t, L] of by) {
          const [a, b] = t.split('|'), m = basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: new THREE.Color(a), emissiveIntensity: E0, fog: false }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: new THREE.Color(a), b: b ? new THREE.Color(b) : null });
        }
        by.clear();
      },
      look(k, tint, e = 1) { for (const { m, a, b } of ms) { if (b) m.color.copy(b); else m.color.copy(a).multiply(tint); m.color.lerp(a, k); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } },
      tint(c, k) { for (const { m } of ms) { _c.copy(m.color).multiply(c); m.color.lerp(_c, k); if (!basic) m.emissive.copy(m.color); } },   // call after look
    };
  }
  const radial = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), clamp(k)).getHexString()}`, ramp = (R, u) => { let i = 0; while (i < R.length - 2 && u > R[i + 1][0]) i++; return mixHex(R[i][1], R[i + 1][1], (u - R[i][0]) / (R[i + 1][0] - R[i][0])); };
  /** clay jar from stacked discs, foot at (x, y, z) */
  const jar = (K, x, y, z, s, C) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s, r * 2 * s); return yy + h * s; }, y);
  const basket = (K, x, z, r0, rows, s) => { for (let l = 0; l < rows; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = r0 + 0.01 * l; K.add(pick(['#a87c46', '#97703e', '#b88a52'], hh(i + l * 5 + x)), x + Math.sin(a) * r, l * 0.042 * s, z + Math.cos(a) * r, r0 * 0.58, 0.044 * s, r0 * 0.58); } };
  const CLAY = ['#b0683e', '#bd7548', '#a45d36'], CLAY2 = ['#c98a5a', '#bd7c4c'];

  // ============================================================ the road =======================================================
  function makeTyreRoad(grp) {
    const { G, canvasTex, light } = tools(grp), S = TYRE_ROAD, WY = S.waterY - G0;
    const V = kit(grp, G, { E0: 0.3 }), FAR = kit(grp, G, { E0: 0.55, shadow: false }), W = kit(grp, G, { basic: true }), CL = kit(grp, G, { basic: true }), kits = [V, FAR];
    const DUST = ['#d9bd90', '#d2b486', '#e0c69c', '#cbac7e', '#dcc195'], RUT = ['#bb9a6c', '#b29163', '#c3a375'], EDGE = ['#c9b07c', '#bfa871', '#b3a068'], GRASS = ['#a3a457', '#92994c', '#b4ad62', '#808b44'], DRY = ['#c9b56c', '#b8a55c', '#d6c47e', '#a39450'];
    const STONE = ['#cbbfa6', '#bdb096', '#d8ccb4', '#ada188', '#c4b79c'], STONED = ['#9c917b', '#8f846e', '#a89c85'], PEB = [...STONE, '#e6dcc6', '#a08d70', '#8c7c62'], SOIL = ['#b48f60', '#a98455', '#bd996a', '#a07c50'];
    const BARK = ['#7a6a56', '#6b5c4a', '#8a7964', '#5c4e3e'], OLIVE = ['#7f9160', '#93a474', '#6a7c4e', '#a7b489', '#5a6b44', '#87996a'], WOOD = ['#8a6340', '#7a5636', '#98704a', '#6b4a2e'];

    // ---- land: level near the actors, terraces rising to the right, a beach falling to the sea on the left and behind z -10; a causeway runs on to the town
    const coastX = (z) => -6.4 + 0.45 * Math.sin(z * 0.5 + 1) + 0.2 * Math.sin(z * 1.3) + (z < -7 ? (-7 - z) * 0.9 : 0), backZ = (x) => -9.8 + 0.5 * Math.sin(x * 0.6) + 0.25 * Math.sin(x * 1.7) - (x > 9 ? (x - 9) * 4 : 0);
    const inland = (x, z) => Math.min(x - coastX(z), z - backZ(x));                                                            // metres from the waterline (land > 0)
    const cause = (x, z) => z < -8 && z > -31 && Math.abs(x + 0.2) < 1.25;
    const hgt = (x, z) => {
      if (cause(x, z)) return 0.02;
      const d = inland(x, z), base = lerp(-0.7, 0, ss(-0.4, 2.2, d));
      return x > 3.4 ? base + 0.26 * Math.min(6, Math.max(0, Math.floor((x - 3.4 + 0.25 * Math.sin(z * 0.7)) / 1.5) + 1)) * ss(0.6, 2.6, d) : base;
    };
    const rut = (x, z) => Math.abs(Math.abs(x - 0.1 * Math.sin(z * 0.55)) - 0.52) < 0.1 + 0.03 * Math.sin(z * 2.1 + x);
    const tone = (x, z) => {
      const ax = Math.abs(x), j = hh(x * 7.3 + z * 3.1), q = hh(x * 1.9 + z * 5.3);
      if (cause(x, z)) return pick(ax > 0.9 ? STONE : DUST, q);
      if (inland(x, z) < 1.2) return pick(['#e2cfa2', '#d9c496', '#ead9b0'], q);
      if (ax < 1.5 + 0.14 * Math.sin(z * 2.3 + (x > 0 ? 2 : 0))) return rut(x, z) && j < 0.86 ? mixHex(pick(RUT, q), DUST[1], 0.35) : mixHex(pick(DUST, q), DUST[0], 0.55);
      if (ax < 2.3) return pick(j < 0.45 ? GRASS : EDGE, q);
      const n = Math.sin(x * 0.9 + 0.8 * Math.sin(z * 0.7)) + Math.sin(z * 1.1); return n > 0.5 ? pick(GRASS, q) : n > -0.4 ? pick(DRY, q) : pick(SOIL, q);
    };
    const tile = (K, x, z, s) => { const h = hgt(x, z), ax = Math.abs(x), j = hh(x * 4.7 + z * 9.1); K.add(tone(x, z), x, -0.9, z, s, 0.9 + h + (ax < 1.5 ? 0.005 : 0.016) * (j - 0.5) - (ax < 1.5 && rut(x, z) ? 0.02 : 0) + (ax > 1.5 && ax < 8 ? 0.02 * j : 0), s); };
    for (let x = -3.2 + 0.08; x < 3.2; x += 0.16) for (let z = -7; z < 5; z += 0.16) if (Math.abs(x) < 1.9 && z > -1.6 && z < 4.2) for (const a of [-0.04, 0.04]) for (const b of [-0.04, 0.04]) tile(V, x + a, z + b, 0.08); else tile(V, x, z, 0.16);
    for (let x = -10 + 0.2; x < 22; x += 0.4) for (let z = -16; z < 8; z += 0.4) if (inland(x, z) > -0.9 && !(Math.abs(x) < 3.2 && z > -7.2 && z < 4.9)) tile(V, x, z, 0.4);
    for (let x = 9; x < 46; x += 1.1) for (let z = -54; z < 8; z += 1.1) if (inland(x, z) > 0 && !(x < 22 && z > -16)) { const h = 1.5 + 0.11 * Math.max(0, x - 12) + 0.6 * Math.sin(x * 0.21 + z * 0.13) + 0.3 * hh(x + z * 7); FAR.add(pick([...GRASS, ...DRY, ...SOIL], hh(x * 3.1 + z * 1.7)), x, -0.8, z, 1.12, 0.8 + Math.round(h / 0.25) * 0.25, 1.12); }
    for (let z = -30.6; z < -8; z += 0.36) {   // causeway
      for (const s of [-1, 1]) V.add(pick(STONE, hh(z * 3.3 + s)), -0.2 + s * 1.16, -0.7, z, 0.26, 0.86 + 0.05 * hh(z * 7 + s), 0.35);
      for (let x = -1.2; x < 0.9; x += 0.4) V.add(pick(DUST, hh(x * 3 + z * 5)), x, -0.7, z, 0.4, 0.72 + 0.02 * hh(x + z * 9), 0.36);
    }

    // ---- road life: flat stones worn into the dust, pebbles, tufts and flowers on the verges (the walking lane stays low: nothing over 2.5 cm)
    for (let i = 0; i < 44; i++) { const x = (hh(i * 1.9) - 0.5) * 2.8, z = -6.8 + 11 * hh(i * 3.7), s = 0.06 + 0.1 * hh(i * 4.3); V.add(pick(STONE, hh(i * 6.1)), x, -0.02, z, s * 1.3, 0.03 + 0.008 * hh(i), s); if (i % 3 === 0) V.add(pick(STONED, hh(i * 2.1)), x + s * 0.9, -0.02, z + s * 0.4, s * 0.6, 0.028, s * 0.5); }
    for (let i = 0; i < 2600; i++) { const x = (hh(i * 1.31) - 0.5) * 4.6, z = -7 + 12 * hh(i * 2.71), ax = Math.abs(x), dens = ax > 1.25 ? 0.9 : rut(x, z) ? 0.18 : 0.34; if (hh(i * 3.97) > dens) continue; const s = 0.016 + 0.034 * hh(i * 5.3) ** 2; V.add(pick(PEB, hh(i * 7.1)), x, hgt(x, z) - 0.006, z, s * 1.3, s * 0.7, s * 1.1); }
    const sways = [], clump = (x, z, n, h, r, sd, T) => {
      const g = new THREE.Group(); g.position.set(x, G + hgt(x, z) - 0.02, z); grp.add(g); const K = kit(g, 0, { cast: false, E0: 0.4 }); kits.push(K);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + sd, q = r * Math.sqrt((i + 0.3) / n), h1 = h * (0.5 + 0.5 * hh(sd + i * 1.7)), lx = (hh(sd + i * 3.3) - 0.5) * 0.4;
        for (let k = 0; k < 3; k++) K.add(pick(T, hh(sd + i * 5.9)), Math.sin(a) * q + lx * h * ((k + 0.5) / 3) ** 2, h1 * k / 3, Math.cos(a) * q, 0.024 - 0.004 * k, h1 / 3 + 0.005, 0.024 - 0.004 * k);
        if (i % 5 === 0 && hh(sd) < 0.6) K.add(pick(['#d8402e', '#e45a3a', '#f2d24a', '#f4efe0'], hh(sd + i)), Math.sin(a) * q + lx * h, h1 - 0.01, Math.cos(a) * q, 0.045, 0.035, 0.045);
      }
      K.done(); sways.push([g, sd, 1]);
    };
    for (let i = 0; i < 58; i++) { const s = i % 2 ? 1 : -1, z = -7 + 11.4 * (i / 58) + 0.2 * hh(i), x = s * (1.62 + 0.16 * hh(i * 3.1) + Math.max(0, z - 1.1) * 0.42); clump(x, z, 9 + Math.floor(9 * hh(i * 5)), 0.13 + 0.13 * hh(i * 2.3), 0.09, i * 1.37, hh(i * 7) < 0.5 ? GRASS : DRY); }
    for (const [x, z, n, h, r] of [[-2.7, 2.6, 26, 0.42, 0.22], [2.8, 2.5, 26, 0.42, 0.22], [-1.35, 3.6, 24, 0.22, 0.2], [1.3, 3.7, 24, 0.22, 0.2], [-2.6, -0.6, 22, 0.4, 0.2], [2.6, -0.9, 22, 0.4, 0.2]]) clump(x, z, n, h, r, x * 3.7 + z, DRY);

    // ---- dry-stone walls: random flat stones in four courses, capstones, one tumbled stretch (right) and a field gap with a parked cart (left)
    const wall = (x0, z0, x1, z1, H, sd) => {
      const L = Math.hypot(x1 - x0, z1 - z0), rows = 4, along = Math.abs(x1 - x0) < Math.abs(z1 - z0);
      for (let r = 0; r < rows; r++) for (let a = 0.1 * hh(sd + r * 3.3), i = 0; a < L; i++) {
        const w = 0.13 + 0.15 * hh(sd + r * 7.1 + i * 2.3), u = Math.min(1, (a + w / 2) / L); a += w; if ((r + 0.4) / rows * 0.46 >= H(u)) continue;
        const x = lerp(x0, x1, u), z = lerp(z0, z1, u), j = hh(sd + r * 11.3 + i * 5.7), th = r === rows - 1 ? 0.3 : 0.25 + 0.05 * j;
        V.add(j < 0.22 ? pick(STONED, j * 4) : pick(STONE, hh(sd + i * 3.1 + r)), x + (along ? 0.03 * (j - 0.5) : 0), hgt(x, z) + r * 0.112 - 0.02, z + (along ? 0 : 0.03 * (j - 0.5)), along ? th : w - 0.012, 0.106 + 0.02 * j, along ? w - 0.012 : th);
      }
    };
    const full = () => 0.5, WX = S.wallX, tumbled = (u) => 0.5 - 0.42 * Math.exp(-(((u - 0.55) / 0.07) ** 2));
    wall(-WX, -8.2, -WX, -3.1, full, 1); wall(-WX, -1.5, -WX, 1.2, full, 2); wall(-WX, 1.2, -2.95, 3.3, full, 3); wall(-2.95, 3.3, -3.5, 5.4, full, 4); wall(WX, -8.2, WX, 1.2, tumbled, 5); wall(WX, 1.2, 2.95, 3.3, full, 6); wall(2.95, 3.3, 3.5, 5.4, full, 7);
    for (const z of [-3.1, -1.5]) for (let r = 0; r < 6; r++) V.add(pick(STONE, hh(z + r * 3)), -WX, r * 0.1, z, 0.32 - 0.01 * (r % 2), 0.102, 0.3);   // gate piers
    for (let i = 0; i < 16; i++) { const s = 0.07 + 0.08 * hh(i * 3.1); V.add(pick(STONE, hh(i * 1.7)), WX - 0.28 + 0.6 * hh(i * 2.3), 0, -4.3 + 0.9 * hh(i * 4.9), s * 1.3, s * 0.8, s); }   // fallen stones
    for (let t = 0; t < 5; t++) for (let z = -9; z < 4; z += 0.3) { const x = 3.4 + 1.5 * t - 0.25 * Math.sin(z * 0.7); if (inland(x, z) > 1.8) V.add(pick(hh(z * 3 + t) < 0.3 ? STONED : STONE, hh(z * 5 + t * 3)), x, hgt(x - 0.3, z) - 0.03, z, 0.2, 0.3 + 0.03 * hh(z + t), 0.29); }   // terrace edges

    // ---- olive trees (silver green, gnarled), an oleander and shrubs, the grove up the terraces
    const olive = (x, z, s, sd, g = 0.15) => {
      const gr = new THREE.Group(); gr.position.set(x, G + hgt(x, z) - 0.04, z); grp.add(gr); const K = kit(gr, 0, { E0: 0.32 }), H = 0.85 * s, G1 = g * s; kits.push(K);
      for (let i = 0; i < 9; i++) { const u = i / 8, w = (0.2 - 0.08 * u + (i === 0 ? 0.08 : 0)) * s; for (const q of [-1, 1]) K.add(pick(BARK, hh(sd + i * 3 + q)), (0.06 * q * (1 - u) + 0.07 * Math.sin(u * 4 + sd) + q * 0.14 * u * u) * s, u * H, 0.05 * Math.cos(u * 5 + sd) * s * q, w * 0.7, H / 8 + 0.01, w * 0.8); }
      [[-0.34, 1.2, 0.05, 0.46], [0.36, 1.25, -0.05, 0.48], [0.02, 1.52, 0.05, 0.5], [0.0, 1.12, 0.32, 0.36], [-0.1, 1.15, -0.3, 0.38]].forEach(([bx, by, bz, r], bi) => {
        const R = r * s, n = Math.ceil(R / G1);
        for (let ix = -n; ix <= n; ix++) for (let iy = -n; iy <= n; iy++) for (let iz = -n; iz <= n; iz++) {
          const e = Math.hypot(ix * G1, iy * G1 * 1.25, iz * G1) / R, j = hh(sd + bi * 31 + ix * 5.1 + iy * 9.7 + iz * 13.3); if (e > 1 || e < 0.52 || j < 0.24) continue;
          const up = clamp((iy / n + 1) / 2), q = G1 * (0.82 + 0.36 * j);
          K.add(up > 0.66 ? pick(['#a7b489', '#b5c098', '#93a474'], j) : up > 0.35 ? pick(OLIVE, j) : pick(['#5a6b44', '#4d5d3a', '#6a7c4e'], j), bx * s + ix * G1 + 0.03 * (j - 0.5), by * s + iy * G1, bz * s + iz * G1, q, q * 0.8, q);
        }
      });
      for (let i = 0; i < 18; i++) K.add('#4a4a34', (hh(sd + i * 3) - 0.5) * 1.1 * s, (0.95 + 0.6 * hh(sd + i * 7)) * s, (0.3 + 0.2 * hh(i + sd)) * s, 0.03 * s, 0.04 * s, 0.03 * s);
      K.done(); sways.push([gr, sd, 0.35]);
    };
    for (const [x, z, s] of [[-3.35, -0.9, 1.05], [-5.5, -2.6, 1.05], [-3.9, 1.6, 1.0], [2.95, -2.3, 1.1], [3.1, -6.0, 1.2], [4.5, -4.0, 1.15], [4.35, -0.2, 1.1]]) olive(x, z, s, x * 3.1 + z);
    for (const [x, z, s] of [[6.1, -6.8, 1.2], [6.3, -2.4, 1.2], [7.9, -7.6, 1.3], [8.0, -5.0, 1.25], [4.7, -7.9, 1.2], [9.6, -7.4, 1.3], [10.8, -9, 1.3], [7.4, 0.6, 1.2]]) olive(x, z, s, x * 1.7 + z, 0.24);
    for (let i = 0; i < 80; i++) {
      const x = 12 + 26 * hh(i * 2.3), z = -50 + 50 * hh(i * 4.1), y = 1.2 + 0.11 * (x - 12), s = 0.7 + 0.5 * hh(i * 7.3); if (inland(x, z) < 1) continue; FAR.add(BARK[1], x, y, z, 0.2, 0.8, 0.2);
      for (let k = 0; k < 5; k++) FAR.add(pick(OLIVE, hh(i * 3 + k)), x + (hh(i + k * 3) - 0.5) * s, y + 0.6 + 0.18 * k * s, z + (hh(i * 2 + k * 5) - 0.5) * s, s * (1.3 - 0.14 * k), 0.4 * s, s * (1.3 - 0.14 * k));
    }
    const shrub = (x, z, s, sd, T) => { for (let i = 0; i < 46; i++) { const a = i * 2.4, u = i / 46, r = s * 0.4 * Math.sqrt(1 - u) * (0.6 + 0.4 * hh(sd + i)), q = s * (0.11 + 0.05 * hh(sd + i * 3)); V.add(i % 6 === 0 && T ? pick(T, hh(i + sd)) : pick(['#5f7a3e', '#6f8a48', '#4f6934', '#7f9852'], hh(sd + i * 5)), x + Math.sin(a) * r, hgt(x, z) + u * s * 0.75, z + Math.cos(a) * r, q, q, q); } };
    const PINK = ['#e0708e', '#f092a6', '#d4587a']; shrub(-2.5, -0.2, 0.75, 4, PINK); shrub(2.55, 0.3, 0.6, 9); shrub(2.45, -4.8, 0.7, 14, PINK); shrub(-2.5, -4.9, 0.65, 19); shrub(-5, -3, 0.8, 24); shrub(-4.9, 0.8, 0.8, 29, ['#f2d24a', '#f6e07c']);

    // ---- roadside things: hand cart with jars in the field gap, jars by the right wall, a basket of olives, a purple cloth over the wall (Tyre's dye)
    const cx = -2.75, cz = -2.35; for (let i = 0; i < 6; i++) V.add(pick(WOOD, hh(i)), cx - 0.36 + i * 0.145, 0.3, cz, 0.14, 0.04, 0.56);
    for (const q of [-1, 1]) {
      V.add(WOOD[1], cx, 0.34, cz + q * 0.28, 0.88, 0.14, 0.035); V.add(WOOD[3], cx + 0.68, 0.28, cz + q * 0.2, 0.7, 0.035, 0.035);
      for (let a = 0; a < 16; a++) { const t = a / 16 * 6.283; V.add(a % 2 ? WOOD[3] : WOOD[1], cx - 0.06 + Math.sin(t) * 0.23, 0.22 + Math.cos(t) * 0.23, cz + q * 0.35, 0.085, 0.085, 0.045); }
      for (let a = 0; a < 4; a++) for (let b = -2; b <= 2; b++) V.add(WOOD[0], cx - 0.06 + Math.sin(a * 0.785) * 0.08 * b, 0.235 + Math.cos(a * 0.785) * 0.08 * b, cz + q * 0.35, 0.05, 0.05, 0.03);
    }
    jar(V, cx - 0.22, 0.34, cz - 0.05, 1.0, CLAY); jar(V, cx + 0.06, 0.34, cz + 0.08, 0.85, CLAY); jar(V, cx + 0.28, 0.34, cz - 0.06, 0.9, CLAY2);
    jar(V, 1.72, 0, -1.55, 1.05, CLAY); jar(V, 1.68, 0, -1.9, 0.8, CLAY2); basket(V, -1.7, -0.75, 0.11, 4, 1);
    for (let i = 0; i < 12; i++) V.add(pick(['#7a8a3a', '#5c6a34', '#8f9c4a'], hh(i * 3)), -1.7 + 0.14 * (hh(i) - 0.5), 0.15 + 0.03 * hh(i * 2), -0.75 + 0.14 * (hh(i * 5) - 0.5), 0.045, 0.04, 0.045);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const z = -2.75 + i * 0.075; V.add(j === 3 ? '#d8a94a' : pick(['#6e2f78', '#7c3a86', '#62286c'], hh(i * 3 + j)), WX - 0.17 - 0.008 * Math.sin(i * 1.3 + j), 0.4 - j * 0.07, z, 0.018, 0.072, 0.076); if (j === 0) V.add('#7c3a86', WX, 0.465, z, 0.35, 0.016, 0.076); }

    // ---- the sea (staggered voxel tiles; day turquoise | golden) with glints, foam on the beach
    const base = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3d86a0', fog: false })); base.position.y = G + WY - 0.12; grp.add(base);
    const WD = [[0, '#5fb8b4'], [0.2, '#46a3b0'], [0.45, '#3a8db0'], [0.75, '#5aa2c4'], [1, '#a8cfdc']], WG = [[0, '#7f9c92'], [0.2, '#7d8f98'], [0.45, '#a9978e'], [0.75, '#dca67c'], [1, '#f6c98c']];
    const TZ = -5, isle0 = (x, z) => ((x + 1) / 12.2) ** 2 + ((z + 31) / 6) ** 2, isle = (x, z) => isle0(x, z - TZ), sunQ = (x, z) => Math.abs(x - 2 - (S.sun[0] - 2) * (z / S.sun[2])) / (0.7 + 0.07 * -z), wet = (x, z) => inland(x, z) < 0.6 && !cause(x, z) && isle(x, z) >= 1;
    const sea = (z0, z1, w, d) => {
      for (let z = z0, r = 0; z > z1; z -= d, r++) { const X0 = -Math.min(60, 14 - z * 1.4), X1 = Math.min(40, 12 + -z * 0.9); for (let x = X0 + (r % 2) * w / 2; x < X1; x += w) if (wet(x, z)) {
        const R = Math.hypot(x, z - 3), j = hh(x * 3.1 + z * 7.7), q = sunQ(x, z), u = clamp(Math.log(Math.max(1, R / 6)) / Math.log(9)) + (j < 0.2 ? -0.07 : j > 0.86 ? 0.08 : 0), v = Math.round(clamp(u) * 20) / 20, gold = hh(x * 5.3 + z * 1.9) < 0.8 * Math.exp(-q * q * 1.3);
        W.add(`${j > 0.965 && R < 30 ? '#d8eef0' : ramp(WD, v)}|${gold ? (j < 0.5 ? '#ffe0a4' : '#ffce82') : ramp(WG, v)}`, x, WY - 0.06, z, w - 0.004, 0.06 + 0.014 * (j - 0.5), d - 0.003); } }
    };
    sea(8, -10, 0.6, 0.26); sea(-10, -31, 0.9, 0.4); sea(-31, -50, 1.8, 0.8); sea(-50, -72, 3, 1.4);
    const NG = 320, glintM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.85 }), glints = new THREE.InstancedMesh(geo, glintM, NG); glints.frustumCulled = false; grp.add(glints);
    const GL = Array.from({ length: NG }, (_, i) => { const u = hh(i * 1.7), z = 2 - 46 * u, x = i % 2 ? (S.sun[0] - 2) * (z / S.sun[2]) - 3 + (hh(i * 3.3) - 0.5) * (6 + 0.2 * -z) : -7 - (14 - z * 0.9) * hh(i * 3.3); return wet(x, z) ? [x, z, (0.08 + 0.1 * hh(i * 5.1)) * (1 - z * 0.05), 0.025 * (1 - Math.min(0, z) * 0.08), 1.1 + 1.6 * hh(i * 6.3), hh(i * 8.9) * 6.283] : null; });
    const FX = []; for (let z = 7; z > -12; z -= 0.16) if (hh(z * 9.1) < 0.85) FX.push([coastX(z) - 0.05, z, 0.16, 0.08, 1]); for (let x = 1.6; x < 12; x += 0.2) if (hh(x * 7.1) < 0.8) FX.push([x, backZ(x) - 0.05, 0.22, 0.07, 0]);
    const foamM = new THREE.MeshBasicMaterial({ color: '#f4fbf8', fog: false }), foam = new THREE.InstancedMesh(geo, foamM, FX.length); foam.frustumCulled = false; grp.add(foam);

    // ---- Tyre: an island town behind a sea wall. Tall flat-roofed houses (the city was known for them) stepping up to the middle, two harbour towers, ships
    const CREAM = ['#e8d8b6|#f0c592', '#dcc9a2|#e4b582', '#f0e4c8|#f8d3a2', '#d2bd94|#d8a876', '#e4cfa8|#ecbf8c'], SHADE = ['#bda680|#b98a68', '#b29a74|#ad7f60'], WIN = '#5a4a3e|#5c3c34', TB = -0.35, lamps = [], tg = new THREE.Group(); tg.position.z = TZ; grp.add(tg); const TW = kit(tg, G, { E0: 0.55, shadow: false }); kits.push(TW);
    for (let x = -13; x < 11.2; x += 0.75) for (let z = -37; z < -24.6; z += 0.75) if (isle0(x, z) < 1) TW.add(pick(SHADE, hh(x + z * 3)), x, -0.9, z, 0.76, 0.9, 0.76);
    for (let a = 0; a < 200; a++) {   // sea wall with crenels, open at the gate and the harbour
      const t = a / 200 * 6.283, x = -1 + 12.2 * Math.sin(t), z = -31 + 6 * Math.cos(t), j = hh(a * 3.1); if (z > -31 && (Math.abs(x + 0.2) < 1.1 || (x < -4.6 && x > -8.8))) continue;
      TW.add(pick(CREAM, j), x, -0.9, z, 0.46, 1.85 + 0.04 * j, 0.5); if (a % 2) TW.add(pick(CREAM, hh(a)), x, 0.95, z, 0.34, 0.2, 0.5); if (a % 7 === 3) TW.add(pick(SHADE, j), x, 0.2, z + 0.26, 0.14, 0.24, 0.04);
    }
    for (const x of [-1.75, 1.35]) { TW.add(CREAM[2], x, -0.7, -25.2, 1.0, 2.9, 1.0); for (const q of [-1, 0, 1]) TW.add(CREAM[0], x + q * 0.38, 2.2, -25.0, 0.24, 0.24, 1.1); TW.add(WIN, x, 1.2, -24.69, 0.2, 0.4, 0.04); }
    TW.add(CREAM[1], -0.2, 1.35, -25.2, 2.2, 0.6, 0.8); TW.add('#4a3a30|#4a302a', -0.2, -0.3, -25.4, 2.1, 1.7, 0.3);   // town gate at the causeway's end
    for (const x of [-9.2, -4.3]) {   // harbour towers
      const z = -25.6; for (let i = 0; i < 6; i++) TW.add(pick(CREAM, hh(i * 3 + x)), x, -0.9 + i * 0.62, z, 1.15 - 0.05 * i, 0.63, 1.15 - 0.05 * i); for (const q of [-0.36, 0, 0.36]) TW.add(CREAM[2], x + q, 2.82, z, 0.24, 0.26, 0.95);
      TW.add(WIN, x, 1.7, z + 0.54, 0.2, 0.42, 0.04); TW.add('#8a5a3c|#80492e', x, 3.06, z, 0.08, 0.9, 0.08); TW.add('#7c3a86|#8a3a6a', x + 0.3, 3.62, z, 0.55, 0.28, 0.04);
    }
    for (let i = 0; i < 120; i++) {
      const x = -12 + 22.4 * hh(i * 3.7), z = -35.5 + 9.2 * hh(i * 5.1), e = ((x + 1) / 11.2) ** 2 + ((z + 31) / 5.2) ** 2; if (e > 1 || (x < -4 && x > -9.4 && z > -28.5)) continue;
      const w = 0.95 + 0.8 * hh(i * 1.3), h = 1.1 + 1.0 * hh(i * 2.9) + 1.7 * (1 - e) * hh(i * 4.3) + 0.14 * (-25 - z), y = TB, st = Math.max(1, Math.round(h / 0.75));
      TW.add(pick(CREAM, hh(i * 6.1)), x, y, z, w, h, w * 0.85); TW.add(pick(CREAM, hh(i * 2.2)), x, y + h, z, w * 1.05, 0.1, w * 0.9); if (hh(i * 8.1) < 0.4) TW.add(pick(CREAM, hh(i * 9)), x - w * 0.2, y + h + 0.1, z, w * 0.5, 0.45, w * 0.5);
      for (let s = 0; s < st; s++) for (const q of w > 1.3 ? [-0.3, 0, 0.3] : [-0.24, 0.24]) if (hh(i * 3 + s * 7 + q * 11) < 0.8) { TW.add(WIN, x + q * w, y + 0.35 + s * 0.72, z + w * 0.43, 0.15, 0.27, 0.03); if (hh(i + s * 5 + q * 3) < 0.28) lamps.push([x + q * w, y + 0.48 + s * 0.72, z + w * 0.45 + TZ]); }
      if (i % 6 === 2) { TW.add(pick(['#b4513c|#a8402e', '#7c3a86|#8a3a6a', '#3f7f86|#5a6a70', '#d8a94a|#e09a3c'], hh(i * 7)), x, y + h + 0.45, z + 0.1, w * 0.7, 0.05, w * 0.6); for (const q of [-1, 1]) TW.add('#7a5636', x + q * w * 0.32, y + h, z + w * 0.35, 0.05, 0.46, 0.05); }   // roof awnings
      if (i % 9 === 4) { TW.add('#7a5f42|#6a4632', x + w * 0.7, y, z + 0.4, 0.14, h + 0.7, 0.14); for (let a = 0; a < 6; a++) for (let b = 1; b < 4; b++) TW.add('#6a8a44|#7a7a3c', x + w * 0.7 + Math.cos(a * 1.05) * b * 0.2, y + h + 0.75 - b * b * 0.05, z + 0.4 + Math.sin(a * 1.05) * b * 0.2, 0.22, 0.07, 0.22); }   // palms
    }
    const rt = radial(canvasTex), glow = (hex, p, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, s, 1); grp.add(m); return m; };
    const lampS = lamps.slice(0, 26).map((p) => glow('#ffc070', p, 0.9, 0));
    // ships: round-hulled Phoenician traders, two under sail (striped purple), two moored
    const ship = (s, sail) => {
      const g = new THREE.Group(); grp.add(g); const K = kit(g, 0, { shadow: false, E0: 0.5 }); kits.push(K);
      for (let i = 0; i < 18; i++) { const u = ((i + 0.5) / 18) * 2 - 1, w = 0.42 * Math.sqrt(1 - u * u * 0.92), y = 0.5 * Math.abs(u) ** 2.6; for (let l = 0; l < 4; l++) for (const q of [-1, 1]) K.add(l === 3 ? '#4a2f1e' : l === 2 ? '#b4513c' : pick(WOOD, hh(i + l * 3)), u * 1.5, y + l * 0.13 - 0.1, q * w * (0.7 + 0.1 * l), 0.17, 0.14, 0.08); K.add(WOOD[1], u * 1.5, y + 0.05, 0, 0.17, 0.05, w * 1.6); }
      for (const q of [-1, 1]) for (let i = 0; i < 5; i++) K.add(WOOD[3], q * (1.5 + 0.04 * i), 0.5 + i * 0.15, 0, 0.1, 0.16, 0.1); for (let i = 0; i < 10; i++) K.add(WOOD[0], 0, i * 0.24, 0, 0.08, 0.25, 0.08);
      if (sail) for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) K.add(i % 2 ? '#f0e4c8' : '#7c3a86', (i - 3.5) * 0.21, 0.72 + j * 0.21, 0.1 + 0.16 * Math.sin((j + 0.5) / 7 * 3.14) * Math.sin((i + 0.5) / 8 * 3.14), 0.212, 0.214, 0.04);
      else for (let i = 0; i < 9; i++) K.add(i % 2 ? '#f0e4c8' : '#e0d0ac', (i - 4) * 0.19, 2.0, 0.05, 0.19, 0.16, 0.16);
      K.add(WOOD[1], 0, sail ? 2.2 : 2.14, 0, 1.8, 0.06, 0.06); K.done(); g.scale.setScalar(s); return g;
    };
    const ships = [[ship(1.25, true), -12.5, -17.5, 0.35, 0.3], [ship(1.15, false), -6.8, -28.6, 0.15, 1.7], [ship(1.0, true), -20, -30, -0.4, 2.9], [ship(1.0, false), 5.8, -27.6, 0.05, 4.1]];

    // ---- sky: two gradient domes (golden under, day faded in by key), sun, clouds, ridges far right and a headland far left
    const dome = (st, r, order) => { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); }); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m; };
    dome([[0, '#3f66b4'], [0.24, '#6a86c8'], [0.33, '#9c98cc'], [0.395, '#d8a2b4'], [0.44, '#f8b08c'], [0.472, '#ffcc86'], [0.492, '#ffe4ac'], [0.508, '#f0bd88'], [1, '#7a5f4a']], 84, -5);
    const domeA = dome([[0, '#1c62c4'], [0.24, '#2f84dc'], [0.36, '#5aa8ec'], [0.43, '#8cc8f2'], [0.475, '#c4e4f0'], [0.495, '#e8f2e8'], [0.508, '#a8d0dc'], [1, '#5a7a80']], 83.5, -4);
    const halo = glow('#ffc070', S.sun, 46, 0.6), disc = glow('#fff2cc', S.sun, 8, 0.95); halo.renderOrder = disc.renderOrder = -3;
    const cloud = (ad, y, r, s, sd) => {
      const a = ad * Math.PI / 180, ox = Math.sin(a) * r, oz = -Math.cos(a) * r, n = 8;
      for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.6 + 1.5 * hh(sd + j * 1.7)) * s, x = ox + u * 4.6 * s * Math.cos(a), z = oz + u * 4.6 * s * Math.sin(a);
        CL.add('#dfe9ec|#f7b98a', x, y - 0.2 * s, z, w * 0.94, 0.24 * s, 1.1 * s); CL.add(pick(['#fbfaf2|#ffd9a8', '#f4f6f0|#fccf9c'], hh(sd + j)), x, y, z, w, (0.45 + 0.6 * e) * s, 1.3 * s);
        if (hh(sd + j * 2.9) < 0.3 + 0.6 * e) CL.add('#ffffff|#ffe6bc', x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.45 + 0.55 * e) * s, z, w * 0.62, (0.35 + 0.35 * e) * s, 1.1 * s); }
    };
    for (const [ad, y, s] of [[-63, 14, 1.3], [-46, 21, 1.1], [-35, 12, 0.9], [-22, 17.5, 1.2], [-9, 25, 1.2], [-3, 13.4, 0.8], [10, 19, 1.2], [21, 12.6, 0.9], [31, 23, 1.2], [42, 16, 1.1], [56, 20, 1.2], [5, 31, 1.3], [-28, 30, 1.3]]) cloud(ad, y, 66, s, ad * 3.7 + 11);
    for (const R of [{ r: 60, h: 4.6, T: ['#9fb08c|#c99a70', '#93a683|#be8f68', '#a9b795|#d2a47a'], f: 0.21, a0: 0.42, a1: 1.5 }, { r: 70, h: 7.6, T: ['#a9bfc6|#d8a888', '#9fb7c0|#cf9e80', '#b4c8cc|#e0b292'], f: 0.13, a0: 0.28, a1: 1.5 }, { r: 70, h: 3.2, T: ['#a9bfc6|#d8a888', '#b4c8cc|#e0b292'], f: 0.17, a0: -1.5, a1: -0.72 }])
      for (let a = R.a0; a < R.a1; a += 1.1 / R.r) { const edge = Math.min(1, (a - R.a0) * 4, (R.a1 - a) * 4), h = Math.max(0.2, Math.round(R.h * edge * (0.75 + 0.25 * Math.sin(a * R.f * 60 + R.r) + 0.14 * Math.sin(a * 31)) / 0.3) * 0.3); FAR.add(pick(R.T, hh(a * 77.7 + R.r)), Math.sin(a) * R.r, -0.8, -Math.cos(a) * R.r, 1.8, h + 0.8, 1.8); }
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const haze = [[23, 1.7, 0.22], [52, 5.5, 0.42]].map(([r, h, a], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI - 1.5, 3), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: a, side: THREE.DoubleSide })); m.position.y = G + h / 2 - 0.7; m.renderOrder = 2 - i * 0.1; m.userData.a = a; grp.add(m); return m; });
    V.done(); FAR.done(); TW.done(); W.done(); CL.done();

    const sh3 = (x, z, w, d, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#3a2a1c', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, G + hgt(x, z) + 0.03, z); m.renderOrder = 1; grp.add(m); };
    for (const [x, z] of [[-3.35, -0.9], [-3.9, 1.6], [2.95, -2.3], [4.35, -0.2]]) sh3(x, z, 2.2, 1.9, 0.5); sh3(-2.75, -2.35, 1.5, 1.2, 0.6); sh3(1.7, -1.7, 0.6, 0.9, 0.5); sh3(-1.7, -0.75, 0.5, 0.5, 0.5);
    const birdM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), birds = [[-9, 8.5, -30, 0.9, 0.4], [-6.8, 9.3, -32, 0.8, 1.9], [4, 10.5, -34, 0.9, 3.3], [-14, 9, -28, 1, 4.4]].map(([x, y, z, s, p]) => {
      const g = new THREE.Group(), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, birdM); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, (i === 1 ? 0.05 : i ? 0.03 : 0) * s, 0); o.add(b); } g.add(o); return o; }), b = new THREE.Mesh(geo, birdM); b.scale.set(0.12 * s, 0.1 * s, 0.4 * s); g.add(b); grp.add(g); return { g, w, x, y, z, p }; });
    const NM = 46, moteM = new THREE.MeshBasicMaterial({ color: '#ffe9bd', transparent: true, opacity: 0.4, fog: false }), motes = new THREE.InstancedMesh(geo, moteM, NM); motes.frustumCulled = false; grp.add(motes);   // dust in the air

    // ---- light: sun (day high right, golden low over the sea), sky fill from the lens side, a warm bounce on the group
    const sunL = light('#fff0d4', 5, 8, 4), rim = light('#ffb870', -7, 4.2, -8), fill = light('#dfe8f4', -2, 4.5, 6), bounce = light('#ffe2b8', 0.3, 1.3, 2.4);
    const GOLDT = new THREE.Color(1.0, 0.87, 0.75), WHITE = new THREE.Color(1, 1, 1), M4 = new THREE.Matrix4();
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1);
      for (const K of kits) K.look(k, GOLDT, K === FAR || K === TW ? 1 : lerp(0.92, 1, k)); W.look(k, WHITE); CL.look(k, WHITE);
      domeA.material.opacity = k; halo.material.opacity = 0.65 * (1 - k); disc.material.opacity = 0.95 * ss(0.1, 1, 1 - k); base.material.color.set('#8f9690').lerp(_c.set('#3d86a0'), k);
      sunL.intensity = lerp(7, 34, k) * k2; rim.intensity = lerp(44, 5, k) * k2; fill.intensity = lerp(12, 13, k) * k2; fill.color.set('#d8c8d0').lerp(_c.set('#dfe8f4'), k); bounce.intensity = lerp(2.2, 1.6, k) * k2;
      haze.forEach((m, i) => { m.material.color.set(M.fog ?? '#dfe6dc'); m.material.opacity = m.userData.a * (1 + 0.08 * Math.sin(t * 0.35 + i * 2)); }); lampS.forEach((s, i) => { s.material.opacity = (1 - k) * (0.6 + 0.12 * Math.sin(t * 2.3 + i * 1.7)); });
      glintM.color.set('#ffe9b4').lerp(_c.set('#ffffff'), k); GL.forEach((g, i) => { const a = g ? Math.max(0, Math.sin(t * g[4] + g[5])) ** 2 : 0; M4.makeScale(g ? g[2] * a + 1e-5 : 1e-5, 0.004, g ? g[3] : 1e-5); M4.setPosition(g ? g[0] : 0, G + WY + 0.014, g ? g[1] : 0); glints.setMatrixAt(i, M4); }); glints.instanceMatrix.needsUpdate = true;
      foamM.color.set('#ffe6c4').lerp(_c.set('#f4fbf8'), k); FX.forEach(([x, z, w, d, side], i) => { const o = 0.14 * Math.sin(t * 0.9 + z * 0.5 + x * 0.3); M4.makeScale(w * (1 + 0.5 * hh(i)), 0.016, d + 0.1 * hh(i * 3)); M4.setPosition(x + (side ? o : 0), G + WY + 0.02, z + (side ? 0 : o)); foam.setMatrixAt(i, M4); }); foam.instanceMatrix.needsUpdate = true;
      for (const [g, x, z, ry, p] of ships) { g.position.set(x + 0.25 * Math.sin(t * 0.12 + p), G + WY + 0.04 * Math.sin(t * 0.8 + p), z); g.rotation.set(0.02 * Math.sin(t * 0.7 + p), ry, 0.025 * Math.sin(t * 0.9 + p)); }
      for (const [g, sd, a] of sways) g.rotation.z = a * (0.03 * Math.sin(t * 1.1 + sd) + 0.012 * Math.sin(t * 2.7 + sd * 2));
      for (const b of birds) { b.g.position.set(b.x + 1.6 * Math.sin(t * 0.16 + b.p), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z); b.g.rotation.y = 1.2 + 0.4 * Math.sin(t * 0.16 + b.p); const fl = 0.35 * Math.sin(t * 5 + b.p * 3) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.p)); b.w[0].rotation.z = -fl - 0.15; b.w[1].rotation.z = fl + 0.15; }
      moteM.opacity = lerp(0.55, 0.28, k); for (let i = 0; i < NM; i++) { const s = 0.006 + 0.008 * hh(i * 3.1), x = ((hh(i * 1.7) * 6 + t * (0.05 + 0.06 * hh(i))) % 6) - 3, y = 0.12 + 1.5 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.8 + i), z = -3.4 + 4.6 * hh(i * 4.3); M4.makeScale(s, s, s); M4.setPosition(x, G + y, z); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true;
    } };
  }

  // ============================================================ the home =======================================================
  function makeTyreHome(grp) {
    const { G, canvasTex, light } = tools(grp), S = TYRE_HOME, X = S.x, B = S.back, F = 5, H = S.h, V = kit(grp, G, { E0: 0.24 }), O = kit(grp, G, { basic: true });
    const PLA = ['#e6d3b0', '#dfcaa5', '#ecdcbc', '#d8c29b', '#e2ceaa'], PLB = ['#cdb48c', '#c4aa81', '#d4bd97'], FLR = ['#b8966a', '#ae8b60', '#c2a074', '#a58257'], WOOD = ['#7a5636', '#6b4a2e', '#86603c', '#5e4028'], LIN = ['#efe4cb', '#e6d8ba', '#f5ecd8'], RUG = [['#8a3a34', '#95433a'], ['#d9b56a', '#cfa95c'], ['#3f6a70', '#47747a']], PUR = ['#6e2f78', '#7c3a86', '#62286c'];
    const WXC = S.window[0], LXC = S.lamp[0], [wx0, wx1, wy0, wy1] = [WXC - 0.23, WXC + 0.23, 0.86, 1.42], [nx0, nx1, ny0, ny1] = [LXC - 0.14, LXC + 0.14, 0.92, 1.24];
    const inHole = (x, y) => (x > wx0 && x < wx1 && y > wy0 && y < wy1) || (x > nx0 && x < nx1 && y > ny0 && y < ny1 - (Math.abs(x - LXC) > 0.09 ? 0.06 : 0));
    // ---- shell: plaster laid in small uneven blocks, stone showing at the foot where it has fallen off, flagstone floor, beams and reed ceiling
    const bw = 0.115, bh = 0.08, pl = (y, u) => (y < 0.2 + 0.07 * Math.sin(u * 5) ? pick(PLB, hh(u * 7.3 + y * 11)) : pick(PLA, hh(u * 3.7 + y * 9.1)));
    for (let y = 0; y < H; y += bh) for (let x = -X + bw / 2; x < X; x += bw) if (!inHole(x, y + bh / 2)) V.add(pl(y, x), x, y, B - 0.1 + 0.006 * hh(x * 13.1 + y * 7.7), bw, bh, 0.2);
    for (const s of [-1, 1]) for (let y = 0; y < H; y += 0.16) for (let z = B + 0.12; z < F; z += 0.24) if (!(s > 0 && z > -0.28 && z < 0.5 && y < 1.2)) V.add(pl(y, z + s * 3), s * (X + 0.1 - 0.006 * hh(z * 13.1 + y * 7.7 + s)), y, z, 0.2, 0.16, 0.24);
    V.add('#4a3524', X + 0.2, 0, 0.11, 0.06, 1.2, 0.9); for (let i = 0; i < 7; i++) for (let j = 0; j < 12; j++) V.add(j === 10 ? '#d8a94a' : pick(PUR, hh(i * 3 + j * 7)), X - 0.02 - 0.02 * Math.sin(i * 1.7), 1.14 - j * 0.095, -0.26 + i * 0.11, 0.03, 0.097, 0.112); V.add(WOOD[1], X - 0.03, 1.21, 0.11, 0.05, 0.05, 0.95);   // door curtain in Tyre purple
    for (let x = -X + 0.1; x < X; x += 0.2) for (let z = B + 0.1; z < F; z += 0.2) V.add(pick(FLR, hh(x * 5.3 + z * 3.1)), x, -0.2, z, 0.196, 0.2 + 0.01 * hh(x + z * 7), 0.196);
    for (let x = -X; x < X; x += 0.14) V.add(pick(['#b89a5e', '#a88a50', '#c4a76c'], hh(x * 9)), x, H, (B + F) / 2, 0.138, 0.05, F - B); for (let z = B + 0.35; z < F; z += 0.75) V.add(pick(WOOD, hh(z)), 0, H - 0.11, z, 2 * X, 0.12, 0.11);
    // window: frame, open shutters, sill with a potted herb and the girl's small wooden toy dog; sky and sea pane outside (night | dawn)
    for (const x of [wx0 - 0.025, wx1 + 0.025]) V.add(WOOD[1], x, wy0 - 0.03, B + 0.015, 0.05, wy1 - wy0 + 0.06, 0.05); V.add(WOOD[0], WXC, wy1, B + 0.015, wx1 - wx0 + 0.14, 0.06, 0.06); V.add(WOOD[2], WXC, wy0 - 0.045, B + 0.04, wx1 - wx0 + 0.16, 0.045, 0.12);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) V.add(pick(['#4f7f84', '#47757a', '#588a8f'], hh(i + s)), WXC + s * (0.295 + i * 0.055), wy0 - 0.02, B + 0.03, 0.052, wy1 - wy0 + 0.04, 0.025);
    for (const [a, b, c, w, h, d] of [[0, 0.03, 0, 0.07, 0.035, 0.03], [0.04, 0.055, 0, 0.035, 0.035, 0.032], [0.062, 0.058, 0, 0.018, 0.016, 0.02], [-0.04, 0.06, 0, 0.012, 0.03, 0.012], [0.034, 0.09, 0.01, 0.01, 0.014, 0.008], [0.034, 0.09, -0.01, 0.01, 0.014, 0.008], [-0.025, 0, 0.01, 0.012, 0.032, 0.01], [0.025, 0, 0.01, 0.012, 0.032, 0.01], [-0.025, 0, -0.01, 0.012, 0.032, 0.01], [0.025, 0, -0.01, 0.012, 0.032, 0.01]]) V.add('#b07a48', WXC + 0.12 + a, wy0 + b, B + 0.05 + c, w, h, d);
    jar(V, WXC - 0.14, wy0, B + 0.04, 0.42, CLAY); for (let i = 0; i < 9; i++) V.add(pick(['#6f8a48', '#5f7a3e', '#86a058'], hh(i)), WXC - 0.14 + 0.07 * (hh(i * 3) - 0.5), wy0 + 0.13 + 0.07 * hh(i * 5), B + 0.04 + 0.05 * (hh(i * 7) - 0.5), 0.028, 0.03, 0.028);
    const pane = (st, stars, order) => {
      const t = canvasTex(256, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of st) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); if (stars) for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(235,240,255,${0.4 + 0.6 * hh(i * 1.9)})`; const s = hh(i * 3) < 0.2 ? 5 : 3; c.fillRect(Math.floor(hh(i * 7.3) * w / 4) * 4, Math.floor(hh(i * 5.1) * h * 0.55 / 4) * 4, s, s); } });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.position.set(WXC, G + 1.12, B - 1.3); m.renderOrder = order; grp.add(m); return m;
    };
    pane([[0, '#0c1740'], [0.4, '#1b2f66'], [0.6, '#34508a'], [0.62, '#1c3458'], [1, '#142644']], true, -2); const dawnP = pane([[0, '#8fb4dc'], [0.3, '#e8c4c4'], [0.52, '#ffc890'], [0.6, '#ffe4b0'], [0.62, '#e0a88c'], [0.8, '#8aa6b4'], [1, '#6f98a8']], false, -1), dayP = pane([[0, '#6f8296'], [0.35, '#8b98a2'], [0.55, '#b3ada0'], [0.6, '#bdb29e'], [0.62, '#7f8c90'], [1, '#64767c']], false, -1.5), HAZE = new THREE.Color(0.62, 0.64, 0.68);
    for (let i = 0; i < 16; i++) { const w = 0.05 + 0.05 * hh(i * 3), h = 0.04 + 0.09 * hh(i * 5); O.add(pick(['#c79a80|#16284a', '#b98c74|#132342', '#d4a78a|#1a2e54'], hh(i)), WXC + 0.02 + i * 0.045, 1.02, B - 1.2, w, h, 0.03); if (i % 3 === 0) O.add('#e8c8a0|#ffc868', WXC + 0.02 + i * 0.045, 1.04, B - 1.18, 0.014, 0.018, 0.01); }   // the town across the water
    // lamp niche over the pillow: clay oil lamp, flame, glow
    V.add('#b79a70', LXC, ny0 - 0.02, B - 0.12, 0.34, 0.4, 0.04); V.add(PLA[2], LXC, ny0 - 0.045, B + 0.015, 0.36, 0.045, 0.09); const lz = B - 0.01;
    for (const [r, h, y] of [[0.045, 0.018, 0], [0.06, 0.022, 0.018], [0.05, 0.012, 0.04]]) V.add(CLAY[1], LXC, ny0 + y, lz, r * 2, h, r * 1.5); V.add(CLAY[0], LXC - 0.07, ny0 + 0.022, lz, 0.05, 0.022, 0.03); V.add(CLAY[2], LXC + 0.07, ny0 + 0.018, lz, 0.02, 0.034, 0.014);
    const rt = radial(canvasTex), spr = (hex, x, y, z, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(s, s, 1); m.renderOrder = 3; grp.add(m); return m; };
    const fx = LXC - 0.08, fy = ny0 + 0.045, flameM = new THREE.MeshBasicMaterial({ color: '#ffe0a0', fog: false }), flame = [0.026, 0.02, 0.012].map((w, i) => { const m = new THREE.Mesh(geo, flameM); m.scale.set(w, 0.024, w); m.position.set(fx, G + fy + 0.012 + i * 0.022, lz); grp.add(m); return m; }), halo = spr('#ffa850', fx, fy + 0.03, lz + 0.05, 0.9, 0.7), wallG = spr('#ff9a48', LXC, 1.1, B + 0.04, 2.6, 0.3);
    // ---- the bed: low frame, straw mattress, linen, pillows; a stool with bowl and cloth at its foot, sandals under it
    const [bx0, bx1] = S.bed.x, [bz0, bz1] = S.bed.z, bc = (bz0 + bz1) / 2, bd = bz1 - bz0;
    for (const x of [bx0 + 0.03, bx1 - 0.03]) for (const z of [bz0 + 0.03, bz1 - 0.03]) V.add(WOOD[3], x, 0, z, 0.065, x > 0 ? 0.42 : 0.27, 0.065); for (const z of [bz1 - 0.02, bz0 + 0.02]) V.add(WOOD[0], 0, 0.075, z, bx1 - bx0, 0.055, 0.045); for (const y of [0.24, 0.33]) V.add(WOOD[2], bx1 - 0.03, y, bc, 0.035, 0.06, bd); V.add(WOOD[2], bx0 + 0.03, 0.19, bc, 0.035, 0.05, bd);
    for (let i = 0; i < 15; i++) V.add(pick(LIN, hh(i * 3.3)), bx0 + 0.07 + (i + 0.5) * (bx1 - bx0 - 0.14) / 15, 0.12, bc, (bx1 - bx0 - 0.14) / 15, S.bedH - 0.12 - 0.004 * hh(i), bd - 0.02); for (let i = 0; i < 40; i++) V.add('#d2b060', bx0 + 0.08 + 1.08 * hh(i * 1.7), 0.11 + 0.02 * hh(i * 5), bz1 - 0.005 + 0.012 * hh(i), 0.05, 0.01, 0.012);
    for (const [x, y, w, h, d] of [[0.4, 0.2, 0.33, 0.055, 0.48], [0.42, 0.25, 0.26, 0.045, 0.42]]) { V.add(LIN[2], x, y, bc, w, h, d); V.add(LIN[0], x, y + 0.012, bc, w + 0.024, h - 0.026, d - 0.03); }
    V.add(WOOD[0], -0.86, 0.22, -0.98, 0.24, 0.03, 0.24); for (const a of [-0.09, 0.09]) for (const b of [-0.09, 0.09]) V.add(WOOD[3], -0.86 + a, 0, -0.98 + b, 0.035, 0.22, 0.035);
    for (const [r, h, y] of [[0.05, 0.02, 0.25], [0.08, 0.03, 0.27], [0.09, 0.015, 0.3]]) V.add(CLAY[1], -0.86, y, -0.98, r * 2, h, r * 1.7); V.add('#9fc4cc', -0.86, 0.304, -0.98, 0.14, 0.014, 0.12); V.add(LIN[0], -0.8, 0.25, -0.87, 0.14, 0.02, 0.05); V.add(LIN[1], -0.8, 0.13, -0.855, 0.13, 0.13, 0.015);
    for (const x of [-0.3, -0.18]) { V.add('#7a5030', x, 0.01, -0.46, 0.05, 0.015, 0.11); V.add('#5c3a22', x, 0.025, -0.48, 0.055, 0.02, 0.02); }
    // ---- rug, jars, shelf, wool basket, herbs: medium props and small clutter
    for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) { const b = j === 0 || j === 11 || i === 0 || i === 23, d = (Math.abs(((i + 0.5) % 8) - 4) + Math.abs(((j + 0.5) % 6) - 3)) < 2.4; V.add(pick(RUG[b ? 1 : d ? 2 : 0], hh(i * 3 + j * 7)), -0.69 + i * 0.06, 0.006, -0.26 + j * 0.06, 0.059, 0.016 + 0.002 * hh(i + j), 0.059); }
    for (let j = 0; j < 12; j++) for (const s of [-1, 1]) V.add(LIN[1], s * 0.75, 0.006, -0.26 + j * 0.06, 0.05, 0.008, 0.018);
    jar(V, 1.2, 0, -1.12, 1.7, CLAY); jar(V, 1.5, 0, -0.95, 1.25, CLAY2); jar(V, -1.5, 0, -1.1, 1.5, CLAY); jar(V, -1.52, 0, -0.72, 1.0, CLAY2);
    V.add(WOOD[0], 1.2, 1.02, B + 0.09, 0.72, 0.035, 0.18); for (const x of [0.92, 1.48]) V.add(WOOD[3], x, 0.92, B + 0.06, 0.035, 0.1, 0.1); jar(V, 1.0, 1.055, B + 0.1, 0.62, CLAY); jar(V, 1.19, 1.055, B + 0.1, 0.5, ['#4f7f84', '#588a8f']); for (let i = 0; i < 3; i++) V.add([PUR[1], '#c98a5a', LIN[0]][i], 1.4, 1.055 + i * 0.035, B + 0.1, 0.16, 0.034, 0.13);
    for (let h = 0; h < 4; h++) { const x = -0.98 - h * 0.14; V.add('#a88a50', x, 1.5, B + 0.06, 0.012, 0.3, 0.012); for (let i = 0; i < 12; i++) V.add(pick(h % 2 ? ['#8a9a58', '#7a8a4a'] : ['#b48ab0', '#8a9a58', '#a27aa0'], hh(i + h * 9)), x + 0.07 * (hh(i * 3 + h) - 0.5), 1.3 + 0.2 * hh(i * 5 + h), B + 0.07 + 0.04 * hh(i), 0.034, 0.034, 0.03); } V.add(WOOD[1], -1.2, 1.79, B + 0.06, 0.62, 0.03, 0.03);
    basket(V, 1.32, -0.5, 0.15, 5, 1.1); for (let i = 0; i < 7; i++) V.add(pick([PUR[0], PUR[1], '#d9b56a', LIN[0]], hh(i * 3)), 1.32 + 0.18 * (hh(i) - 0.5), 0.2 + 0.04 * hh(i * 2), -0.5 + 0.18 * (hh(i * 5) - 0.5), 0.09, 0.08, 0.09);
    V.done(); O.done();
    const sh3 = (x, z, w, d, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#1a1008', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, G + 0.026, z); m.renderOrder = 1; grp.add(m); }; sh3(0, -0.72, 1.9, 1.1, 0.8); sh3(-0.86, -0.95, 0.5, 0.5, 0.6); sh3(1.25, -0.95, 0.9, 0.9, 0.6); sh3(-1.5, -0.9, 0.7, 0.9, 0.6);
    // dawn: slanted shafts from the window across the bed, a warm patch on the floor
    const shaftT = canvasTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const e = c.createLinearGradient(0, 0, w, 0); for (const [p, a] of [[0, 0], [0.25, 1], [0.75, 1], [1, 0]]) e.addColorStop(p, `rgba(0,0,0,${a})`); c.fillStyle = e; c.fillRect(0, 0, w, h); });
    const shafts = [0, 1, 2].map((i) => {
      const g = new THREE.BufferGeometry(), x0 = wx0 + 0.02 + i * 0.15, x1 = x0 + 0.13, dx = 0.62, y0 = wy1 - 0.06 * i, y1 = 0.12, z0 = B + 0.02, z1 = B + 1.35;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, G + y0, z0, x1, G + y0, z0, x1 + dx + 0.06, G + y1, z1, x0 + dx - 0.04, G + y1, z1]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: shaftT, color: '#ffd9a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.renderOrder = 4; grp.add(m); return m;
    });
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#ffcf90', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); patch.position.set(0.25, G + 0.03, -0.1); patch.renderOrder = 2; grp.add(patch);
    const lampL = light('#ffa452', fx, fy + 0.12, B + 0.42), warm = light('#ffb878', 0.1, 1.5, 1.4), moon = light('#7f9ce0', WXC, 1.25, B + 0.5), dawnL = light('#ffd2a0', WXC + 0.1, 1.3, B + 0.55), front = light('#ffe6cc', -0.2, 1.6, 2.6);
    const NM = 26, moteM = new THREE.MeshBasicMaterial({ color: '#ffe9c4', transparent: true, opacity: 0.5, fog: false }), motes = new THREE.InstancedMesh(geo, moteM, NM), M4 = new THREE.Matrix4(), NIGHT = new THREE.Color(0.74, 0.74, 0.9); motes.frustumCulled = false; grp.add(motes);
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 0), fl = 0.94 + 0.06 * Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1), lv = lerp(1, 0.2, k) * (M.bulb ?? 1);
      V.look(k, NIGHT, lerp(0.5, 0.8, k)); const day = clamp(M.day ?? 0) * (1 - k); O.look(Math.max(k, day), NIGHT); if (day > 0) O.tint(HAZE, day); dayP.material.opacity = day; moon.color.set('#7f9ce0').lerp(_c.set('#c2c4c0'), day); dawnP.material.opacity = ss(0, 0.8, k);
      lampL.intensity = 1.5 * k2 * lv * fl; warm.intensity = lerp(2.6, 1.4, k) * k2; moon.intensity = 1.1 * k2 * (1 - k); dawnL.intensity = 1.3 * k2 * k; front.intensity = lerp(1.3, 2.6, k) * k2;
      halo.material.opacity = 0.5 * lv * fl; wallG.material.opacity = 0.16 * lv * fl; flame.forEach((m, i) => { m.position.x = fx + 0.004 * i * Math.sin(t * 6.3 + i); m.scale.y = 0.024 * (0.9 + 0.16 * Math.sin(t * 9.1 + i * 1.3)); });
      shafts.forEach((m, i) => { m.material.opacity = 0.17 * ss(0.35, 1, k) * (1 + 0.1 * Math.sin(t * 0.7 + i * 2)); }); patch.material.opacity = 0.3 * ss(0.35, 1, k);
      for (let i = 0; i < NM; i++) { const s = 0.004 + 0.006 * hh(i * 3.1), u = hh(i * 2.9); M4.makeScale(s, s, s); M4.setPosition(-0.4 + 0.7 * u + 0.1 * hh(i) + 0.03 * Math.sin(t * 0.4 + i), G + 1.3 - 0.95 * u + 0.04 * Math.sin(t * 0.6 + i * 2), B + 0.1 + 1.1 * u); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true; moteM.opacity = lerp(0.16, 0.6, k) * (1 - day);
    } };
  }
  return { makeTyreRoad, makeTyreHome };
}
