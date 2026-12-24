// @reel cursed-fig-tree
// set-figtree.js: two sets for the Fjällbacka adapter (ROOMS.figRoad, ROOMS.templeCourt), 2026-12-17, cursed-fig-tree (Mark 11:12-21).
//   figRoad: a dusty pale road up a dry Judean hillside. It comes from the lens side straight to the fig tree's place, bends left round it and climbs to the white and gold Temple
//     on the ridge (city wall both sides). Dry-stone walls, olives, cypresses, thistles, boulders. The tree itself is a prop (props-figtree.mjs): its place FIGROAD.tree is empty.
//   templeCourt: the outer court at the foot of the same sanctuary: white steps and the gold-trimmed porch close behind, colonnades left and right, sellers' crates, jars, dove cages, awnings.
// One temple() model builds both, so "far" and "near" are the same building.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter. Canvas only for sky gradients and glows. Proof: reels/_set_figtree_proof.
export const GROUND = -0.8;
const G0 = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---- the road: centre line x(z), half width, height of the land on it (metres above GROUND)
const RX = [[16, -6.75], [12, -4.97], [6, -2.3], [3, -0.96], [1.1, -0.2], [-0.5, -0.12], [-2.2, -0.5], [-5, -1.15], [-10, -2.35], [-17, -3.65], [-26, -4.3], [-36, -4.4], [-60, -4.4]];
/** road centre x at z */
export const roadX = (z) => {
  if (z >= RX[0][0]) return RX[0][1];
  let i = 0; while (i < RX.length - 2 && z < RX[i + 1][0]) i++;
  const [z1, x1] = RX[i], [z2, x2] = RX[i + 1], [z0, x0] = RX[i - 1] ?? RX[i], [z3, x3] = RX[i + 2] ?? RX[i + 1], u = clamp((z1 - z) / (z1 - z2)), L = z1 - z2;
  const m1 = (x2 - x0) / ((z0 - z2) || 1) * L, m2 = (x3 - x1) / ((z1 - z3) || 1) * L, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x1 + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * x2 + (u3 - u2) * m2;
};
export const roadW = (z) => lerp(0.95, 2.35, ss(-10, -36, z));
const YB = 3.4, rise = (z) => { const u = Math.max(0, -z - 3.5); return (u < 4 ? u * u / 8 : u - 2) * YB / 38.5; };
/** world y of the ground on the road at z (actors walking up the road past z -3.5: pos [roadX(z), roadY(z), z]) */
export const roadY = (z) => G0 + rise(Math.max(z, -44));

/** Roadside (SPOTS_FJ.figRoad), stage-local chibi metres. Flat clear ground |x| < 2, z -1.2..1.4.
 *  tree = the fig tree's empty place (2.3 m tree, crown radius 1.1). temple = { at: foot of the porch wall plane, h: height from there to the spikes }.
 *  camTreeFar / camTempleFar = the matched pair [az, dist, h, lookH, fov, at]: use figCam(FIGROAD.camTreeFar). Same fov, pitch and base line, distances set so the
 *  real figTree (2.5 m with its top leaves) and the temple (7.4 m) have the same height, centre and horizon. near = actors by the tree, walk = the road from the lens side to the tree, far = small figures for the far tree shot,
 *  farTemple = small figures on the road for the far temple shot. */
const TREE = [0.95, G0, -1.3], TEMPLE = { at: [-4.4, G0 + YB, -44], h: 7.4 }, KT = TEMPLE.h / 2.3;
export const FIGROAD = {
  tree: TREE, treeH: 2.3, temple: TEMPLE,
  camTreeFar: [-24, 7.4, 0.634, 0.758, 40, TREE], camTempleFar: [0, 7 * KT, 0.6 * KT, 0.717 * KT, 40, TEMPLE.at],
  near: [[0, G0, 0], [-0.62, G0, -0.2], [0.5, G0, 0.25]], walk: [[-2.3, G0, 6], [0, G0, 0.2]], far: [[-0.35, G0, -0.55], [0.1, G0, -0.85]],
  farTemple: [[-4.9, roadY(-31), -31], [-3.9, roadY(-31.6), -31.6]],
};
/** Outer court (SPOTS_FJ.templeCourt). Open paving |x| < 1.5, z -2.4..4. tables = three table places (props), steps = standing point on the third step (stairs |x| < 2.2, rise 0.13, run 0.3),
 *  top = the porch floor before the door, gate = just inside the arch in the left colonnade (walk in from gateOut), gateCam = [az, dist, h, lookH, fov, at] that shows the arch (figCam). */
export const COURT = {
  tables: [[-0.98, G0, -0.95], [1.02, G0, -1.1], [1.72, G0, 0.0]], steps: [0, G0 + 0.39, -3.45], top: [0, G0 + 1.04, -5.25],
  gate: [-2.2, G0, -0.6], gateOut: [-3.9, G0, -1.55], gateCam: [61, 3.4, 0.75, 0.66, 42, [-2.6, G0, -0.75]],
  gateZ: -1.6, stairs: { z0: -2.7, run: 0.3, rise: 0.13, n: 8 }, colX: 2.75,
};
/** [az, dist, h, lookH, fov, at] -> camera { pos, look, fov, roll }; o overrides { az, dist, h, lookH, fov } */
export const figCam = ([az, dist, h, lookH, fov, at], o = {}) => {
  const a = (o.az ?? az) * Math.PI / 180, d = o.dist ?? dist;
  return { pos: [at[0] + d * Math.sin(a), at[1] + (o.h ?? h), at[2] + d * Math.cos(a)], look: [at[0], at[1] + (o.lookH ?? lookH), at[2]], fov: o.fov ?? fov, roll: 0 };
};

