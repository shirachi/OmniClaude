// set-shore.js: Sea of Galilee shore at dawn for the Fjällbacka adapter (spot `galileeShore`, ROOMS.galileeShore, 2026-12-15, peter-breakfast, John 21).
//   A pebble and sand beach at HERE, a calm lake across the frame (-z), low hills on the far shore, an old fishing boat pulled up on the left with its nets, a net drying on
//   poles on the right, and between two seat stones the flat hearth rock for a low charcoal fire (K.fire at SHORE.fire) with fish over the coals and bread on a slab.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (bx, canvasTex, shade, basic, light) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): every surface is instanced blocks with tone jitter (one InstancedMesh per tone). Canvas only for the sky gradient, glows and soft shadows.
// The whole look runs on mood `key` (1 = shoreDawn pink-gold .. 0 = shorePreDawn blue), so moodMix('shorePreDawn', 'shoreDawn', k) plays the sunrise inside a shot.
// Proof: reels/_set_shore_proof. Cameras az -35..35.
export const GROUND = -0.8;
const G0 = GROUND;

/** Galilee shore (SPOTS_FJ.galileeShore), stage-local chibi metres, heights above ground. Camera az 0 looks from the beach (+z) over the lake (-z) to the far hills.
 *  fire = hearth centre (use coals(K) below); two fish lie on sticks over it (tops under 0.25).
 *  slab = flat serving rock with bread and fish (ground point, top height slabH). seats = [left, right] sitting points: pose sit: 1, y: sitY, yaw -40..40 (the round seat stone,
 *    top seatH, lies just behind the point). stand = standing spots [left of the fire, right of the fire, at the water, by the boat].
 *  boat = beached boat { at, yaw (rad), len }: bow toward the fire, stern at the waterline. rack = the two poles of the drying net. shoreZ(x) = waterline z; the beach slopes
 *  down over the last 1.5 m before it. waterY = lake surface (wading: pos z < shoreZ(x) - 0.4, y = waterY - depth; the opaque water cuts the card). sun = where it rises.
 *  Keep y 0..0.25 props low in frame: aim mediums at lookH 0.25..0.3 so hearth and bread end above the caption band. */
export const SHORE = {
  fire: [0, G0 + 0.05, 0.2], slab: [0.45, G0, 0.52], slabH: 0.1, seatH: 0.25, sitY: 0.02,
  seats: [[-0.38, G0, -0.04], [0.38, G0, -0.04]],
  stand: [[-0.62, G0, 0.08], [0.56, G0, 0.0], [0.5, G0, -2.1], [-0.75, G0, -1.0]],
  boat: { at: [-2.5, G0, -2.35], yaw: -0.42, len: 3.3 }, rack: [[1.55, G0, -1.75], [3.0, G0, -2.1]], jar: [1.05, G0, -0.75],
  waterY: G0 - 0.07, sun: [7, 4.6, -60],
};
/** waterline z at x: a shallow bay; both arms of the beach run out into the lake far left and right */
export const shoreZ = (x) => { const s = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  return -3.15 + 0.28 * Math.sin(x * 0.45 + 0.6) + 0.12 * Math.sin(x * 1.3) - 10 * s(8, 17, -x) - 7 * s(9, 19, x); };
/** spot entry for SPOTS_FJ and moods for MOODS. key = 1 sunrise .. 0 blue hour; fog = haze over the lake; card = light on the characters */
export const SHORE_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'galileeShore' };
export const SHORE_MOODS = {
  shoreDawn:    { gain: '#fff0e2', lift: '#060304', sat: 1.1, exposure: 1.0, vig: 0.2, hour: 6.4, fjGain: '#fffaf8', fjExposure: 1.22, card: [1.0, 0.97, 0.93], fog: '#f6c6b0', key: 1 },     // the sun just over the hills: pink-gold sky, gold path on the lake
  shorePreDawn: { gain: '#b4c6f0', lift: '#060a18', sat: 0.9, exposure: 0.95, vig: 0.3, hour: 6.4, fjGain: '#eef0fb', fjExposure: 1.1, card: [0.86, 0.88, 1.0], fog: '#7f9cbe', key: 0 },   // blue hour: one pale band on the horizon, the coals are the only warm light
};

/** The low charcoal fire on the hearth: const fire = coals(K); fire.step(f) each frame (k 0.35 = coals, 0 = cold). K.fire with the hearth's size, its flames tamed to ember orange. */
export function coals(K, { seed = 3, pos = SHORE.fire } = {}) {
  const fire = K.fire({ pos, r: 0.25, seed, intensity: 2.4, dist: 3 });
  fire.obj.traverse((o) => { if (o.geometry?.type === 'ConeGeometry') o.material.color.set('#ff7a1e').multiplyScalar(0.95); });
  return { ...fire, step(f, k = 0.35) { fire.step(f, k); return this; } };
}

