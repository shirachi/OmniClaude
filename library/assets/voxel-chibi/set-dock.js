// set-dock.js: a small wooden river dock, London 1529, for the Fjällbacka adapter (spot `woodDock`, ROOMS.woodDock, 2026-12-15, bishop-bought-bibles s04 s12 s13).
//   A plank dock runs from the lens out over the Thames on timber piles to a cross head; a strand on the far left curls round behind the head as a low spit (the far bonfire burns on it);
//   across open water old London: timber-framed houses with thatch roofs, plain square church towers, a post windmill. No electric light, no modern boats.
//   Prop: dockShip(K), a round-hulled one-mast ship that glides in behind the cross head, its side flap falling open on rows of Bibles.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (canvasTex, light) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter. The look runs on mood `key` (1 = dockDawn blue and gold .. 0 = dockDusk plum and ember).
// Proof: reels/_set_dock_proof. Cameras az -35..35.
export const GROUND = -0.8;
const G0 = GROUND;

/** Dock layout (SPOTS_FJ.woodDock), stage-local chibi metres, heights above the deck. Camera az 0 looks from the land end (+z) down the dock over the river (-z).
 *  deck = the long walk { x half width, z from head to land }; head = the cross head { x0, x1, z0, z1 } (the ship lies behind it). walk = clear lane half width; dock goods sit outside it.
 *  stand = [middle of the dock, beside it, cross head left (s13 bishop), cross head second man]. sign = the left edge pile, for K.sign (post 1.15; wides from az >= 0 only: it crowds the az -18 frame).
 *  fire = the far bonfire on the spit (use farFire(K)); seen from az -18 left of a figure at stand[0]. waterY = river surface. berth = ship centre when x = 1. */
export const DOCK = {
  deck: { x: 0.95, z0: -1.4, z1: 9.6 }, head: { x0: -3.3, x1: 2.6, z0: -2.6, z1: -1.4 }, walk: 0.5,
  stand: [[0, G0, 0.6], [0.42, G0, 0.5], [-1.95, G0, -1.8], [-1.2, G0, -1.95]], sign: [-1.0, G0, 0.05],
  fire: [1.3, G0 - 0.4, -9.7], waterY: G0 - 0.6, berth: [0.85, G0 - 0.6, -3.6], shipLen: 4.9, sun: [-9, 12, -60], ember: [10.5, 1.2, -60],
};
/** spot entry for SPOTS_FJ and moods for MOODS. key = 1 morning .. 0 dusk; fog = haze over the river; card = light on the characters */
export const DOCK_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'woodDock' };
export const DOCK_MOODS = {
  dockDawn: { gain: '#fffaf0', lift: '#030406', sat: 1.08, exposure: 1.0, vig: 0.16, hour: 6.4, fjGain: '#fffdf8', fjExposure: 1.1, card: [1.0, 0.98, 0.94], fog: '#ffe0b0', key: 1 },    // new morning: clear blue over a gold horizon, green river
  dockDusk: { gain: '#ffd9cc', lift: '#0c0616', sat: 1.08, exposure: 0.96, vig: 0.32, hour: 6.4, fjGain: '#fff0ee', fjExposure: 1.1, card: [0.98, 0.86, 0.84], fog: '#c4686a', key: 0 },   // after sunset: plum sky, ember band behind the roofs
};

// ---- shared voxel helpers (take THREE, so the set and the ship prop use the same ones)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => lerp(v, q[i], clamp(k)))); }, shd = (h, k) => hex(rgb(h).map((v) => v * k));
const ramp = (R, u) => { let i = 0; while (i < R.length - 2 && u > R[i + 1][0]) i++; return mixHex(R[i][1], R[i + 1][1], (u - R[i][0]) / (R[i + 1][0] - R[i][0])); };
/** voxel kit: add(tone, x, y0, z, w, h, d) (x, z centre, y0 bottom). tone = '#dawn' or '#dawn|#dusk'; one InstancedMesh per tone. look(k, tint, e): colours for key k. basic = unlit. */
function vox(THREE, grp, G, { E0 = 0.34, basic = false, shadow = true, cast = shadow } = {}) {
  const geo = new THREE.BoxGeometry(1, 1, 1), by = new Map(), ms = [], M4 = new THREE.Matrix4();
  return {
    add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
    done() { for (const [t, L] of by) { const [a, b] = t.split('|'), m = basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: new THREE.Color(a), emissiveIntensity: E0, fog: false }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
      for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
      im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: new THREE.Color(a), b: b ? new THREE.Color(b) : null }); } by.clear(); },
    look(k, tint, e = 1) { for (const { m, a, b } of ms) { if (b) m.color.copy(b); else m.color.copy(a).multiply(tint); m.color.lerp(a, k); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } },
  };
}
const OAK = ['#8f6a48', '#84603f', '#9b7552', '#785638', '#a5805c'], OAKD = ['#5b4230', '#664b36', '#4f3828'], GREY = ['#a89276', '#b39d80', '#9c866b', '#bda88b', '#937d63'], ROPE = ['#c9ad7c', '#b89b6a', '#d6bd90'], LINEN = ['#f0e4ca', '#e6d8ba', '#f6ecd6', '#dfcfae'], IRON = '#4a4648', GOLD = '#f2c352';
const COVERS = ['#2f5f9e', '#2f5f9e', '#8e2f2a', '#3a6fb0', '#6b3a24', '#2f5a48', '#274d84', '#a8442f'];   // the small blue Bible of s04 leads
/** round barrel: rings of crossed slabs, bulged, with iron hoops */
function barrel(V, x, y, z, s = 1, sd = 0, lid = OAK[2]) {
  for (let l = 0; l < 7; l++) { const r = (0.15 + 0.035 * Math.sin(Math.PI * (l + 0.5) / 7)) * s, hoop = l === 1 || l === 5, h = 0.075 * s; for (let q = 0; q < 3; q++) { const w = [2, 1.62, 0.95][q] * r, d = [0.95, 1.62, 2][q] * r; V.add(hoop ? IRON : pick(OAK, hash(sd + l * 0.01 + q * 3.3)), x, y + l * h, z, w + (hoop ? 0.012 : 0), h, d + (hoop ? 0.012 : 0)); } }
  V.add(lid, x, y + 0.525 * s, z, 0.24 * s, 0.006, 0.24 * s); V.add(OAKD[1], x + 0.03 * s, y + 0.531 * s, z, 0.02, 0.004, 0.22 * s);
}
/** slatted crate with corner posts and a plank lid */
function crate(V, x, y, z, w = 0.42, h = 0.32, d = 0.36, sd = 0) {
  V.add('#3a281c', x, y + 0.01, z, w - 0.05, h - 0.03, d - 0.05); const n = 3, sh = h / n;
  for (let l = 0; l < n; l++) for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) V.add(pick(GREY, hash(sd + l * 7 + i * 3 + q)), x + (i - 1) * w / 3, y + l * sh + 0.006, z + q * (d / 2 - 0.015), w / 3 - 0.003, sh - 0.014, 0.03); V.add(pick(GREY, hash(sd + l * 5 + q * 2 + 9)), x + q * (w / 2 - 0.015), y + l * sh + 0.006, z, 0.03, sh - 0.014, d - 0.03); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) V.add(pick(OAK, hash(sd + a * 2 + b)), x + a * (w / 2 - 0.02), y, z + b * (d / 2 - 0.006), 0.055, h + 0.012, 0.04);
  for (let i = 0; i < 4; i++) V.add(pick(GREY, hash(sd + i * 11)), x, y + h, z + (i - 1.5) * d / 4, w + 0.02, 0.022 + 0.006 * hash(sd + i), d / 4 - 0.006);
}
/** a row of Bibles from x0 to x1 standing on y: spines with gold bands, every few turned cover-out with a gold cross. z = their front face */
function bibles(V, x0, x1, y, z, h, d = 0.16, sd = 0) {
  for (let x = x0, i = 0; x < x1 - 0.04; i++) { const r = hash(sd + i * 1.37), out = hash(sd + i * 2.71) < 0.3 && x < x1 - 0.14, w = out ? 0.135 : 0.055 + 0.025 * r, hh = h * (0.84 + 0.16 * hash(sd + i * 3.9)), c = pick(COVERS, hash(sd + i * 5.3)), dz = 0.018 * hash(sd + i * 7.7);
    V.add(c, x + w / 2, y, z - d / 2 - dz, w - 0.006, hh, d); const f = z - dz + 0.002;
    if (out) { V.add(GOLD, x + w / 2, y + hh * 0.22, f, 0.022, hh * 0.6, 0.008); V.add(GOLD, x + w / 2, y + hh * 0.54, f, 0.074, 0.022, 0.008); V.add(LINEN[0], x + w / 2, y + hh, z - d / 2 - dz, w - 0.02, 0.004, d - 0.02); }
    else { for (const q of [0.14, 0.8]) V.add(GOLD, x + w / 2, y + hh * q, f, w - 0.004, 0.012, 0.006); if (i % 2) V.add(GOLD, x + w / 2, y + hh * 0.42, f, 0.016, hh * 0.22, 0.006); }
    x += w; }
}
/** a rope from a to b: short blocks, sag = droop in the middle */
function rope(V, a, b, { sag = 0, n = 0, t = 0.022, tones = ROPE } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), N = n || Math.max(3, Math.round(L / 0.07)), at = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)];
  for (let i = 0; i < N; i++) { const p = at(i / N), q = at((i + 1) / N); V.add(tones[i % 3], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - t / 2 - Math.abs(q[1] - p[1]) / 2, (p[2] + q[2]) / 2, Math.max(t, Math.abs(q[0] - p[0])), t + Math.abs(q[1] - p[1]), Math.max(t, Math.abs(q[2] - p[2]))); }
}
const radial = (THREE) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

