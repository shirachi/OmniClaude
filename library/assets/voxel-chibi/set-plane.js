// set-plane.js: passenger plane cabin built set for the Fjällbacka adapter (set-fjallbacka.js ROOMS), 2026-12-15 (two-words-jesus: a stranger stands up, "I'm the pilot").
//   planeCabin: a narrow 2 + 2 cabin running away from the lens (az 0) to the cockpit door, seen from the wider crew area the cameras stand in. Oval windows with moving
//     clouds, overhead bins, cove light, reading lights; the door opens (mood key `door` 0..1) onto a small glowing cockpit: two seats, two control wheels, windscreen.
// Look (SET_QUALITY_BAR.md): instanced blocks in 5 tones per material, Lambert + emissive own colour; canvas textures only for sky, screens and icons. No airline names, no
//   logos, calm level flight only (no masks, no red lights).
// The factory gets THREE, tools(grp) (canvasTex, light), hh (hash 0..1). Imports nothing, touches no browser global at top level (perf modules import the constants in node).
// Closed set (ROOMS closed: true): moods use hour 23.5 so only the set's own lights count.
export const GROUND = -0.8;
const G = GROUND, COLS = [-1.0, -0.54, 0.54, 1.0], ROWS = [0.2, -0.65, -1.5, -2.35, -3.2];

/** Cabin (SPOTS_FJ.planeCabin), stage-local chibi metres, heights above ground. Walls |x| = x, cockpit bulkhead at z `back`, cabin mouth at z `mouth`, then the crew area
 *  (|x| < crew, z mouth..front) where the cameras stand. Aisle |x| < aisle.
 *  seats[i] = seat point (i = row * 4 + col; row 0 is nearest the lens, cols left window, left aisle, right aisle, right window): pose { sit: 1, y: sitY, yaw about 0 }.
 *  Seats face the lens by default (faces always clear). Mood key `seats: 'cockpit'` turns every seat toward the cockpit (true geography): use `turned[i]` there, yaw 0 =
 *  the passenger has turned round and looks over the seat back (the back ends under the chin), yaw 180 = facing forward.
 *  here = standing spot beside row 0; stand[r] = aisle spot level with row r; doorway = in the open door; door = [x0, x1, h], hinge on x0, swings into the cabin.
 *  Cockpit z cockpit.back..back, |x| < cockpit.x: pilot / copilot = seat points ({ sit: 1, y: cockpit.sitY, yaw 180 } faces the windscreen), wheel = the pilot's control
 *  wheel centre. nose = lens point for the reverse angle (look back at the pilot through the windscreen: the sky there is single sided). */
export const PLANE_CABIN = { x: 1.3, back: -4.2, mouth: 1.0, crew: 3.0, front: 8, h: 2.0, aisle: 0.3, cols: COLS, rows: ROWS, seatH: 0.26, backH: 0.6, sitY: 0.17,
  seats: ROWS.flatMap((z) => COLS.map((x) => [x, G, z + 0.22])), turned: ROWS.flatMap((z) => COLS.map((x) => [x, G, z + 0.06])),
  here: [0, G, 0.1], stand: ROWS.map((z) => [0, G, z + 0.15]), door: [-0.4, 0.4, 1.3], doorway: [0, G, -4.1],
  cockpit: { x: 1.1, back: -6.0, h: 1.8, sitY: 0.17, pilot: [-0.42, G, -4.98], copilot: [0.42, G, -4.98], wheel: [-0.42, G + 0.67, -5.42] }, nose: [-0.6, G + 1.02, -6.36], maxDist: 4.8 };

/** moods: key = daylight 1 (day) .. 0 (dusk); door = cockpit door 0..1 (animate: mood = (f) => ({ ...PLANE_MOODS.cabinDay, door: ss(a, b, f) }); moodMix drops `door` and `seats`,
 *  so spread them on after a mix); seats 'lens' | 'cockpit' */
export const PLANE_MOODS = {
  cabinDay:  { gain: '#f8f9fd', lift: '#020304', sat: 1.12, exposure: 1.02, vig: 0.3, hour: 23.5, fjGain: '#f8f8ff', fjExposure: 1.0, card: [1.0, 0.98, 0.94], fog: '#dfe8f2', key: 1, door: 0, seats: 'lens' },
  cabinDusk: { gain: '#fff0e4', lift: '#06040c', sat: 1.1, exposure: 1.0, vig: 0.36, hour: 23.5, fjGain: '#fff0e6', fjExposure: 1.0, card: [1.0, 0.89, 0.8], fog: '#e8a890', key: 0, door: 0, seats: 'lens' },
};

