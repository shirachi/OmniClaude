// set-council.js: the high priest's hall at night, Jerusalem, 1st century, for the Fjällbacka adapter (spot `councilHall`, ROOMS.councilHall, 2026-12-15, two-words-jesus).
//   A stone and plaster hall cut away toward the lens: bare flagstones with a worn circle where the accused stands, the priest's stone seat on three steps back left under a
//   wine-red hanging, a low two-tier half-ring of benches, four pillars, cedar ceiling, wall torches, a brazier, and a hinged plank door back right with a moonlit court beyond it.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1). Stone, plaster and cedar tones follow upperRoom (set-jerusalem.js).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone and depth jitter. Canvas only for soft glows, soft shadows and the night sky. Every moving thing is closed form in t.
// Mood keys: door 0..1 (leaf shut .. open, with the night light and its path on the floor), doorGlow 0..1 (the lamp beyond warms up), torch 0..1 (fire level),
//   freeze 0..1 (flames and dust hold still; freezeAt = the clock time t in seconds whose pose they hold, default 0),
//   brazier / scribe 0 | 1 (1 = there; 0 clears the brazier or the scribe's desk out of a medium shot's foreground). moodMix() drops these keys: spread them on after it.
// Proof: reels/_set_council_proof. Cameras az -35..35, dist 2..7.
export const GROUND = -0.8;
const G0 = GROUND;
const C0 = [0, G0, -0.35], ringPt = (a, r) => [C0[0] + r * Math.sin(a * Math.PI / 180), G0, C0[2] + r * Math.cos(a * Math.PI / 180)];
const SEAT_A = [230, 245, 260, 275, 290, 128, 112, 96, 80];

/** Council hall (SPOTS_FJ.councilHall), stage-local chibi metres, heights above ground. Camera az 0 looks from +z at the back wall (z back).
 *  circle = worn circle (ground point, radius circleR): the accused. priestSeat = sitting point on the dais (pose sit: 1, y: priestSitY). dais = { x, z front of the lowest step, h top }.
 *  seats = bench points of the front tier (0..4 left from back to front, 5..8 right from back to front): pose sit: 1, y: sitY, heading seatHeading[i] (faces the circle).
 *  stand = [priest, levite, elder, witness left, witness right, by the door]. door = { x centre, w, h }: it frames with someone on the circle at az -25..4 and leaves the frame past az 8.
 *  The strip from the door to the circle stays empty for the light path. */