/** The far bonfire on the spit: const fire = farFire(K); fire.step(f, k) each frame (k 1 = small and steady, 0.3 = dying down). */
export function farFire(K, { pos = DOCK.fire, size = 0.95, seed = 5 } = {}) {
  const fire = K.fire({ pos, r: 0.3, seed, intensity: 5, dist: 5, smoke: false }).scale(size), smoke = K.smoke({ pos: [pos[0], pos[1] + 0.3, pos[2]], h: 4.6, w: 0.2, n: 38, color: '#b294a6', lean: [-0.1, 0], speed: 0.06, seed });
  return { fire, smoke, step(f, k = 1) { fire.step(f, k); smoke.set(0.6 * (0.5 + 0.5 * k), f); return this; } };
}

/** Small round-hulled one-mast ship, broadside to the lens, bow to screen left, heavy and low in the water. const ship = dockShip(K); ship.set({ x, hatch, f, key, rock }) each frame:
 *  x 0 = out of frame right and hidden, 1 = berthed behind the cross head (glide path along x, DOCK.berth); hatch 0..1 = the side flap falls onto the dock and shows three rows of Bibles;
 *  f = shot frame (bob, pennant, bow wave; pure function); key = mood key (1 dawn, 0 dusk); rock = extra roll in rad (the bump against the dock). Ease x and hatch in the perf. */
