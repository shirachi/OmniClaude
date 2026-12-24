// set-school.js: modern school built sets for the Fjällbacka adapter (set-fjallbacka.js ROOMS), 2026-12-12. Peer pressure, comparison, "everyone is ahead" shorts.
//   schoolHall: a locker corridor running away from the lens (az 0) to a big end window, seen from the wider entrance lobby the cameras stand in (9:16 frames are
//     only about 0.22 x distance wide, so the corridor is narrow and both locker banks close in behind the actors). Double-tier lockers both sides (one hero locker
//     open), notice board + bench, lit trophy case, classroom door (room 12), clerestory windows with sun shafts, school banner, ceiling light panels.
//   classroom: cutaway open toward the lens; whiteboard, high windows and teacher desk on the back wall, 4 x 3 student desks facing the board, three tall windows
//     with sun shafts (left wall), door + coat hooks + cubbies (right wall), star chart, bookshelf, projector, planet mobile, bunting, graded tests on the desks.
// Look (SET_QUALITY_BAR.md): walls, floors, ceilings, lockers and furniture are instanced blocks in 5 tones per material with small depth jitter away from the room,
//   Lambert + emissive own colour; canvas textures only for signs, boards, papers and the sky backdrops. Grounding shadows, light pools and shafts are painted quads.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (bx, wood, speck, canvasTex, shade, lam, basic, light), hh (hash 0..1) and jungleAir.
// This file imports nothing and touches no browser global at top level: perf modules import its constants in node for the bake.
// Both rooms are closed sets (ROOMS closed: true): moods use hour 23.5 so only the room's own lights count; key = daylight 1 (day) .. 0.5 (late warm afternoon).
export const GROUND = -0.8;
const G = GROUND;

/** School corridor (SPOTS_FJ.schoolHall), stage-local chibi metres, heights above ground. Corridor wall faces x -1.5..1.5 from the end wall z `back` (-6.5) to the
 *  mouth z `mouth` (1.25), where it opens into the entrance lobby (x -3.5..3.5, z 1.25..8); ceiling h 2.5 throughout.
 *  CAMERAS: keep the lens in the lobby (z > 1.6, |x| < 3.2) or in the corridor lane (|x| < 0.95). Orbiting HERE or any target with z >= -0.9: az -35..35 at
 *  dist 2.5..maxDist. Deeper targets (mid, far, doorway, sit): |at.x + dist * sin(az)| < 0.95 while the lens is still in the corridor.
 *  Locker banks [side, z0, z1] (side -1 = left wall, +1 = right wall): double-tier lockers lockerW wide, lockerD deep (door faces at |x| = x - lockerD = 1.2),
 *  lockerH tall on a 0.08 plinth. openLocker = [bank, unit]: its upper door stands open (hinge at the far edge); `locker` = standing spot before it (yaw -90 faces it).
 *  door = classroom door on the right wall [x, z0, z1, h] (closed leaf, lit vision pane); doorway = standing spot before it (yaw 90 faces it).
 *  trophy = lit trophy case recessed in the right wall [z0, z1, y0, y1]; trophySpot = standing spot before it (yaw 90 faces it).
 *  notice = cork notice board on the left wall [z0, z1, y0, y1] (HONOR ROLL list), bench below it [z0, z1], top benchH: sit = seat point (pose sit: 1, y: sitY, yaw 90).
 *  win = end-wall window [x0, x1, y0, y1]; banner = z of the hanging school banner (underside 1.84). spots: here (HERE), near (lobby), mid, far (by the window).
 *  Clear walking lane |x| < 0.9, z -6.0..1.25, and the whole lobby. */
export const SCHOOL_HALL = { x: 1.5, back: -6.5, mouth: 1.25, lobby: 3.5, front: 8, h: 2.5, lockerW: 0.3, lockerD: 0.3, lockerH: 1.3,
  banks: [[-1, -6.2, -3.8], [-1, -1.2, 0.9], [1, -6.2, -4.7], [1, -0.9, 0.9]], openLocker: [1, 1], locker: [-0.75, G, -0.75],
  door: [1.5, -4.25, -3.25, 1.5], doorway: [0.85, G, -3.75], trophy: [-2.75, -1.25, 0.5, 1.75], trophySpot: [0.85, G, -2.0],
  notice: [-3.5, -1.75, 0.8, 1.6], bench: [-3.45, -1.8], benchH: 0.24, sit: [-1.24, G, -2.6], sitY: 0.16,
  win: [-1.0, 1.0, 0.5, 2.0], banner: -0.5, maxDist: 4.6, spots: { here: [0, G, 0], near: [0.4, G, 2.0], mid: [-0.3, G, -2.6], far: [0.2, G, -5.3] } };

/** Classroom (SPOTS_FJ.classroom), stage-local chibi metres, heights above ground. Room x -2.75..2.75, back wall z -3.0, ceiling 2.5, walls run on to z 8
 *  (eye or low camera; orbit az -35..35 at dist <= maxDist around a point with |x| < 0.1, or keep |at.x + dist * sin(az)| < 2.6).
 *  board = whiteboard on the back wall [x0, x1, y0, y1]; teacher = standing spot before it (faces the lens, yaw 0). teacherDesk [x0, x1, z0, z1] top teacherH (back-left).
 *  Student desks: centres desks[i] = [x, z] (cols x -1.65 / -0.6 / 0.6 / 1.65, rows z -1.1 / 0 / 1.1; i = row * 4 + col, row 0 is nearest the board), top deskH,
 *  deskW x deskD; centre aisle |x| < 0.28. seats[i] = seat point of desk i (chair behind it, seat seatH): pose sit: 1, y: sitY, yaw 180 faces the board (back to the
 *  lens); yaw 0 = turned round to the lens. hero = seat index of the desk with the red "D" test, in the window column (neighbours show A+ / A).
 *  wins = left-wall windows [[z centre, half width]] (sill winY[0], top winY[1]); hiWins = back-wall high windows [[x0, x1]] (y hiY);
 *  door = right-wall door [x, z0, z1, h]; cubbies = right-wall cubby run [z0, z1]; aisle = standing spots in the centre aisle per row; standBack = behind the last row. */
const COLS = [-1.65, -0.6, 0.6, 1.65], ROWS = [-1.1, 0, 1.1];
export const CLASSROOM = { x: 2.75, back: -3.0, front: 8, h: 2.5, board: [-1.3, 1.3, 0.7, 1.6], teacher: [0.3, G, -2.45], teacherDesk: [-2.55, -1.45, -2.65, -2.1], teacherH: 0.44,
  deskH: 0.42, deskW: 0.6, deskD: 0.42, seatH: 0.24, sitY: 0.16, desks: ROWS.flatMap((z) => COLS.map((x) => [x, z])), seats: ROWS.flatMap((z) => COLS.map((x) => [x, G, z + 0.42])), hero: 4,
  wins: [[-1.875, 0.625], [-0.125, 0.625], [1.625, 0.625]], winY: [0.75, 2.0], hiWins: [[-2.0, -1.0], [-0.5, 0.5], [1.0, 2.0]], hiY: [1.75, 2.25],
  door: [2.75, -2.75, -1.75, 1.5], cubbies: [0.2, 2.6], aisle: ROWS.map((z) => [0, G, z + 0.2]), standBack: [0, G, 2.3], maxDist: 4.6 };