export const COUNCIL = {
  x: 3.6, back: -3.4, front: 3.2, h: 3.3, circle: C0, circleR: 0.66, dais: { x: -1.2, z: -2.15, h: 0.39 }, priestSeat: [-1.2, G0, -2.82], priestSitY: 0.42,
  ring: { r0: 2.1, r1: 2.42, h: 0.26, left: [224, 296], right: [134, 70] }, seats: SEAT_A.map((a) => ringPt(a, 2.1)), seatHeading: SEAT_A.map((a) => a - 180), sitY: 0.03,
  stand: [[-0.7, G0, -0.2], [-1.5, G0, -0.9], [-2.0, G0, -0.6], [-0.6, G0, 0.05], [0.6, G0, 0.05], [1.05, G0, -2.6]],
  door: { x: 1.25, w: 0.86, h: 1.8 }, pillars: [[-2.55, -2.6], [2.55, -2.6], [-3.1, 0.95], [3.1, 0.95]], brazier: [-1.0, G0, 1.85], scribe: [1.55, G0, 0.3],
};
/** spot entry for SPOTS_FJ and moods for MOODS */
export const COUNCIL_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'councilHall' };
export const COUNCIL_MOODS = {
  councilNight: { gain: '#ffe6c8', lift: '#0a0604', sat: 1.04, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#ffeeda', fjExposure: 1.08, card: [1.0, 0.89, 0.72], fog: '#120c08', key: 0, door: 1, doorGlow: 0, torch: 1, freeze: 0 },     // full torchlight, the door open on the moonlit court
  councilDim:   { gain: '#d6d2e0', lift: '#08070c', sat: 0.94, exposure: 0.94, vig: 0.4, hour: 23.5, fjGain: '#eae6f2', fjExposure: 1.0, card: [0.82, 0.79, 0.84], fog: '#0c0a10', key: 0, door: 0, doorGlow: 0, torch: 0.4, freeze: 0 },   // the door is shut and the torches burn low: night grey with ember corners
};
/** a mood with its hall keys set: councilMood('councilNight', { door: 0.4, freeze: 1, freezeAt: 20.3 }) */
export const councilMood = (name = 'councilNight', o = {}) => ({ ...COUNCIL_MOODS[name], ...o });

export function councilSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v)), lerp = (a, b, k) => a + (b - a) * k, pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  /** block kit: boxes batched into one InstancedMesh per tone. add(x, yBottom, z, w, h, d, hex, ry) (x, z = centre, heights above ground) */
  function blockKit(grp, G, E0, fog = true) {
    const by = new Map(), mats = [];
    const add = (x, y, z, w, h, d, c, ry = 0) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x, y, z, w, h, d, ry]); };
    /** running-bond wall normal to n ('x' | 'z') at p, spanning a0..a1 and y0..y1, with tone and depth jitter */
    const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.3, bh = 0.2, t = 0.2, jit = 0.025, seed = 0 } = {}) => { let r = 0;
      for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = (r % 2) * bw / 2, hgt = Math.min(bh, y1 - y);
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { const s0 = Math.max(a, a0), s1 = Math.min(a + bw, a1); if (s1 - s0 < 0.02) continue;
          const ac = (s0 + s1) / 2, dp = jit * 2 * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5), c = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
          if (n === 'z') add(ac, y, p + dp / 2, s1 - s0, hgt, t + Math.abs(dp), c); else add(p + dp / 2, y, ac, t + Math.abs(dp), hgt, s1 - s0, c); } } };
    /** flagstones, top at y, thin dark joints */
    const floor = (x0, x1, z0, z1, tones, { bs = 0.45, y = 0, hj = 0.01, seed = 0, gap = 0.014 } = {}) => { let r = 0;
      for (let z = z0; z < z1 - 1e-6; z += bs, r++) { const off = (r % 2) * bs * 0.6, d = Math.min(bs, z1 - z);
        for (let x = x0 - off; x < x1 - 1e-6; x += bs * 1.2) { const s0 = Math.max(x, x0), s1 = Math.min(x + bs * 1.2, x1); if (s1 - s0 < 0.03) continue;
          add((s0 + s1) / 2, y - 0.1, z + d / 2, s1 - s0 - gap, 0.1 + hj * (hh(x * 5.1 + r * 3.3 + seed) - 1), d - gap, pick(tones, hh(x * 2.3 + r * 7.1 + seed))); } } };
    const done = () => { const geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
      for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0, fog }); mats.push(m);
        const im = new THREE.InstancedMesh(geo, m, L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        L.forEach(([x, y, z, w, h, d, ry], i) => im.setMatrixAt(i, M.compose(p.set(x, G + y + h / 2, z), q.setFromAxisAngle(UP, ry), s.set(w, h, d)))); im.instanceMatrix.needsUpdate = true; grp.add(im); } };
    return { add, wall, floor, done, glow: (k) => { for (const m of mats) m.emissiveIntensity = E0 * k; } };
  }

  function makeCouncilHall(grp) {
    const { G, canvasTex, lam, light } = tools(grp), R = COUNCIL, X = R.x, B = R.back, F = R.front, H = R.h, D = R.door, K = blockKit(grp, G, 0.2), N = blockKit(grp, G, 0.5, false);
    const PLAS = ['#cdb58b', '#c3aa7f', '#d5bf97', '#b9a076', '#c9b086'], STONE = ['#a68e68', '#9a825d', '#b19a74', '#8d7652', '#a08862'], LITE = ['#cfba92', '#c2ad85', '#d9c6a0', '#b8a27a'], FLOOR = ['#a38c67', '#97805c', '#ad9671', '#8b7553', '#9d8661'];
    const CEDAR = ['#6a4428', '#5c3a22', '#75502f', '#523219'], WINE = ['#6a2030', '#5a1a28', '#772836', '#4c1521'], GOLD = '#c9a04a', IRON = '#2a2420', CREAM = '#e2d3ac', PAPER = '#cdbb8e';
    const add = (o, rn = 2) => { o.renderOrder = rn; grp.add(o); return o; }, geo = new THREE.BoxGeometry(1, 1, 1);
    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const edgeT = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.6, 0.35], [1, 1]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });   // opaque along the plane's bottom edge
    const soft = (map, color, opacity, additive = true) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const sprM = (c, o) => new THREE.SpriteMaterial({ map: gradT, color: c, opacity: o, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    const plane = (m, w, h, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.set(rx, ry, rz, 'YXZ'); o.position.set(x, G + y, z); return add(o, 1); };
    const shadeM = soft(edgeT, '#0c0604', 0.62, false), blobM = soft(gradT, '#0c0604', 0.75, false), blob = (x, z, w, d, y = 0.01) => plane(blobM, w, d, x, y, z, -Math.PI / 2);
    const lathe = (prof, color, x, y, z, s = 1) => { const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * s, h * s)), 14), lam(color)); m.position.set(x, G + y, z); m.castShadow = m.receiveShadow = true; grp.add(m); };
    const JAR = [[0, 0], [0.05, 0], [0.09, 0.05], [0.11, 0.14], [0.1, 0.22], [0.06, 0.28], [0.045, 0.31], [0.055, 0.34], [0.05, 0.345]], PAN = [[0, 0], [0.04, 0], [0.1, 0.03], [0.12, 0.07], [0.108, 0.07]];

    // ---- floor: big worn flagstones, the circle (dark inlay ring, pale worn middle), one step down toward the lens
    K.add(0, -0.5, (B - 0.5 + 2.85) / 2, 2 * X + 1, 0.385, 3.35 - B, '#54462f'); K.add(0, -0.6, 5.2, 2 * X + 1, 0.35, 4.8, '#54462f'); K.floor(-X, X, B, 2.75, FLOOR, { bs: 0.46, seed: 3 });
    K.floor(-X, X, 2.9, 7.4, ['#6b5a3f', '#614f36', '#756447'], { bs: 0.5, y: -0.13, seed: 9 }); for (let x = -X + 0.3, i = 0; x < X; x += 0.6, i++) K.add(x, -0.2, 2.82, 0.585, 0.21, 0.17, STONE[i % 3]);
    const [cx, , cz] = R.circle, cs = 0.11;
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const d = Math.hypot(i, j) * cs, q = hh(i * 3.3 + j * 7.9); if (d > R.circleR + 0.14) continue;
      const c = pick(d > R.circleR ? ['#6b5438', '#5f4a31', '#745c3f'] : d > R.circleR - 0.11 ? [LITE[1], LITE[3]] : d > 0.3 ? ['#b8a27b', '#b09a73', '#c0ab84'] : ['#c9b58e', '#d0bd97', '#c2ae87'], q);
      K.add(cx + i * cs, 0, cz + j * cs, cs - 0.006, 0.006 + 0.003 * q, cs - 0.006, c); }

    // ---- walls: ashlar footing, painted band, plaster courses; the back wall is laid round the door
    const x0 = D.x - D.w / 2, x1 = D.x + D.w / 2;
    const band = (n, p, a0, a1, s) => { for (let a = a0, i = 0; a < a1 - 0.02; a += 0.12, i++) { const w = Math.min(0.12, a1 - a), c = i % 4 === 3 ? GOLD : WINE[(i + 1) % 2]; if (n === 'z') K.add(a + w / 2, 0.9, p, w - 0.004, 0.12, 0.05, c); else K.add(p, 0.9, a + w / 2, 0.05, 0.12, w - 0.004, c); }
      for (const y of [0.84, 1.02]) if (n === 'z') K.add((a0 + a1) / 2, y, p + 0.005, a1 - a0, 0.06, 0.08, LITE[0]); else K.add(p + s * 0.005, y, (a0 + a1) / 2, 0.08, 0.06, a1 - a0, LITE[0]); };
    const side = (n, p, a0, a1, y0, s, seed) => { if (y0 < 0.8) { K.wall(n, p, a0, a1, 0, 0.84, STONE, { bw: 0.46, bh: 0.28, seed }); K.wall(n, p, a0, a1, 0.84, 1.08, [LITE[3]], { bh: 0.24, jit: 0, seed }); band(n, p + s * 0.12, a0, a1, s); }
      K.wall(n, p, a0, a1, Math.max(1.08, y0), H, PLAS, { bw: 0.3, bh: 0.19, seed: seed + 5 }); };
    side('z', B - 0.1, -X - 0.2, x0 - 0.1, 0, 1, 1); side('z', B - 0.1, x1 + 0.1, X + 0.2, 0, 1, 2); side('z', B - 0.1, x0 - 0.1, x1 + 0.1, D.h + 0.1, 1, 3); side('x', -X - 0.1, B, F, 0, 1, 14); side('x', X + 0.1, B, F, 0, -1, 25);
    // high slit windows with a blue night behind a stone frame
    const paneT = canvasTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16235c'); g.addColorStop(1, '#4a62a8'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(235,240,255,${0.5 + 0.5 * hh(i * 1.9)})`; c.fillRect(hh(i * 7.3) * w, hh(i * 5.1) * h * 0.8, 3, 3); } });
    const paneM = new THREE.MeshBasicMaterial({ map: paneT, fog: false });
    const win = (n, p, a, s) => { const y = 2.2, w = 0.34, h = 0.68, o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paneM), q = (da, dy, ww, h2, dd, c) => (n === 'z' ? K.add(a + da, dy, p + s * dd / 2, ww, h2, dd, c) : K.add(p + s * dd / 2, dy, a + da, dd, h2, ww, c));
      if (n === 'z') o.position.set(a, G + y + h / 2, p + 0.036); else { o.rotation.y = s * Math.PI / 2; o.position.set(p + s * 0.036, G + y + h / 2, a); } grp.add(o);
      for (const k of [-1, 1]) for (let j = 0; j < 4; j++) q(k * (w / 2 + 0.05), y + j * h / 4, j % 2 ? 0.12 : 0.16, h / 4 - 0.004, 0.13, LITE[j % 3]);
      q(0, y - 0.09, w + 0.34, 0.09, 0.2, LITE[2]); q(0, y + h, w + 0.26, 0.12, 0.15, LITE[1]); q(0, y + h + 0.12, w + 0.02, 0.07, 0.13, LITE[0]); q(0, y, 0.03, h, 0.07, CEDAR[3]); for (const j of [0.33, 0.66]) q(0, y + h * j, w, 0.028, 0.06, CEDAR[3]); };
    win('z', B, 0.02, 1); win('z', B, 2.2, 1); for (const z of [-1.9, 0.0, 1.9]) { win('x', -X, z, 1); win('x', X, z, -1); }
    // pillars: plinth, drums, capital; cedar girders and ceiling
    for (const [px, pz] of R.pillars) { K.add(px, 0, pz, 0.58, 0.14, 0.58, STONE[2]); K.add(px, 0.14, pz, 0.48, 0.1, 0.48, LITE[1]);
      for (let y = 0.24, i = 0; y < H - 0.62; y += 0.3, i++) { const h = Math.min(0.3, H - 0.62 - y) - 0.006, c = pick(LITE, hh(px * 3 + i * 1.7 + pz)), j = 0.012 * (hh(i + px) - 0.5); K.add(px + j, y, pz, 0.38, h, 0.26, c); K.add(px + j, y, pz, 0.26, h, 0.38, c); K.add(px + j, y, pz, 0.33, h, 0.33, c); }
      K.add(px, H - 0.62, pz, 0.46, 0.07, 0.46, GOLD); K.add(px, H - 0.55, pz, 0.52, 0.12, 0.52, LITE[2]); K.add(px, H - 0.43, pz, 0.62, 0.1, 0.62, LITE[0]); blob(px, pz, 1.2, 1.2); }
    for (const s of [-1, 1]) for (let z = B + 0.3, i = 0; z < F; z += 0.6, i++) K.add(s * 2.75, H - 0.33, z, 0.24, 0.2, 0.594, CEDAR[i % 3]);
    for (let z = B + 0.15, r = 0; z < F; z += 0.3, r++) for (let x = -X + 0.6; x < X + 0.6; x += 1.2) K.add(x, H, z, 1.19, 0.08, 0.29, pick(CEDAR, hh(x * 2.1 + r * 3.7))); for (let z = B + 0.4; z < F; z += 0.72) K.add(0, H - 0.15, z, 2 * X, 0.15, 0.15, pick(CEDAR, hh(z * 1.3)));
    // the front beam with a short wine valance: frames the top of a wide shot
    for (let x = -X + 0.3, i = 0; x < X; x += 0.6, i++) K.add(x, H - 0.5, F - 0.1, 0.594, 0.6, 0.26, CEDAR[i % 4]);
    for (let x = -X + 0.06, i = 0; x < X; x += 0.12, i++) { const d = 0.16 + 0.17 * Math.sin((i % 10) / 9 * Math.PI); K.add(x, H - 0.5 - d, F - 0.1, 0.118, d, 0.05 + 0.03 * (i % 2), WINE[i % 3]); K.add(x, H - 0.53 - d, F - 0.1, 0.118, 0.03, 0.07, GOLD); }

    // ---- the priest's seat: three steps with a runner, stone chair with cedar panel and wine cushion, tall hanging behind it
    const dx = R.dais.x, Y = R.dais.h, sz = -3.06;
    [[1.0, R.dais.z, 0.13], [0.86, -2.38, 0.26], [0.74, -2.6, Y]].forEach(([hw, zf, top], i) => { for (let j = 0; j < 6; j++) K.add(dx - hw + (j + 0.5) * hw / 3, top - 0.13, (zf + B) / 2, hw / 3 - 0.008, 0.13 - 0.006 * hh(j + i), zf - B, LITE[(j + i * 2) % 4]);
      const rd = i < 2 ? 0.24 : zf - B - 0.45; K.add(dx, top, zf - rd / 2 + 0.01, 0.56, 0.012, rd, WINE[0]); for (const s of [-1, 1]) K.add(dx + s * 0.25, top + 0.002, zf - rd / 2 + 0.01, 0.035, 0.012, rd, GOLD); K.add(dx, top - 0.13, zf + 0.006, 0.56, 0.13, 0.012, WINE[1]); });
    plane(shadeM, 2.1, 0.3, dx, 0.013, R.dais.z + 0.14, -Math.PI / 2, 0, Math.PI);
    K.add(dx, Y, sz, 0.7, 0.22, 0.5, LITE[1]); K.add(dx, Y + 0.02, sz + 0.256, 0.56, 0.17, 0.02, STONE[1]); K.add(dx, Y + 0.22, sz + 0.02, 0.5, 0.05, 0.42, WINE[2]); K.add(dx, Y + 0.232, sz + 0.232, 0.5, 0.02, 0.012, GOLD);
    for (const s of [-1, 1]) { const ax = dx + s * 0.35; K.add(ax, Y, sz, 0.11, 0.42, 0.52, LITE[0]); K.add(ax, Y + 0.42, sz, 0.15, 0.05, 0.56, LITE[2]); K.add(ax, Y, sz - 0.25, 0.13, 1.18, 0.13, LITE[2]); K.add(ax, Y + 1.18, sz - 0.25, 0.17, 0.05, 0.17, GOLD); K.add(ax, Y + 1.23, sz - 0.25, 0.1, 0.1, 0.1, LITE[0]); }
    for (let j = 0; j < 5; j++) K.add(dx - 0.24 + j * 0.12, Y + 0.27, sz - 0.25, 0.114, 0.8, 0.07, CEDAR[j % 3]);
    K.add(dx, Y + 1.07, sz - 0.25, 0.6, 0.1, 0.12, LITE[1]); K.add(dx, Y + 1.17, sz - 0.25, 0.4, 0.09, 0.12, LITE[2]); K.add(dx, Y + 1.26, sz - 0.25, 0.2, 0.08, 0.12, LITE[0]); for (const [ox, oy, w] of [[0, 0, 0.07], [-0.1, 0.1, 0.06], [0.1, 0.1, 0.06], [-0.1, -0.1, 0.06], [0.1, -0.1, 0.06]]) K.add(dx + ox, Y + 0.82 + oy - w / 2, sz - 0.205, w, w, 0.03, GOLD);   // five gilt studs on the diagonals (never in line: that reads as a cross)
    for (let i = 0; i < 15; i++) { const x = dx - 0.7 + i * 0.1, zf = B + 0.07 + 0.035 * Math.sin(i * 1.9); for (let j = 0; j < 8; j++) K.add(x, Y + j * 0.285, zf, 0.1, 0.285, 0.05, WINE[(i % 2) * 2 + (hh(i * 3 + j) < 0.3 ? 1 : 0)]); for (const gy of [0.1, 0.36, 0.42]) K.add(x, Y + gy, zf + 0.004, 0.1, 0.03, 0.055, GOLD); K.add(x, Y + 2.2, zf, 0.1, 0.1, 0.06, GOLD); }
    K.add(dx, 2.68, B + 0.1, 1.7, 0.06, 0.06, CEDAR[3]); for (const s of [-1, 1]) K.add(dx + s * 0.87, 2.65, B + 0.1, 0.08, 0.12, 0.1, GOLD);
    // banners on the side walls
    for (const s of [-1, 1]) for (const z of [-0.95, 1.5]) { for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) { if (j === 0 && i % 2 === 0) continue; K.add(s * (X - 0.06), 1.16 + j * 0.16, z + (i - 2) * 0.1, 0.03 + 0.015 * (i % 2), 0.16, 0.1, i === 0 || i === 4 ? GOLD : j === 1 || j === 8 ? CREAM : WINE[((i + j) % 2) * 2]); } K.add(s * (X - 0.07), 2.76, z, 0.05, 0.045, 0.64, CEDAR[3]); }

    // ---- council benches: a low half-ring in two tiers, broken by the dais and by the way to the door
    const D2 = Math.PI / 180, BASE = ['#7d6848', '#72603f', '#88724f'], arc = ([a0, a1], r, w, y, h, tones, seg) => { const n = Math.max(1, Math.round(Math.abs(a1 - a0) * D2 * r / seg)); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + 0.5) / n), [x, , z] = ringPt(a, r); K.add(x, y, z, Math.abs(a1 - a0) * D2 * (r + w / 2) / n - 0.008, h - 0.004 * hh(i * 3.1 + r), w, pick(tones, hh(i * 2.7 + r * 5 + a0)), a * D2); } };
    for (const q of [R.ring.left, R.ring.right]) { const d = Math.sign(q[1] - q[0]), inn = [q[0] + d * 2, q[1] - d * 2]; arc(inn, 2.25, 0.3, 0, 0.2, BASE, 0.3); arc(q, 2.26, 0.34, 0.2, 0.06, CEDAR, 0.6); arc(q, 2.64, 0.4, 0, 0.2, BASE, 0.34); arc(inn, 2.72, 0.24, 0.2, 0.22, LITE, 0.3); arc(q, 2.7, 0.32, 0.42, 0.06, CEDAR, 0.6); }
    SEAT_A.forEach((a, i) => { const [x, , z] = ringPt(a, 2.26), b = ringPt(a, 2.02); K.add(x, 0.26, z, 0.36, 0.045, 0.28, [WINE[0], '#a8782a', '#51617f'][i % 3], a * D2); K.add(x, 0.3, z, 0.26, 0.015, 0.18, CREAM, a * D2); blob(b[0], b[2], 0.9, 0.6); });
    for (const a of [238, 268, 284, 120, 88]) { const [x, , z] = ringPt(a, 2.72); for (let j = 0; j < 3; j++) K.add(x, 0.48 + (j > 1 ? 0.05 : 0), z + (j - 0.5 - (j > 1 ? 1 : 0)) * 0.07, 0.3, 0.05, 0.05, j % 2 ? CREAM : PAPER, 0.3 + j * 0.2); }

    // ---- small things: brazier (front left), the scribe's low desk with scrolls (right), jars
    const gB = new THREE.Group(), gS = new THREE.Group(); grp.add(gB, gS); const KB = blockKit(gB, G, 0.2), KS = blockKit(gS, G, 0.26);
    const [bx0, , bz0] = R.brazier; for (const a of [-1, 1]) for (const b of [-1, 1]) KB.add(bx0 + a * 0.12, 0, bz0 + b * 0.12, 0.035, 0.22, 0.035, IRON); KB.add(bx0, 0.2, bz0, 0.36, 0.04, 0.36, '#3a2f26');
    for (const s of [-1, 1]) { KB.add(bx0 + s * 0.18, 0.2, bz0, 0.035, 0.12, 0.38, '#5a4630'); KB.add(bx0, 0.2, bz0 + s * 0.18, 0.38, 0.12, 0.035, '#5a4630'); } gB.add(blob(bx0, bz0, 0.8, 0.8));
    const coalM = new THREE.MeshBasicMaterial({ color: '#ff7a2a' }), coalD = lam('#3a1a10'); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), i % 3 ? coalM : coalD); m.position.set(bx0 + (hh(i * 3.1) - 0.5) * 0.27, G + 0.26 + 0.03 * hh(i), bz0 + (hh(i * 5.7) - 0.5) * 0.27); m.rotation.y = i; gB.add(m); }
    const [sx, , szz] = R.scribe; KS.add(sx, 0.24, szz, 0.6, 0.04, 0.36, CEDAR[2]); for (const a of [-1, 1]) for (const b of [-1, 1]) KS.add(sx + a * 0.25, 0, szz + b * 0.13, 0.05, 0.24, 0.05, CEDAR[3]);
    KS.add(sx - 0.06, 0.28, szz + 0.02, 0.26, 0.012, 0.2, CREAM); for (const s of [-1, 1]) KS.add(sx - 0.06 + s * 0.14, 0.28, szz + 0.02, 0.035, 0.035, 0.24, PAPER); for (let j = 0; j < 4; j++) KS.add(sx - 0.06, 0.2925, szz - 0.04 + j * 0.04, 0.18, 0.002, 0.008, '#4a3826');
    KS.add(sx + 0.2, 0.28, szz - 0.06, 0.06, 0.05, 0.06, '#33261c'); KS.add(sx + 0.2, 0.32, szz - 0.06, 0.01, 0.12, 0.01, '#b89a60', 0.4); gS.add(blob(sx, szz, 0.95, 0.7), blob(sx + 0.12, szz + 0.52, 0.6, 0.5));
    // scroll basket: woven courses, rolled scrolls lying in it with wine ties
    for (let j = 0; j < 4; j++) for (const e of [-1, 1]) { KS.add(sx + 0.12 + e * (0.15 + j * 0.006), j * 0.04, szz + 0.52, 0.03, 0.038, 0.28 + j * 0.012, j % 2 ? '#a98248' : '#8a6636'); KS.add(sx + 0.12, j * 0.04, szz + 0.52 + e * (0.13 + j * 0.006), 0.3 + j * 0.012, 0.038, 0.03, j % 2 ? '#8a6636' : '#a98248'); } KS.add(sx + 0.12, 0.02, szz + 0.52, 0.28, 0.08, 0.24, '#3a2a1a');
    for (const [ox, oy, oz, ry] of [[-0.02, 0.1, -0.075, 0.08], [0.01, 0.1, 0, -0.1], [0, 0.1, 0.075, 0.05], [-0.01, 0.15, -0.035, 0.22], [0.02, 0.15, 0.045, -0.18]]) { KS.add(sx + 0.12 + ox, oy, szz + 0.52 + oz, 0.3, 0.055, 0.055, '#eadfbd', ry); KS.add(sx + 0.12 + ox, oy - 0.002, szz + 0.52 + oz, 0.03, 0.06, 0.06, WINE[2], ry); }
    for (const [x, z, s, c] of [[-3.15, -2.95, 1.7, '#9a5430'], [-2.1, -3.1, 1.25, '#a8623a'], [3.2, -2.95, 1.6, '#9a5430'], [2.1, -3.12, 1.3, '#b0683a'], [3.3, -2.3, 1.1, '#a8623a'], [-3.3, 2.0, 1.5, '#9a5430'], [3.3, 2.1, 1.4, '#a8623a']]) { lathe(JAR, c, x, 0, z, s); blob(x, z, 0.5 * s, 0.5 * s); }

    // ---- fire: voxel flames on iron wall brackets, in the brazier and in two hanging bowls
    const FM = ['#ffe08a', '#ffb02c', '#ff7d14', '#e24a10'].map((c) => new THREE.MeshBasicMaterial({ color: c, fog: false })), fires = [];
    const FLAME = [[0, 0.11, 2, 0, 0, 0.08], [0.05, 0.16, 2, 0, 0, 0.1], [0.13, 0.17, 2, 0.006, 0, 0.1], [0.21, 0.135, 2, -0.004, 0, 0.09], [0.28, 0.1, 2, 0.006, 0, 0.08], [0.34, 0.068, 3, 0.012, 0, 0.08], [0.4, 0.038, 3, 0.014, 0, 0.075], [0.04, 0.1, 1, 0, 0.045, 0.1], [0.1, 0.085, 0, 0.004, 0.055, 0.1], [0.17, 0.062, 1, -0.004, 0.052, 0.1], [0.11, 0.05, 3, 0.088, 0, 0.11], [0.17, 0.045, 3, -0.086, 0.01, 0.12]];   // [height, width, tone, dx, dz, tall]
    const fire = (x, y, z, s, halo = null) => { const cubes = FLAME.map(([, , c]) => { const m = new THREE.Mesh(geo, FM[c]); grp.add(m); return m; }), sp = add(new THREE.Sprite(sprM('#ffa552', 0.6)), 3); sp.position.set(x, G + y + 0.16 * s, z - 0.02); fires.push({ x, y, z, s, cubes, sp, halo }); };
    const torch = (x, y, z, nx, nz, onWall) => { const ry = Math.atan2(nx, nz), tx = x + nx * 0.17, tz = z + nz * 0.17; K.add(x + nx * 0.03, y - 0.2, z + nz * 0.03, 0.12, 0.24, 0.05, IRON, ry); K.add(x + nx * 0.1, y - 0.14, z + nz * 0.1, 0.035, 0.035, 0.16, IRON, ry);
      for (let j = 0; j < 5; j++) K.add(tx - nx * 0.012 * (4 - j), y - 0.36 + j * 0.09, tz - nz * 0.012 * (4 - j), j > 3 ? 0.105 : 0.055, 0.09, j > 3 ? 0.105 : 0.055, j > 3 ? IRON : CEDAR[j % 3]);
      fire(tx, y + 0.09, tz, 1, onWall ? plane(soft(gradT, '#ff9a48', 0.5), 2.3, 2.5, x + nx * 0.06, y + 0.22, z + nz * 0.06, 0, ry) : null); };
    torch(0.34, 1.62, B, 0, 1, true); torch(-2.55, 1.62, -2.41, 0, 1); torch(2.55, 1.62, -2.41, 0, 1); for (const s of [-1, 1]) { torch(s * X, 1.6, -0.25, -s, 0, true); torch(s * 2.91, 1.62, 0.95, -s, 0); }
    const BZ = fires.length; fire(bx0, 0.3, bz0, 0.75); for (const [x, z] of [[-2.0, -1.2], [2.0, -1.2]]) { for (let y = 2.22; y < H - 0.2; y += 0.1) K.add(x, y, z, 0.022, 0.065, 0.022, IRON); lathe(PAN, '#8a6a3a', x, 2.1, z, 1.3); fire(x, 2.18, z, 0.5); }
    const pools = [plane(soft(gradT, '#ffae60', 0.3), 4.6, 3.6, 0, 0.011, -0.2, -Math.PI / 2), plane(soft(gradT, '#ff8a3c', 0.4), 1.7, 1.5, bx0, 0.017, bz0, -Math.PI / 2)];

    // ---- the door: stone frame, hinged plank leaf (hinge on the right, swings into the hall), light on the floor
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) K.add(D.x + s * (D.w / 2 + 0.07), j * D.h / 6, B + 0.02, j % 2 ? 0.16 : 0.22, D.h / 6 - 0.006, 0.3, LITE[(j + (s > 0 ? 1 : 0)) % 4]);
    for (let i = 0; i < 3; i++) K.add(x0 - 0.16 + (i + 0.5) * (D.w + 0.32) / 3, D.h, B + 0.03, (D.w + 0.32) / 3 - 0.006, 0.22, 0.32, LITE[(i * 2 + 2) % 4]); K.add(D.x, D.h + 0.22, B + 0.05, D.w + 0.5, 0.07, 0.36, LITE[2]); K.add(D.x, 0, B - 0.02, D.w + 0.1, 0.03, 0.34, LITE[3]);
    const leaf = new THREE.Group(); leaf.position.set(x1 - 0.01, G, B + 0.1); grp.add(leaf); const lm = (c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.2 }), LC = ['#7a5232', '#6a4428', '#835a38', '#704a2c'].map(lm), LI = lm('#33291f'), LG = lm('#b08a40'), LW = D.w - 0.02;
    const lb = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(geo, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; leaf.add(o); };
    for (let i = 0; i < 5; i++) lb(LC[i % 4], -(i + 0.5) * LW / 5, 0.035, 0, LW / 5 - 0.008, D.h - 0.05, 0.055 + 0.008 * (i % 2));
    for (const s of [-1, 1]) { for (const y of [0.28, 0.9, 1.5]) { lb(LI, -LW / 2, y, s * 0.034, LW - 0.04, 0.07, 0.016); for (let i = 0; i < 5; i++) lb(LG, -(i + 0.5) * LW / 5, y + 0.02, s * 0.045, 0.03, 0.03, 0.014); } lb(LG, -LW + 0.1, 0.8, s * 0.05, 0.05, 0.05, 0.03); lb(LG, -LW + 0.1, 0.7, s * 0.06, 0.1, 0.1, 0.014); }
    // path of light: a strip from the opening to the far side of the circle, redrawn for the width of the gap
    const pathT = canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, e = 0.06 + 0.2 * v, u = x / w, a = Math.min(1, u / e, (1 - u) / e), b = Math.min(1, (1 - v) / 0.18), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a * a * (3 - 2 * a) * b * b * (3 - 2 * b) * (1 - 0.5 * v); } c.putImageData(im, 0, 0); });   // canvas top (v 1) = the door, bottom = the circle
    const NS = 12, pathG = new THREE.BufferGeometry(), pp = new Float32Array((NS + 1) * 6), uv = new Float32Array((NS + 1) * 4), idx = []; for (let i = 0; i <= NS; i++) { uv.set([0, i / NS, 1, i / NS], i * 4); if (i < NS) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    pathG.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pathG.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); pathG.setIndex(idx);
    const path = add(new THREE.Mesh(pathG, soft(pathT, '#8fb0ff', 0.6)), 2); path.frustumCulled = false; const doorGlow = add(new THREE.Sprite(sprM('#86a8ff', 0.4)), 3); doorGlow.position.set(D.x - 0.05, G + 0.95, B + 0.2);

    // ---- beyond the door: a moonlit court (paving, low wall, cypresses, roofs with lit windows, a lamp on a post), moon and stars on a night dome
    const NP = ['#4a5f9a', '#42558c', '#5269a6', '#3b4d80'], NW = ['#2b3966', '#25325a', '#324273'], NL = ['#1d3040', '#233a48', '#182834'], PO = '#33261c', [lx, lz] = [1.7, -5.5];
    N.floor(-3, 9, -9.4, B - 0.2, NP, { bs: 0.5, y: -0.01, seed: 5 }); N.wall('z', -9.5, -3, 10, 0, 1.0, NW, { bw: 0.5, bh: 0.25, t: 0.3 }); for (let x = -2.8, i = 0; x < 10; x += 0.5, i++) if (i % 2) N.add(x, 1.0, -9.5, 0.5, 0.2, 0.3, NW[2]);
    const litM = new THREE.MeshBasicMaterial({ color: '#d98430', fog: false }), lit = (x, y, z, w, h) => { const o = new THREE.Mesh(geo, litM); o.scale.set(w, h, 0.05); o.position.set(x, G + y, z); grp.add(o); };
    for (let i = 0, x = -5; x < 14; i++) { const w = 1.5 + 1.2 * hh(i * 3.1), h = 1.6 + 1.5 * hh(i * 5.3), z = -12.5 - 2 * hh(i * 2.2); N.add(x + w / 2, 0, z, w, h, 1.6, NW[i % 3]); N.add(x + w / 2, h, z, w + 0.14, 0.14, 1.74, NP[1]); for (let j = 0; j < 2; j++) if (hh(i * 2.9 + j) < 0.6) lit(x + w * (0.3 + 0.4 * j), h - 0.55, z + 0.82, 0.16, 0.26); x += w + 0.1; }
    for (const [tx, tz, th] of [[3.15, -8.3, 3.4], [0.5, -8.6, 2.8], [5.6, -8, 3.8]]) for (let i = 0; i < th / 0.24; i++) { const k = 1 - i / (th / 0.24), w = 0.12 + 0.62 * Math.sin(Math.min(1, k * 1.6) * 1.5); N.add(tx + 0.03 * (hh(i) - 0.5), 0.2 + i * 0.24, tz, w, 0.24, w, NL[i % 3]); }
    N.add(lx, 0, lz, 0.22, 0.1, 0.22, NW[0]); N.add(lx, 0.1, lz, 0.06, 0.85, 0.06, PO); N.add(lx, 0.95, lz, 0.2, 0.03, 0.2, PO); N.add(lx, 1.17, lz, 0.2, 0.04, 0.2, PO); for (const a of [-1, 1]) for (const b of [-1, 1]) N.add(lx + a * 0.08, 0.98, lz + b * 0.08, 0.02, 0.19, 0.02, PO);
    const lampC = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd488', fog: false })); lampC.scale.set(0.09, 0.14, 0.09); lampC.position.set(lx, G + 1.06, lz); grp.add(lampC); const lampS = add(new THREE.Sprite(sprM('#ffa552', 0.7)), 3); lampS.position.set(lx, G + 1.06, lz + 0.12); const lampF = plane(soft(gradT, '#ffa04a', 0.5), 2.6, 2.2, lx, 0.01, lz + 0.1, -Math.PI / 2);
    const moon = add(new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: '#f4efd8', fog: false })), -2); moon.position.set(5.5, G + 4.1, -20); const moonS = add(new THREE.Sprite(sprM('#a8c0ff', 0.75)), -1); moonS.scale.set(6, 6, 1); moonS.position.set(5.5, G + 4.1, -19.9);
    const skyT = canvasTex(4096, 2048, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#070b22'], [0.3, '#142258'], [0.44, '#2c438c'], [0.5, '#4a64ac'], [0.54, '#1a2038'], [1, '#0c0e1a']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const s = hh(i * 3.7) < 0.15 ? 5 : 3; c.fillStyle = `rgba(235,240,255,${0.5 + 0.5 * hh(i * 1.9)})`; c.fillRect(Math.floor(hh(i * 7.3) * w), Math.floor(hh(i * 5.1) * 952), s, s); } });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(58, 40, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })); dome.position.set(0, G, 0); add(dome, -3);
    plane(soft(edgeT, '#0c0604', 0.55, false), 2 * X, 2.1, 0, 0.0095, 1.7, -Math.PI / 2);   // the torchlight falls off toward the lens
    // soft contact shade where the floor meets the walls and under the ceiling
    plane(shadeM, 2 * X, 0.7, 0, 0.011, B + 0.35, -Math.PI / 2).scale.y = -1; plane(shadeM, 2 * X, 1.5, 0, H - 0.75, B + 0.055).scale.y = -1;
    for (const s of [-1, 1]) { plane(shadeM, F - B, 0.7, s * (X - 0.35), 0.011, (B + F) / 2, -Math.PI / 2, 0, s * Math.PI / 2); plane(shadeM, F - B, 1.5, s * (X - 0.055), H - 0.75, (B + F) / 2, 0, -s * Math.PI / 2).scale.y = -1; }
    // dust in the light path and sparks over the fires
    const NM = 46, inst = (m, n) => { const o = new THREE.InstancedMesh(geo, m, n); o.frustumCulled = false; return add(o, 3); };
    const motes = inst(new THREE.MeshBasicMaterial({ color: '#b8ccff', transparent: true, opacity: 0.4, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NM), sparks = inst(new THREE.MeshBasicMaterial({ color: '#ffb04a', fog: false }), fires.length * 3);
    K.done(); N.done(); KB.done(); KS.done(); const bz = fires[BZ]; gB.add(...bz.cubes, bz.sp, pools[1]);

    const L = { mid: light('#ffbe84', 0, 2.3, 1.1), back: light('#ffa860', 0.34, 1.75, B + 0.75), dais: light('#ffb878', dx, 2.0, -1.9), left: light('#ff9c50', -2.7, 1.7, -0.9), right: light('#ff9c50', 2.7, 1.7, -0.9),
      coal: light('#ff8438', bx0, 0.6, bz0 + 0.1), door: light('#7c9cff', D.x - 0.1, 1.1, B + 0.55), court: light('#86a4ff', 2.2, 2.6, -6.6), front: light('#ffd2a0', 0, 1.5, 4.6) };
    const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), COOL = new THREE.Color('#5f8dff'), WARM = new THREE.Color('#ffc47a'), pc = new THREE.Color();
    return { frame(k2, n, M, t = 0) {
      const open = clamp01(M.door ?? 1), warm = clamp01(M.doorGlow ?? 0), tl = clamp01(M.torch ?? 1), fz = clamp01(M.freeze ?? 0), tf = M.freezeAt ?? 0, lv = 0.12 + 0.88 * tl;
      const S = (fn) => (fz <= 0 ? fn(t) : fz >= 1 ? fn(tf) : lerp(fn(t), fn(tf), fz));   // live motion blended to its held pose
      const bOn = (M.brazier ?? 1) > 0.5; gB.visible = bOn; gS.visible = (M.scribe ?? 1) > 0.5; for (const q of [K, KB, KS]) q.glow(0.5 + 0.3 * tl);
      fires.forEach(({ x, y, z, s, cubes, sp, halo }, i) => { const sc = s * (0.5 + 0.5 * tl), fl = S((T) => 0.9 + 0.1 * Math.sin(T * 9.3 + i * 2.1) * Math.sin(T * 5.7 + i));
        cubes.forEach((m, j) => { const [u, w0, , ux, uz, h0] = FLAME[j], w = w0 * sc, ox = S((T) => Math.sin(T * 6.1 + i * 1.7 - u * 14)) * u * 0.16, oz = S((T) => Math.sin(T * 4.9 + i * 2.9 - u * 11)) * u * 0.12, g = S((T) => 1 + 0.12 * Math.sin(T * 8.7 + i * 1.9));
          m.scale.set(w, h0 * 1.12 * sc * g, w); m.position.set(x + (ox + ux) * sc, G + y + u * sc * g * 0.95, z + (oz + uz) * sc); });
        sp.scale.setScalar(1.25 * s * (0.7 + 0.3 * tl) * fl); sp.material.opacity = 0.4 * (0.35 + 0.65 * tl) * fl; if (halo) halo.material.opacity = 0.5 * lv * fl;
        for (let j = 0; j < 3; j++) { const u = ((fz > 0.5 ? tf : t) / 1.5 + hh(i * 3.1 + j * 7.7)) % 1; v1.set(x + 0.07 * Math.sin(u * 5 + i + j * 2), G + y + (0.2 + u * 0.5) * s, z + 0.05 * Math.cos(u * 4 + j)); sparks.setMatrixAt(i * 3 + j, M4.compose(v1, q0, v2.setScalar(tl > 0.05 && (bOn || i !== BZ) ? (1 - u) * sc * 0.016 : 0))); } });
      sparks.instanceMatrix.needsUpdate = true;
      const f1 = S((T) => 0.95 + 0.05 * Math.sin(T * 7.1) * Math.sin(T * 3.3 + 1)), f2 = S((T) => 0.95 + 0.05 * Math.sin(T * 6.3 + 2) * Math.sin(T * 4.1));
      L.mid.intensity = 2.7 * k2 * lv * f1; L.back.intensity = 1.5 * k2 * lv * f2; L.dais.intensity = 2.4 * k2 * lv * f2; L.left.intensity = 2.3 * k2 * lv * f1; L.right.intensity = 2.3 * k2 * lv * f2; L.coal.intensity = bOn ? 0.8 * k2 * lv * f1 : 0; L.front.intensity = 1.1 * k2 * (0.35 + 0.65 * tl);
      pools[0].material.opacity = 0.26 * lv * f1; pools[1].material.opacity = 0.42 * lv * f2; coalM.color.set('#ff7a2a').multiplyScalar(0.45 + 0.55 * tl);
      // door: the hinge is on the right, so the gap and its light start as a sliver along the left jamb
      leaf.rotation.y = open * 1.83; const gap = clamp01(1 - Math.cos(Math.min(open * 1.83, Math.PI / 2))), gl = gap > 0.001 ? 0.25 + 0.75 * gap : 0; pc.copy(COOL).lerp(WARM, warm * 0.8);
      const n0 = x0 + 0.02, n1 = n0 + (D.w - 0.04) * Math.max(gap, 0.02), f0x = cx - 0.62, f1x = f0x + 1.24 * Math.max(gap, 0.06);
      for (let i = 0; i <= NS; i++) { const v = i / NS, z = lerp(cz + 0.75, B + 0.02, v); pp.set([lerp(f0x, n0, v), G + 0.013, z, lerp(f1x, n1, v), G + 0.013, z], i * 6); } pathG.attributes.position.needsUpdate = true;
      path.visible = doorGlow.visible = gl > 0; path.material.color.copy(pc); path.material.opacity = (0.5 + 0.1 * warm) * gl; doorGlow.material.color.copy(pc); doorGlow.material.opacity = (0.15 + 0.16 * warm) * gl; doorGlow.scale.set(1.9, 2.7, 1);
      L.door.color.copy(pc); L.door.intensity = (2.6 + 1.6 * warm) * k2 * gl; L.court.intensity = 3.4 * k2; lampS.scale.setScalar(1.1 + 0.7 * warm); lampS.material.opacity = 0.6 + 0.3 * warm; lampF.material.opacity = 0.35 + 0.4 * warm;
      for (let i = 0; i < NM; i++) { const v = hh(i * 3.9); v1.set(lerp(cx, D.x, v) + (hh(i * 7.1) - 0.5) * 0.8 + S((T) => 0.06 * Math.sin(T * 0.5 + i)), G + 0.15 + 1.3 * hh(i * 5.3) + S((T) => 0.07 * Math.sin(T * 0.37 + i * 2.3)), lerp(cz, B + 0.1, v) + S((T) => 0.05 * Math.sin(T * 0.43 + i * 1.1)));
        motes.setMatrixAt(i, M4.compose(v1, q0, v2.setScalar((0.003 + 0.004 * hh(i)) * gl))); } motes.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeCouncilHall };
}
