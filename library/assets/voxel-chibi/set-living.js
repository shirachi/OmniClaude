// set-living.js: modern living room with a couch (spot `livingRoom`, ROOMS.livingRoom): the youngman + youngwoman couple's home base (talks, arguments, making up). 2026-12-12.
// Same flat as the bedroom (set-fjallbacka.js makeBedroom): blue-grey plaster, honey plank floor, white trim, city window with curtains, T 0.12, ceiling 2.3.
// Built to SET_QUALITY_BAR.md: walls, floor, ceiling, rug, couch, shelf and kitchen are instanced blocks (one InstancedMesh per tone, Lambert + emissive own colour 0.3,
// scaled by the mood in frame()); canvas textures only for the city pane, the photos and the light sheets. Glow = additive radial sprites / sheets driven in frame().
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (bx, canvasTex, shade, basic, light), hh (hash 0..1) and jungleAir.
// This file must import nothing and touch no browser global at top level: perf modules import its constants in node for the bake.
export const GROUND = -0.8;

/** Living room (SPOTS_FJ.livingRoom), stage-local chibi metres, heights above ground (points carry y = GROUND). Cutaway open toward +z: room x -3.6..3.6,
 *  back wall z -2.0, ceiling 2.3, floor / side walls / ceiling run on to z 8 (camera eye or low, orbit az -35..35, dist <= 6; az < 0 shows the kitchen side, az > 0 the shelf side).
 *  couch = [x0, x1, z0, z1] against the back wall facing the lens, cushion top seatH. seats = two seat points side by side (left, right), just in front of the cushion's
 *  front face: pose sit: 1, y: sitY, yaw 0 (hips on the cushion edge, the short shins hang in front of it). Coffee table [x0, x1, z0, z1] top tableH in front of the couch
 *  (low: never covers the seated cards). rug = [x0, x1, z0, z1]. win = [x0, x1, y0, y1] on the back wall above the couch (painted city pane: day sky, dusk lights,
 *  night lights + moon). lamp = floor-lamp bulb (right of the couch), sideTable right of the couch arm (top 0.3), plant left of the couch, photos = [x, y, w, h] frames on the
 *  back wall, shelf = bookshelf [x0, x1] against the back wall (left), chair = armchair [x0, x1, z0, z1] left of the rug (dressing).
 *  Open kitchen in the right-back corner: counter = island [x0, x1, z0, z1] top counterH, parallel to the lens; counterEdge = z of its lens-side face. An actor at
 *  `behindCounter` (facing the lens) has the legs and belt hidden by it; `counterFront` = standing spot before that face; `kitchen` = standing spot at the island's open (left) end.
 *  Base run + upper cabinets on the back wall from kitchenX to the fridge. door in the left wall doorZ = [z0, z1, h] (closed leaf; `door` = the spot just inside it).
 *  stand = two standing spots on the rug before the coffee table, apart (two-shot / argument; the day sun patch falls here); window = spot by the left couch arm.
 *  Foreground: ceiling beams at beams (z), bulb pendants and hanging planters on the beam at hangZ (nothing below hangY), low floor props (all under 0.3) at
 *  pouf / cushions / basket: keep tall props out of z > 0.6 (camera zone). TV = off-screen on the missing wall (cold flicker light by night only). */
export const LIVING = { x: 3.6, back: -2.0, front: 8, h: 2.3,
  couch: [-0.95, 0.95, -1.95, -1.3], seatH: 0.27, sitY: 0.2, seats: [[-0.3, GROUND, -1.27], [0.3, GROUND, -1.27]],
  table: [-0.55, 0.55, -0.78, -0.36], tableH: 0.2, rug: [-1.5, 1.5, -1.6, 0.6],
  win: [-0.8, 0.8, 1.0, 2.0], lamp: [1.32, GROUND + 1.3, -1.7], sideTable: [1.24, GROUND, -1.42], plant: [-1.45, GROUND, -1.68],
  photos: [[-1.58, 1.62, 0.3, 0.38], [-1.66, 1.17, 0.2, 0.24], [-1.38, 1.2, 0.2, 0.2], [1.72, 1.5, 0.4, 0.3]],
  shelf: [-3.0, -1.9], chair: [-2.6, -2.0, -0.95, -0.35],
  counter: [2.1, 3.2, -1.15, -0.7], counterH: 0.42, counterEdge: -0.7, kitchenX: 2.1, kitchen: [1.78, GROUND, -0.85], counterFront: [2.65, GROUND, -0.48], behindCounter: [2.65, GROUND, -1.33],
  door: [-3.2, GROUND, 0.9], doorZ: [0.4, 1.4, 1.6],
  stand: [[-0.6, GROUND, 0.2], [0.6, GROUND, 0.2]], window: [-1.3, GROUND, -1.05],
  beams: [-0.9, 0.6, 2.2], hangZ: 0.6, hangY: 1.45, pouf: [-1.15, GROUND, 1.25], cushions: [1.45, GROUND, 1.3], basket: [0.15, GROUND, 1.9] };

/** Moods for the living room (pass the object: MOOD = LIVING_MOODS.livingEvening). Closed set: hour 23.5 keeps the world dark; key = daylight 1 .. 0,
 *  bulb = room lamps 0..1 (floor lamp, pendants; moodMix blends both), lamp = the floor lamp on its own (default = bulb). Night = room lamps low, the floor lamp left on
 *  as the warm pool by the couch, city window + moon patch, cold TV flicker in the shadows; the under-cabinet strip and the candle stay warm. */