export const FIGROAD_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'figRoad' };
export const COURT_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'templeCourt' };
/** key 1 = day .. 0 = morning. shine 0..1 = gold glow on the temple only; left out, it follows the hour (day 0, morning 0.6). moodMix drops shine: spread it on afterwards. */
export const FIGTREE_MOODS = {
  figDay:     { gain: '#fff8ea', lift: '#020200', sat: 1.14, exposure: 1.03, vig: 0.16, hour: 11.4, fjGain: '#fffdf8', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#e4e2d0', key: 1 },      // warm clear day, deep blue sky
  figMorning: { gain: '#f4ecf4', lift: '#04050a', sat: 1.1, exposure: 1.0, vig: 0.22, hour: 7.0, fjGain: '#fbf9ff', fjExposure: 1.04, card: [0.97, 0.94, 0.95], fog: '#e6d2cc', key: 0 },     // low sun from behind the lens, long shadows, cool ground, the Temple gold
  courtDay:   { gain: '#fff8ea', lift: '#020200', sat: 1.12, exposure: 1.02, vig: 0.18, hour: 11.4, fjGain: '#fffbf4', fjExposure: 0.98, card: [1.0, 0.97, 0.91], fog: '#efe6d0', key: 1 },
};

export function figtreeSets({ THREE, tools, hh }) {
  const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color(), GOLDC = new THREE.Color('#ffb93e');
  /** voxel kit (as set-tyre.js): add(tone, x, y0, z, w, h, d), x z centre, y0 bottom. tone '#key1' or '#key1|#key0'; one InstancedMesh per tone. look(k, tint, e, shine). */
  function kit(grp, G, { E0 = 0.34, basic = false, shadow = true, cast = shadow } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4();
    return {
      add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() {
        for (const [t, L] of by) {
          const [a, b] = t.split('|'), m = basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: new THREE.Color(a), emissiveIntensity: E0, fog: false });
          const n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: new THREE.Color(a), b: b ? new THREE.Color(b) : null });
        }
        by.clear();
      },
      look(k, tint, e = 1, shine = 0) {
        for (const { m, a, b } of ms) {
          if (b) m.color.copy(b); else m.color.copy(a).multiply(tint);
          m.color.lerp(a, k); if (shine) m.color.lerp(_c.copy(m.color).multiply(GOLDC), 0.8 * shine);
          if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * (e + 0.75 * shine); }
        }
      },
    };
  }
  const radial = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), clamp(k)).getHexString()}`;
  const WHITE = ['#efe7d6', '#e7decb', '#f5eedf', '#ded4bf', '#eae1cf'], WHSH = ['#cdbfa4', '#c2b497', '#d6c9b0'], PORCH = ['#dccfb5', '#d3c5a9', '#e2d7c0', '#cbbc9f', '#d8cab0'], GOLD = ['#dda02a', '#eab43a', '#c98f20', '#f3c95c'], CLAY = ['#b0683e', '#bd7548', '#a45d36'], CLAY2 = ['#c98a5a', '#bd7c4c', '#d4986a'];
  const WOOD = ['#8a6340', '#7a5636', '#98704a', '#6b4a2e'], STONE = ['#d3c8ae', '#c6b99d', '#dfd5bd', '#b8ab8f', '#cdc1a5'], STONED = ['#a3977f', '#968a72', '#b0a48b'];
  /** clay jar from stacked discs, foot at (x, y, z) */
  const jar = (K, x, y, z, s, C) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => {
    K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s - 0.001, r * 2 * s); return yy + h * s; }, y);

  /** The sanctuary, 7.4 m from the foot of the steps to the spikes. Foot of the porch wall plane at (X, Y, Z), front toward +z; steps come forward 2.9 m. K = stone kit, Q = gold kit.
   *  bw / bh = block size, sw = half width of the steps, wing / wingH = half width and height of the low side wings. */
  function temple(K, Q, X, Y, Z, { bw = 0.5, bh = 0.32, sw = 2.5, wing = 3.6, wingH = 4.1, sd = 1 } = {}) {
    const P = 1.04;
    const wallz = (z, x0, x1, y0, y1, d, hole, T = WHITE) => {
      let r = 0;
      for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const h = Math.min(bh, y1 - y), off = (r % 2) * bw / 2;
        for (let a = x0 - off; a < x1 - 1e-6; a += bw) { const s0 = Math.max(a, x0), s1 = Math.min(a + bw, x1), c = (s0 + s1) / 2, cut = hole && y + h / 2 < hole[1]; if (s1 - s0 < 0.02) continue;
          for (const [a0, a1] of cut ? [[s0, Math.min(s1, -hole[0])], [Math.max(s0, hole[0]), s1]] : [[s0, s1]]) if (a1 - a0 > 0.015) K.add(pick(Array.isArray(T) ? T : T(y), hh(c * 3.7 + r * 1.9 + sd)), X + (a0 + a1) / 2, Y + y, Z + z - d / 2 + 0.018 * hh(c * 13.1 + r * 7.7 + sd), a1 - a0, h, d); } }
    };
    for (let i = 0; i < 8; i++) {   // steps, with a shadow line under each nose
      const z1 = 2.9 - i * 0.3, n = Math.ceil(sw * 2 / (bw * 1.3)), w = sw * 2 / n;
      for (let a = 0; a < n; a++) K.add(pick(i % 2 ? WHITE : [...WHITE, WHSH[2]], hh(a * 3.3 + i * 7.1 + sd)), X - sw + (a + 0.5) * w, Y, Z + z1 - 0.15, w - 0.006, (i + 1) * 0.13 - 0.004 * hh(a + i * 3), 0.3);
      K.add(WHSH[i % 3], X, Y + i * 0.13, Z + z1 - 0.004, sw * 2, 0.035, 0.012);
    }
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) K.add(pick(WHITE, hh(i + s)), X + s * (sw + 0.2), Y, Z + 2.6 - i * 0.6, 0.4, 0.42 + i * 0.26, 0.6); Q.add(GOLD[1], X + s * (sw + 0.2), Y + 0.42, Z + 2.6, 0.44, 0.05, 0.64); }   // cheek walls
    wallz(0.5, -wing, wing, 0, P, 0.5, null, [...WHITE, WHSH[2]]); K.add(WHITE[1], X, Y, Z - 2.6, wing * 2, P - 0.01, 5.4); K.add(WHITE[0], X, Y + P - 0.02, Z + 0.3, wing * 2, 0.05, 1.2); Q.add(GOLD[0], X, Y + P - 0.1, Z + 0.525, wing * 2, 0.05, 0.02);
    wallz(0, -2.7, 2.7, P, 6.6, 0.8, [0.76, 4.3], (y) => (y < 4.9 ? PORCH : y < 5.3 ? WHSH : WHITE));                                                                                   // the porch
    K.add(WHITE[1], X, Y + P, Z - 2.9, 3.8, 5.1, 4.2); K.add(WHITE[2], X, Y + 6.1, Z - 2.9, 4.0, 0.2, 4.4);                         // the hall behind
    for (const s of [-1, 1]) {                                                                                                       // side wings
      const c = s * (2.7 + wing) / 2, w = wing - 2.7; wallz(-0.35, Math.min(s * 2.7, s * wing), Math.max(s * 2.7, s * wing), P, wingH, 0.7);
      Q.add(GOLD[0], X + c, Y + wingH - 0.3, Z - 0.31, w, 0.1, 0.06); Q.add(GOLD[1], X + c, Y + wingH, Z - 0.6, w + 0.06, 0.14, 0.7);
      for (let i = 0; i < Math.round(w / 0.34); i++) if (i % 2 === 0) K.add(WHITE[2], X + s * (2.7 + 0.17 + i * 0.34), Y + wingH + 0.14, Z - 0.6, 0.34, 0.2, 0.5);
      for (let q = 0; q < Math.max(1, Math.round(w / 1.1)); q++) { const wx = X + s * (2.7 + 0.45 + q * 1.1); K.add('#4a3d30', wx, Y + 2.3, Z - 0.33, 0.2, 0.7, 0.05); Q.add(GOLD[2], wx, Y + 3.0, Z - 0.32, 0.3, 0.07, 0.07); Q.add(GOLD[2], wx, Y + 2.23, Z - 0.32, 0.3, 0.07, 0.07); }
    }
    K.add('#5a4632', X, Y + P, Z - 0.95, 1.7, 3.4, 0.1);                                                                             // the doorway: a tall veil of blue, purple and scarlet with gold thread
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) K.add(pick(i % 3 === 0 ? ['#3d4a72', '#364266'] : i % 3 === 1 ? ['#5d3f66', '#53375c'] : ['#86413a', '#783832'], hh(i * 3 + j * 7)), X - 0.684 + i * 0.152, Y + P + 0.04 + j * 0.322, Z - 0.6 + 0.035 * Math.sin(i * 1.9), 0.154, 0.324, 0.06);
    for (const y of [0.5, 1.9, 3.1]) Q.add(GOLD[3], X, Y + P + y, Z - 0.545, 1.52, 0.035, 0.02);
    for (const s of [-1, 1]) { Q.add(GOLD[0], X + s * 0.86, Y + P, Z + 0.06, 0.2, 3.4, 0.14); Q.add(GOLD[1], X + s * 0.86, Y + P, Z + 0.1, 0.28, 0.16, 0.16); }
    Q.add(GOLD[0], X, Y + 4.3, Z + 0.06, 1.94, 0.2, 0.14); Q.add(GOLD[1], X, Y + 4.5, Z + 0.1, 2.14, 0.08, 0.2);
    for (let i = 0; i < 26; i++) {                                                                                                  // the golden vine with its grape clusters over the door
      const a = Math.PI * i / 25, vx = -Math.cos(a) * 1.02, vy = 4.62 + 0.36 * Math.sin(a) + 0.04 * Math.sin(i * 2.1); Q.add(pick(GOLD, hh(i)), X + vx, Y + vy, Z + 0.06, 0.09, 0.07, 0.07);
      if (i % 3 === 1) for (let g = 0; g < 4; g++) Q.add(pick(GOLD, hh(i + g * 3)), X + vx + (g % 2 ? 0.035 : -0.035), Y + vy - 0.07 - 0.05 * g, Z + 0.09, 0.06, 0.055, 0.06);
    }
    for (const cx of [-2.35, -1.32, 1.32, 2.35]) {                                                                                  // four columns on the porch
      K.add(WHITE[2], X + cx, Y + P, Z + 0.28, 0.5, 0.16, 0.5); Q.add(GOLD[2], X + cx, Y + P + 0.16, Z + 0.28, 0.44, 0.06, 0.44);
      for (let j = 0; j < 12; j++) { const y = P + 0.22 + j * 0.318; K.add(pick(WHITE, hh(cx * 3 + j)), X + cx, Y + y, Z + 0.28, 0.34, 0.318, 0.24); K.add(pick(WHITE, hh(cx * 5 + j)), X + cx, Y + y, Z + 0.28, 0.24, 0.317, 0.34); }
      Q.add(GOLD[0], X + cx, Y + 5.0, Z + 0.28, 0.42, 0.12, 0.42); Q.add(GOLD[1], X + cx, Y + 5.12, Z + 0.28, 0.54, 0.12, 0.5);
    }
    K.add(WHITE[0], X, Y + 5.24, Z + 0.16, 5.4, 0.34, 0.7); Q.add(GOLD[0], X, Y + 5.33, Z + 0.515, 5.4, 0.13, 0.02); Q.add(GOLD[1], X, Y + 5.58, Z + 0.2, 5.5, 0.1, 0.8);
    for (let i = 0; i < 9; i++) { Q.add(GOLD[3], X - 2.4 + i * 0.6, Y + 5.95, Z + 0.03, 0.24, 0.24, 0.05); Q.add(GOLD[2], X - 2.4 + i * 0.6, Y + 6.02, Z + 0.06, 0.1, 0.1, 0.05); }   // rosettes
    Q.add(GOLD[0], X, Y + 6.5, Z - 0.3, 5.6, 0.12, 1.05); K.add(WHITE[2], X, Y + 6.62, Z - 0.3, 5.7, 0.16, 1.1); Q.add(GOLD[1], X, Y + 6.78, Z - 0.3, 5.8, 0.12, 1.2);
    for (let i = 0; i < 11; i++) { const sx = X - 2.7 + i * 0.54; Q.add(GOLD[1], sx, Y + 6.9, Z + 0.05, 0.2, 0.16, 0.2); Q.add(GOLD[3], sx, Y + 7.06, Z + 0.05, 0.11, 0.2, 0.11); Q.add(GOLD[3], sx, Y + 7.26, Z + 0.05, 0.05, 0.14, 0.05); }
  }
  /** sky of two gradient domes (low key below, day faded in) and voxel clouds */
  function sky(grp, G, canvasTex, { low, day, clouds }) {
    const dome = (st, r, order) => {
      const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m;
    };
    dome(low, 86, -5); const domeA = dome(day, 85.5, -4), CL = kit(grp, G, { basic: true });
    for (const [ad, y, s] of clouds) {
      const a = ad * Math.PI / 180, r = 70, sd = ad * 3.7 + 11, ox = Math.sin(a) * r, oz = -Math.cos(a) * r, n = 8;
      for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.6 + 1.5 * hh(sd + j * 1.7)) * s, x = ox + u * 4.6 * s * Math.cos(a), z = oz + u * 4.6 * s * Math.sin(a);
        CL.add('#dfe6ea|#b9a4c0', x, y - 0.2 * s, z, w * 0.94, 0.24 * s, 1.1 * s); CL.add(pick(['#fbfaf2|#f6cfc6', '#f4f6f0|#f0c4c0'], hh(sd + j)), x, y, z, w, (0.45 + 0.6 * e) * s, 1.3 * s);
        if (hh(sd + j * 2.9) < 0.3 + 0.6 * e) CL.add('#ffffff|#ffe4d0', x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.45 + 0.55 * e) * s, z, w * 0.62, (0.35 + 0.35 * e) * s, 1.1 * s); }
    }
    CL.done(); return { domeA, CL };
  }
  /** birds circling in closed form: list of [x, y, z, size, phase] */
  function flock(grp, G, hex, list) {
    const M = new THREE.MeshBasicMaterial({ color: hex, fog: false }), bs = list.map(([x, y, z, s, p]) => {
      const g = new THREE.Group(), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, M); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, 0, 0); o.add(b); } g.add(o); return o; });
      const b = new THREE.Mesh(geo, M); b.scale.set(0.12 * s, 0.1 * s, 0.4 * s); g.add(b); grp.add(g); return { g, w, x, y, z, p }; });
    return (t) => { for (const b of bs) { const a = t * 0.35 + b.p; b.g.position.set(b.x + 1.8 * Math.sin(a), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z + 0.8 * Math.cos(a)); b.g.rotation.y = a + Math.PI / 2;
      const fl = 0.5 * Math.sin(t * 9 + b.p * 3) * (0.55 + 0.45 * Math.sin(t * 0.9 + b.p)); b.w[0].rotation.z = -fl - 0.15; b.w[1].rotation.z = fl + 0.15; } };
  }
  /** motes drifting in the light near HERE */
  function dust(grp, G, n, box) {
    const m = new THREE.MeshBasicMaterial({ color: '#ffedc8', transparent: true, opacity: 0.35, fog: false }), im = new THREE.InstancedMesh(geo, m, n), M4 = new THREE.Matrix4(); im.frustumCulled = false; grp.add(im);
    return (t, o) => { m.opacity = o; for (let i = 0; i < n; i++) { const s = 0.006 + 0.008 * hh(i * 3.1), x = ((hh(i * 1.7) * box + t * (0.05 + 0.06 * hh(i))) % box) - box / 2, y = 0.12 + 1.6 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.8 + i), z = -3.2 + 4.2 * hh(i * 4.3); M4.makeScale(s, s, s); M4.setPosition(x, G + y, z); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; };
  }
  const DAY = [[0, '#1a5cbe'], [0.24, '#2c7dd6'], [0.36, '#529fe6'], [0.43, '#82c0ee'], [0.475, '#bcdcec'], [0.497, '#e6ecdf'], [0.51, '#d2c9a8'], [1, '#a89468']];
  const LOW = [[0, '#3a68b0'], [0.24, '#5f8cc8'], [0.34, '#86abd8'], [0.41, '#b3c6e0'], [0.452, '#dccfd8'], [0.478, '#f6cdae'], [0.496, '#fbe0b6'], [0.51, '#c8b4a8'], [1, '#6a6470']];

  // ============================================================ the roadside =======================================================
  function makeFigRoad(grp) {
    const { G, canvasTex, light } = tools(grp), S = FIGROAD;
    const V = kit(grp, G, { E0: 0.3 }), FAR = kit(grp, G, { E0: 0.5, shadow: false }), T = kit(grp, G, { E0: 0.46, shadow: false }), TG = kit(grp, G, { E0: 0.6, shadow: false }), kits = [V, FAR];
    const DUST = ['#e2cda6', '#dbc59c', '#e9d6b2', '#d3bc92', '#e5d1ac'], RUT = ['#c8ae82', '#bfa478', '#d0b78c'], EDGE = ['#cdb888', '#c3ac7a', '#b9a673'], GRASS = ['#a9a65e', '#9a9a52', '#b9b06a', '#8a8c4a'], DRY = ['#d2bd7c', '#c4ac6a', '#dcca8c', '#b09c5a'], SOIL = ['#c9a677', '#be9a6a', '#d2b184', '#b58f60'], ROCKY = ['#cbbd9f', '#bfb092', '#d6c9ae'];
    const PEB = [...STONE, '#ebe2ce', '#ad9b7e', '#968570'], BARK = ['#7d6d5a', '#6e5f4e', '#8d7c68', '#5f5142'], OLIVE = ['#7f9160', '#93a474', '#6a7c4e', '#a7b489', '#5a6b44', '#87996a'], CYP = ['#3d5a34', '#34502d', '#48673c', '#2c4527'];

    // ---- land: flat at HERE, a steady climb to the Temple ridge; terraces up on the left, open falling ground on the right
    const hgt = (x, z) => {
      const d = x - roadX(z), right = ss(4, 17, x) * 0.62 * ss(-1, -12, z), r = rise(Math.max(z, -46)) * (1 - right);
      const left = z > -30 ? 0.2 * clamp(Math.floor((-d - 3.6 + 0.3 * Math.sin(z * 0.6)) / 1.5) + 1, 0, 7) * ss(9, 5, z) * ss(-30, -20, z) : 0;
      const wav = Math.abs(d) > 4 ? 0.14 * Math.sin(x * 0.5 + z * 0.31) * ss(4, 9, Math.abs(d)) : 0;
      return Math.round((r + left + wav) / 0.02) * 0.02;
    };
    const w0 = (x, z) => roadW(z) + 0.55 * ss(3.2, 1.2, z) * ss(-2.4, -0.9, z) + 0.1 * Math.sin(z * 2.3 + (x > roadX(z) ? 2 : 0));   // the road opens into a small clearing at HERE
    const rut = (x, z) => z < 14 && Math.abs(Math.abs(x - roadX(z) + 0.05 * Math.sin(z * 0.9)) - 0.5 * roadW(z)) < (0.1 + 0.03 * Math.sin(z * 2.1 + x)) * roadW(z);
    const tone = (x, z) => {
      const d = Math.abs(x - roadX(z)), w = w0(x, z), j = hh(x * 7.3 + z * 3.1), q = hh(x * 1.9 + z * 5.3);
      if (d < w) return rut(x, z) && j < 0.85 ? mixHex(pick(RUT, q), DUST[1], 0.4) : mixHex(pick(DUST, q), DUST[0], 0.5);
      if (d < w + 0.5) return pick(j < 0.3 ? GRASS : EDGE, q);
      const n = Math.sin(x * 0.9 + 0.8 * Math.sin(z * 0.7)) + Math.sin(z * 1.1 + 0.4 * x); return n > 0.9 ? pick(GRASS, q) : n > -0.1 ? pick(DRY, q) : n > -0.9 ? pick(SOIL, q) : pick(j < 0.4 ? ROCKY : SOIL, q);
    };
    const tile = (K, x, z, s) => { const j = hh(x * 4.7 + z * 9.1), on = Math.abs(x - roadX(z)) < w0(x, z), h = hgt(x, z); K.add(tone(x, z), x, -1.2, z, s, 1.2 + h + (on ? 0.006 : 0.02) * (s > 0.3 ? 1.6 : 1) * (j - 0.5) - (on && s < 0.3 && rut(x, z) ? 0.018 : 0), s); };
    const inA = (x, z) => (Math.abs(x) < 4 && z > -9.6 && z < 5.6) || (x > -6.4 && x < 0 && z > 5.6 && z < 9.6);   // fine tiles: round HERE and along the far tree camera's road
    for (let x = -6.4 + 0.08; x < 0; x += 0.16) for (let z = 5.6 + 0.08; z < 9.6; z += 0.16) tile(V, x, z, 0.16);
    for (let x = -4 + 0.08; x < 4; x += 0.16) for (let z = -9.6 + 0.08; z < 5.6; z += 0.16) if (Math.abs(x) < 1.7 && z > -1.6 && z < 2.9) for (const a of [-0.04, 0.04]) for (const b of [-0.04, 0.04]) tile(V, x + a, z + b, 0.08); else tile(V, x, z, 0.16);
    for (let x = -16 + 0.2; x < 14; x += 0.4) for (let z = -24 + 0.2; z < 13.6; z += 0.4) if (!inA(x, z)) tile(V, x, z, 0.4);
    for (let x = -12.4 + 0.2; x < 3.6; x += 0.4) for (let z = -44 + 0.2; z < -24; z += 0.4) tile(FAR, x, z, 0.4);
    for (let x = -60; x < 60; x += 1) for (let z = -62; z < 14; z += 1) if (!(x > -15.4 && x < 13.4 && z > -23.4) && !(x > -11.8 && x < 3 && z > -43.4 && z < -23.6)) FAR.add(tone(x, z), x, -1.6, z, 1.02, 1.6 + Math.round((hgt(x, z) + 0.16 * (hh(x * 3 + z * 7) - 0.5)) / 0.1) * 0.1 - 0.1, 1.02);

    // ---- on the road: worn flat stones, pebbles (low enough to walk over), then tufts and thistles on the verges
    const here = (x, z) => Math.abs(x) < 1.9 && z > -1.2 && z < 1.4;
    for (let i = 0; i < 70; i++) { const z = -9 + 19 * hh(i * 3.7), x = roadX(z) + (hh(i * 1.9) - 0.5) * 2.4, s = 0.06 + 0.1 * hh(i * 4.3); V.add(pick(STONE, hh(i * 6.1)), x, hgt(x, z) - 0.02, z, s * 1.3, 0.03 + 0.008 * hh(i), s); if (i % 3 === 0) V.add(pick(STONED, hh(i * 2.1)), x + s * 0.9, hgt(x, z) - 0.02, z + s * 0.4, s * 0.6, 0.028, s * 0.5); }
    for (let i = 0; i < 5400; i++) { const z = -9 + 18.6 * hh(i * 2.71), x = roadX(z) + (hh(i * 1.31) - 0.5) * 6.5, d = Math.abs(x - roadX(z)), dens = d > w0(x, z) - 0.15 ? 0.9 : rut(x, z) ? 0.14 : 0.3; if (hh(i * 3.97) > dens) continue; const s = 0.015 + 0.036 * hh(i * 5.3) ** 2; V.add(pick(PEB, hh(i * 7.1)), x, hgt(x, z) - 0.006, z, s * 1.3, s * 0.7, s * 1.1); }
    const sways = [];
    /** one swaying group of plants: list of [x, z, n, height, radius, palette | 'thistle'] */
    const clump = (list, sd, cast = false) => {
      const g = new THREE.Group(), [px, pz] = list[0]; g.position.set(px, G + hgt(px, pz), pz); grp.add(g); const K = kit(g, 0, { cast, E0: 0.36 }); kits.push(K);
      list.forEach(([x, z, n, h, r, P], c) => { const ox = x - px, oz = z - pz, oy = hgt(x, z) - hgt(px, pz) - 0.02, s0 = sd + c * 17.3;
        for (let i = 0; i < n; i++) { const a = i * 2.4 + s0, q = r * Math.sqrt((i + 0.3) / n), X = ox + Math.sin(a) * q, Z = oz + Math.cos(a) * q;
          if (P === 'thistle') { const H = h * (0.6 + 0.4 * hh(s0 + i * 1.7));
            for (let k = 0; k < 5; k++) { K.add(pick(['#8e9a6a', '#7d8a5c', '#9ba878'], hh(i + k * 3)), X + 0.02 * Math.sin(k + i), oy + H * k / 5, Z, 0.026, H / 5 + 0.004, 0.026);
              if (k < 4) for (let l = 0; l < 2; l++) { const b = a + k * 1.9 + l * 3.14; K.add(pick(['#8a9a66', '#a2ac80', '#768654'], hh(i * 3 + k + l)), X + Math.sin(b) * 0.06, oy + H * (k + 0.4) / 5, Z + Math.cos(b) * 0.06, 0.05 + 0.05 * Math.abs(Math.sin(b)), 0.022, 0.05 + 0.05 * Math.abs(Math.cos(b))); } }
            K.add('#7d8a5c', X, oy + H, Z, 0.07, 0.055, 0.07); K.add(pick(['#a763b4', '#b676c0', '#93509f'], hh(i * 7 + s0)), X, oy + H + 0.05, Z, 0.085, 0.05, 0.085); K.add('#cf9ad6', X, oy + H + 0.1, Z, 0.05, 0.025, 0.05);
          } else { const h1 = h * (0.5 + 0.5 * hh(s0 + i * 1.7)), lx = (hh(s0 + i * 3.3) - 0.5) * 0.4; for (let k = 0; k < 3; k++) K.add(pick(P, hh(s0 + i * 5.9)), X + lx * h * ((k + 0.5) / 3) ** 2, oy + h1 * k / 3, Z, 0.024 - 0.004 * k, h1 / 3 + 0.005, 0.024 - 0.004 * k);
            if (i % 6 === 0 && hh(s0) < 0.4) K.add(pick(['#d8402e', '#f2d24a', '#f4efe0'], hh(s0 + i)), X + lx * h, oy + h1 - 0.01, Z, 0.042, 0.034, 0.042); } } });
      K.done(); sways.push([g, sd, 1 / (1 + 0.3 * (list.length - 1))]);
    };
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z0 = -9 + 17 * (i / 22), L = [];
      for (let c = 0; c < 4; c++) { const z = z0 + 0.35 * c + 0.2 * hh(i * 3 + c), x = roadX(z) + s * (w0(roadX(z) + s, z) + 0.14 + 0.35 * hh(i * 5 + c)); if (Math.hypot(x - 0.95, z + 1.3) < 0.45 || here(x, z)) continue; L.push([x, z, 8 + Math.floor(8 * hh(i + c * 5)), 0.11 + 0.12 * hh(i * 2.3 + c), 0.09, hh(i * 7 + c) < 0.35 ? GRASS : DRY]); }
      if (L.length) clump(L, i * 1.37); }
    clump([[1.9, 0.75, 4, 0.34, 0.14, 'thistle'], [2.15, 0.5, 3, 0.28, 0.1, 'thistle']], 3); clump([[-1.95, 0.35, 5, 0.36, 0.16, 'thistle'], [-2.2, 0.75, 3, 0.26, 0.1, 'thistle']], 8);
    clump([[-1.75, -1.75, 5, 0.38, 0.17, 'thistle'], [-2.1, -2.2, 4, 0.34, 0.14, 'thistle']], 12); clump([[1.75, -2.2, 5, 0.36, 0.16, 'thistle'], [2.3, -1.8, 4, 0.32, 0.14, 'thistle']], 15);
    clump([[0.3, 5.0, 4, 0.3, 0.14, 'thistle'], [0.55, 4.6, 14, 0.2, 0.14, DRY]], 21); clump([[-3.4, 3.0, 5, 0.36, 0.16, 'thistle']], 24);
    clump([[3.0, -0.6, 22, 0.34, 0.2, DRY], [2.9, 1.2, 20, 0.3, 0.2, DRY], [3.2, -2.6, 20, 0.3, 0.2, DRY]], 27); clump([[-2.8, -0.6, 22, 0.34, 0.2, DRY], [-2.9, 1.4, 20, 0.3, 0.2, GRASS], [-2.7, -3.2, 20, 0.3, 0.2, DRY]], 31);
    /** boulder: stacked voxel discs, lighter on top */
    const rock = (K, cx, cz, rx, ry, rz, g, sd) => { const ny = Math.max(1, Math.round(ry / g)), y0 = hgt(cx, cz);
      for (let iy = 0; iy < ny; iy++) { const q = (iy + 0.4) / ny, s = Math.sqrt(1 - (q * 0.78) ** 2), nx = Math.ceil(rx / g), nz = Math.ceil(rz / g);
        for (let ix = -nx; ix <= nx; ix++) for (let iz = -nz; iz <= nz; iz++) { const x = ix * g, z = iz * g, e = Math.hypot(x / (rx * s), z / (rz * s)); if (e > 1 + 0.12 * (hh(sd + ix * 7 + iz * 3 + iy) - 0.5) || (iy < ny - 1 && e < 0.45)) continue; const j = hh(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
          K.add(mixHex(pick(STONE, j), '#6b5c48', 0.34 * (1 - q)), cx + x, y0 + iy * ry / ny - (iy ? 0 : 0.05), cz + z, g, ry / ny + (iy ? 0 : 0.05) + (iy === ny - 1 ? 0.014 * (j - 0.5) : 0), g); } } };
    for (const [x, z, rx, ry, rz] of [[2.35, 0.1, 0.26, 0.2, 0.2], [2.7, 0.42, 0.14, 0.11, 0.12], [-2.35, -0.95, 0.3, 0.26, 0.24], [-2.75, -0.6, 0.15, 0.12, 0.13], [1.95, -2.75, 0.34, 0.3, 0.26], [2.5, -3.1, 0.2, 0.16, 0.18], [1.1, 4.0, 0.26, 0.2, 0.2], [1.5, 4.3, 0.14, 0.1, 0.12], [3.8, -1.5, 0.5, 0.42, 0.36], [4.2, 1.6, 0.42, 0.34, 0.34], [-4.3, 1.4, 0.4, 0.32, 0.3], [5.4, -5.4, 0.7, 0.6, 0.5], [2.6, -7.2, 0.5, 0.42, 0.4], [7.2, -9, 0.9, 0.7, 0.6], [4.6, -12, 0.8, 0.6, 0.6], [-6.2, -6, 0.5, 0.4, 0.4]]) rock(V, x, z, rx, ry, rz, rx > 0.45 ? 0.14 : rx > 0.22 ? 0.075 : 0.05, x * 7.7 + z);
    for (const [dx, z, s] of [[-3.1, -27, 0.5], [3.2, -30, 0.6], [-3.3, -35, 0.5]]) rock(FAR, roadX(z) + dx, z, s, s * 0.8, s * 0.8, 0.16, dx * 3 + z);

    // ---- dry-stone walls: random stones in four courses along a polyline; H(u) 0..1 = how much of the height stands at u
    const wall = (pts, H, sd, K = V, u = 1) => { for (let p = 0; p < pts.length - 1; p++) { const [x0, z0] = pts[p], [x1, z1] = pts[p + 1], L = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) < Math.abs(z1 - z0), s = sd + p * 13;
      for (let r = 0; r < 4; r++) for (let a = 0.1 * hh(sd + p * 5 + r * 3.3), i = 0; a < L; i++) { const w = (0.13 + 0.15 * hh(s + r * 7.1 + i * 2.3)) * u, v = Math.min(1, (a + w / 2) / L); a += w; if ((r + 0.4) / 4 > H((p + v) / (pts.length - 1))) continue;
        const x = lerp(x0, x1, v), z = lerp(z0, z1, v), j = hh(s + r * 11.3 + i * 5.7), th = (r === 3 ? 0.3 : 0.25 + 0.05 * j) * u;
        K.add(j < 0.22 ? pick(STONED, j * 4) : pick(STONE, hh(s + i * 3.1 + r)), x + (along ? 0.03 * (j - 0.5) : 0), hgt(x, z) + r * 0.108 * u - 0.03, z + (along ? 0 : 0.03 * (j - 0.5)), along ? th : w - 0.012, (0.104 + 0.02 * j) * u, along ? w - 0.012 : th); } } };
    const side = (s, z0, z1, off, step = 1.5) => { const o = []; for (let z = z0; z > z1 - 1e-6; z -= step) o.push([roadX(z) + s * (roadW(z) + off), z]); return o; };
    const full = () => 1, gap = (c, w) => (u) => 1 - 0.95 * Math.exp(-(((u - c) / w) ** 2)), falls = (u) => ss(0, 0.12, u) * ss(1, 0.96, u) + 0.1;
    const near = (c, w) => (u) => Math.min(gap(c, w)(u), 0.3 + 14 * u); wall(side(-1, -2.6, -12.4, 0.55), near(0.62, 0.05), 1); wall(side(1, -3.4, -12.6, 0.6), near(0.35, 0.07), 2); wall(side(-1, -13, -25, 0.6), full, 3); wall(side(1, -13, -25, 0.6), gap(0.5, 0.04), 4);
    wall(side(-1, -26, -40, 0.5, 2), full, 5, FAR, 1.7); wall(side(1, -26, -40, 0.5, 2), full, 6, FAR, 1.7); wall(side(-1, 12.5, 3.4, 0.75), falls, 7);
    wall([[2.1, -3.3], [4.2, -4.0], [6.6, -4.2], [9.5, -5.2], [13, -5.6]], falls, 8); wall([[-3.3, -2.6], [-5, -2.2], [-8, -2.6], [-12, -2.4]], falls, 9);
    for (const [ex, ez] of [side(-1, -2.6, -4, 0.55)[0], side(1, -3.4, -5, 0.6)[0], [2.1, -3.3], [-3.3, -2.6]]) for (let i = 0; i < 12; i++) { const s = 0.07 + 0.09 * hh(i * 3.7 + ex), x = ex + 0.75 * (hh(i * 2.9 + ez) - 0.5), z = ez + 0.1 + 0.6 * (hh(i * 5.1 + ex) - 0.4); V.add(pick(i % 4 ? STONE : STONED, hh(i * 1.3 + ez)), x, hgt(x, z) - 0.02, z, s * 1.4, s * (0.8 + (i % 3 === 0 ? 0.7 : 0)), s * 1.1); }   // tumbled wall ends
    for (let i = 0; i < 18; i++) { const s = 0.07 + 0.08 * hh(i * 3.1), z = -5.6 - 1.6 * hh(i * 4.9), x = roadX(z) + roadW(z) + 0.35 + 0.6 * hh(i * 2.3); V.add(pick(STONE, hh(i * 1.7)), x, hgt(x, z) - 0.01, z, s * 1.3, s * 0.8, s); }   // fallen stones
    for (let t = 0; t < 7; t++) for (let z = -20; z < 6; z += 0.36) { const x = roadX(z) - 3.6 - 1.5 * t + 0.3 * Math.sin(z * 0.6), h = hgt(x - 0.3, z), b = hgt(x + 0.3, z); if (h - b > 0.08) V.add(pick(hh(z * 3 + t) < 0.3 ? STONED : STONE, hh(z * 5 + t * 3)), x - 0.06, b - 0.1, z, 0.22, h - b + 0.13 + 0.03 * hh(z + t), 0.35); }   // terrace edges

    // ---- trees: a few olives near (none in the way of the two far cameras), cypresses, then small ones toward the city
    const olive = (x, z, s, sd, g = 0.15) => {
      const gr = new THREE.Group(); gr.position.set(x, G + hgt(x, z) - 0.04, z); grp.add(gr); const K = kit(gr, 0, { E0: 0.32 }), H = 0.85 * s, G1 = g * s; kits.push(K);
      for (let i = 0; i < 9; i++) { const u = i / 8, w = (0.2 - 0.08 * u + (i === 0 ? 0.08 : 0)) * s; for (const q of [-1, 1]) K.add(pick(BARK, hh(sd + i * 3 + q)), (0.06 * q * (1 - u) + 0.07 * Math.sin(u * 4 + sd) + q * 0.14 * u * u) * s, u * H, 0.05 * Math.cos(u * 5 + sd) * s * q, w * 0.7, H / 8 + 0.01, w * 0.8); }
      [[-0.34, 1.2, 0.05, 0.46], [0.36, 1.25, -0.05, 0.48], [0.02, 1.52, 0.05, 0.5], [0.0, 1.12, 0.32, 0.36], [-0.1, 1.15, -0.3, 0.38]].forEach(([bx, by, bz, r], bi) => { const R = r * s, n = Math.ceil(R / G1);
        for (let ix = -n; ix <= n; ix++) for (let iy = -n; iy <= n; iy++) for (let iz = -n; iz <= n; iz++) { const e = Math.hypot(ix * G1, iy * G1 * 1.25, iz * G1) / R, j = hh(sd + bi * 31 + ix * 5.1 + iy * 9.7 + iz * 13.3); if (e > 1 || e < 0.52 || j < 0.24) continue;
          const up = clamp((iy / n + 1) / 2), q = G1 * (0.82 + 0.36 * j); K.add(up > 0.66 ? pick(['#a7b489', '#b5c098', '#93a474'], j) : up > 0.35 ? pick(OLIVE, j) : pick(['#5a6b44', '#4d5d3a', '#6a7c4e'], j), bx * s + ix * G1 + 0.03 * (j - 0.5), by * s + iy * G1, bz * s + iz * G1, q, q * 0.8, q); } });
      K.done(); sways.push([gr, sd, 0.35]);
    };
    for (const [x, z, s] of [[-4.6, -1.0, 1.05], [-6.4, -4.4, 1.15], [4.9, -2.6, 1.05]]) olive(x, z, s, x * 3.1 + z);
    for (const [x, z, s] of [[-8.8, -0.6, 1.2], [-9.2, -7.2, 1.3], [9.2, -8.4, 1.1], [-7.6, -12, 1.3], [6.4, 2.6, 1.1], [-7.6, 4.6, 1.2]]) olive(x, z, s, x * 1.7 + z, 0.24);
    const cypress = (K, x, z, h, sd) => { const y = hgt(x, z), n = Math.round(h / 0.2); K.add(BARK[1], x, y - 0.05, z, 0.12, 0.35, 0.12);
      for (let i = 0; i < n; i++) { const u = i / n, r = h * 0.115 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u) ** 0.8) + 0.04; for (let a = 0; a < 5; a++) { const b = a * 1.257 + i * 0.7 + sd; K.add(pick(CYP, hh(sd + i * 3 + a * 7)), x + Math.sin(b) * r * 0.55, y + 0.25 + u * (h - 0.25), z + Math.cos(b) * r * 0.55, r * 1.05, 0.24, r * 1.05); } } };
    for (const [x, z, h] of [[-5.4, -10, 2.9], [-6.3, -10.8, 2.4], [3.6, -10.5, 2.4], [12.6, -11.4, 3], [13.6, -12.2, 2.5], [-11.5, -4, 3.2]]) cypress(V, x, z, h, x + z);
    for (const s of [-1, 1]) for (const z of [-33, -36.5, -40]) cypress(FAR, -4.4 + s * 3.75, z, 1.9 + 0.4 * hh(z + s), z * s);
    const tuft = (x, z, s, i) => { const y = hgt(x, z); FAR.add(BARK[1], x, y - 0.1, z, 0.2 * s, 0.8 * s, 0.2 * s); for (let k = 0; k < 6; k++) FAR.add(pick(OLIVE, hh(i * 3 + k)), x + (hh(i + k * 3) - 0.5) * s, y + (0.5 + 0.17 * k) * s, z + (hh(i * 2 + k * 5) - 0.5) * s, s * (1.3 - 0.14 * k), 0.4 * s, s * (1.2 - 0.12 * k)); };
    for (let i = 0; i < 110; i++) { const x = -46 + 92 * hh(i * 2.3), z = -42 + 32 * hh(i * 4.1), d = x - roadX(z); if (Math.abs(d) < 5 + 0.08 * -z || Math.hypot(x, z) < 15) continue; if (hh(i * 9.1) < 0.2) cypress(FAR, x, z, 2 + hh(i), i); else tuft(x, z, 0.8 + 0.5 * hh(i * 7.3), i); }

    // ---- the city: a wall along the ridge with towers, flat-roofed houses behind it, the Temple clear above everything
    const CREAM = ['#e3d2ae|#c9b3b2', '#d8c59d|#bda5a6', '#ecdec0|#d8c2bc', '#cfba90|#b39a9c'], WIN = '#6a5846|#5c4a58', TX = S.temple.at[0], TZ = S.temple.at[2], cityZ = (x) => -45 - 0.004 * (x - TX) ** 2 + 0.5 * Math.sin(x * 0.4);
    for (let x = -46, i = 0; x < 42; x += 0.62, i++) { if (Math.abs(x - TX) < 4.1) continue; const z = cityZ(x), y = hgt(x, z), tw = i % 11 === 5, h = tw ? 2.5 : 1.75;
      for (let r = 0; r * 0.35 < h; r++) FAR.add(pick(CREAM, hh(i * 3.1 + r * 5.3)), x, y - 0.4 + r * 0.35, z + (tw ? 0.25 : 0), tw ? 1.3 : 0.63, 0.36, tw ? 1.3 : 0.6);
      if (tw) { for (const q of [-0.45, 0, 0.45]) FAR.add(CREAM[2], x + q, y + h - 0.3, z + 0.25, 0.26, 0.3, 1.2); FAR.add(WIN, x, y + 1.3, z + 0.91, 0.2, 0.42, 0.04); } else if (i % 2) FAR.add(CREAM[2], x, y + h - 0.32, z, 0.34, 0.24, 0.55); }
    for (let i = 0; i < 130; i++) { const x = -44 + 84 * hh(i * 3.7), z = cityZ(x) - 1.6 - 9 * hh(i * 5.1); if (Math.abs(x - TX) < 5.2) continue; const w = 1.2 + 1.1 * hh(i * 1.3), y = hgt(x, z), h = 1.2 + 1.3 * hh(i * 2.9);
      FAR.add(pick(CREAM, hh(i * 6.1)), x, y - 0.5, z, w, h + 0.5, w * 0.9); FAR.add(pick(CREAM, hh(i * 2.2)), x, y + h, z, w * 1.05, 0.12, w * 0.95); if (hh(i * 8.1) < 0.35) FAR.add(pick(CREAM, hh(i * 9)), x - w * 0.2, y + h + 0.1, z, w * 0.5, 0.5, w * 0.5);
      for (const q of [-0.25, 0.25]) if (hh(i * 3 + q * 11) < 0.8) FAR.add(WIN, x + q * w, y + h - 0.6, z + w * 0.46, 0.16, 0.3, 0.03); }
    temple(T, TG, TX, S.temple.at[1] - G0, TZ);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) T.add(pick(WHITE, hh(i + s)), TX + s * (3.95 + 0.7 * i), YB - 0.4, TZ - 0.6, 0.7, 2.5, 0.8); TG.add(GOLD[0], TX + s * 4.65, YB + 2.1, TZ - 0.6, 2.1, 0.1, 0.9); }   // white precinct wall joining the city wall

    // ---- distant ridges: same apparent skyline behind the tree (far shot) and behind the Temple
    const ridgeH = (a) => 3.2 + 3.5 * ss(0.16, -0.02, a) - 0.9 * ss(-0.18, -0.5, a);
    for (const R of [{ r: 64, d: 0, T: ['#b9b490|#9d94a8', '#aeab88|#948ca2', '#c4be9b|#a79db0'] }, { r: 74, d: 1.3, T: ['#b8c2bc|#b3a8c4', '#aebab6|#aaa0be', '#c2cac2|#beb2ca'] }])
      for (let a = -1.3; a < 1.3; a += 1.05 / R.r) { const h = Math.max(0.4, Math.round((ridgeH(a) + R.d + 0.5 * Math.sin(a * 13 + R.r) + 0.25 * Math.sin(a * 37)) / 0.25) * 0.25); FAR.add(pick(R.T, hh(a * 77.7 + R.r)), Math.sin(a) * R.r, -1, -Math.cos(a) * R.r, 1.8, h + 1, 1.8); }
    const rt = radial(canvasTex), glow = (hex, p, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, s, 1); grp.add(m); return m; };
    const sk = sky(grp, G, canvasTex, { low: LOW, day: DAY, clouds: [[-63, 15, 1.2], [-46, 22, 1.1], [-34, 13, 0.9], [-17, 19.5, 0.9], [-9.5, 17.2, 0.6], [3.4, 21.5, 0.75], [2, 29, 1.2], [13, 15, 0.8], [22, 21, 1.1], [32, 13.4, 0.9], [43, 18, 1.1], [57, 21, 1.2], [-6, 33, 1.3], [-28, 31, 1.3], [27, 32, 1.2]] });
    const halo = glow('#ffb84e', [TX, YB + 3.9, TZ - 6], 26, 0), core = glow('#ffc460', [TX, YB + 3.4, TZ + 3.2], 11, 0); halo.renderOrder = -2;
    const spk = Array.from({ length: 9 }, (_, i) => { const m = glow('#fff2c8', [TX + (i < 6 ? -2.5 + i : (i - 7) * 1.6), YB + (i < 6 ? 7.1 : i === 7 ? 4.5 : 5.2), TZ + 1.2], 1.1, 0); m.renderOrder = 3; return m; });
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const hz = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 9, 48, 1, true, Math.PI - 1.5, 3), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: 0.4, side: THREE.DoubleSide })); hz.position.y = G + 3; hz.renderOrder = 1; grp.add(hz);
    for (const K of [V, FAR, T, TG]) K.done();
    const fly = flock(grp, G, '#5a5048', [[-9, 10, -32, 0.8, 0.4], [-7.4, 10.8, -33, 0.7, 1.9], [6, 9.5, -30, 0.8, 3.3]]), motes = dust(grp, G, 46, 6);

    // ---- light: host sun (front left by day, low front right in the morning) plus soft key, rim and fill
    const key = light('#fff0d4', -5, 8, 5), low = light('#ffc890', 6, 2.6, 7), rim = light('#cfd8ff', -4, 4.5, -7), fill = light('#dfe8f4', 1, 4.5, 6);
    const COOL = new THREE.Color(0.8, 0.84, 0.88), WARM = new THREE.Color(1.0, 0.84, 0.6), ONE = new THREE.Color(1, 1, 1), FART = new THREE.Color(0.8, 0.84, 0.94);
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1), sh = clamp(M.shine ?? 0.6 * (1 - k));
      for (const K of kits) K.look(k, K === FAR ? FART : COOL, K === FAR ? 1 : lerp(0.85, 1, k)); T.look(k, WARM, 1, sh); TG.look(k, ONE, 1, sh); sk.CL.look(k, ONE); sk.domeA.material.opacity = k;
      key.intensity = lerp(5, 30, k) * k2; low.intensity = lerp(34, 3, k) * k2; rim.intensity = lerp(16, 5, k) * k2; fill.intensity = lerp(9, 12, k) * k2; fill.color.set('#cdd6f2').lerp(_c.set('#e6ecf2'), k);
      hz.material.color.set(M.fog ?? '#e4e2d0'); hz.material.opacity = 0.4 * (1 + 0.06 * Math.sin(t * 0.35));
      halo.material.opacity = 0.6 * sh * (1 + 0.05 * Math.sin(t * 1.1)); core.material.opacity = 0.14 * sh;
      spk.forEach((m, i) => { const a = Math.max(0, Math.sin(t * (1.1 + 0.3 * hh(i)) + i * 1.9)) ** 3, s = 0.6 + 1.1 * a; m.material.opacity = (0.25 + 0.75 * a) * sh; m.scale.set(s, s, 1); });
      for (const [g, sd, a] of sways) g.rotation.z = a * (0.03 * Math.sin(t * 1.1 + sd) + 0.012 * Math.sin(t * 2.7 + sd * 2)); fly(t); motes(t, lerp(0.42, 0.28, k));
    } };
  }

  // ============================================================ the outer court =======================================================
  function makeTempleCourt(grp) {
    const { G, canvasTex, light } = tools(grp), S = COURT, V = kit(grp, G, { E0: 0.26 }), Q = kit(grp, G, { E0: 0.42 }), D = kit(grp, G, { E0: 0.16 }), L = kit(grp, G, { basic: true }), CX = S.colX;
    const PAVE = ['#c9b891', '#bfac84', '#d2c29e', '#b5a179', '#c5b38b', '#cdbd98'], BAND = ['#a3855c', '#997b53', '#ad9067'], WICK = ['#a87c46', '#97703e', '#b88a52'], CLOTHS = [['#b4453a', '#f0e4c8'], ['#3f7f86', '#efe3c6'], ['#c98a2e', '#f3e8cf'], ['#7c3a86', '#ecdfc4']];
    // ---- paving: running bond slabs, two darker bands framing the open floor, straw, grain and feathers by the stalls
    for (let z = -2.75, r = 0; z < 9; z += 0.44, r++) for (let x = -4.8 - (r % 2) * 0.22; x < 4.8; x += 0.44) V.add(Math.abs(Math.abs(x + 0.22) - 1.76) < 0.23 || r % 6 === 3 ? pick(BAND, hh(x * 3 + r)) : pick(PAVE, hh(x * 2.3 + r * 7.1)), x + 0.22, -0.2, z + 0.22, 0.43, 0.2 + 0.008 * hh(x * 5.1 + r * 3.3), 0.43);
    V.add('#8d7c5e', 0, -0.25, 2, 12, 0.22, 14);
    for (let i = 0; i < 760; i++) { const x = (i % 2 ? 1 : -1) * (i % 5 ? 0.7 + 1.9 * Math.sqrt(hh(i * 1.7)) : 1.2 * hh(i * 1.7)), z = -2.5 + 7 * hh(i * 2.9), q = hh(i) < 0.5; V.add(pick(['#d9b860', '#c9a54e', '#e6cb7e', '#b8934a'], hh(i * 3.3)), x, 0.006, z, q ? 0.07 : 0.014, 0.008, q ? 0.014 : 0.07); }
    for (let i = 0; i < 26; i++) V.add('#fbf8ef', (hh(i * 4.1) - 0.5) * 4.4, 0.008, -2.3 + 4 * hh(i * 5.3), 0.05, 0.008, 0.022);
    temple(V, Q, 0, 0, -5.6, { bw: 0.42, bh: 0.26, sw: 2.2, wing: 6.2, wingH: 4.3, sd: 5 });

    // ---- colonnades: white columns with gold capitals, cedar roof, shaded back wall; the left one has the gate arch
    const gz = S.gateZ, gx = -CX - 1.34;
    for (const s of [-1, 1]) {
      for (const z of [-4.35, -2.95, ...(s > 0 ? [-1.05] : []), 0.35, 1.75, 3.15, 4.55, 5.95, 7.35]) {
        V.add(WHITE[1], s * CX, 0, z, 0.46, 0.12, 0.46); V.add(WHITE[2], s * CX, 0.12, z, 0.38, 0.08, 0.38);
        for (let j = 0; j < 8; j++) { const y = 0.2 + j * 0.27; V.add(pick(WHITE, hh(s * 3 + z * 5 + j)), s * CX, y, z, 0.3, 0.271, 0.21); V.add(pick(WHITE, hh(s * 7 + z * 3 + j)), s * CX, y, z, 0.21, 0.27, 0.3); }
        Q.add(GOLD[0], s * CX, 2.36, z, 0.36, 0.07, 0.36); V.add(WHITE[2], s * CX, 2.43, z, 0.44, 0.12, 0.44);
      }
      for (let z = -4.9; z < 8.4; z += 0.5) { V.add(pick(WHITE, hh(z * 3 + s)), s * CX, 2.55, z, 0.4, 0.32, 0.5); V.add(pick(WHSH, hh(z * 5 + s)), s * (CX + 0.75), 2.93, z, 2.0, 0.1, 0.5); if (Math.round(z * 2) % 2 === 0) D.add(WOOD[3], s * (CX + 0.75), 2.72, z, 1.7, 0.16, 0.14); }
      Q.add(GOLD[1], s * (CX - 0.205), 2.66, 1.75, 0.02, 0.08, 13.3); Q.add(GOLD[0], s * (CX - 0.02), 2.87, 1.75, 0.5, 0.06, 13.4); for (let z = -4.8, i = 0; z < 8.3; z += 0.34, i++) if (i % 2) V.add(WHITE[i % 3], s * (CX - 0.05), 3.03, z, 0.26, 0.2, 0.34);
      for (let y = 0, r = 0; y < 2.9; y += 0.29, r++) for (let z = -5 - (r % 2) * 0.24; z < 8.4; z += 0.48) { const c = z + 0.24; if (s < 0 && Math.abs(c - gz) < (y < 1.5 ? 0.72 : Math.sqrt(Math.max(0, 0.5184 - (y + 0.145 - 1.5) ** 2)))) continue;
        D.add(pick(['#cdbb98', '#c2af8a', '#d6c6a6', '#b7a47f'], hh(c * 3.7 + r * 1.9 + s)), s * (CX + 1.5 + 0.02 * hh(c + r)), y, c, 0.3, 0.29, 0.478); }
      D.add('#a89878', s * (CX + 0.85), -0.1, 1.75, 1.5, 0.115, 13.4);
    }
    // the gate: gold-trimmed arch, a sunlit street wall and a strip of sky behind it
    for (const q of [-1, 1]) { for (let j = 0; j < 6; j++) V.add(WHITE[j % 3], gx - 0.1, j * 0.25, gz + q * 0.82, 0.5 + 0.02 * (j % 2), 0.25, 0.36); Q.add(GOLD[0], gx - 0.1, 1.42, gz + q * 0.82, 0.56, 0.08, 0.42); }
    for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18, y = 1.44 + Math.sin(a) * 0.82, z = gz + Math.cos(a) * 0.82; V.add(WHITE[i % 3], gx - 0.1, y, z, 0.5 + 0.02 * (i % 2), 0.2, 0.2); V.add(WHITE[(i + 1) % 3], gx - 0.1, 1.46 + Math.sin(a) * 0.96, gz + Math.cos(a) * 0.96, 0.46 + 0.02 * (i % 2), 0.2, 0.2); if (i % 2 === 0) Q.add(GOLD[1], gx + 0.16, y + 0.06, z, 0.05, 0.09, 0.09); }
    for (let y = 0; y < 2.6; y += 0.26) for (let z = gz - 1.6; z < gz + 1.6; z += 0.4) L.add(y > 1.55 ? pick(['#a8d2ea', '#9fcbe6'], hh(z + y)) : pick(['#f0dfb8', '#e6d3a8', '#f6e8c8'], hh(z * 3 + y * 7)), -CX - 2.9, y, z, 0.2, 0.262, 0.402);
    for (let x = 0; x < 4; x++) for (let z = 0; z < 5; z++) L.add(pick(['#eddcb6', '#e4d1a6'], hh(x * 3 + z * 7)), -CX - 1.75 - x * 0.35, -0.1, gz - 0.9 + z * 0.45, 0.35, 0.11, 0.45);

    // ---- the selling: crates, wicker dove cages with doves, jars, baskets, striped awnings on poles
    const crate = (x, y, z, s, sd) => { const h = 0.26 * s, w = 0.34 * s; V.add(WOOD[3], x, y + 0.01, z, w - 0.03, h - 0.02, w - 0.03); for (let i = 0; i < 3; i++) V.add(pick(WOOD, hh(sd + i)), x, y + i * h / 3 + 0.006, z, w, h / 3 - 0.014, w); for (const q of [-1, 1]) for (const r of [-1, 1]) V.add(WOOD[0], x + q * w * 0.46, y, z + r * w * 0.46, 0.035, h, 0.035); return y + h; };
    const dove = (x, y, z, s, dir, T = '#fbfaf4') => { V.add(T, x, y + 0.03 * s, z, 0.13 * s, 0.075 * s, 0.075 * s); V.add(T, x + dir * 0.055 * s, y + 0.085 * s, z, 0.06 * s, 0.06 * s, 0.055 * s); V.add('#e2ddd0', x - dir * 0.085 * s, y + 0.05 * s, z, 0.07 * s, 0.03 * s, 0.05 * s); V.add('#d8d3c6', x - dir * 0.01 * s, y + 0.055 * s, z + 0.034 * s, 0.085 * s, 0.035 * s, 0.018 * s);
      V.add('#e0954a', x + dir * 0.095 * s, y + 0.1 * s, z, 0.026 * s, 0.018 * s, 0.02 * s); V.add('#241a18', x + dir * 0.066 * s, y + 0.112 * s, z + 0.027 * s, 0.013 * s, 0.013 * s, 0.006 * s); V.add('#d07a5a', x, y, z, 0.03 * s, 0.032 * s, 0.03 * s); };
    const cage = (x, y, z, s, sd, nd = 2) => { const w = 0.42 * s, h = 0.34 * s; V.add(WICK[1], x, y, z, w, 0.035, w * 0.8); V.add(WICK[0], x, y + h, z, w + 0.02, 0.035, w * 0.8 + 0.02); V.add(WICK[2], x, y + h + 0.035, z, w * 0.7, 0.025, w * 0.5); V.add(WICK[1], x, y + h + 0.06, z, 0.12, 0.04, 0.025);
      for (let i = 0; i <= 6; i++) for (const q of [-1, 1]) V.add(WICK[i % 3], x - w / 2 + i * w / 6, y, z + q * w * 0.4, 0.013, h, 0.013); for (let i = 1; i < 5; i++) for (const q of [-1, 1]) V.add(WICK[i % 3], x + q * w / 2, y, z - w * 0.4 + i * w * 0.16, 0.013, h, 0.013); for (const q of [-1, 1]) V.add(WICK[0], x, y + h * 0.52, z + q * w * 0.4, w, 0.013, 0.016);
      for (let i = 0; i < nd; i++) dove(x + (i - (nd - 1) / 2) * 0.17 * s, y + 0.035, z + 0.05 * (i % 2 ? 1 : -1) * s, 0.95 * s, hh(sd + i) < 0.5 ? 1 : -1, i % 2 ? '#e6e8ea' : '#fbfaf4'); };
    const basket = (x, z, r0, rows, C, sd) => { for (let l = 0; l < rows; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = r0 + 0.01 * l; V.add(pick(WICK, hh(i + l * 5 + x)), x + Math.sin(a) * r, l * 0.042, z + Math.cos(a) * r, r0 * 0.58, 0.044, r0 * 0.58); } for (let i = 0; i < 16; i++) V.add(pick(C, hh(i * 3 + sd)), x + r0 * 1.2 * (hh(i + sd) - 0.5), rows * 0.042 - 0.02 + 0.03 * hh(i * 2), z + r0 * 1.2 * (hh(i * 5 + sd) - 0.5), 0.05, 0.05, 0.05); };
    const awning = (x0, x1, z0, z1, h, c) => { const n = Math.round((x1 - x0) / 0.15), w = (x1 - x0) / n; for (const x of [x0 + 0.04, x1 - 0.04]) for (const [z, h1] of [[z0, h + 0.22], [z1, h]]) { V.add(WOOD[3], x, 0, z, 0.05, h1, 0.05); V.add(WOOD[0], x, h1, z, 0.07, 0.05, 0.07); }
      for (let i = 0; i < n; i++) { const sag = 0.07 * Math.sin(Math.PI * (i + 0.5) / n); for (let j = 0; j < 6; j++) V.add(c[(i >> 1) % 2], x0 + (i + 0.5) * w, h + 0.2 - 0.22 * (j + 0.5) / 6 - sag, lerp(z0, z1, (j + 0.5) / 6), w + 0.002, 0.05, (z1 - z0) / 6 + 0.004); V.add(c[((i >> 1) + 1) % 2], x0 + (i + 0.5) * w, h - 0.13 - sag + 0.02 * (i % 2), z1 + 0.05, w, 0.13, 0.025); } };
    // right of the steps (in frame on mediums)
    awning(1.0, 2.65, -2.55, -1.65, 1.5, CLOTHS[0]); cage(1.3, crate(1.3, 0, -2.3, 1.15, 1), -2.3, 1.0, 3); cage(1.78, crate(1.78, crate(1.78, 0, -2.36, 1.1, 2), -2.36, 1.0, 7), -2.36, 0.95, 5); crate(2.25, crate(2.25, 0, -2.25, 1.2, 4), -2.25, 1.0, 6); jar(V, 2.22, 0.573, -2.25, 0.8, CLAY); basket(1.72, -1.85, 0.12, 4, ['#e6cb7e', '#d9b860'], 4);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) V.add(j === 2 ? '#d8a94a' : pick(['#2f6f78', '#37808a', '#296068'], hh(i * 3 + j)), 2.1 + i * 0.04, 0.5 - j * 0.07, -2.25 + 0.215 + 0.006 * Math.sin(i * 1.3), 0.042, 0.072, 0.014);   // cloth over the crates
    // left of the steps
    awning(-2.35, -1.02, -2.55, -1.72, 1.42, CLOTHS[1]); jar(V, -1.2, 0, -2.35, 1.45, CLAY); jar(V, -1.52, 0, -2.42, 1.25, CLAY2); jar(V, -1.34, 0, -2.02, 1.0, CLAY); cage(-1.98, crate(-1.98, 0, -2.36, 1.2, 9), -2.36, 1.0, 11); crate(-1.72, 0, -1.98, 0.8, 10);
    // further down both colonnades (wides, orbits)
    awning(1.62, 2.55, 0.65, 1.6, 1.5, CLOTHS[2]); cage(1.95, crate(1.95, 0, 0.85, 1.2, 12), 0.85, 1.05, 13, 3); cage(2.38, crate(2.38, crate(2.38, 0, 0.9, 1.1, 14), 0.9, 1.0, 15), 0.9, 0.9, 16); basket(1.95, 1.35, 0.14, 4, ['#7a8a3a', '#5c6a34', '#8f9c4a'], 17); jar(V, 2.36, 0, 1.36, 1.4, CLAY2);
    awning(-2.55, -1.62, 0.9, 1.9, 1.46, CLOTHS[3]); crate(-2.35, crate(-2.35, 0, 1.15, 1.2, 18), 1.15, 1.05, 19); jar(V, -2.35, 0.585, 1.15, 0.75, CLAY2); cage(-1.9, 0, 1.15, 1.1, 21); jar(V, -2.3, 0, 1.6, 1.2, CLAY);
    for (const [x, z, s] of [[2.35, -0.75, 1], [2.1, -0.6, 0.8], [-2.35, 2.9, 1.1], [-2.1, 3.1, 0.9], [2.3, 3.0, 1.1]]) jar(V, x, 0, z, 1.35 * s, hh(x + z) < 0.5 ? CLAY : CLAY2); crate(2.3, 0, 2.5, 1.2, 23); crate(-2.35, 0, 3.6, 1.2, 25);
    for (const [x, y, z, d] of [[-2.35, 5.68, -5.3, 1], [-0.4, 5.68, -5.2, -1], [0.1, 5.68, -5.25, 1], [1.9, 5.68, -5.3, -1], [3.35, 1.09, -5.2, -1], [0.55, 0.0, -2.3, -1], [-0.5, 0.0, -2.45, 1], [-1.15, 0.0, 2.5, 1], [0.95, 0.0, 2.9, -1], [1.2, 0.0, 2.7, 1]]) dove(x, y, z, y > 5 ? 1.5 : 0.95, d);   // loose doves
    const rt = radial(canvasTex), glow = (hex, p, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, s, 1); grp.add(m); return m; };
    const spk = [...[0, 1, 2, 3, 4].map((i) => [-2.2 + i * 1.1, 6.95]), [-0.95, 4.5], [0.95, 4.5], [-2.35, 5.15], [2.35, 5.15], [0, 5.6]].map(([x, y]) => glow('#fff0c4', [x, y, -5.0], 0.6, 0)), gateG = glow('#ffe6b0', [-CX - 1.6, 1.0, gz], 2.6, 0.35);
    const sk = sky(grp, G, canvasTex, { low: LOW, day: DAY, clouds: [[-40, 32, 1.2], [-22, 44, 1.1], [-8, 52, 1.2], [14, 48, 1.1], [26, 36, 1.2], [44, 30, 1.1]] });
    for (const K of [V, Q, D, L]) K.done();
    const fly = flock(grp, G, '#fbfaf4', [[-1.6, 4.3, -3.6, 0.55, 0.4], [1.5, 4.9, -3.8, 0.5, 2.6], [0.2, 5.6, -4, 0.5, 4.4]]), motes = dust(grp, G, 50, 5);
    const key = light('#fff0d4', -4, 7, 4), fill = light('#e6ecf2', 1.5, 3.6, 6), door = light('#ffd08a', 0, 3.2, -3.4), side = light('#ffe6c0', -2.2, 1.6, gz), COOL = new THREE.Color(0.8, 0.83, 0.98), ONE = new THREE.Color(1, 1, 1);
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1), sh = clamp(M.shine ?? 0); for (const K of [V, D]) K.look(k, COOL); Q.look(k, ONE, 1, sh); L.look(1, ONE); sk.CL.look(k, ONE); sk.domeA.material.opacity = k;
      key.intensity = lerp(8, 24, k) * k2; fill.intensity = 10 * k2; door.intensity = (3 + 8 * sh) * k2; side.intensity = 1.6 * k2; gateG.material.opacity = 0.3 + 0.03 * Math.sin(t * 0.8);
      spk.forEach((m, i) => { const a = Math.max(0, Math.sin(t * (1.1 + 0.3 * hh(i)) + i * 1.9)) ** 4, s = 0.35 + 0.6 * a; m.material.opacity = (0.12 + 0.6 * a) * (0.6 + 0.4 * sh); m.scale.set(s, s, 1); }); fly(t); motes(t, 0.3);
    } };
  }
  return { makeFigRoad, makeTempleCourt };
}