export function dockShip(K, { from = 9.5 } = {}) {
  const T = K.T, root = new T.Group(), hull = new T.Group(), flapG = new T.Group(), sailG = new T.Group(), flagG = new T.Group(), foamG = new T.Group(); K.stage.add(root); root.add(hull, foamG); hull.add(flapG, sailG, flagG);
  const V = vox(T, hull, 0), F = vox(T, flapG, 0), S = vox(T, sailG, 0, { E0: 0.34 }), P = vox(T, flagG, 0, { E0: 0.5 }), I = vox(T, hull, 0, { E0: 0.5, cast: false }), W = vox(T, foamG, 0, { basic: true }), all = [V, F, S, P, I, W];
  const HX = -0.05, HW = 1.06, Y0 = 0.67, Y1 = 1.31, NS = 46, NL = 13, B = 0.86;   // hatch centre, half width, sill and lintel above the waterline
  const rail = (s) => 1.5 + (s < 0 ? 0.62 : 0.78) * Math.abs(s) ** 2.6, len = (y, s) => DOCK.shipLen / 2 * (s < 0 ? lerp(0.74, 1, ss(-0.3, 1.5, y)) : lerp(0.84, 0.98, ss(-0.3, 1.2, y))), beam = (s, y) => B * Math.max(0.05, 1 - Math.abs(s) ** 3) ** 0.62 * (0.8 + 0.2 * Math.sin(Math.PI * clamp((y + 0.35) / 1.7)));
  const TAR = ['#3a2c26', '#42322b', '#332620'], OCHRE = ['#c08f3e', '#b5843a', '#cb9b48'], RED = '#a23a2c';
  for (let i = 0; i < NS; i++) { const s = ((i + 0.5) / NS) * 2 - 1, R = rail(s), h = (R + 0.3) / NL;
    for (let l = 0; l < NL; l++) { const y = -0.3 + l * h, x = s * len(y, s), w = 2 * len(y, s) / NS + 0.014, b = beam(s, y), j = hash(i * 3.1 + l * 7.7), wale = l === 4 || l === 8 || l === NL - 1, plank = hash(Math.floor(i / 9 + l * 0.41) * 5.3 + l * 2.9);
      const c = l < 3 ? pick(TAR, j) : wale ? pick(OAKD, j) : l === NL - 2 ? (i % 6 < 2 ? RED : pick(OCHRE, j)) : pick(OAK, plank * 0.7 + j * 0.3);
      for (const q of [-1, 1]) { if (q > 0 && Math.abs(x - HX) < HW && y + h / 2 > Y0 && y + h / 2 < Y1) continue; V.add(c, x, y, q * (b + (wale ? 0.025 : 0) + 0.006 * (j - 0.5)), w, h + 0.004, wale ? 0.11 : 0.075); } }
    V.add(pick(GREY, hash(i * 2.3)), s * len(1.1, s), 1.38 + (R - 1.5) * 0.7, 0, 2 * len(1.1, s) / NS + 0.004, 0.05, 2 * beam(s, 1.1)); }   // main deck follows the sheer, over the hold
  for (let l = 0; l < 11; l++) { const y = -0.3 + l * 0.235; V.add(pick(OAKD, hash(l)), -len(y, -1) - 0.02 - (l > 8 ? 0.05 * (l - 8) : 0), y, 0, 0.16, 0.24, 0.16); V.add(pick(OAKD, hash(l + 20)), len(y, 1) + 0.02, y, 0, 0.12, 0.24, 0.3); }   // stem, stern post
  for (let i = 0; i < 6; i++) V.add(pick(OAK, hash(i * 4)), len(0.5, 1) + 0.13 + 0.01 * i, -0.3 + i * 0.22, 0, 0.16 - 0.012 * i, 0.222, 0.07);   // rudder
  // hatch frame, lit hold, three shelves of Bibles
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) V.add(pick(OAKD, hash(i + q * 4)), HX + q * (HW + 0.02), Y0 - 0.06 + i * 0.128, B + 0.005, 0.1, 0.13, 0.13);
  for (const y of [Y0 - 0.085, Y1 - 0.02]) for (let i = 0; i < 9; i++) V.add(pick(OAKD, hash(i * 3 + y)), HX + (i - 4) * 0.235, y, B + 0.01, 0.236, 0.085, 0.14);
  I.add('#6b4428', HX, Y0 - 0.05, B - 0.42, 2 * HW + 0.1, Y1 - Y0 + 0.1, 0.06); for (const q of [-1, 1]) I.add('#5a3a24', HX + q * (HW + 0.02), Y0 - 0.05, B - 0.2, 0.05, Y1 - Y0 + 0.1, 0.42);
  for (let r = 0; r < 3; r++) { const y = Y0 + r * 0.206; for (let i = 0; i < 8; i++) I.add(pick(['#b98a52', '#c99a60', '#a97c48'], hash(i + r * 9)), HX + (i - 3.5) * HW / 4, y - 0.012, B - 0.18, HW / 4 - 0.004, 0.022, 0.36); bibles(I, HX - HW + 0.04, HX + HW - 0.03, y + 0.01, B - 0.03 - 0.03 * r, 0.178, 0.2, 31 + r * 17); }
  flapG.position.set(HX, Y0 - 0.015, B + 0.045); const fh = Y1 - Y0 + 0.03;
  for (let l = 0; l < 5; l++) for (let i = 0; i < 12; i++) F.add(l === 2 ? pick(OAKD, hash(i + 3)) : pick(OAK, hash(Math.floor(i / 5 + l * 0.6) * 5.3 + l) * 0.7 + 0.3 * hash(i + l * 3)), (i - 5.5) * HW / 6, l * fh / 5, 0, HW / 6 + 0.002, fh / 5 - 0.004, 0.06);
  for (const x of [-0.75, 0.75]) { F.add(OAKD[0], x, 0.02, -0.045, 0.09, fh - 0.05, 0.035); F.add(IRON, x, 0, 0.034, 0.05, fh * 0.6, 0.012); } F.add(IRON, 0, fh - 0.12, 0.04, 0.12, 0.05, 0.02);
  // castles: raised ends with posts and rails; tarpaulin over the deck cargo (no spoiler); bell at the bow; anchor
  for (const [a, b, y, n] of [[-2.08, -1.42, 1.86, 5], [1.36, 2.22, 1.94, 6]]) { const m = (a + b) / 2, w = b - a, hb = beam(m / (DOCK.shipLen / 2), 1.5); for (let i = 0; i < n; i++) V.add(pick(GREY, hash(i * 2 + y)), a + (i + 0.5) * w / n, y, 0, w / n - 0.005, 0.07, hb * 2 + 0.1);
    for (const q of [-1, 1]) { for (let i = 0; i <= n; i++) { V.add(pick(OAKD, hash(i + q)), a + i * w / n, y - 0.3, q * (hb + 0.05), 0.06, 0.62, 0.06); if (i < n) V.add(i % 2 ? RED : OCHRE[0], a + (i + 0.5) * w / n, y + 0.07, q * (hb + 0.05), w / n - 0.06, 0.13, 0.035); } V.add(OAKD[1], m, y + 0.3, q * (hb + 0.05), w + 0.1, 0.05, 0.09); } }
  for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) { const u = i / 6 - 1, v = j / 3 - 1, x = 0.82 + u * 0.46, h = 0.5 * (1 - 0.5 * u * u) * (1 - 0.35 * v * v) + 0.05 * hash(i * 3 + j * 7); V.add(pick(['#b9ab8c', '#ab9c7c', '#c6b899'], hash(i * 5 + j)), x, 1.42, v * 0.46, 0.082, h, 0.16); }
  { const x = -2.0, y = 2.16; for (const q of [-1, 1]) V.add(OAKD[0], x + q * 0.13, y, 0.0, 0.05, 0.42, 0.06); V.add(OAKD[1], x, y + 0.42, 0, 0.36, 0.06, 0.08); [[0.05, 0.05], [0.08, 0.06], [0.1, 0.05], [0.135, 0.03]].reduce((t, [r, h], i) => { V.add(i === 3 ? '#ffd975' : GOLD, x, t - h, 0, r * 1.3, h, r * 1.3); return t - h; }, y + 0.4); V.add(IRON, x, y + 0.17, 0, 0.03, 0.05, 0.03); }
  for (let i = 0; i < 5; i++) V.add(IRON, -1.55, 0.95 + i * 0.1, 0.8 + 0.01 * i, 0.045, 0.1, 0.045); for (const i of [-2, -1, 1, 2]) V.add(IRON, -1.55 + i * 0.07, 0.93 + 0.04 * Math.abs(i), 0.82, 0.075, 0.05, 0.045); V.add(OAKD[2], -1.55, 1.42, 0.83, 0.26, 0.05, 0.05);
  // mast, top, shrouds and stays
  const MX = -0.2; for (let i = 0; i < 26; i++) { const r = 0.14 - 0.0025 * i; V.add(pick(i % 6 === 0 ? ROPE : OAK, hash(i * 1.9)), MX, 1.0 + i * 0.14, 0, r, 0.142, r * 0.7); V.add(pick(i % 6 === 0 ? ROPE : OAK, hash(i * 2.9)), MX, 1.0 + i * 0.14, 0, r * 0.7, 0.14, r); }
  for (let l = 0; l < 4; l++) for (let a = 0; a < 10; a++) { const r = 0.15 + 0.03 * l, t = a / 10 * 6.283; V.add(l === 3 ? OAKD[0] : pick(OAK, hash(a + l * 3)), MX + Math.sin(t) * r, 3.72 + l * 0.075, Math.cos(t) * r, 0.11, 0.077, 0.11); }
  for (const q of [-1, 1]) { for (let k = 0; k < 4; k++) rope(V, [MX + 1.22 + k * 0.22, 1.66, q * 0.8], [MX + 0.05, 3.7, q * 0.08], { t: 0.02, tones: OAKD }); for (let r = 1; r < 9; r++) { const u = r / 10; V.add(OAKD[1], MX + 0.05 + lerp(1.5, 0, u), 1.66 + 2.04 * u, q * lerp(0.8, 0.08, u), 0.68 * (1 - u) + 0.03, 0.016, 0.018); } }
  rope(V, [-2.35, 2.25, 0], [MX, 3.68, 0], { t: 0.022, tones: OAKD }); rope(V, [2.2, 2.3, 0], [MX, 3.68, 0], { t: 0.022, tones: OAKD });
  // square sail, braced round so the lens sees its face; filled toward the bow
  sailG.position.set(MX - 0.1, 0, 0.16); sailG.rotation.y = -0.42; const C = 0.13, NX = 18, NY = 13; for (let i = 0; i < NX + 3; i++) S.add(pick(OAK, hash(i * 3)), (i - (NX + 2) / 2) * C, 3.52, 0, C + 0.002, 0.075, 0.075);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const u = (i + 0.5) / NX * 2 - 1, v = (j + 0.5) / NY, z = 0.42 * (1 - u * u * 0.85) * Math.sin(Math.PI * (0.08 + 0.8 * v)), x = u * NX / 2 * C * (1 + 0.06 * v), j2 = hash(i * 3.7 + j * 5.1), sh = 0.8 + 0.22 * Math.sin(Math.PI * clamp(0.18 + 0.75 * (1 - v))) - 0.1 * Math.max(0, u) - 0.06 * (j % 4 === 3), hem = i % 5 === 2 || j === NY - 1;
    S.add(hem ? shd('#cdb78c', Math.round(sh * 12) / 12) : shd(pick(LINEN, j2), Math.round(sh * 12) / 12), x, 3.5 - (j + 1) * C, z, C * (1 + 0.06 * v) + 0.003, C + 0.003, 0.07); if (j === 0 && i % 3 === 1) S.add(ROPE[0], x, 3.46, 0.03, 0.03, 0.14, 0.11); }
  for (const q of [-1, 1]) rope(S, [q * 1.2, 1.82, 0.1], [q * 0.95, 1.5, -0.1], { t: 0.018 });
  for (let i = 0; i < 9; i++) P.add(i % 3 === 2 ? '#f0e4ca' : pick(['#b8382c', '#a63026'], hash(i)), 0.06 + i * 0.085, -0.075 + 0.005 * i, 0, 0.087, 0.15 - 0.01 * i, 0.025); flagG.position.set(MX, 4.56, 0);
  // water: foam along the waterline, darker water under the round hull
  for (let i = 0; i < 40; i++) { const s = ((i + 0.5) / 40) * 2 - 1; if (hash(i * 5.1) < 0.75) W.add(pick(['#eaf4e6|#c98a88', '#d4e8de|#a87484'], hash(i)), s * len(0, s), -0.005, beam(s, 0) + 0.05 + 0.03 * hash(i * 3), 0.09 + 0.06 * hash(i * 7), 0.03, 0.05); }
  W.add('#2f5a60|#241f38', 0, -0.035, 0.2, DOCK.shipLen * 0.82, 0.045, 2.1); for (const q of all) q.done();
  const geo = new T.BoxGeometry(1, 1, 1), wm = new T.MeshBasicMaterial({ color: '#f4faf0', fog: false }), wake = Array.from({ length: 26 }, () => { const m = new T.Mesh(geo, wm); foamG.add(m); return m; });
  const shadow = new T.Mesh(new T.PlaneGeometry(2.6, 0.7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radial(T), color: '#2a1a14', transparent: true, depthWrite: false, opacity: 0, fog: false })); shadow.position.set(HX, 0.6 + 0.014, B + 0.4); foamG.add(shadow);
  const hold = new T.PointLight('#ffc878', 0, 2.4, 2); hold.position.set(HX, 1.05, B + 0.5); hull.add(hold);
  const tint = new T.Color(0.46, 0.4, 0.58), white = new T.Color(1, 1, 1);
  return { obj: root, hull, set({ x = 1, hatch = 0, f = 0, key = 1, rock = 0 } = {}) {
    const t = f / 30, [bx, by, bz] = DOCK.berth, o = clamp(hatch, 0, 1.08), mv = Math.min(1, 4 * (1 - clamp(x)) + 0.12);
    root.visible = x > 0.001; root.position.set(lerp(from, bx, x), by, bz); hull.position.y = -0.03 + 0.016 * Math.sin(t * 1.3); hull.rotation.set(0.01 * Math.sin(t * 1.1 + 0.6), 0, 0.011 * Math.sin(t * 0.9) + rock);
    flapG.rotation.x = 1.6 * o; hold.intensity = 1.7 * o; shadow.material.opacity = 0.5 * clamp(o); flagG.rotation.y = 0.35 + 0.22 * Math.sin(t * 4.3); flagG.rotation.z = 0.08 * Math.sin(t * 5.7 + 1); sailG.scale.z = 1 + 0.07 * Math.sin(t * 1.9);
    wake.forEach((m, i) => { const u = (t * (0.5 + 0.2 * hash(i)) + hash(i * 3.3)) % 1, side = i % 3 ? 1 : -1; m.position.set(-1.95 + 2.6 * u, 0.012 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 3)) * mv, side * (0.12 + 0.95 * u ** 0.7 + 0.1 * hash(i * 9))); m.scale.set((0.1 + 0.12 * hash(i * 5)) * (1 - 0.6 * u) * mv, 0.02, 0.05 * (1 - u) * mv + 1e-4); });
    for (const q of all) q.look(key, q === W ? white : tint); return this; } };
}