export function shoreSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color();
  /** voxel kit: add(tone, x, y0, z, w, h, d) (x, z centre, y0 bottom). tone = '#dawn' or '#dawn|#predawn'; one InstancedMesh per tone. look(k, tint, e): colours for key k
   *  (a single tone is multiplied by tint in the blue hour). basic = unlit (water, clouds, sky things), else Lambert with emissive = own tone. */
  function kit(grp, G, { E0 = 0.34, basic = false, shadow = true, cast = shadow } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4();
    return {
      add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() { for (const [t, L] of by) { const [a, b] = t.split('|'), m = basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: new THREE.Color(a), emissiveIntensity: E0, fog: false }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: new THREE.Color(a), b: b ? new THREE.Color(b) : null }); } by.clear(); },
      look(k, tint, e = 1) { for (const { m, a, b } of ms) { if (b) m.color.copy(b); else m.color.copy(a).multiply(tint); m.color.lerp(a, k); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } } };
  }

  function makeGalileeShore(grp) {
    const { G, canvasTex, shade, light } = tools(grp), S = SHORE, WY = S.waterY - G0;
    const V = kit(grp, G), FAR = kit(grp, G, { E0: 0.62, shadow: false }), W = kit(grp, G, { basic: true }), CL = kit(grp, G, { basic: true }), kits = [V, FAR];
    const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), clamp(k)).getHexString()}`, ramp = (R, u) => { let i = 0; while (i < R.length - 2 && u > R[i + 1][0]) i++; return mixHex(R[i][1], R[i + 1][1], (u - R[i][0]) / (R[i + 1][0] - R[i][0])); };
    const SAND = ['#cdae84', '#d6b990', '#c4a47a', '#dcc29b', '#d0b28a'], SAND2 = ['#b4946e', '#bc9d76', '#aa8a65', '#c2a47e'], WET = ['#86705a', '#7c6752', '#8f7962'];
    const STONE = ['#8d8880', '#9d978c', '#7b766f', '#aca598', '#6c6862'], BASALT = ['#565458', '#615f62', '#4b494e', '#6d6a6c'], PEB = [...STONE, '#b99d84', '#c9bfae', '#a88268', '#5c5a5e', '#d8cfbe'];
    const WOOD = ['#8a5f3c', '#7c5434', '#966a45', '#704b2e', '#a0754e'], WOODD = ['#5a3d28', '#634530', '#513622'], NET = ['#b99c6c', '#a98c5e', '#c6ab7c'], CORK = ['#c98a4e', '#b97a42'], LINEN = ['#e9dcc2', '#dccdb0', '#f2e8d2'];
    const REED = ['#8c8f52', '#9d9a5a', '#7a8148', '#b0a468', '#6c7642'], SHRUB = ['#5f7044', '#6b7c4c', '#54643c', '#78885a'];
    const hgt = (x, z) => { const d = z - shoreZ(x); return d > 1.5 ? 0 : lerp(-0.17, 0, ss(-0.5, 1.5, d)); };   // beach profile: level, then down into the lake

    // ---- sky: two gradient domes (blue hour below, sunrise faded in by key), stars, sun and halo. They hide the host town at every az.
    const radialT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const dome = (st, r, order) => { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m; };
    dome([[0, '#0a1634'], [0.28, '#142850'], [0.38, '#2c4a7c'], [0.425, '#52759f'], [0.452, '#86a3bb'], [0.472, '#c3c3c4'], [0.49, '#e2c4b0'], [0.51, '#7f9cb4'], [1, '#16283e']], 74, -5);
    const domeA = dome([[0, '#4a64a6'], [0.26, '#6f82b8'], [0.36, '#9a94c8'], [0.425, '#cf9fc2'], [0.46, '#f3aeac'], [0.483, '#ffcfa0'], [0.5, '#ffe6b8'], [0.52, '#e8b49c'], [1, '#5c5a6a']], 73.5, -4);
    const glow = (hex, p, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, s, 1); m.renderOrder = -3; grp.add(m); return m; };
    const halo = glow('#ffb878', S.sun, 40, 0.5), disc = glow('#fff0cc', S.sun, 7, 0.9);
    const starG = new THREE.Group(); grp.add(starG); const SK = kit(starG, G, { basic: true });
    for (let i = 0; i < 90; i++) { const a = (hh(i * 3.1) - 0.5) * 2.4, e = 0.2 + 0.6 * hh(i * 5.7), r = 70, s = 0.1 + 0.14 * hh(i * 7.9) ** 3; SK.add(pick(['#c8d6f2', '#9fb4dc', '#e6ecff'], hh(i)), Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r, s, s, s); }
    SK.add('#ffffff', -9, 21, -66, 0.42, 0.42, 0.1); SK.done();   // the morning star

    // ---- clouds: long flat voxel banks lit from below by the sunrise (gold belly, pink body, lilac top)
    const cloud = (ad, y, r, s, sd) => { const a = ad * Math.PI / 180, cx = Math.sin(a) * r, cz = -Math.cos(a) * r, n = 9; for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.5 + 1.5 * hh(sd + j * 1.7)) * s, x = cx + u * 6.2 * s * Math.cos(a), z = cz + u * 6.2 * s * Math.sin(a);
      CL.add('#ffd9a6|#6f87a6', x, y - 0.14 * s, z, w * 0.94, 0.16 * s, 1.0 * s); CL.add(pick(['#f7b3a4|#4f6a92', '#f3a6a2|#48628a'], hh(sd + j)), x, y, z, w, (0.3 + 0.3 * e) * s, 1.2 * s);
      if (hh(sd + j * 2.9) < 0.35 + 0.5 * e) CL.add(pick(['#d5a0bb|#3c5580', '#c99abc|#36507a'], hh(sd + j * 4.1)), x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.28 + 0.3 * e) * s, z, w * 0.62, (0.22 + 0.2 * e) * s, 1.0 * s); } };
    for (const [ad, y, s] of [[-62, 11, 1.1], [-49, 15.5, 0.9], [-40, 9.5, 0.95], [-29, 13.5, 1.15], [-19, 9.2, 0.7], [-11, 15, 1.0], [-2, 10.6, 0.8], [8, 17.5, 1.1], [15, 11.6, 0.75], [25, 14.6, 1.0], [34, 9.8, 0.9], [44, 16, 1.1], [52, 10.8, 1.0], [63, 13, 1.0], [-24, 21, 1.1], [1, 23, 1.2], [29, 22, 1.2]]) cloud(ad, y, 60, s, ad * 3.7 + 11);
    for (let i = 0; i < 19; i++) { const ad = -61 + i * 6.8 + 3 * hh(i * 4.7); cloud(ad, 6.3 + 2.6 * hh(i * 2.9), 63, 0.36 + 0.2 * hh(i * 7.1), i * 17.3 + 5); }   // low thin streaks over the ridge: seen by every medium

    // ---- the lake: staggered voxel tiles, colour by distance (slate near, sky-pale far), a broken gold path under the sun
    const base = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5d7f8c', fog: false })); base.position.y = G + WY - 0.1; grp.add(base);
    const WD = [[0, '#58828c'], [0.16, '#6c919c'], [0.36, '#9aa4b2'], [0.6, '#d6aeb0'], [0.82, '#f2c0a6'], [1, '#f8d0ac']], WN = [[0, '#2b4757'], [0.16, '#35566c'], [0.36, '#496b85'], [0.6, '#5b82a2'], [0.82, '#7fa0b8'], [1, '#9ab4c4']];
    const path = (x, z) => Math.abs(x - 0.3 - (S.sun[0] - 0.3) * (z / S.sun[2])) / (0.45 + 0.05 * -z);
    const tile = (x, z, w, d) => { const r = Math.hypot(x, z - 3), j = hh(x * 3.1 + z * 7.7), q = path(x, z), u = clamp(Math.log(r / 5.5) / Math.log(8)) + (j < 0.2 ? -0.06 : j > 0.86 ? 0.07 : 0), v = Math.round(clamp(u) * 24) / 24, gold = hh(x * 5.3 + z * 1.9) < 0.85 * Math.exp(-q * q * 1.3) * (0.35 + 0.65 * v);
      W.add(gold ? (j < 0.5 ? '#ffdfa8|#8ea9be' : '#ffd08e|#7f9cb4') : `${ramp(WD, v)}|${ramp(WN, v)}`, x, WY - 0.06, z, w, 0.06 + 0.012 * (j - 0.5), d); };
    const water = (z0, z1, w, d) => { for (let z = z0, r = 0; z > z1; z -= d, r++) { const X = Math.min(62, 9 + -z * 1.35); for (let x = -X + (r % 2) * w / 2; x < X; x += w) if (z < shoreZ(x) + 0.7) tile(x, z, w - 0.004, d - 0.003); } };
    water(-2.2, -9, 0.42, 0.16); water(-9, -17, 0.8, 0.3); water(-17, -30, 1.4, 0.55); water(-30, -50, 2.2, 1.0);
    // glints: small bright dashes that wink in closed form; denser on the sun path
    const NG = 420, glintM = new THREE.MeshBasicMaterial({ color: '#fff0c8', fog: false, transparent: true, opacity: 0.9 }), glints = new THREE.InstancedMesh(geo, glintM, NG); glints.frustumCulled = false; grp.add(glints);
    const GL = Array.from({ length: NG }, (_, i) => { const u = hh(i * 1.7), z = -3.8 - 34 * u * u, on = i % 3 < 2, x = on ? 0.3 + (S.sun[0] - 0.3) * (z / S.sun[2]) + (hh(i * 3.3) + hh(i * 4.7) - 1) * (0.8 + 0.09 * -z) : (hh(i * 3.3) - 0.5) * (14 - z * 1.8); return z > shoreZ(x) - 0.7 ? null : [x, z, (0.07 + 0.1 * hh(i * 5.1)) * (1 + -z * 0.05), 0.02 * (1 + -z * 0.08), 1.1 + 1.6 * hh(i * 6.3), hh(i * 8.9) * 6.283]; });
    // the lap of the water: two broken foam lines that breathe up and down the sand
    const FX = []; for (let x = -14; x < 15; x += 0.13) for (const r of [0, 1]) if (hh(x * 9.1 + r * 4) < (r ? 0.5 : 0.86)) FX.push([x, r, 0.1 + 0.07 * hh(x * 3.3 + r)]);
    const foamM = new THREE.MeshBasicMaterial({ color: '#fff2e4', fog: false }), foam = new THREE.InstancedMesh(geo, foamM, FX.length); foam.frustumCulled = false; grp.add(foam);

    // ---- far shore: three ridges of voxel columns (olive, mauve, rose) with haze between them, a fishing village at the water
    const RID = [{ r: 43, w: 6, h: 1.9, v: 1.5, T: ['#8b7d66|#3a5069', '#95866c|#405770', '#81745f|#364b63', '#7c7a5c|#385167'], f: 0.21, p: 1.2 }, { r: 50.5, w: 8, h: 3.1, v: 1.5, T: ['#a88a94|#405a78', '#b0919a|#466180', '#a0838f|#3b5472'], f: 0.13, p: 3.1 }, { r: 60, w: 9, h: 4.1, v: 1.5, T: ['#cf9fa6|#587594', '#d6a8ab|#5e7c9a', '#c898a2|#536f8e'], f: 0.09, p: 5.2 }];
    const ridH = (R, a) => R.h + R.v * (0.6 * Math.sin(a * R.f * 60 + R.p) + 0.4 * Math.sin(a * R.f * 137 + R.p * 2.1)) * 0.75;
    RID.forEach((R, n) => { const B = 0.7 + 0.16 * n; for (let r = R.r - R.w / 2; r < R.r + R.w / 2; r += B) { const u = (r - R.r + R.w / 2) / R.w, prof = Math.sin(Math.PI * (0.1 + 0.62 * u)); for (let a = -1.35; a < 1.35; a += B / r) { const h = Math.max(0.12, Math.round(ridH(R, a) * prof * (0.94 + 0.12 * hh(a * 91 + r)) / 0.22) * 0.22);
      FAR.add(pick(R.T, hh(a * 77.7 + r * 3.1)), Math.sin(a) * r, -0.2, -Math.cos(a) * r, B * 1.75, h + 0.2, B * 1.75); } } });
    for (let i = 0; i < 90; i++) { const a = -1.2 + 2.4 * hh(i * 2.3), r = 41.2 + 3 * hh(i * 4.1), s = 0.3 + 0.35 * hh(i * 7.3); FAR.add(pick(['#66683f|#22374a', '#70714a|#263c50'], hh(i)), Math.sin(a) * r, 0.1 + 0.28 * (r - 41), -Math.cos(a) * r, s * 1.5, s, s * 1.5); }   // scrub
    const lamps = []; for (let i = 0; i < 34; i++) { const a = (i < 22 ? -0.3 + 0.3 * hh(i * 3.7) : 0.42 + 0.2 * hh(i * 3.7)), r = 38.2 + 1.6 * hh(i * 5.1), y = 0.02 + 0.3 * (r - 38.2), w = 0.7 + 0.6 * hh(i * 1.3), h = 0.45 + 0.4 * hh(i * 2.9), x = Math.sin(a) * r, z = -Math.cos(a) * r;   // flat-roofed stone houses
      FAR.add(pick(['#d9bc98|#4a6079', '#cfae8a|#435970', '#e2c8a6|#526a84'], hh(i * 6.1)), x, y - 0.3, z, w, h + 0.3, w * 0.8); FAR.add('#b4927a|#3a4f66', x, y + h, z, w * 1.06, 0.07, w * 0.86); FAR.add('#6a5048|#1f3044', x + w * 0.15, y + 0.12, z + w * 0.41, 0.13, 0.2, 0.02); if (i % 5 === 1) lamps.push([x + w * 0.15, y + 0.22, z + w * 0.45]); }
    const lampS = lamps.map((p) => { const s = glow('#ffb060', p, 2.4, 0); s.renderOrder = 2; return s; });
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const haze = [[39.5, 1.5, 0.4], [46.5, 3.2, 0.42], [55, 5.0, 0.4]].map(([r, h, a], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI - 1.4, 2.8), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: a, side: THREE.DoubleSide })); m.position.y = G + h / 2 - 0.35; m.renderOrder = 1 - i * 0.1; m.userData.a = a; grp.add(m); return m; });

    // ---- the beach: fine sand tiles near the actors, coarse beyond, wet by the water; drifts of pebbles, stones, shells, wrack
    const drift = (x, z) => Math.sin(x * 1.1 + 0.7 * Math.sin(z * 0.9)) + Math.sin(z * 1.4 + x * 0.35);
    const sandT = (x, z) => { const d = z - shoreZ(x), n = drift(x, z), j = hh(x * 7.3 + z * 3.1); return d < 0.35 + 0.15 * hh(x * 2.1) ? pick(WET, j) : d < 0.9 && j < 0.5 ? pick(SAND2, hh(x + z * 9)) : n > 0.7 && j < 0.6 ? pick(SAND2, hh(x * 3 + z)) : pick(SAND, hh(x * 1.9 + z * 5.3)); };
    const sand = (x, z, s) => { const h = hgt(x, z), j = hh(x * 4.7 + z * 9.1); V.add(sandT(x, z), x, -0.45, z, s, 0.45 + h + 0.018 * (j - 0.5), s); };
    for (let x = -5 + 0.08; x < 5; x += 0.16) for (let z = -4.4; z < 5; z += 0.16) if (z > shoreZ(x) - 0.7) sand(x, z, 0.16);
    for (let x = -24 + 0.2; x < 24; x += 0.4) for (let z = -16; z < 12; z += 0.4) if (z > shoreZ(x) - 0.8 && !(Math.abs(x) < 5 && z > -4.6 && z < 4.9)) sand(x, z, 0.4);
    const clear = (x, z) => Math.hypot(x, z - 0.2) < 0.36 || Math.hypot(x - S.slab[0], z - S.slab[2]) < 0.2;
    for (let i = 0; i < 9000; i++) { const a = hh(i * 1.31) * 6.283, r = 7.5 * Math.sqrt(hh(i * 2.71)) * (0.3 + 0.7 * hh(i * 0.77)), x = Math.sin(a) * r, z = 0.3 + Math.cos(a) * r, dw = z - shoreZ(x), dens = 0.22 + 0.5 * ss(0.5, 1.4, drift(x, z)) + 0.6 * Math.exp(-((dw - 0.9) ** 2) * 3) + 0.3 * ss(1.8, 3, z);
      if (dw < -0.3 || clear(x, z) || hh(i * 3.97) > dens) continue; const s = 0.022 + 0.05 * hh(i * 5.3) ** 2.2, y = hgt(x, z); V.add(pick(PEB, hh(i * 7.1)), x, y - 0.008, z, s * (1 + 0.5 * hh(i)), s * 0.62, s * (1 + 0.4 * hh(i * 2))); }
    for (let i = 0; i < 170; i++) { const x = (hh(i * 1.9) - 0.5) * 15, z = shoreZ(x) + 0.1 + 8 * hh(i * 3.7) ** 1.5; if (clear(x, z) || (Math.abs(x) < 0.9 && z > -0.5 && z < 1.4)) continue; const s = 0.07 + 0.07 * hh(i * 4.3), y = hgt(x, z) - 0.015, T = hh(i * 8.3) < 0.4 ? BASALT : STONE; V.add(pick(T, hh(i * 6.1)), x, y, z, s * 1.4, s * 0.7, s * 1.1); V.add(pick(T, hh(i * 6.7)), x + 0.01, y + s * 0.65, z, s * 0.9, s * 0.35, s * 0.75); }
    for (let i = 0; i < 60; i++) { const x = (hh(i * 2.9) - 0.5) * 9, z = shoreZ(x) + 0.75 + 0.2 * Math.sin(x * 2.3) + 0.1 * hh(i); V.add(pick(['#5c5a3a', '#6c6844', '#4c4a32'], hh(i * 1.7)), x, hgt(x, z), z, 0.12 + 0.1 * hh(i * 3), 0.014, 0.03); }   // wrack line
    for (const [x, z, s] of [[0.78, 1.05, 1], [-0.8, 0.7, 0.8], [1.3, 0.2, 0.9], [-0.28, 1.35, 0.8], [-1.35, -0.5, 1], [0.1, -1.4, 0.9]]) { V.add('#f1e2d0', x, 0, z, 0.05 * s, 0.02, 0.04 * s); V.add('#e8c4b4', x, 0.015, z - 0.008, 0.032 * s, 0.014, 0.026 * s); }   // shells
    // a rounded stone: stacked voxel discs, lighter on top
    const rock = (K, cx, cz, rx, ry, rz, g, sd, T = STONE, flat = 0.75, y0 = 0) => { const ny = Math.max(1, Math.round(ry / g)); for (let iy = 0; iy < ny; iy++) { const q = (iy + 0.4) / ny, s = Math.sqrt(1 - (q * flat) ** 2), nx = Math.ceil(rx / g), nz = Math.ceil(rz / g);
      for (let ix = -nx; ix <= nx; ix++) for (let iz = -nz; iz <= nz; iz++) { const x = ix * g, z = iz * g, e = Math.hypot(x / (rx * s), z / (rz * s)); if (e > 1 + 0.12 * (hh(sd + ix * 7 + iz * 3 + iy) - 0.5)) continue; if (iy < ny - 1 && e < 0.45) continue; const j = hh(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
        K.add(shade(pick(T, j), 0.82 + 0.06 * Math.round(3.4 * q)), cx + x, y0 + iy * ry / ny - (iy ? 0 : 0.03), cz + z, g, ry / ny + (iy ? 0 : 0.03) + (iy === ny - 1 ? 0.012 * (j - 0.5) : 0), g); } } };
    // seat stones (round, just behind the seat points), the hearth slab, the serving slab
    for (const [x, , z] of S.seats) rock(V, x, z - 0.26, 0.2, S.seatH, 0.17, 0.05, x * 9, STONE, 0.45);
    rock(V, 0, 0.2, 0.34, 0.05, 0.28, 0.05, 3, BASALT, 0.2); rock(V, S.slab[0], S.slab[2], 0.21, S.slabH, 0.15, 0.045, 5, ['#a69c8c', '#b2a898', '#9a9080'], 0.35);
    for (const [x, z, rx, ry, rz, T] of [[-1.25, 0.55, 0.2, 0.17, 0.17, STONE], [-1.5, 0.82, 0.12, 0.1, 0.11, BASALT], [1.5, 0.45, 0.24, 0.2, 0.2, BASALT], [1.72, 0.8, 0.12, 0.1, 0.1, STONE], [0.95, -2.5, 0.3, 0.2, 0.22, BASALT], [0.5, -3.5, 0.34, 0.2, 0.22, BASALT], [1.6, -3.9, 0.42, 0.28, 0.28, STONE], [2.3, -3.35, 0.24, 0.2, 0.2, BASALT], [4.3, -3.2, 0.55, 0.42, 0.4, STONE], [5.2, -3.8, 0.4, 0.26, 0.3, BASALT], [-4.7, -2.4, 0.5, 0.36, 0.36, STONE], [-5.5, -3.1, 0.42, 0.28, 0.3, BASALT], [3.4, 0.6, 0.36, 0.3, 0.3, STONE], [-3.3, 0.5, 0.34, 0.26, 0.28, BASALT], [-2.6, 2.1, 0.3, 0.26, 0.24, STONE], [2.6, 2.3, 0.32, 0.28, 0.26, BASALT]]) rock(V, x, z, rx, ry, rz, rx > 0.25 ? 0.075 : 0.05, x * 7.7 + z, T, 0.78, hgt(x, z));

    // ---- breakfast: charcoal round the fire, two fish on sticks over the coals, loaves and a fish on the slab
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.05 + 0.17 * hh(i * 1.9), s = 0.025 + 0.025 * hh(i * 3.1); V.add(pick(['#2a2322', '#1f1a1a', '#3a2c28', '#6a625c'], hh(i * 4.7)), Math.sin(a) * r, 0.045, 0.2 + Math.cos(a) * r * 0.85, s * 1.3, s, s); }
    const fish = (K, x, y, z, s, T, dir = 1) => { const n = 11; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, h = (0.016 + 0.056 * Math.sin(Math.PI * (0.12 + 0.83 * u ** 0.8))) * s, w = 0.0155 * s, xx = x + dir * (-0.085 + 0.15 * u) * s; for (const [q, e, t, d] of [[-0.5, 0.34, 3, 0.03], [-0.16, 0.36, 2, 0.036], [0.2, 0.3, i % 3 === 1 && u > 0.3 ? 0 : 1, 0.028]]) K.add(T[t], xx, y + q * h, z, w, e * h + 0.001, d * s); }
      for (const [dx, q, h] of [[0.078, -0.012, 0.024], [0.09, 0.004, 0.02], [0.09, -0.024, 0.02], [0.102, 0.014, 0.022], [0.102, -0.036, 0.022]]) K.add(T[0], x + dir * dx * s, y + q * s, z, 0.014 * s, h * s, 0.014 * s);
      K.add(T[0], x, y + 0.032 * s, z, 0.045 * s, 0.014 * s, 0.012 * s); K.add('#1a1416', x - dir * 0.066 * s, y + 0.004 * s, z + 0.016 * s, 0.01 * s, 0.01 * s, 0.008 * s); K.add(T[0], x - dir * 0.046 * s, y - 0.012 * s, z + 0.018 * s, 0.005 * s, 0.026 * s, 0.003 * s); };
    const GRILL = ['#b8763e', '#c98a4c', '#d89c58', '#ecc48a'], SILV = ['#7f96a2', '#93abb5', '#a6bcc4', '#e4e6dc'];
    for (const x of [-0.24, 0.24]) for (const z of [0.16, 0.25]) { V.add(WOODD[0], x, 0.04, z, 0.022, 0.2, 0.022); V.add(WOODD[1], x + (z > 0.2 ? 0.012 : -0.012), 0.22, z, 0.02, 0.035, 0.02); }   // forked sticks
    for (const z of [0.16, 0.25]) V.add(WOOD[1], 0, 0.226, z, 0.56, 0.014, 0.014);
    fish(V, -0.11, 0.236, 0.256, 1.2, GRILL, 1); fish(V, 0.12, 0.236, 0.166, 1.2, GRILL, 1);
    const loaf = (x, y, z, s) => { [[0.058, 0.02, '#b06c2a'], [0.066, 0.02, '#c4823a'], [0.056, 0.016, '#d89a50'], [0.036, 0.01, '#e4b06a']].reduce((yy, [r, h, c]) => { V.add(c, x, yy, z, r * 2 * s, h * s, r * 0.9 * s); V.add(c, x, yy, z, r * 1.55 * s, h * s - 0.0006, r * 1.5 * s); V.add(c, x, yy, z, r * 0.9 * s, h * s - 0.0012, r * 1.9 * s); return yy + h * s; }, y); V.add('#f4dfb4', x, y + 0.0655 * s, z, 0.008 * s, 0.003 * s, 0.05 * s); V.add('#f4dfb4', x, y + 0.0655 * s, z, 0.05 * s, 0.0025 * s, 0.008 * s); };
    const [sx, , sz] = S.slab, sh = S.slabH; V.add(LINEN[0], sx, sh + 0.002, sz, 0.3, 0.008, 0.2); V.add('#a8563e', sx, sh + 0.009, sz + 0.085, 0.3, 0.003, 0.012); V.add('#a8563e', sx, sh + 0.009, sz - 0.085, 0.3, 0.003, 0.012);
    loaf(sx - 0.07, sh + 0.01, sz - 0.03, 1); loaf(sx + 0.07, sh + 0.01, sz - 0.045, 1); loaf(sx + 0.0, sh + 0.064, sz - 0.038, 0.92); fish(V, sx + 0.02, sh + 0.035, sz + 0.055, 0.95, GRILL, -1);

    // ---- the boat: lapped strakes of short blocks over a pointed hull, ribs, thwarts, mast with a furled sail, oar, nets over the side
    const bG = new THREE.Group(); bG.position.set(S.boat.at[0], G - 0.05, S.boat.at[2]); bG.rotation.set(0.07, S.boat.yaw, 0.035, 'YXZ'); grp.add(bG); const B = kit(bG, 0); kits.push(B);
    const L = S.boat.len, NS = 60, bw = (s, l) => 0.6 * Math.pow(Math.max(0, 1 - Math.abs(s) ** 2.5), 0.72) * (0.5 + 0.5 * Math.sqrt((l + 0.6) / 6)), by = (s) => 0.26 * Math.abs(s) ** 2.6;   // +x = bow
    for (let i = 0; i < NS; i++) { const s = ((i + 0.5) / NS) * 2 - 1, x = s * L / 2, y0 = by(s); for (let l = 0; l < 6; l++) { const w = bw(s, l), j = hh(i * 3.1 + l * 7.7), c = l === 5 ? pick(WOODD, j) : l === 4 ? pick(['#4f7a80', '#587f84', '#467076'], j) : pick(WOOD, hh(Math.floor(i / 10 + l * 0.37) * 5.3 + l * 2.9) * 0.75 + 0.25 * j);   // worn blue sheer strake
          for (const q of [-1, 1]) B.add(c, x, y0 + l * 0.088, q * (w + 0.006 * (j - 0.5)), L / NS + 0.012, 0.092, l === 5 ? 0.085 : 0.055); }
      B.add(pick(WOODD, hh(i)), x, y0 + 0.02, 0, L / NS + 0.01, 0.05, bw(s, 0) * 2); B.add(pick(WOOD, hh(i * 2.3)), x, y0 + 0.13, 0, L / NS + 0.002, 0.02, bw(s, 1) * 1.9); if (i % 8 === 4) for (const q of [-1, 1]) B.add(WOODD[2], x, y0 + 0.1, q * (bw(s, 4) - 0.045), 0.05, 0.4, 0.035); }
    B.add(WOODD[0], 0, -0.02, 0, L * 0.8, 0.06, 0.07);
    for (const q of [-1, 1]) for (let i = 0; i < 7; i++) B.add(pick(WOODD, hh(i + q)), q * (L / 2 - 0.05 + 0.02 * i), 0.14 + i * 0.1, 0, 0.1, 0.11, 0.085);   // stem and stern posts
    for (const x of [-0.95, -0.2, 0.62]) B.add(WOOD[2], x, 0.36, 0, 0.17, 0.04, 2 * bw(x / (L / 2), 4) - 0.04);
    for (let i = 0; i < 17; i++) B.add(i % 2 ? WOOD[4] : WOOD[0], 0.2, 0.1 + i * 0.12, 0, 0.075 - 0.0015 * i, 0.122, 0.075 - 0.0015 * i);   // mast
    for (let i = 0; i < 18; i++) { const u = (i + 0.5) / 18 - 0.5, sag = 0.06 * Math.cos(u * 3.1), xx = 0.2 + u * 1.9, yy = 1.86 + u * 0.62; B.add(WOODD[1], xx, yy + 0.06, 0.06, 0.12, 0.05, 0.05); B.add(pick(LINEN, hh(i * 3.3)), xx, yy - 0.07 - sag, 0.07, 0.112, 0.13 + 0.03 * hh(i), 0.13 + 0.02 * hh(i * 2)); if (i % 3 === 1) B.add('#8a6a42', xx, yy - 0.08 - sag, 0.07, 0.022, 0.17, 0.165); }   // furled sail on a slanting yard
    for (let i = 0; i < 12; i++) B.add(pick(WOOD, hh(i)), -0.75 - i * 0.1, 0.52 - i * 0.022, -0.36 + 0.01 * i, 0.11, 0.03, 0.035); for (let i = 0; i < 4; i++) B.add(WOOD[3], -1.95 - i * 0.07, 0.27 - i * 0.018, -0.24, 0.075, 0.02, 0.13);   // oar laid along
    // net heaped in the hull and hung over the near side (lattice of cords, knots, cork floats)
    for (let i = 0; i < 150; i++) { const u = hh(i * 1.7) * 2 - 1, v = hh(i * 2.9) * 2 - 1; if (u * u + v * v > 1) continue; B.add(pick(NET, hh(i * 4.1)), -0.55 + u * 0.28, 0.38 + 0.2 * (1 - u * u - v * v) * hh(i * 5.7), v * 0.3, 0.08 + 0.05 * hh(i), 0.018, 0.02); if (i % 14 === 0) B.add(pick(CORK, hh(i)), -0.55 + u * 0.28, 0.46, v * 0.28, 0.055, 0.045, 0.045); }
    const drape = (K, n, m, at, c = 0.011) => { for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = at(i, j), q = i < n ? at(i + 1, j) : null, r = j < m ? at(i, j + 1) : null, t = pick(NET, hh(i * 3.7 + j * 9.1)); K.add(t, p[0], p[1] - c, p[2], c * 2, c * 2, c * 2);
      for (const e of [q, r]) if (e) for (let k = 0; k < 2; k++) { const u = (k + 0.5) / 2; K.add(t, lerp(p[0], e[0], u), lerp(p[1], e[1], u) - c / 2, lerp(p[2], e[2], u), Math.max(c, Math.abs(e[0] - p[0]) / 2), Math.max(c, Math.abs(e[1] - p[1]) / 2), Math.max(c, Math.abs(e[2] - p[2]) / 2)); } } };
    drape(B, 11, 7, (i, j) => { const x = 0.42 + i * 0.075 + 0.01 * Math.sin(j * 1.9 + i), s = x / (L / 2), y = j === 0 ? 0.56 + by(s) : 0.585 + by(s) - j * 0.075 - 0.03 * Math.sin(i * 0.9); return [x, y, bw(s, 5) + (j === 0 ? -0.02 : 0.06 + 0.012 * j + 0.012 * Math.sin(i * 2.1 + j))]; });
    for (let i = 0; i < 6; i++) B.add(CORK[i % 2], 0.46 + i * 0.15, 0.03 + 0.02 * hh(i) + by(0.4), 0.72 + 0.01 * i, 0.05, 0.045, 0.045);
    // rope from the bow to a stake, coil, fish basket, float basket, water jar
    const bowX = S.boat.at[0] + Math.cos(S.boat.yaw) * (L / 2), bowZ = S.boat.at[2] - Math.sin(S.boat.yaw) * (L / 2); for (let i = 0; i < 9; i++) { const u = i / 8; V.add(NET[i % 3], lerp(bowX, -0.2, u), lerp(0.5, 0.12, u) - 0.16 * Math.sin(Math.PI * u), lerp(bowZ, -0.95, u), 0.09, 0.022, 0.05); } V.add(WOODD[1], -0.18, -0.02, -0.94, 0.05, 0.22, 0.05);
    const basket = (x, z, s, F) => { const y = hgt(x, z); for (let l = 0; l < 4; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = (0.13 + 0.012 * l) * s; V.add(pick(['#a87c46', '#97703e', '#b88a52'], hh(i + l * 5 + x)), x + Math.sin(a) * r, y + l * 0.045 * s, z + Math.cos(a) * r, 0.072 * s, 0.047 * s, 0.072 * s); } V.add('#5c4426', x, y, z, 0.2 * s, 0.13 * s, 0.2 * s); F(x, y + 0.17 * s, z); };
    basket(-1.02, -0.72, 1, (x, y, z) => { fish(V, x - 0.02, y, z + 0.06, 1.1, SILV, 1); fish(V, x + 0.03, y + 0.02, z - 0.01, 1.1, SILV, -1); fish(V, x, y + 0.045, z + 0.03, 1.1, SILV, 1); fish(V, x - 0.01, y + 0.01, z - 0.07, 1.1, SILV, 1); });
    basket(1.36, -1.0, 0.95, (x, y, z) => { for (let i = 0; i < 7; i++) V.add(pick(CORK, hh(i)), x + 0.16 * (hh(i * 3) - 0.5), y - 0.02 + 0.03 * hh(i * 2), z + 0.16 * (hh(i * 5) - 0.5), 0.06, 0.05, 0.05); });
    { const [x, , z] = S.jar, C = ['#b0683e', '#bd7548', '#a45d36']; [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((y, [r, h], i) => { V.add(C[i % 3], x, y, z, r * 2, h, r * 1.4); V.add(C[(i + 1) % 3], x, y, z, r * 1.4, h, r * 2); return y + h; }, 0); for (const q of [-1, 1]) { V.add(C[2], x + q * 0.085, 0.24, z, 0.05, 0.02, 0.025); V.add(C[2], x + q * 0.105, 0.18, z, 0.02, 0.08, 0.025); } }
    for (let i = 0; i < 26; i++) { const a = i * 0.52, r = 0.13 - 0.002 * i; V.add(NET[i % 3], -0.72 + Math.sin(a) * r, 0.02 * Math.floor(i / 12), -1.35 + Math.cos(a) * r, 0.06, 0.024, 0.06); }

    // ---- drying net on two poles (right)
    const [[ax, , az], [cx, , cz]] = S.rack; for (const [x, , z] of S.rack) { for (let i = 0; i < 10; i++) V.add(pick(WOODD, hh(i * 2.3 + x)), x + 0.008 * Math.sin(i * 1.9), -0.05 + i * 0.13, z, 0.06, 0.132, 0.06); V.add(WOOD[1], x - 0.04, 1.24, z, 0.03, 0.09, 0.04); V.add(WOOD[1], x + 0.04, 1.24, z, 0.03, 0.09, 0.04); }
    for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12 * 1.12 - 0.06; V.add(pick(WOOD, hh(i * 1.9)), lerp(ax, cx, u), 1.235, lerp(az, cz, u), 0.15, 0.042, 0.05); }
    drape(V, 16, 10, (i, j) => { const u = 0.04 + 0.92 * i / 16, sw = 0.05 * Math.sin(i * 0.8) * j / 10, sag = 0.1 * Math.sin(Math.PI * u) * j / 10; return [lerp(ax, cx, u) + 0.02 * Math.sin(j * 0.9 + i * 0.3), 1.23 - j * (0.092 - 0.016 * Math.abs(Math.sin(i * 0.42))) - sag, lerp(az, cz, u) + 0.04 + sw]; }, 0.009);
    for (let i = 0; i < 9; i++) { const u = 0.06 + 0.88 * i / 8; V.add(CORK[i % 2], lerp(ax, cx, u), 0.2 + 0.1 * Math.abs(Math.sin(i * 0.84)) - 0.1 * Math.sin(Math.PI * u), lerp(az, cz, u) + 0.05, 0.05, 0.05, 0.05); }
    for (let i = 0; i < 9; i++) V.add(pick(['#a8927a', '#b49e86', '#9a846c'], hh(i * 2.7)), 0.15 + i * 0.1, 0.004 * i, -1.75 - 0.03 * i + 0.02 * Math.sin(i), 0.11, 0.075 - 0.003 * i, 0.08); V.add('#9a846c', 0.55, 0.06, -1.9, 0.04, 0.14, 0.04);   // driftwood
    // lens end of the beach (wides): a net spread to dry on the sand with its float line, a bleached log
    drape(V, 15, 11, (i, j) => [0.2 + i * 0.078 + 0.03 * Math.sin(j * 0.9) + 0.14 * j / 11, 0.022 + 0.025 * Math.max(0, Math.sin(i * 0.9 + j * 0.6)), 2.0 + j * 0.095 + 0.035 * Math.sin(i * 0.7)], 0.008); for (let i = 0; i < 9; i++) V.add(pick(CORK, hh(i * 3)), 0.22 + i * 0.145, 0, 1.96 + 0.035 * Math.sin(i * 1.4), 0.06, 0.05, 0.05);
    for (let i = 0; i < 18; i++) { const u = i / 17, r = 0.14 - 0.05 * u; for (const [q, e] of [[0, 1], [1, 0.62]]) V.add(pick(['#b8a48c', '#c6b29a', '#a8947c', '#d2c0a8'], hh(i * 2.3 + q * 7)), -1.15 + 0.95 * u, q * r * 0.62 - 0.02, 2.75 - 0.32 * u + 0.015 * Math.sin(i), 0.06, r * 0.66, r * 1.25 * e); } V.add('#a8947c', -0.72, 0.12, 2.6, 0.045, 0.15, 0.045); V.add('#b8a48c', -0.69, 0.25, 2.58, 0.04, 0.09, 0.04);

    // ---- a second boat riding at anchor, far out right; reeds, dry grass (framing), shrubs on the arms of the bay
    const aG = new THREE.Group(); grp.add(aG); const A = kit(aG, 0, { shadow: false }); kits.push(A);
    for (let i = 0; i < 16; i++) { const s = ((i + 0.5) / 16) * 2 - 1, w = bw(s, 4); for (let l = 0; l < 4; l++) for (const q of [-1, 1]) A.add(l === 3 ? WOODD[0] : pick(WOOD.slice(0, 4), hh(i + l * 3)), s * 1.5, by(s) + l * 0.11 - 0.08, q * w * (0.7 + 0.1 * l), 0.2, 0.115, 0.07); A.add(WOODD[1], s * 1.5, by(s), 0, 0.2, 0.05, w * 1.6); }
    A.add(WOODD[0], 0.1, 0, 0, 0.07, 2.0, 0.07); for (let i = 0; i < 9; i++) A.add(pick(LINEN, hh(i)), 0.1 + (i - 4) * 0.19, 1.66 + (i - 4) * 0.06, 0.05, 0.2, 0.14, 0.13); A.done();
    const sways = [], clump = (x, z, n, h, r, sd, T = REED) => { const g = new THREE.Group(); g.position.set(x, G + hgt(x, z) - 0.02, z); grp.add(g); const K = kit(g, 0, { cast: false }); kits.push(K);
      for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, q = r * Math.sqrt((i + 0.3) / n), h1 = h * (0.5 + 0.5 * hh(sd + i * 1.7)), lx = (hh(sd + i * 3.3) - 0.5) * 0.35, c = pick(T, hh(sd + i * 5.9)); for (let k = 0; k < 4; k++) K.add(c, Math.sin(a) * q + lx * h * ((k + 0.5) / 4) ** 2, h1 * k / 4, Math.cos(a) * q, 0.022 - 0.003 * k, h1 / 4 + 0.005, 0.022 - 0.003 * k); if (T === REED && i % 4 === 0) K.add('#8a6238', Math.sin(a) * q + lx * h, h1, Math.cos(a) * q, 0.032, 0.1, 0.032); } K.done(); sways.push([g, sd]); };
    for (const [x, z, n, h, r] of [[-3.95, -3.35, 34, 0.95, 0.42], [-5.0, -3.5, 30, 1.05, 0.45], [3.75, -3.3, 34, 0.9, 0.4], [4.7, -3.0, 24, 0.75, 0.35], [2.75, -3.75, 22, 0.8, 0.28], [-6.6, -3.2, 30, 1.1, 0.5], [6.4, -3.3, 30, 1.0, 0.5]]) clump(x, z, n, h, r, x * 3.1);
    for (const [x, z, n, h, r] of [[-1.2, 1.02, 24, 0.34, 0.15], [1.24, 0.98, 24, 0.34, 0.15], [-0.54, 1.5, 22, 0.3, 0.14], [0.55, 1.46, 22, 0.3, 0.14], [-1.9, 0.2, 14, 0.3, 0.14], [2.1, 0.0, 14, 0.32, 0.14], [-2.4, 3.4, 26, 0.55, 0.24], [2.2, 3.6, 26, 0.55, 0.24], [-0.95, 3.35, 30, 0.42, 0.2], [1.1, 3.5, 30, 0.42, 0.2]]) clump(x, z, n, h, r, x * 5.3 + z, ['#b8a468', '#a8945a', '#c8b67c', '#93894e']);
    for (let i = 0; i < 90; i++) { const l = i % 2 ? -1 : 1, x = l * (10 + 12 * hh(i * 1.9)), z = shoreZ(x) + 0.8 + 6 * hh(i * 3.1), s = 0.25 + 0.4 * hh(i * 4.7); for (let k = 0; k < 7; k++) { const q = hh(i * 5 + k * 2.3), a = k * 2.4; FAR.add(shade(pick(SHRUB, hh(i + k)), 0.8 + 0.25 * k / 6), x + Math.sin(a) * s * 0.5, k * 0.11 * s, z + Math.cos(a) * s * 0.5, s * (0.5 + 0.3 * q), s * 0.5, s * (0.5 + 0.3 * q)); } }
    V.done(); FAR.done(); W.done(); CL.done(); B.done();

    // ---- soft contact shadows under the big things (the characters are unlit cards: these ground them too)
    const sh3 = (x, z, w, d, a, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialT, color: '#2a1a22', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, G + 0.022, z); m.rotation.y = ry; m.renderOrder = 1; grp.add(m); };
    sh3(S.boat.at[0] + 0.1, S.boat.at[2] + 0.35, 4.6, 2.1, 0.75, S.boat.yaw); for (const [x, , z] of S.seats) sh3(x, z - 0.1, 0.95, 0.75, 0.7); sh3(S.slab[0], S.slab[2], 0.75, 0.6, 0.6); sh3(0, 0.2, 1.1, 0.9, 0.5); sh3(S.jar[0], S.jar[2], 0.5, 0.45, 0.6); sh3(-1.02, -0.72, 0.6, 0.55, 0.6); sh3(1.36, -1.0, 0.6, 0.55, 0.6);

    // ---- gulls: four far birds gliding in closed form
    const birds = [[-14, 8.2, -34, 0.9, 0.4], [-11.5, 9, -36, 0.8, 1.9], [9, 10.5, -38, 0.9, 3.3], [17, 8.6, -33, 1, 4.4]].map(([x, y, z, s, p]) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, m); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, (i === 1 ? 0.05 : i ? 0.03 : 0) * s, 0); o.add(b); } g.add(o); return o; }), b = new THREE.Mesh(geo, m); b.scale.set(0.12 * s, 0.1 * s, 0.4 * s); g.add(b); grp.add(g); return { g, m, w, x, y, z, p }; });

    // ---- light: low sun from the lake side (warm rim on sand and boat), cool sky fill from behind the lens, a soft bounce on the group
    const key = light('#ffd2a8', 7, 5.5, -9), fill = light('#d8d4f0', -3, 5, 7), bounce = light('#ffe0c0', 0.4, 1.5, 2.2);
    const coal = light('#ff8a3c', 0, 0.42, 0.22), pool = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialT, color: '#ff7426', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); pool.position.set(0, G + 0.024, 0.2); pool.renderOrder = 2; grp.add(pool);   // the coals' warm pool on the stones (strongest in the blue hour)
    const PRE = new THREE.Color(0.46, 0.56, 0.8), WHITE = new THREE.Color(1, 1, 1), fogC = new THREE.Color(), M4 = new THREE.Matrix4();
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1);
      for (const K of kits) K.look(k, PRE, K === FAR ? 1 : lerp(1.35, 1, k)); W.look(k, WHITE); CL.look(k, WHITE);
      domeA.material.opacity = k; starG.visible = k < 0.6; halo.material.opacity = 0.62 * k; disc.material.opacity = ss(0.35, 1, k); disc.position.y = halo.position.y = G + S.sun[1] - 3.5 * (1 - k);
      base.material.color.set('#2b4757').lerp(_c.set('#58828c'), k);
      key.intensity = lerp(8, 62, k) * k2; key.color.set('#9fc0ec').lerp(_c.set('#ffd0a4'), k); fill.intensity = lerp(6, 15, k) * k2; fill.color.set('#8fb0e6').lerp(_c.set('#dcd2ec'), k); bounce.intensity = lerp(0.5, 2.2, k) * k2;
      const fl = 1 + 0.07 * Math.sin(t * 7.1) + 0.05 * Math.sin(t * 12.7 + 1); coal.intensity = lerp(3.6, 0.35, k) * k2 * fl; pool.material.opacity = lerp(0.92, 0.16, k) * fl;
      fogC.set(M.fog ?? '#f6c6b0'); haze.forEach((m, i) => { m.material.color.copy(fogC); m.material.opacity = m.userData.a * (1 + 0.08 * Math.sin(t * 0.35 + i * 2)); });
      lampS.forEach((s, i) => { s.material.opacity = (1 - k) * (0.75 + 0.1 * Math.sin(t * 2.3 + i * 1.7)); });
      glintM.color.set('#b9cede').lerp(_c.set('#fff0c4'), k); GL.forEach((g, i) => { const a = g ? Math.max(0, Math.sin(t * g[4] + g[5])) ** 2 * lerp(0.6, 1, k) : 0; M4.makeScale(g ? g[2] * a + 1e-5 : 1e-5, 0.004, g ? g[3] : 1e-5); M4.setPosition(g ? g[0] : 0, G + WY + 0.012, g ? g[1] : 0); glints.setMatrixAt(i, M4); }); glints.instanceMatrix.needsUpdate = true;
      foamM.color.set('#8fb0c8').lerp(_c.set('#fff0e2'), k); FX.forEach(([x, r, w], i) => { const z = shoreZ(x) + 0.02 - r * 0.2 + (0.09 + 0.04 * r) * Math.sin(t * 0.9 + x * 0.35 - r * 1.1) + 0.02 * Math.sin(x * 5.1); M4.makeScale(w, 0.014, 0.035 + 0.02 * hh(i * 1.3)); M4.setPosition(x, G + WY + 0.012 + (r ? 0 : 0.012), z); foam.setMatrixAt(i, M4); }); foam.instanceMatrix.needsUpdate = true;
      aG.position.set(6.6, G + WY + 0.02 + 0.02 * Math.sin(t * 0.8), -12.5); aG.rotation.set(0.02 * Math.sin(t * 0.7 + 1), 0.5, 0.015 * Math.sin(t * 0.9));
      for (const [g, sd] of sways) g.rotation.z = 0.03 * Math.sin(t * 1.1 + sd) + 0.012 * Math.sin(t * 2.7 + sd * 2);
      for (const b of birds) { b.g.position.set(b.x + 1.6 * Math.sin(t * 0.16 + b.p), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z); b.g.rotation.y = 1.2 + 0.4 * Math.sin(t * 0.16 + b.p); const fl = 0.35 * Math.sin(t * 5 + b.p * 3) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.p)); b.w[0].rotation.z = -fl - 0.15; b.w[1].rotation.z = fl + 0.15; b.m.color.set('#5a7696').lerp(_c.set('#fff4ea'), k); }
    } };
  }
  return { makeGalileeShore };
}
