// @reel letter-he-carried
// set-lhcroom.js: Paul's small rented room in Rome at night, one clay oil lamp on the writing table (ROOMS.lhcRoom / SPOTS_FJ.lhcRoom), 2026-12-22.
// Cutaway toward the lens. Spec: reels/letter-he-carried/sets_spec.md (lhcRoom). Proof: reels/_lhc_room_proof. Technique: set-tyre.js tyreHome.
// This file must import nothing and touch no browser global at top level.
export const GROUND = -0.8;
const G0 = GROUND, D2R = Math.PI / 180;
const orbit = (at, { az = 0, dist = 3, h = 1, lookH = 0.6, fov = 40 } = {}) => ({ pos: [at[0] + dist * Math.sin(az * D2R), at[1] + h, at[2] + dist * Math.cos(az * D2R)], look: [at[0], at[1] + lookH, at[2]], fov });

/** Stage-local chibi metres, heights above ground (GROUND). Room x -1.8..1.8, back wall z -1.5, ceiling 2.3; the doorway is in the LEFT wall (z -0.3..0.4, 1.6 high).
 *  Marks: paul = ready pose values for the seat behind the table, guest = for the stool at screen left (spread into a pose, add yaw / arms; size 1.2).
 *  stools top = stoolTop. leg = foot of the table's front-left leg (the bill climbs it: up to tableTop). ring = the iron ring (centre, on the wall face).
 *  wristAt = about where Paul's right hand rests when he reaches over the table. lamp = the flame.
 *  cams: wide, table (Paul), wrist (macro over the table edge), floor (low, table leg to the doorway), mid (two-shot). */