export function dockSets({ THREE, tools, hh }) {
  const CREAMY = new THREE.Color('#ffffff');
  function makeWoodDock(grp) {
    const { G, canvasTex, light } = tools(grp), D = DOCK, WY = D.waterY - G0, kitOf = (o, g = grp, y = G) => vox(THREE, g, y, o);
    const V = kitOf(), SH = kitOf({ cast: false }), W = kitOf({ basic: true }), CL = kitOf({ basic: true }), FAR = kitOf({ basic: true }), lit = [V, SH];
    const glowT = radial(THREE), glow = (c, p, s, o, sy = s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: c, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, sy, 1); m.renderOrder = -3; grp.add(m); return m; };

    // ---- sky: dusk dome below, morning dome faded in by key; sun, ember glow, stars
    const dome = (st, r, order) => { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m; };
    dome([[0, '#151536'], [0.28, '#2a2354'], [0.37, '#4d326c'], [0.42, '#823f70'], [0.452, '#bd5763'], [0.474, '#ea8450'], [0.492, '#ffb665'], [0.51, '#a8604e'], [1, '#1c1c34']], 74, -5);
    const domeA = dome([[0, '#2f74b8'], [0.26, '#4590cc'], [0.36, '#62a8da'], [0.415, '#8cc2de'], [0.445, '#bfd6cc'], [0.463, '#f2cf9c'], [0.482, '#ffb978'], [0.5, '#ffd79a'], [0.52, '#d8b890'], [1, '#4a6a78']], 73.5, -4);
    const halo = glow('#ffc878', D.sun, 30, 0.5), disc = glow('#fff6d8', D.sun, 9, 0.95), ember = glow('#ff7a3a', D.ember, 46, 0.6, 17);
    const starG = new THREE.Group(); grp.add(starG); const SK = kitOf({ basic: true }, starG); for (let i = 0; i < 60; i++) { const a = (hh(i * 3.1) - 0.5) * 2.4, e = 0.32 + 0.55 * hh(i * 5.7), r = 70, s = 0.1 + 0.14 * hh(i * 7.9) ** 3; SK.add(pick(['#c8c6f2', '#b8a4dc', '#f2e6ff'], hh(i)), Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r, s, s, s); } SK.done();
    const cloud = (ad, y, r, s, sd) => { const a = ad * Math.PI / 180, cx = Math.sin(a) * r, cz = -Math.cos(a) * r, n = 9; for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.5 + 1.5 * hh(sd + j * 1.7)) * s, x = cx + u * 6.2 * s * Math.cos(a), z = cz + u * 6.2 * s * Math.sin(a);
      CL.add('#ffe9bf|#ff9a5c', x, y - 0.14 * s, z, w * 0.94, 0.16 * s, 1.0 * s); CL.add(pick(['#fbf3e0|#b5566a', '#f3eddd|#a44c68'], hh(sd + j)), x, y, z, w, (0.3 + 0.34 * e) * s, 1.2 * s);
      if (hh(sd + j * 2.9) < 0.35 + 0.5 * e) CL.add(pick(['#ffffff|#6f3f70', '#eef4f4|#63386a'], hh(sd + j * 4.1)), x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.28 + 0.34 * e) * s, z, w * 0.62, (0.24 + 0.24 * e) * s, 1.0 * s); } };
    for (const [ad, y, s] of [[-58, 13, 1.1], [-45, 17.5, 1.0], [-36, 11.5, 0.9], [-26, 15.5, 1.15], [-17, 11.6, 0.7], [-9, 18, 1.1], [0, 12.6, 0.85], [8, 16.5, 1.0], [16, 12.2, 0.8], [25, 16.6, 1.1], [35, 11.8, 0.9], [45, 17, 1.1], [55, 12.8, 1.0], [-22, 23, 1.2], [4, 24, 1.2], [29, 23, 1.2]]) cloud(ad, y, 60, s, ad * 3.7 + 11);
    for (let i = 0; i < 15; i++) cloud(-61 + i * 8.6 + 3 * hh(i * 4.7), 7.6 + 2.4 * hh(i * 2.9), 63, 0.34 + 0.2 * hh(i * 7.1), i * 17.3 + 5);

    // ---- strand: > 0 on land (metres from the waterline). A left bank and a low spit that curls behind the dock head to x 2.4
    const land = (x, z) => { const w = 0.35 * Math.sin(z * 0.8 + 1) + 0.18 * Math.sin(z * 2.1 + x), bank = -(x + 5.3 + 1.1 * ss(0, 9, z)) + w, v = clamp((2.5 - x) / 9), half = 1.95 * Math.sqrt(v) * (0.9 + 0.2 * Math.sin(x * 1.3)) + 0.5 * v, spit = x > 2.5 ? -1 : half - Math.abs(z + 9.5 + 0.35 * Math.sin(x * 0.6)); return Math.max(z > -12 && z < 13 ? bank : -9, x > -14 ? spit : -9); };

    // ---- the river: staggered tiles, colour by distance, gold path (dawn sun) or ember path (dusk), the town's broken reflection at the far bank
    const base = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4c8288', fog: false })); base.position.y = G + WY - 0.1; grp.add(base);
    const WD = [[0, '#3a7f8c'], [0.18, '#4b9299'], [0.4, '#6cabaa'], [0.65, '#93c0b4'], [0.85, '#bccfb0'], [1, '#e2cf9e']], WN = [[0, '#2e3158'], [0.18, '#3d3867'], [0.4, '#614572'], [0.65, '#95566f'], [0.85, '#d0745f'], [1, '#e08a5e']];
    const pathQ = (x, z, s) => Math.abs(x - 0.8 - (s[0] - 0.8) * (z - 8) / (s[2] - 8)) / (0.35 + 0.045 * (9 - z));
    const tile = (x, z, w, d) => { const r = Math.hypot(x, z - 8), j = hh(x * 3.1 + z * 7.7), u = clamp(Math.log(Math.max(1, r / 6)) / Math.log(6.5) + (j < 0.22 ? -0.1 : j > 0.84 ? 0.12 : 0.05 * Math.sin(x * 0.9 + z * 1.7))), v = Math.round(u * 24) / 24, h2 = hh(x * 5.3 + z * 1.9), on = (s) => z < -2.4 && h2 < 0.8 * Math.exp(-1.3 * pathQ(x, z, s) ** 2) * (0.3 + 0.7 * v), ref = ss(-15, -24, z) * 0.75 > hh(Math.round(x * 1.6) * 3.3 + Math.round(z * 1.1) * 1.7);
      W.add(`${on(D.sun) ? (j < 0.5 ? '#ffefbe' : '#ffe2a0') : ref ? pick(['#8f9a78', '#a09f78', '#7f9078'], j) : ramp(WD, v)}|${on(D.ember) ? (j < 0.5 ? '#ffb070' : '#f2945c') : ref ? pick(['#4d3557', '#5a3c5c', '#43304f'], j) : ramp(WN, v)}`, x, WY - 0.06, z, w, 0.06 + 0.014 * (j - 0.5), d); };
    const water = (z0, z1, w, d) => { for (let z = z0, r = 0; z > z1; z -= d, r++) { const X = Math.min(62, 9 + Math.max(0, -z) * 1.35); for (let x = -X + (r % 2) * w / 2; x < X; x += w) if (land(x, z) < 0.5) tile(x, z, w - 0.004, d - 0.003); } };
    water(9.8, -9, 0.42, 0.17); water(-9, -17, 0.8, 0.3); water(-17, -29, 1.3, 0.5);
    const geo = new THREE.BoxGeometry(1, 1, 1), NG = 460, glintM = new THREE.MeshBasicMaterial({ color: '#fff0c8', fog: false, transparent: true, opacity: 0.9 }), glints = new THREE.InstancedMesh(geo, glintM, NG); glints.frustumCulled = false; grp.add(glints);
    const GL = Array.from({ length: NG }, (_, i) => { const u = hh(i * 1.7), z = 8 - 32 * u ** 1.3, x = (hh(i * 3.3) - 0.5) * (13 + (8 - z) * 1.1); return land(x, z) > -0.4 || (Math.abs(x) < 1.2 && z > -2.8) || (x > -3.6 && x < 2.9 && z > -2.9 && z < -1.1) ? null : [x, z, (0.08 + 0.12 * hh(i * 5.1)) * (1 + (8 - z) * 0.05), 0.02 * (1 + (8 - z) * 0.07), 1.0 + 1.5 * hh(i * 6.3), hh(i * 8.9) * 6.283]; });

    // ---- old London: house(x, z, w, h, seed, layer): timber frame with cream infill, jettied upper floor, stepped thatch; gable or eaves to the river. Baked tones (front, side, roof), hazed by layer
    const HZ = ['#f4d6a8', '#8d4c68'], tn = (c, layer, k = 1, duskK = 0.36) => { const d = shd(c, k), n = mixHex(shd(c, k * duskK), '#4a2c56', 0.5); return `${mixHex(d, HZ[0], 0.03 + 0.15 * layer)}|${mixHex(n, HZ[1], 0.04 + 0.22 * layer)}`; };
    const THATCH = ['#b08a4e', '#a27c43', '#bd985a', '#957039', '#8a6a3c'], TILE = ['#a5583c', '#954c34', '#b26545'], CREAM = ['#efdfbc', '#e6d3ab', '#f4e8cb', '#dcc69c'], BEAM = ['#5a4030', '#4d3627'], SMOKE = [];
    const house = (x, z, w, h, sd, ly) => {
      const q = 0.19, gable = hh(sd) < 0.62, T = hh(sd * 1.7) < 0.84 ? THATCH : TILE, d = w * 0.9, nx = Math.max(5, Math.round(w / q) | 1), ny = Math.round(h / q), jet = Math.round(ny * 0.5), y0 = -0.42, zf = z + d / 2, cr = pick([CREAM, CREAM, ['#d9b98c', '#cfae80'], ['#e8d9c4', '#ddcbb2']], hh(sd * 2.3));
      for (let j = 0; j < ny; j++) { const up = j >= jet, ww = up ? w + 0.14 : w, px = ww / nx; FAR.add(tn(cr[1], ly, 0.7), x, y0 + j * q, z, ww, q, d);
        for (let i = 0; i < nx; i++) { const b = i === 0 || i === nx - 1 || j === jet || j === ny - 1 || j === 0 || (i % 3 === 0 && ly < 2) || (up && ly < 1 && (i + j) % 4 === 0), win = !b && i % 3 === 1 && (j === jet + 2 || j === 2), c = hh(sd + i * 3.1 + j * 7.3);
          FAR.add(win ? (hh(sd * 3 + i + j * 5) < 0.14 ? '#6b5a48|#ffae55' : tn('#5b5348', ly, 0.8)) : tn(pick(b ? BEAM : cr, c), ly, 1), x + (i - (nx - 1) / 2) * px, y0 + j * q, zf + (up ? 0.09 : 0) + (b ? 0.02 : 0), px + 0.003, q + 0.003, 0.08); } }
      const top = y0 + ny * q, rq = 0.17, W2 = w / 2 + 0.2;
      if (gable) { const n = Math.round(W2 * 1.25 / rq); for (let l = 0; l < n; l++) { const e = W2 * (1 - l / n), yy = top + l * rq; for (const s of [-1, 1]) for (let m = 0; m < 3; m++) FAR.add(tn(pick(T, hh(sd + l * 2.1 + m * 5 + s)), ly, (s < 0 ? 1.06 : 0.84) * (m ? 0.94 : 1)), x + s * (e - 0.06), yy - 0.06, z + 0.16 + (1 - m) * (d + 0.2) / 3, W2 / n + 0.14, rq + 0.07, (d + 0.2) / 3); if (e > 0.25) FAR.add(tn(pick(l % 3 === 1 ? BEAM : cr, hh(sd + l)), ly, 0.97), x, yy, zf + 0.08, 2 * (e - 0.1), rq, 0.08); }
        FAR.add(tn(T[0], ly, 1.15), x, top + n * rq - 0.05, z + 0.16, 0.2, 0.12, d + 0.24); SMOKE.push([x + w * 0.25, top + n * rq * 0.8, z - d * 0.2, sd, ly]); }
      else { const n = Math.max(4, Math.round(h * 0.62 / rq) + 2), m = Math.round((w + 0.4) / 0.3); for (let l = 0; l < n; l++) for (let i = 0; i < m; i++) FAR.add(tn(pick(T, hh(sd + l * 3.1 + i * 1.9)), ly, 0.86 + 0.24 * l / n), x + (i - (m - 1) / 2) * 0.3, top - 0.08 + l * rq, z + 0.2 - l * 0.02, 0.302, rq + 0.05 + (l === n - 1 ? 0.05 * hh(i + sd) : 0), (d + 0.3) * (1 - l / n)); SMOKE.push([x - w * 0.25, top + n * rq, z, sd, ly]); }
      const s = SMOKE[SMOKE.length - 1]; FAR.add(tn('#94604a', ly, 0.95), s[0], top, s[2], 0.26, s[1] - top + 0.45, 0.26); s[1] += 0.45; };
    for (let ly = 2; ly >= 0; ly--) { const r = [27.5, 31, 35.5][ly]; for (let a = -1.08, i = 0; a < 1.08; i++) { const sd = i * 7.31 + ly * 91.7, w = (1.35 + 0.85 * hh(sd * 1.3)) * (1 + 0.1 * ly), h = 1.15 + 0.75 * hh(sd * 2.9) + 0.75 * ly; a += (w + 0.12 + (hh(sd * 4.1) < 0.18 ? 0.9 : 0)) / r;
      const x = Math.sin(a) * (r + 1.2 * hh(sd * 5.7)), z = -Math.cos(a) * r + 2 * (1 - Math.cos(a)); if (!(ly === 0 && x > -7.4 && x < -4.4) && !(ly < 2 && Math.abs(x + 17.2) < 2.6)) house(x, z, w, h, sd, ly); } }
    for (let a = -1.15; a < 1.15; a += 0.011) { const r = 26, x = Math.sin(a) * r, z = -Math.cos(a) * r + 2 * (1 - Math.cos(a)), j = hh(a * 911); FAR.add(tn(pick([...BEAM, '#6d5440', '#7a5f46'], j), 0, 0.95), x, WY - 0.1, z, 0.3, 0.42 + 0.1 * hh(a * 377), 0.26); if (j < 0.12) FAR.add(tn(BEAM[0], 0, 0.85), x, WY - 0.1, z + 0.7, 0.14, 0.8, 0.14); }   // timber quay front and mooring piles
    for (let r = 26.4; r < 29; r += 0.6) for (let a = -1.15; a < 1.15; a += 0.04) FAR.add(tn(pick(['#a8936a', '#b6a078', '#988460'], hh(a * 77 + r)), 0, 1), Math.sin(a) * r, WY, -Math.cos(a) * r + 2 * (1 - Math.cos(a)), 1.15, 0.2, 0.64);
    // plain square church towers: one for the az 0..15 frames, one lower and farther for az -18
    const tower = (x, z, w, h, sd, ly) => { const q = 0.25, n = Math.round(w / q), ny = Math.round(h / q), ST = ['#bdb09a', '#b0a28b', '#c9bda7', '#a3967f', '#b7a890'];
      for (let j = 0; j < ny; j++) { const k = 1 + (j % 8 === 7 ? 0.08 : 0), yy = -0.3 + j * q; FAR.add(tn(ST[1], ly, 0.72), x, yy, z, w * k, q, w * k); for (let i = 0; i < n; i++) { const c = Math.abs(i - (n - 1) / 2), hole = (j > ny - 8 && j < ny - 3 && c < 1.1) || (j > ny * 0.42 && j < ny * 0.42 + 3 && c < 0.6); FAR.add(hole ? tn('#4c4238', ly, 0.9) : tn(pick(ST, hh(sd + i * 3.7 + j * 5.9)), ly, i === 0 ? 1.1 : i === n - 1 ? 0.9 : 1.02), x + (i - (n - 1) / 2) * q * k, yy, z + w * k / 2, q * k + 0.003, q + 0.003, 0.08 + 0.03 * hh(sd + i + j * 3)); } }
      for (let i = 0; i < n; i += 2) for (const e of [-1, 1]) { FAR.add(tn(ST[2], ly, e > 0 ? 1.05 : 0.8), x + (i - (n - 1) / 2) * q, -0.3 + h, z + e * w / 2, q, 0.26, 0.16); FAR.add(tn(ST[0], ly, 0.85), x + e * w / 2, -0.3 + h, z + (i - (n - 1) / 2) * q, 0.16, 0.26, q); }
      for (let l = 0; l < 7; l++) for (let i = 0; i < 12; i++) FAR.add(l < 3 ? tn(pick(ST, hh(sd + i * 7 + l)), ly, (i % 4 === 2 && l > 0) ? 0.5 : 0.95) : tn(pick(THATCH, hh(sd + i * 5 + l * 3)), ly, 0.8 + 0.06 * l), x + w / 2 + 0.17 + i * 0.3, -0.3 + l * 0.36, z, 0.302, 0.362, l < 3 ? w * 0.9 : (w + 0.2) * (1 - (l - 3) / 4.4)); };   // nave with a thatched roof
    for (const [x, z] of [[-5, -28.6], [8.4, -33.4]]) FAR.add(tn('#988460', 0.4), x, -0.75, z, 6.4, 0.5, 3.4);   // ground under the two churches
    tower(-6.4, -29.4, 1.75, 6.2, 11, 0.35); tower(7.0, -34, 1.75, 6.0, 23, 0.9); tower(-27, -24, 1.6, 5.2, 5, 1.1); tower(25, -24, 1.6, 5.0, 8, 1.1);
    // post windmill on a mound, far left
    const mx = -17.2, mz = -22.6; for (let l = 0; l < 4; l++) FAR.add(tn(pick(['#8c8a50', '#7c7c46'], hh(l)), 0.6), mx, -0.3 + l * 0.25, mz, 4 - l * 0.8, 0.26, 3 - l * 0.5); for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) FAR.add(tn(pick(OAK, hh(i * 3 + j * 5)), 0.6, 1.05), mx + (i - 2.5) * 0.25, 1.1 + j * 0.25, mz, 0.252, 0.252, 1.4); for (let l = 0; l < 4; l++) FAR.add(tn(pick(THATCH, hh(l * 3)), 0.6), mx, 3.34 + l * 0.2, mz, 1.7 - l * 0.42, 0.21, 1.6);
    const millG = new THREE.Group(); millG.position.set(mx, G + 2.95, mz + 0.95); grp.add(millG); const ML = kitOf({ basic: true }, millG, 0); for (let i = 1; i < 9; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ML.add(tn(BEAM[0], 0.5), a * i * 0.26, b * i * 0.26 - 0.04, 0, a ? 0.27 : 0.08, b ? 0.27 : 0.08, 0.08); if (i > 1) ML.add(tn(LINEN[1], 0.5), a * i * 0.26 + b * 0.2, b * i * 0.26 - a * 0.2 - 0.1, -0.03, a ? 0.24 : 0.3, b ? 0.24 : 0.3, 0.05); } ML.done();
    // low wooded hills behind the roofs
    [[41, 5, 2.6, 1.3, ['#93a06a', '#869462', '#a0aa74'], 1.2], [49, 7, 3.7, 1.5, ['#9fb09a', '#94a692', '#aab9a2'], 2.1], [58, 8, 4.6, 1.5, ['#a9bcc0', '#9fb3b9', '#b4c5c6'], 2.5]].forEach(([r0, w, h0, v, T, ly], n) => { const B = 0.7 + 0.16 * n; for (let r = r0 - w / 2; r < r0 + w / 2; r += B) { const u = (r - r0 + w / 2) / w, pr = Math.sin(Math.PI * (0.1 + 0.62 * u)); for (let a = -1.35; a < 1.35; a += B / r) { const h = Math.max(0.12, Math.round((h0 + v * 0.7 * (0.6 * Math.sin(a * 11 + n * 2) + 0.4 * Math.sin(a * 27 + n * 5))) * pr * (0.92 + 0.16 * hh(a * 91 + r)) / 0.22) * 0.22); FAR.add(tn(pick(T, hh(a * 77.7 + r * 3.1)), ly, 1, 0.5), Math.sin(a) * r, -0.5, -Math.cos(a) * r, B * 1.75, h + 0.4, B * 1.75); } } });
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,.45)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const haze = [[25.2, 1.1, 0.2], [38.5, 3.4, 0.28], [46.5, 5.0, 0.32], [55, 6.6, 0.36]].map(([r, h, a], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI - 1.4, 2.8), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: a, side: THREE.DoubleSide })); m.position.y = G + WY + h / 2 - 0.1; m.renderOrder = 1 - i * 0.1; m.userData.a = a; grp.add(m); return m; });
    const puffs = SMOKE.filter((s) => hh(s[3] * 9.1) < 0.2 && s[4] < 2).slice(0, 13).flatMap((s) => Array.from({ length: 7 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, color: '#ffffff', fog: false, opacity: 0 })); m.renderOrder = 1; grp.add(m); return { m, s, i }; }));

    // ---- the dock: cross planks on the long walk, lengthwise planks on the head, every plank a few blocks; dark underlay, stringers, piles
    const plank = (cx, cz, len, wid, alongX, sd) => { const n = Math.max(3, Math.round(len / 0.3)), T = hh(sd * 2.1) < 0.16 ? OAK : hh(sd * 3.3) < 0.14 ? ['#8c8663', '#979069', '#7f7a5a'] : GREY, b = hh(sd * 5.1), lift = 0.014 * (hh(sd * 6.1) - 0.5), e = 0.05 * (hh(sd * 7.7) - 0.3);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, L = len / n, t = pick(T, b * 0.6 + 0.4 * hh(sd + i * 3.7)), x = alongX ? cx + u * (len + e) : cx, z = alongX ? cz : cz + u * (len + e); V.add(shd(t, 0.94 + 0.04 * Math.round(3 * hh(sd * 9 + i))), x, -0.06 + lift + 0.004 * (hh(sd + i) - 0.5), z, alongX ? L * 1.04 : wid - 0.013, 0.06, alongX ? wid - 0.013 : L * 1.04); }
      if (hh(sd * 8.3) < 0.8) for (const q of [-1, 1]) for (const p of [-1, 1]) V.add('#4b4038', alongX ? cx + q * (len / 2 - 0.12) : cx + p * wid * 0.22, lift + 0.001, alongX ? cz + p * wid * 0.22 : cz + q * (len / 2 - 0.12), 0.018, 0.006, 0.018); };
    const { deck: A, head: H } = D; for (let z = A.z0 + 0.085, i = 0; z < A.z1; z += 0.17, i++) plank(0, z, A.x * 2, 0.17, true, i * 1.37 + 3); for (let x = H.x0 + 0.085, i = 0; x < H.x1; x += 0.17, i++) plank(x, (H.z0 + H.z1) / 2, H.z1 - H.z0, 0.17, false, i * 2.11 + 70);
    V.add('#2c2019', 0, -0.1, (A.z0 + A.z1) / 2, A.x * 2 - 0.06, 0.03, A.z1 - A.z0); V.add('#2c2019', (H.x0 + H.x1) / 2, -0.1, (H.z0 + H.z1) / 2, H.x1 - H.x0 - 0.06, 0.03, H.z1 - H.z0 - 0.06);
    for (const s of [-1, 1]) for (let z = A.z0; z < A.z1; z += 0.5) V.add(pick(OAKD, hh(z * 3 + s)), s * (A.x - 0.1), -0.25, z + 0.25, 0.12, 0.16, 0.502); for (const z of [H.z0 + 0.08, H.z1 - 0.08]) for (let x = H.x0; x < H.x1 - 0.1; x += 0.5) V.add(pick(OAKD, hh(x * 3 + z)), x + 0.25, -0.25, z, 0.502, 0.16, 0.12);
    const rings = [], pile = (x, z, top, wrap = 0) => { for (let l = 0; l < 14; l++) { const y = -1.1 + l * 0.13; if (y > top) break; const h = Math.min(0.132, top - y), r = 0.1 + 0.006 * hh(l + x), T = y < WY + 0.1 ? ['#3c3a2e', '#34352a', '#45402f'] : y < WY + 0.24 ? ['#5c6a3a', '#4f5c34', '#6a7444'] : OAK; for (const [w, d] of [[2, 1.15], [1.15, 2], [1.65, 1.65]]) V.add(pick(T, hh(l * 3.1 + x * 7 + w)), x, y, z, w * r, h, d * r); }
      if (top > 0.05) { V.add('#b99c76', x, top, z, 0.15, 0.014, 0.15); V.add('#8f7450', x, top + 0.012, z, 0.07, 0.006, 0.07); } for (let l = 0; l < wrap; l++) V.add(ROPE[l % 3], x, 0.13 + l * 0.032, z, 0.245, 0.03, 0.245); rings.push([x, z]); };
    for (const [x, z, t, w] of [[-1.0, 2.6, 0.02, 0], [1.0, 2.6, 0.22, 2], [-1.0, 0.05, 0.02, 0], [1.02, -0.1, 0.3, 3], [-1.0, 4.9, 0.34, 4], [1.02, 4.4, 0.4, 4], [-1.0, 7.4, 0.36, 3], [1.02, 7.2, 0.36, 3], [H.x0, H.z0, 0.44, 4], [H.x1, H.z0, 0.44, 4], [H.x0, H.z1, 0.3, 0], [H.x1, H.z1, 0.36, 3], [-1.35, H.z0 - 0.05, 0.02, 0], [0.4, H.z0 - 0.05, 0.02, 0], [-1.05, H.z1, 0.02, 0], [1.05, H.z1, 0.02, 0]]) pile(x, z, t, w);
    rope(V, [1.02, 0.22, 4.4], [1.02, 0.22, 7.2], { sag: 0.14, t: 0.035 }); rope(V, [-1.0, 0.2, 4.9], [-1.0, 0.2, 7.4], { sag: 0.14, t: 0.035 }); rope(V, [H.x0, 0.24, H.z0], [H.x0, 0.22, H.z1], { sag: 0.1, t: 0.035 });
    for (const x of [-2.3, 2.0]) for (let l = 0; l < 5; l++) V.add(pick(ROPE, hh(l + x)), x, -0.42 + l * 0.07, H.z0 - 0.09, 0.16, 0.068, 0.13);   // rope fenders
    // dock goods (outside the walk lane), each with a soft contact shadow
    const coil = (x, z, r, n = 3) => { for (let l = 0; l < n; l++) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + l, q = r - 0.008 * l; V.add(pick(ROPE, hh(i * 3 + l * 7 + x)), x + Math.sin(a) * q, l * 0.04, z + Math.cos(a) * q, 0.078, 0.042, 0.078); } for (let i = 0; i < 11; i++) V.add(pick(ROPE, hh(i * 5 + x)), x + Math.sin(i * 0.57) * r * 0.6, 0, z + Math.cos(i * 0.57) * r * 0.6, 0.07, 0.036, 0.07); };
    const sack = (x, z, sd) => { for (let l = 0; l < 5; l++) { const r = 0.16 * Math.sqrt(1 - ((l - 1.2) / 4.4) ** 2); for (const [w, d] of [[2, 1.2], [1.2, 1.7]]) V.add(pick(['#c9b388', '#bda67a', '#d4c09a'], hh(sd + l * 3 + w)), x, l * 0.06, z, w * r, 0.062, d * r); } V.add(ROPE[1], x, 0.3, z, 0.1, 0.03, 0.09); V.add('#d4c09a', x, 0.33, z, 0.15, 0.04, 0.12); };
    coil(-0.7, -0.72, 0.15); crate(V, -0.68, 0, -1.16, 0.4, 0.28, 0.34, 11);
    coil(0.74, 1.05, 0.13, 2); V.add(OAKD[0], -0.76, 0, 1.08, 0.09, 0.07, 0.1); V.add(OAK[2], -0.76, 0.07, 1.08, 0.1, 0.045, 0.34); for (let l = 0; l < 3; l++) V.add(ROPE[l], -0.76, 0.012 + l * 0.02, 1.08, 0.15, 0.019, 0.16); for (let i = 0; i < 9; i++) V.add(ROPE[i % 3], -0.7 + i * 0.05, 0, 1.14 + 0.07 * Math.sin(i * 0.8), 0.056, 0.024, 0.04);   // rope coil, mooring cleat
    barrel(V, 2.06, 0, -1.66, 1, 13); barrel(V, 2.4, 0, -1.72, 0.9, 3); crate(V, 2.28, 0, -2.24, 0.46, 0.32, 0.38, 5); crate(V, 2.3, 0.345, -2.24, 0.34, 0.24, 0.3, 8); crate(V, -3.0, 0, -2.2, 0.4, 0.34, 0.36, 19); sack(-2.98, -1.74, 7); coil(-2.6, -2.3, 0.14, 2);
    barrel(V, 0.7, 0, 5.55, 1, 23); barrel(V, 0.66, 0, 6.05, 1.06, 29); crate(V, -0.68, 0, 6.5, 0.46, 0.34, 0.4, 31); crate(V, -0.66, 0.365, 6.52, 0.34, 0.24, 0.3, 37); coil(-0.66, 5.6, 0.17); sack(0.72, 6.6, 41);
    for (const [x, z, r] of [[-0.7, -0.72, 0.55], [-0.68, -1.16, 0.65], [2.06, -1.66, 0.6], [2.4, -1.72, 0.55], [2.28, -2.24, 0.75], [-3.0, -2.2, 0.65], [-2.98, -1.74, 0.5], [-2.6, -2.3, 0.5], [0.7, 5.55, 0.6], [0.66, 6.05, 0.6], [-0.68, 6.5, 0.75], [-0.66, 5.6, 0.6], [0.72, 6.6, 0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.5, r * 1.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, color: '#20140f', transparent: true, depthWrite: false, opacity: 0.75, fog: false })); m.position.set(x, G + 0.012, z + 0.04); m.renderOrder = 1; grp.add(m); }
    { const [x, y, z] = [H.x1, 0.374, H.z1]; for (const [c, dx, dy, dz, w, h, d] of [['#f6f3ea', 0, 0.06, 0, 0.17, 0.09, 0.1], ['#c3c8cc', 0.03, 0.1, 0, 0.17, 0.06, 0.115], ['#3c3c42', 0.14, 0.1, 0, 0.08, 0.03, 0.06], ['#ffffff', -0.08, 0.13, 0, 0.085, 0.1, 0.08], ['#e8a83a', -0.145, 0.16, 0, 0.06, 0.028, 0.03], ['#1c1a1e', -0.1, 0.185, 0.04, 0.016, 0.016, 0.01], ['#e8a83a', 0, 0, 0.02, 0.016, 0.07, 0.016]]) V.add(c, x + dx, y + dy, z + dz, w, h, d); }   // a gull on the corner pile

    // ---- strand: mud and shingle tiles, stones, reeds, a thatched fisher hut, a fish weir
    const MUD = ['#b09a74', '#a68f69', '#bba681', '#9d8761', '#c4b08c'], WET = ['#75674f', '#6b5e48', '#80725a'], hgt = (x, z) => lerp(-0.16, 0.2, ss(-0.4, 0.8, land(x, z))) + WY;
    for (let x = -13; x < 3; x += 0.25) for (let z = -13; z < 12; z += 0.25) { const l = land(x, z); if (l < -0.35) continue; const j = hh(x * 4.7 + z * 9.1); SH.add(l < 0.3 + 0.2 * hh(x * 2.1 + z) ? pick(WET, j) : pick(MUD, hh(x * 1.9 + z * 5.3) * 0.7 + 0.15 * (1 + Math.sin(x + z * 1.3))), x, WY - 0.4, z, 0.25, 0.4 + hgt(x, z) - WY + 0.03 * (j - 0.5), 0.25); }
    for (let i = 0; i < 900; i++) { const x = -13 + 15.5 * hh(i * 1.31), z = -12.5 + 18 * hh(i * 2.71), l = land(x, z); if (l < -0.1 || Math.hypot(x - D.fire[0], z - D.fire[2]) < 0.5) continue; const s = 0.05 + 0.13 * hh(i * 5.3) ** 2; SH.add(pick(['#8d887c', '#a39c8c', '#6f6a62', '#b8ab92', '#7e6f5a'], hh(i * 7.1)), x, hgt(x, z) - 0.01, z, s * 1.4, s * 0.7, s * 1.1); }
    { const [x, z] = [-7.4, -6.6], y = WY + 0.18, q = 0.16; for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const door = i > 6 && i < 10 && j < 6; SH.add(door ? '#33261e' : pick(i % 4 === 0 || j === 6 ? OAKD : ['#b59a72', '#a98e66', '#c0a67e'], hh(i * 3 + j * 7)), x + (i - 5.5) * q, y + j * q, z + 0.75 - (door ? 0.08 : 0), q, q, 0.1); }
      for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) SH.add(pick(['#8d7452', '#7f6848'], hh(i + j * 5)), x + 0.96, y + j * q, z + 0.7 - i * q, 0.1, q, q); for (let l = 0; l < 10; l++) for (let i = 0; i < 12; i++) SH.add(pick(THATCH, hh(i * 5 + l * 3)), x + (i - 5.5) * 0.2, y + 1.06 + l * 0.12, z + 0.05, 0.202, 0.17 + 0.03 * hh(i + l), 1.75 * (1 - l / 10.5)); }
    for (let i = 0; i < 16; i++) { const x = -4.6 + 0.16 * i + 0.03 * Math.sin(i * 3), z = -5.2 - 0.12 * i; V.add(pick(OAKD, hh(i)), x, WY - 0.3, z, 0.06, 0.62 + 0.16 * hh(i * 3), 0.06); if (i) for (let r = 0; r < 3; r++) V.add(pick(OAK, hh(i + r * 5)), x - 0.08, WY - 0.02 + r * 0.09, z + 0.06, 0.2, 0.035, 0.16); }
    for (let i = 0; i < 12; i++) SH.add(pick(['#a89680', '#9c8a74', '#b5a48e'], hh(i)), -1.9 + i * 0.12, hgt(-1.5, -9.3) - 0.02, -9.0 - 0.03 * i, 0.125, 0.13 - 0.005 * i, 0.14);   // driftwood
    const sways = [], clump = (x, z, n, h, r, sd, T = ['#8f9a50', '#a0a65a', '#7c8a46', '#b2ab68']) => { const g = new THREE.Group(); g.position.set(x, G + hgt(x, z) - 0.03, z); grp.add(g); const K = kitOf({ cast: false }, g, 0); lit.push(K);
      for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, q = r * Math.sqrt((i + 0.3) / n), h1 = h * (0.5 + 0.5 * hh(sd + i * 1.7)), lx = (hh(sd + i * 3.3) - 0.5) * 0.35, c = pick(T, hh(sd + i * 5.9)); for (let k = 0; k < 4; k++) K.add(c, Math.sin(a) * q + lx * h * ((k + 0.5) / 4) ** 2, h1 * k / 4, Math.cos(a) * q, 0.03 - 0.004 * k, h1 / 4 + 0.005, 0.03 - 0.004 * k); if (i % 4 === 0) K.add('#80583a', Math.sin(a) * q + lx * h, h1, Math.cos(a) * q, 0.045, 0.13, 0.045); } K.done(); sways.push([g, sd]); };
    for (const [x, z, n, h, r] of [[-5.2, -3.0, 40, 1.0, 0.5], [-4.9, -0.9, 34, 0.9, 0.42], [-5.7, 1.6, 34, 1.0, 0.5], [-4.2, -7.7, 36, 0.95, 0.45], [-2.6, -8.5, 26, 0.75, 0.35], [-0.6, -10.2, 26, 0.8, 0.36], [2.0, -9.6, 22, 0.6, 0.25], [-8.8, -5.6, 34, 1.1, 0.6], [-6.4, -9.2, 36, 1.0, 0.6]]) clump(x, z, n, h, r, x * 3.1 + z);

    // ---- an old wherry moored out right (empty, oars shipped)
    const bG = new THREE.Group(), bG2 = new THREE.Group(); grp.add(bG, bG2); const BT = kitOf({}, bG, 0); lit.push(BT); for (let i = 0; i < 26; i++) { const s = ((i + 0.5) / 26) * 2 - 1, wa = (q) => 0.44 * Math.max(0, 1 - Math.abs(q) ** 2.6) ** 0.7, w = wa(s), y = 0.2 * Math.abs(s) ** 2.4, tk = 0.05 + 1.15 * Math.abs(wa(Math.abs(s) + 1 / 26) - wa(Math.abs(s) - 1 / 26)); for (let l = 0; l < 4; l++) for (const q of [-1, 1]) BT.add(l === 3 ? pick(OAKD, hh(i)) : pick(OAK, hh(Math.floor(i / 6) + l * 3)), s * 1.35, y + l * 0.1 - 0.1, q * (w * (0.7 + 0.1 * l) - Math.min(tk, 0.3) / 2 + 0.025), 0.112, 0.125, Math.min(tk, 0.3)); BT.add(OAKD[2], s * 1.35, y - 0.04, 0, 0.108, 0.05, w * 1.5); }
    for (const x of [-0.5, 0.35]) BT.add(GREY[0], x, 0.17, 0, 0.18, 0.04, 0.78); for (let i = 0; i < 13; i++) BT.add(GREY[i % 4], -0.75 + i * 0.13, 0.31 + 0.005 * i, 0.12, 0.132, 0.035, 0.04); BT.done(); for (const m of bG.children) { const c = m.clone(); c.material = m.material; bG2.add(c); } rope(V, [1.02, 0.2, 4.4], [1.58, -0.3, 4.2], { sag: 0.06, t: 0.026 });
    for (const t of [V, SH, W, CL, FAR]) t.done();
    const RN = rings.length * 10, ringM = new THREE.MeshBasicMaterial({ color: '#dff0e4', fog: false }), ringI = new THREE.InstancedMesh(geo, ringM, RN); ringI.frustumCulled = false; grp.add(ringI);   // ripples round the piles

    // ---- gulls in the air, closed form
    const birds = [[-9, 9.2, -30, 0.95, 0.4], [-6.5, 10.2, -33, 0.8, 1.9], [4, 9, -31, 0.9, 3.3], [12, 8.2, -30, 1, 4.4], [-14, 7.2, -28, 0.9, 5.2]].map(([x, y, z, s, p]) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, m); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, (i === 1 ? 0.05 : i ? 0.03 : 0) * s, 0); o.add(b); } g.add(o); return o; }), b = new THREE.Mesh(geo, m); b.scale.set(0.12 * s, 0.1 * s, 0.4 * s); g.add(b); grp.add(g); return { g, m, w, x, y, z, p }; });

    // ---- light: low sun behind the town (dawn left, ember right at dusk), sky fill from behind the lens
    const key = light('#ffdca8', -8, 6, -9), rim = light('#ff8a4c', 7, 4, -8), fill = light('#dfe8f4', -2.5, 5, 7), side = light('#ffe8c8', 3, 2.6, 1.5);
    const TINT = new THREE.Color(0.5, 0.42, 0.62), WHITE = new THREE.Color(1, 1, 1), tc = new THREE.Color(), fogC = new THREE.Color(), M4 = new THREE.Matrix4();
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1);
      for (const K of lit) K.look(k, TINT, lerp(1.15, 1, k)); for (const K of [W, CL, FAR, ML]) K.look(k, WHITE);
      domeA.material.opacity = k; starG.visible = k < 0.6; halo.material.opacity = 0.42 * k; disc.material.opacity = ss(0.35, 1, k); ember.material.opacity = 0.62 * (1 - k); base.material.color.set('#2e3158').lerp(tc.set('#4b868a'), k);
      key.intensity = lerp(4, 60, k) * k2; rim.intensity = lerp(46, 5, k) * k2; fill.intensity = lerp(8, 17, k) * k2; fill.color.set('#a48fd8').lerp(tc.set('#dfe8f4'), k); side.intensity = lerp(1.4, 4, k) * k2; side.color.set('#ff9e7a').lerp(tc.set('#ffe8c8'), k);
      fogC.set(M.fog ?? '#ffeccb'); haze.forEach((m, i) => { m.material.color.copy(fogC); m.material.opacity = m.userData.a * (1 + 0.08 * Math.sin(t * 0.35 + i * 2)); });
      tc.set('#8a5a78').lerp(CREAMY, k); puffs.forEach(({ m, s, i }) => { const u = ((i + hh(s[3])) / 7 + t * 0.05) % 1; m.material.color.copy(tc); m.position.set(s[0] + 0.9 * u * u + 0.08 * Math.sin(u * 8 + s[3]), G + s[1] + 1.9 * u, s[2] + 0.3); m.scale.setScalar(0.3 + 1.1 * u); m.material.opacity = 0.5 * Math.min(1, u * 7) * (1 - u); });
      glintM.color.set('#ffbe94').lerp(tc.set('#fff6d8'), k); GL.forEach((g, i) => { const a = g ? Math.max(0, Math.sin(t * g[4] + g[5])) ** 2 * lerp(0.7, 1, k) : 0; M4.makeScale(g ? g[2] * a + 1e-5 : 1e-5, 0.004, g ? g[3] : 1e-5); M4.setPosition(g ? g[0] + 0.12 * Math.sin(t * 0.4 + i) : 0, G + WY + 0.012, g ? g[1] : 0); glints.setMatrixAt(i, M4); }); glints.instanceMatrix.needsUpdate = true;
      ringM.color.set('#b07a8c').lerp(tc.set('#dff0e4'), k); rings.forEach(([x, z], r) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + r, q = 0.15 + 0.035 * Math.sin(t * 1.4 + r * 1.7 + i * 0.6), s = 0.05 + 0.04 * Math.max(0, Math.sin(t * 1.1 + i * 2.1 + r)); M4.makeScale(s, 0.012, s * 0.6); M4.setPosition(x + Math.sin(a) * q, G + WY + 0.01, z + Math.cos(a) * q); ringI.setMatrixAt(r * 10 + i, M4); } }); ringI.instanceMatrix.needsUpdate = true;
      millG.rotation.z = 0.5 - t * 0.22; bG.position.set(5.4, G + WY + 0.04 + 0.018 * Math.sin(t * 0.9), -6.4); bG.rotation.set(0.02 * Math.sin(t * 0.8 + 1), 0.42, 0.014 * Math.sin(t)); bG2.position.set(2.0, G + WY + 0.04 + 0.018 * Math.sin(t * 0.85 + 2), 4.05); bG2.rotation.set(0.02 * Math.sin(t * 0.9), 1.42, 0.014 * Math.sin(t * 1.1 + 1));
      for (const [g, sd] of sways) g.rotation.z = 0.03 * Math.sin(t * 1.1 + sd) + 0.012 * Math.sin(t * 2.7 + sd * 2);
      for (const b of birds) { b.g.position.set(b.x + 1.6 * Math.sin(t * 0.16 + b.p), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z); b.g.rotation.y = 1.2 + 0.4 * Math.sin(t * 0.16 + b.p); const fl = 0.35 * Math.sin(t * 5 + b.p * 3) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.p)); b.w[0].rotation.z = -fl - 0.15; b.w[1].rotation.z = fl + 0.15; b.m.color.set('#4b2f54').lerp(tc.set('#ffffff'), k); }
    } };
  }
  return { makeWoodDock };
}