export const LIVING_MOODS = {
  livingEvening: { gain: '#ffe6c8', lift: '#080504', sat: 1.04, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#ffe8cc', fjExposure: 1.0, card: [1.0, 0.86, 0.68], fog: '#2a1e18', key: 0.22, bulb: 1 },   // lamp-lit, dusk city lights
  livingDay:     { gain: '#fff6ea', lift: '#030302', sat: 1.06, exposure: 1.04, vig: 0.18, hour: 23.5, fjGain: '#fff4e6', fjExposure: 1.0, card: [1.0, 0.95, 0.88], fog: '#d8dde2', key: 1, bulb: 0 },       // daylight through the window
  livingNight:   { gain: '#c0c6ee', lift: '#02030a', sat: 1.0, exposure: 0.86, vig: 0.44, hour: 23.5, fjGain: '#f2e8de', fjExposure: 1.0, card: [1.0, 0.9, 0.8], fog: '#141a2c', key: 0, bulb: 0.1, lamp: 1.0 },   // floor lamp only: warm pool, moon, city, TV flicker
};

export function livingSets({ THREE, tools, hh }) {
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length], clamp = (v) => Math.max(0, Math.min(1, v));
  function makeLivingRoom(grp) {
    const { G, canvasTex, shade, basic, bx, light } = tools(grp), R = LIVING, X = R.x, B = R.back, F = R.front, H = R.h, T = 0.12, [wx0, wx1, wy0, wy1] = R.win;
    // ---- kit: emissive Lambert (own colour), voxel batcher (one InstancedMesh per tone), tone ramps, glow sprites / light sheets (opacity = fn(state) in frame)
    const mats = [], emc = {}, reg = (m, e) => { m.userData.e = e; mats.push(m); return m; };
    const em = (c, e = 0.3) => (emc[c + e] ??= reg(new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e }), e));
    const eb = (c, ...a) => bx(typeof c === 'string' ? em(c) : c, ...a);
    const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? em(m) : m); o.position.set(x, G + y, z); grp.add(o); return o; };
    const tn = (hex, n = 5, s = 0.07) => Array.from({ length: n }, (_, i) => shade(hex, 1 - s + 2 * s * i / (n - 1)));
    const VL = new Map(), V = (c, x0, x1, y0, y1, z0, z1) => { let l = VL.get(c); if (!l) VL.set(c, (l = [])); l.push(x0, x1, y0, y1, z0, z1); };
    const flush = () => { const geo = new THREE.BoxGeometry(1, 1, 1), m4 = new THREE.Matrix4();
      for (const [c, l] of VL) { const im = new THREE.InstancedMesh(geo, reg(new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.3 }), 0.3), l.length / 6);
        for (let i = 0; i < l.length; i += 6) { m4.makeScale(Math.abs(l[i + 1] - l[i]), l[i + 3] - l[i + 2], Math.abs(l[i + 5] - l[i + 4])); m4.setPosition((l[i] + l[i + 1]) / 2, G + (l[i + 2] + l[i + 3]) / 2, (l[i + 4] + l[i + 5]) / 2); im.setMatrixAt(i / 6, m4); }
        im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; grp.add(im); } VL.clear(); };
    const radial = (stops) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const warmT = radial([[0, 'rgba(255,224,165,1)'], [0.3, 'rgba(255,186,105,.5)'], [1, 'rgba(255,150,70,0)']]), softT = radial([[0, 'rgba(255,255,255,.85)'], [0.45, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]), darkT = radial([[0, 'rgba(0,0,0,.9)'], [0.55, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]), poolT = radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.7)'], [0.8, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]);
    const FX = [], ADD = { blending: THREE.AdditiveBlending };
    const glow = (x, y, z, s, fn, tex = warmT) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); sp.scale.set(s, s, 1); sp.position.set(x, G + y, z); sp.renderOrder = 5; grp.add(sp); FX.push([sp.material, fn]); return sp; };
    const sheet = (tex, w, d, x, y, z, fn, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 0, side: THREE.DoubleSide, ...o })); m.position.set(x, G + y, z); m.renderOrder = 4; grp.add(m); FX.push([m.material, fn]); return m; };
    const shadow = (x, z, w, d, a = 0.42, y = 0.017) => { const m = sheet(darkT, w, d, x, y, z, () => a); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; };
    /** leafy clump of cubes (voxel foliage) and a hanging vine of cubes */
    const GRN = ['#3f7a44', '#4d8a4e', '#356a3c', '#5c9a58', '#2f5f38'];
    const clump = (x, y, z, r, n, seed, s = 0.07, ky = 0.7) => { for (let i = 0; i < n; i++) { const a = hh(i * 3.1 + seed) * 6.283, d = Math.sqrt(hh(i * 7.7 + seed)) * r, q = s * (0.75 + 0.5 * hh(i + seed)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = y + (hh(i * 1.3 + seed) - 0.3) * r * ky * (1 - d / (r + 1e-6) * 0.6); V(pick(GRN, hh(i * 5.3 + seed)), px - q / 2, px + q / 2, py, py + q, pz - q / 2, pz + q / 2); } };
    const vine = (x, y, z, len, seed) => { for (let k = 0, yy = y; yy > y - len; k++, yy -= 0.05) { const px = x + 0.025 * Math.sin(k * 1.3 + seed), pz = z + 0.02 * Math.cos(k * 1.7 + seed), q = 0.04 + 0.025 * hh(k * 3.3 + seed); V(pick(GRN, hh(k * 2.9 + seed)), px - q / 2, px + q / 2, yy - q, yy, pz - q / 2, pz + q / 2); } };

    // ---- shell: plank floor, block walls (jitter only away from the room), block ceiling, beams, trim
    const WAL = tn('#b3c0ce', 5, 0.075), WAS = tn('#a7b5c5', 5, 0.07), CEI = tn('#d4d1ca', 4, 0.04), PLK = tn('#a87b50', 6, 0.14), BEAM = tn('#7d5c3e', 4, 0.1), trim = '#f0ede6', S = 0.2, [dz0, dz1, dh] = R.doorZ;
    bx('#3e3228', -X - T, X + T, -0.4, -0.03, B - T, F);                                                              // sub-floor: the dark joints between the planks
    for (let r = 0, z = B - T; z < F - 1e-6; r++, z += S) { let x = -X - T - 1.2 * hh(r * 3.7 + 1); while (x < X + T) { const L = 0.7 + 0.9 * hh(x * 5.3 + r * 11.1), a = Math.max(x, -X - T), b = Math.min(x + L, X + T);
        if (b - a > 0.02) V(pick(PLK, hh(x * 2.9 + r * 7.3)), a + 0.004, b - 0.004, -0.06, -0.012 * hh(x * 1.3 + r * 4.9), z + 0.004, Math.min(F, z + S) - 0.004); x += L; } }
    for (let i = 0; i < Math.round(2 * X / S); i++) for (let j = 0; j * S < H - 1e-6; j++) { const x0 = -X + i * S, y0 = j * S, xc = x0 + S / 2, yc = y0 + S / 2; if (xc > wx0 && xc < wx1 && yc > wy0 && yc < wy1) continue;
      V(pick(WAL, hh(i * 7.31 + j * 3.17 + 1)), x0, x0 + S, y0, Math.min(H, y0 + S), B - T, B - 0.03 * hh(i * 1.7 + j * 9.1 + 2)); }
    for (const [a, b, c, d] of [[-X, wx0 - 0.02, 0, H], [wx1 + 0.02, X, 0, H], [wx0 - 0.02, wx1 + 0.02, 0, wy0 - 0.02], [wx0 - 0.02, wx1 + 0.02, wy1 + 0.02, H]]) bx('#7f8b98', a, b, c, d, B - T - 0.02, B - T - 0.001);   // backing slab
    for (const sd of [-1, 1]) { for (let z = B, k = 0; z < F - 1e-6; k++) { const s = z < 2.99 ? S : 0.5; for (let j = 0; j * s < H - 1e-6; j++) { const y = j * s, zc = z + s / 2, yc = y + s / 2; if (sd < 0 && zc > dz0 && zc < dz1 && yc < dh) continue;
          const jt = 0.03 * hh(k * 3.1 + j * 7.7 + sd * 2 + 5); V(pick(WAS, hh(k * 5.9 + j * 2.3 + sd * 3 + 7)), sd < 0 ? -X - T : X + jt, sd < 0 ? -X - jt : X + T, y, Math.min(H, y + s), z, Math.min(F, z + s)); } z += s; }
      bx('#7f8b98', sd < 0 ? -X - T - 0.02 : X + T + 0.001, sd < 0 ? -X - T - 0.001 : X + T + 0.02, 0, H, B - T, F); }
    for (let i = 0; i < 18; i++) for (let k = 0; k < 26; k++) { const x0 = -X + i * 0.4, z0 = B - T + k * 0.4; V(pick(CEI, hh(i * 3.3 + k * 8.1 + 3)), x0, x0 + 0.4, H + 0.02 * hh(i * 9.1 + k * 2.7), H + T, z0, Math.min(F, z0 + 0.4)); }
    bx('#b9b6ae', -X - T, X + T, H + T, H + T + 0.02, B - T, F);
    for (const z of R.beams) for (let i = 0; i < 24; i++) V(pick(BEAM, hh(i * 4.3 + z * 7)), -X + i * 0.3, -X + (i + 1) * 0.3, H - 0.13 - 0.008 * hh(i + z * 3), H + 0.01, z - 0.07, z + 0.07);
    eb(trim, -X, X, 0, 0.07, B, B + 0.025); eb(trim, -X, -X + 0.025, 0, 0.07, B, dz0); eb(trim, -X, -X + 0.025, 0, 0.07, dz1, F); eb(trim, X - 0.025, X, 0, 0.07, B, F); eb(trim, -X, X, H - 0.05, H, B, B + 0.03);
    // door in the left wall: closed leaf of standing boards (no hole to the town), trim, handle
    { const DR = tn('#c9b08a', 4, 0.07); for (let i = 0; i < 5; i++) V(pick(DR, hh(i * 3.9 + 4)), -X - 0.1, -X + 0.005 + 0.008 * hh(i), 0, dh, dz0 + i * (dz1 - dz0) / 5, dz0 + (i + 1) * (dz1 - dz0) / 5);
      eb(trim, -X, -X + 0.04, 0, dh + 0.06, dz0 - 0.06, dz0); eb(trim, -X, -X + 0.04, 0, dh + 0.06, dz1, dz1 + 0.06); eb(trim, -X, -X + 0.04, dh, dh + 0.06, dz0, dz1); eb('#c8b070', -X + 0.013, -X + 0.06, 0.8, 0.83, dz0 + 0.1, dz0 + 0.22);
      eb('#4a4e55', -X, -X + 0.03, 1.25, 1.28, dz1 + 0.25, dz1 + 0.85); for (let i = 0; i < 3; i++) eb(['#c8664a', '#3f4f60', '#d9a441'][i], -X + 0.03, -X + 0.09, 0.78 + 0.05 * i, 1.26, dz1 + 0.32 + i * 0.2, dz1 + 0.44 + i * 0.2); }   // coat rail + coats

    // ---- window: three painted city layers set back 0.2 (night base, dusk, day) + a lights overlay; the reveal is boxed so az +-35 never sees past the pane
    const SB = 0.2, M2 = 0.7, BL = [[0.0, 0.08, 0.5], [0.07, 0.17, 0.33], [0.16, 0.27, 0.6], [0.26, 0.34, 0.42], [0.33, 0.47, 0.72], [0.46, 0.55, 0.48], [0.54, 0.68, 0.62], [0.67, 0.77, 0.38], [0.76, 0.88, 0.55], [0.87, 1.0, 0.44]];
    const city = (c, w, h, body, lit, far) => { if (far) { c.fillStyle = far; for (let i = 0; i < 16; i++) { const x0 = (i / 16 + 0.03 * hh(i * 3.3)) * w, ht = 0.3 + 0.5 * hh(i * 5.7); c.fillRect(x0, h * (1 - ht * 0.8), w / 13, h); } }
      for (const [a, b, ht] of BL) { const x0 = a * w, x1 = b * w, y0 = h * (1 - ht * 0.8); if (body) { c.fillStyle = body; c.fillRect(x0, y0, x1 - x0, h - y0); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x0, y0, 5, h - y0); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x0 + (x1 - x0) * 0.4, y0 - 8, 4, 8); }
        if (lit) for (let y = y0 + 12; y < h - 8; y += 18) for (let x = x0 + 6; x < x1 - 8; x += 14) if (hh(x * 0.37 + y * 1.3) > lit) { c.fillStyle = hh(x + y) > 0.5 ? '#ffd88a' : '#ffe9b8'; c.fillRect(x, y, 6, 8); } } };
    const sky = (c, w, h, stops) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(0, 0, w, h); };
    const nightT = canvasTex(640, 420, (c, w, h) => { sky(c, w, h, [[0, '#0b1124'], [1, '#1d2a4a']]); c.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) c.fillRect(hh(i * 3.1) * w, hh(i * 7.7) * h * 0.4, 2 + 2 * hh(i), 2 + 2 * hh(i));
      c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(w * 0.62, h * 0.3, 17, 0, 7); c.fill(); city(c, w, h, '#0f1526', 0, '#162040'); });
    const duskT = canvasTex(640, 420, (c, w, h) => { sky(c, w, h, [[0, '#2e3a6e'], [0.5, '#8a6a9a'], [1, '#f0a070']]); city(c, w, h, '#3a3550', 0, '#6a5a80'); });
    const dayT = canvasTex(640, 420, (c, w, h) => { sky(c, w, h, [[0, '#8fc2ec'], [1, '#e2f0fa']]); c.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y, r] of [[0.3, 0.3, 26], [0.37, 0.28, 20], [0.62, 0.22, 22]]) { c.beginPath(); c.arc(x * w, y * h, r, 0, 7); c.fill(); }
      city(c, w, h, '#8396ab', 0, '#a9bccd'); });
    const litT = canvasTex(640, 420, (c, w, h) => { c.clearRect(0, 0, w, h); city(c, w, h, null, 0.5); });
    const pz = B - T - SB, P = (map, dz, o = {}) => bx(new THREE.MeshBasicMaterial({ map, fog: false, ...o }), wx0 - M2, wx1 + M2, wy0 - 0.45, wy1 + 0.3, pz - dz - 0.01, pz - dz);
    const paneN = P(nightT, 0), paneK = P(duskT, -0.004, { transparent: true, depthWrite: false }), paneD = P(dayT, -0.008, { transparent: true, depthWrite: false }), paneL = P(litT, -0.012, { transparent: true, depthWrite: false });
    paneK.renderOrder = 2; paneD.renderOrder = 3; paneL.renderOrder = 4;
    const rv = '#9aa8b7'; bx(rv, wx0 - 0.02, wx1 + 0.02, wy0 - 0.02, wy0, pz, B - T); bx(rv, wx0 - 0.02, wx1 + 0.02, wy1, wy1 + 0.02, pz, B - T); bx(rv, wx0 - 0.02, wx0, wy0, wy1, pz, B - T); bx(rv, wx1, wx1 + 0.02, wy0, wy1, pz, B - T);   // reveal box
    eb(trim, wx0 - 0.06, wx1 + 0.06, wy0 - 0.08, wy0, B - T - 0.02, B + 0.1); eb(trim, wx0 - 0.06, wx1 + 0.06, wy1, wy1 + 0.06, B, B + 0.04); eb(trim, wx0 - 0.06, wx0, wy0, wy1, B, B + 0.04); eb(trim, wx1, wx1 + 0.06, wy0, wy1, B, B + 0.04);
    for (const x of [-0.27, 0.27]) eb(trim, x - 0.02, x + 0.02, wy0, wy1, B - T - 0.03, B - T + 0.02); eb(trim, wx0, wx1, wy1 - 0.3, wy1 - 0.27, B - T - 0.03, B - T + 0.02);
    const CUR = tn('#d8d0bb', 4, 0.06); for (const [a, b] of [[wx0 - 0.42, wx0 - 0.04], [wx1 + 0.04, wx1 + 0.42]]) for (let i = 0; i < 8; i++) V(pick(CUR, hh(i * 3.7 + a)), a + i * 0.0475, a + (i + 1) * 0.0475, 0.45 + 0.03 * hh(i + a), wy1 + 0.13, B + 0.03, B + 0.07 + (i % 2) * 0.025);
    eb('#4a4e55', wx0 - 0.5, wx1 + 0.5, wy1 + 0.13, wy1 + 0.155, B + 0.05, B + 0.075); for (const x of [wx0 - 0.5, wx1 + 0.5]) eb('#c8b070', x - 0.02, x + 0.02, wy1 + 0.122, wy1 + 0.163, B + 0.042, B + 0.083);
    for (const [x, c] of [[-0.55, '#c8664a'], [0.5, '#e2d9c6'], [0.64, '#d9a441']]) { eb(c, x - 0.04, x + 0.04, wy0, wy0 + 0.07, B - 0.01, B + 0.07); clump(x, wy0 + 0.08, B + 0.03, 0.05, 7, x * 9, 0.04, 1.4); }   // pots on the sill

    // ---- couch: plinth, legs, two seat cushions, two back cushions, arms, throw pillows, a striped blanket over the left arm
    const [cx0, cx1, cz0, cz1] = R.couch, sH = R.seatH, AW = 0.17, BT = 0.27, CU = tn('#4a7f7c', 5, 0.09), CUd = tn('#3a6563', 4, 0.07), CUl = tn('#56908c', 4, 0.06);
    for (let i = 0; i < 10; i++) { V(pick(CUd, hh(i * 7.7 + 1)), cx0 + i * 0.19, cx0 + (i + 1) * 0.19, 0.06, sH - 0.11, cz0, cz1 - 0.02); V(pick(CUd, hh(i * 4.1 + 2)), cx0 + i * 0.19, cx0 + (i + 1) * 0.19, sH - 0.11, sH + 0.3, cz0, cz0 + 0.07); }
    for (const x of [cx0 + 0.06, cx1 - 0.06]) for (const z of [cz0 + 0.06, cz1 - 0.08]) eb('#3a2c22', x - 0.025, x + 0.025, 0, 0.06, z - 0.025, z + 0.025);
    for (const [a, b] of [[cx0 + AW, -0.006], [0.006, cx1 - AW]]) { const w = (b - a) / 6, dz = (cz1 - cz0 - BT) / 3;
      for (let i = 0; i < 6; i++) { for (let k = 0; k < 3; k++) V(pick(CU, hh(a * 3 + i * 5.1 + k * 9.7)), a + i * w, a + (i + 1) * w, sH - 0.11, sH - 0.01 * hh(i * 3.3 + k * 7.1 + a), cz0 + BT + k * dz, cz0 + BT + (k + 1) * dz);
        for (let j = 0; j < 3; j++) V(pick(CUl, hh(a * 5 + i * 2.7 + j * 6.1)), a + i * w + (i === 0 ? 0.012 : 0), a + (i + 1) * w - (i === 5 ? 0.012 : 0), sH + j * 0.125, sH + (j + 1) * 0.125 - (j === 2 && (i === 0 || i === 5) ? 0.03 : 0), cz0 + 0.07, cz0 + BT - 0.03 * hh(i * 8.3 + j * 1.9 + a)); } }
    for (const [a, b] of [[cx0, cx0 + AW], [cx1 - AW, cx1]]) for (let k = 0; k < 5; k++) { const z0 = cz0 + k * (cz1 + 0.02 - cz0) / 5, z1 = z0 + (cz1 + 0.02 - cz0) / 5; for (let j = 0; j < 3; j++) V(pick(CU, hh(a * 7 + k * 3.3 + j * 5.9)), a - (j === 2 ? 0.006 : 0), b + (j === 2 ? 0.006 : 0), 0.06 + j * (sH + 0.11) / 3, 0.06 + (j + 1) * (sH + 0.11) / 3, z0, z1); }
    const pil = (x, c, r, z = cz0 + BT) => { const p = eb(c, x - 0.11, x + 0.11, sH, sH + 0.22, z, z + 0.07); p.rotation.set(-0.16, 0, r); p.position.y += 0.012; return p; };
    pil(cx0 + AW + 0.13, '#d9a441', 0.2); pil(cx1 - AW - 0.13, '#c8664a', -0.17); pil(cx1 - AW - 0.3, '#e2d9c6', 0.1, cz0 + BT - 0.03);
    for (let k = 0; k < 7; k++) { const z0 = cz0 + 0.3 + k * 0.045, c = k % 3 === 1 ? '#c8774f' : k % 3 ? '#e8dcc4' : '#dccfb4'; V(c, cx0 - 0.012, cx0 + AW + 0.09, sH + 0.17, sH + 0.195, z0, z0 + 0.045); V(c, cx0 - 0.03, cx0 - 0.006, 0.16, sH + 0.195, z0, z0 + 0.045); }
    shadow((cx0 + cx1) / 2, cz1 + 0.02, 2.5, 0.7, 0.5);

    // ---- rug (tiles: border, diamond lattice), coffee table (books, mug, bowl of fruit, candle, remote)
    const [rx0, rx1, rz0, rz1] = R.rug, RS = 0.1, nx = Math.round((rx1 - rx0) / RS), nz = Math.round((rz1 - rz0) / RS), RC = tn('#e2d9c6', 4, 0.04), RN = tn('#3f4f60', 3, 0.06), RA = tn('#c8774f', 3, 0.06), RM = tn('#d9a441', 3, 0.05);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const e = Math.min(i, k, nx - 1 - i, nz - 1 - k), d = (i + k) % 8, d2 = (i - k + 800) % 8, pal = e === 1 ? RN : e === 3 ? RA : e > 4 && (d === 0 || d2 === 0) ? RN : e > 4 && d === 4 && d2 === 4 ? RM : RC;
      V(pick(pal, hh(i * 5.7 + k * 3.1 + 9)), rx0 + i * RS, rx0 + (i + 1) * RS, 0, 0.008 + 0.006 * hh(i * 2.3 + k * 7.9), rz0 + k * RS, rz0 + (k + 1) * RS); }
    for (let k = 0; k < nz * 2; k += 2) for (const x of [rx0 - 0.05, rx1]) V(RC[k % 4], x, x + 0.05, 0, 0.006, rz0 + k * 0.05, rz0 + k * 0.05 + 0.03);   // fringe
    const [tx0, tx1, tz0, tz1] = R.table, tH = R.tableH, WN = tn('#7d5839', 4, 0.1), tzc = (tz0 + tz1) / 2;
    for (let k = 0; k < 3; k++) V(pick(WN, hh(k * 3.7 + 6)), tx0, tx1, tH - 0.035, tH - 0.004 * hh(k * 9.1), tz0 + k * (tz1 - tz0) / 3, tz0 + (k + 1) * (tz1 - tz0) / 3);
    for (const x of [tx0 + 0.04, tx1 - 0.04]) for (const z of [tz0 + 0.04, tz1 - 0.04]) eb('#4a3424', x - 0.02, x + 0.02, 0.014, tH - 0.035, z - 0.02, z + 0.02);
    eb(WN[0], tx0 + 0.04, tx1 - 0.04, 0.06, 0.08, tz0 + 0.04, tz1 - 0.04); eb('#e8e2d6', tx0 + 0.12, tx0 + 0.4, 0.08, 0.1, tz0 + 0.1, tz1 - 0.1); eb('#3f4f60', tx0 + 0.14, tx0 + 0.38, 0.1, 0.118, tz0 + 0.12, tz1 - 0.12);   // lower shelf + magazines
    eb('#2f4d6b', tx0 + 0.08, tx0 + 0.32, tH, tH + 0.03, tz0 + 0.06, tz0 + 0.24); eb('#d9a441', tx0 + 0.1, tx0 + 0.3, tH + 0.03, tH + 0.055, tz0 + 0.08, tz0 + 0.22); eb('#f1ede4', tx0 + 0.16, tx0 + 0.23, tH + 0.055, tH + 0.13, tz0 + 0.11, tz0 + 0.18);   // books + mug on them
    eb('#f1ede4', tx1 - 0.2, tx1 - 0.13, tH, tH + 0.08, tz0 + 0.1, tz0 + 0.17); eb('#2a2a2e', tx1 - 0.38, tx1 - 0.32, tH, tH + 0.015, tz1 - 0.17, tz1 - 0.05);
    const bowl = put(new THREE.SphereGeometry(0.085, 12, 6, 0, 6.29, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#d3c6ad', emissive: '#d3c6ad', emissiveIntensity: 0.3, side: THREE.DoubleSide }), 0.06, tH + 0.08, tzc - 0.03); reg(bowl.material, 0.3);
    for (let i = 0; i < 5; i++) { const a = i * 1.26, c = ['#e08a2a', '#c8402a', '#e0c040', '#e08a2a', '#7aa040'][i]; V(c, 0.06 + 0.035 * Math.cos(a) - 0.022, 0.06 + 0.035 * Math.cos(a) + 0.022, tH + 0.03, tH + 0.074, tzc - 0.03 + 0.035 * Math.sin(a) - 0.022, tzc - 0.03 + 0.035 * Math.sin(a) + 0.022); }
    const cdl = [tx1 - 0.14, tH, tz1 - 0.1]; eb('#f1e6d0', cdl[0] - 0.025, cdl[0] + 0.025, tH, tH + 0.07, cdl[2] - 0.025, cdl[2] + 0.025);
    const flame = put(new THREE.ConeGeometry(0.012, 0.04, 6), basic('#ffe2a0'), cdl[0], tH + 0.092, cdl[2]); glow(cdl[0], tH + 0.1, cdl[2], 0.36, (s) => (s.day > 0.5 ? 0 : 0.7 * s.cf));
    shadow((tx0 + tx1) / 2, tzc, 1.5, 0.75, 0.45);

    // ---- floor lamp right of the couch (lit by `bulb`), side table, wall pool behind it
    const [lx, ly, lz] = R.lamp, lyl = ly - G; eb('#2c2c30', lx - 0.1, lx + 0.1, 0, 0.025, lz - 0.1, lz + 0.1); eb('#2c2c30', lx - 0.012, lx + 0.012, 0.025, lyl - 0.06, lz - 0.012, lz + 0.012);
    const shadeM = new THREE.MeshLambertMaterial({ color: '#f1e2c4', emissive: '#ffcf8a', emissiveIntensity: 0.3, side: THREE.DoubleSide });
    put(new THREE.CylinderGeometry(0.13, 0.16, 0.24, 20, 1, true), shadeM, lx, lyl + 0.04, lz); const bulb = put(new THREE.SphereGeometry(0.04, 10, 8), basic('#ffe0a8'), lx, lyl - 0.02, lz);
    glow(lx, lyl + 0.03, lz + 0.02, 0.7, (s) => (0.5 + 0.4 * s.nite) * s.lp); const lampPool = sheet(poolT, 2.0, 1.9, lx - 0.1, 1.15, B + 0.008, (s) => (0.2 + 0.4 * s.nite) * s.lp, { ...ADD, color: '#ffbe7a' });
    const [stx, , stz] = R.sideTable; put(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 14), '#8c6a48', stx, 0.288, stz); eb('#6e5238', stx - 0.015, stx + 0.015, 0, 0.276, stz - 0.015, stz + 0.015); put(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 12), '#6e5238', stx, 0.008, stz);
    eb('#c8664a', stx - 0.09, stx - 0.02, 0.3, 0.375, stz - 0.03, stz + 0.04); eb('#3f4f60', stx + 0.0, stx + 0.11, 0.3, 0.322, stz - 0.07, stz + 0.07); shadow(stx + 0.04, stz - 0.1, 0.6, 0.6, 0.35);

    // ---- plant left of the couch (terracotta pot, broad leaves), tall plant in the back-left corner, framed photos, bookshelf
    const [px, , pz2] = R.plant, POT = tn('#b8664a', 3, 0.08); for (let j = 0; j < 3; j++) V(POT[j], px - 0.12 - 0.01 * j, px + 0.12 + 0.01 * j, j * 0.1, j * 0.1 + 0.1, pz2 - 0.12 - 0.01 * j, pz2 + 0.12 + 0.01 * j); eb('#4a3628', px - 0.12, px + 0.12, 0.29, 0.305, pz2 - 0.12, pz2 + 0.12);
    for (let i = 0; i < 11; i++) { const a = hh(i * 2.3 + 5) * 6.283, L2 = 0.16 + 0.2 * hh(i * 3.7), y = 0.38 + 0.52 * hh(i * 1.9 + 1); eb('#3a5a30', px - 0.008, px + 0.008, 0.3, y, pz2 - 0.008, pz2 + 0.008).rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3);
      const x = px + Math.cos(a) * L2 * 0.8, z = pz2 + 0.04 + Math.sin(a) * L2 * 0.45, s = 0.11 + 0.07 * hh(i * 5.3); eb(pick(GRN, hh(i * 7.1)), x - s, x + s, y - 0.015, y + 0.015, z - s * 0.7, z + s * 0.7).rotation.set(0.5 * (hh(i) - 0.5), a, 0.5 * Math.cos(a)); }
    shadow(px, pz2 + 0.1, 0.8, 0.6, 0.4);
    { const x = -3.3, z = -1.72; for (let j = 0; j < 2; j++) V(['#e2d9c6', '#d3c9b4'][j], x - 0.13, x + 0.13, j * 0.11, j * 0.11 + 0.11, z - 0.13, z + 0.13); eb('#5a4030', x - 0.02, x + 0.02, 0.22, 1.1, z - 0.02, z + 0.02); for (let j = 0; j < 5; j++) clump(x + 0.08 * Math.sin(j * 2.1), 0.75 + j * 0.16, z + 0.05 * Math.cos(j * 1.7), 0.2 - j * 0.02, 12, j * 13 + 3, 0.09, 0.5); }
    const phm = [], PH = [['#f0b070', '#4a6a9a'], ['#9ccbf0', '#3e5a2e'], ['#e8c4a0', '#7a2e2a'], ['#c0d8e8', '#d06a3a']];
    R.photos.forEach(([x, y, w, h2], i) => { const [c1, c2] = PH[i % PH.length]; const tex = canvasTex(160, 160, (c, W2, H2) => { const g = c.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, c1); g.addColorStop(1, shade(c1, 0.8)); c.fillStyle = g; c.fillRect(0, 0, W2, H2);
        c.fillStyle = c2; if (i === 3) { c.beginPath(); c.moveTo(0, H2); c.lineTo(W2 * 0.3, H2 * 0.45); c.lineTo(W2 * 0.55, H2 * 0.75); c.lineTo(W2 * 0.75, H2 * 0.5); c.lineTo(W2, H2 * 0.8); c.lineTo(W2, H2); c.fill(); c.fillStyle = '#fff2c8'; c.beginPath(); c.arc(W2 * 0.7, H2 * 0.28, 14, 0, 7); c.fill(); }
        else { c.beginPath(); c.arc(W2 * 0.4, H2 * 0.55, 16, 0, 7); c.arc(W2 * 0.62, H2 * 0.56, 14, 0, 7); c.fill(); c.fillRect(W2 * 0.28, H2 * 0.65, W2 * 0.48, H2 * 0.4); } });
      eb(i % 2 ? '#2a2622' : '#8c6a48', x - w / 2 - 0.03, x + w / 2 + 0.03, y - h2 / 2 - 0.03, y + h2 / 2 + 0.03, B, B + 0.03); eb('#f4f1ea', x - w / 2, x + w / 2, y - h2 / 2, y + h2 / 2, B + 0.03, B + 0.035);
      phm.push(bx(new THREE.MeshBasicMaterial({ map: tex }), x - w / 2 + 0.04, x + w / 2 - 0.04, y - h2 / 2 + 0.04, y + h2 / 2 - 0.04, B + 0.035, B + 0.04).material); });
    const [sx0, sx1] = R.shelf, SW = tn('#d6b78c', 4, 0.07), SWb = tn('#bf9f76', 4, 0.06), sD = 0.34, sTop = 1.84, BK = ['#7a2e2a', '#2f4d6b', '#3e5a2e', '#d9a441', '#4a3a5a', '#c8664a', '#e8e2d6', '#4a7f7c'];
    for (let j = 0; j < 8; j++) { const y0 = j * 0.23; V(pick(SW, hh(j * 3.3)), sx0, sx0 + 0.045, y0, y0 + 0.23, B, B + sD); V(pick(SW, hh(j * 5.3 + 1)), sx1 - 0.045, sx1, y0, y0 + 0.23, B, B + sD); for (let i = 0; i < 5; i++) V(pick(SWb, hh(j * 7.1 + i * 2.9)), sx0 + 0.045 + i * 0.202, sx0 + 0.045 + (i + 1) * 0.202, y0, y0 + 0.23, B, B + 0.02 + 0.006 * hh(i + j * 3)); }
    for (let s = 0; s < 5; s++) { const y = 0.04 + s * 0.45; for (let i = 0; i < 4; i++) V(pick(SW, hh(s * 4.7 + i * 3.1 + 2)), sx0 + 0.045 + i * 0.2525, sx0 + 0.045 + (i + 1) * 0.2525, y - 0.035, y, B + 0.02, B + sD + (s === 4 ? 0.01 : 0)); if (s === 4) break;
      let x = sx0 + 0.07 + 0.05 * hh(s * 3.3); const xe = sx1 - 0.07 - (s === 2 ? 0.36 : s === 0 ? 0.3 : s === 3 ? 0.24 : 0); while (x < xe) { const w = 0.035 + 0.035 * hh(x * 13 + s), h2 = 0.22 + 0.13 * hh(x * 7 + s * 5); if (x + w > xe) break; const c = pick(BK, hh(x * 9.1 + s));
        if (hh(x * 3 + s) > 0.88) { const bk = eb(c, x, x + w, y, y + h2, B + 0.05, B + sD - 0.05); bk.rotation.z = -0.22; bk.position.x += 0.035; x += 0.05; } else V(c, x, x + w, y, y + h2, B + 0.04 + 0.03 * hh(x * 5), B + sD - 0.04 - 0.03 * hh(x * 11)); x += w + 0.006; }
      if (s === 2) { eb('#5b8fa8', xe + 0.08, xe + 0.2, y, y + 0.2, B + 0.1, B + 0.22); eb('#e2d9c6', xe + 0.22, xe + 0.3, y, y + 0.09, B + 0.12, B + 0.2); clump(xe + 0.26, y + 0.1, B + 0.16, 0.05, 6, 77, 0.04, 1.2); }
      if (s === 0) for (let i = 0; i < 2; i++) eb(['#c8774f', '#3f4f60'][i], xe + 0.04 + i * 0.13, xe + 0.16 + i * 0.13, y, y + 0.2, B + 0.06, B + sD - 0.04);   // storage boxes
      if (s === 3) { eb('#8c6a48', xe + 0.05, xe + 0.21, y, y + 0.2, B + 0.14, B + 0.16); eb('#f0c890', xe + 0.07, xe + 0.19, y + 0.02, y + 0.18, B + 0.16, B + 0.165); } }
    eb('#e2d9c6', sx0 + 0.12, sx0 + 0.3, sTop, sTop + 0.12, B + 0.08, B + 0.26); clump(sx0 + 0.21, sTop + 0.14, B + 0.17, 0.13, 14, 31, 0.07, 0.8); for (let i = 0; i < 4; i++) vine(sx0 + 0.08 + i * 0.09, sTop + 0.1, B + sD + 0.005 - (i % 2) * 0.04, 0.3 + 0.35 * hh(i * 3.1), i * 7);
    eb('#3f4f60', sx1 - 0.42, sx1 - 0.14, sTop, sTop + 0.1, B + 0.06, B + 0.28); eb('#c8774f', sx1 - 0.38, sx1 - 0.18, sTop + 0.1, sTop + 0.17, B + 0.08, B + 0.26);
    // armchair left of the rug (faces the coffee table): cream blocks, mustard pillow
    { const [ax0, ax1, az0, az1] = R.chair, AC = tn('#d9cdb8', 4, 0.06), ACd = tn('#bfb39c', 3, 0.06); for (let k = 0; k < 4; k++) { const z0 = az0 + k * (az1 - az0) / 4, z1 = z0 + (az1 - az0) / 4; V(pick(ACd, hh(k * 3.3)), ax0, ax1, 0.06, 0.16, z0, z1); V(pick(AC, hh(k * 5.1 + 1)), ax0 + 0.14, ax1, 0.16, 0.27 - 0.008 * hh(k), z0, z1); for (let j = 0; j < 3; j++) V(pick(AC, hh(k * 2.3 + j * 7.7)), ax0, ax0 + 0.14, 0.16 + j * 0.15, 0.16 + (j + 1) * 0.15, z0, z1); }
      for (const [z0, z1] of [[az0 - 0.1, az0], [az1, az1 + 0.1]]) for (let i = 0; i < 3; i++) V(pick(AC, hh(i * 4.9 + z0)), ax0 + i * (ax1 - ax0) / 3, ax0 + (i + 1) * (ax1 - ax0) / 3, 0.06, 0.4, z0, z1);
      eb('#d9a441', ax0 + 0.14, ax0 + 0.2, 0.28, 0.48, az0 + 0.18, az1 - 0.18).rotation.z = -0.2; for (const x of [ax0 + 0.05, ax1 - 0.05]) for (const z of [az0 - 0.05, az1 + 0.05]) eb('#3a2c22', x - 0.025, x + 0.025, 0, 0.06, z - 0.025, z + 0.025); shadow((ax0 + ax1) / 2, (az0 + az1) / 2, 1.1, 1.2, 0.42); }

    // ---- open kitchen: base run + backsplash tiles + upper cabinets (lit strip under them), fridge, island parallel to the lens, pendants, stool
    const [kx0, kx1, kz0, kz1] = R.counter, kH = R.counterH, KX = R.kitchenX, KE = 3.12, KD = 0.4, CAB = tn('#5c8085', 5, 0.11), TOPW = tn('#b98d5c', 4, 0.1), TILE = tn('#d6ddd7', 5, 0.05), FRG = tn('#c9d2d6', 3, 0.04), dw = (KE - KX) / 4;
    eb('#23282a', KX + 0.02, KE, 0, 0.05, B, B + KD - 0.04);
    for (let i = 0; i < 4; i++) { const x = KX + i * dw; V(pick(CAB, hh(i * 3.7 + 11)), x, x + dw - 0.008, 0.05, kH - 0.035, B, B + KD - 0.012 * hh(i * 5.3)); V(pick(TOPW, hh(i * 6.1 + 2)), x - (i ? 0 : 0.02), x + dw, kH - 0.035, kH - 0.004 * hh(i), B, B + KD + 0.03); eb('#d0b070', x + 0.09, x + dw - 0.09, kH - 0.11, kH - 0.095, B + KD - 0.012, B + KD + 0.012);
      V(pick(CAB, hh(i * 8.3 + 5)), x, x + dw - 0.008, 1.06, 1.62, B, B + 0.26 - 0.012 * hh(i * 2.1 + 3)); eb('#d0b070', x + dw - 0.07, x + dw - 0.05, 1.1, 1.2, B + 0.25, B + 0.272); }
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) V(pick(TILE, hh(i * 4.1 + j * 9.3 + 1)), KX + i * 0.102, KX + i * 0.102 + 0.1, kH + j * 0.107, kH + j * 0.107 + 0.105, B - 0.002, B + 0.01 + 0.006 * hh(i * 7.7 + j * 2.9));
    const strip = bx(basic('#ffc878'), KX + 0.04, KE - 0.04, 1.045, 1.06, B + 0.17, B + 0.21); sheet(poolT, 1.9, 1.0, (KX + KE) / 2, 0.8, B + 0.022, (s) => 0.16 + 0.14 * s.bl + 0.4 * s.nite - 0.12 * s.day, { ...ADD, color: '#ff8c38' }); for (const x of [KX + 0.2, (KX + KE) / 2, KE - 0.2]) glow(x, 0.99, B + 0.3, 0.36, (s) => 0.4 + 0.35 * s.nite - 0.3 * s.day);
    eb('#2b3033', KX + 0.3, KX + 0.6, kH - 0.004, kH + 0.004, B + 0.1, B + 0.32); eb('#c9ccd0', KX + 0.44, KX + 0.47, kH, kH + 0.2, B + 0.05, B + 0.08); eb('#c9ccd0', KX + 0.44, KX + 0.47, kH + 0.17, kH + 0.2, B + 0.05, B + 0.19);   // sink + tap
    eb('#c8664a', 2.9, 3.01, kH, kH + 0.12, B + 0.13, B + 0.25); eb('#2a2826', 2.92, 2.99, kH + 0.12, kH + 0.14, B + 0.15, B + 0.23); eb('#2a2826', 3.01, 3.04, kH + 0.03, kH + 0.1, B + 0.17, B + 0.21);   // kettle
    for (let i = 0; i < 3; i++) { eb(['#f1ede4', '#e6c98a', '#f1ede4'][i], 2.66 + i * 0.075, 2.72 + i * 0.075, kH, kH + 0.09 + 0.03 * (i % 2), B + 0.05, B + 0.11); eb('#8c6a48', 2.66 + i * 0.075, 2.72 + i * 0.075, kH + 0.09 + 0.03 * (i % 2), kH + 0.105 + 0.03 * (i % 2), B + 0.05, B + 0.11); }
    eb('#c49a66', 2.47, 2.63, kH, kH + 0.2, B + 0.02, B + 0.04).rotation.x = 0.12; eb('#b8664a', KX + 0.07, KX + 0.17, kH, kH + 0.08, B + 0.08, B + 0.18); clump(KX + 0.12, kH + 0.09, B + 0.13, 0.07, 10, 57, 0.05, 1.3);
    for (let j = 0; j < 6; j++) V(pick(FRG, hh(j * 3.3 + 8)), KE + 0.02, X - 0.02, j * 0.25, (j + 1) * 0.25, B, B + 0.48 - 0.008 * hh(j * 7.1));
    eb('#8a9298', KE + 0.02, X - 0.02, 0.985, 1.0, B + 0.47, B + 0.482); for (const [y0, y1] of [[0.55, 0.9], [1.08, 1.35]]) eb('#8a9298', KE + 0.06, KE + 0.08, y0, y1, B + 0.48, B + 0.5); for (let i = 0; i < 4; i++) eb(['#d9a441', '#c8664a', '#f1ede4', '#4a7f7c'][i], KE + 0.16 + 0.07 * (i % 2), KE + 0.22 + 0.07 * (i % 2), 1.1 + 0.09 * (i >> 1), 1.17 + 0.09 * (i >> 1), B + 0.478, B + 0.485);
    eb('#23282a', kx0 + 0.03, kx1 - 0.03, 0, 0.05, kz0 + 0.05, kz1 - 0.04);
    for (let i = 0; i < 5; i++) { const w = (kx1 - kx0) / 5, x = kx0 + i * w; V(pick(CAB, hh(i * 5.9 + 21)), x, x + w, 0.05, kH - 0.035, kz0 + 0.03, kz1 - 0.012 * hh(i * 3.1 + 4)); V(pick(TOPW, hh(i * 2.7 + 9)), x - (i ? 0 : 0.03), x + w + (i === 4 ? 0.03 : 0), kH - 0.035, kH - 0.004 * hh(i + 5), kz0 - 0.02, kz1 + 0.04); }
    const fb = put(new THREE.SphereGeometry(0.1, 12, 6, 0, 6.29, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#f1ede4', emissive: '#f1ede4', emissiveIntensity: 0.3, side: THREE.DoubleSide }), kx1 - 0.2, kH + 0.095, (kz0 + kz1) / 2); reg(fb.material, 0.3);
    for (let i = 0; i < 6; i++) { const a = i * 1.05, fx = kx1 - 0.2 + 0.04 * Math.cos(a), fz = (kz0 + kz1) / 2 + 0.04 * Math.sin(a), c = ['#e08a2a', '#c8402a', '#e0c040', '#7aa040', '#e08a2a', '#c8402a'][i]; V(c, fx - 0.025, fx + 0.025, kH + 0.035 + (i % 2) * 0.03, kH + 0.085 + (i % 2) * 0.03, fz - 0.025, fz + 0.025); }
    eb('#e8e2d6', kx0 + 0.16, kx0 + 0.23, kH, kH + 0.08, kz1 - 0.2, kz1 - 0.13); eb('#d9a441', kx0 + 0.3, kx0 + 0.37, kH, kH + 0.08, kz1 - 0.28, kz1 - 0.21); eb('#3f4f60', kx0 + 0.52, kx0 + 0.72, kH, kH + 0.02, kz0 + 0.1, kz1 - 0.12);
    shadow((kx0 + kx1) / 2, kz1 + 0.05, 1.6, 0.7, 0.45);
    const pend = []; for (const x of [kx0 + 0.3, kx1 - 0.3]) { const z = (kz0 + kz1) / 2; eb('#2c2c30', x - 0.004, x + 0.004, 1.56, H - 0.1, z - 0.004, z + 0.004);
      const sh = put(new THREE.ConeGeometry(0.12, 0.13, 14, 1, true), new THREE.MeshLambertMaterial({ color: '#d9a441', emissive: '#d9a441', emissiveIntensity: 0.3, side: THREE.DoubleSide }), x, 1.52, z); reg(sh.material, 0.3);
      pend.push(put(new THREE.SphereGeometry(0.035, 10, 8), basic('#ffe0a8'), x, 1.465, z)); glow(x, 1.45, z, 0.6, (s) => 0.12 + 0.6 * s.bl); }
    { const x = kx1 - 0.3, z = kz1 + 0.24; put(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), '#8c6a48', x, 0.3, z); for (let i = 0; i < 3; i++) { const a = i * 2.094; eb('#2c2c30', x + 0.07 * Math.cos(a) - 0.01, x + 0.07 * Math.cos(a) + 0.01, 0, 0.285, z + 0.07 * Math.sin(a) - 0.01, z + 0.07 * Math.sin(a) + 0.01); } shadow(x, z, 0.5, 0.5, 0.35); }

    // ---- foreground: bulb pendants and hanging planters on the beam at hangZ (top of the wides), low floor props (bottom of the wides)
    const hz = R.hangZ, hb = [];
    for (const x of [-0.9, 0.9]) { eb('#2c2c30', x - 0.004, x + 0.004, 1.72, H - 0.13, hz - 0.004, hz + 0.004); eb('#c8b070', x - 0.02, x + 0.02, 1.68, 1.73, hz - 0.02, hz + 0.02); hb.push(put(new THREE.SphereGeometry(0.05, 12, 8), basic('#ffe0a8'), x, 1.635, hz)); glow(x, 1.635, hz, 0.62, (s) => 0.1 + 0.6 * s.bl); }
    for (const x of [-1.8, 0, 1.8]) { for (const dx of [-0.07, 0.07]) eb('#cfc4a8', x + dx - 0.004, x + dx + 0.004, 1.9, H - 0.13, hz - 0.004, hz + 0.004); for (let j = 0; j < 2; j++) V(POT[j], x - 0.09 - 0.01 * j, x + 0.09 + 0.01 * j, 1.78 + j * 0.07, 1.85 + j * 0.07, hz - 0.09 - 0.01 * j, hz + 0.09 + 0.01 * j);
      clump(x, 1.93, hz, 0.15, 16, x * 5 + 2, 0.07, 0.8); for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; vine(x + 0.11 * Math.cos(a), 1.92, hz + 0.11 * Math.sin(a), 0.16 + 0.3 * hh(i * 3.7 + x), i * 5 + x * 3); } }
    { const [qx, , qz] = R.pouf, PF = tn('#d9a441', 3, 0.08); for (let j = 0; j < 3; j++) put(new THREE.CylinderGeometry(0.19 + (j === 1 ? 0.015 : 0), 0.19 + (j === 1 ? 0.015 : 0), 0.068, 12), PF[j], qx, 0.034 + j * 0.068, qz); shadow(qx, qz, 0.75, 0.75, 0.42);
      eb('#2f4d6b', qx + 0.3, qx + 0.52, 0, 0.03, qz - 0.2, qz - 0.03).rotation.y = 0.3; eb('#e8e2d6', qx + 0.32, qx + 0.5, 0.03, 0.055, qz - 0.19, qz - 0.05).rotation.y = 0.1;
      const [ux, , uz] = R.cushions; eb('#c8664a', ux - 0.19, ux + 0.19, 0, 0.08, uz - 0.19, uz + 0.19).rotation.y = 0.3; eb('#e2d9c6', ux - 0.17, ux + 0.17, 0.08, 0.15, uz - 0.17, uz + 0.17).rotation.y = -0.15; eb('#4a7f7c', ux - 0.15, ux + 0.15, 0.15, 0.21, uz - 0.15, uz + 0.15).rotation.y = 0.5; shadow(ux, uz, 0.8, 0.8, 0.42);
      const [bx0, , bz0] = R.basket, WK = tn('#b08a52', 4, 0.1); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const y0 = j * 0.07, y1 = y0 + 0.07, c = pick(WK, hh(i * 3.1 + j * 5.7)), q = 0.16 + 0.008 * j; if (i < 2) V(c, bx0 - q, bx0 + q, y0, y1, i ? bz0 + q - 0.025 : bz0 - q, i ? bz0 + q : bz0 - q + 0.025); else V(c, i === 2 ? bx0 - q : bx0 + q - 0.025, i === 2 ? bx0 - q + 0.025 : bx0 + q, y0, y1, bz0 - q, bz0 + q); }
      for (let i = 0; i < 9; i++) { const x = bx0 - 0.11 + 0.075 * (i % 3) + 0.02 * hh(i), z = bz0 - 0.11 + 0.075 * Math.floor(i / 3), c = i % 4 === 1 ? '#c8774f' : '#e8dcc4'; V(c, x, x + 0.08, 0.1, 0.2 + 0.07 * hh(i * 3.3), z, z + 0.08); } shadow(bx0, bz0, 0.7, 0.7, 0.4);
      for (const [x, z, r] of [[-0.32, 0.82, 0.3], [-0.2, 0.86, 0.1]]) eb('#c8664a', x - 0.035, x + 0.035, 0, 0.04, z - 0.07, z + 0.07).rotation.y = r; }
    flush();

    // ---- light sheets: window glow, sun / moon shafts (30 deg) and the pane patch on the floor at the stand spots, ceiling fixture
    const winG = sheet(softT, 3.0, 2.4, 0, (wy0 + wy1) / 2, B + 0.11, (s) => 0.12 * s.day + 0.14 * s.dusk + 0.28 * s.nite, ADD);
    const shaftT = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.4 * hh(i * 3.3)})`; c.fillRect(hh(i * 7.1) * w, 0, 2 + 5 * hh(i * 1.9), h); } });
    const shafts = [wy1 - 0.05, (wy0 + wy1) / 2].map((y) => { const L = (y - 0.02) / 0.5, m = sheet(shaftT, wx1 - wx0 - 0.1, L, 0, (y + 0.02) / 2, B + 0.02 + L * 0.866 / 2, (s) => 0.055 * s.day + 0.04 * s.nite, ADD); m.rotation.x = -Math.PI / 3; return m; });
    const patchT = canvasTex(192, 192, (c, w, h) => { c.fillStyle = '#000000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.shadowColor = '#ffffff'; c.shadowBlur = 8; for (const [a, b] of [[0.04, 0.3], [0.37, 0.63], [0.7, 0.96]]) for (const [p, q] of [[0.05, 0.27], [0.33, 0.95]]) c.fillRect(a * w, p * h, (b - a) * w, (q - p) * h); });
    const patch = sheet(patchT, wx1 - wx0, 1.73, 0.12, 0.021, B + 1.73 + 0.865, (s) => 0.28 * s.day + 0.2 * s.nite, ADD); patch.rotation.x = -Math.PI / 2; patch.renderOrder = 2;
    eb('#cfccc4', -0.16, 0.16, H - 0.05, H, -0.2, 0.12); const ceil = put(new THREE.SphereGeometry(0.11, 14, 8, 0, 6.29, 0, 1.6), basic('#fff2d6'), 0, H - 0.05, -0.04); ceil.rotation.x = Math.PI;
    // ---- lights: floor lamp, kitchen pendants + strip, window (day), moon, front fill, cold TV glow from the missing wall, warm bounce
    const mx = (wx0 + wx1) / 2, lampL = light('#ffc77e', lx - 0.1, 1.0, lz + 0.6), pendL = light('#ffcf90', (kx0 + kx1) / 2, 1.3, kz1 + 0.1), ucL = light('#ff9a48', (KX + KE) / 2, 0.9, B + 0.75), win = light('#dcebff', mx, (wy0 + wy1) / 2 + 0.2, B + 1.6), moon = light('#9fb6e8', mx, wy0 + 0.2, B + 0.9), front = light('#fff3e2', 0, 1.3, 3.2), tv = light('#8fb4ff', 0.2, 0.55, 2.4), warm = light('#ffd6a0', -1.6, 1.1, -0.4);
    const tint = new THREE.Color(), cN = new THREE.Color('#8ea2e6'), cW = new THREE.Color('#ffe4c4'), WHITE = new THREE.Color('#ffffff'), cDay = new THREE.Color('#fff0d4'), cMoon = new THREE.Color('#8fa8ee'), cDusk = new THREE.Color('#ffb48a'), cLamp = new THREE.Color('#ffc77e'), cLampN = new THREE.Color('#ff9a40'), cPool = new THREE.Color('#ffbe7a'), cPoolN = new THREE.Color('#ff8a30');
    return { frame(k2, n, M, t) { const key = clamp(M.key ?? 0.22), bl = M.bulb ?? 1, lp = M.lamp ?? bl, nite = Math.max(0, 1 - key / 0.25), day = clamp((key - 0.3) / 0.5), dusk = key >= 0.3 ? 1 - day : Math.min(1, key / 0.2);
      const fl = 0.75 + 0.15 * Math.sin(t * 9.3) + 0.1 * Math.sin(t * 23.1 + 1.3), cf = 0.88 + 0.12 * Math.sin(t * 11.3) * Math.sin(t * 6.1 + 1), s = { key, bl, lp, nite, day, dusk, fl, cf }, lvl = 0.5 + 0.55 * bl + 0.4 * key - 0.15 * nite;
      tint.copy(cN).lerp(cW, Math.min(1, bl * 1.2)).lerp(WHITE, key); for (const m of mats) { m.emissiveIntensity = m.userData.e * lvl; m.emissive.copy(m.color).multiply(tint); }
      for (const [m, fn] of FX) m.opacity = Math.max(0, fn(s));
      lampL.intensity = k2 * lp * (1 + 1.4 * nite); lampL.color.copy(cLamp).lerp(cLampN, nite); lampPool.material.color.copy(cPool).lerp(cPoolN, nite); warm.intensity = 0.8 * k2 * bl; pendL.intensity = 1.5 * k2 * bl; ucL.intensity = k2 * (0.45 + 0.45 * bl + 1.2 * nite) * (1 - 0.7 * day);
      win.intensity = 3.5 * k2 * key; moon.intensity = 0.7 * k2 * nite; front.intensity = k2 * (0.4 + 2.6 * key + 0.4 * bl) * (1 - 0.7 * nite); tv.intensity = 0.8 * k2 * nite * fl;
      shadeM.emissiveIntensity = 0.06 + (0.34 + 0.5 * nite) * lp; for (const m of phm) m.color.setScalar(0.4 + 0.4 * Math.max(Math.min(1, bl), key)); bulb.material.color.set('#ffe0a8').multiplyScalar(0.35 + 0.6 * lp); for (const b2 of [...pend, ...hb]) b2.material.color.set('#ffe0a8').multiplyScalar(0.32 + 0.63 * bl);
      strip.material.color.set('#ffc878').multiplyScalar(0.95 - 0.45 * day); ceil.material.color.set('#fff2d6').multiplyScalar(0.3 + 0.5 * key); flame.visible = day < 0.5;
      const sun = tint.copy(cMoon).lerp(cDay, day); for (const m of shafts) m.material.color.copy(sun); patch.material.color.copy(sun); winG.material.color.copy(cMoon).lerp(cDusk, dusk).lerp(cDay, day);
      paneN.material.color.copy(WHITE).multiplyScalar(0.85); paneK.material.opacity = dusk; paneD.material.opacity = day; paneL.material.opacity = 1 - day; paneD.material.color.copy(WHITE).multiplyScalar(0.8); } };
  }
  return { makeLivingRoom };
}
