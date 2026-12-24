// @reel gate-never-there
// set-needleroad.js: ROOMS.needleRoad (2026-12-22, gate-never-there, Mark 10:17-27). Copied from set-figtree.js figRoad and changed:
//   no Temple and no city wall; a small low limestone town far off at the road's end; HIS HOUSE, a tall gold sandcastle right of the road.
//   HERE (NEEDLE_ROAD.meet) = where the man slides to a stop. Flat clear ground x -2..1.6, z -2.4..1.6 for the needle, camel and painted gate.
//   The sandcastle's big arched window is an empty recess: the hourglass prop stands at NEEDLE_ROAD.window.pos.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter. Proof: reels/_gnt_road_proof.
export const GROUND = -0.8;
const G0 = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---- the road: centre line x(z), half width, height of the land on it (metres above GROUND)
const RX = [[16, 0.5], [6, 0.1], [1.5, -0.05], [-1.5, -0.3], [-5, -0.75], [-10, -1.5], [-17, -2.2], [-26, -2.5], [-36, -2.4], [-60, -2.4]];
/** road centre x at z */
export const roadX = (z) => {
  if (z >= RX[0][0]) return RX[0][1];
  let i = 0; while (i < RX.length - 2 && z < RX[i + 1][0]) i++;
  const [z1, x1] = RX[i], [z2, x2] = RX[i + 1], [z0, x0] = RX[i - 1] ?? RX[i], [z3, x3] = RX[i + 2] ?? RX[i + 1], u = clamp((z1 - z) / (z1 - z2)), L = z1 - z2;
  const m1 = (x2 - x0) / ((z0 - z2) || 1) * L, m2 = (x3 - x1) / ((z1 - z3) || 1) * L, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x1 + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * x2 + (u3 - u2) * m2;
};
export const roadW = (z) => lerp(0.95, 1.7, ss(-10, -36, z));
const YB = 2.5, rise = (z) => { const u = Math.max(0, -z - 7.5); return (u < 4 ? u * u / 8 : u - 2) * YB / 34.5; };
/** world y of the ground on the road at z (actors walking up the road past z -7.5: pos [roadX(z), roadY(z), z]) */
export const roadY = (z) => G0 + rise(Math.max(z, -44));

const HX = 1.8, HZ = -4.55, TX = -2.4, on = (x, z) => [x, G0, z], rd = (z) => [roadX(z), roadY(z), z];
/** Stage-local chibi metres (SPOTS_FJ.needleRoad). Standing chibi ~1.05 m.
 *  meet = HERE, where he slides to a stop; jesus = Jesus facing him (screen left at az 0). runFrom = where a sprint starts (runs to meet).
 *  walk = walking away: up the road and in at his door. walkFar = further, up the road toward the town (tiny figure).
 *  needle = the needle's foot in the road; poor = the poor man at the right-hand roadside.
 *  house = { at: front face centre at the ground, h, w, door, trickle: spots for sandTrickle on the crenel edges }. window = sill floor centre of the empty arched recess (hourglass), opening w x h, depth.
 *  town = the town's centre. */
export const NEEDLE_ROAD = {
  meet: on(0, 0), jesus: on(-0.72, 0.1), runFrom: on(1.5, 2.6),
  needle: on(-0.3, -1.6), poor: on(1.15, -1.3),
  walk: [on(0, 0), on(-0.2, -1.4), on(-0.25, -2.6), on(0.35, -3.3), on(1.3, -3.6), on(HX, HZ + 0.6), on(HX, HZ + 0.05)],
  walkFar: [0, -3, -7, -12, -18, -26, -34].map((z) => (z ? rd(z) : on(0, 0))),
  house: { at: on(HX, HZ), h: 4.65, w: 3.3, door: on(HX, HZ + 0.05), trickle: [[HX - 0.5, G0 + 2.72, HZ + 0.02], [HX + 0.66, G0 + 2.72, HZ + 0.02], [HX - 1.25, G0 + 2.0, HZ + 0.3], [HX + 1.3, G0 + 2.6, HZ + 0.26]] },
  window: { pos: [HX, G0 + 1.5, HZ - 0.17], w: 0.5, h: 0.75, depth: 0.34 },
  town: [TX, roadY(-40), -40],
};