/** moods (closed sets): key = daylight 1 .. 0.5 (low amber sun: stronger shafts and floor patches, cool fill); fog = window-haze colour; card = card light colour */
export const SCHOOL_MOODS = {
  day:       { gain: '#f8f9fd', lift: '#020304', sat: 1.12, exposure: 1.02, vig: 0.28, hour: 23.5, fjGain: '#f6f8ff', fjExposure: 1.0, card: [1.0, 0.98, 0.94], fog: '#dfe8f2', key: 1 },    // bright school morning: cool daylight through the windows, warm room light
  afternoon: { gain: '#fff1e0', lift: '#05040a', sat: 1.08, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#fff0dc', fjExposure: 1.0, card: [1.0, 0.93, 0.82], fog: '#f0cf9c', key: 0.5 },  // last period: low amber sun, blue shade
};

export function schoolSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
  const TONES = [0.79, 0.9, 1, 1.08, 1.16], tcache = {}, tc = new THREE.Color();
  /** tone i (0..4) of a material colour; tj = hashed tone */
  const tone = (hex, i) => (tcache[hex] ??= TONES.map((k) => '#' + tc.set(hex).multiplyScalar(k).getHexString()))[i];
  const tj = (hex, s) => tone(hex, Math.floor(hh(s) * 5) % 5);
  const txt = (c, s, x, y, px, color, align = 'center', w = 'bold') => { c.font = `${w} ${px}px sans-serif`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const TX = {};   // small shared canvases (one each for both rooms)
  function textures(canvasTex) {
    if (TX.soft) return;
    TX.soft = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    TX.rect = canvasTex(64, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,.12)'; const m = 1 + i * 2; c.fillRect(m, m, w - 2 * m, h - 2 * m); } });
    TX.shaft = canvasTex(128, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-in'; const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, w, h); });
    TX.pane = canvasTex(128, 128, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = g; for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) c.fillRect(4 + i * 42, 4 + k * 62, 36, 56); });
    TX.haze = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const clouds = (c, w, y0, y1, n, seed) => { for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; const x = hh(i * 3.3 + seed) * w, y = y0 + hh(i * 5.1 + seed) * (y1 - y0); for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + j * 16, y + (j % 2) * 5, 12 + 8 * hh(i + j + seed), 0, 7); c.fill(); } } };
    TX.sky = canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6aaee8'); g.addColorStop(0.62, '#cfe6f8'); g.addColorStop(1, '#eef6fb'); c.fillStyle = g; c.fillRect(0, 0, w, h); clouds(c, w, 20, 110, 7, 1);
      c.fillStyle = '#b97a5e'; c.fillRect(w * 0.3, h * 0.6, w * 0.34, h * 0.2); c.fillStyle = '#8f5440'; c.fillRect(w * 0.3, h * 0.585, w * 0.34, 6);   // far school wing
      for (let x = w * 0.32; x < w * 0.62; x += 22) for (const y of [h * 0.64, h * 0.72]) { c.fillStyle = '#e4eef5'; c.fillRect(x, y, 13, 11); }
      for (let i = 0; i < 18; i++) { const x = hh(i * 7.7) * w, r = 16 + 18 * hh(i * 2.2); c.fillStyle = ['#5f8f3e', '#4d7d34', '#77a24a'][i % 3]; c.beginPath(); c.arc(x, h * 0.82 - r * 0.5, r, 0, 7); c.fill(); }
      c.fillStyle = '#74a84c'; c.fillRect(0, h * 0.82, w, h * 0.18); });
    TX.skyHi = canvasTex(512, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#74b4ea'); g.addColorStop(1, '#c4e0f6'); c.fillStyle = g; c.fillRect(0, 0, w, h); clouds(c, w, 14, 50, 9, 4); });
    TX.clock = canvasTex(128, 128, (c) => { c.fillStyle = '#f8f8f4'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = '#2a2d33'; c.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#2a2d33'; c.fillRect(64 + Math.cos(a) * 48 - 3, 64 + Math.sin(a) * 48 - 3, 6, 6); }
      c.strokeStyle = '#1a1c20'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(90, 50); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(58, 18); c.stroke(); c.strokeStyle = '#c8322a'; c.lineWidth = 2; c.beginPath(); c.moveTo(64, 64); c.lineTo(94, 96); c.stroke(); });
  }
  /** per-room kit: voxel batches (one instanced mesh per tone, Lambert + emissive own colour), jittered block surfaces, painted light / shadow quads, glow sprites */
  function kit(grp, T) {
    textures(T.canvasTex);
    const o3 = new THREE.Object3D(), geo = new THREE.BoxGeometry(1, 1, 1), sunQ = [], cDay = new THREE.Color('#fff1cf'), cAft = new THREE.Color('#ffae55');
    /** boxes [x0, x1, y0, y1, z0, z1] (heights above ground) collected per colour; j() picks a hashed tone of the colour */
    function batch(em = 0.3) { const by = new Map();
      const V = { add(c, x0, x1, y0, y1, z0, z1) { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x0, x1, y0, y1, z0, z1]); }, j(c, s, ...b) { V.add(tj(c, s), ...b); },
        done() { for (const [c, L] of by) { const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: em }), L.length);
          L.forEach(([x0, x1, y0, y1, z0, z1], i) => { o3.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o3.scale.set(Math.max(1e-3, Math.abs(x1 - x0)), Math.max(1e-3, Math.abs(y1 - y0)), Math.max(1e-3, Math.abs(z1 - z0))); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
          im.instanceMatrix.needsUpdate = true; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; grp.add(im); } by.clear(); } };
      return V; }
    /** jittered block surface: ax 'x' = wall at x = p (u = z, v = y), 'z' = wall at z = p (u = x, v = y), 'y' = slab at height p (u = x, v = z).
     *  out = +1 / -1: the side the blocks lie on (their faces recede 0..jit that way, never into the room). colour(u, v, i, k) = material colour, skip(u, v) = hole. */
    function surf(V, ax, p, out, u0, u1, v0, v1, bu, bv, colour, seed, skip, th = 0.2, jit = 0.03) {
      const nu = Math.max(1, Math.round((u1 - u0) / bu)), nv = Math.max(1, Math.round((v1 - v0) / bv)), su = (u1 - u0) / nu, sv = (v1 - v0) / nv;
      for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const a = u0 + i * su, b = v0 + k * sv; if (skip && skip(a + su / 2, b + sv / 2)) continue;
        const d = jit * hh(i * 3.71 + k * 9.13 + seed * 1.3), f = p + out * d, e = p + out * (th + d), c = tj(colour(a + su / 2, b + sv / 2, i, k), i * 12.9898 + k * 78.233 + seed);
        if (ax === 'x') V.add(c, f, e, b, b + sv, a, a + su); else if (ax === 'z') V.add(c, a, a + su, b, b + sv, f, e); else V.add(c, a, a + su, f, e, b, b + sv); } }
    /** painted quad through 4 points [x, y above ground, z] (uv 00 10 11 01): additive light or soft dark shadow */
    function quad(pts, tex, color, opacity, add = true, order = 2) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y, z]) => [x, G + y, z]), 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.renderOrder = order; m.frustumCulled = false; grp.add(m); return m; }
    const flat = (x0, x1, z0, z1, y, tex, color, op, add = true, order = 2) => quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], tex, color, op, add, order);
    const shadow = (x0, x1, z0, z1, op = 0.3) => flat(x0, x1, z0, z1, 0.006, TX.rect, '#0a1220', op, false, 1);
    const pool = (x, z, rx, rz, color, op) => flat(x - rx, x + rx, z - rz, z + rz, 0.009, TX.soft, color, op);
    const glow = (x, y, z, s, color, op) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.soft, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); sp.position.set(x, G + y, z); sp.renderOrder = 3; grp.add(sp); return sp; };
    /** sun-driven quad: opacity day .. afternoon, colour white .. amber */
    const sun = (m, day, aft) => { sunQ.push([m, day, aft]); return m; };
    const mood = (w) => { for (const [m, a, b] of sunQ) { m.material.opacity = mix(a, b, w); m.material.color.copy(cDay).lerp(cAft, w); } };
    const ball = (x, y, z, r, c, em = 0.3) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: em })); m.position.set(x, G + y, z); grp.add(m); return m; };
    /** wall clock disc on the wall plane: face 'z' looks toward +z, 'x-' toward -x */
    const clock = (face, x, y, z, r = 0.14) => { const dk = T.lam('#2a2d33'), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 24), [dk, new THREE.MeshBasicMaterial({ map: TX.clock, color: '#d8d8d4' }), dk]);
      if (face === 'z') m.rotation.x = Math.PI / 2; else m.rotation.z = Math.PI / 2; m.position.set(x, G + y, z); grp.add(m); return m; };
    return { batch, surf, quad, flat, shadow, pool, glow, sun, mood, ball, clock };
  }
  /** backpack standing at height y, front toward (fx, fz) (one of them +-1, the other 0) */
  function backpack(V, x, z, c, fx, fz, y = 0) {
    const P = (col, a0, a1, y0, y1, d0, d1) => (fz ? V.add(col, x + a0, x + a1, y + y0, y + y1, z + fz * d0, z + fz * d1) : V.add(col, x + fx * d0, x + fx * d1, y + y0, y + y1, z + a0, z + a1));
    P(tone(c, 2), -0.1, 0.1, 0, 0.2, -0.06, 0.06); P(tone(c, 3), -0.085, 0.085, 0.2, 0.25, -0.05, 0.05); P(tone(c, 0), -0.07, 0.07, 0.03, 0.14, 0.06, 0.085); P('#e8e2d0', -0.07, 0.07, 0.14, 0.152, 0.06, 0.088);
    P(tone(c, 4), -0.02, 0.02, 0.25, 0.28, -0.015, 0.015); P(tone(c, 1), 0.1, 0.125, 0.02, 0.12, -0.03, 0.03); for (const q of [-0.06, 0.06]) P(tone(c, 0), q - 0.015, q + 0.015, 0.03, 0.22, -0.075, -0.06);
  }
  /** terracotta pot + voxel leaves */
  function plant(V, x, y, z, s, seed) {
    V.add('#b8683e', x - 0.05 * s, x + 0.05 * s, y, y + 0.09 * s, z - 0.05 * s, z + 0.05 * s);
    for (let i = 0; i < 10; i++) { const a = hh(i * 2.1 + seed) * 6.283, r = 0.06 * s * hh(i * 3.3 + seed), q = (0.03 + 0.018 * hh(i + seed)) * s, cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r, cy = y + (0.11 + 0.14 * hh(i * 5 + seed)) * s;
      V.add(tj('#5a9a44', i * 1.3 + seed), cx - q, cx + q, cy - q, cy + q, cz - q, cz + q); }
  }
  /** voxel tree outside a window: trunk to height h, leaf-block crown of radius r */
  function tree(V, x, z, h, r, seed) {
    V.add('#6a4a32', x - 0.07, x + 0.07, 0, h + r * 0.4, z - 0.07, z + 0.07);
    for (let i = 0; i < 46; i++) { const a = hh(i * 1.7 + seed) * 6.283, e = (hh(i * 2.9 + seed) - 0.35) * 1.6, d = r * Math.cbrt(hh(i * 4.3 + seed)), s = 0.11 + 0.05 * hh(i + seed);
      const cx = x + Math.cos(a) * Math.cos(e) * d, cy = h + r * 0.5 + Math.sin(e) * d * 0.8, cz = z + Math.sin(a) * Math.cos(e) * d; V.add(tj(['#5d9440', '#6fa64a', '#4c8236'][i % 3], i * 7.7 + seed), cx - s, cx + s, cy - s, cy + s, cz - s, cz + s); }
  }
  const WAIN = '#aebfc6', UP = '#d9dee0', NAVY = '#27477a', GOLD = '#e3a92f', STEEL = '#a9b1b9', DARK = '#2a323c', CEIL = '#cdd1ce', BAGS = ['#2a5a8c', '#2f8a7a', '#e3a92f', '#6a4a8a', '#c8553a', '#2a2d33'];
  const posterTex = (canvasTex, a, b, bg, fg) => canvasTex(128, 170, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(w / 2, h * 0.66, 34, 0, 7); c.fill(); txt(c, a, w / 2, 34, 24, fg); txt(c, b, w / 2, 64, 20, fg);
    c.fillStyle = fg; for (let i = 0; i < 3; i++) c.fillRect(22, 132 + i * 10, w - 44 - 20 * hh(i + a.length), 4); });

  // =============================================================================================================================
  function makeSchoolHall(grp) {
    const T = tools(grp), { canvasTex, bx, light } = T, R = SCHOOL_HALL, X = R.x, B = R.back, F = R.front, H = R.h, D = R.lockerD, LH = R.lockerH, W = R.lockerW, MZ = R.mouth, LX = R.lobby;
    const K = kit(grp, T), V = K.batch(0.3), VO = K.batch(0.85), VT = K.batch(0.6), LOCK = '#3f79ad', WOODC = '#b98a5c';
    // floor tiles (two cool greys, checker), navy guide stripes, ceiling tiles with recessed light panels, cross beams
    K.surf(V, 'y', 0, -1, -LX - 0.2, LX + 0.2, B - 0.2, F, 0.3, 0.3, (x, z, i, k) => ((i + k) % 2 ? '#8f9cac' : '#808e9f'), 11, null, 0.2, 0.016);
    { const emT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#27477a'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#e3a92f'; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.fill(); c.fillStyle = '#27477a'; c.beginPath(); c.arc(128, 128, 94, 0, 7); c.fill(); txt(c, 'H', 128, 124, 120, '#f2efe4'); txt(c, 'HAWKS', 128, 196, 26, '#e3a92f'); });
      K.flat(-0.62, 0.62, -0.1, 1.14, 0.013, emT, '#c8ccd2', 0.9, false, 1); }   // school crest inlaid in the floor at the corridor mouth
    for (const s of [-1, 1]) V.add(NAVY, s * 0.98 - 0.04, s * 0.98 + 0.04, 0, 0.012, B, MZ + 0.5);
    const PZ = [-5.5, -3.5, -1.5, 0.5, 2.5, 4.5, 6.5], panelM = new THREE.MeshBasicMaterial({ color: '#d6deee' });
    K.surf(V, 'y', H, 1, -LX, LX, B, F, 0.5, 0.5, () => CEIL, 12, (x, z) => Math.abs(x) < 0.5 && PZ.some((p) => Math.abs(z - p) < 0.5), 0.2, 0.02);
    for (const z of PZ) { bx(panelM, -0.47, 0.47, H + 0.012, H + 0.03, z - 0.47, z + 0.47); bx('#8f979f', -0.5, 0.5, H + 0.03, H + 0.06, z - 0.5, z + 0.5);
      for (const q of [-1, 1]) { V.add(STEEL, -0.5, 0.5, H, H + 0.03, z + q * 0.5, z + q * 0.47); V.add(STEEL, q * 0.5, q * 0.47, H, H + 0.03, z - 0.47, z + 0.47); } V.add(STEEL, -0.012, 0.012, H + 0.004, H + 0.03, z - 0.47, z + 0.47);
      K.pool(0, z, 1.1, 0.95, '#dce8ff', 0.07); K.glow(0, H - 0.03, z, 1.2, '#dce8ff', 0.1); }
    for (const z of [-4.5, -2.5, -0.5]) V.j(UP, z, -X, X, H - 0.16, H, z - 0.1, z + 0.1);
    V.j(UP, 5, -LX, LX, H - 0.3, H, MZ - 0.02, MZ + 0.2);
    // walls: cool wainscot, off-white above; holes for the clerestory windows (left), classroom door + trophy case (right), end window; lobby walls
    const wallC = (u, y) => (y < 1.0 ? WAIN : UP), CW = [[-5.75, -4.5], [-4.0, -2.75], [-2.25, -1.0], [-0.5, 0.75]], [, dz0, dz1, dh] = R.door, [tz0, tz1, ty0, ty1] = R.trophy, [wx0, wx1, wy0, wy1] = R.win;
    K.surf(V, 'x', -X, -1, B - 0.25, MZ, 0, H, 0.25, 0.25, wallC, 21, (z, y) => y > 1.75 && y < 2.25 && CW.some(([a, b]) => z > a && z < b));
    K.surf(V, 'x', X, 1, B - 0.25, MZ, 0, H, 0.25, 0.25, wallC, 22, (z, y) => (z > dz0 && z < dz1 && y < dh) || (z > tz0 && z < tz1 && y > ty0 && y < ty1));
    K.surf(V, 'z', B, -1, -X, X, 0, H, 0.25, 0.25, wallC, 23, (x, y) => x > wx0 && x < wx1 && y > wy0 && y < wy1);
    for (const s of [-1, 1]) { K.surf(V, 'z', MZ, -1, s < 0 ? -LX : X, s < 0 ? -X : LX, 0, H, 0.25, 0.25, wallC, 25 + s, null); K.surf(V, 'x', s * LX, s, MZ - 0.25, F, 0, H, 0.25, 0.25, wallC, 28 + s, null);
      V.j(UP, 90 + s, s * (X - 0.02), s * (X + 0.3), H - 0.05, H + 0.2, B - 0.3, MZ); V.j(UP, 93 + s, s * (LX - 0.02), s * (LX + 0.3), H - 0.05, H + 0.2, MZ - 0.3, F); V.j(UP, 96 + s, s * X, s * LX, H - 0.05, H + 0.2, MZ - 0.3, MZ + 0.02);   // cornice: closes the wall / ceiling joint
      V.add(NAVY, s * X, s * LX, 1.5, 1.56, MZ, MZ + 0.012); V.add(DARK, s * X, s * LX, 0, 0.07, MZ, MZ + 0.012); }
    const seg = (s, segs, y0, y1, c) => segs.forEach(([a, b]) => V.add(c, s * X, s * (X - 0.012), y0, y1, a, b));
    seg(-1, [[B, R.notice[0] - 0.06], [R.notice[1] + 0.06, MZ]], 1.5, 1.56, NAVY); seg(1, [[B, dz0 - 0.08], [dz1 + 0.08, tz0 - 0.05], [tz1 + 0.05, MZ]], 1.5, 1.56, NAVY);
    seg(-1, [[B, MZ]], 0, 0.07, DARK); seg(1, [[B, dz0 - 0.08], [dz1 + 0.08, MZ]], 0, 0.07, DARK); V.add(DARK, -X, X, 0, 0.07, B, B + 0.012); V.j(UP, 99, -X, X, H - 0.05, H + 0.2, B - 0.3, B + 0.02);
    // end window: steel frame (straddles the hole edge), mullions, sill; outside: grass, hedge, two voxel trees, painted sky + far school wing
    const fr = (x0, x1, y0, y1) => V.add(STEEL, x0, x1, y0, y1, B - 0.24, B + 0.03);
    fr(wx0 - 0.03, wx1 + 0.03, wy0 - 0.03, wy0 + 0.03); fr(wx0 - 0.03, wx1 + 0.03, wy1 - 0.03, wy1 + 0.03); fr(wx0 - 0.03, wx0 + 0.03, wy0, wy1); fr(wx1 - 0.03, wx1 + 0.03, wy0, wy1);
    for (const x of [-0.34, 0.34]) V.add('#7d8791', x - 0.025, x + 0.025, wy0, wy1, B - 0.14, B - 0.09); V.add('#7d8791', wx0, wx1, 1.48, 1.52, B - 0.14, B - 0.09);
    V.add('#c9cfd6', wx0 - 0.08, wx1 + 0.08, wy0 - 0.08, wy0 - 0.03, B, B + 0.14);
    K.surf(VO, 'y', -0.04, -1, -4, 4, B - 3.3, B - 0.2, 0.25, 0.25, () => '#6f9a48', 31, null, 0.2, 0.03);
    for (let x = -1.8; x < 1.8; x += 0.2) VO.j('#4f8238', x * 7.1, x, x + 0.2, 0, 0.62 + 0.12 * hh(x * 3.3), B - 0.8, B - 0.55);
    tree(VO, -0.45, B - 1.5, 1.0, 0.62, 3); tree(VO, 0.8, B - 2.3, 0.8, 0.5, 7);
    const sky = bx(new THREE.MeshBasicMaterial({ map: TX.sky, fog: false }), -5, 5, -0.4, 4.2, B - 3.4, B - 3.35);
    const exitT = canvasTex(128, 48, (c, w, h) => { c.fillStyle = '#167a3e'; c.fillRect(0, 0, w, h); txt(c, 'EXIT', w / 2, h / 2 + 2, 34, '#f2fff4'); });
    bx(new THREE.MeshBasicMaterial({ map: exitT, color: '#d8d8d8' }), -0.25, 0.25, 2.14, 2.32, B, B + 0.05); K.glow(0, 2.23, B + 0.1, 0.7, '#5fe08a', 0.22);
    // clerestory windows above the left lockers: one set-back sky strip behind all of them, steel frames, sun shafts across the corridor + floor patches
    const skyHi = bx(new THREE.MeshBasicMaterial({ map: TX.skyHi, fog: false }), -X - 0.5, -X - 0.48, 1.4, 3.3, B - 0.6, MZ + 0.8);
    for (const [a, b] of CW) { V.add(STEEL, -X - 0.24, -X + 0.03, 1.72, 1.78, a - 0.03, b + 0.03); V.add(STEEL, -X - 0.24, -X + 0.03, 2.22, 2.28, a - 0.03, b + 0.03);
      for (const z of [a, b]) V.add(STEEL, -X - 0.24, -X + 0.03, 1.78, 2.22, z - 0.03, z + 0.03); V.add('#7d8791', -X - 0.14, -X - 0.09, 1.78, 2.22, (a + b) / 2 - 0.02, (a + b) / 2 + 0.02);
      for (const z of [a + 0.3, b - 0.3]) K.sun(K.quad([[-X, 1.75, z], [0.25, 0, z], [0.75, 0, z], [-X, 2.25, z]], TX.shaft, '#ffffff', 0), 0.04, 0.2);
      K.sun(K.flat(0.18, 0.82, a + 0.04, b - 0.04, 0.01, TX.pane, '#ffffff', 0), 0.42, 0.6); }
    // lockers: dark carcass, tone-jittered doors in two tiers (vents, number plate, latch, dial, stickers), plinth, steel cap, things left on top
    const [ob, ou] = R.openLocker; let open = null;
    R.banks.forEach(([s, z0, z1], bi) => { const n = Math.round((z1 - z0) / W), wx = (d) => s * (X - d), topY = LH + 0.11;
      V.add('#3a424c', wx(0), wx(D - 0.02), 0, 0.08, z0, z1); V.add('#232b35', wx(0), wx(D - 0.03), 0.08, LH + 0.08, z0, z1); V.j(STEEL, bi, wx(0), wx(D + 0.012), LH + 0.08, topY, z0 - 0.01, z1 + 0.01);
      for (const z of [z0, z1]) V.add(tone(LOCK, 0), wx(0), wx(D), 0.08, LH + 0.08, z - 0.012, z + 0.012);
      for (let i = 0; i < n; i++) for (let t = 0; t < 2; t++) { const y0 = t ? 0.75 : 0.1, y1 = t ? LH + 0.06 : 0.73, u0 = z0 + i * W + 0.008, u1 = u0 + W - 0.016, sd = bi * 31 + i * 7.3 + t * 2.9, ym = (y0 + y1) / 2;
        if (bi === ob && i === ou && t === 1) { open = [s, wx, u0, u1, y0, y1, tj(LOCK, sd)]; continue; }
        V.j(LOCK, sd, wx(D - 0.03), wx(D + 0.012 * hh(sd * 1.7) - 0.012), y0, y1, u0, u1);
        for (let q = 0; q < 3; q++) V.add('#1f2a36', wx(D), wx(D + 0.005), y1 - 0.075 - q * 0.04, y1 - 0.06 - q * 0.04, u0 + 0.06, u1 - 0.06);
        V.add('#e9e4cf', wx(D), wx(D + 0.005), y1 - 0.25, y1 - 0.21, (u0 + u1) / 2 - 0.045, (u0 + u1) / 2 + 0.045);
        V.add('#d6dadf', wx(D), wx(D + 0.022), ym - 0.07, ym + 0.03, u1 - 0.06, u1 - 0.035); V.add('#20242a', wx(D), wx(D + 0.012), ym - 0.13, ym - 0.09, u1 - 0.068, u1 - 0.028);
        if (hh(sd * 5.3) < 0.16) { const pc = [GOLD, '#f4f1e6', '#f2a0b4', '#9ad0f0'][Math.floor(hh(sd) * 4) % 4], py = y0 + 0.08 + 0.1 * hh(sd * 2); V.add(pc, wx(D), wx(D + 0.004), py, py + 0.07 + 0.05 * hh(sd), u0 + 0.05, u0 + 0.14 + 0.04 * hh(sd * 3)); } }
      for (let i = 0; i < n; i += 2) { const r = hh(bi * 17 + i * 3.9), z = z0 + (i + 0.6) * W, xm = wx(D * 0.5);
        if (r < 0.22) V.j('#b9a680', i, xm - 0.1, xm + 0.1, topY, topY + 0.16, z - 0.12, z + 0.12);
        else if (r < 0.45) for (let q = 0; q < 3; q++) V.add(['#7a2e2a', '#2f4d6b', '#c9a03a'][q], xm - 0.09, xm + 0.08 - 0.02 * q, topY + q * 0.035, topY + (q + 1) * 0.035, z - 0.11 + 0.01 * q, z + 0.1);
        else if (r < 0.62) K.ball(xm, topY + 0.09, z, 0.09, '#d8743a'); else if (r < 0.8) plant(V, xm, topY, z, 1.2, i * 3 + bi); } });
    if (open) { const [s, wx, u0, u1, y0, y1, c] = open;
      V.add('#56616d', wx(0.02), wx(0.035), y0, y1, u0, u1); V.add('#7b858f', wx(0.03), wx(D - 0.02), 1.1, 1.115, u0, u1);   // lighter back, shelf
      V.add('#2f6d4e', wx(0.06), wx(D - 0.06), 1.115, 1.27, u0 + 0.03, u0 + 0.07); V.add(GOLD, wx(0.06), wx(D - 0.08), 1.115, 1.24, u0 + 0.08, u0 + 0.115); V.add('#b83d3d', wx(0.06), wx(D - 0.07), 1.115, 1.25, u0 + 0.125, u0 + 0.16);   // books
      V.add('#6a4a8a', wx(0.06), wx(D - 0.08), 0.78, 1.06, u0 + 0.05, u1 - 0.05); V.add('#f2f0e6', wx(0.035), wx(0.04), 0.9, 1.05, u1 - 0.1, u1 - 0.02);   // hoodie on the hook, timetable
      const dd = new THREE.Group(); dd.position.set(wx(D), G, u0); dd.rotation.y = -s * 1.8; grp.add(dd);   // hinge at the far edge, swung out into the corridor (inner face to the lens)
      const lm = (col) => new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.3 }), dw = u1 - u0, add = (col, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lm(col)); m.position.set(x, y, z); dd.add(m); };
      add(c, 0.016, y1 - y0, dw, 0, (y0 + y1) / 2, dw / 2); add('#f4f1e6', 0.004, 0.09, 0.08, s * 0.01, y1 - 0.14, dw * 0.45); add('#f2a0b4', 0.004, 0.06, 0.06, s * 0.01, y0 + 0.2, dw * 0.6); add('#cfe2ee', 0.004, 0.12, 0.1, s * 0.01, y0 + 0.36, dw * 0.45); }
    // notice board + bench + bins (left wall)
    const [nz0, nz1, ny0, ny1] = R.notice;
    const corkT = canvasTex(640, 256, (c, w, h) => { c.fillStyle = '#b98a56'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${hh(i) < 0.5 ? '120,80,40' : '240,200,150'},.35)`; c.fillRect(hh(i * 1.3) * w, hh(i * 2.9) * h, 2, 2); }
      const sheet = (x, y, sw, sh, bg, rot, draw) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-sw / 2 + 4, -sh / 2 + 4, sw, sh); c.fillStyle = bg; c.fillRect(-sw / 2, -sh / 2, sw, sh); draw(sw, sh); c.fillStyle = '#d0302a'; c.beginPath(); c.arc(0, -sh / 2 + 8, 5, 0, 7); c.fill(); c.restore(); };
      sheet(130, 128, 190, 220, '#fbfaf4', -0.03, (sw, sh) => { txt(c, 'HONOR ROLL', 0, -sh / 2 + 28, 24, '#1d3f7a'); c.fillStyle = '#e2b53a'; c.beginPath(); c.arc(sw / 2 - 22, -sh / 2 + 28, 10, 0, 7); c.fill();
        for (let i = 0; i < 8; i++) { c.fillStyle = i < 3 ? '#2a2d33' : '#7a7d84'; c.fillRect(-sw / 2 + 18, -sh / 2 + 56 + i * 20, 100 - 30 * hh(i), 6); c.fillRect(sw / 2 - 44, -sh / 2 + 56 + i * 20, 24, 6); } });
      sheet(320, 90, 150, 120, '#f6dc4a', 0.05, () => { txt(c, 'TRYOUTS', 0, -14, 26, '#222'); txt(c, 'FRIDAY 3PM', 0, 20, 18, '#222'); });
      sheet(310, 195, 130, 90, '#8fd0f0', -0.06, () => { txt(c, 'MATH CLUB', 0, 0, 20, '#123'); });
      sheet(470, 120, 150, 190, '#2f5f9e', 0.04, (sw, sh) => { txt(c, 'SPRING', 0, -sh / 2 + 40, 28, '#fff'); txt(c, 'FORMAL', 0, -sh / 2 + 74, 28, '#fff'); c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) c.fillRect(-sw / 2 + 20, 10 + i * 14, sw - 40 - 30 * hh(i), 5); });
      sheet(590, 170, 80, 120, '#fbfaf4', -0.08, () => { txt(c, 'A+', 0, -10, 40, '#c8322a'); }); });
    bx(new THREE.MeshLambertMaterial({ map: corkT, emissive: '#ffffff', emissiveMap: corkT, emissiveIntensity: 0.3 }), -X, -X + 0.03, ny0, ny1, nz0, nz1);
    for (const y of [ny0 - 0.04, ny1]) V.add(STEEL, -X, -X + 0.045, y, y + 0.04, nz0 - 0.04, nz1 + 0.04); for (const z of [nz0 - 0.04, nz1]) V.add(STEEL, -X, -X + 0.045, ny0, ny1, z, z + 0.04);
    const [bz0, bz1] = R.bench, bh = R.benchH; for (let p = 0; p < 3; p++) V.j(WOODC, p * 3.3, -X + 0.03 + p * 0.125, -X + 0.145 + p * 0.125, bh - 0.04, bh, bz0, bz1);
    for (const z of [bz0 + 0.12, (bz0 + bz1) / 2, bz1 - 0.16]) { V.add('#3c4450', -X + 0.05, -X + 0.38, bh - 0.07, bh - 0.04, z, z + 0.04); V.add('#3c4450', -X + 0.3, -X + 0.34, 0, bh - 0.04, z, z + 0.04); V.add('#3c4450', -X + 0.05, -X + 0.09, 0, bh - 0.04, z, z + 0.04); }
    backpack(V, -X + 0.2, bz1 - 0.35, BAGS[1], 1, 0, bh); for (let q = 0; q < 3; q++) V.add(['#7a2e2a', GOLD, '#2f4d6b'][q], -X + 0.1, -X + 0.3 - 0.02 * q, bh + q * 0.03, bh + (q + 1) * 0.03, bz0 + 0.2, bz0 + 0.44 - 0.02 * q);
    for (const z of [bz0 + 0.75, bz0 + 0.9]) { V.add('#f1f1ec', -X + 0.1, -X + 0.28, 0, 0.06, z, z + 0.09); V.add(NAVY, -X + 0.1, -X + 0.2, 0.06, 0.1, z, z + 0.09); }   // sneakers under the bench
    for (const [q, c] of [[0, '#3f79ad'], [1, '#7c8894']]) { const z = bz1 + 0.12 + q * 0.26; V.j(c, q, -X + 0.03, -X + 0.27, 0, 0.4, z, z + 0.22); V.add(tone(c, 0), -X + 0.02, -X + 0.28, 0.4, 0.43, z - 0.01, z + 0.23); }   // recycling + rubbish bins
    // classroom door (wood boards, lit vision pane), sign, clock, fire alarm (right wall)
    for (let p = 0; p < 4; p++) V.j(WOODC, p * 5.1, X + 0.06, X + 0.1, 0, dh, dz0 + p * (dz1 - dz0) / 4, dz0 + (p + 1) * (dz1 - dz0) / 4);
    for (const z of [dz0, dz1]) V.add(STEEL, X - 0.03, X + 0.12, 0, dh + 0.03, z - 0.03, z + 0.03); V.add(STEEL, X - 0.03, X + 0.12, dh - 0.03, dh + 0.03, dz0, dz1);
    const roomT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#ffe9b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f9f9'; c.fillRect(6, 20, w - 12, 36); c.fillStyle = '#8a6a4a'; for (let i = 0; i < 3; i++) c.fillRect(4 + i * 20, 84 + (i % 2) * 8, 16, 10); c.fillStyle = '#2f7f95'; c.fillRect(10, 100, 14, 18); c.fillRect(40, 104, 14, 18); });
    bx(new THREE.MeshBasicMaterial({ map: roomT, color: '#e6e6e6' }), X + 0.05, X + 0.058, 0.82, 1.3, dz1 - 0.36, dz1 - 0.12); K.glow(X + 0.02, 1.06, dz1 - 0.24, 0.55, '#ffd890', 0.3);
    for (const [a, b, y0, y1] of [[dz1 - 0.385, dz1 - 0.095, 0.795, 0.82], [dz1 - 0.385, dz1 - 0.095, 1.3, 1.325], [dz1 - 0.385, dz1 - 0.36, 0.82, 1.3], [dz1 - 0.12, dz1 - 0.095, 0.82, 1.3]]) V.add('#5f666f', X + 0.045, X + 0.06, y0, y1, a, b);
    V.add('#cfd3d8', X + 0.0, X + 0.06, 0.7, 0.73, dz0 + 0.08, dz0 + 0.22); V.add('#a8aeb5', X + 0.052, X + 0.06, 0, 0.2, dz0 + 0.04, dz1 - 0.04);
    const signT = canvasTex(128, 56, (c, w, h) => { c.fillStyle = '#1d3f7a'; c.fillRect(0, 0, w, h); txt(c, 'ROOM 12', w / 2, h / 2 + 2, 28, '#ffffff'); });
    bx(new THREE.MeshLambertMaterial({ map: signT, emissive: '#ffffff', emissiveMap: signT, emissiveIntensity: 0.3 }), X - 0.02, X, dh + 0.1, dh + 0.26, (dz0 + dz1) / 2 - 0.2, (dz0 + dz1) / 2 + 0.2);
    K.clock('x-', X - 0.03, 2.02, (dz0 + dz1) / 2);
    V.add('#c8322a', X - 0.04, X, 1.18, 1.32, dz1 + 0.16, dz1 + 0.26); V.add('#f2f2f2', X - 0.046, X - 0.04, 1.24, 1.27, dz1 + 0.18, dz1 + 0.24);
    // trophy case: recessed warm-lit cabinet with gold cups, plaques and a ball; sign above
    K.surf(VT, 'x', X + 0.2, 1, tz0, tz1, ty0, ty1, 0.25, 0.25, () => '#7a5636', 41, null, 0.05, 0.012);
    for (const y of [ty0, 0.92, 1.33]) VT.add(y === ty0 ? '#5f4128' : '#d6e0e8', X + 0.01, X + 0.2, y, y + 0.02, tz0, tz1);
    for (const z of [tz0, tz1]) V.add(STEEL, X - 0.03, X + 0.03, ty0, ty1, z - 0.03, z + 0.03); for (const y of [ty0, ty1]) V.add(STEEL, X - 0.03, X + 0.03, y - 0.03, y + 0.03, tz0 - 0.03, tz1 + 0.03); V.add(STEEL, X - 0.02, X + 0.02, ty0, ty1, (tz0 + tz1) / 2 - 0.015, (tz0 + tz1) / 2 + 0.015);
    const cup = (y, z, s, seed) => { const g = tj(GOLD, seed), x = X + 0.1; VT.add('#3e2a1c', x - 0.045 * s, x + 0.045 * s, y, y + 0.03 * s, z - 0.045 * s, z + 0.045 * s); VT.add(g, x - 0.012 * s, x + 0.012 * s, y + 0.03 * s, y + 0.08 * s, z - 0.012 * s, z + 0.012 * s);
      VT.add(g, x - 0.04 * s, x + 0.04 * s, y + 0.08 * s, y + 0.16 * s, z - 0.04 * s, z + 0.04 * s); VT.add(tone(GOLD, 4), x - 0.046 * s, x + 0.046 * s, y + 0.16 * s, y + 0.176 * s, z - 0.046 * s, z + 0.046 * s); for (const q of [-1, 1]) VT.add(g, x - 0.01 * s, x + 0.01 * s, y + 0.1 * s, y + 0.15 * s, z + q * 0.04 * s, z + q * 0.062 * s); };
    [0.52, 0.94, 1.35].forEach((y, r) => { for (let i = 0; i < 5; i++) { const z = tz0 + 0.17 + i * 0.29 + 0.03 * hh(i + r * 3), k = hh(i * 3.7 + r * 11);
      if (k < 0.62) cup(y, z, 1.1 + 0.9 * hh(i * 2 + r), i + r * 5); else if (k < 0.82) { VT.add('#3e2a1c', X + 0.12, X + 0.15, y, y + 0.2, z - 0.07, z + 0.07); VT.add(tone(GOLD, 3), X + 0.115, X + 0.12, y + 0.04, y + 0.16, z - 0.045, z + 0.045); }
      else { VT.add(tone(NAVY, 3), X + 0.07, X + 0.13, y, y + 0.02, z - 0.03, z + 0.03); VT.add(tone(GOLD, 2), X + 0.085, X + 0.115, y + 0.02, y + 0.1, z - 0.04, z + 0.04); } } });
    bx(new THREE.MeshBasicMaterial({ color: '#ffe2a6' }), X + 0.03, X + 0.16, ty1 - 0.07, ty1 - 0.04, tz0 + 0.06, tz1 - 0.06);
    const tm = (tz0 + tz1) / 2; K.glow(X - 0.02, 1.5, tm - 0.35, 1.0, '#ffc977', 0.22); K.glow(X - 0.02, 1.5, tm + 0.35, 1.0, '#ffc977', 0.22); K.pool(X - 0.6, tm, 0.6, 0.85, '#ffc070', 0.16);
    const fameT = canvasTex(256, 48, (c, w, h) => { c.fillStyle = '#1d3f7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e3a92f'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); txt(c, 'HALL OF FAME', w / 2, h / 2 + 2, 26, '#ffffff'); });
    bx(new THREE.MeshLambertMaterial({ map: fameT, emissive: '#ffffff', emissiveMap: fameT, emissiveIntensity: 0.3 }), X - 0.02, X, ty1 + 0.1, ty1 + 0.3, tm - 0.55, tm + 0.55);
    // posters + pennants above the right lockers, banner across the corridor, lobby wall posters, floor clutter
    const P1 = posterTex(canvasTex, 'SCIENCE', 'FAIR', '#2f8a7a', '#ffffff'), P2 = posterTex(canvasTex, 'VOTE', 'FRIDAY', '#e3a92f', '#1d2f4a'), P3 = posterTex(canvasTex, 'CLUB', 'DAY', '#27477a', '#ffffff');
    const poster = (t, x0, x1, y0, y1, z0, z1) => bx(new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.3 }), x0, x1, y0, y1, z0, z1);
    [[-5.95, P1], [-5.3, P2], [-0.6, P3], [0.1, P1]].forEach(([z, t]) => poster(t, X - 0.015, X, 1.62, 2.04, z, z + 0.32));
    for (let z = B + 0.3, i = 0; z < MZ - 0.3; z += 0.36, i++) { if (Math.abs(z + 0.1 - (dz0 + dz1) / 2) < 0.3) continue; V.add(i % 2 ? GOLD : NAVY, X - 0.012, X, 2.12, 2.3, z, z + 0.2); V.add(i % 2 ? GOLD : NAVY, X - 0.012, X, 2.06, 2.12, z + 0.06, z + 0.14); }
    V.add('#c9ced4', X - 0.01, X, 2.3, 2.312, B + 0.2, MZ - 0.2);
    const banT = canvasTex(1024, 144, (c, w, h) => { c.fillStyle = '#1d3f7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e3a92f'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); txt(c, 'GO HAWKS!  BE YOUR BEST', w / 2, h / 2 + 3, 62, '#ffffff'); });
    bx(new THREE.MeshLambertMaterial({ map: banT, emissive: '#ffffff', emissiveMap: banT, emissiveIntensity: 0.3 }), -1.12, 1.12, 1.84, 2.16, R.banner, R.banner + 0.012);
    for (const x of [-1.05, 1.05]) V.add('#c9ced4', x - 0.006, x + 0.006, 2.16, H - 0.16, R.banner, R.banner + 0.012);
    poster(P2, -2.75, -2.15, 0.85, 1.65, MZ, MZ + 0.015); poster(P3, 2.15, 2.75, 0.85, 1.65, MZ, MZ + 0.015); V.add('#c8322a', 1.72, 1.86, 0.5, 0.86, MZ, MZ + 0.12); V.add('#2a2d33', 1.76, 1.82, 0.86, 0.94, MZ + 0.03, MZ + 0.09);   // fire extinguisher
    backpack(V, 1.02, 0.55, BAGS[4], -1, 0); backpack(V, -1.0, -5.0, BAGS[2], 1, 0); V.add('#f8f8f2', -0.55, -0.37, 0, 0.012, -3.2, -2.96); V.add('#f8f8f2', 0.5, 0.66, 0, 0.012, -5.9, -5.7);
    for (const q of [-1, 1]) { const m = bx(new THREE.MeshLambertMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.35 }), 0.62, 0.86, 0, 0.42, -5.42, -5.4); m.position.z += q * 0.07; m.rotation.x = -q * 0.3; }   // wet-floor sign
    V.done(); VO.done(); VT.done();
    // grounding shadows, end-window light on the floor, haze toward the window
    for (const [s, z0, z1] of R.banks) K.shadow(s < 0 ? -X + D - 0.06 : X - D - 0.3, s < 0 ? -X + D + 0.3 : X - D + 0.06, z0 - 0.05, z1 + 0.05, 0.46);
    K.shadow(-X, -X + 0.6, bz0 - 0.08, bz1 + 0.6, 0.46); K.shadow(X - 0.3, X, tz0, tz1, 0.2); K.shadow(-X, X, B, B + 0.3, 0.2);
    K.sun(K.quad([[wx0, 0.011, B + 0.1], [wx1, 0.011, B + 0.1], [wx1 + 0.3, 0.011, B + 3.4], [wx0 - 0.3, 0.011, B + 3.4]], TX.pane, '#ffffff', 0), 0.32, 0.5);
    const halo = K.glow(0, 1.25, B + 0.2, 2.4, '#eef5ff', 0.07), hz = [-4.9, -3.1].map((z) => K.quad([[-X, 0, z], [X, 0, z], [X, H, z], [-X, H, z]], TX.haze, '#dfe8f2', 0.05));
    // light: top light through the ceiling (never burns it), cool window light at the far end, warm fill from the lobby, sun from the clerestory side, warm trophy case
    const hemi = new THREE.HemisphereLight('#eef3ff', '#a8a498', 0); grp.add(hemi);
    const tubes = [-4.5, -1.0, 2.6].map((z) => light('#eef3ff', 0, H + 3, z)), win = light('#dfeaff', 0, 1.8, B + 1.3), front = light('#fff1e0', 0, 1.2, 6.6), sunL = light('#f4f8ff', -5.2, 4.0, -1.5), tro = light('#ffc477', X - 0.7, 1.15, tm);
    const white = new THREE.Color('#ffffff'), amber = new THREE.Color('#ffcf9a'), cA = new THREE.Color('#dfeaff'), cB = new THREE.Color('#ffb868'), fA = new THREE.Color('#fff1e0'), fB = new THREE.Color('#cfdcff'), hA = new THREE.Color('#dfe8f2'), hB = new THREE.Color('#ffc98a');
    return { frame(k2, n, M) { const w = clamp01((1 - (M.key ?? 1)) * 2);
      hemi.intensity = 0.12; hemi.color.copy(fA).lerp(fB, w); tubes.forEach((l, i) => { l.intensity = k2 * mix(4.8, 4.2, w) * (i === 2 ? 0.6 : 1); l.color.copy(fA).lerp(fB, w); }); win.intensity = k2 * mix(2.8, 3.2, w); win.color.copy(cA).lerp(cB, w); front.intensity = k2 * mix(4.2, 4, w); front.color.copy(fA).lerp(fB, w);
      sunL.intensity = k2 * mix(8, 13, w); sunL.color.copy(cA).lerp(cB, w); tro.intensity = 0.45 * k2;
      sky.material.color.copy(white).lerp(amber, w); skyHi.material.color.copy(white).lerp(amber, w); halo.material.color.copy(white).lerp(cB, 0.7 * w); hz.forEach((q) => { q.material.color.copy(hA).lerp(hB, w); q.material.opacity = mix(0.02, 0.04, w); }); K.mood(w); } };
  }

  // =============================================================================================================================
  function makeClassroom(grp) {
    const T = tools(grp), { canvasTex, bx, light } = T, R = CLASSROOM, X = R.x, B = R.back, F = R.front, H = R.h, [wy0, wy1] = R.winY, [hy0, hy1] = R.hiY, [, dz0, dz1, dh] = R.door;
    const K = kit(grp, T), V = K.batch(0.3), VO = K.batch(0.85), SAGE = '#93b6ab', WALL = '#dbe0dc', TEAL = '#2f7f95', DESK = '#d9cfbb', METAL = '#59616b', WOODC = '#a9794e';
    const lit = (t, k = 0.3) => new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: k });
    // floor tiles (warm grey checker), ceiling tiles with light panels
    K.surf(V, 'y', 0, -1, -X - 0.2, X + 0.2, B - 0.2, F, 0.3, 0.3, (x, z, i, k) => ((i + k) % 2 ? '#aba79d' : '#9d998f'), 51, null, 0.2, 0.016);
    const PN = [[-1.25, -1.5], [1.25, -1.5], [-1.25, 0.5], [1.25, 0.5], [-1.25, 2.5], [1.25, 2.5]], panelM = new THREE.MeshBasicMaterial({ color: '#d6deee' });
    K.surf(V, 'y', H, 1, -X, X, B, F, 0.5, 0.5, () => CEIL, 52, (x, z) => PN.some(([px, pz]) => Math.abs(x - px) < 0.5 && Math.abs(z - pz) < 0.5), 0.2, 0.02);
    for (const [x, z] of PN) { bx(panelM, x - 0.47, x + 0.47, H + 0.012, H + 0.03, z - 0.47, z + 0.47); bx('#8f979f', x - 0.5, x + 0.5, H + 0.03, H + 0.06, z - 0.5, z + 0.5);
      for (const q of [-1, 1]) { V.add(STEEL, x - 0.5, x + 0.5, H, H + 0.03, z + q * 0.5, z + q * 0.47); V.add(STEEL, x + q * 0.5, x + q * 0.47, H, H + 0.03, z - 0.47, z + 0.47); } V.add(STEEL, x - 0.012, x + 0.012, H + 0.004, H + 0.03, z - 0.47, z + 0.47);
      K.pool(x, z, 1.0, 0.9, '#dce8ff', 0.06); K.glow(x, H - 0.03, z, 1.1, '#dce8ff', 0.09); }
    // walls: sage wainscot, warm white above; window holes (left), high window band (back), door hole (right)
    const wallC = (u, y) => (y < 1.0 ? SAGE : WALL), WZ = R.wins.map(([c, hw]) => [c - hw, c + hw]);
    K.surf(V, 'x', -X, -1, B - 0.25, F, 0, H, 0.25, 0.25, wallC, 61, (z, y) => y > wy0 && y < wy1 && WZ.some(([a, b]) => z > a && z < b));
    K.surf(V, 'x', X, 1, B - 0.25, F, 0, H, 0.25, 0.25, wallC, 62, (z, y) => z > dz0 && z < dz1 && y < dh);
    K.surf(V, 'z', B, -1, -X, X, 0, H, 0.25, 0.25, wallC, 63, (x, y) => y > hy0 && y < hy1 && R.hiWins.some(([a, b]) => x > a && x < b));
    V.add(TEAL, -X, X, 1.0, 1.05, B, B + 0.012); V.add(DARK, -X, X, 0, 0.07, B, B + 0.012); V.j(WALL, 97, -X, X, H - 0.05, H + 0.2, B - 0.3, B + 0.02);
    for (const s of [-1, 1]) { V.j(WALL, 94 + s, s * (X - 0.02), s * (X + 0.3), H - 0.05, H + 0.2, B - 0.3, F); V.add(TEAL, s * X, s * (X - 0.012), 1.0, 1.05, B, s < 0 ? F : dz0 - 0.08); if (s > 0) V.add(TEAL, X, X - 0.012, 1.0, 1.05, dz1 + 0.08, F); V.add(DARK, s * X, s * (X - 0.012), 0, 0.07, B, s < 0 ? F : dz0 - 0.08); if (s > 0) V.add(DARK, X, X - 0.012, 0, 0.07, dz1 + 0.08, F); }
    // outside: grass, hedge, trees, painted sky behind the left windows; sky strip behind the high back windows
    K.surf(VO, 'y', -0.04, -1, -X - 3.4, -X - 0.2, B - 2.5, F - 2, 0.25, 0.25, () => '#6f9a48', 71, null, 0.2, 0.03);
    for (let z = B; z < 3.2; z += 0.2) VO.j('#4f8238', z * 7.1, -X - 0.85, -X - 0.6, 0, 0.82 + 0.14 * hh(z * 3.3), z, z + 0.2);
    tree(VO, -X - 1.5, -2.2, 1.1, 0.66, 5); tree(VO, -X - 2.2, 0.2, 0.9, 0.55, 9); tree(VO, -X - 1.4, 1.9, 1.0, 0.6, 13);
    const sky = bx(new THREE.MeshBasicMaterial({ map: TX.sky, fog: false }), -X - 3.45, -X - 3.4, -0.4, 4.2, B - 2.6, F - 1); bx(sky.material, -X - 3.45, -X - 0.3, -0.4, 4.2, B - 2.6, B - 2.55);
    const skyHi = bx(new THREE.MeshBasicMaterial({ map: TX.skyHi, fog: false }), -X, X, 1.4, 3.2, B - 0.5, B - 0.48);
    for (const [a, b] of R.hiWins) { for (const y of [hy0, hy1]) V.add(STEEL, a - 0.03, b + 0.03, y - 0.03, y + 0.03, B - 0.24, B + 0.03); for (const x of [a, b]) V.add(STEEL, x - 0.03, x + 0.03, hy0, hy1, B - 0.24, B + 0.03);
      V.add('#7d8791', (a + b) / 2 - 0.02, (a + b) / 2 + 0.02, hy0, hy1, B - 0.14, B - 0.09); K.glow((a + b) / 2, (hy0 + hy1) / 2, B + 0.1, 1.5, '#eaf3ff', 0.12); }
    // left windows: frame, cross mullions, sill, rolled blind, radiator, plant; sun shafts into the room + patches on the floor
    WZ.forEach(([a, b], wi) => { const c = (a + b) / 2;
      for (const y of [wy0, wy1]) V.add('#eeeee6', -X - 0.24, -X + 0.03, y - 0.03, y + 0.03, a - 0.03, b + 0.03); for (const z of [a, b]) V.add('#eeeee6', -X - 0.24, -X + 0.03, wy0, wy1, z - 0.03, z + 0.03);
      V.add('#7d8791', -X - 0.14, -X - 0.09, wy0, wy1, c - 0.02, c + 0.02); V.add('#7d8791', -X - 0.14, -X - 0.09, wy0 + 0.8, wy0 + 0.84, a, b);
      V.add('#f4f2ea', -X, -X + 0.14, wy0 - 0.08, wy0 - 0.03, a - 0.06, b + 0.06);
      for (let i = 0; i < 5; i++) V.add(i % 2 ? '#e8e4d8' : '#d8d3c4', -X - 0.07, -X - 0.02, wy1 - 0.07 - i * 0.045, wy1 - 0.03 - i * 0.045, a + 0.03, b - 0.03);
      V.j('#c9c4b4', wi, -X, -X + 0.09, 0.12, 0.56, a + 0.08, b - 0.08); for (let z = a + 0.12; z < b - 0.1; z += 0.08) V.add('#aaa594', -X + 0.09, -X + 0.1, 0.14, 0.54, z, z + 0.035);
      plant(V, -X + 0.07, wy0 - 0.03, c + (wi % 2 ? -0.3 : 0.32), 1.25, wi * 7);
      for (const z of [c - 0.3, c + 0.3]) K.sun(K.quad([[-X, wy0, z], [-X + wy0, 0, z], [-X + wy1, 0, z], [-X, wy1, z]], TX.shaft, '#ffffff', 0), 0.08, 0.2);
      K.sun(K.quad([[-X + wy0, 0.011, b], [-X + wy0, 0.011, a], [-X + wy1, 0.011, a], [-X + wy1, 0.011, b]], TX.pane, '#ffffff', 0), 0.34, 0.55); });
    // back wall: whiteboard with the lesson, marker tray, clock, projector screen roll, cork board, star chart, bookshelf with globe
    const [bx0, bx1, by0, by1] = R.board;
    const boardT = canvasTex(1024, 354, (c, w, h) => { c.fillStyle = '#f4f7f7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,170,180,.12)'; c.fillRect(0, 0, w, h * 0.25);
      txt(c, 'Ch. 7  Linear functions', 40, 48, 36, '#1d3f7a', 'left'); txt(c, 'y = 2x + 3', 60, 128, 52, '#1a1c20', 'left'); txt(c, 'slope m = 2', 60, 196, 36, '#1a1c20', 'left'); txt(c, 'TEST FRIDAY!', 60, 290, 44, '#c8322a', 'left');
      c.strokeStyle = '#1a1c20'; c.lineWidth = 4; c.beginPath(); c.moveTo(560, 310); c.lineTo(560, 50); c.moveTo(520, 268); c.lineTo(900, 268); c.stroke();
      c.strokeStyle = '#2a6ac0'; c.lineWidth = 6; c.beginPath(); c.moveTo(560, 236); c.lineTo(790, 76); c.stroke(); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(560, 236, 8, 0, 7); c.fill();
      c.strokeStyle = '#2a8a4a'; c.lineWidth = 5; c.strokeRect(900, 60, 90, 76); txt(c, '?', 945, 100, 50, '#2a8a4a'); });
    bx(lit(boardT, 0.42), bx0, bx1, by0, by1, B, B + 0.02);
    for (const y of [by0 - 0.04, by1]) V.add(STEEL, bx0 - 0.04, bx1 + 0.04, y, y + 0.04, B, B + 0.035); for (const x of [bx0 - 0.04, bx1]) V.add(STEEL, x, x + 0.04, by0, by1, B, B + 0.035);
    V.add(STEEL, bx0, bx1, by0 - 0.07, by0 - 0.04, B, B + 0.09); ['#1a1c20', '#c8322a', '#2a6ac0', '#2a8a4a'].forEach((c, i) => V.add(c, bx0 + 0.3 + i * 0.12, bx0 + 0.39 + i * 0.12, by0 - 0.04, by0 - 0.02, B + 0.03, B + 0.05)); V.add('#3a3d42', bx1 - 0.5, bx1 - 0.34, by0 - 0.04, by0, B + 0.02, B + 0.07);
    K.clock('z', 0.75, 2.0, B + 0.03, 0.15); V.add('#e8e6e0', -1.1, 1.1, 1.63, 1.7, B + 0.02, B + 0.09); V.add('#8f979f', -1.14, 1.14, 1.64, 1.69, B, B + 0.03);
    const corkT = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#b98a56'; c.fillRect(0, 0, w, h); const S = [['#fbfaf4', 'RULES'], ['#8fd0f0', 'READ!'], ['#f6dc4a', 'QUIZ'], ['#2f8a7a', 'B-DAY']];
      S.forEach(([bg, s], i) => { const x = 16 + (i % 2) * 120, y = 10 + Math.floor(i / 2) * 92; c.fillStyle = bg; c.fillRect(x, y, 104, 80); txt(c, s, x + 52, y + 26, 22, i === 3 ? '#fff' : '#223'); c.fillStyle = 'rgba(0,0,0,.35)'; for (let j = 0; j < 3; j++) c.fillRect(x + 12, y + 46 + j * 11, 80 - 20 * hh(i + j), 4); c.fillStyle = '#d0302a'; c.beginPath(); c.arc(x + 52, y + 7, 5, 0, 7); c.fill(); }); });
    bx(lit(corkT), -2.55, -1.6, 0.9, 1.6, B, B + 0.02); for (const y of [0.87, 1.6]) V.add('#8a6a48', -2.58, -1.57, y, y + 0.03, B, B + 0.03); for (const x of [-2.58, -1.6]) V.add('#8a6a48', x, x + 0.03, 0.9, 1.6, B, B + 0.03);
    const starT = canvasTex(256, 208, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3f7a'; c.fillRect(0, 0, w, 36); txt(c, 'STAR CHART', w / 2, 19, 24, '#ffffff'); const st = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); };
      for (let r = 0; r < 7; r++) { c.fillStyle = '#c8ccd2'; c.fillRect(10, 42 + r * 23, w - 20, 1); c.fillStyle = '#5a5e66'; c.fillRect(14, 51 + r * 23, 50, 6); const n = r === 5 ? 1 : 3 + Math.floor(6 * hh(r * 3.3)); for (let i = 0; i < n; i++) st(84 + i * 20, 54 + r * 23, 9, r === 5 ? '#b8bcc2' : '#e2b53a'); } });
    bx(lit(starT), 1.55, 2.4, 0.98, 1.66, B, B + 0.02); for (const y of [0.95, 1.66]) V.add(NAVY, 1.52, 2.43, y, y + 0.03, B, B + 0.03);
    V.j(WOODC, 1, 1.55, 2.68, 0, 0.06, B, B + 0.32); V.j(WOODC, 2, 1.55, 2.68, 0.82, 0.86, B, B + 0.33); for (const x of [1.55, 2.64]) V.j(WOODC, x, x, x + 0.04, 0.06, 0.82, B, B + 0.32); V.add('#5c3f28', 1.59, 2.64, 0.06, 0.82, B, B + 0.03);
    for (let s = 0; s < 3; s++) { const y = 0.06 + s * 0.26; if (s) V.j(WOODC, s * 3, 1.59, 2.64, y - 0.025, y, B + 0.02, B + 0.31); let x = 1.61; for (let i = 0; i < 16 && x < 2.58; i++) { const bw = 0.04 + 0.03 * hh(i * 3 + s), bh2 = 0.13 + 0.08 * hh(i * 5 + s);
        V.add(['#7a2e2a', '#2f4d6b', '#3e6a4e', '#c9a03a', '#4a3a5a', '#2f7f95', '#d8d2c0'][(i + s * 3) % 7], x, x + bw, y, y + bh2, B + 0.05, B + 0.27); x += bw + 0.008; } }
    K.ball(2.42, 1.04, B + 0.17, 0.12, '#3f7fbf'); V.add('#7a5a3a', 2.37, 2.47, 0.86, 0.92, B + 0.12, B + 0.22); for (let i = 0; i < 6; i++) { const a = i * 1.3, y = 1.04 + 0.08 * Math.sin(a * 1.7), q = 0.03; V.add(i % 2 ? '#5f9e44' : '#4d8a3a', 2.42 + 0.1 * Math.cos(a) - q, 2.42 + 0.1 * Math.cos(a) + q, y - q, y + q, B + 0.17 + 0.1 * Math.sin(a) - q, B + 0.17 + 0.1 * Math.sin(a) + q); }
    plant(V, 1.8, 0.86, B + 0.17, 1.5, 21); for (let q = 0; q < 3; q++) V.add(['#2f4d6b', GOLD, '#7a2e2a'][q], 2.02, 2.24 - 0.02 * q, 0.86 + q * 0.03, 0.89 + q * 0.03, B + 0.06, B + 0.24);
    // teacher desk (front panel toward the class): laptop with a lit screen, desk lamp, apple, papers, mug; office chair behind
    const [tx0, tx1, tz0, tz1] = R.teacherDesk, tH = R.teacherH, TW = '#8a5a36';
    for (let p = 0; p < 5; p++) V.j(TW, p * 2.7, tx0 + p * (tx1 - tx0) / 5, tx0 + (p + 1) * (tx1 - tx0) / 5, tH - 0.04, tH, tz0, tz1);
    for (let p = 0; p < 4; p++) V.j('#74482a', p * 4.1, tx0 + 0.02 + p * (tx1 - tx0 - 0.04) / 4, tx0 + 0.02 + (p + 1) * (tx1 - tx0 - 0.04) / 4, 0.05, tH - 0.04, tz1 - 0.05, tz1 - 0.02);
    for (const x of [tx0 + 0.02, tx1 - 0.05]) V.add('#6a4226', x, x + 0.03, 0, tH - 0.04, tz0 + 0.02, tz1 - 0.02);
    V.add('#2a2d33', tx0 + 0.42, tx0 + 0.74, tH, tH + 0.015, tz0 + 0.2, tz0 + 0.42); V.add('#3a3e46', tx0 + 0.42, tx0 + 0.74, tH + 0.01, tH + 0.23, tz0 + 0.17, tz0 + 0.19);
    bx(new THREE.MeshBasicMaterial({ color: '#a9d2f2' }), tx0 + 0.44, tx0 + 0.72, tH + 0.03, tH + 0.21, tz0 + 0.19, tz0 + 0.195); K.glow(tx0 + 0.58, tH + 0.12, tz0 + 0.3, 0.7, '#9ccaf2', 0.2);
    V.add('#2a2d33', tx1 - 0.2, tx1 - 0.1, tH, tH + 0.02, tz0 + 0.1, tz0 + 0.2); V.add('#2a2d33', tx1 - 0.16, tx1 - 0.14, tH + 0.02, tH + 0.3, tz0 + 0.14, tz0 + 0.16); V.add(GOLD, tx1 - 0.24, tx1 - 0.1, tH + 0.28, tH + 0.36, tz0 + 0.1, tz0 + 0.24);   // desk lamp
    bx(new THREE.MeshBasicMaterial({ color: '#ffe2a6' }), tx1 - 0.21, tx1 - 0.13, tH + 0.265, tH + 0.28, tz0 + 0.13, tz0 + 0.21); K.glow(tx1 - 0.17, tH + 0.24, tz0 + 0.2, 0.75, '#ffc977', 0.34); const lampP = K.pool(tx1 - 0.2, tz0 + 0.3, 0.3, 0.3, '#ffc070', 0.0); lampP.position.y = tH + 0.002;
    K.ball(tx0 + 0.16, tH + 0.045, tz1 - 0.14, 0.045, '#c8322a'); V.add('#4a3a2a', tx0 + 0.155, tx0 + 0.165, tH + 0.085, tH + 0.11, tz1 - 0.145, tz1 - 0.135);
    for (let i = 0; i < 5; i++) V.add(i % 2 ? '#f4f2ea' : '#fbfaf6', tx0 + 0.78 + 0.01 * hh(i), tx0 + 1.0 + 0.01 * hh(i), tH + i * 0.008, tH + (i + 1) * 0.008, tz1 - 0.34, tz1 - 0.06);
    V.add('#e8e2d6', tx0 + 0.24, tx0 + 0.31, tH, tH + 0.08, tz0 + 0.1, tz0 + 0.17); V.add(TEAL, tx0 + 0.08, tx0 + 0.15, tH, tH + 0.1, tz0 + 0.3, tz0 + 0.37);
    const cx = (tx0 + tx1) / 2; V.add('#2a2d33', cx - 0.18, cx + 0.18, 0.24, 0.29, tz0 - 0.36, tz0 - 0.04); V.add('#343841', cx - 0.18, cx + 0.18, 0.29, 0.7, tz0 - 0.4, tz0 - 0.35); V.add(METAL, cx - 0.02, cx + 0.02, 0.04, 0.24, tz0 - 0.22, tz0 - 0.18); V.add(METAL, cx - 0.18, cx + 0.18, 0, 0.04, tz0 - 0.22, tz0 - 0.18); V.add(METAL, cx - 0.02, cx + 0.02, 0, 0.04, tz0 - 0.36, tz0 - 0.04);
    // student desks + chairs + things on them; graded tests (the hero desk gets the red D)
    const testT = (g, col) => canvasTex(96, 128, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a7d84'; for (let i = 0; i < 8; i++) c.fillRect(10, 40 + i * 10, 50 - 14 * hh(i + g.length), 3); c.lineWidth = 3; c.strokeStyle = col; c.beginPath(); c.arc(w - 26, 26, 18, 0, 7); c.stroke(); txt(c, g, w - 26, 27, 24, col); });
    const tests = { D: lit(testT('D', '#c8322a'), 0.4), 'A+': lit(testT('A+', '#2a8a4a'), 0.4), A: lit(testT('A', '#2a8a4a'), 0.4) };
    const { deskH: dH, deskW: dW, deskD: dD, seatH: sH, hero } = R, grades = { [hero]: 'D', [hero + 1]: 'A+', [hero - 4]: 'A', [hero + 5]: 'A', 2: 'A+', 7: 'A' };
    R.desks.forEach(([x, z], i) => { const x0 = x - dW / 2, x1 = x + dW / 2, z0 = z - dD / 2, z1 = z + dD / 2;
      for (let p = 0; p < 3; p++) V.j(DESK, i * 3.1 + p * 1.7, x0 + p * dW / 3, x0 + (p + 1) * dW / 3, dH - 0.03, dH, z0, z1); V.add(tone(DESK, 0), x0 + 0.01, x1 - 0.01, dH - 0.045, dH - 0.03, z0 + 0.01, z1 - 0.01);
      for (const lx of [x0 + 0.03, x1 - 0.05]) for (const lz of [z0 + 0.03, z1 - 0.05]) V.add(METAL, lx, lx + 0.02, 0, dH - 0.045, lz, lz + 0.02);
      V.add('#4a525c', x0 + 0.05, x1 - 0.05, dH - 0.14, dH - 0.125, z0 + 0.03, z1 - 0.06); V.add('#4a525c', x0 + 0.05, x1 - 0.05, dH - 0.125, dH - 0.045, z0 + 0.02, z0 + 0.035);   // book basket
      const sc = tj(hh(i * 2.9) < 0.2 ? GOLD : TEAL, i * 1.9), cz0 = z + 0.27, cz1 = z + 0.58, cx0 = x - 0.17, cx1 = x + 0.17;
      V.add(sc, cx0, cx1, sH - 0.03, sH, cz0, cz1); V.add(sc, cx0, cx1, sH + 0.1, sH + 0.32, cz1 - 0.025, cz1 + 0.01);
      for (const lx of [cx0 + 0.02, cx1 - 0.04]) { for (const lz of [cz0 + 0.02, cz1 - 0.04]) V.add(METAL, lx, lx + 0.02, 0, sH - 0.03, lz, lz + 0.02); V.add(METAL, lx, lx + 0.02, sH, sH + 0.12, cz1 - 0.02, cz1 + 0.005); }
      const r = hh(i * 7.3), r2 = hh(i * 3.1 + 5);
      if (r < 0.7) { V.add(['#2f4d6b', '#7a2e2a', '#3e6a4e', '#c9a03a'][i % 4], x0 + 0.05, x0 + 0.22, dH, dH + 0.014, z0 + 0.06, z0 + 0.3); V.add('#f4f2ea', x0 + 0.06, x0 + 0.21, dH + 0.003, dH + 0.011, z0 + 0.065, z0 + 0.295); }
      if (r2 < 0.6) V.add('#e8c040', x1 - 0.2, x1 - 0.07, dH, dH + 0.01, z1 - 0.1, z1 - 0.086);
      if (r > 0.45) { V.add('#4a3a5a', x1 - 0.21, x1 - 0.05, dH, dH + 0.03, z0 + 0.04, z0 + 0.22); V.add('#2f8a7a', x1 - 0.2, x1 - 0.07, dH + 0.03, dH + 0.055, z0 + 0.06, z0 + 0.2); }
      if (r2 > 0.6) { V.add('#7fc0e0', x0 + 0.03, x0 + 0.08, dH, dH + 0.14, z1 - 0.1, z1 - 0.05); V.add('#f4f4f0', x0 + 0.04, x0 + 0.07, dH + 0.14, dH + 0.16, z1 - 0.09, z1 - 0.06); }
      const g = grades[i]; if (g) { const p = bx(tests[g], x - 0.07, x + 0.11, dH, dH + 0.004, z - 0.11, z + 0.13); p.rotation.y = (hh(i * 9.1) - 0.5) * 0.4; p.castShadow = false; }
      if (hh(i * 4.4) < 0.6) { const s = hh(i * 6.6) < 0.5 ? -1 : 1; backpack(V, x + s * 0.29, z + 0.46, BAGS[i % BAGS.length], 0, 1); }
      K.shadow(x - 0.42, x + 0.42, z - 0.32, z + 0.72, 0.42); });
    // right wall: door (lit vision pane onto the corridor), coat hooks with jackets, cubbies with bins, posters
    for (let p = 0; p < 4; p++) V.j('#b98a5c', p * 5.1, X + 0.06, X + 0.1, 0, dh, dz0 + p * (dz1 - dz0) / 4, dz0 + (p + 1) * (dz1 - dz0) / 4);
    for (const z of [dz0, dz1]) V.add(STEEL, X - 0.03, X + 0.12, 0, dh + 0.03, z - 0.03, z + 0.03); V.add(STEEL, X - 0.03, X + 0.12, dh - 0.03, dh + 0.03, dz0, dz1);
    const hallT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#e8eef4'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f79ad'; c.fillRect(0, 56, w, 72); c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < w; x += 16) c.fillRect(x, 56, 2, 72); c.fillStyle = '#27477a'; c.fillRect(0, 46, w, 6); });
    bx(new THREE.MeshBasicMaterial({ map: hallT, color: '#dcdcdc' }), X + 0.05, X + 0.058, 0.82, 1.3, dz0 + 0.12, dz0 + 0.36); K.glow(X + 0.02, 1.06, dz0 + 0.24, 0.5, '#dfeaff', 0.22);
    for (const [a, b, y0, y1] of [[dz0 + 0.095, dz0 + 0.385, 0.795, 0.82], [dz0 + 0.095, dz0 + 0.385, 1.3, 1.325], [dz0 + 0.095, dz0 + 0.12, 0.82, 1.3], [dz0 + 0.36, dz0 + 0.385, 0.82, 1.3]]) V.add('#5f666f', X + 0.045, X + 0.06, y0, y1, a, b);
    V.add('#cfd3d8', X, X + 0.06, 0.7, 0.73, dz1 - 0.22, dz1 - 0.08); V.add('#a8aeb5', X + 0.052, X + 0.06, 0, 0.2, dz0 + 0.04, dz1 - 0.04);
    V.add('#8a6a48', X - 0.03, X, 1.12, 1.18, -1.5, -0.05); for (let i = 0; i < 6; i++) { const z = -1.4 + i * 0.24; V.add('#c9ced4', X - 0.08, X - 0.03, 1.08, 1.12, z, z + 0.025);
      if (hh(i * 2.3) < 0.65) { const c = BAGS[(i + 1) % BAGS.length]; V.j(c, i, X - 0.13, X - 0.03, 0.66 + 0.1 * hh(i), 1.1, z - 0.07, z + 0.09); V.add(tone(c, 0), X - 0.14, X - 0.13, 0.7 + 0.1 * hh(i), 1.0, z - 0.01, z + 0.03); } }
    const [cz0, cz1] = R.cubbies, nC = 6, cw = (cz1 - cz0) / nC; V.add('#4a3a2a', X - 0.3, X, 0.03, 0.72, cz0, cz1);
    for (let r = 0; r <= 3; r++) V.j('#d8c09a', r * 2.1, X - 0.34, X, r * 0.23, r * 0.23 + 0.03, cz0 - 0.02, cz1 + 0.02); for (let i = 0; i <= nC; i++) V.j('#d8c09a', i * 1.7, X - 0.34, X, 0.03, 0.69, cz0 + i * cw - 0.015, cz0 + i * cw + 0.015);
    for (let r = 0; r < 3; r++) for (let i = 0; i < nC; i++) if (hh(r * 7 + i * 3.3) < 0.75) V.add([TEAL, '#3f79ad', GOLD, '#2f8a7a', '#6a4a8a'][(r + i) % 5], X - 0.31, X - 0.06, r * 0.23 + 0.03, r * 0.23 + 0.16, cz0 + i * cw + 0.04, cz0 + (i + 1) * cw - 0.04);
    plant(V, X - 0.17, 0.72, cz0 + 0.3, 1.5, 33); backpack(V, X - 0.2, cz1 - 0.4, BAGS[0], -1, 0, 0.72);
    const ptT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); txt(c, 'PERIODIC TABLE', w / 2, 14, 16, '#1d3f7a'); const C = ['#f2a0b4', '#f6dc4a', '#8fd0f0', '#9ad08a', '#f0b070'];
      for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) { if (r === 0 && k > 0 && k < 17) continue; if (r < 3 && k > 1 && k < 12) continue; c.fillStyle = C[(k < 2 ? 0 : k > 11 ? 3 : 1) + (r > 4 && k > 1 && k < 12 ? 1 : 0)]; c.fillRect(8 + k * 13.4, 28 + r * 17, 12, 15); } });
    bx(lit(ptT), X - 0.02, X, 1.3, 1.9, 0.3, 1.3);
    const motT = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#2f7f95'; c.fillRect(0, 0, w, h); txt(c, 'MISTAKES', w / 2, 32, 30, '#ffffff'); txt(c, 'help us grow', w / 2, 68, 24, '#f6dc4a'); });
    bx(lit(motT), X - 0.02, X, 1.45, 1.85, 1.6, 2.6);
    // ceiling: projector, planet mobile, bunting across the room (top-of-frame foreground for the wide)
    V.add('#e8e8e4', -0.2, 0.2, H - 0.42, H - 0.3, -0.3, 0.02); V.add('#2a2d33', -0.06, 0.06, H - 0.4, H - 0.32, -0.32, -0.3); V.add('#9aa0a8', -0.02, 0.02, H - 0.3, H, -0.16, -0.12);
    [[-0.55, 2.02, 1.5, 0.1, GOLD], [-0.2, 1.9, 1.7, 0.055, '#3f79ad'], [0.12, 2.06, 1.45, 0.07, '#2f8a7a'], [0.42, 1.94, 1.65, 0.05, '#d8743a'], [0.7, 2.08, 1.5, 0.085, '#e8dcc0']].forEach(([x, y, z, r, c]) => { K.ball(x, y, z, r, c, 0.4); V.add('#c9ced4', x - 0.004, x + 0.004, y + r, H, z - 0.004, z + 0.004); });
    for (const [z, y] of [[0.9, 2.2], [2.9, 2.16]]) { V.add('#c9ced4', -X, X, y, y + 0.012, z, z + 0.012); for (let x = -X + 0.15, i = 0; x < X - 0.2; x += 0.3, i++) { const c = [TEAL, GOLD, '#f4f1e6', NAVY][i % 4]; V.add(c, x, x + 0.2, y - 0.14, y, z, z + 0.012); V.add(c, x + 0.06, x + 0.14, y - 0.2, y - 0.14, z, z + 0.012); } }
    V.done(); VO.done();
    K.shadow(tx0 - 0.1, tx1 + 0.1, tz0 - 0.5, tz1 + 0.25, 0.32); K.shadow(1.5, 2.72, B, B + 0.55, 0.3); K.shadow(X - 0.6, X, cz0 - 0.05, cz1 + 0.05, 0.3); K.shadow(-X, X, B, B + 0.28, 0.18);
    // light: top light through the ceiling, window light + sun from the left, warm fill from the lens side, warm desk lamp
    const hemi = new THREE.HemisphereLight('#eef3ff', '#b0a898', 0); grp.add(hemi);
    const tubes = [[-1.25, -0.6], [1.25, 0.8]].map(([x, z]) => light('#eef3ff', x, H + 3, z)), win = light('#dfeaff', -X + 1.2, 1.6, -1.2), front = light('#fff1e0', 0, 1.2, 6.6), sunL = light('#f4f8ff', -6.6, 4.0, -0.4), lamp = light('#ffc477', tx1 - 0.25, tH + 0.5, tz0 + 0.7);
    const white = new THREE.Color('#ffffff'), amber = new THREE.Color('#ffcf9a'), cA = new THREE.Color('#dfeaff'), cB = new THREE.Color('#ffb868'), fA = new THREE.Color('#fff1e0'), fB = new THREE.Color('#cfdcff');
    return { frame(k2, n, M) { const w = clamp01((1 - (M.key ?? 1)) * 2);
      hemi.intensity = 0.18; hemi.color.copy(fA).lerp(fB, w); tubes.forEach((l) => { l.intensity = k2 * mix(7, 5.2, w); l.color.copy(fA).lerp(fB, w); }); win.intensity = k2 * mix(2.2, 2.8, w); win.color.copy(cA).lerp(cB, w); front.intensity = k2 * mix(7, 6, w); front.color.copy(fA).lerp(fB, w);
      sunL.intensity = k2 * mix(8, 13, w); sunL.color.copy(cA).lerp(cB, w); lamp.intensity = k2 * mix(0.2, 0.35, w); lampP.material.opacity = mix(0.12, 0.26, w);
      sky.material.color.copy(white).lerp(amber, w); skyHi.material.color.copy(white).lerp(amber, w); K.mood(w); } };
  }
  return { makeSchoolHall, makeClassroom };
}