export function planeSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
  const TONES = [0.8, 0.91, 1, 1.07, 1.14], tcache = {}, tc = new THREE.Color();
  const tone = (hex, i) => (tcache[hex] ??= TONES.map((k) => '#' + tc.set(hex).multiplyScalar(k).getHexString()))[i], tj = (hex, s) => tone(hex, Math.floor(hh(s) * 5) % 5);
  const geo = new THREE.BoxGeometry(1, 1, 1), o3 = new THREE.Object3D();
  /** voxel batch into a group: boxes [x0, x1, y0, y1, z0, z1] per colour, heights above `base` */
  function batch(grp, em = 0.3, base = G, basic = false) { const by = new Map();
    const V = { add(c, ...b) { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(b); }, j(c, s, ...b) { V.add(tj(c, s), ...b); },
      done() { const out = []; for (const [c, L] of by) { const im = new THREE.InstancedMesh(geo, basic ? new THREE.MeshBasicMaterial({ color: c, fog: false }) : new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: em }), L.length);
        L.forEach(([x0, x1, y0, y1, z0, z1], i) => { o3.position.set((x0 + x1) / 2, base + (y0 + y1) / 2, (z0 + z1) / 2); o3.scale.set(Math.max(1e-3, Math.abs(x1 - x0)), Math.max(1e-3, Math.abs(y1 - y0)), Math.max(1e-3, Math.abs(z1 - z0))); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
        im.instanceMatrix.needsUpdate = true; im.castShadow = im.receiveShadow = !basic; im.frustumCulled = false; grp.add(im); out.push(im); } by.clear(); return out; } };
    return V; }
  /** jittered block surface: 'x' wall at x = p (u = z, v = y), 'z' wall at z = p (u = x, v = y), 'y' slab at height p (u = x, v = z); out = side the blocks lie on */
  function surf(V, ax, p, out, u0, u1, v0, v1, bu, bv, colour, seed, skip, th = 0.12, jit = 0.02) {
    const nu = Math.max(1, Math.round((u1 - u0) / bu)), nv = Math.max(1, Math.round((v1 - v0) / bv)), su = (u1 - u0) / nu, sv = (v1 - v0) / nv;
    for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = u0 + i * su, b = v0 + k * sv; if (skip && skip(a + su / 2, b + sv / 2)) continue;
      const d = jit * hh(i * 3.71 + k * 9.13 + seed * 1.3), f = p + out * d, e = p + out * (th + d), c = tj(colour(a + su / 2, b + sv / 2, i, k), i * 12.9898 + k * 78.233 + seed);
      if (ax === 'x') V.add(c, f, e, b, b + sv, a, a + su); else if (ax === 'z') V.add(c, a, a + su, b, b + sv, f, e); else V.add(c, a, a + su, f, e, b, b + sv); } }

  function makePlaneCabin(grp) {
    const { canvasTex, light } = tools(grp), R = PLANE_CABIN, X = R.x, B = R.back, M0 = R.mouth, H = R.h, CX = R.crew, F = R.front, C = R.cockpit, [dx0, dx1, dh] = R.door;
    const IVORY = '#dcc49c', PANEL = '#9fb0b8', BIN = '#e6d3ae', NAVY = '#28406b', SEAT = '#1f6f7e', SEATD = '#175460', AMBER = '#eda63a', CREAM = '#efe6d2', STEEL = '#a4adb5', DARK = '#262d38', CARPET = '#2e3b5a';
    const V = batch(grp, 0.3), VG = batch(grp, 1, G, true), sunQ = [];
    // ---- painted quads and glow
    const soft = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    const beam = canvasTex(128, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-in'; const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, w, h); });
    function quad(pts, tex, color, opacity, add = true, order = 2, side = THREE.DoubleSide) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y, z]) => [x, G + y, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, side, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = order; m.frustumCulled = false; grp.add(m); return m; }
    const flat = (x, z, rx, rz, y, color, op, add = true, order = 2) => quad([[x - rx, y, z + rz], [x + rx, y, z + rz], [x + rx, y, z - rz], [x - rx, y, z - rz]], soft, color, op, add, order);
    const glow = (x, y, z, s, color, op) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); sp.position.set(x, G + y, z); sp.renderOrder = 3; grp.add(sp); return sp; };
    const sun = (m, day, dusk, cd, cu) => { sunQ.push([m, day, dusk, new THREE.Color(cd), new THREE.Color(cu)]); return m; };
    // ---- sky: a day and a dusk texture on the same quads (dusk fades in over day); clouds scroll slowly along the cabin
    const sky = (stops, cloud, under) => { const t = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([p, q]) => g.addColorStop(p, q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const low = i < 16, x = Math.round(hh(i * 3.3) * w / 8) * 8, y = Math.round((low ? h * (0.7 + 0.24 * hh(i * 5.1)) : h * (0.3 + 0.2 * hh(i * 5.1))) / 8) * 8, n = low ? 9 : 5;   // blocky clouds, wrapped at the seam
        for (const ox of [-w, 0, w]) for (let j = 0; j < n; j++) { const bw = 24 + 8 * Math.floor(3 * hh(i + j * 7)), bh = 8 + 8 * Math.floor((low ? 3 : 2) * hh(i * 2 + j)), q = x + ox + j * 18; c.fillStyle = under; c.fillRect(q, y + 4, bw, 8); c.fillStyle = cloud; c.fillRect(q, y - bh + 4, bw, bh); } } }); t.wrapS = THREE.RepeatWrapping; return t; };
    const skyD = sky([[0, '#1f6cc4'], [0.6, '#3f93da'], [0.8, '#8cc6ef'], [1, '#cfe6f6']], '#d6e3ee', '#a4c4de'), skyU = sky([[0, '#3a3a78'], [0.4, '#a0567e'], [0.68, '#f08a58'], [0.85, '#ffc87a'], [1, '#e89a80']], '#f7a98a', '#9a5a84');
    const duskM = [], skyQuad = (pts) => { const a = quad(pts, skyD, '#ffffff', 1, false, -3, THREE.FrontSide), b = quad(pts, skyU, '#ffffff', 0, false, -2, THREE.FrontSide); a.material.transparent = false; a.material.depthWrite = true; duskM.push(b); };
    skyQuad([[-2.4, -2, 1.2], [-2.4, -2, -14], [-2.4, 3.6, -14], [-2.4, 3.6, 1.2]]); skyQuad([[2.4, -2, -14], [2.4, -2, 1.2], [2.4, 3.6, 1.2], [2.4, 3.6, -14]]); skyQuad([[-7, -2.4, -8.6], [7, -2.4, -8.6], [7, 4.2, -8.6], [-7, 4.2, -8.6]]);

    // ---- floor: navy carpet with a lighter aisle runner and guide dots; crew-area floor in cool tiles
    surf(V, 'y', 0, -1, -X - 0.1, X + 0.1, B, 3.4, 0.16, 0.16, (x) => (Math.abs(x) < R.aisle ? '#435a82' : CARPET), 11, null, 0.12, 0.008);
    surf(V, 'y', 0, -1, -CX - 0.1, CX + 0.1, 3.4, F, 0.3, 0.3, (x, z, i, k) => ((i + k) % 2 ? '#7f8ea2' : '#71819a'), 12, null, 0.12, 0.01);
    for (const s of [-1, 1]) { V.add(AMBER, s * (R.aisle + 0.012), s * (R.aisle - 0.012), 0, 0.01, B + 0.1, 3.4); for (let z = B + 0.3; z < 3.4; z += 0.425) VG.add('#ffe6b0', s * R.aisle - 0.016, s * R.aisle + 0.016, 0.008, 0.016, z - 0.03, z + 0.03); }
    // ---- side walls with oval windows (a block ring with stepped corners), grey dado below, ivory above, stepped shoulder up to the bins
    const WZ = []; for (let z = 0.62; z > B + 0.35; z -= 0.51) WZ.push(z); const wy0 = 0.64, wy1 = 1.2, wh = 0.185;
    for (const s of [-1, 1]) {
      for (let k = 0; k <= WZ.length; k++) { const z1 = k ? WZ[k - 1] - wh : M0, z0 = k < WZ.length ? WZ[k] + wh : B; surf(V, 'x', s * X, s, z0, z1, wy0, wy1, 0.14, 0.12, () => IVORY, 20 + k + s, null, 0.035, 0.012); }   // piers between the windows
      surf(V, 'x', s * X, s, B, M0, 0, wy0, 0.2, 0.135, (z, y) => (y < 0.4 ? PANEL : IVORY), 31 + s, null, 0.035, 0.014); surf(V, 'x', s * X, s, B, M0, wy1, 1.5, 0.2, 0.15, () => IVORY, 34 + s, null, 0.035, 0.014);
      V.add(AMBER, s * X, s * (X - 0.012), 0.4, 0.425, B, M0); V.add(DARK, s * X, s * (X - 0.014), 0, 0.05, B, M0);
      for (const [i, z] of WZ.entries()) { const r = (a0, a1, b0, b1, c = '#f6ecd6', d0 = -0.02, d1 = 0.045) => V.add(c, s * (X + d0), s * (X + d1), b0, b1, z + a0, z + a1), q = 0.035;
        r(-wh - q, wh + q, wy0 - q, wy0 + 0.01); r(-wh - q, wh + q, wy1 - 0.01, wy1 + q); r(-wh - q, -wh + 0.01, wy0, wy1); r(wh - 0.01, wh + q, wy0, wy1);
        for (const a of [-1, 1]) for (const [b, e] of [[wy0, 1], [wy1, -1]]) { r(a * wh, a * (wh - 0.09), b, b + e * 0.055, '#c9b78e', 0, 0.043); r(a * wh, a * (wh - 0.045), b, b + e * 0.115, '#c9b78e', 0.002, 0.041); }   // stepped corners = oval
        const drop = [0, 0.1, 0, 0.16, 0, 0.06][(i + (s > 0 ? 2 : 0)) % 6]; if (drop) r(-wh + 0.01, wh - 0.01, wy1 - drop, wy1 - 0.01, '#b7a888', 0.02, 0.04);   // blinds at different heights
        sun(quad([[s * (X - 0.02), 1.0, z - 0.15], [s * 0.35, 0.03, z + 0.12], [s * 0.35, 0.03, z + 0.45], [s * (X - 0.02), 1.0, z + 0.15]], beam, '#fff', 0), 0.05, 0.1, '#fff4d8', '#ff9a5a');
        sun(glow(s * (X - 0.05), 0.92, z, 0.6, '#fff', 0), 0.05, 0.12, '#dcecff', '#ff9c60'); }
      // overhead bins: one per row, three stepped slabs with a gap, latch, under-bin service panel (reading lights, vents), cove strip on top
      for (let i = 0, z1 = M0; z1 > B + 0.5; i++, z1 -= 0.85) { const z0 = Math.max(B + 0.08, z1 - 0.85), a = z0 + 0.012, b = z1 - 0.012, n = 4, st = (b - a) / n;
        for (let k = 0; k < n; k++) { const p = a + k * st, e = p + st, sd = i * 7 + k * 3 + s; V.j(BIN, sd, s * 0.7, s * X, 1.42, 1.62, p, e); V.j(BIN, sd + 9, s * 0.74, s * X, 1.62, 1.72, p, e); V.j('#c9b48c', sd + 5, s * 0.78, s * X, 1.34, 1.42, p, e); }
        V.add('#8d8f90', s * 0.695, s * X, 1.335, 1.725, z0 - 0.012, z0 + 0.012); V.add(STEEL, s * 0.69, s * 0.7, 1.45, 1.48, (a + b) / 2 - 0.07, (a + b) / 2 + 0.07); V.add(AMBER, s * 0.694, s * 0.7, 1.585, 1.6, a, b);
        V.add(STEEL, s * 0.82, s * 1.2, 1.318, 1.342, (a + b) / 2 - 0.12, (a + b) / 2 + 0.12); for (const x of [0.9, 1.12]) { VG.add('#fff0cc', s * x - 0.022, s * x + 0.022, 1.31, 1.32, (a + b) / 2 - 0.022, (a + b) / 2 + 0.022); V.add(DARK, s * x - 0.018, s * x + 0.018, 1.308, 1.32, (a + b) / 2 + 0.06, (a + b) / 2 + 0.096); }
        sun(glow(s * 1.0, 1.28, (a + b) / 2, 0.4, '#fff', 0), 0.1, 0.3, '#fff0cc', '#ffcf8a'); }
      V.j(IVORY, 70 + s, s * 0.86, s * X, 1.72, H + 0.1, B, M0);
    }
    const cove = batch(grp, 1, G, true); for (const s of [-1, 1]) cove.add('#ffffff', s * 0.76, s * 0.84, 1.725, 1.75, B + 0.08, M0); const coveM = cove.done();
    surf(V, 'y', H, 1, -0.9, 0.9, B, M0, 0.3, 0.425, () => '#d8ccb4', 41, null, 0.12, 0.014); for (const z of [...ROWS, -3.9]) V.add('#b9bfc2', -0.88, 0.88, H - 0.03, H, z - 0.41, z - 0.39);
    for (const z of ROWS) { VG.add('#f2eee2', -0.12, 0.12, H - 0.012, H, z - 0.2, z + 0.2); sun(glow(0, H - 0.05, z, 0.8, '#fff', 0), 0.12, 0.1, '#fff4e0', '#b59aff'); }
    for (const s of [-1, 1]) for (let z = B + 0.4; z < M0; z += 0.6) sun(glow(s * 0.72, 1.8, z, 0.75, '#fff', 0), 0.12, 0.2, '#e6f0ff', '#a084ff');

    // ---- seats: cushion, low back (ends under a seated chin), cream headrest cover, armrests; one set per facing (mood key `seats`)
    const face = { lens: new THREE.Group(), cockpit: new THREE.Group() };
    for (const [name, g] of Object.entries(face)) { grp.add(g); const S = batch(g, 0.3), d = name === 'lens' ? 1 : -1;
      ROWS.forEach((z, r) => COLS.forEach((x, c) => { const id = r * 4 + c, w = 0.19, Z = (a, b) => [z + d * a, z + d * b];
        for (let i = 0; i < 3; i++) { const a = x - w + i * 2 * w / 3, b = a + 2 * w / 3; for (let k = 0; k < 2; k++) S.j(SEAT, id * 5 + i + k * 3, a, b, 0.17, R.seatH - 0.008 * ((i + k) % 2), ...Z(-0.16 + k * 0.18, 0.02 + k * 0.18));
          for (let k = 0; k < 3; k++) S.j(k === 2 ? '#267d8d' : SEAT, id * 7 + i * 2 + k, a, b, 0.24 + k * 0.12, 0.36 + k * 0.12, ...Z(-0.25, -0.15 + 0.01 * ((i + k) % 2))); }
        S.add(SEATD, x - w - 0.012, x + w + 0.012, 0.1, 0.58, ...Z(-0.28, -0.25)); S.add(CREAM, x - 0.13, x + 0.13, R.backH - 0.08, R.backH + 0.015, ...Z(-0.285, -0.132)); S.add(AMBER, x - 0.13, x + 0.13, R.backH - 0.1, R.backH - 0.08, ...Z(-0.287, -0.13));   // shell, headrest cover
        S.add(DARK, x - 0.12, x + 0.12, 0.28, 0.42, ...Z(-0.3, -0.28)); S.add(['#e8d9a8', '#c9dbe0', '#e4b8a0'][id % 3], x - 0.08, x + 0.05, 0.36, 0.46, ...Z(-0.296, -0.281));   // seat pocket + magazine
        S.add(STEEL, x - 0.15, x - 0.12, 0, 0.17, ...Z(-0.12, 0.14)); S.add(STEEL, x + 0.12, x + 0.15, 0, 0.17, ...Z(-0.12, 0.14)); S.add(DARK, x - 0.15, x + 0.15, 0.13, 0.17, ...Z(-0.14, 0.17));
        for (const q of [-1, 1]) { S.add(STEEL, x + q * 0.205, x + q * 0.225, 0.2, 0.37, ...Z(-0.2, -0.16)); S.add('#39434f', x + q * 0.195, x + q * 0.235, 0.36, 0.395, ...Z(-0.2, 0.13)); } }));
      S.done(); }
    // clutter: bags under the seats, pillows, folded blankets, a plush bear
    ROWS.forEach((z, r) => COLS.forEach((x, c) => { const id = r * 4 + c, q = hh(id * 3.7 + 2), col = ['#c8553a', '#6a4a8a', '#e3a92f', '#2f8a7a', '#8a5a38'][id % 5];
      flat(x, z, 0.36, 0.36, 0.006, '#060a18', 0.5, false, 1); if (q < 0.55) { V.j(col, id, x - 0.1, x + 0.08, 0.005, 0.13, z - 0.08, z + 0.1); V.add(tone(col, 0), x - 0.06, x + 0.04, 0.03, 0.09, z - 0.1, z + 0.115); }
      if (r >= 1 && q > 0.35 && id !== 11) { if (id % 3 === 0) { V.j('#e9dcc0', id, x - 0.12, x + 0.12, 0.262, 0.33, z - 0.11, z + 0.03); V.j('#d8c6a0', id + 1, x - 0.1, x + 0.1, 0.33, 0.36, z - 0.1, z + 0.01); }
        else if (id % 3 === 1) for (let k = 0; k < 3; k++) V.j(['#d9793f', '#e9b25a', '#d9793f'][k], id + k, x - 0.13, x + 0.13, 0.262 + k * 0.025, 0.287 + k * 0.025, z - 0.1, z + 0.1); } }));
    { const x = 1.0, z = -1.5; V.add('#9a6a3e', x - 0.06, x + 0.06, 0.262, 0.39, z - 0.08, z + 0.02); V.add('#b07c4a', x - 0.07, x + 0.07, 0.39, 0.51, z - 0.09, z + 0.04); for (const q of [-1, 1]) { V.add('#9a6a3e', x + q * 0.07, x + q * 0.035, 0.5, 0.54, z - 0.05, z - 0.02); V.add('#17120e', x + q * 0.04, x + q * 0.02, 0.455, 0.475, z + 0.04, z + 0.045); } V.add('#e2c49a', x - 0.025, x + 0.025, 0.41, 0.445, z + 0.04, z + 0.055); }   // plush bear on seat 11

    // ---- cockpit bulkhead: navy band, door frame, route-map screen (left), magazine rack (right), seat-belt icon light over the door
    surf(V, 'z', B, -1, -X - 0.1, X + 0.1, 0, H + 0.1, 0.2, 0.13, (x, y) => (y < 0.45 ? NAVY : y < 1.5 ? '#8fa6b4' : IVORY), 51, (x, y) => Math.abs(x) < 0.4 && y < dh, 0.12, 0.014);
    const fr = (x0, x1, y0, y1, c = STEEL) => V.add(c, x0, x1, y0, y1, B - 0.15, B + 0.035); fr(dx0 - 0.06, dx0, 0, dh + 0.06); fr(dx1, dx1 + 0.06, 0, dh + 0.06); fr(dx0, dx1, dh, dh + 0.06); V.add(AMBER, -X, dx0 - 0.06, 0.45, 0.48, B, B + 0.012); V.add(AMBER, dx1 + 0.06, X, 0.45, 0.48, B, B + 0.012);
    const mapT = canvasTex(256, 180, (c, w, h) => { c.fillStyle = '#12365e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f9a78'; for (let i = 0; i < 60; i++) { const k = i % 2, x = (k ? 160 : 16) + Math.floor(hh(i * 1.9) * 9) * 8, y = 50 + Math.floor(hh(i * 4.1) * 11) * 8; c.fillRect(x, y, 22, 14); }
      c.strokeStyle = '#ffd36a'; c.lineWidth = 5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(40, 124); c.quadraticCurveTo(128, 10, 214, 96); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.fillRect(112, 56, 34, 8); c.fillRect(123, 40, 10, 40); c.fillRect(110, 50, 6, 20); });
    const screen = (tex, x0, x1, y0, y1, z, lv = 0.85) => quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], tex, new THREE.Color(lv, lv, lv), 1, false, 1, THREE.FrontSide);
    V.add(DARK, -1.16, -0.58, 0.84, 1.28, B, B + 0.035); screen(mapT, -1.13, -0.61, 0.87, 1.25, B + 0.04); glow(-0.87, 1.06, B + 0.12, 0.9, '#5aa8e0', 0.16);
    V.add('#8a6a48', 0.6, 1.14, 0.62, 1.26, B, B + 0.03); for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { const x = 0.63 + k * 0.17, y = 0.68 + i * 0.28; V.j(['#d9793f', '#2f8a7a', '#e3c15a', '#6a86b8', '#c9605a', '#e8dfc8'][(i * 3 + k * 2) % 6], i + k * 4, x, x + 0.14, y, y + 0.2, B + 0.03, B + 0.055); } for (const y of [0.64, 0.92]) V.add('#6d5236', 0.6, 1.14, y, y + 0.06, B + 0.05, B + 0.085);
    const belt = canvasTex(192, 80, (c, w, h) => { c.fillStyle = '#1a222e'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd98a'; c.fillRect(12, 34, 52, 12); c.fillRect(128, 34, 52, 12); c.lineWidth = 9; c.strokeStyle = '#ffd98a'; c.strokeRect(72, 22, 48, 36); c.fillRect(88, 34, 16, 12); });
    V.add(DARK, -0.22, 0.22, 1.5, 1.69, B, B + 0.05); screen(belt, -0.195, 0.195, 1.517, 1.673, B + 0.055, 0.95); glow(0, 1.595, B + 0.14, 0.7, '#ffc870', 0.2);
    // door leaf on a hinge at dx0, swings into the cabin
    const door = new THREE.Group(); door.position.set(dx0 + 0.005, 0, B - 0.02); grp.add(door); { const D = batch(door, 0.32), w = dx1 - dx0 - 0.01; for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) D.j(k === 3 ? '#6f8ca0' : '#9fb3be', i * 3 + k * 5, i * w / 4, (i + 1) * w / 4, 0.01 + k * (dh - 0.015) / 7, 0.01 + (k + 1) * (dh - 0.015) / 7, -0.03, 0.02 + 0.006 * ((i + k) % 2));
      for (const s of [-1, 1]) { const f = s > 0 ? 0.026 : -0.03; D.add(STEEL, w - 0.14, w - 0.06, 0.52, 0.72, f, f + s * 0.02); D.add(AMBER, w - 0.15, w - 0.05, 0.6, 0.64, f + s * 0.02, f + s * 0.045); } D.add(NAVY, w / 2 - 0.13, w / 2 + 0.13, 0.84, 1.12, 0.018, 0.034); D.add(STEEL, w / 2 - 0.11, w / 2 + 0.11, 0.86, 1.1, 0.03, 0.038); D.add('#a9dcf6', w / 2 - 0.09, w / 2 + 0.09, 0.9, 1.06, 0.034, 0.042); D.add('#e6f6ff', w / 2 - 0.07, w / 2 - 0.03, 0.92, 1.04, 0.04, 0.044); for (const [a, b, c, e] of [[0.06, w - 0.06, 0.24, 0.255], [0.06, w - 0.06, 0.76, 0.775], [0.06, 0.075, 0.24, 0.775], [w - 0.075, w - 0.06, 0.24, 0.775]]) D.add('#5f7a8c', a, b, c, e, 0.02, 0.03); D.add(DARK, 0.06, w - 0.06, 0.06, 0.16, 0.02, 0.032); D.done(); }

    // ---- cockpit: dark blue-grey shell, windscreen with three panes, instrument desk with glowing screens, pedestal with levers, two seats, two control wheels
    const K = C.x, Z0 = C.back, CH = C.h, SH = '#46566a', wy = [0.8, 1.5];
    surf(V, 'y', 0, -1, -K - 0.1, K + 0.1, Z0 - 0.1, B, 0.2, 0.2, () => '#465468', 61, null, 0.12, 0.008); surf(V, 'y', CH, 1, -K - 0.1, K + 0.1, Z0 - 0.1, B - 0.12, 0.25, 0.25, () => SH, 62, null, 0.12, 0.01);
    for (const s of [-1, 1]) surf(V, 'x', s * K, s, Z0 - 0.1, B - 0.12, 0, CH, 0.2, 0.15, (z, y) => (y < 0.7 ? '#4b5b6e' : SH), 64 + s, (z, y) => z < Z0 + 0.65 && z > Z0 + 0.05 && y > 0.85 && y < 1.4, 0.12, 0.012);
    surf(V, 'z', Z0, -1, -K, K, 0, wy[0], 0.2, 0.16, () => '#4b5b6e', 67, null, 0.1, 0.01); surf(V, 'z', Z0, -1, -K, K, wy[1], CH, 0.2, 0.15, () => SH, 68, null, 0.1, 0.01);
    for (const x of [-K + 0.03, -0.36, 0.36, K - 0.03]) V.add('#3a4757', x - 0.03, x + 0.03, wy[0], wy[1], Z0 - 0.09, Z0 + 0.02); V.add('#3a4757', -K, K, wy[0] - 0.02, wy[0] + 0.03, Z0 - 0.1, Z0 + 0.03); V.add('#3a4757', -K, K, wy[1] - 0.03, wy[1] + 0.02, Z0 - 0.1, Z0 + 0.03);
    for (let i = 0; i < 12; i++) { const a = -K + i * 2 * K / 12, b = a + 2 * K / 12; V.j('#333f4e', i + 3, a, b, 0.2, 0.56, Z0, Z0 + 0.3); V.j('#28323f', i + 8, a, b, 0.56, 0.6, Z0, Z0 + 0.36); }   // desk + glareshield
    const inst = [(c, w, h) => { c.fillStyle = '#3f93da'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#9a6a3a'; c.fillRect(0, h / 2, w, h / 2); c.fillStyle = '#fff'; c.fillRect(0, h / 2 - 2, w, 4); for (const q of [-26, -14, 14, 26]) c.fillRect(w / 2 - 14, h / 2 + q, 28, 3); c.fillStyle = '#ffd24a'; c.fillRect(w / 2 - 42, h / 2 - 3, 26, 7); c.fillRect(w / 2 + 16, h / 2 - 3, 26, 7); },   // level horizon
      (c, w, h) => { c.fillStyle = '#0d2233'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5fe0a0'; c.lineWidth = 4; for (const r of [20, 38, 56]) { c.beginPath(); c.arc(w / 2, h * 0.8, r, Math.PI, 0); c.stroke(); } c.strokeStyle = '#7fd0ff'; c.beginPath(); c.moveTo(w / 2, h * 0.8); c.lineTo(w / 2 + 18, 20); c.stroke(); },
      (c, w, h) => { c.fillStyle = '#0d2233'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = ['#5fe0a0', '#7fd0ff', '#ffd24a'][i % 3]; const q = 24 + 44 * hh(i * 2.7); c.fillRect(10 + i * 19, h - 12 - q, 12, q); } }].map((d) => canvasTex(128, 96, d));
    [[-0.95, 1], [-0.7, 0], [-0.42, 1], [-0.12, 2], [0.15, 2], [0.42, 0], [0.7, 1]].forEach(([x, t]) => screen(inst[t], x, x + 0.23, 0.33, 0.52, Z0 + 0.306, 0.95)); for (const x of [-0.6, 0, 0.6]) glow(x, 0.44, Z0 + 0.42, 0.85, '#6cc8e8', 0.07);
    for (let i = 0; i < 26; i++) VG.add(['#5fd89a', '#ffcf70', '#8fd4ff', '#e8eef2'][Math.floor(hh(i * 3.1) * 4)], -0.94 + i * 0.073, -0.915 + i * 0.073, 0.26, 0.285, Z0 + 0.3, Z0 + 0.312);
    V.add('#2e3947', -0.4, 0.4, CH - 0.12, CH, Z0 + 0.3, Z0 + 1.1); for (let i = 0; i < 7; i++) { for (let k = 0; k < 5; k++) VG.add(['#5fd89a', '#ffcf70', '#8fd4ff', '#59687a', '#59687a'][Math.floor(hh(i * 2.3 + k * 7.1) * 5)], -0.34 + i * 0.1, -0.3 + i * 0.1, CH - 0.128, CH - 0.12, Z0 + 0.38 + k * 0.14, Z0 + 0.42 + k * 0.14);
      VG.add(['#5fd89a', '#ffcf70', '#8fd4ff'][i % 3], -0.33 + i * 0.1, -0.29 + i * 0.1, CH - 0.08, CH - 0.045, Z0 + 1.1, Z0 + 1.106); }   // overhead panel
    for (let k = 0; k < 4; k++) V.j('#333f4e', k * 3, -0.13, 0.13, 0, 0.4 - 0.02 * k, Z0 + 0.3 + k * 0.14, Z0 + 0.44 + k * 0.14); for (const [x, q] of [[-0.06, 0], [0.0, 0.03], [0.06, 0]]) { V.add(STEEL, x - 0.01, x + 0.01, 0.38, 0.52, Z0 + 0.42 + q, Z0 + 0.44 + q); V.add(x ? CREAM : AMBER, x - 0.024, x + 0.024, 0.51, 0.56, Z0 + 0.405 + q, Z0 + 0.455 + q); }
    for (const sx of [C.pilot[0], C.copilot[0]]) { const z = C.pilot[2] + 0.06; flat(sx, z, 0.36, 0.36, 0.006, '#04060c', 0.5, false, 1);
      for (let i = 0; i < 3; i++) { const a = sx - 0.18 + i * 0.12; V.j('#7a5a42', i + 2, a, a + 0.12, 0.16, 0.26, z - 0.2, z + 0.16); for (let k = 0; k < 2; k++) V.j('#8a6848', i * 2 + k * 3, a, a + 0.12, 0.26 + k * 0.11, 0.37 + k * 0.11, z + 0.15, z + 0.22); } V.add('#4a3628', sx - 0.12, sx + 0.12, 0.48, 0.54, z + 0.155, z + 0.215); V.add(STEEL, sx - 0.06, sx + 0.06, 0, 0.16, z - 0.08, z + 0.08);
      const wz = C.wheel[2], y = C.wheel[1] - G, wood = '#f0a63c'; V.add(STEEL, sx - 0.025, sx + 0.025, 0.1, y, wz - 0.06, wz - 0.02); V.add('#2a3440', sx - 0.05, sx + 0.05, y - 0.045, y + 0.045, wz - 0.03, wz + 0.025);   // column + control wheel (hub, bar, two horns)
      V.add(wood, sx - 0.17, sx + 0.17, y - 0.07, y - 0.035, wz - 0.02, wz + 0.02); for (const s of [-1, 1]) { V.add(wood, sx + s * 0.185, sx + s * 0.135, y - 0.07, y + 0.08, wz - 0.016, wz + 0.016); V.add(wood, sx + s * 0.175, sx + s * 0.08, y + 0.055, y + 0.085, wz - 0.016, wz + 0.016); V.add(CREAM, sx + s * 0.182, sx + s * 0.13, y - 0.02, y + 0.035, wz - 0.026, wz + 0.026); } VG.add('#ffcf70', sx - 0.015, sx + 0.015, y - 0.015, y + 0.015, wz + 0.025, wz + 0.03); }
    { const z = -5.22; V.add('#22365e', -0.1, 0.1, 0.36, 0.43, z - 0.09, z + 0.07); V.add('#2d467a', -0.125, 0.125, 0.43, 0.475, z - 0.11, z + 0.09); V.add(AMBER, -0.102, 0.102, 0.375, 0.39, z - 0.092, z + 0.074); V.add('#12161e', -0.09, 0.09, 0.355, 0.37, z + 0.07, z + 0.14); V.add('#ffd36a', -0.022, 0.022, 0.4, 0.45, z + 0.07, z + 0.1); }   // pilot's cap on the pedestal
    { const x = 0.12, z = -4.55; V.add('#6b4a30', x - 0.12, x + 0.12, 0, 0.2, z - 0.06, z + 0.06); V.add('#83603f', x - 0.12, x + 0.12, 0.2, 0.225, z - 0.065, z + 0.065); V.add(STEEL, x - 0.07, x - 0.04, 0.13, 0.17, z + 0.06, z + 0.07); V.add(STEEL, x + 0.04, x + 0.07, 0.13, 0.17, z + 0.06, z + 0.07); V.add(DARK, x - 0.04, x + 0.04, 0.24, 0.26, z - 0.012, z + 0.012); flat(x, z, 0.24, 0.17, 0.008, '#04060c', 0.5, false, 1); }   // flight case
    for (const x of [-0.72, 0, 0.72]) sun(quad([[x - 0.28, 0.013, -5.5], [x + 0.28, 0.013, -5.5], [x + 0.36, 0.013, B - 0.15], [x - 0.2, 0.013, B - 0.15]], soft, '#fff', 0), 0.2, 0.26, '#d8eeff', '#ff9c5c');   // windscreen light on the cockpit floor
    for (let i = 0; i < 24; i++) for (let k = 0; k < 3; k++) { const x = -1.02 + i * 0.087, q = hh(i * 4.7 + k * 9.1); if (q < 0.45) V.add('#5d7290', x, x + 0.045, 0.83, 0.842, Z0 - 0.075 + k * 0.033, Z0 - 0.055 + k * 0.033); else VG.add(['#5fd89a', '#ffcf70', '#8fd4ff'][Math.floor(q * 37) % 3], x, x + 0.03, 0.83, 0.84, Z0 - 0.073 + k * 0.033, Z0 - 0.057 + k * 0.033); } V.add(AMBER, -K, K, 0.83, 0.836, Z0 + 0.02, Z0 + 0.03);   // coaming switches: seen only from the nose camera
    // voxel cloud bank and puffs ahead of the windscreen
    const cg = [new THREE.Group(), new THREE.Group()], cloudM = []; cg.forEach((g, n) => { grp.add(g); const L = batch(g, 0.4); for (let i = 0; i < 7; i++) { const cx = (i - 3) * 1.15 + 0.6 * hh(i * 3.3 + n), cy = n ? 1.3 + 0.8 * hh(i * 1.9) : 0.35 + 0.3 * hh(i * 2.1), k = n ? 5 : 12; if (n && i % 2) continue;
      for (let j = 0; j < k; j++) { const x = cx + (hh(i * 5 + j * 1.7 + n) - 0.5) * (n ? 0.7 : 1.2), y = cy + (hh(i * 3 + j * 2.9) - 0.5) * 0.22, s = 0.09 + 0.1 * hh(i + j * 4.1); L.add(['#ffffff', '#f1f7fc', '#dfeaf4'][(i + j) % 3], x - s * 1.4, x + s * 1.4, y - s * 0.7, y + s * 0.7, -8.1 - 0.3 * hh(j) - s, -8.1 - 0.3 * hh(j) + s); } } for (const m of L.done()) { m.castShadow = false; cloudM.push(m); } });

    // ---- crew area (cameras stand here): plain panelled walls, ceiling, curtain wall far behind the lens, a service cart by the left wall
    for (const s of [-1, 1]) { surf(V, 'x', s * CX, s, M0, F, 0, 2.2, 0.4, 0.3, (z, y) => (y < 0.5 ? PANEL : IVORY), 81 + s, null); surf(V, 'z', M0, -1, s < 0 ? -CX : X, s < 0 ? -X : CX, 0, 2.2, 0.25, 0.25, (x, y) => (y < 0.5 ? NAVY : '#8fa6b4'), 84 + s, null); }
    surf(V, 'y', 2.2, 1, -CX - 0.1, CX + 0.1, M0, F, 0.5, 0.5, () => '#cfd2d0', 86, null); V.j(IVORY, 87, -X - 0.1, X + 0.1, H, 2.32, M0 - 0.04, M0 + 0.03); surf(V, 'z', F, 1, -CX, CX, 0, 2.2, 0.16, 2.2, (x, y, i) => (i % 2 ? '#2d5a78' : '#244a66'), 88, null, 0.12, 0.06);
    for (let i = 0; i < 4; i++) V.j('#9fb0ba', i, -2.6, -2.2, 0.06 + i * 0.16, 0.21 + i * 0.16, 2.2, 2.9); V.add(AMBER, -2.62, -2.18, 0.7, 0.73, 2.18, 2.92);
    for (const s of [-1, 1]) surf(V, 'y', 0.001, -1, s < 0 ? -CX : X + 0.1, s < 0 ? -X - 0.1 : CX, M0, 3.4, 0.2, 0.2, () => CARPET, 90 + s, null, 0.12, 0.008);
    for (let z = M0 + 0.5; z < 5; z += 0.7) { VG.add('#fff2d4', -0.5, 0.5, 2.185, 2.198, z - 0.1, z + 0.1); V.add(STEEL, -0.54, 0.54, 2.17, 2.2, z - 0.14, z - 0.1); V.add(STEEL, -0.54, 0.54, 2.17, 2.2, z + 0.1, z + 0.14); for (const s of [-1, 1]) V.add('#b39d74', s * 0.75, s * 1.6, 2.18, 2.2, z - 0.02, z + 0.02); }
    { const x = -0.62, z = 1.5; V.add('#c8553a', x - 0.13, x + 0.13, 0.04, 0.4, z - 0.07, z + 0.07); for (let i = 0; i < 4; i++) V.add('#a8432c', x - 0.1 + i * 0.06, x - 0.075 + i * 0.06, 0.07, 0.37, z + 0.07, z + 0.082); for (const q of [-1, 1]) { V.add(DARK, x + q * 0.1, x + q * 0.07, 0, 0.045, z - 0.04, z + 0.04); V.add(STEEL, x + q * 0.075, x + q * 0.06, 0.4, 0.58, z - 0.05, z - 0.035); } V.add(DARK, x - 0.08, x + 0.08, 0.57, 0.6, z - 0.06, z - 0.025); flat(x, z, 0.26, 0.2, 0.008, '#060a18', 0.5, false, 1); }   // roller case
    { const x = 0.64, z = 1.35; V.add('#d99a2f', x - 0.12, x + 0.12, 0, 0.24, z - 0.07, z + 0.07); V.add('#eab552', x - 0.1, x + 0.1, 0.24, 0.29, z - 0.06, z + 0.06); V.add('#b87c1e', x - 0.085, x + 0.085, 0.03, 0.15, z + 0.07, z + 0.1); V.add(CREAM, x - 0.085, x + 0.085, 0.15, 0.163, z + 0.07, z + 0.104); V.add('#2f8a7a', x + 0.12, x + 0.16, 0.03, 0.2, z - 0.03, z + 0.03); flat(x, z, 0.26, 0.2, 0.008, '#060a18', 0.5, false, 1); }   // backpack + bottle
    for (const s of [-1, 1]) for (let z = 0.6; z > B + 0.3; z -= 0.425) { V.add('#b39d74', s * 0.86, s * 0.846, 1.8, H, z - 0.012, z + 0.012); if (hh(z * 9 + s) > 0.45) for (let k = 0; k < 4; k++) V.add('#8d7c5c', s * 0.86, s * 0.848, 1.84 + k * 0.03, 1.855 + k * 0.03, z + 0.08, z + 0.34); }   // shoulder seams + air grilles
    V.add(NAVY, -X, X, 2.05, 2.1, M0 + 0.02, M0 + 0.045); V.add(AMBER, -X, X, 2.115, 2.13, M0 + 0.02, M0 + 0.045); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) V.add('#8d7c5c', s * 0.5, s * 0.85, 2.18, 2.196, M0 + 0.14 + k * 0.04, M0 + 0.155 + k * 0.04);   // mouth header: stripe + air grilles
    V.done(); VG.done();

    // ---- light: soft top light, window light from both sides, cockpit glow that spills down the aisle when the door opens
    const spill = quad([[-0.42, 0.014, B + 0.02], [0.42, 0.014, B + 0.02], [0.62, 0.014, B + 2.6], [-0.62, 0.014, B + 2.6]], canvasTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(4, 0, w - 8, h); }), '#fff', 0);
    const halo = glow(0, 0.8, B + 0.25, 2.0, '#fff', 0), slit = quad([[dx0, 0.005, B + 0.06], [dx1, 0.005, B + 0.06], [dx1, 0.1, B + 0.06], [dx0, 0.1, B + 0.06]], soft, '#ffe0a8', 0.5), pools = ROWS.map((z) => flat(0, z, 0.5, 0.45, 0.012, '#fff', 0)), wsGlow = glow(0, 1.15, Z0 + 0.25, 2.2, '#fff', 0);
    const hemi = new THREE.HemisphereLight('#eef3ff', '#8a8fa8', 0); grp.add(hemi);
    const tops = [-3.4, -1.2, 1.6].map((z) => light('#fff', 0, H + 2.6, z)), front = light('#fff', 0, 1.3, 5.6), side = [-1, 1].map((s) => light('#fff', s * 0.95, 1.15, -1.2)), cock = light('#fff', 0, 1.3, Z0 + 0.75), doorL = light('#fff', 0, 1.0, B + 0.5);
    const c2 = (a, b) => { const A = new THREE.Color(a), Q = new THREE.Color(b); return (c, w) => c.copy(A).lerp(Q, w); };
    const cTop = c2('#fff6ea', '#b7a4f0'), cFr = c2('#fff4e6', '#ffc9a0'), cL = c2('#e6f0ff', '#ff9c62'), cCk = c2('#d8ecff', '#ffb27a'), cCove = c2('#dcecff', '#9a7cf4'), cCloud = c2('#ffffff', '#ffb08a'), cSpill = c2('#e8f4ff', '#ffb070'), cPool = c2('#fff2d8', '#ffcf9a');
    return { frame(k2, n, M, t = 0) { const w = clamp01(1 - (M.key ?? 1)), d = clamp01(M.door ?? 0), f = M.seats === 'cockpit' ? 'cockpit' : 'lens';
      face.lens.visible = f === 'lens'; face.cockpit.visible = f === 'cockpit'; door.rotation.y = -1.85 * d;
      skyD.offset.x = skyU.offset.x = (t * 0.006) % 1; duskM.forEach((m) => { m.visible = w > 0.001; m.material.opacity = w; }); cg[0].position.x = 0.3 * Math.sin(t * 0.21); cg[1].position.x = 0.5 * Math.sin(t * 0.16 + 1); cg.forEach((g, i) => { g.position.y = 0.04 * Math.sin(t * 0.5 + i); }); cloudM.forEach((m) => { cCloud(m.material.color, w); cCloud(m.material.emissive, w); });
      for (const [m, a, b, ca, cb] of sunQ) { m.material.opacity = mix(a, b, w); m.material.color.copy(ca).lerp(cb, w); } coveM.forEach((m) => cCove(m.material.color, w));
      hemi.intensity = mix(0.14, 0.1, w); tops.forEach((l, i) => { l.intensity = k2 * mix(4.4, 2.6, w) * (i === 2 ? 0.7 : 1); cTop(l.color, w); }); front.intensity = k2 * mix(3.6, 2.6, w); cFr(front.color, w); side.forEach((l, i) => { l.intensity = k2 * mix(0.2, 0.42, w) * (i ? 0.7 : 1.1); cL(l.color, w); });
      cock.intensity = k2 * mix(0.62, 0.6, w); cCk(cock.color, w); doorL.intensity = k2 * 0.2 * d; cCk(doorL.color, w); pools.forEach((p) => { p.material.opacity = mix(0.1, 0.16, w); cPool(p.material.color, w); });
      spill.material.opacity = 0.42 * d; cSpill(spill.material.color, w); halo.material.opacity = 0.05 * d; cSpill(halo.material.color, w); slit.material.opacity = 0.5 * (1 - d); wsGlow.material.opacity = mix(0.03, 0.06, w); cSpill(wsGlow.material.color, w); } };
  }
  return { makePlaneCabin };
}