export const NEEDLE_ROAD_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'needleRoad' };
/** key 1 = day .. 0 = low sun. dim 0..1 pulls the land down (roadLight payoff). moodMix drops dim: spread it on afterwards. */
export const NEEDLEROAD_MOODS = {
  roadDay:   { gain: '#fff8ea', lift: '#020200', sat: 1.14, exposure: 1.02, vig: 0.16, hour: 11.4, fjGain: '#fffdf8', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#e4e2d0', key: 1 },                // warm clear day
  roadLow:   { gain: '#ffe8c4', lift: '#060200', sat: 1.16, exposure: 1.0, vig: 0.26, hour: 18.6, fjGain: '#ffe9c8', fjExposure: 1.02, card: [1.0, 0.89, 0.74], fog: '#f4c690', key: 0.22 },            // late low sun for the walk away
  roadLight: { gain: '#f2e8f0', lift: '#04030a', sat: 1.06, exposure: 0.94, vig: 0.32, hour: 18.6, fjGain: '#f0e6f4', fjExposure: 0.96, card: [0.86, 0.8, 0.84], fog: '#b49c9c', key: 0.25, dim: 1 },   // the land hushed so the eye is brightest
};

export function needleroadSets({ THREE, tools, hh }) {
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
      look(k, tint, e = 1, shine = 0, mul = null) {
        for (const { m, a, b } of ms) {
          if (b) m.color.copy(b); else m.color.copy(a).multiply(tint);
          m.color.lerp(a, k); if (mul) m.color.multiply(mul); if (shine) m.color.lerp(_c.copy(m.color).multiply(GOLDC), 0.8 * shine);
          if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * (e + 0.75 * shine); }
        }
      },
    };
  }
  const radial = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), clamp(k)).getHexString()}`;
  const WOOD = ['#8a6340', '#7a5636', '#98704a', '#6b4a2e'], STONE = ['#d3c8ae', '#c6b99d', '#dfd5bd', '#b8ab8f', '#cdc1a5'], STONED = ['#a3977f', '#968a72', '#b0a48b'];
  /** clay jar from stacked discs, foot at (x, y, z) */
  const jar = (K, x, y, z, s, C) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => {
    K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s - 0.001, r * 2 * s); return yy + h * s; }, y);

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
  const LOW = [[0, '#2f5590'], [0.24, '#5276ae'], [0.34, '#8294bc'], [0.41, '#c4a6a8'], [0.452, '#eeb286'], [0.478, '#f9c67a'], [0.496, '#fdda96'], [0.51, '#c4a488'], [1, '#6a5a58']];

  // ============================================================ HIS HOUSE: a tall sandcastle ========================================
  // Front face of the keep at z = HZ, centre x = HX; widths 3 m over the towers, flag tip about 4.6 m.
  const DAMP = ['#a06a2a', '#ac742f', '#97622a'], MID = ['#c38834', '#cd933b', '#ba7f2f'], DRYS = ['#d89f3f', '#e0a946', '#cf953a'], TOPS = ['#e8b851', '#edc25c', '#e1ae48'], HOLE = ['#4e3115', '#452a12'];
  const SHELL = ['#fff6e8', '#f7e3d2', '#f2c9bc'], PEBS = ['#9a8a78', '#b9aa94', '#7d6c60', '#d8cbb4'];
  /** sand tone by height (m above ground): damp and dark at the foot, dry and pale at the top */
  const sand = (y, j) => { const u = y / 3.4 + 0.16 * (hh(j * 91.7) - 0.5); return pick(u < 0.11 ? DAMP : u < 0.4 ? MID : u < 0.82 ? DRYS : TOPS, hh(j * 47.3 + 1)); };
  /** round voxel layer (hollow shell unless solid) */
  function disc(K, cx, y, cz, r, h, g, sd, tone, solid = false) {
    const n = Math.ceil(r / g);
    for (let ix = -n; ix <= n; ix++) for (let iz = -n; iz <= n; iz++) { const e = Math.hypot(ix * g, iz * g); if (e > r + g * 0.2 || (!solid && e < r - g * 1.7)) continue; const j = hh(sd + ix * 5.1 + iz * 13.3 + y * 31);
      K.add(tone ?? sand(y, sd + ix * 5.1 + iz * 13.3 + y * 31), cx + ix * g, y, cz + iz * g, g * (0.97 + 0.08 * j), h + 0.002, g * (0.97 + 0.08 * j)); }
  }
  /** one upturned-bucket mould: tapered drum with two faint grooves and a proud rim at the bottom and top */
  function bucket(K, cx, y0, cz, r0, r1, h, sd) {
    const n = Math.round(h / 0.075), lh = h / n;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, rim = i < 2 ? 0.045 : i === n - 1 ? 0.04 : 0, groove = i === Math.round(n * 0.36) || i === Math.round(n * 0.66) ? -0.022 : 0;
      disc(K, cx, y0 + i * lh, cz, lerp(r0, r1, u) + rim + groove, lh, 0.062, sd, groove ? pick(MID, hh(sd + i)) : i === n - 1 ? pick(TOPS, hh(sd)) : null); }
    disc(K, cx, y0 + h - 0.04, cz, r1 - 0.04, 0.038, 0.09, sd + 3, pick(TOPS, hh(sd + 1)), true);
  }
  const crenels = (K, cx, y, cz, r, n, sd) => { for (let i = 0; i < n; i++) { const a = (i + 0.25) / n * 6.283, x = cx + Math.sin(a) * (r - 0.035), z = cz + Math.cos(a) * (r - 0.035); K.add(pick(TOPS, hh(sd + i)), x, y, z, 0.085, 0.1, 0.085); K.add(pick(DRYS, hh(sd + i * 3)), x, y + 0.1, z, 0.055, 0.025, 0.055); } };
  /** dripped-sand spire: stepped cone with a knobbly drip on the tip */
  const spire = (K, cx, y, cz, r, h, sd) => { const n = Math.ceil(h / 0.055); for (let i = 0; i < n; i++) { const u = i / n; disc(K, cx, y + i * h / n, cz, r * (1 - u) ** 1.15 + 0.022 + 0.012 * (i % 3 === 0), h / n, 0.042, sd + i, null, r * (1 - u) < 0.09); } K.add(TOPS[1], cx, y + h, cz, 0.06, 0.05, 0.06); K.add(TOPS[0], cx + 0.008, y + h + 0.045, cz, 0.038, 0.04, 0.038); };
  /** fan shell flat on a wall facing +z, hinge at the bottom */
  const shell = (K, x, y, z, s, sd) => { const T = pick(SHELL, hh(sd)); K.add(T, x, y, z, 0.035 * s, 0.022 * s, 0.03); for (let i = -3; i <= 3; i++) { const a = i * 0.36, L = 0.085 * s - 0.004 * s * Math.abs(i); for (let k = 1; k <= 3; k++) K.add(Math.abs(i) % 2 ? T : pick(SHELL, hh(sd + 5)), x + Math.sin(a) * L * k / 3, y + Math.cos(a) * L * k / 3, z + 0.004 * (Math.abs(i) % 2), 0.02 * s * (0.6 + 0.25 * k), 0.026 * s, 0.028); } };
  const slit = (K, x, y, z, w = 0.13, h = 0.2) => { K.add(HOLE[0], x, y, z, w, h, 0.05); K.add(HOLE[0], x, y + h, z, w * 0.62, w * 0.3, 0.05); K.add(TOPS[0], x, y - 0.045, z + 0.02, w + 0.08, 0.045, 0.07); for (const q of [-1, 1]) { K.add(MID[0], x + q * (w / 2 + 0.018), y, z + 0.005, 0.035, h, 0.06); K.add(TOPS[2], x + q * w * 0.33, y + h + w * 0.2, z + 0.008, 0.05, 0.04, 0.06); } K.add(TOPS[1], x, y + h + w * 0.3, z + 0.008, 0.07, 0.04, 0.06); };
  const FLAGS = [[HX, 4.3, HZ - 0.45, 1.15], [HX - 1.12, 2.66, HZ + 0.02, 0.85], [HX + 1.12, 3.4, HZ + 0.02, 0.95], [HX - 0.62, 3.5, HZ - 0.12, 0.6], [HX + 0.62, 3.5, HZ - 0.12, 0.6]];
  function castleFlags(grp, G) {
    const wood = new THREE.MeshLambertMaterial({ color: '#6b4a2e', emissive: '#3a2818', fog: false }), pur = new THREE.MeshLambertMaterial({ color: '#8a3fc0', emissive: '#5c2390', fog: false });
    const fl = FLAGS.map(([x, y, z, s], i) => { const p = new THREE.Mesh(geo, wood); p.scale.set(0.022, 0.34 * s, 0.022); p.position.set(x, G + y + 0.15 * s, z); grp.add(p);
      const g = new THREE.Group(); g.position.set(x, G + y + 0.32 * s, z); grp.add(g); const parts = [0, 1, 2, 3, 4].map((k) => { const m = new THREE.Mesh(geo, pur); m.scale.set(0.058 * s, (0.17 - 0.032 * k) * s, 0.02); g.add(m); return m; });
      return { parts, s, i }; });
    return (t) => { for (const f of fl) f.parts.forEach((m, k) => m.position.set((0.04 + 0.056 * k) * f.s, -0.008 * k * f.s, 0.022 * f.s * k / 2 * Math.sin(t * 6 - k * 1.1 + f.i * 2))); };
  }
  function buildCastle(grp, G, K, kits) {
    const X = HX, Z = HZ, BASE = 0.14;
    // ---- the damp heap it stands on: ragged steps of sand, slumped toward the edges
    for (let x = -1.95; x <= 1.95; x += 0.08) for (let z = -1.55; z <= 0.9; z += 0.08) { const ex = Math.max(0, Math.abs(x) - 1.3), ez = Math.max(0, z - 0.34, -1.05 - z), e = Math.hypot(ex, ez) + 0.09 * (hh(x * 13 + z * 7) - 0.5) + 0.05 * Math.sin(x * 7 + z * 5);
      const h = Math.round((BASE - Math.max(0, e - 0.08) * 0.34) / 0.028) * 0.028; if (h > 0.01) K.add(pick(h > 0.12 ? MID : hh(x * 3 + z) < 0.5 ? DAMP : MID, hh(x * 5.3 + z * 9.1)), X + x, -0.05, Z + z, 0.082, h + 0.05, 0.082); }
    // ---- the keep: a block of sand with a crumbly face, the arched door and the big arched window left open
    const W = 0.8, TOP = 2.72, CH = 0.082, DOOR = [0.29, 0.74], WIN = [NEEDLE_ROAD.window.w / 2, 1.5, 2.0];
    const open = (x, y) => (Math.abs(x) < DOOR[0] && y < DOOR[1]) || Math.hypot(x, y - DOOR[1]) < DOOR[0] && y >= DOOR[1] || (Math.abs(x) < WIN[0] && y >= WIN[1] && y < WIN[2]) || (y >= WIN[2] && Math.hypot(x, y - WIN[2]) < WIN[0]);
    for (let y = BASE; y < TOP - 1e-6; y += CH) for (let x = -W; x < W - 1e-6; x += 0.064) { const cx = x + 0.032, j = hh(cx * 17.3 + y * 23.1); if (open(cx, y + CH / 2)) continue; K.add(sand(y, cx * 7 + y * 13), X + cx, y, Z - 0.2 + 0.011 * (j - 0.5), 0.065, CH + 0.002, 0.4); }
    K.add(MID[1], X, BASE, Z - 0.7, W * 2 - 0.02, TOP - BASE - 0.02, 0.56);
    for (let x = -W + 0.06; x < W; x += 0.19) { K.add(pick(TOPS, hh(x * 5)), X + x, TOP, Z - 0.07, 0.11, 0.12, 0.13); K.add(pick(DRYS, hh(x * 9)), X + x, TOP + 0.12, Z - 0.07, 0.075, 0.028, 0.09); }
    K.add(TOPS[0], X, TOP - 0.1, Z + 0.015, W * 2 + 0.04, 0.05, 0.06); K.add(TOPS[2], X, 1.19, Z + 0.012, W * 2, 0.045, 0.045);
    // window recess (the hourglass stands on its floor) and door recess
    K.add(HOLE[1], X, WIN[1], Z - 0.37, WIN[0] * 2, WIN[2] - WIN[1] + WIN[0], 0.04); K.add(MID[0], X, WIN[1] - 0.03, Z - 0.17, WIN[0] * 2, 0.03, 0.4);
    K.add(TOPS[1], X, WIN[1] - 0.09, Z + 0.03, WIN[0] * 2 + 0.2, 0.09, 0.11);
    for (const q of [-1, 1]) K.add(TOPS[0], X + q * (WIN[0] + 0.04), WIN[1], Z + 0.012, 0.07, WIN[2] - WIN[1], 0.06);
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; K.add(pick(TOPS, hh(i)), X - Math.cos(a) * (WIN[0] + 0.045), WIN[2] + Math.sin(a) * (WIN[0] + 0.045) - 0.035, Z + 0.015, 0.075, 0.07, 0.07); }
    K.add('#7a4a1e', X, BASE, Z - 0.24, DOOR[0] * 2, DOOR[1] - BASE, 0.06); for (let i = 0; i < 6; i++) { const a = -DOOR[0] + 0.05 + i * 0.096, hA = DOOR[1] + Math.sqrt(Math.max(0, DOOR[0] ** 2 - a * a)) - BASE; K.add(i % 2 ? '#7a4a1e' : '#6a3f19', X + a, BASE, Z - 0.21, 0.088, hA, 0.03); }
    for (const y of [0.34, 0.68]) K.add('#553214', X, y, Z - 0.19, DOOR[0] * 2 - 0.02, 0.04, 0.02); K.add(PEBS[2], X + 0.14, 0.5, Z - 0.175, 0.055, 0.055, 0.04);
    for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; shell(K, X - Math.cos(a) * (DOOR[0] + 0.06), DOOR[1] + Math.sin(a) * (DOOR[0] + 0.06) - 0.03, Z + 0.025, i === 5 ? 1.25 : 0.62, i * 3 + 1); }
    for (const q of [-1, 1]) for (let i = 0; i < 5; i++) K.add(pick(PEBS, hh(i * 3 + q)), X + q * (DOOR[0] + 0.05), BASE + 0.02 + i * 0.115, Z + 0.02, 0.07, 0.062, 0.05);
    for (let x = -W + 0.08, i = 0; x < W; x += 0.125, i++) { if (i % 3 === 1) shell(K, X + x, TOP - 0.24, Z + 0.025, 0.8, i * 7); else K.add(pick(PEBS, hh(i * 5.3)), X + x, TOP - 0.21, Z + 0.015, 0.06, 0.05, 0.04); }
    for (const s of [-1, 1]) { shell(K, X + s * 0.55, 1.75, Z + 0.025, 1.6, s + 4); shell(K, X + s * 0.57, 0.62, Z + 0.025, 1.2, s + 9); slit(K, X + s * 0.56, 2.08, Z + 0.005, 0.11, 0.17); }
    // ---- little corner turrets on the keep
    for (const s of [-1, 1]) { bucket(K, X + s * 0.62, TOP, Z - 0.14, 0.19, 0.16, 0.38, s * 3 + 40); spire(K, X + s * 0.62, TOP + 0.38, Z - 0.14, 0.15, 0.38, s * 5 + 41); }
    // ---- the great tower behind the gable
    bucket(K, X, TOP - 0.02, Z - 0.45, 0.45, 0.37, 0.86, 7); crenels(K, X, TOP + 0.84, Z - 0.45, 0.4, 12, 8); spire(K, X, TOP + 0.84, Z - 0.45, 0.31, 0.72, 9);
    slit(K, X, TOP + 0.34, Z - 0.45 + 0.41, 0.15, 0.2);
    // ---- the two front towers: stacked bucket moulds
    for (const [s, levels, sh] of [[-1, [[0.5, 0.39, 1.0], [0.36, 0.27, 0.9]], 0.55], [1, [[0.51, 0.4, 1.05], [0.39, 0.3, 0.9], [0.29, 0.22, 0.6]], 0.62]]) {
      const cx = X + s * 1.12, cz = Z + 0.02; let y = BASE;
      levels.forEach(([r0, r1, h], i) => { bucket(K, cx, y, cz, r0, r1, h, s * 11 + i * 19); slit(K, cx, y + h * 0.42, cz + (r0 + r1) / 2 - 0.012, i ? 0.11 : 0.14, i ? 0.17 : 0.2); y += h; if (i < levels.length - 1) for (let a = -4; a <= 4; a++) { const b = a * 0.34; K.add(pick(PEBS, hh(a + i * 7 + s)), cx + Math.sin(b) * (r1 + 0.012), y - 0.1, cz + Math.cos(b) * (r1 + 0.012), 0.045, 0.045, 0.045); } });
      const r = levels[levels.length - 1][1]; crenels(K, cx, y - 0.01, cz, r + 0.02, 9, s * 7); spire(K, cx, y - 0.01, cz, r * 0.72, sh, s * 13);
      shell(K, cx, BASE + 0.16, cz + 0.53, 1.4, s + 20);
    }
    // ---- loose sand: slumped cones against the foot, wet drips off the parapet, pale trickle streaks ending in little heaps
    const cone = (cx, cz, r, h, sd) => { const n = Math.ceil(h / 0.028); for (let i = 0; i < n; i++) disc(K, cx, BASE - 0.03 + i * h / n, cz, r * (1 - i / n) + 0.02, h / n, 0.045, sd + i, pick(i < n / 2 ? MID : DRYS, hh(sd + i * 3)), true); };
    cone(X - 0.57, Z + 0.1, 0.24, 0.17, 61); cone(X + 0.56, Z + 0.08, 0.2, 0.13, 62); cone(X - 1.6, Z + 0.22, 0.3, 0.22, 63); cone(X + 1.62, Z + 0.18, 0.27, 0.2, 64);
    for (let i = 0; i < 26; i++) { const x = -W + 0.04 + i * (W * 2 - 0.08) / 25, L = 1 + Math.floor(3.4 * hh(i * 8.3) ** 2); for (let k = 0; k < L; k++) K.add(pick(TOPS, hh(i + k)), X + x, TOP - 0.13 - k * 0.04, Z + 0.035 - k * 0.003, 0.05 - 0.007 * k, 0.045, 0.045 - 0.006 * k); }
    for (const [x, y0, y1, z] of [[-0.66, BASE, 1.45, 0], [0.47, BASE, 1.38, 0], [-1.3, BASE, 1.05, 0.52], [1.36, BASE, 1.0, 0.52]]) { for (let y = y0; y < y1; y += 0.04) K.add(TOPS[1], X + x + 0.012 * Math.sin(y * 17 + x), y, Z + z + 0.012 + (Math.abs(x) > 1 ? -0.05 * (y - y0) : 0), 0.022 + 0.02 * (1 - (y - y0) / (y1 - y0)), 0.042, 0.014); cone(X + x, Z + z + 0.07, 0.11, 0.09, Math.round(x * 50) + 90); }
    // ---- grain: tiny specks proud of the faces, so it reads as sand and not stone
    const speck = (x, y, z, i) => K.add(pick(i % 3 ? TOPS : DAMP, hh(i * 1.7)), x, y, z, 0.017, 0.015, 0.014);
    for (let i = 0; i < 800; i++) { const x = (hh(i * 2.31) - 0.5) * W * 2, y = BASE + hh(i * 4.17) * (TOP - BASE - 0.1); if (!open(x, y) && !open(x - 0.09, y) && !open(x + 0.09, y)) speck(X + x, y, Z + 0.006, i); }
    for (let i = 0; i < 900; i++) { const s = i % 2 ? 1 : -1, a = (hh(i * 3.13) - 0.5) * 2.6, y = BASE + hh(i * 5.71) * (s > 0 ? 2.4 : 1.8), r = y < 1.15 ? 0.47 : y < 2 ? 0.34 : 0.26; speck(X + s * 1.12 + Math.sin(a) * r, y, Z + 0.02 + Math.cos(a) * r, i); }
    // ---- sand slumped against the foot of the walls, shells, pebbles and fallen crumbs round it
    for (let i = 0; i < 260; i++) { const x = -1.6 + 3.2 * hh(i * 1.9), near = Math.abs(Math.abs(x) - 1.12) < 0.45, z = (near ? 0.5 : 0.03) + 0.1 * hh(i * 2.7), s = 0.035 + 0.06 * hh(i * 3.3); if (Math.abs(x) < 0.34) continue; K.add(pick(hh(i) < 0.5 ? DAMP : MID, hh(i * 5.1)), X + x, BASE - 0.02, Z + z, s * 1.3, s * 0.7, s); }
    for (let i = 0; i < 16; i++) { const x = -1.7 + 3.4 * (i + 0.5) / 16 + 0.08 * (hh(i) - 0.5); if (Math.abs(x) < 0.3) continue; shell(K, X + x, 0.04 + 0.04 * hh(i * 3), Z + 0.72 + 0.09 * hh(i * 7), 0.75 + 0.45 * hh(i * 2), i * 11); }
    for (let i = 0; i < 700; i++) { const a = hh(i * 2.17) * 6.283, q = 1 + 0.45 * hh(i * 4.39) ** 2, x = X + Math.sin(a) * 1.8 * q, z = Z - 0.32 + Math.cos(a) * 1.25 * q, s = 0.012 + 0.045 * hh(i * 6.71) ** 3; K.add(i % 17 === 0 ? pick(PEBS, hh(i)) : pick(i % 2 ? DRYS : MID, hh(i * 1.3)), x, -0.008, z, s * 1.2, s * 0.8 + 0.008, s); }
  }

  // ============================================================ the road ===========================================================
    function makeNeedleRoad(grp) {
    const { G, canvasTex, light } = tools(grp), S = NEEDLE_ROAD;
    const V = kit(grp, G, { E0: 0.3 }), FAR = kit(grp, G, { E0: 0.5, shadow: false }), H = kit(grp, G, { E0: 0.34 }), kits = [V, FAR];
    const DUST = ['#d3bb92', '#c9b188', '#dcc69f', '#bfa67e', '#d6bf98'], RUT = ['#ab9068', '#a0865f', '#b59a72'], EDGE = ['#bda778', '#b29b6a', '#a89464'], GRASS = ['#a9a65e', '#9a9a52', '#b9b06a', '#8a8c4a'], DRY = ['#d2bd7c', '#c4ac6a', '#dcca8c', '#b09c5a'], SOIL = ['#c9a677', '#be9a6a', '#d2b184', '#b58f60'], ROCKY = ['#cbbd9f', '#bfb092', '#d6c9ae'];
    const PEB = [...STONE, '#ebe2ce', '#ad9b7e', '#968570'], BARK = ['#7d6d5a', '#6e5f4e', '#8d7c68', '#5f5142'], OLIVE = ['#7f9160', '#93a474', '#6a7c4e', '#a7b489', '#5a6b44', '#87996a'], CYP = ['#3d5a34', '#34502d', '#48673c', '#2c4527'];

    // ---- land: flat at HERE and under the house, a steady climb to the town; terraces up on the left, open falling ground on the right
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
    const inHouse = (x, z, m) => Math.abs(x - HX) < 1.55 + m && z > HZ - 1.3 - m && z < HZ + 0.5 + m;
    const here = (x, z) => Math.abs(x) < 1.9 && z > -1.2 && z < 1.4;
    for (let i = 0; i < 70; i++) { const z = -9 + 19 * hh(i * 3.7), x = roadX(z) + (hh(i * 1.9) - 0.5) * 2.4, s = 0.06 + 0.1 * hh(i * 4.3); V.add(pick(STONE, hh(i * 6.1)), x, hgt(x, z) - 0.02, z, s * 1.3, 0.03 + 0.008 * hh(i), s); if (i % 3 === 0) V.add(pick(STONED, hh(i * 2.1)), x + s * 0.9, hgt(x, z) - 0.02, z + s * 0.4, s * 0.6, 0.028, s * 0.5); }
    for (let i = 0; i < 7000; i++) { const z = -9 + 18.6 * hh(i * 2.71), x = roadX(z) + (hh(i * 1.31) - 0.5) * 6.5, d = Math.abs(x - roadX(z)), dens = d > w0(x, z) - 0.15 ? 0.9 : rut(x, z) ? 0.14 : 0.3; if (hh(i * 3.97) > dens || inHouse(x, z, 0.35)) continue; const s = 0.015 + 0.036 * hh(i * 5.3) ** 2; V.add(pick(PEB, hh(i * 7.1)), x, hgt(x, z) - 0.006, z, s * 1.3, s * 0.7, s * 1.1); }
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
      for (let c = 0; c < 4; c++) { const z = z0 + 0.35 * c + 0.2 * hh(i * 3 + c), x = roadX(z) + s * (w0(roadX(z) + s, z) + 0.14 + 0.35 * hh(i * 5 + c)); if (inHouse(x, z, 0.3) || here(x, z)) continue; L.push([x, z, 8 + Math.floor(8 * hh(i + c * 5)), 0.11 + 0.12 * hh(i * 2.3 + c), 0.09, hh(i * 7 + c) < 0.35 ? GRASS : DRY]); }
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
    for (const [x, z, rx, ry, rz] of [[2.35, 0.1, 0.26, 0.2, 0.2], [2.7, 0.42, 0.14, 0.11, 0.12], [-2.35, -0.95, 0.3, 0.26, 0.24], [-2.75, -0.6, 0.15, 0.12, 0.13], [1.1, 4.0, 0.26, 0.2, 0.2], [1.5, 4.3, 0.14, 0.1, 0.12], [3.8, -1.5, 0.5, 0.42, 0.36], [4.2, 1.6, 0.42, 0.34, 0.34], [-4.3, 1.4, 0.4, 0.32, 0.3], [5.8, -6.4, 0.7, 0.6, 0.5], [3.2, -8.2, 0.5, 0.42, 0.4], [7.2, -9, 0.9, 0.7, 0.6], [4.6, -12, 0.8, 0.6, 0.6], [-6.2, -6, 0.5, 0.4, 0.4]]) rock(V, x, z, rx, ry, rz, rx > 0.45 ? 0.14 : rx > 0.22 ? 0.075 : 0.05, x * 7.7 + z);
    for (const [dx, z, s] of [[-2.6, -20, 0.4], [3.2, -30, 0.6], [-3.3, -35, 0.5]]) rock(FAR, roadX(z) + dx, z, s, s * 0.8, s * 0.8, 0.16, dx * 3 + z);

    // ---- dry-stone walls: random stones in four courses along a polyline; H(u) 0..1 = how much of the height stands at u
    const wall = (pts, H, sd, K = V, u = 1) => { for (let p = 0; p < pts.length - 1; p++) { const [x0, z0] = pts[p], [x1, z1] = pts[p + 1], L = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) < Math.abs(z1 - z0), s = sd + p * 13;
      for (let r = 0; r < 4; r++) for (let a = 0.1 * hh(sd + p * 5 + r * 3.3), i = 0; a < L; i++) { const w = (0.13 + 0.15 * hh(s + r * 7.1 + i * 2.3)) * u, v = Math.min(1, (a + w / 2) / L); a += w; if ((r + 0.4) / 4 > H((p + v) / (pts.length - 1))) continue;
        const x = lerp(x0, x1, v), z = lerp(z0, z1, v), j = hh(s + r * 11.3 + i * 5.7), th = (r === 3 ? 0.3 : 0.25 + 0.05 * j) * u;
        K.add(j < 0.22 ? pick(STONED, j * 4) : pick(STONE, hh(s + i * 3.1 + r)), x + (along ? 0.03 * (j - 0.5) : 0), hgt(x, z) + r * 0.108 * u - 0.03, z + (along ? 0 : 0.03 * (j - 0.5)), along ? th : w - 0.012, (0.104 + 0.02 * j) * u, along ? w - 0.012 : th); } } };
    const side = (s, z0, z1, off, step = 1.5) => { const o = []; for (let z = z0; z > z1 - 1e-6; z -= step) o.push([roadX(z) + s * (roadW(z) + off), z]); return o; };
    const full = () => 1, gap = (c, w) => (u) => 1 - 0.95 * Math.exp(-(((u - c) / w) ** 2)), falls = (u) => ss(0, 0.12, u) * ss(1, 0.96, u) + 0.1;
    const near = (c, w) => (u) => Math.min(gap(c, w)(u), 0.3 + 14 * u); wall(side(-1, -2.6, -12.4, 0.55), near(0.62, 0.05), 1); wall(side(1, -8.2, -12.6, 0.6), near(0.6, 0.07), 2); wall(side(-1, -13, -25, 0.6), full, 3); wall(side(1, -13, -25, 0.6), gap(0.5, 0.04), 4);
    wall(side(-1, -26, -34, 0.5, 2), full, 5, FAR, 1.3); wall(side(1, -26, -34, 0.5, 2), full, 6, FAR, 1.3); wall(side(-1, 12.5, 3.4, 0.75), falls, 7);
    wall([[3.9, -2.8], [5.4, -3.5], [7, -4.2], [9.5, -5.2], [13, -5.6]], falls, 8); wall([[-3.3, -2.6], [-5, -2.2], [-8, -2.6], [-12, -2.4]], falls, 9);
    for (const [ex, ez] of [side(-1, -2.6, -4, 0.55)[0], [3.9, -2.8], [-3.3, -2.6]]) for (let i = 0; i < 12; i++) { const s = 0.07 + 0.09 * hh(i * 3.7 + ex), x = ex + 0.75 * (hh(i * 2.9 + ez) - 0.5), z = ez + 0.1 + 0.6 * (hh(i * 5.1 + ex) - 0.4); V.add(pick(i % 4 ? STONE : STONED, hh(i * 1.3 + ez)), x, hgt(x, z) - 0.02, z, s * 1.4, s * (0.8 + (i % 3 === 0 ? 0.7 : 0)), s * 1.1); }   // tumbled wall ends
    for (let i = 0; i < 18; i++) { const s = 0.07 + 0.08 * hh(i * 3.1), z = -7.4 - 1.8 * hh(i * 4.9), x = roadX(z) + roadW(z) + 0.35 + 0.6 * hh(i * 2.3); V.add(pick(STONE, hh(i * 1.7)), x, hgt(x, z) - 0.01, z, s * 1.3, s * 0.8, s); }   // fallen stones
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
    for (const [x, z, s] of [[-4.6, -1.0, 1.05], [-6.4, -4.4, 1.15], [5.6, -2.4, 1.05]]) olive(x, z, s, x * 3.1 + z);
    for (const [x, z, s] of [[-8.8, -0.6, 1.2], [-9.2, -7.2, 1.3], [9.2, -8.4, 1.1], [-7.6, -12, 1.3], [6.4, 2.6, 1.1], [-7.6, 4.6, 1.2]]) olive(x, z, s, x * 1.7 + z, 0.24);
    const cypress = (K, x, z, h, sd) => { const y = hgt(x, z), n = Math.round(h / 0.2); K.add(BARK[1], x, y - 0.05, z, 0.12, 0.35, 0.12);
      for (let i = 0; i < n; i++) { const u = i / n, r = h * 0.115 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u) ** 0.8) + 0.04; for (let a = 0; a < 5; a++) { const b = a * 1.257 + i * 0.7 + sd; K.add(pick(CYP, hh(sd + i * 3 + a * 7)), x + Math.sin(b) * r * 0.55, y + 0.25 + u * (h - 0.25), z + Math.cos(b) * r * 0.55, r * 1.05, 0.24, r * 1.05); } } };
    for (const [x, z, h] of [[-5.4, -10, 2.9], [-6.3, -10.8, 2.4], [3.6, -10.5, 2.4], [12.6, -11.4, 3], [13.6, -12.2, 2.5], [-11.5, -4, 3.2]]) cypress(V, x, z, h, x + z);
    const tuft = (x, z, s, i) => { const y = hgt(x, z); FAR.add(BARK[1], x, y - 0.1, z, 0.2 * s, 0.8 * s, 0.2 * s); for (let k = 0; k < 6; k++) FAR.add(pick(OLIVE, hh(i * 3 + k)), x + (hh(i + k * 3) - 0.5) * s, y + (0.5 + 0.17 * k) * s, z + (hh(i * 2 + k * 5) - 0.5) * s, s * (1.3 - 0.14 * k), 0.4 * s, s * (1.2 - 0.12 * k)); };
    for (let i = 0; i < 110; i++) { const x = -46 + 92 * hh(i * 2.3), z = -42 + 32 * hh(i * 4.1), d = x - roadX(z); if (Math.abs(d) < 5 + 0.08 * -z || Math.hypot(x, z) < 15 || (z < -30 && Math.abs(x - TX) < 11)) continue; if (hh(i * 9.1) < 0.2) cypress(FAR, x, z, 2 + hh(i), i); else tuft(x, z, 0.8 + 0.5 * hh(i * 7.3), i); }

    // ---- the town at the road's end: low flat-roofed limestone houses stepping up a little rise, no wall
    const LIME = ['#e6d8ba|#cfb49c', '#dacaa8|#c2a790', '#eee2c8|#dcc4ac', '#cfbd98|#b59a84', '#f2e9d4|#e4cdb4'], WIN = '#6a5440|#4e3c3c', DOOR = '#7a5634|#5a3e30';
    const house = (x, z, w, h, sd, up = 0) => { const y = hgt(x, z) + up, C = pick(LIME, hh(sd * 3.1)), C2 = pick(LIME, hh(sd * 5.7)), d = w * 0.8, f = z + d / 2;
      FAR.add(C, x, y - 0.6 - up, z, w, h + 0.6 + up, d); for (let r = 0.22; r < h - 0.1; r += 0.24) for (let a = 0; a < 3; a++) if (hh(sd + r * 9 + a) < 0.45) FAR.add(pick(LIME, hh(sd + r * 3 + a * 7)), x - w / 2 + (a + 0.5) * w / 3, y + r, f, w / 3 - 0.03, 0.2, 0.02);
      for (const q of [-1, 1]) { FAR.add(C2, x + q * (w / 2 - 0.05), y + h, z, 0.1, 0.13, d); } FAR.add(C2, x, y + h, f - 0.05, w, 0.13, 0.1); FAR.add(C2, x, y + h, z - d / 2 + 0.05, w, 0.13, 0.1);
      const dx = x + (hh(sd + 1) - 0.5) * w * 0.5; FAR.add(DOOR, dx, y, f + 0.012, 0.26, 0.48, 0.03); FAR.add(LIME[4], dx, y + 0.48, f + 0.02, 0.36, 0.07, 0.05);
      for (const q of [-0.3, 0.3]) if (h > 0.95 && hh(sd + q * 11) < 0.8) FAR.add(WIN, x + q * w, y + h - 0.42, f + 0.012, 0.15, 0.2, 0.03);
      if (hh(sd * 8.1) < 0.3) FAR.add(C2, x - w * 0.18, y + h + 0.12, z - 0.1, w * 0.46, 0.45, d * 0.5); else if (hh(sd * 2.3) < 0.25) { for (let i = 0; i < 4; i++) FAR.add(LIME[2], x + w * 0.12, y + h + i * 0.09, z, w * (0.5 - 0.11 * i), 0.1, w * (0.5 - 0.11 * i)); }
      else if (hh(sd * 4.9) < 0.4) for (let i = 0; i < 5; i++) FAR.add(C, x + w / 2 + 0.1, y - 0.1, f - 0.1 - i * 0.14, 0.2, 0.1 + h * (i + 1) / 5, 0.14);   // outside stair to the roof
    };
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const sd = r * 17 + i * 3.3 + 2, x = TX + (i - (8 - r) / 2) * (1.55 + 0.25 * hh(sd)) + (hh(sd + 4) - 0.5) * 0.7, z = -36 - r * 2.3 - 1.2 * hh(sd + 9);
      if (r < 2 && Math.abs(x - TX) < 1.0) continue;   // the road runs in between
      house(x, z, 1.1 + 0.7 * hh(sd + 2), 0.85 + 0.7 * hh(sd + 6), sd, r * 0.55); }
    house(TX - 0.3, -45.5, 2.2, 1.9, 5, 2.0); FAR.add(LIME[2], TX + 3, hgt(TX + 3, -43), -43, 0.9, 3.4, 0.9); FAR.add(LIME[0], TX + 3, hgt(TX + 3, -43) + 3.4, -43, 1.1, 0.18, 1.1);
    for (const [dx, z, h] of [[-7.6, -36, 2.4], [-6.9, -37.2, 1.9], [7.4, -38, 2.6], [1.6, -40.5, 2.2], [-3.4, -44, 2.7], [5.6, -35.5, 1.7]]) cypress(FAR, TX + dx, z, h, dx + z);
    for (const [dx, z, s] of [[-5.4, -34, 1], [4.2, -33.5, 1.1], [-9.4, -40, 1.3], [9.2, -42, 1.2]]) tuft(TX + dx, z, s, dx);

    buildCastle(grp, G, H, kits);

    // ---- distant ridges: same apparent skyline behind the tree (far shot) and behind the Temple
    const ridgeH = (a) => 2.3 + 1.3 * Math.sin(a * 4.3 + 0.7) + 0.7 * Math.sin(a * 9.1);
    for (const R of [{ r: 64, d: 0, T: ['#aaa56f|#9d8f98', '#9c9b66|#948694', '#b6ad7a|#a797a0'] }, { r: 74, d: 1.3, T: ['#a9b6a6|#b3a8c4', '#9fae9e|#aaa0be', '#b2beaa|#beb2ca'] }])
      for (let a = -1.3; a < 1.3; a += 1.05 / R.r) { const h = Math.max(0.4, Math.round((ridgeH(a) + R.d + 0.5 * Math.sin(a * 13 + R.r) + 0.25 * Math.sin(a * 37)) / 0.25) * 0.25); FAR.add(pick(R.T, hh(a * 77.7 + R.r)), Math.sin(a) * R.r, -1, -Math.cos(a) * R.r, 1.8, h + 1, 1.8); }
    const sk = sky(grp, G, canvasTex, { low: LOW, day: DAY, clouds: [[-63, 15, 1.2], [-46, 22, 1.1], [-34, 13, 0.9], [-17, 19.5, 0.9], [-9.5, 17.2, 0.6], [3.4, 21.5, 0.75], [2, 29, 1.2], [13, 15, 0.8], [22, 21, 1.1], [32, 13.4, 0.9], [43, 18, 1.1], [57, 21, 1.2], [-6, 33, 1.3], [-28, 31, 1.3], [27, 32, 1.2]] });
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const hz = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 9, 48, 1, true, Math.PI - 1.5, 3), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: 0.4, side: THREE.DoubleSide })); hz.position.y = G + 3; hz.renderOrder = 1; grp.add(hz);
    for (const K of [V, FAR, H]) K.done();
    const flags = castleFlags(grp, G);
    const fly = flock(grp, G, '#5a5048', [[-9, 10, -32, 0.8, 0.4], [-7.4, 10.8, -33, 0.7, 1.9], [6, 9.5, -30, 0.8, 3.3]]), motes = dust(grp, G, 46, 6);

    // ---- light: host sun plus soft key, rim and fill; M.dim (roadLight) pulls the land down so the needle's eye is the brightest thing
    const key = light('#fff0d4', -5, 8, 5), low = light('#ffb870', 6, 2.6, 7), rim = light('#cfd8ff', -4, 4.5, -7), fill = light('#dfe8f4', 1, 4.5, 6);
    const COOL = new THREE.Color(0.92, 0.8, 0.74), FART = new THREE.Color(0.93, 0.82, 0.8), DIMC = new THREE.Color();
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 1), dim = clamp(M.dim ?? 0);
      DIMC.setRGB(1 - 0.3 * dim, 1 - 0.33 * dim, 1 - 0.28 * dim);
      for (const K of kits) K.look(k, K === FAR ? FART : COOL, (K === FAR ? 1 : lerp(0.85, 1, k)) * (1 - 0.3 * dim), 0, DIMC);
      H.look(k, COOL, lerp(0.95, 1, k) * (1 - 0.3 * dim), 0, DIMC); sk.CL.look(k, DIMC, 1, 0, DIMC); sk.domeA.material.opacity = k;
      const q = k2 * (1 - 0.45 * dim); key.intensity = lerp(4, 24, k) * q; low.intensity = lerp(30, 3, k) * q; rim.intensity = lerp(18, 5, k) * q; fill.intensity = lerp(8, 10, k) * q; fill.color.set('#d8cce0').lerp(_c.set('#e6ecf2'), k);
      hz.material.color.set(M.fog ?? '#e4e2d0'); hz.material.opacity = 0.4 * (1 + 0.06 * Math.sin(t * 0.35));
      for (const [g, sd, a] of sways) g.rotation.z = a * (0.03 * Math.sin(t * 1.1 + sd) + 0.012 * Math.sin(t * 2.7 + sd * 2)); fly(t); motes(t, lerp(0.42, 0.28, k)); flags(t);
    } };
  }

  return { makeNeedleRoad };
}