export const LHC_ROOM = {
  x: 1.8, back: -1.5, h: 2.3, door: { x: -1.8, z: [-0.3, 0.4], h: 1.6 }, window: [-0.27, G0 + 1.18, -1.5],
  table: [0.25, G0, -0.45], tableW: 0.95, tableD: 0.45, tableTop: 0.42, leg: [-0.17, G0, -0.27],
  paulSeat: [0.3, G0, -0.95], guestSeat: [-0.62, G0, -0.35], sitY: 0.18, stoolTop: 0.295,
  paul: { pos: [0.3, G0, -0.95], y: 0.18, sit: 1, size: 1.2 }, guest: { pos: [-0.62, G0, -0.35], y: 0.18, sit: 1, size: 1.2 },
  ring: [1.35, G0 + 0.7, -1.45], lamp: [0.65, G0 + 0.52, -0.52], wristAt: [0.44, G0 + 0.52, -0.9],
  billIn: [[-2.2, G0, 0.15], [-0.9, G0, 0.3], [0.05, G0, 0.0]],
  cams: {
    wide: orbit([0.08, G0, -0.45], { az: -8, dist: 4.1, h: 0.95, lookH: 0.6, fov: 44 }),
    mid: orbit([-0.12, G0, -0.6], { az: 8, dist: 3.1, h: 0.95, lookH: 0.55, fov: 42 }),
    table: orbit([0.28, G0, -0.7], { az: 0, dist: 2.3, h: 0.9, lookH: 0.5, fov: 38 }),
    wrist: orbit([0.38, G0, -0.78], { az: -4, dist: 1.4, h: 0.8, lookH: 0.52, fov: 36 }),
    floor: { pos: [1.1, G0 + 0.72, 1.7], look: [-0.85, G0 + 0.34, -0.15], fov: 54 },
  },
};
export const LHC_ROOM_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-60, 60], room: 'lhcRoom' };
const BASE = { gain: '#ffe6c8', lift: '#0a0604', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#ffeacf', fjExposure: 1.0, card: [1.0, 0.88, 0.72], fog: '#120d0a', key: 1 };
/** glow 0..1: the lamp burns stronger and lays gold on the table. */
export const LHC_ROOM_MOODS = {
  lhcRoomLamp: { ...BASE, glow: 0 },
  lhcRoomGlow: { ...BASE, card: [1.0, 0.91, 0.74], vig: 0.34, glow: 1 },
};
/** moodMix drops `glow`: blend with lhcRoomMood('lhcRoomLamp', { glow: k }). */
export const lhcRoomMood = (name, keys) => ({ ...LHC_ROOM_MOODS[name], ...keys });

export function lhcRoomSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], lerp = (a, b, k) => a + (b - a) * k;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  /** voxel kit: add(tone, x, y0, z, w, h, d), x z centre, y0 bottom; one InstancedMesh per tone */
  function kit(grp, G, { E0 = 0.24, basic = false } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4();
    return {
      add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() {
        for (const [t, L] of by) {
          const m = basic ? new THREE.MeshBasicMaterial({ color: t, fog: false }) : new THREE.MeshLambertMaterial({ color: t, emissive: new THREE.Color(t), emissiveIntensity: E0, fog: false }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.castShadow = im.receiveShadow = !basic; im.frustumCulled = false; grp.add(im); ms.push(m);
        }
        by.clear();
      },
      glow(e) { for (const m of ms) if (!basic) m.emissiveIntensity = E0 * e; },
    };
  }
  /** clay jar from stacked discs, foot at (x, y, z) */
  const jar = (K, x, y, z, s, C) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s, r * 2 * s); return yy + h * s; }, y);

  function makeLhcRoom(grp) {
    const { G, canvasTex, light } = tools(grp), S = LHC_ROOM, X = S.x, B = S.back, F = 6, H = S.h, V = kit(grp, G), O = kit(grp, G, { basic: true });
    const PLA = ['#bd8f62', '#b4865a', '#c59a6c', '#ab7e54', '#b88c60'], STONE = ['#8d7a66', '#80705e', '#99856f'], FLR = ['#7d5740', '#74503a', '#875f46', '#6a4935'], WOOD = ['#6e4a2e', '#5e3e27', '#7c5636', '#52351f'];
    const CLAY = ['#b0683e', '#bd7548', '#a45d36'], CLAY2 = ['#c98a5a', '#bd7c4c'], PAP = ['#e8d6ac', '#dfcb9e', '#f0e0b8'], LIN = ['#cbb995', '#bfae8a', '#d6c5a2'], RED = ['#7c2f28', '#86382e', '#712923'], BLUE = ['#35536a', '#3e5f78'];
    const [wx0, wx1, wy0, wy1] = [S.window[0] - 0.35, S.window[0] + 0.35, 0.86, 1.5], [dz0, dz1] = S.door.z, dh = S.door.h, WXC = S.window[0];
    // ---- shell: plaster in small uneven blocks (stone where it fell off), flagstones, beams under a plank ceiling
    const bw = 0.12, bh = 0.085, pl = (y, u) => (y < 0.17 + 0.07 * Math.sin(u * 5) || hh(u * 17.3 + y * 31.7) > 0.975 ? pick(STONE, hh(u * 7.3 + y * 11)) : pick(PLA, hh(u * 3.7 + y * 9.1)));
    for (let y = 0; y < H; y += bh) for (let x = -X + bw / 2; x < X; x += bw) { const cy = y + bh / 2; if (x > wx0 && x < wx1 && cy > wy0 && cy < wy1) continue; V.add(pl(y, x), x, y, B - 0.1 + 0.022 * hh(x * 13.1 + y * 7.7), bw, bh, 0.2); }
    for (const s of [-1, 1]) for (let y = 0; y < H; y += 0.12) for (let z = B + 0.09; z < F; z += 0.18) { if (s < 0 && z > dz0 && z < dz1 && y < dh) continue; V.add(pl(y, z + s * 3), s * (X + 0.1 - 0.02 * hh(z * 13.1 + y * 7.7 + s)), y, z, 0.2, 0.12, 0.18); }
    for (let x = -3.0 + 0.1; x < X; x += 0.2) for (let z = B + 0.1; z < F; z += 0.2) V.add(x < -X - 0.1 ? pick(['#4d5570', '#444c66', '#555e7a'], hh(x * 5.3 + z * 3.1)) : pick(FLR, hh(x * 5.3 + z * 3.1)), x, -0.2, z, 0.192, 0.2 + 0.008 * hh(x + z * 7), 0.192);
    V.add('#3a2a20', 0, -0.25, (B + F) / 2, 2 * X, 0.06, F - B);
    for (let x = -X; x < X; x += 0.18) V.add(pick(['#5a4028', '#634730', '#513a24'], hh(x * 9)), x + 0.09, H, (B + F) / 2, 0.176, 0.05, F - B);
    for (let z = B + 0.3; z < 3; z += 0.62) for (let x = -X; x < X; x += 0.3) V.add(pick(WOOD, hh(z * 3 + x)), x + 0.15, H - 0.13 + 0.006 * hh(x + z), z, 0.3, 0.13, 0.12);
    V.add(WOOD[3], 0, H - 0.2, B + 0.04, 2 * X, 0.1, 0.08); for (const x of [-1.72, 1.72]) for (let y = 0; y < H - 0.2; y += 0.2) V.add(pick(WOOD, hh(x + y * 3)), x, y, B + 0.05, 0.12, 0.2, 0.1);
    // ---- window: frame, open shutters, sill with a small jar; night sky and tiled roofs outside
    for (let y = wy0; y < wy1 - 0.01; y += 0.08) for (const x of [wx0 - 0.025, wx1 + 0.025]) V.add(pick(WOOD, hh(y * 7 + x)), x, y, B + 0.02, 0.05, 0.08, 0.06);
    V.add(WOOD[0], WXC, wy1, B + 0.03, wx1 - wx0 + 0.16, 0.07, 0.08); V.add(WOOD[2], WXC, wy0 - 0.05, B + 0.05, wx1 - wx0 + 0.18, 0.05, 0.13); V.add(WOOD[1], WXC, wy0, B - 0.04, 0.022, wy1 - wy0, 0.022);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) V.add(pick(BLUE, hh(i + s * 3)), WXC + s * (0.43 + i * 0.06), wy0 - 0.02, B + 0.04, 0.056, wy1 - wy0 + 0.04, 0.03);
    jar(V, WXC + 0.25, wy0, B + 0.05, 0.36, CLAY2);
    const sky = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#101c4a'], [0.45, '#23397a'], [0.7, '#46619c'], [1, '#2a3a66']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(235,240,255,${0.45 + 0.55 * hh(i * 1.9)})`; const s = hh(i * 3) < 0.18 ? 4 : 2; c.fillRect(hh(i * 7.3) * w, hh(i * 5.1) * h * 0.55, s, s); } });
    const plane = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sky, fog: false })); m.position.set(x, G + y, z); m.rotation.y = ry; grp.add(m); };
    plane(3.0, 2.0, WXC, 1.25, B - 1.5, 0); plane(3.6, 2.6, -3.15, 1.1, 0.0, Math.PI / 2);
    O.add('#e8ecf8', WXC + 0.19, 1.37, B - 1.45, 0.09, 0.09, 0.01); O.add('#e8ecf8', WXC + 0.19, 1.355, B - 1.45, 0.06, 0.12, 0.01);
    // roofs across the street: walls, stepped tile rows, a few lit windows
    const house = (x, z, w, top, i) => { O.add(pick(['#1b2546', '#202c52', '#18213e'], hh(i)), x, 0, z, w, top, 0.1); for (let r = 0; r < 4; r++) for (let q = 0; q < Math.ceil((w - r * 0.07) / 0.055); q++) { const rw = w - r * 0.07; O.add(pick(['#6d3a3e', '#7a4444', '#5c3138', '#834c48'], hh(q * 3 + r * 11 + i)), x - rw / 2 + 0.027 + q * 0.055, top + r * 0.038 - 0.01 * (q % 2), z + 0.08 - r * 0.02, 0.05, 0.042, 0.05); } if (hh(i * 5.7) < 0.75) { O.add('#ffc766', x + (hh(i * 2) - 0.5) * w * 0.6, top - 0.12, z + 0.052, 0.04, 0.055, 0.01); } };
    [[-0.62, 1.0], [-0.14, 0.93], [0.3, 1.07]].forEach(([x, top], i) => house(x, B - 0.75 - 0.07 * (i % 2), 0.42, top, i + 1));
    // ---- doorway: stone jambs and lintel, a leaf swung in against the wall, the night street outside
    for (let y = 0; y < dh; y += 0.16) for (const z of [dz0 - 0.04, dz1 + 0.04]) V.add(pick(STONE, hh(y * 9 + z)), -X - 0.06, y, z, 0.2, 0.156, 0.08 + 0.03 * ((Math.round(y / 0.16)) % 2));
    V.add(WOOD[3], -X - 0.06, dh, (dz0 + dz1) / 2, 0.22, 0.12, dz1 - dz0 + 0.24); V.add(STONE[2], -X - 0.04, 0, (dz0 + dz1) / 2, 0.26, 0.025, dz1 - dz0);
    for (let i = 0; i < 6; i++) V.add(pick(WOOD, hh(i * 2.2)), -X + 0.05, 0.02, dz1 + 0.13 + i * 0.105, 0.055, dh - 0.1, 0.102); for (const y of [0.25, 1.2]) V.add('#2a2522', -X + 0.085, y, dz1 + 0.39, 0.015, 0.06, 0.62);
    [[-1.3, 0.95], [-0.55, 0.7], [0.25, 1.05], [1.1, 0.8]].forEach(([z, top], i) => { O.add(pick(['#1b2546', '#202c52'], hh(i)), -2.9, 0, z, 0.12, top, 0.7); for (let r = 0; r < 4; r++) for (let q = 0; q < 13 - r * 2; q++) O.add(pick(['#6d3a3e', '#7a4444', '#5c3138'], hh(q * 3 + r * 7 + i)), -2.82 - r * 0.02, top + r * 0.045, z - (13 - r * 2) * 0.028 + q * 0.056, 0.05, 0.05, 0.05); if (i % 2 === 0) O.add('#ffc766', -2.835, top - 0.3, z + 0.12, 0.01, 0.09, 0.06); });
    // ---- writing table: plank top, four legs, the clay lamp, ink pot, reeds, papyrus, a roll
    const [tx, , tz] = S.table, tw = S.tableW, td = S.tableD, tH = S.tableTop;
    for (let j = 0; j < 4; j++) V.add(pick(['#8a5e38', '#7d532f', '#966842'], hh(j * 4.1)), tx, tH - 0.045, tz - td / 2 + (j + 0.5) * td / 4, tw, 0.045, td / 4 - 0.004);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) V.add(WOOD[1], tx + sx * (tw / 2 - 0.055), 0, tz + sz * (td / 2 - 0.045), 0.055, tH - 0.045, 0.055);
    V.add(WOOD[3], tx, tH - 0.1, tz - td / 2 + 0.045, tw - 0.12, 0.05, 0.03); for (const sx of [-1, 1]) V.add(WOOD[3], tx + sx * (tw / 2 - 0.055), tH - 0.1, tz, 0.03, 0.05, td - 0.14);
    const [lx, ly, lz] = [S.lamp[0], S.lamp[1] - G, S.lamp[2]], cx = lx + 0.04;
    V.add('#6b4128', cx, tH, lz, 0.13, 0.012, 0.11); for (const [r, h, y] of [[0.042, 0.018, 0.012], [0.058, 0.024, 0.03], [0.046, 0.014, 0.054]]) { V.add(CLAY[1], cx, tH + y, lz, r * 2, h, r * 1.3); V.add(CLAY[0], cx, tH + y, lz, r * 1.3, h, r * 1.85); }
    V.add(CLAY[0], cx - 0.065, tH + 0.034, lz, 0.05, 0.026, 0.032); V.add(CLAY[2], cx + 0.07, tH + 0.03, lz, 0.018, 0.04, 0.014); V.add('#3a2014', cx, tH + 0.068, lz, 0.03, 0.004, 0.028);
    V.add('#3b332c', -0.11, tH, -0.36, 0.07, 0.05, 0.07); V.add('#4a4038', -0.11, tH + 0.05, -0.36, 0.05, 0.012, 0.05); V.add('#120e0c', -0.11, tH + 0.062, -0.36, 0.028, 0.004, 0.028);
    for (let i = 0; i < 3; i++) V.add(['#b9975a', '#a5854c', '#c6a566'][i], -0.02 + i * 0.012, tH + 0.002, -0.33 + i * 0.022, 0.17, 0.011, 0.011);
    for (const [x, z, w, d, y] of [[0.2, -0.38, 0.22, 0.14, 0.001], [0.34, -0.42, 0.2, 0.15, 0.007]]) { V.add(PAP[x > 0.3 ? 2 : 0], x, tH + y, z, w, 0.006, d); for (let r = 0; r < 6; r++) for (let q = 0, u = x - w / 2 + 0.018; u < x + w / 2 - 0.035; q++) { const L = 0.012 + 0.028 * hh(r * 7 + q * 3 + x); V.add('#5a4028', u + L / 2, tH + y + 0.006, z - d / 2 + 0.022 + r * 0.02, L, 0.001, 0.005); u += L + 0.009; } }
    for (const [y, r] of [[0, 0.04], [0.005, 0.046]]) V.add(PAP[1], -0.1, tH + y, -0.57, 0.19 + r * 0.1, r - y, r); for (const x of [-0.21, 0.01]) V.add(WOOD[2], x, tH + 0.008, -0.57, 0.022, 0.024, 0.024); V.add('#8a3a2a', -0.1, tH + 0.002, -0.57, 0.016, 0.048, 0.05);
    // ---- stools (set a little behind the sitter's card, so the figure sits on top, not behind the seat)
    for (const [x, , z] of [S.paulSeat, S.guestSeat]) { const zc = z - 0.11, top = S.stoolTop; for (let j = 0; j < 3; j++) V.add(pick(['#9a7048', '#8a6240', '#a67a50'], hh(j + x)), x, top - 0.04, zc - 0.07 + j * 0.07, 0.38, 0.04, 0.068); for (const a of [-0.15, 0.15]) for (const b of [-0.07, 0.07]) V.add(WOOD[1], x + a, 0, zc + b, 0.04, top - 0.04, 0.04); V.add(WOOD[3], x, 0.09, zc - 0.07, 0.3, 0.025, 0.025); }
    // ---- iron ring on a plate, on a dressed stone
    const [rx, ry] = [S.ring[0], S.ring[1] - G];
    V.add(STONE[0], rx, ry - 0.11, B + 0.01, 0.24, 0.22, 0.05); V.add('#35302c', rx, ry - 0.005, B + 0.045, 0.1, 0.09, 0.025); for (const a of [-0.035, 0.035]) V.add('#8c8f96', rx + a, ry + 0.055, B + 0.06, 0.016, 0.016, 0.012);
    const iron = new THREE.MeshLambertMaterial({ color: '#4a4c52', emissive: '#22232a' }), ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20), iron); ring.position.set(rx, G + ry - 0.055, B + 0.085); ring.castShadow = true; grp.add(ring);
    // ---- shelf with jugs, scrolls, a folded cloth
    V.add(WOOD[0], 0.82, 1.24, B + 0.1, 0.86, 0.04, 0.2); for (const x of [0.5, 1.14]) { V.add(WOOD[3], x, 1.1, B + 0.04, 0.035, 0.14, 0.06); V.add(WOOD[3], x, 1.2, B + 0.11, 0.035, 0.04, 0.12); }
    jar(V, 0.5, 1.28, B + 0.11, 0.78, CLAY); V.add(CLAY[2], 0.59, 1.38, B + 0.11, 0.025, 0.09, 0.025); jar(V, 1.13, 1.28, B + 0.11, 0.55, ['#4f7f84', '#588a8f']);
    for (const [x, y] of [[0.7, 0], [0.775, 0], [0.85, 0], [0.737, 0.062], [0.812, 0.062]]) { V.add(pick(PAP, hh(x * 9 + y)), x, 1.28 + y, B + 0.11, 0.064, 0.064, 0.17); V.add(WOOD[2], x, 1.28 + y + 0.02, B + 0.2, 0.022, 0.022, 0.02); V.add('#8a3a2a', x, 1.28 + y, B + 0.14, 0.068, 0.066, 0.022); }
    for (let i = 0; i < 3; i++) V.add([RED[1], LIN[0], BLUE[1]][i], 0.99, 1.28 + i * 0.033, B + 0.11, 0.14, 0.032, 0.13);
    // basket of scrolls on the floor, mat and blanket in the right corner, cloak on a peg, jars, sandals
    for (let l = 0; l < 4; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 0.13 + 0.006 * l; V.add(pick(['#a87c46', '#97703e', '#b88a52'], hh(i + l * 5)), 0.9 + Math.sin(a) * r, l * 0.05, -1.25 + Math.cos(a) * r, 0.075, 0.052, 0.075); }
    for (const [a, b, h] of [[-0.06, 0, 0.4], [0.03, -0.03, 0.46], [0.06, 0.05, 0.36], [-0.01, 0.06, 0.33]]) { V.add(pick(PAP, hh(a * 90)), 0.9 + a, 0.04, -1.25 + b, 0.055, h - 0.04, 0.055); V.add(WOOD[2], 0.9 + a, h, -1.25 + b, 0.022, 0.035, 0.022); }
    for (let i = 0; i < 12; i++) V.add(i % 3 === 0 ? '#8f7442' : pick(['#b09458', '#a68a50'], hh(i)), 1.12 + i * 0.056, 0, -1.02, 0.054, 0.05, 0.84);
    for (let i = 0; i < 9; i++) { V.add(pick(RED, hh(i * 3)), 1.2 + i * 0.058, 0.05, -0.83, 0.057, 0.07 + 0.012 * hh(i), 0.34); if (i === 2 || i === 6) V.add('#d0a75a', 1.2 + i * 0.058, 0.053, -0.829, 0.03, 0.082, 0.345); }
    for (let i = 0; i < 7; i++) V.add(pick(LIN, hh(i * 7)), 1.38 + i * 0.052, 0.05, -1.27, 0.051, 0.11 + 0.01 * hh(i), 0.24);
    V.add(WOOD[3], -1.25, 1.42, B + 0.06, 0.07, 0.04, 0.09); for (let j = 0; j < 12; j++) { const w = 0.14 + j * 0.018; for (let i = 0; i < 5; i++) V.add(pick(['#4b5a42', '#55654a', '#43503a'], hh(i * 3 + j)), -1.25 - w / 2 + (i + 0.5) * w / 5, 1.34 - j * 0.07, B + 0.04 + 0.012 * (i % 2), w / 5, 0.072, 0.04); }
    jar(V, -1.42, 0, -1.2, 1.75, CLAY); jar(V, -1.08, 0, -1.3, 1.15, CLAY2); jar(V, 0.7, 0, 0.78, 1.45, CLAY);
    for (const x of [-1.62, -1.5]) { V.add('#6e482c', x, 0.012, -0.55, 0.07, 0.016, 0.15); V.add('#4a2f1c', x, 0.028, -0.57, 0.074, 0.018, 0.024); }
    // striped woven rug from the table to the lens: flat, so the path stays clear and a sheet of paper reads on it
    for (let i = 0; i < 25; i++) for (let j = 0; j < 19; j++) { const x = -0.75 + i * 0.062, z = -0.14 + j * 0.062, edge = i < 1 || i > 23 || j < 1 || j > 17, band = j % 6 === 3; V.add(pick(edge ? ['#3b2a26', '#44312b'] : band ? ['#b48a4c', '#a67f46'] : RED, hh(i * 3 + j * 7)), x, 0.008, z, 0.061, 0.012 + 0.002 * hh(i + j), 0.061); }
    for (let i = 0; i < 25; i++) for (const z of [-0.19, 1.02]) V.add(LIN[1], -0.75 + i * 0.062, 0.008, z, 0.018, 0.006, 0.05);
    // hanging bunches of herbs and a string of garlic under the beams
    for (const [x, z, y, n, C] of [[-0.95, -1.3, 1.62, 16, ['#7d8a4c', '#6c7a40', '#8f9a5a']], [-0.7, -1.3, 1.72, 12, ['#96708a', '#7d8a4c']], [0.62, 0.55, 1.62, 18, ['#7d8a4c', '#6c7a40', '#a08a52']]]) { V.add('#a88a50', x, y + 0.14, z, 0.01, H - y - 0.27, 0.01); for (let i = 0; i < n; i++) { const u = hh(i * 3 + x); V.add(pick(C, hh(i + x * 7)), x + 0.1 * (1.1 - u) * (hh(i * 5) - 0.5) * 1.6, y - 0.08 + 0.2 * u, z + 0.07 * (hh(i * 7) - 0.5), 0.035, 0.05, 0.03); } }
    V.done(); O.done();
    // ---- soft contact shadows, flame, glows, gold on the table, moonlight at the door
    const radial = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const flat = (color, x, y, z, w, d, o, add) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial, color, transparent: true, depthWrite: false, opacity: o, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); m.position.set(x, G + y, z); m.renderOrder = 1; grp.add(m); return m; };
    flat('#140a05', tx, 0.026, tz, 1.5, 0.85, 0.75); for (const [x, , z] of [S.paulSeat, S.guestSeat]) flat('#140a05', x, 0.027, z - 0.06, 0.7, 0.55, 0.65); flat('#140a05', -1.3, 0.026, -1.18, 0.9, 0.7, 0.6); flat('#140a05', 0.7, 0.028, 0.78, 0.55, 0.55, 0.7); flat('#140a05', 1.4, 0.026, -0.95, 1.1, 1.1, 0.5);
    const spr = (hex, x, y, z, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(s, s, 1); m.renderOrder = 3; grp.add(m); return m; };
    const flameM = new THREE.MeshBasicMaterial({ color: '#ffe3a4', fog: false }), fx = cx - 0.085, fy = tH + 0.062, flame = [0.028, 0.022, 0.012].map((w, i) => { const m = new THREE.Mesh(geo, flameM); m.scale.set(w, 0.026, w); m.position.set(fx, G + fy + 0.012 + i * 0.024, lz); grp.add(m); return m; });
    const halo = spr('#ffab50', fx, fy + 0.04, lz + 0.04, 0.5, 0.6), wallG = spr('#ff9642', 0.3, 0.95, B + 0.08, 2.3, 0.2);
    const gold = flat('#ffbe3c', 0.3, tH + 0.012, tz + 0.02, 1.15, 0.6, 0, true), goldAir = spr('#ffc24a', 0.25, tH + 0.06, tz + 0.18, 0.85, 0); gold.renderOrder = 2;
    const moonPatch = flat('#4f74d8', -1.45, 0.031, 0.08, 1.1, 0.8, 0.45, true);
    const lampL = light('#ffa452', fx, fy + 0.22, lz + 0.3), back = light('#ff9c50', 0.45, 1.05, B + 0.45), warm = light('#ffc48c', 0.2, 1.7, 1.6), moon = light('#6f8fe0', -2.3, 1.2, 0.05), moonW = light('#7f9ce0', WXC, 1.35, B - 0.45), goldL = light('#ffc040', 0.2, tH + 0.3, tz + 0.25);
    const NM = 22, moteM = new THREE.MeshBasicMaterial({ color: '#ffdca0', transparent: true, opacity: 0.55, fog: false }), motes = new THREE.InstancedMesh(geo, moteM, NM), M4 = new THREE.Matrix4(); motes.frustumCulled = false; grp.add(motes);
    return { frame(k2, n, M, t) {
      const g = clamp(M.glow ?? 0), fl = 0.95 + 0.05 * Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1);
      V.glow(1 - 0.08 * g);
      lampL.intensity = lerp(1.5, 2.1, g) * k2 * fl; back.intensity = lerp(1.1, 1.3, g) * k2 * fl; warm.intensity = lerp(1.7, 1.45, g) * k2; moon.intensity = 2.2 * k2; moonW.intensity = 0.9 * k2; goldL.intensity = 0.7 * g * k2 * fl;
      halo.material.opacity = lerp(0.5, 0.68, g) * fl; halo.scale.setScalar(lerp(0.5, 0.66, g)); wallG.material.opacity = lerp(0.17, 0.24, g) * fl; gold.material.opacity = 0.5 * g * fl; goldAir.material.opacity = 0.14 * g * fl; moonPatch.material.opacity = 0.42;
      flame.forEach((m, i) => { m.position.x = fx + 0.004 * i * Math.sin(t * 6.3 + i); m.scale.y = 0.026 * (0.9 + 0.16 * Math.sin(t * 9.1 + i * 1.3)) * (1 + 0.3 * g); });
      for (let i = 0; i < NM; i++) { const s = 0.004 + 0.005 * hh(i * 3.1), u = hh(i * 2.9); M4.makeScale(s, s, s); M4.setPosition(0.55 - 0.7 * u + 0.25 * (hh(i) - 0.5) + 0.03 * Math.sin(t * 0.4 + i), G + 0.62 + 0.75 * u + 0.04 * Math.sin(t * 0.6 + i * 2), -1.3 + 0.16 * (hh(i * 7) - 0.5)); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true; moteM.opacity = lerp(0.4, 0.65, g);
    } };
  }
  return { makeLhcRoom };
}
