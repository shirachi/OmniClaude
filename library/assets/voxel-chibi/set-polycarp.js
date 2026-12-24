// @reel he-fed-the-soldiers
// set-polycarp.js: three sets for the Fjällbacka adapter (SPOT polycarpHouse, polycarpLoft, polycarpArena), 2026-12-17, he-fed-the-soldiers (Martyrdom of Polycarp, Smyrna, 2nd century).
//   polycarpHouse: farmhouse ground floor at night. Table across the frame with a bench behind it, hearth behind that, wooden stairs left, back door right onto a moonlit olive yard,
//     a small side room back left (kneeling man, candle), front door in the right wall.
//   polycarpLoft: the upstairs room. Deep window in the back wall over a dark road with a line of torches, small table, low bed, stair head left.
//   polycarpArena: huge, empty, silent arena. Raked sand, high wall, empty tiers, tribunal back right, one gate on daylight straight behind the prisoner.
// HOW TO USE:  export const SET = 'fjallbacka', SPOT = 'polycarpHouse';   export const mood = (f) => polyMood('houseNight', { door: 1, late: 0 });
//   import { HOUSE, LOFT, ARENA, POLY_CAMS, polyMood, stairAt } from '../../../library/assets/voxel-chibi/set-polycarp.js';   cam = orbit(...POLY_CAMS.houseTable) (acting.mjs orbit).
// MOOD KEYS (0..1, any frame): polyMood(name, keys) sets them. moodMix() DROPS every key below except late (it follows the blend houseNight -> houseLate): spread the others on after it.
//   house: late (0 fresh evening .. 1 two hours on: lamps low, candle burnt to half, embers), door (back door shut .. wide open, moonlight on the floor), front (front door shut .. open).
//   loft:  torches (0 far on the hill .. 1 at the foot of the road), sweep (0 none, 0..1 a patch of torchlight slides over the back wall from the window to the stair head, left).
//   arena: gate (0 shut .. 1 wide open, daylight on the sand), shadow ([x, z] of the soft contact shadow under a figure, default the prisoner's mark, null = none).
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1). Pure function of the mood and t. Nothing imported, no browser global at top level.
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter; canvas only for skies, glows and soft shadows. Proof with working poses and cameras: reels/_set_polycarp_proof.
export const GROUND = -0.8;
const G0 = GROUND;

/** House, stage-local chibi metres, heights above ground. Camera az 0 looks from +z at the back wall. Eye or low (ceiling at h).
 *  table x, z, top tableH (a lamp stands at lamp, the rest is free for food). bench behind it. seats = three men facing the lens, left to right: pose sit: 1, y: sitY, yaw 0.
 *  hostEnd = standing at the table's right end; hostFront = lens side of the table (back or 3/4 to the lens, off centre); hostLeft = left end, by the stairs.
 *  kneel = kneeling man in the side room (y is the raised floor; pose kneel: 1, yaw -75 toward the candle at candle), seen past the left soldier from POLY_CAMS.houseKneel (all three soldiers, him and the candle in one frame).
 *  POLY_CAMS.houseWide holds the stairs and the back door together (the frame spans x -2.4..1.7).
 *  stairs: walk with stairAt(u). stairFoot = floor in front of them. doorMark = where he stands to shut the back door (door = its centre, hinge on the right), yard = outside it.
 *  front = just inside the front door (right wall), frontDoor = its centre: film it with POLY_CAMS.houseFront. */
export const HOUSE = {
  x: 2.4, back: -1.8, zEnd: 9, h: 2.2, tableX: [-0.85, 0.85], tableZ: [-0.28, 0.28], tableH: 0.4, bench: [-0.76, -0.42], benchH: 0.24, sitY: 0.16,
  seats: [[-0.5, G0, -0.56], [0, G0, -0.56], [0.5, G0, -0.56]], lamp: [-0.72, G0 + 0.4, -0.1], hostEnd: [1.12, G0, -0.1], hostFront: [0.62, G0, 0.62], hostLeft: [-1.12, G0, 0.05],
  kneel: [-1.14, G0 + 0.08, -2.35], candle: [-1.47, G0 + 0.58, -2.45], kneelDoor: { x: [-1.5, -0.84], h: 1.34 },
  stairs: { x: [-2.4, -1.7], z0: 0.6, n: 12, rise: 2.2 / 12, run: 0.2 }, stairFoot: [-2.05, G0, 0.85],
  door: [1.31, G0, -1.8], doorX: [0.98, 1.64], doorH: 1.34, doorMark: [0.98, G0, -1.3], yard: [1.4, G0, -2.7], frontDoor: [2.4, G0, 1.25], front: [1.7, G0, 1.2],
};
/** Point on the stairs: u 0 = the floor in front .. 1 = the top. Walking down = u falling, heading 0 (toward the lens). y follows the treads. */
export function stairAt(u) {
  const S = HOUSE.stairs, q = Math.max(0, Math.min(1, u)) * (S.n + 0.5), i = Math.floor(q), f = q - i, k = Math.max(0, Math.min(1, (f - 0.45) / 0.55));
  return [(S.x[0] + S.x[1]) / 2, G0 + S.rise * Math.min(S.n, i + k * k * (3 - 2 * k)), S.z0 + S.run * 0.5 - q * S.run];
}
/** Loft. Window in the back wall: win x0 x1 y0 y1, deep sill (top sillY) he can lay a hand on at sill. man = at the window left half, back to the lens (yaw 180) for POLY_CAMS.loftShoulder;
 *  manFront = in front of the window facing the lens, torches over his shoulder. table (top tableH: lamp, half a loaf, a scroll), bedSit = sitting on the bed (sit: 1, y: bedSitY). stairHead = top of the stairs, left;
 *  stairDown = standing on the second step down (the curb beside the opening is 0.25 high). The road comes down the hill to the house. */
export const LOFT = {
  x: 2.2, back: -1.5, front: 8, h: 1.6, win: [-0.46, 0.46, 0.6, 1.46], wall: 0.34, sillY: 0.6, sill: [-0.1, G0 + 0.62, -1.5], man: [-0.28, G0, -1.08], manFront: [0.04, G0, -0.85],
  table: [-0.98, G0, -1.14], tableH: 0.36, bed: [0.78, 1.95, -1.42, -0.86], bedSit: [1.05, G0, -0.82], bedSitY: 0.14, stairHead: [-1.85, G0, -1.2], stairDown: [-1.85, G0 - 0.37, -0.75], outY: -2.6,
};
/** Arena. prisoner = HERE, facing the lens (yaw 0), the gate straight behind him at gate (w x h): step az to 8..14 and it stands beside his head. governorFloor = governor on the sand for a two-shot (he points past
 *  the prisoner to the gate, screen centre); governor = on the tribunal (y is its top), governorSeat = his chair (sit: 1, y 0.2). Sand: ellipse centre z cz, radii rx rz; wall h wallH. Cameras stay inside it:
 *  az -35..35 up to dist 7, az 0 at dist 15. The push-in line from POLY_CAMS.arenaVista to arenaClose is clear. There is nothing built behind the lens (az past 60). */
export const ARENA = {
  prisoner: [0, G0, 0], governorFloor: [0.72, G0, -0.12], prisonerTwo: [-0.36, G0, 0], gate: [0, G0, -14], gateW: 3.2, gateH: 3.9, cz: 2, rx: 14, rz: 16, wallH: 2.8,
  governor: [5.4, G0 + 1.1, -9.75], governorSeat: [5.4, G0 + 1.1, -10.7], tribunal: { x: [4.0, 6.8], z: [-12.6, -9.2], h: 1.1 }, walk: [[0, G0, -13], [0, G0, 0]],
};
/** proved cameras (proof reel): orbit(at, opts) from acting.mjs */
export const POLY_CAMS = {
  houseTable: [[0, G0, 0], { az: 0, dist: 3.5, h: 0.95, lookH: 0.62, fov: 42 }], houseKneel: [[-0.34, G0, 0], { az: 0, dist: 4.4, h: 1.05, lookH: 0.66, fov: 45 }], houseWide: [[-0.35, G0, -0.4], { az: 0, dist: 7.9, h: 1.2, lookH: 0.85, fov: 52 }],
  houseStairs: [[-1.7, G0, 0], { az: 22, dist: 4, h: 0.95, lookH: 0.85, fov: 42 }], houseDoor: [[1.15, G0, -1.2], { az: -10, dist: 3.3, h: 0.85, lookH: 0.68, fov: 42 }], houseFront: [[1.75, G0, 1.2], { az: -42, dist: 3.1, h: 0.9, lookH: 0.65, fov: 42 }],
  loftShoulder: [[-0.1, G0, -1.5], { az: 10, dist: 2.5, h: 1.14, lookH: 0.92, fov: 40 }], loftRoom: [[0, G0, -0.9], { az: 0, dist: 3.1, h: 0.9, lookH: 0.72, fov: 42 }], loftWide: [[-0.78, G0, -0.8], { az: 14, dist: 5.2, h: 1.1, lookH: 0.82, fov: 48 }],
  arenaVista: [[0, G0, 0], { az: 0, dist: 15, h: 4.4, lookH: 1.7, fov: 46 }], arenaMid: [[0, G0, 0], { az: 10, dist: 3.1, h: 0.85, lookH: 0.62, fov: 40 }], arenaClose: [[0, G0, 0], { az: 9, dist: 2.2, h: 0.82, lookH: 0.68, fov: 36 }],
  arenaTwo: [[0.18, G0, 0], { az: 0, dist: 3.9, h: 0.85, lookH: 0.65, fov: 42 }], arenaGovernor: [[5.4, G0 + 1.1, -9.75], { az: -14, dist: 3.4, h: 0.35, lookH: 0.72, fov: 42 }],
};
const SP = (room, ok) => ({ at: [-110, 150, -100], yaw: 70, k: 1.7, ok, room });
/** checked: house az -30..30 at dist 3.4 about the table, houseFront about the front mark only (az -42), the wide at az 0 only; loft az -25..25 at dist 3.1; arena az -35 at dist 3.2, 35 at dist 7, 0 at dist 15 */
export const HOUSE_SPOT = SP('polycarpHouse', [-30, 30]), LOFT_SPOT = SP('polycarpLoft', [-25, 25]), ARENA_SPOT = SP('polycarpArena', [-35, 35]);
export const POLYCARP_MOODS = {
  houseNight: { gain: '#ffe6c8', lift: '#0a0604', sat: 1.04, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#ffeed8', fjExposure: 1.0, card: [1.0, 0.88, 0.71], fog: '#120d0a', key: 0 },     // lamps and hearth, warm; blue yard through the door
  houseLate:  { gain: '#e8dcd8', lift: '#080810', sat: 0.96, exposure: 0.94, vig: 0.38, hour: 23.5, fjGain: '#f0e4dc', fjExposure: 0.94, card: [0.94, 0.84, 0.74], fog: '#0e0d12', key: 1 },  // two hours on: lamps low, cooler
  loftNight:  { gain: '#f2e4d8', lift: '#080810', sat: 1.04, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#f8ece0', fjExposure: 1.0, card: [0.98, 0.87, 0.74], fog: '#101522', key: 0, torches: 0.35, sweep: 0 },
  arenaDay:   { gain: '#fbfaf6', lift: '#030303', sat: 0.96, exposure: 1.0, vig: 0.18, hour: 10.5, fjGain: '#fdfcf8', fjExposure: 1.0, card: [1.0, 0.975, 0.93], fog: '#e6e2d6', key: 1, gate: 1 },   // pale, still, no warmth
};
export const polyMood = (name, keys = {}) => ({ ...POLYCARP_MOODS[name], ...keys });

export function polycarpSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
  const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), Math.round(clamp(k) * 12) / 12).getHexString()}`;
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, rx, rz), x z centre, y0 bottom; one InstancedMesh per tone. tint(color, e) = whole-kit light level */
  function kit(grp, G, { E0 = 0.3, basic = false, shadow = true } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
    return {
      add(t, x, y0, z, w, h, d, ry = 0, rx = 0, rz = 0) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push([x, y0 + h / 2, z, w, h, d, ry, rx, rz]); },
      done() {
        for (const [t, L] of by) {
          const m = basic ? new THREE.MeshBasicMaterial({ color: t, fog: false }) : new THREE.MeshLambertMaterial({ color: t, emissive: new THREE.Color(t), emissiveIntensity: E0, fog: false }), im = new THREE.InstancedMesh(geo, m, L.length);
          L.forEach(([x, y, z, w, h, d, ry, rx, rz], i) => im.setMatrixAt(i, M4.compose(P.set(x, G + y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(w, h, d))));
          im.castShadow = im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push([m, new THREE.Color(t)]);
        }
        by.clear();
      },
      tint(c, e = 1) { for (const [m, a] of ms) { m.color.copy(a).multiply(c); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } },
    };
  }
  const CLAY = ['#b0683e', '#bd7548', '#a45d36'], CLAY2 = ['#c98a5a', '#bd7c4c'], WOOD = ['#7a5636', '#6b4a2e', '#86603c', '#5e4028'], WOODL = ['#a07a4e', '#94704a', '#ab8556', '#8a6640'], LIN = ['#efe4cb', '#e6d8ba', '#f5ecd8'], BRONZE = ['#b8843a', '#a07030', '#cf9c4c'];
  const jar = (K, x, y, z, s, C) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s, r * 2 * s); return yy + h * s; }, y);
  /** tall storage amphora with two handles */
  const amphora = (K, x, y, z, s, C) => {
    [[0.04, 0.05], [0.07, 0.08], [0.1, 0.12], [0.115, 0.14], [0.1, 0.08], [0.06, 0.06], [0.04, 0.12], [0.06, 0.03]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s, r * 2 * s); return yy + h * s; }, y);
    for (const q of [-1, 1]) { K.add(C[0], x + q * 0.085 * s, y + 0.5 * s, z, 0.025 * s, 0.12 * s, 0.03 * s); K.add(C[0], x + q * 0.06 * s, y + 0.61 * s, z, 0.06 * s, 0.022 * s, 0.03 * s); }
  };
  const cloth = (K, x, y, z, w, d, C) => { for (let i = 0; i < 3; i++) for (let q = 0; q < 7; q++) { const u = (q + 0.5) / 7 - 0.5; K.add(C[(q === 1 || q === 5) ? 1 : 0], x + u * w + 0.008 * (hh(i * 3 + q) - 0.5), y + i * 0.03 - 0.012 * (Math.abs(u) > 0.4 ? 1 : 0), z + 0.012 * (hh(i * 7) - 0.5), w / 7 + 0.002, 0.03 + 0.008 * hh(q + i * 5), d - 0.03 * i + 0.014 * hh(q * 3 + i)); } for (let q = 0; q < 3; q++) K.add(C[q === 1 ? 1 : 0], x + (q - 2.4) * w / 7, y - 0.07 - 0.02 * hh(q), z + d / 2 + 0.008, w / 7 + 0.002, 0.11 + 0.02 * hh(q), 0.016); };
  const basket = (K, x, y, z, r0, rows, s) => { for (let l = 0; l < rows; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = r0 + 0.01 * l; K.add(pick(['#a87c46', '#97703e', '#b88a52'], hh(i + l * 5 + x)), x + Math.sin(a) * r, y + l * 0.042 * s, z + Math.cos(a) * r, r0 * 0.58, 0.044 * s, r0 * 0.58); } };
  /** round loaf scored in wedges (Roman panis quadratus); half = only its left half */
  const loaf = (K, x, y, z, s, half = false) => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const d = Math.hypot(i, j); if (d > 3.3 || (half && i > 0)) continue; K.add(half && i === 0 ? '#f0dcae' : (Math.abs(i) === Math.abs(j) && d > 0.5) ? '#9a6430' : pick(['#c98b48', '#d59a55', '#bd7f3e'], hh(i * 3 + j * 7 + x)), x + i * 0.028 * s, y, z + j * 0.028 * s, 0.028 * s, (0.075 - 0.011 * Math.max(0, d - 1)) * s, 0.028 * s); } };
  function fxKit(grp, canvasTex, G) {
    const rt = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const fade = canvasTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const e = c.createLinearGradient(0, 0, w, 0); for (const [p, a] of [[0, 0], [0.18, 1], [0.82, 1], [1, 0]]) e.addColorStop(p, `rgba(0,0,0,${a})`); c.fillStyle = e; c.fillRect(0, 0, w, h); });
    const mat = (map, color, opacity, add) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    const spr = (hex, x, y, z, s, o, sy = s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(s, sy, 1); m.renderOrder = 4; grp.add(m); return m; };
    const floorP = (hex, x, y, z, w, d, o, add = true, map = rt) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat(map, hex, o, add)); m.position.set(x, G + y, z); m.renderOrder = add ? 2 : 1; grp.add(m); return m; };
    const wallP = (hex, x, y, z, w, h, o, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(rt, hex, o, true)); m.position.set(x, G + y, z); m.rotation.y = ry; m.renderOrder = 2; grp.add(m); return m; };
    const quad = (pts, hex, o, add = true, map = fade) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts.flatMap(([x, y, z]) => [x, G + y, z])), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, mat(map, hex, o, add)); m.renderOrder = 3; m.frustumCulled = false; grp.add(m); return m; };
    const flames = [], FC = ['#ffb13c', '#ffcf70', '#ffe9b0'].map((c) => new THREE.MeshBasicMaterial({ color: c, fog: false }));
    /** small flame, base at (x, y, z); s 1 = oil lamp */
    const flame = (x, y, z, s = 1, halo = 0.8) => { const cubes = [[0.02, 0.018, 0], [0.026, 0.024, 1], [0.018, 0.022, 2], [0.01, 0.018, 1]].map(([w, h, c]) => { const m = new THREE.Mesh(geo, FC[c]); m.scale.set(w * s, h * s, w * s); grp.add(m); return m; }), o = { x, y, z, s, cubes, halo: spr('#ffa850', x, y + 0.03, z + 0.03, halo, 0.6), h0: halo, sd: flames.length * 2.3 }; flames.push(o); return o; };
    const burn = (o, t, lv) => { let y = o.y; const f = 0.92 + 0.08 * Math.sin(t * 7.3 + o.sd) * Math.sin(t * 3.1 + o.sd * 2), z = (0.55 + 0.45 * lv) * f; o.cubes.forEach((m, i) => { const h = [0.018, 0.024, 0.022, 0.018][i] * o.s * z; m.position.set(o.x + 0.004 * o.s * i * Math.sin(t * 5.3 + i + o.sd), G + y + h / 2, o.z); m.scale.y = h; y += h * 0.92; }); o.halo.position.y = G + o.y + 0.03; o.halo.material.opacity = 0.55 * lv * f; o.halo.scale.setScalar(o.h0 * (0.8 + 0.2 * lv)); return f; };
    /** clay oil lamp, foot at (x, y, z) */
    const lamp = (K, x, y, z, s = 1, halo = 0.8) => { for (const [r, h, q] of [[0.035, 0.014, 0], [0.055, 0.02, 0.014], [0.045, 0.01, 0.034]]) K.add(CLAY[1], x, y + q * s, z, r * 2 * s, h * s, r * 1.6 * s); K.add(CLAY[0], x + 0.065 * s, y + 0.016 * s, z, 0.05 * s, 0.02 * s, 0.032 * s); K.add(CLAY[2], x - 0.065 * s, y + 0.012 * s, z, 0.018 * s, 0.034 * s, 0.014 * s); return flame(x + 0.08 * s, y + 0.036 * s, z, s, halo); };
    const motes = (n, hex, f) => { const m = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.4, fog: false }), im = new THREE.InstancedMesh(geo, m, n), M4 = new THREE.Matrix4(); im.frustumCulled = false; grp.add(im); return (t, o) => { m.opacity = o; for (let i = 0; i < n; i++) { const [x, y, z, s] = f(i, t); M4.makeScale(s, s, s); M4.setPosition(x, G + y, z); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; }; };
    const dome = (st, r, stars = 0) => { const t = canvasTex(1024, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of st) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); m.position.y = G; m.renderOrder = -5; grp.add(m); if (stars) { const K = kit(grp, G, { basic: true }); for (let i = 0; i < stars; i++) { const a = (hh(i * 7.3) - 0.5) * 3, e = 0.03 + 0.75 * hh(i * 5.1), q = r * 0.96, z = r * (0.0013 + 0.0016 * hh(i * 3.7) ** 3); K.add(pick(['#8ea4d8', '#c2d0f4', '#eef2ff', '#6f86c0'], hh(i * 1.9)), Math.sin(a) * Math.cos(e) * q, Math.sin(e) * q, -Math.cos(a) * Math.cos(e) * q, z, z, z); } K.done(); } return m; };
    return { rt, fade, spr, floorP, wallP, quad, flame, burn, lamp, motes, dome };
  }
  const shade = (F, list) => { for (const [x, z, w, d, o, y = 0.026] of list) F.floorP('#120a06', x, y, z, w, d, o, false); };
  /** olive tree in flat night tones: silver-blue top, dark underside */
  const oliveN = (K, x, y, z, s, sd, g = 0.12, T = [['#1c2a46', '#182440'], ['#2e4466', '#283c5c'], ['#54709a', '#6480a8']], BK = ['#2c3040', '#363b4c', '#242838']) => {
    for (let i = 0; i < 8; i++) for (const q of [-1, 1]) K.add(pick(BK, hh(sd + i * 3 + q)), x + (0.05 * q * (1 - i / 8) + 0.06 * Math.sin(i * 0.5 + sd) + q * 0.16 * (i / 8) ** 2) * s, y + i * 0.105 * s, z + 0.04 * q * s, 0.11 * s, 0.11 * s, 0.12 * s);
    for (const [bx, by, bz, r] of [[-0.34, 1.15, 0.05, 0.42], [0.36, 1.2, -0.05, 0.44], [0.02, 1.45, 0.05, 0.46], [0, 1.08, 0.28, 0.32]]) {
      const R = r * s, G1 = g * s, n = Math.ceil(R / G1);
      for (let ix = -n; ix <= n; ix++) for (let iy = -n; iy <= n; iy++) for (let iz = -n; iz <= n; iz++) { const e = Math.hypot(ix, iy * 1.25, iz) * G1 / R, j = hh(sd + bx * 31 + ix * 5.1 + iy * 9.7 + iz * 13.3); if (e > 1 || e < 0.5 || j < 0.3) continue; const u = clamp((iy / n + 1) / 2 + 0.25 * (j - 0.5)), q = G1 * (0.8 + 0.4 * j); K.add(pick(T[u > 0.68 ? 2 : u > 0.36 ? 1 : 0], j), x + bx * s + ix * G1, y + by * s + iy * G1, z + bz * s + iz * G1, q, q * 0.8, q); }
    }
  };
  const PLA = ['#dcc49a', '#d4bb90', '#e2cca4', '#cdb388', '#d8c096'], PLB = ['#b89a6e', '#ae9066', '#c2a478'], RED = ['#86483a', '#7b4032', '#905040', '#804436'], FLR = ['#a5825a', '#9a7852', '#b08c62', '#8e6d4a'];
  /** plaster over a red painted dado (Roman), stone showing where it fell off */
  const wallTone = (y, u) => { const j = hh(u * 3.7 + y * 9.1); return hh(Math.floor(u * 2.1) * 3.3 + Math.floor(y * 3) * 7.7) < 0.1 && y < 0.5 ? pick(PLB, j) : y < 0.56 ? pick(RED, j) : y < 0.64 ? '#e0c48c' : y < 0.7 ? '#5e2a20' : pick(PLA, j); };

  // ============================================================ the house =====================================================
  function makeHouse(grp) {
    const { G, canvasTex, light } = tools(grp), S = HOUSE, X = S.x, B = S.back, FZ = S.zEnd, H = S.h, T = S.stairs, V = kit(grp, G, { E0: 0.24 }), O = kit(grp, G, { basic: true }), F = fxKit(grp, canvasTex, G), kits = [V];
    const [kx0, kx1] = S.kneelDoor.x, kh = S.kneelDoor.h, [dx0, dx1] = S.doorX, dh = S.doorH, fz0 = 0.9, fz1 = 1.6, RF = 0.08, sx00 = 0.375;
    // ---- shell
    const bw = 0.12, bh = 0.08, hole = (x, y) => (x > kx0 && x < kx1 && y < kh) || (x > dx0 && x < dx1 && y < dh);
    for (let y = 0; y < H; y += bh) for (let x = -X + bw / 2; x < X; x += bw) if (!hole(x, y + bh / 2)) V.add(mixHex(wallTone(y, x), '#3c2a20', 0.75 * Math.exp(-(((x - 0.1) / (0.3 + 0.12 * y)) ** 2)) * ss(2.1, 0.7, y)), x, y, B - 0.1 + 0.012 * hh(x * 13.1 + y * 7.7), bw, bh, 0.2);
    for (const s of [-1, 1]) for (let y = 0; y < (s < 0 ? 3.6 : H); y += 0.16) for (let z = B + 0.1; z < FZ; z += 0.2) if (!(s > 0 && z > fz0 && z < fz1 && y < dh - 0.05) && !(y > H && z > -0.2)) V.add(wallTone(y, z + s * 3), s * (X + 0.1 - 0.012 * hh(z * 13.1 + y * 7.7 + s)), y, z, 0.2, 0.16, 0.2);
    for (let z = B - 0.1, r = 0; z < FZ; z += 0.26, r++) for (let x = -X + 0.18 * (r % 2); x < X + 0.2; x += 0.36) V.add(pick(FLR, hh(x * 5.3 + z * 3.1)), x, -0.2, z, 0.352, 0.2 + 0.012 * hh(x + z * 7), 0.252);   // flagstones, broken bond
    V.add('#4a3624', 0, -0.3, (B + FZ) / 2 - 0.05, 2 * X + 0.4, 0.26, FZ - B + 0.1); V.add('#2a1c12', sx00, H + 0.07, (B + FZ) / 2, 2 * X - 0.75, 0.05, FZ - B);
    const sx0 = T.x[1] + 0.05, hz = -0.4;                                                                                                                       // stair hole in the ceiling: x < sx0, z < hz
    for (let x = -X + 0.1; x < X; x += 0.2) { const zb = x < sx0 ? hz : B - 0.1; V.add(pick(WOOD, hh(x * 9)), x, H, (zb + FZ) / 2, 0.196, 0.06, FZ - zb); }
    for (let z = B + 0.3; z < FZ; z += 0.62) { const xl = z < hz ? sx0 : -X; V.add(pick(WOOD, hh(z)), (xl + X) / 2, H - 0.14, z, X - xl, 0.14, 0.14); }
    V.add(WOOD[3], (sx0 - X) / 2, H - 0.14, hz + 0.04, X + sx0, 0.2, 0.08); V.add(WOOD[3], sx0, H - 0.14, (B + hz) / 2, 0.08, 0.2, hz - B);
    for (let y = H; y < 3.6; y += 0.16) {
      for (let x = -X + 0.1; x < sx0; x += 0.2) { V.add(pick(PLA, hh(x * 3 + y * 7)), x, y, B - 0.1, 0.2, 0.16, 0.2); V.add(pick(PLB, hh(x * 5 + y * 3)), x, y, hz + 0.1, 0.2, 0.16, 0.1); }
      for (let z = B; z < hz; z += 0.2) V.add(pick(PLB, hh(z * 3 + y * 7)), sx0 + 0.1, y, z + 0.1, 0.14, 0.16, 0.2);
    }
    V.add(WOOD[3], (sx0 - X) / 2, 3.6, (B + hz) / 2, 1, 0.1, 2);
    // door frames: timber jambs with a lintel resting on them
    const frame = (a, b, h) => { for (const x of [a - 0.045, b + 0.045]) for (let i = 0; i < 4; i++) V.add(WOOD[(i + (x > a ? 1 : 0)) % 3], x, i * h / 4, B + 0.03, 0.09, h / 4, 0.12); V.add(WOOD[3], (a + b) / 2, h, B + 0.04, b - a + 0.36, 0.12, 0.15); };
    frame(kx0, kx1, kh); frame(dx0, dx1, dh); for (let i = 0; i < 4; i++) V.add(pick(WOODL, hh(i * 3)), (dx0 + dx1) / 2 - 0.25 + i * 0.165, 0, B - 0.1, 0.16, 0.022, 0.24);

    // ---- stairs: plank sides, worn treads, a newel post with a lamp
    for (let i = 1; i <= T.n; i++) {
      const y = i * T.rise, z = T.z0 - (i - 0.5) * T.run, cx = (T.x[0] + T.x[1]) / 2, w = T.x[1] - T.x[0];
      for (let q = 0; q < 4; q++) V.add(pick(WOOD, hh(i * 3.1 + q * 7)), T.x[0] + (q + 0.5) * w / 4, Math.max(0, y - T.rise), z, w / 4 - 0.004, T.rise - 0.035, T.run); V.add(WOOD[i % 2 ? 1 : 3], T.x[1] - 0.02, 0, z, 0.05, y - 0.035, T.run - 0.004);
      V.add(pick(WOODL, hh(i * 5.7)), cx, y - 0.035, z + 0.015, w + 0.04, 0.035, T.run + 0.03); V.add('#c09a66', cx, y - 0.002, z + 0.04, w * 0.45, 0.004, T.run * 0.6);
    }
    const rx = T.x[1] + 0.02; V.add(WOOD[3], rx, 0, T.z0 + 0.06, 0.1, 0.8, 0.1); V.add(WOOD[2], rx, 0.8, T.z0 + 0.06, 0.15, 0.05, 0.15);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3 - (i > 5 ? 1 : 0); j++) V.add(pick(['#8a6a48', '#7a5a3c', '#97754f'], hh(i * 3 + j * 7)), rx + 0.14, 0.02 + j * 0.085, -0.5 - i * 0.09 - 0.03 * (j % 2), 0.26, 0.08, 0.082);   // firewood against the stairs

    // ---- hearth behind the bench: raised masonry platform, soot on the wall, bronze pot on a tripod, coals
    const hx = 0.74, hf = -1.32, HT = 0.44, ST = ['#9c8263', '#8f7556', '#a98e6c', '#84694c']; for (let x = -hx + 0.12, i = 0; x < hx; x += 0.246, i++) for (let r = 0; r < 3; r++) V.add(pick(ST, hh(i * 3 + r * 7)), x + (r % 2) * 0.06 - 0.03, r * 0.14, (B + hf) / 2, 0.24, 0.136, hf - B + 0.012 * hh(i + r)); V.add('#b59a76', 0, HT - 0.02, (B + hf) / 2 + 0.02, 2 * hx + 0.08, 0.05, hf - B + 0.06);
    const cx = 0.1, cz = -1.55, coalM = ['#ff8a34', '#ff6a1e', '#ffb050'].map((c) => new THREE.MeshBasicMaterial({ color: c, fog: false }));
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i / 26); if (i % 4 === 0) { V.add('#2e2018', cx + Math.sin(a) * r, HT + 0.03, cz + Math.cos(a) * r, 0.08, 0.05, 0.07); continue; } const m = new THREE.Mesh(geo, coalM[i % 3]); m.scale.set(0.06, 0.035 + 0.02 * hh(i), 0.06); m.position.set(cx + Math.sin(a) * r, G + HT + 0.05, cz + Math.cos(a) * r); grp.add(m); }
    for (const q of [-1, 1]) V.add('#2e2a28', cx + q * 0.18, HT + 0.02, cz + 0.06, 0.022, 0.24, 0.022, 0, 0, q * 0.14);
    for (const [r, h, y] of [[0.09, 0.03, 0.2], [0.14, 0.05, 0.23], [0.155, 0.08, 0.28], [0.13, 0.03, 0.36], [0.15, 0.02, 0.39]]) { V.add(BRONZE[y > 0.35 ? 2 : 1], cx, HT + y, cz, r * 2, h, r * 1.3); V.add(BRONZE[0], cx, HT + y, cz, r * 1.3, h, r * 2); } V.add('#7a4a24', cx, HT + 0.4, cz, 0.2, 0.012, 0.2);
    loaf(V, -0.42, HT + 0.03, -1.5, 1.2); loaf(V, -0.6, HT + 0.03, -1.62, 1.0); loaf(V, -0.5, HT + 0.1, -1.58, 0.95); jar(V, 0.52, HT + 0.03, -1.58, 0.75, CLAY2); jar(V, 0.66, HT + 0.03, -1.46, 0.5, CLAY);
    // shelf: bowls, jars, two lamps; pans, garlic and herbs hang under it
    const shy = 1.36; V.add(WOODL[1], 0, shy, B + 0.13, 1.42, 0.04, 0.24); for (const x of [-0.6, 0.6]) V.add(WOOD[3], x, shy - 0.12, B + 0.09, 0.05, 0.12, 0.14);
    jar(V, -0.3, shy + 0.04, B + 0.13, 0.7, CLAY); jar(V, -0.12, shy + 0.04, B + 0.13, 0.55, ['#4f7f84', '#588a8f']); for (let i = 0; i < 4; i++) V.add(i % 2 ? CLAY2[0] : CLAY[1], 0.12, shy + 0.04 + i * 0.03, B + 0.13, 0.2 - 0.012 * i, 0.028, 0.18 - 0.012 * i); jar(V, 0.33, shy + 0.04, B + 0.13, 0.62, CLAY2);
    const lampA = F.lamp(V, -0.56, shy + 0.04, B + 0.14, 1.1, 0.9), lampB = F.lamp(V, 0.54, shy + 0.04, B + 0.14, 1.1, 0.9);
    for (const [x, n, C] of [[-0.42, 8, ['#8a9a58', '#7a8a4a', '#a0a868']], [0.36, 6, ['#e8dcc4', '#d8c8a8']], [0.5, 8, ['#a0482e', '#b85a34']]]) { V.add('#a88a50', x, shy - 0.1, B + 0.12, 0.01, 0.1, 0.01); for (let i = 0; i < n; i++) V.add(pick(C, hh(i + x * 9)), x + 0.05 * (hh(i * 3 + x) - 0.5), shy - 0.1 - i * 0.026, B + 0.12 + 0.03 * (hh(i) - 0.5), 0.045, 0.034, 0.04); }
    V.add('#2e2a28', -0.14, shy - 0.16, B + 0.06, 0.014, 0.16, 0.014); for (let i = -2; i <= 2; i++) V.add(BRONZE[(i + 2) % 3], -0.14 + i * 0.036, shy - 0.32 + Math.abs(i) * 0.016, B + 0.06, 0.036, 0.17 - Math.abs(i) * 0.032, 0.03);
    // amphorae and grain sacks in the right corner, a lamp on a wall ledge
    for (const [x, z, s, C] of [[2.12, -1.5, 1.35, CLAY], [1.86, -1.58, 1.1, CLAY2], [2.2, -1.12, 1.15, CLAY2], [2.2, -0.55, 1.3, CLAY]]) amphora(V, x, 0, z, s, C);
    for (const [x, z, s] of [[2.1, -0.1, 1], [2.15, 0.3, 0.85]]) { for (let r = 0; r < 5; r++) for (let q = 0; q < 2; q++) V.add(pick(['#c0a070', '#b29264', '#cbac7c'], hh(r * 3 + q + z)), x + (q - 0.5) * 0.15 * s, r * 0.075 * s, z, 0.17 * s - 0.01 * Math.abs(r - 2), 0.078 * s, 0.3 * s - 0.03 * Math.abs(r - 2)); V.add('#8a6a40', x, 0.37 * s, z, 0.1 * s, 0.05 * s, 0.1 * s); }
    V.add('#8a6c48', X - 0.02, 1.02, -0.6, 0.06, 0.34, 0.36); V.add(PLA[2], X - 0.06, 0.98, -0.6, 0.14, 0.04, 0.42); const lampR = F.lamp(V, X - 0.1, 1.02, -0.62, 1.1, 0.9);

    // ---- table (plank top, trestle legs, stretcher), bench, stool, baskets, reed mat
    const [tx0, tx1] = S.tableX, [tz0, tz1] = S.tableZ, TH = S.tableH;
    for (let i = 0; i < 4; i++) { const z = tz0 + (i + 0.5) * (tz1 - tz0) / 4, e = 0.02 * (hh(i * 3) - 0.5); for (let q = 0; q < 3; q++) V.add(pick(WOODL, hh(i * 5 + q * 3.3)), tx0 + (q + 0.5) * (tx1 - tx0) / 3 + e, TH - 0.05, z, (tx1 - tx0) / 3, 0.05 - 0.003 * hh(i + q), (tz1 - tz0) / 4 - 0.004); } V.add(WOOD[1], 0, TH - 0.1, tz1 - 0.05, tx1 - tx0 - 0.12, 0.05, 0.04);
    for (const s of [-1, 1]) { for (const z of [-0.19, 0.19]) V.add(WOOD[3], s * 0.7, 0, z, 0.08, TH - 0.05, 0.08); V.add(WOOD[1], s * 0.7, 0.1, 0, 0.06, 0.06, 0.34); } V.add(WOOD[2], 0, 0.1, 0, 1.38, 0.05, 0.06);
    const bz = (S.bench[0] + S.bench[1]) / 2, bd = S.bench[1] - S.bench[0]; for (let q = 0; q < 3; q++) V.add(WOODL[q], 0, S.benchH - 0.045, bz + (q - 1) * bd / 3, 1.7, 0.045, bd / 3 - 0.004); for (const s of [-1, 1]) V.add(WOOD[3], s * 0.68, 0, bz, 0.08, S.benchH - 0.045, bd - 0.06);
    const lampT = F.lamp(V, S.lamp[0], TH, S.lamp[2], 1.15, 0.8); jar(V, -0.74, TH, 0.12, 0.5, CLAY2);
    for (let i = 0; i < 30; i++) for (let j = 0; j < 8; j++) V.add(pick(j === 0 || j === 7 ? RED : ['#b99a5c', '#ab8c50', '#c6a868'], hh(i * 3 + j * 7)), -1.16 + i * 0.08, 0.008, 0.32 + j * 0.08, 0.078, 0.012 + 0.003 * hh(i + j), 0.078);
    V.add(WOODL[2], -0.82, 0.2, 0.72, 0.26, 0.035, 0.24); for (const [a, b] of [[-0.09, 0.07], [0.09, 0.07], [0, -0.08]]) V.add(WOOD[3], -0.82 + a, 0, 0.72 + b, 0.04, 0.2, 0.04);
    basket(V, 1.0, 0, 0.5, 0.13, 4, 1.1); loaf(V, 0.97, 0.13, 0.48, 0.85); loaf(V, 1.06, 0.14, 0.55, 0.75); V.add(LIN[1], 1.1, 0.14, 0.4, 0.1, 0.07, 0.12);
    basket(V, -1.45, 0, 1.55, 0.16, 5, 1.1); for (let i = 0; i < 20; i++) V.add(pick(['#5a6a34', '#4a3a44', '#6e7a3e'], hh(i * 3)), -1.45 + 0.2 * (hh(i) - 0.5), 0.2 + 0.03 * hh(i * 5), 1.55 + 0.2 * (hh(i * 7) - 0.5), 0.045, 0.04, 0.045);
    amphora(V, 2.15, 0, 2.2, 1.2, CLAY); jar(V, -1.5, 0, 2.6, 1.3, CLAY2);
    amphora(V, -1.06, 0, 2.85, 1.25, CLAY); jar(V, -0.84, 0, 3.0, 0.95, CLAY2); basket(V, 1.0, 0, 2.95, 0.17, 5, 1.15); for (let i = 0; i < 22; i++) V.add(pick(['#c8b088', '#b89c70', '#d6c098', '#8a9a58'], hh(i * 3)), 1.0 + 0.24 * (hh(i) - 0.5), 0.2 + 0.05 * hh(i * 5), 2.95 + 0.24 * (hh(i * 7) - 0.5), 0.07, 0.06, 0.07); jar(V, 0.78, 0, 3.1, 0.7, CLAY);   // these frame the wide; every medium camera passes inside them
    // high shelf over the front door: baskets, jars, a rolled mat; a cloak on a peg
    V.add(WOODL[1], X - 0.1, 1.66, 0.95, 0.2, 0.04, 1.9); for (const z of [0.12, 0.95, 1.78]) V.add(WOOD[3], X - 0.06, 1.55, z, 0.12, 0.11, 0.05); jar(V, X - 0.12, 1.7, 0.25, 0.85, CLAY); jar(V, X - 0.12, 1.7, 0.5, 0.6, ['#4f7f84', '#588a8f']); basket(V, X - 0.12, 1.7, 0.85, 0.085, 4, 1); jar(V, X - 0.12, 1.7, 1.16, 0.7, CLAY2); for (let i = 0; i < 3; i++) V.add(LIN[i], X - 0.12, 1.7 + i * 0.04, 1.5, 0.16, 0.038, 0.3 - 0.02 * i);

    // ---- side room: one step up, a night window, a shelf of scrolls, a mat, a tall candle stand
    const rx0 = -1.86, rx1 = -0.62, rb = -3.1; for (let x = rx0 + 0.1; x < rx1 + 0.1; x += 0.2) for (let z = rb; z < B; z += 0.2) V.add(pick(FLR, hh(x * 5 + z * 3)), x, -0.1, z, 0.196, RF + 0.1 + 0.006 * hh(x + z * 7), 0.196); V.add(WOODL[0], (kx0 + kx1) / 2, 0, B, kx1 - kx0, RF, 0.3);
    for (let y = 0; y < 1.7; y += 0.1) { for (let x = rx0 + 0.07; x < rx1; x += 0.14) V.add(pick(y < 0.5 ? PLB : PLA, hh(x * 5.1 + y * 8.3)), x, y, rb - 0.08 + 0.014 * hh(x * 11 + y * 5), 0.138, 0.1, 0.16); for (let z = rb; z < B - 0.18; z += 0.16) for (const [x, q] of [[rx0 - 0.06, 1], [rx1 + 0.06, 2]]) V.add(pick(y < 0.5 ? PLB : PLA, hh(z * 5 + y * 9 + q)), x, y, z + 0.08, 0.14, 0.1, 0.158); } V.add(WOOD[3], (rx0 + rx1) / 2, 1.62, (rb + B) / 2 - 0.06, 1.5, 0.08, 1.2);
    O.add('#1c2c58', -1.02, 1.0, rb + 0.02, 0.2, 0.26, 0.02); for (const [x, y, w, h] of [[-1.02, 0.96, 0.3, 0.04], [-1.02, 1.26, 0.3, 0.05], [-1.14, 1.0, 0.04, 0.26], [-0.9, 1.0, 0.04, 0.26]]) V.add(WOOD[1], x, y, rb + 0.03, w, h, 0.05); for (const [x, y] of [[-1.07, 1.18], [-0.98, 1.1]]) O.add('#c8d4f4', x, y, rb + 0.035, 0.012, 0.012, 0.004);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) V.add(pick(i % 6 ? ['#6a3a34', '#74423a'] : ['#c8a468'], hh(i * 3 + j)), -1.38 + i * 0.08, RF, -2.52 + j * 0.08, 0.078, 0.016, 0.078);
    V.add(WOODL[2], -0.82, RF + 0.5, rb + 0.12, 0.3, 0.03, 0.18); for (let i = 0; i < 4; i++) V.add(LIN[i % 2], -0.92 + i * 0.065, RF + 0.53, rb + 0.12, 0.055, 0.055, 0.16);
    const ccx = S.candle[0], ccy = S.candle[1] - G0, ccz = S.candle[2]; for (const [w, h, y] of [[0.2, 0.025, RF], [0.12, 0.03, RF + 0.025], [0.035, ccy - RF - 0.09, RF + 0.055], [0.07, 0.02, ccy - 0.035], [0.12, 0.016, ccy - 0.016]]) V.add(BRONZE[w > 0.1 ? 1 : 0], ccx, y, ccz, w, h, w);
    const wax = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#f4e6c4', emissive: '#f0c880', emissiveIntensity: 0.7 })); grp.add(wax); for (let i = 0; i < 4; i++) V.add('#f0e2c0', ccx + [-0.03, 0.03, 0.01, -0.02][i], ccy, ccz + [0.01, 0.015, 0.03, 0.028][i], 0.018, 0.012 + 0.02 * hh(i * 3), 0.016);
    const candle = F.flame(ccx, ccy + 0.2, ccz, 1.5, 1.1);

    // ---- doors: plank leaves on a hinge (the back door swings in, its hinge is the right jamb), front door in the right wall with a night panel behind it
    const leaf = (x, z, w, h, sd) => { const g = new THREE.Group(); g.position.set(x, 0, z); grp.add(g); const K = kit(g, G, { E0: 0.24 }); for (let i = 0; i < 4; i++) K.add(pick(WOOD, hh(i * 3.7 + sd)), -(i + 0.5) * w / 4, 0.03, 0, w / 4 - 0.005, h - 0.05, 0.045); for (const y of [0.05, h - 0.12]) for (const q of [-1, 1]) K.add(WOOD[3], -w / 2, y, q * 0.032, w * 0.92, 0.08, 0.02); for (const q of [-1, 1]) K.add('#2e2a28', -w + 0.07, h * 0.47, q * 0.045, 0.03, 0.1, 0.03); K.done(); kits.push(K); return g; };
    const backLeaf = leaf(dx1, B - 0.02, dx1 - dx0, dh + 0.04, 1), frontLeaf = leaf(X + 0.02, fz0, fz1 - fz0, dh - 0.02, 5); for (const z of [fz0 - 0.045, fz1 + 0.045]) V.add(WOOD[0], X - 0.02, 0, z, 0.12, dh, 0.09); V.add(WOOD[3], X - 0.03, dh - 0.02, (fz0 + fz1) / 2, 0.15, 0.12, 1.06);
    for (let z = -4.4; z < 3.4; z += 0.35) for (let x = X + 0.35; x < X + 5; x += 0.35) O.add(pick(Math.abs(z - 1.25 + 0.12 * (x - X) ** 1.5) < 0.5 ? ['#5c74a2', '#546a96', '#667fae'] : ['#2a3c62', '#25365a', '#30446c'], hh(x * 5 + z * 3)), x, -0.3, z, 0.35, 0.29 + 0.015 * hh(x + z), 0.35);
    for (const [x, z, q] of [[X + 2.2, -0.9, 1], [X + 3.4, 0.9, 1.15], [X + 3.9, -2.6, 1.3]]) oliveN(O, x, -0.04, z, q, x + z * 3); for (let z = -4.4; z < 3.4; z += 0.26) for (let q = 0; q < 2; q++) O.add(pick(['#5c749e', '#4a6088', '#3e5278'], hh(z * 3 + q)), X + 4.6, -0.04 + q * 0.14, z + 0.1 * q, 0.3, 0.135, 0.25);   // moonlit lane outside the front door

    // ---- the yard: moonlit packed earth, a pale path, olive trees, a low stone wall, mist and hills (flat night tones; indoor light never reaches it)
    const NG = ['#2a3c62', '#25365a', '#30446c', '#273a5a'], NP = ['#5c74a2', '#667fae', '#546a96'], NS = ['#5c749e', '#4a6088', '#6a83ae', '#3e5278'];
    for (let x = -0.4; x < 13; x += 0.3) for (let z = -2.15; z > -14; z -= 0.3) { const p = Math.abs(x - 1.35 - 0.32 * (-2 - z) * 0.5 - 0.25 * Math.sin(z * 0.8)) < 0.42; O.add(pick(p ? NP : NG, hh(x * 5.3 + z * 3.7)), x, -0.3 - 0.05 * (-2 - z), z, 0.3, 0.29 + 0.02 * hh(x * 3 + z), 0.3); }
    for (let x = 0; x < 13; x += 0.26) for (let r = 0; r < 3; r++) if (Math.abs(x - 2.45) > 0.5) O.add(pick(NS, hh(x * 3.1 + r * 5.7)), x + (r % 2) * 0.1, -0.28 + r * 0.14, -7.4, 0.25, 0.135, 0.3 - 0.03 * r);
    for (const [x, z, s] of [[0.62, -4.1, 1.0], [2.7, -4.6, 1.15], [4.4, -4.0, 1.2], [6.4, -5.8, 1.3], [1.3, -9.4, 1.5], [3.8, -9.6, 1.6], [7.6, -9.2, 1.6], [5.6, -10.8, 1.7]]) oliveN(O, x, -0.05 * (-2 - z) - 0.05, z, s, x * 3.1 + z);
    for (let i = 0; i < 60; i++) { const x = 0.4 + 5 * hh(i * 1.7), z = -2.4 - 4.5 * hh(i * 2.9); O.add(pick(['#5a7090', '#4a6080', '#6c82a0'], hh(i)), x, -0.05 * (-2 - z) - 0.02, z, 0.02, 0.06 + 0.06 * hh(i * 3), 0.02); }
    jar(O, 1.95, -0.01, -2.6, 1.3, ['#4c6288', '#5a7098', '#42567a']);
    F.dome([[0, '#081030'], [0.3, '#12204e'], [0.44, '#2a4480'], [0.49, '#5a78b0'], [0.5, '#6f8cc0'], [0.53, '#3c5688'], [1, '#141e38']], 30, 260);
    for (let a = -0.1; a < 1.3; a += 0.045) { const h = 1.1 + 0.6 * Math.sin(a * 7) + 0.3 * Math.sin(a * 17); O.add(pick(['#3a5286', '#344a7c', '#40598e'], hh(a * 33)), Math.sin(a) * 22, -1.4, -Math.cos(a) * 22, 1.05, 1.2 + Math.round(h / 0.2) * 0.2, 1.05); }
    const mist = F.spr('#86a6e4', 3.2, 0.4, -11, 9, 0.5, 3.4), newel = F.lamp(V, rx, 0.85, T.z0 + 0.06, 1.1, 0.8); V.done(); O.done();

    // ---- light
    shade(F, [[0, 0, 2.3, 1.1, 0.8], [0, -0.58, 2.1, 0.8, 0.6], [0, -1.2, 1.9, 0.5, 0.6], [-1.75, -0.4, 0.7, 2.2, 0.6], [2.1, -1.1, 0.9, 1.5, 0.7], [1.0, 0.5, 0.5, 0.5, 0.6], [-0.82, 0.72, 0.5, 0.45, 0.6], [-1.45, 1.55, 0.6, 0.6, 0.6], [2.1, 0.1, 0.7, 1, 0.6], [-1.14, -2.35, 0.7, 0.5, 0.6, RF + 0.03]]);
    const spill = F.quad([[dx0 - 0.02, 0.03, B + 0.06], [dx1 + 0.02, 0.03, B + 0.06], [dx1 - 0.28, 0.03, 0.5], [dx0 - 0.75, 0.03, 0.5]], '#6f9cf0', 0.5);
    const wg = [F.wallP('#ff9a48', -0.5, shy + 0.15, B + 0.03, 1.5, 1.5, 0.3), F.wallP('#ff9a48', 0.55, shy + 0.15, B + 0.03, 1.5, 1.5, 0.3), F.wallP('#ff9a48', X - 0.03, 1.2, -0.6, 1.7, 1.5, 0.3, -Math.PI / 2)], hearthG = F.spr('#ff7a2c', cx, HT + 0.14, cz + 0.2, 1.7, 0.4), pool = F.floorP('#ff9a48', 0.05, 0.03, 1.1, 4.2, 3.0, 0.16), candG = F.wallP('#ffa452', -1.35, 0.95, rb + 0.05, 1.8, 1.7, 0.4), stairG = F.spr('#ffa452', -2.05, 2.75, -1.2, 1.7, 0.4);
    const steam = Array.from({ length: 7 }, (_, i) => F.spr('#ffdcb8', cx, HT + 0.5, cz + 0.05, 0.2, 0));
    const dust = F.motes(30, '#ffe0b0', (i, t) => [-1.6 + 3.2 * hh(i * 1.7) + 0.05 * Math.sin(t * 0.4 + i), 0.5 + 1.3 * hh(i * 2.9) + 0.04 * Math.sin(t * 0.6 + i * 2), -1.3 + 2.6 * hh(i * 4.3), 0.004 + 0.005 * hh(i * 3.1)]);
    const L = { table: light('#ffac5c', -0.45, 1.0, 0.35), wallA: light('#ffa452', -0.5, shy + 0.3, B + 0.6), wallB: light('#ffa452', 0.6, shy + 0.3, B + 0.6), hearth: light('#ff7a34', cx, HT + 0.3, cz + 0.45), cand: light('#ffa858', -1.35, 1.0, -2.2), stair: light('#ffb06a', -1.75, 1.35, 0.9), right: light('#ffa858', 1.9, 1.2, -0.3), moon: light('#7aa0f4', 0.85, 0.8, -0.85), front: light('#ffdcb8', 0.2, 1.7, 2.8), top: light('#ffa858', -2.05, 2.9, -0.9) };
    const LATE = new THREE.Color(0.66, 0.68, 0.84), tc = new THREE.Color();
    return { frame(k2, n, M, t) {
      const late = clamp(M.late ?? M.key ?? 0), door = clamp(M.door ?? 0), fr = clamp(M.front ?? 0), lv = lerp(1, 0.46, late);
      tc.copy(WHITE).lerp(LATE, late); for (const K of kits) K.tint(tc, lerp(0.62, 0.55, late));
      backLeaf.rotation.y = 1.83 * door; frontLeaf.rotation.y = Math.PI / 2 - 1.75 * fr; const wh = lerp(0.2, 0.1, late); wax.scale.set(0.06, wh, 0.06); wax.position.set(ccx, G + ccy + wh / 2, ccz); candle.y = ccy + wh;
      const fl = F.burn(lampT, t, lv); for (const o of [lampA, lampB, lampR, newel]) F.burn(o, t, lv); const fc = F.burn(candle, t, lerp(1, 0.85, late));
      L.table.intensity = 1.5 * k2 * lv * fl; L.wallA.intensity = L.wallB.intensity = 0.85 * k2 * lv; L.hearth.intensity = 0.9 * k2 * lerp(1, 0.45, late) * (0.95 + 0.05 * Math.sin(t * 5.1)); L.cand.intensity = 0.75 * k2 * fc; L.stair.intensity = 1.5 * k2 * lv; L.right.intensity = 0.8 * k2 * lv; L.moon.intensity = 0.9 * k2 * door; L.front.intensity = lerp(2.0, 1.75, late) * k2; L.top.intensity = 1.0 * k2 * lerp(1, 0.6, late);
      for (const m of wg) m.material.opacity = 0.26 * lv * fl; hearthG.material.opacity = 0.34 * lerp(1, 0.5, late); candG.material.opacity = 0.42 * fc; pool.material.opacity = 0.17 * lv * fl; stairG.material.opacity = 0.34 * lerp(1, 0.6, late); spill.material.opacity = 0.62 * door; mist.material.opacity = 0.24 + 0.03 * Math.sin(t * 0.5);
      coalM.forEach((m, i) => m.color.set(['#ff8a34', '#ff6a1e', '#ffb050'][i]).multiplyScalar(lerp(1, 0.6, late) * (0.94 + 0.06 * Math.sin(t * 3 + i * 2)))); steam.forEach((m, i) => { const u = (i / 7 + t * 0.17) % 1; m.position.set(cx + 0.06 * Math.sin(u * 5 + i * 2) * (0.4 + u), G + HT + 0.42 + 0.55 * u, cz + 0.05); m.scale.setScalar(0.16 + 0.24 * u); m.material.opacity = 0.2 * (1 - late) * Math.sin(u * 3.14); }); dust(t, 0.34 * lv);
    } };
  }

  // ============================================================ the loft ======================================================
  function makeLoft(grp) {
    const { G, canvasTex, light } = tools(grp), S = LOFT, X = S.x, B = S.back, FZ = S.front, [wx0, wx1, wy0, wy1] = S.win, WT = S.wall, V = kit(grp, G, { E0: 0.24 }), O = kit(grp, G, { basic: true }), F = fxKit(grp, canvasTex, G);
    // ---- shell: plaster back wall with a deep window, plank floor, roof sloping up toward the lens on rafters
    const bw = 0.115, bh = 0.08, roof = (z) => S.h + 0.3 * (z - B), top = 1.64;
    for (let y = 0; y < top; y += bh) for (let x = -X + bw / 2; x < X; x += bw) if (!(x > wx0 && x < wx1 && y + bh / 2 > wy0 && y + bh / 2 < wy1)) V.add(wallTone(y, x), x, y, B - WT / 2 + 0.006 * hh(x * 13.1 + y * 7.7), bw, bh, WT);
    for (const s of [-1, 1]) for (let z = B + 0.1; z < FZ; z += 0.2) for (let y = s < 0 && z < 0.9 ? -2.24 : 0; y < Math.min(3.6, roof(z) + 0.1); y += 0.16) V.add(wallTone(Math.max(0, y), z + s * 3), s * (X + 0.1 - 0.012 * hh(z * 13.1 + y * 7.7 + s)), y, z, 0.2, 0.16, 0.2);
    const hx1 = -1.5, hz0 = -1.0, hz1 = 0.95; for (let x = -X + 0.1, i = 0; x < X; x += 0.2, i++) for (let z = B + 0.25 - 0.3 * (i % 2); z < FZ; z += 0.6) for (const q of [-0.15, 0.15]) if (!(x < hx1 && z + q > hz0 && z + q < hz1)) V.add(pick(WOODL, hh(x * 5.3 + Math.floor(z / 0.6) * 3.1 + i)), x, -0.12, z + q, 0.194, 0.12 + 0.006 * hh(i + z), 0.3);
    const rl = 4, a = Math.atan(0.3), zc = B + rl / 2 * Math.cos(a) - 0.3, yc = roof(zc); V.add('#2a1c12', 0, yc + 0.12, zc, 2 * X, 0.03, rl + 0.6, 0, -a); V.add('#3a2818', 0.3, -0.2, 3.4, 2 * X - 0.9, 0.06, 9.8); for (let x = -X + 0.1; x < X; x += 0.2) V.add(pick(['#8a6c48', '#7c603e', '#967850'], hh(x * 9)), x, yc + 0.06, zc, 0.196, 0.05, rl + 0.5, 0, -a); for (let x = -1.8; x < X; x += 0.6) V.add(pick(WOOD, hh(x * 3)), x, yc - 0.1 + 0.06, zc + 0.2, 0.11, 0.13, rl - 0.05, 0, -a);
    for (let x = -X + 0.1; x < X; x += 0.2) V.add(pick(WOOD, hh(x * 9)), x, roof(zc + rl / 2) - 0.05, (zc + rl / 2 + FZ) / 2, 0.196, 0.06, FZ - zc - rl / 2 + 0.3); V.add(WOOD[3], 0, top - 0.06, B + 0.05, 2 * X, 0.12, 0.12);
    // window: plastered reveal, timber lintel, deep plank sill, shutters folded back on the wall
    const C0 = (wx0 + wx1) / 2, W = wx1 - wx0; for (let i = 0; i < 3; i++) V.add(WOODL[i], C0, wy0 - 0.04, B - WT + 0.06 + i * 0.15, W + (i === 2 ? 0.2 : 0.04), 0.045, 0.148); V.add(WOOD[1], C0, wy0 - 0.1, B + 0.03, W + 0.1, 0.06, 0.08); V.add(WOOD[0], C0, wy1, B - 0.02, W + 0.24, 0.1, 0.12);
    for (const s of [-1, 1]) { V.add(WOOD[1], C0 + s * (W / 2 + 0.03), wy0, B + 0.01, 0.06, wy1 - wy0, 0.07); for (let i = 0; i < 3; i++) V.add(pick(['#6f3a2c', '#7a4232', '#643226'], hh(i + s * 3)), C0 + s * (W / 2 + 0.12 + i * 0.1), wy0 + 0.02, B + 0.03, 0.096, wy1 - wy0 - 0.02, 0.03); for (const y of [0.02, wy1 - wy0 - 0.05]) V.add('#4e261c', C0 + s * (W / 2 + 0.22), wy0 + y, B + 0.052, 0.28, 0.05, 0.016); }

    // ---- stair head: opening in the floor, first steps going down toward the lens, a low plank curb, a warm glow from below
    const sx = (-X + hx1) / 2; for (let i = 1; i < 10; i++) { V.add(pick(WOODL, hh(i * 5)), sx, -i * 0.183 - 0.035, hz0 + (i - 0.5) * 0.2, 0.7, 0.035, 0.22); V.add(WOOD[i % 2 ? 1 : 3], sx, -i * 0.183 - 0.0, hz0 + (i - 1) * 0.2, 0.7, 0.15, 0.02); }
    for (let y = -2.2; y < -0.1; y += 0.16) for (let z = hz0; z < hz1; z += 0.2) V.add(pick(PLB, hh(y * 7 + z * 3)), hx1 + 0.08, y, z + 0.1, 0.1, 0.16, 0.2); for (let z = hz0 + 0.06, i = 0; z < hz1; z += 0.14, i++) V.add(pick(WOOD, hh(i * 3.3)), hx1 + 0.04, 0, z, 0.05, 0.2, 0.135); V.add(WOODL[1], hx1 + 0.04, 0.2, (hz0 + hz1) / 2, 0.09, 0.05, hz1 - hz0 + 0.06); V.add('#1a120c', sx, -2.4, 0.4, 1, 0.1, 3);

    // ---- small table: lamp, half a loaf, an open scroll, a cup; stool, scroll basket
    const [tx, , tz] = S.table, TH = S.tableH; for (let q = 0; q < 3; q++) V.add(WOODL[q], tx, TH - 0.04, tz + (q - 1) * 0.13, 0.56, 0.04, 0.127); for (const p of [-1, 1]) for (const q of [-1, 1]) V.add(WOOD[3], tx + p * 0.23, 0, tz + q * 0.15, 0.05, TH - 0.04, 0.05); V.add(WOOD[1], tx, TH - 0.09, tz + 0.17, 0.5, 0.05, 0.03);
    const lampT = F.lamp(V, tx - 0.17, TH, tz - 0.06, 1.2, 0.9); loaf(V, tx + 0.16, TH, tz + 0.05, 1.05, true); for (let i = 0; i < 5; i++) V.add('#e8cf9a', tx + 0.22 + 0.05 * hh(i), TH, tz + 0.14 * (hh(i * 3) - 0.2), 0.012, 0.008, 0.012);
    V.add(LIN[0], tx - 0.02, TH, tz + 0.09, 0.2, 0.006, 0.13); for (const p of [-1, 1]) V.add(LIN[1], tx - 0.02 + p * 0.105, TH, tz + 0.09, 0.03, 0.03, 0.15); for (let i = 0; i < 4; i++) V.add('#5a4636', tx - 0.02, TH + 0.0065, tz + 0.05 + i * 0.026, 0.14 - 0.03 * hh(i), 0.001, 0.008); jar(V, tx + 0.02, TH, tz - 0.11, 0.42, CLAY);
    V.add(WOODL[0], tx + 0.02, 0.19, tz + 0.46, 0.28, 0.035, 0.24); for (const [p, q] of [[-0.1, 0.08], [0.1, 0.08], [0, -0.08]]) V.add(WOOD[3], tx + 0.02 + p, 0, tz + 0.46 + q, 0.04, 0.19, 0.04);
    // ---- bed, chest, shelf of scrolls, cloak, jars, rug
    const [bx0, bx1, bz0, bz1] = S.bed, bc = (bz0 + bz1) / 2, bd = bz1 - bz0, bm = (bx0 + bx1) / 2, bl = bx1 - bx0; for (const x of [bx0 + 0.03, bx1 - 0.03]) for (const z of [bz0 + 0.03, bz1 - 0.03]) V.add(WOOD[3], x, 0, z, 0.07, x > bm ? 0.42 : 0.28, 0.07); V.add(WOOD[0], bm, 0.08, bz1 - 0.02, bl, 0.06, 0.045); for (const y of [0.24, 0.33]) V.add(WOOD[2], bx1 - 0.03, y, bc, 0.035, 0.06, bd);
    for (let i = 0; i < 12; i++) V.add(pick(LIN, hh(i * 3.3)), bx0 + 0.06 + (i + 0.5) * (bl - 0.12) / 12, 0.13, bc, (bl - 0.12) / 12, 0.1 - 0.005 * hh(i), bd - 0.02); V.add(LIN[2], bx1 - 0.2, 0.22, bc, 0.28, 0.07, 0.42);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) V.add(i === 1 || i === 6 ? '#c9a45e' : pick(['#5c3a30', '#66423a', '#523228'], hh(i * 3 + j * 7)), bx0 + 0.09 + i * 0.088, 0.225 - (j === 8 ? 0.13 : 0), bz0 + 0.04 + j * 0.064, 0.087, j === 8 ? 0.145 : 0.02 + 0.008 * hh(i + j * 3), j === 8 ? 0.02 : 0.066);
    V.add(WOOD[0], 1.95, 0, -0.4, 0.36, 0.26, 0.5); V.add(WOOD[2], 1.95, 0.26, -0.4, 0.4, 0.05, 0.54); for (const z of [-0.55, -0.25]) V.add(BRONZE[1], 1.765, 0.02, z, 0.012, 0.26, 0.04); V.add(LIN[1], 1.95, 0.31, -0.42, 0.26, 0.05, 0.3); V.add('#6a4a30', 1.95, 0.36, -0.42, 0.24, 0.04, 0.28);
    V.add(WOODL[0], 1.3, 1.16, B + 0.1, 0.85, 0.035, 0.2); for (const x of [0.98, 1.62]) V.add(WOOD[3], x, 1.05, B + 0.06, 0.04, 0.11, 0.1); for (let i = 0; i < 5; i++) V.add(LIN[i % 3], 1.0 + i * 0.075, 1.195, B + 0.1, 0.065, 0.065, 0.17); for (let i = 0; i < 4; i++) V.add(LIN[(i + 1) % 3], 1.04 + i * 0.075, 1.26, B + 0.1, 0.065, 0.065, 0.17); jar(V, 1.52, 1.195, B + 0.1, 0.6, CLAY);
    for (let i = 0; i < 6; i++) V.add(pick(['#6a4430', '#5c3a28', '#774e38'], hh(i * 3)), -1.36 + i * 0.05, 0.6 + 0.02 * (i % 3), B + 0.05, 0.05, 0.62 - 0.02 * (i % 3), 0.05 + 0.02 * (i % 2)); V.add(WOOD[3], -1.23, 1.22, B + 0.05, 0.4, 0.05, 0.06);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) { const e = i === 0 || i === 17 || j === 0 || j === 8, d = (i + j) % 6 < 2; V.add(pick(e ? ['#c9a45e', '#bd9852'] : d ? ['#3f6268', '#476c72'] : ['#7c3a30', '#883f34'], hh(i * 3 + j * 7)), -0.66 + i * 0.08, 0.004, -0.62 + j * 0.08, 0.078, 0.014, 0.078); }
    basket(V, -0.62, 0, -1.3, 0.1, 5, 1); for (let i = 0; i < 5; i++) V.add(LIN[i % 3], -0.62 + 0.08 * (hh(i) - 0.5), 0.1, -1.3 + 0.08 * (hh(i * 3) - 0.5), 0.045, 0.26 + 0.06 * hh(i * 7), 0.045, hh(i), 0.1 * (hh(i * 5) - 0.5)); jar(V, 1.98, 0, 0.35, 1.4, CLAY); basket(V, 0.28, 0, 1.95, 0.17, 5, 1.1); for (let i = 0; i < 16; i++) { const b = i * 2.4, q = 0.14 * Math.sqrt(i / 16); V.add(pick(['#efe4cb', '#e2d4b4', '#d8c8a4', '#f5ecd8'], hh(i * 3)), 0.28 + Math.sin(b) * q, 0.17 + 0.05 * (1 - i / 16), 1.95 + Math.cos(b) * q, 0.1, 0.07 + 0.02 * hh(i), 0.1, hh(i)); } jar(V, 0.6, 0, 1.85, 1.1, CLAY); jar(V, 0.64, 0, -1.3, 0.9, CLAY2);
    // low chest under the window: iron-bound, a folded blanket, a bowl of figs
    V.add(WOOD[1], 0.2, 0.02, -1.32, 0.62, 0.24, 0.26); V.add(WOOD[2], 0.2, 0.26, -1.32, 0.66, 0.045, 0.3); for (const x of [0.0, 0.4]) { V.add(BRONZE[1], x, 0.02, -1.185, 0.045, 0.24, 0.012); V.add(BRONZE[1], x, 0.302, -1.32, 0.045, 0.008, 0.3); } V.add(BRONZE[2], 0.2, 0.15, -1.18, 0.07, 0.09, 0.02); cloth(V, 0.34, 0.31, -1.31, 0.27, 0.24, ['#b98a50', '#8a4a3a']); for (const [q, h, y] of [[0.05, 0.02, 0.305], [0.085, 0.03, 0.325]]) V.add(CLAY[1], 0.04, y, -1.32, q * 2, h, q * 1.7); for (let i = 0; i < 6; i++) V.add(pick(['#4a3048', '#5c3a50'], hh(i)), 0.04 + 0.1 * (hh(i * 3) - 0.5), 0.35, -1.32 + 0.08 * (hh(i * 5) - 0.5), 0.04, 0.035, 0.04);

    // ---- night outside: fields rising to a ridge, the road down the hill, walls, olives, hills, stars and moon (flat tones)
    const gy = (D) => S.outY + 0.075 * Math.max(0, D - 12) - 0.02 * Math.max(0, D - 50), roadX = (D) => -0.1 * D + 0.052 * D * Math.sin(D * 0.15 + 1.25), NG = ['#22325a', '#1d2c50', '#283a64', '#1f2f48'], NR = ['#62749c', '#6c7fa8', '#586a92'];
    for (let D = 6; D < 74;) { const s = D < 26 ? 0.5 : 1, w = 0.56 * D + 5; for (let x = -0.1 * D - w; x < -0.1 * D + w; x += s) { const r = Math.abs(x - roadX(D)), f = Math.sin(x * 0.35 + D * 0.12) + Math.sin(D * 0.31); if (r > 0.75 + s * 0.5) O.add(pick(f > 0.9 ? ['#2f4670', '#344c78'] : f < -0.8 ? ['#1a2746', '#17233f'] : NG, hh(x * 5.3 + D * 3.7)), x, gy(D) - 0.5, -D, s + 0.01, 0.5 + 0.06 * hh(x * 3 + D), s + 0.01); } D += s; }
    for (let D = 6; D < 74; D += 0.3) { const x = roadX(D); for (let q = -3; q <= 3; q++) O.add(pick(Math.abs(q) === 3 ? ['#3c4e76', '#45587f'] : NR, hh(D * 7.1 + q * 3)), x + q * 0.25, gy(D) - 0.4, -D, 0.26, 0.42 + 0.012 * hh(D + q), 0.34); for (const s of [-1, 1]) if (hh(Math.floor(D) * 3 + s) < 0.62) O.add(pick(['#4c5f88', '#3c4d74', '#5c7098'], hh(D * 3 + s)), x + s * 1.06, gy(D) - 0.1, -D, 0.26, 0.4 + 0.06 * hh(D * 5), 0.32); }
    for (let i = 0; i < 44; i++) {
      const D = 17 + 50 * hh(i * 2.3), x = -0.1 * D + (hh(i * 4.7) - 0.5) * (0.5 * D + 4); if (Math.abs(x - roadX(D)) < 2.0) continue; const s = 1.1 + 0.7 * hh(i * 3.3);
      if (D < 40) oliveN(O, x, gy(D) - 0.05, -D, s, i * 3.7, 0.2, [['#141f3a', '#182544'], ['#22345a', '#2a3e68'], ['#46608c', '#54709c']], ['#10182e', '#18223c']);
      else { O.add('#131d36', x, gy(D), -D, 0.2, 0.8, 0.2); for (let k = 0; k < 6; k++) O.add(pick(['#1c2b4c', '#263a62', '#33496f'], hh(i + k * 3)), x + (hh(i * 3 + k) - 0.5) * s, gy(D) + 0.6 + 0.16 * k, -D, s * (1.2 - 0.14 * k), 0.4, s); }
    }
    for (const [R, h0, C, fq] of [[78, 3.4, ['#1e3060', '#1a2a56', '#233668'], 9], [90, 7.5, ['#2c427c', '#283c72', '#324a86'], 6]]) for (let q = -0.75; q < 0.75; q += 1.4 / R) { const h = h0 + 1.6 * Math.sin(q * fq + R) + 0.9 * Math.sin(q * fq * 2.7); O.add(pick(C, hh(q * 99 + R)), Math.sin(q) * R, -3, -Math.cos(q) * R, 1.7, 3 + Math.round(h / 0.35) * 0.35, 1.7); }
    F.dome([[0, '#060c28'], [0.25, '#0c1740'], [0.4, '#1a2c64'], [0.47, '#32508e'], [0.5, '#5674b0'], [1, '#0a1024']], 110, 520); const moon = F.spr('#e8eeff', -19, 23, -95, 7, 0.95), moonH = F.spr('#7c98dc', -19, 23, -95, 34, 0.4); moon.renderOrder = moonH.renderOrder = -3; const haze = [F.spr('#5a78b8', -5, 1.6, -66, 46, 0.3, 7), F.spr('#4a66a4', -2, -0.6, -38, 30, 0.2, 4)];
    V.done(); O.done();
    // ---- the line of torches: 12 tiny dark men two abreast, each with a raised light; place and step are closed form in (torches, t)
    const NT = 12, men = Array.from({ length: NT }, (_, i) => {
      const g = new THREE.Group(); grp.add(g); const add = (c, x, y, z, w, h, d) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, fog: false })); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); g.add(m); return m; }, s = i % 2 ? 1 : -1;
      const legs = [add('#0c1122', -0.07, 0, 0, 0.1, 0.26, 0.1), add('#0c1122', 0.07, 0, 0, 0.1, 0.26, 0.1)]; add('#1c1a26', 0, 0.22, 0, 0.32, 0.4, 0.22); add('#3a2420', 0, 0.3, 0.115, 0.2, 0.26, 0.01); add('#2a2228', 0, 0.62, 0, 0.3, 0.28, 0.28); add('#5c4228', 0, 0.82, 0, 0.32, 0.1, 0.3); add('#1c1a26', s * 0.2, 0.46, 0.05, 0.09, 0.1, 0.1); add('#3a281c', s * 0.25, 0.46, 0.08, 0.045, 0.5, 0.045);
      const fl = ['#ff9a30', '#ffc860', '#fff0c0'].map((c, j) => add(c, s * 0.25, 0.94 + j * 0.09, 0.08, 0.15 - 0.045 * j, 0.12, 0.15 - 0.045 * j)); return { g, legs, fl, s, halo: F.spr('#ff9838', 0, 0, 0, 1, 0.8), pool: F.floorP('#ff8a34', 0, 0, 0, 3, 2.2, 0.4) };
    });
    // ---- light
    shade(F, [[tx, tz, 0.9, 0.7, 0.7], [bm, bc + 0.1, 1.6, 1, 0.8], [1.95, -0.4, 0.7, 0.9, 0.6], [tx + 0.02, tz + 0.46, 0.45, 0.4, 0.6], [0, B + 0.15, 4.2, 0.5, 0.5], [-0.62, -1.28, 0.5, 0.4, 0.5]]);
    const wg = F.wallP('#ff9a48', tx - 0.1, 0.75, B + 0.02, 2.0, 1.7, 0.3), stG = F.spr('#ff9a48', sx, -0.5, 0.1, 1.7, 0.4), moonF = F.quad([[wx0 + 0.04, 0.022, B + 0.5], [wx1 + 0.02, 0.022, B + 0.5], [wx1 + 0.5, 0.022, B + 2.2], [wx0 + 0.3, 0.022, B + 2.2]], '#6f94e0', 0.26), shaft = F.quad([[wx0 + 0.05, wy1 - 0.05, B], [wx1 - 0.05, wy1 - 0.05, B], [wx1 + 0.4, 0.03, B + 1.9], [wx0 + 0.3, 0.03, B + 1.9]], '#6888d0', 0.1), sweepP = F.wallP('#ff9a40', 0, 1.0, B + 0.06, 1.1, 1.3, 0), reveal = F.wallP('#ff8a30', 0, 1.1, B + 0.07, 2.2, 2.0, 0);
    const dust = F.motes(24, '#dfe4ff', (i, t) => { const u = hh(i * 2.9); return [-0.3 + 0.9 * hh(i * 1.7) + 0.4 * u + 0.03 * Math.sin(t * 0.4 + i), 1.3 - 1.15 * u + 0.04 * Math.sin(t * 0.6 + i * 2), B + 0.1 + 1.7 * u, 0.004 + 0.005 * hh(i * 3.1)]; });
    const L = { lamp: light('#ffa858', tx, 0.85, tz + 0.5), warm: light('#ffb878', 0.5, 1.5, 1.5), moon: light('#7f9ff0', 0.1, 1.1, B + 0.55), stair: light('#ff9a48', sx, -0.3, 0.2), sweep: light('#ff9038', 0, 1.0, B + 0.6) };
    return { frame(k2, n, M, t) {
      const q = clamp(M.torches ?? 0.35), sw = clamp(M.sweep ?? 0), fl = F.burn(lampT, t, 1); V.tint(WHITE, 0.55);
      men.forEach((m, i) => {
        const row = Math.floor(i / 2), D = lerp(64, 15.5, q) + row * 1.75 + 0.35 * hh(i * 3.1) + (i % 2) * 0.35, x = roadX(D) + m.s * 0.36 + 0.06 * Math.sin(i * 5), y = gy(D) + 0.03, w = t * 5.2 + i * 1.9, f = 0.85 + 0.15 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 4.3 + i), far = clamp(D / 60);
        m.g.scale.setScalar(1.25); m.g.position.set(x, G + y + 0.03 * Math.abs(Math.sin(w)), -D); m.g.rotation.y = (roadX(D - 1) - roadX(D)) * 0.8; m.legs[0].position.z = 0.07 * Math.sin(w); m.legs[1].position.z = -0.07 * Math.sin(w); m.fl.forEach((c, j) => { c.position.x = m.s * 0.25 + 0.012 * j * Math.sin(t * 8 + i + j); c.scale.y = (0.13 - 0.02 * j) * (0.85 + 0.25 * f); });
        m.halo.position.set(x + m.s * 0.31, G + y + 1.3, -D + 0.3); m.halo.scale.setScalar(lerp(1.5, 2.5, far) * (0.9 + 0.1 * f)); m.halo.material.opacity = 0.5 * f; m.pool.position.set(x, G + y + 0.06, -D); m.pool.material.opacity = 0.42 * f;
      });
      const on = ss(0, 0.12, sw) * (1 - ss(0.92, 1, sw)), px = lerp(0.2, -2.0, sw), near = ss(0.55, 1, q); sweepP.position.x = px; sweepP.material.opacity = 0.5 * on * (0.93 + 0.07 * Math.sin(t * 8)); reveal.material.opacity = 0.2 * near * (0.9 + 0.1 * Math.sin(t * 7)); L.sweep.position.x = px; L.sweep.intensity = k2 * (0.8 * on + 0.28 * near * (0.9 + 0.1 * Math.sin(t * 7)));
      L.lamp.intensity = 1.1 * k2 * fl; L.warm.intensity = 1.7 * k2; L.moon.intensity = 0.7 * k2; L.stair.intensity = 0.8 * k2; wg.material.opacity = 0.32 * fl; stG.material.opacity = 0.34; moonF.material.opacity = 0.26; shaft.material.opacity = 0.09 + 0.01 * Math.sin(t * 0.6); haze.forEach((m, i) => { m.material.opacity = [0.32, 0.2][i] * (1 + 0.08 * Math.sin(t * 0.4 + i * 2)); }); dust(t, 0.45);
    } };
  }

  // ============================================================ the arena =====================================================
  function makeArena(grp) {
    const { G, canvasTex, light } = tools(grp), S = ARENA, { cz, rx, rz, wallH: WH, gateW: GW, gateH: GH } = S, GZ = cz - rz, V = kit(grp, G, { E0: 0.42, shadow: false }), SA = kit(grp, G, { E0: 0.5, shadow: false }), F = fxKit(grp, canvasTex, G);
    const SAND = ['#cdb184', '#c8ab7d', '#d3b88d', '#c4a678', '#cbae81'], SUN = ['#d6c5a2', '#cebc98', '#dccdac', '#c8b590', '#d2c09c'], SHD = ['#8f8a8c', '#878387', '#979192', '#807c82', '#8b8688'], DRK = '#3c3840', dk = (c, k) => mixHex(c, '#4a4450', k);
    /** point on the wall line at angle a (0 = gate end), pushed out by o; ry, inward normal */
    const at = (a, o = 0) => { const x = rx * Math.sin(a), z = cz - rz * Math.cos(a), nx = -x / (rx * rx), nz = -(z - cz) / (rz * rz), l = Math.hypot(nx, nz); return [x - nx / l * o, z - nz / l * o, Math.atan2(nx, nz), nx / l, nz / l]; };
    const ring = (o, w, fn) => { const A = 2.15; let a = -A, i = 0; while (a < A) { const da = w / Math.hypot((rx + o) * Math.cos(a), (rz + o) * Math.sin(a)); fn(a + da / 2, i++, ...at(a + da / 2, o)); a += da; } };
    const tone = (nx, nz, j, d = 0) => mixHex(pick(SHD, j), pick(SUN, j), clamp(0.42 - 1.0 * nx - 0.1 * nz) - d), lit = (nx, nz) => clamp(0.42 - 1.0 * nx - 0.1 * nz);   // sun from the left: the right bank is lit, the left in shade

    // ---- sand: long raked strips running to the gate (fine ridges round the mark, broad tiles far out), one trail of footprints from the gate
    const inside = (x, z, m = 0) => (x / (rx - m)) ** 2 + ((z - cz) / (rz - m)) ** 2 < 1;
    // base sand in soft low tiles, then thin raked ridges on it (pitch 0.11 near the mark, 0.34 far out) with small breaks
    const near = (x, z) => Math.abs(x) < 3.2 && z > -7 && z < 10.6, hum = (x, z) => 0.5 + 0.28 * Math.sin(x * 0.7 + 1.3 * Math.sin(z * 0.23)) + 0.22 * Math.sin(z * 0.41 + x * 0.3), sand = (x, z, j) => mixHex(pick(SAND, 0.25 + 0.5 * j), hum(x, z) > 0.5 ? '#d9c196' : '#bb9c6e', 0.5 * Math.abs(hum(x, z) - 0.5) * 2);
    for (let r = 0, z = -15; z < 18.5; z += 0.7, r++) for (let x = -15 + 0.35 * (r % 2); x < 15; x += 0.7) if (inside(x, z, -1.2) && !(Math.abs(x) < 2.9 && z > -6.7 && z < 10.2)) SA.add(sand(x, z, hh(x * 3.1 + z * 7.7)), x, -0.3, z, 0.705, 0.3 - 0.004 * hh(x * 7 + z * 3), 0.705);
    for (let r = 0, z = -7; z < 10.8; z += 0.3, r++) for (let x = -3.3 + 0.15 * (r % 2); x < 3.4; x += 0.3) SA.add(sand(x, z, hh(x * 5.1 + z * 3.3)), x, -0.3, z, 0.302, 0.3 - 0.003 * hh(x * 9 + z * 5), 0.302);
    const wave = (z) => 0.1 * Math.sin(z * 1.1) + 0.05 * Math.sin(z * 2.3 + 1), wv = (z) => Math.atan(0.11 * Math.cos(z * 1.1) + 0.115 * Math.cos(z * 2.3 + 1));   // every rake line bends the same way
    for (let z = -7; z < 10.6; z += 0.3) { const a = wv(z + 0.15), w = wave(z + 0.15); for (let i = -30; i <= 30; i++) { const j = hh(i * 1.9 + Math.floor(z / 1.2) * 8.3); if (j < 0.05) continue; SA.add(j < 0.5 ? '#d8bf94' : '#d4ba8e', i * 0.1 + w, -0.004, z + 0.15, 0.034, 0.011, 0.31, a); SA.add('#bb9d6e', i * 0.1 + w + 0.027, -0.004, z + 0.15, 0.022, 0.006, 0.31, a); } }
    for (let z = -14.4; z < 17.5; z += 0.6) { const a = wv(z + 0.3), w = wave(z + 0.3); for (let i = -52; i <= 52; i++) { const x = i * 0.27 + w, zc = z + 0.3; if (!inside(x, zc, 0.4) || near(x, zc)) continue; SA.add(hh(i + Math.floor(z / 1.8) * 3) < 0.5 ? '#d8bf94' : '#d3b98d', x, -0.004, zc, 0.07, 0.014, 0.62, a); SA.add('#bd9f71', x + 0.055, -0.004, zc, 0.045, 0.007, 0.62, a); } }
    for (let z = -13.4, i = 0; z < -0.5; z += 0.3, i++) { const x = (i % 2 ? 0.08 : -0.08) + 0.05 * Math.sin(z * 0.6) * ss(0, 3, -z), q = 0.1 * (i % 2 ? 1 : -1); SA.add('#b08f5e', x, -0.002, z, 0.062, 0.005, 0.09, q); SA.add('#a88656', x, -0.002, z - 0.065, 0.05, 0.005, 0.035, q); SA.add('#e2cca2', x, -0.002, z + 0.052, 0.066, 0.008, 0.014, q); }
    for (let i = 0; i < 260; i++) { const s = 0.01 + 0.018 * hh(i * 5.3) ** 2; SA.add(pick(['#a98b5e', '#e0cba2', '#9a7c50', '#bfa274'], hh(i * 7.1)), (hh(i * 1.31) - 0.5) * 9, 0, -9 + 16 * hh(i * 2.71), s * 1.3, s * 0.7, s); }

    // ---- podium wall: base course, big ashlar, a worn red painted band, cornice and parapet
    const gap = (a) => Math.abs(rx * Math.sin(a)) < 2.6 && Math.cos(a) > 0;
    for (let r = 0; r < 6; r++) ring(0.3, 0.95, (a, i, x, z, ry, nx, nz) => {
      if (gap(a)) return; const j = hh(i * 3.1 + r * 7.7), o = r === 0 ? 0.08 : 0.04 * j;
      V.add(r === 4 && j > 0.1 ? mixHex(pick(['#74454a', '#6c3f46', '#7c4c50'], j), pick(['#a85a46', '#9e5240', '#b0644e'], j), lit(nx, nz)) : tone(nx, nz, j, r === 0 ? 0.06 : 0), x + nx * o, r * 0.42, z + nz * o, 0.935, r === 5 ? 0.3 : 0.412, 0.6, ry);
      V.add(dk(tone(nx, nz, j), 0.25), x + nx * (o + 0.006), r * 0.42 + 0.02, z + nz * (o + 0.006), 0.935, 0.03, 0.6, ry);
    });
    ring(0.2, 1.1, (a, i, x, z, ry, nx, nz) => { if (gap(a)) return; V.add(tone(nx, nz, hh(i * 3), -0.15), x, WH - 0.36, z, 1.1, 0.12, 0.72, ry); V.add(tone(nx, nz, hh(i * 7), -0.1), x, WH - 0.24, z, 1.09, 0.24, 0.4, ry); });
    // ---- tiers: two banks of seats with stair aisles, a walkway wall with dark doorways between them, a colonnade along the rim. Nobody.
    const aisle = (a) => Math.abs(((a / 0.27 + 100.5) % 1) - 0.5) < 0.075;
    const row = (o, y, h, w) => ring(o, w, (a, i, x, z, ry, nx, nz) => { if (gap(a) && o < 2.6) return; const j = 0.2 + 0.6 * hh(i * 3.7 + o * 9.1), s = aisle(a), T = tone(nx, nz, j), lf = lit(nx, nz); V.add(T, x, y, z, w - 0.006, h, 0.86, ry); V.add(dk(T, 0.5), x + nx * 0.437, y, z + nz * 0.437, w, h * 0.5, 0.02, ry); V.add(mixHex(T, lf > 0.4 ? '#f0e4c6' : '#b0aaa8', 0.5), x + nx * 0.44, y + h - 0.075, z + nz * 0.44, w, 0.08, 0.05, ry); if (s) { V.add(mixHex(T, lf > 0.4 ? '#f2e8ce' : '#b8b2ae', 0.6), x + nx * 0.5, y, z + nz * 0.5, 0.7, h * 0.5, 0.22, ry); V.add(mixHex(T, lf > 0.4 ? '#f2e8ce' : '#b8b2ae', 0.6), x + nx * 0.3, y + 0.01, z + nz * 0.3, 0.7, h, 0.3, ry); } });
    for (let r = 0; r < 5; r++) row(1.0 + r * 0.82, WH - 0.35 + r * 0.46, 0.5, 1.02); const Y2 = WH + 5 * 0.46;
    ring(5.1, 0.9, (a, i, x, z, ry, nx, nz) => { for (let r = 0; r < 2; r++) V.add(tone(nx, nz, hh(i * 3 + r * 5), 0.05), x, Y2 - 0.4 + r * 0.6, z, 0.98, 0.595, 0.6, ry); if (i % 6 === 3) { V.add(DRK, x + nx * 0.31, Y2 - 0.35, z + nz * 0.31, 0.72, 1.05, 0.03, ry); V.add(DRK, x + nx * 0.31, Y2 + 0.7, z + nz * 0.31, 0.46, 0.14, 0.03, ry); } });
    for (let r = 0; r < 5; r++) row(5.9 + r * 0.82, Y2 + 0.4 + r * 0.5, 0.54, 1.15); const Y3 = Y2 + 3.0;
    ring(10.4, 1.35, (a, i, x, z, ry, nx, nz) => {
      const j = hh(i * 4.1), T = tone(nx, nz, j, -0.05); V.add(dk(tone(nx, nz, j), 0.55), x - nx * 1.1, Y3 - 0.3, z - nz * 1.1, 1.75, 2.55, 0.2, ry); V.add(T, x, Y3 - 0.4, z, 1.34, 0.4, 0.7, ry); V.add(T, x, Y3, z, 0.4, 0.12, 0.4, ry); for (let q = 0; q < 4; q++) V.add(tone(nx, nz, hh(i + q * 3), -0.05), x, Y3 + 0.12 + q * 0.42, z, 0.27 - 0.01 * q, 0.415, 0.27 - 0.01 * q, ry);
      V.add(T, x, Y3 + 1.8, z, 0.42, 0.12, 0.42, ry); V.add(tone(nx, nz, hh(i * 5), -0.1), x, Y3 + 1.92, z, 1.345, 0.3, 0.6, ry); V.add(tone(nx, nz, hh(i * 9), -0.2), x + nx * 0.05, Y3 + 2.22, z + nz * 0.05, 1.345, 0.12, 0.8, ry);
    });

    // ---- the gate: tall masonry front, round arch, pilasters, cornice, plain attic; a vaulted passage and daylight beyond; two plank leaves that swing into the arena
    const gr = GW / 2, sp = GH - gr, arch = (x) => (Math.abs(x) >= gr ? 0 : sp + Math.sqrt(gr * gr - x * x)), gz = GZ + 0.15, AT = 5.6;
    for (let x = -2.7; x < 3; x += 0.4) for (let y = 0, r = 0; y < AT; y += 0.35, r++) { const xx = x + (r % 2 ? 0.1 : -0.1), j = hh(x * 3.3 + y * 7.1); if (y + 0.2 < Math.max(arch(xx), arch(xx - 0.12), arch(xx + 0.12))) continue; V.add(mixHex(pick(SHD, j), pick(SUN, j), 0.62), xx, y, gz - 0.6 + 0.03 * j, 0.395, 0.345, 1.3); }
    for (let i = 0; i <= 14; i++) { const q = Math.PI * i / 14; V.add(i === 7 ? '#efe8d8' : SUN[i % 5], Math.cos(q) * (gr + 0.13), sp + Math.sin(q) * (gr + 0.13) - 0.17, gz + 0.04, 0.38, 0.34, 0.24, 0, 0, q); }
    for (const s of [-1, 1]) { for (let r = 0; r < 6; r++) V.add(SUN[(r + (s > 0 ? 1 : 0)) % 5], s * (gr + 0.14), r * sp / 6, gz + 0.04, 0.34, sp / 6 - 0.008, 0.24); for (let r = 0; r < 10; r++) V.add(SUN[(r * 2) % 5], s * 2.6, 0.3 + r * 0.42, gz + 0.12, 0.5, 0.412, 0.3); V.add(SUN[2], s * 2.6, 0, gz + 0.15, 0.66, 0.3, 0.42); V.add(SUN[2], s * 2.6, 4.5, gz + 0.15, 0.66, 0.16, 0.42); }
    for (const [y, h, d, w] of [[4.66, 0.2, 0.5, 6.2], [4.86, 0.12, 0.7, 6.5], [AT, 0.16, 0.5, 6.1], [AT + 0.16, 0.1, 0.66, 6.3]]) for (let i = 0; i < 10; i++) V.add(SUN[(i * 3 + 2) % 5], -w / 2 + (i + 0.5) * w / 10, y, gz - 0.1 + d / 4, w / 10 - 0.006, h, 1.0 + d / 2); for (let i = -7; i <= 7; i++) V.add(dk(SUN[(i + 7) % 5], i % 2 ? 0.3 : 0.12), i * 0.36, 5.06, gz + 0.08, 0.24, 0.4, 0.05);
    const dayT = canvasTex(256, 320, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#cfe6f6'], [0.4, '#eef6f6'], [0.62, '#fffdf2'], [0.7, '#fff6dc'], [1, '#fbeccb']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); const bl = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, a, b); };
      for (let x = 0; x < w; x += 8) { const y = h * (0.62 - 0.07 * Math.sin(x * 0.02) - 0.03 * Math.sin(x * 0.055)); bl(x, y, 8, h * 0.72 - y, hh(x) < 0.5 ? '#c4d8cc' : '#cfdfd0'); } for (let x = 0; x < w; x += 8) { const y = h * (0.69 - 0.03 * Math.sin(x * 0.035 + 2)); bl(x, y, 8, h - y, pick(['#cdd6a4', '#d8deb0', '#c3cf9c'], hh(x * 3))); }
      for (let y = h * 0.69; y < h; y += 8) { const u = (y / h - 0.69) / 0.31, ww = lerp(10, 120, u); bl(w * 0.5 - ww / 2 + 14 * Math.sin(u * 4), y, ww, 8, hh(y) < 0.5 ? '#fff6de' : '#fbeed0'); } for (const [x, s] of [[46, 1], [66, 0.8], [196, 1.1], [222, 0.85]]) for (let i = 0; i < 9; i++) { const u = 7 - Math.abs(i - 4); bl(x - u * 1.7 * s, h * 0.72 - i * 9 * s, u * 3.4 * s, 9 * s, i % 2 ? '#8fae8c' : '#9dba98'); }
    });
    const day = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5), new THREE.MeshBasicMaterial({ map: dayT, fog: false })); day.position.set(0, G + 2.3, GZ - 3.6); grp.add(day);
    for (let z = GZ - 3.4; z < GZ - 0.4; z += 0.5) { for (const s of [-1, 1]) for (let y = 0; y < sp + 0.8; y += 0.5) V.add(pick(['#f0e6cc', '#e4d9bd', '#f6eed8'], hh(z * 3 + y * 5 + s)), s * (gr + 0.28), y, z, 0.5, 0.495, 0.495); SA.add('#f4e8cc', 0, -0.2, z, 3.6, 0.2, 0.5); for (let i = 0; i < 7; i++) { const q = Math.PI * (i + 0.5) / 7; V.add(SUN[(i + 2) % 5], Math.cos(q) * (gr + 0.25), sp + Math.sin(q) * (gr + 0.25) - 0.4, z, 0.45, 0.8, 0.5, 0, 0, q); } }
    const leaf = (s) => { const g = new THREE.Group(); g.position.set(s * gr, 0, gz + 0.1); grp.add(g); const K = kit(g, G, { E0: 0.34, shadow: false }), n = 6, w = gr / n; for (let i = 0; i < n; i++) { const x = -s * (i + 0.5) * w; K.add(pick(['#7c5a3a', '#6c4d30', '#8a6644', '#5f432a'], hh(i * 3 + s)), x, 0.02, 0, w - 0.01, arch(s * gr + x) - 0.06, 0.1); } for (const y of [0.35, 1.15, 1.95]) { K.add('#3c3632', -s * gr / 2, y, 0, gr - 0.06, 0.12, 0.13); for (let i = 0; i < n; i++) K.add('#b08a4c', -s * (i + 0.5) * w, y + 0.035, 0, 0.05, 0.05, 0.16); } K.done(); return g; }, leaves = [leaf(-1), leaf(1)];

    // ---- tribunal: stone platform joined to the wall, steps, chair, wine and cream awning with a drape behind it
    const Q = S.tribunal, [qx0, qx1] = Q.x, [qz0, qz1] = Q.z, WINE = ['#7a2630', '#6a1f2a', '#883038'], CR = ['#efe4cb', '#e4d6b8'], gx = S.governor[0];
    for (let x = qx0 + 0.2; x < qx1; x += 0.4) for (let r = 0; r < 3; r++) V.add(mixHex(pick(SHD, hh(x * 3 + r)), pick(SUN, hh(x * 5 + r * 3)), 0.75), x + (r % 2) * 0.1 - 0.05, r * 0.33, (qz0 + qz1) / 2, 0.39, 0.325, qz1 - qz0); for (let x = qx0 + 0.13; x < qx1; x += 0.28) V.add(SUN[Math.floor(hh(x * 9) * 5)], x, Q.h - 0.11, (qz0 + qz1) / 2 + 0.03, 0.275, 0.11, qz1 - qz0 + 0.14);
    for (let k = 0; k < 4; k++) for (let i = 0; i <= 12; i++) { const u = i / 12, x = qx0 + 0.15 + (k + u) * 0.625, y = Q.h - 0.22 - 0.26 * Math.sin(u * Math.PI); V.add(pick(['#6f8a58', '#5e7a4a', '#84a068'], hh(i * 3 + k)), x, y, qz1 + 0.04, 0.075, 0.075 + 0.02 * hh(i + k), 0.07, 0, 0, hh(i * 7)); if (i === 0 || i === 12) V.add('#c9a45e', x, y - 0.02, qz1 + 0.05, 0.09, 0.09, 0.07); else if (i % 4 === 2) V.add('#a85a46', x, y - 0.02, qz1 + 0.085, 0.035, 0.035, 0.03); }   // leaf garland on the front
    for (let i = 0; i < 5; i++) V.add(SUN[(i * 2) % 5], qx0 - 0.16 - i * 0.2, 0, qz1 - 0.6, 0.32, Q.h - (i + 1) * 0.183, 0.9); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) V.add(i === 0 || i === 8 ? '#c9a45e' : pick(WINE, hh(i * 3 + j)), gx - 0.64 + i * 0.16, Q.h, qz1 - 0.1 - j * 0.2, 0.158, 0.012, 0.198);
    for (const x of [qx0 + 0.15, qx1 - 0.15]) for (const z of [qz1 - 0.15, qz1 - 2.1]) { for (let r = 0; r < 5; r++) V.add(r % 2 ? '#8a6240' : '#7a5636', x, Q.h + r * 0.42, z, 0.11, 0.42, 0.11); V.add('#c9a45e', x, Q.h + 2.1, z, 0.17, 0.08, 0.17); }
    for (let i = 0; i < 12; i++) { const x = qx0 + 0.02 + (i + 0.5) * (qx1 - qx0 - 0.04) / 12, C = i % 2 ? CR : WINE; for (let j = 0; j < 4; j++) V.add(pick(C, hh(i + j * 3)), x, Q.h + 2.2 + 0.05 * Math.abs(j - 1.5), qz1 - 0.3 - j * 0.56, 0.228, 0.05, 0.57); V.add(pick(C, hh(i * 5)), x, Q.h + 1.94 - 0.05 * (i % 2), qz1 - 0.02, 0.228, 0.27 + 0.05 * (i % 2), 0.03); for (let j = 0; j < 5; j++) V.add(pick(WINE, hh(i * 3 + j * 7)), x, Q.h + j * 0.43, qz1 - 2.3 + 0.03 * (i % 2), 0.23, 0.432, 0.05); V.add('#c9a45e', x, Q.h + 0.16, qz1 - 2.265 + 0.03 * (i % 2), 0.23, 0.05, 0.03); }
    const cz2 = S.governorSeat[2] - 0.05; V.add('#e8dcc0', gx, Q.h + 0.24, cz2, 0.5, 0.06, 0.4); V.add(WINE[0], gx, Q.h + 0.3, cz2, 0.44, 0.04, 0.36); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) V.add('#d8c8a4', gx + s * (0.2 - 0.04 * Math.abs(i - 2)), Q.h + i * 0.05, cz2 + 0.14, 0.06, 0.052, 0.06); V.add('#d8c8a4', gx + s * 0.22, Q.h, cz2 - 0.15, 0.06, 0.62, 0.06); V.add('#c9a45e', gx + s * 0.22, Q.h + 0.62, cz2 - 0.15, 0.09, 0.07, 0.09); } V.add('#d8c8a4', gx, Q.h + 0.4, cz2 - 0.15, 0.4, 0.2, 0.04);
    for (const x of [qx0 + 0.45, qx1 - 0.45]) { for (const [r, h, y] of [[0.14, 0.06, 0], [0.07, 0.1, 0.06], [0.14, 0.1, 0.16], [0.18, 0.12, 0.26], [0.2, 0.04, 0.38]]) { V.add(BRONZE[1], x, Q.h + y, qz1 - 0.42, r * 2, h, r * 1.3); V.add(BRONZE[0], x, Q.h + y, qz1 - 0.42, r * 1.3, h, r * 2); } for (let i = 0; i < 22; i++) { const b = i * 2.4, r = 0.17 * Math.sqrt(i / 22); V.add(pick(['#6f8a58', '#5e7a4a', '#84a068'], hh(i * 3)), x + Math.sin(b) * r, Q.h + 0.4 + 0.22 * (1 - i / 22) + 0.04 * hh(i), qz1 - 0.42 + Math.cos(b) * r, 0.09, 0.08, 0.09); } }
    V.done(); SA.done();

    // ---- pale sky with thin high cloud, shade of the left tiers over the sand, gate light, dust
    F.dome([[0, '#5f96c8'], [0.2, '#78a9d2'], [0.34, '#98c0dc'], [0.44, '#bcd6e2'], [0.5, '#e0e2d8'], [0.52, '#d8cfb8'], [1, '#b8a884']], 90); const cl = kit(grp, G, { basic: true });
    for (const [ad, y, n, s] of [[-30, 26, 9, 1], [-12, 33, 11, 1.2], [9, 25, 8, 0.9], [26, 31, 10, 1.1], [44, 25, 8, 1], [-48, 31, 9, 1.1], [0, 40, 9, 1.2]]) for (let i = 0; i < n; i++) { const b = (ad + (i - n / 2) * 2.6 * s) * Math.PI / 180, u = 1 - Math.abs(i - n / 2) / (n / 2); cl.add(hh(i + ad) < 0.5 ? '#e4eeee' : '#eef3ee', Math.sin(b) * 72, y + 0.5 * Math.sin(i * 1.7 + ad), -Math.cos(b) * 72, 3.6 * s, 0.35 + 0.6 * u * hh(i * 3 + ad), 1.4); } cl.done();
    { const pos = [], idx = [], N = 60; for (let i = 0; i <= N; i++) { const [x, z, , nx] = at(-2.1 + 2.02 * i / N, 0.02), w = 6.2 * ss(0, 0.75, Math.max(0, nx)) + 0.3; pos.push(x, G + 0.024, z, x + w, G + 0.024, z + w * 0.4); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#4c4a62', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = 1; m.frustumCulled = false; grp.add(m); }
    shade(F, [[5.4, -8.9, 3.6, 1.0, 0.45], [3.4, -9.8, 1.6, 1.4, 0.4]]); const foot = F.floorP('#3a2a1c', 0, 0.026, 0, 0.8, 0.42, 0.85, false), foot2 = F.floorP('#3e3026', 0.45, 0.025, 0.2, 1.3, 0.34, 0.6, false);
    const path = F.quad([[-1.55, 0.03, GZ + 0.3], [1.55, 0.03, GZ + 0.3], [2.6, 0.03, 2.2], [-2.6, 0.03, 2.2]], '#fff0cc', 0.5), glow = F.spr('#fff4d8', 0, 2.1, GZ + 0.5, 8.5, 0.5), shafts = [-1, 0, 1].map((q) => F.quad([[q * 0.9 - 0.5, 3.4, GZ + 0.2], [q * 0.9 + 0.5, 3.4, GZ + 0.2], [q * 1.5 + 1, 0.04, GZ + 7], [q * 1.5 - 1, 0.04, GZ + 7]], '#fff2d4', 0.14)), slit = F.spr('#fff2d0', 0, 1.6, gz + 0.3, 0.5, 0.5, 4.4);
    const haze = F.spr('#fff6e4', 0, 1.2, GZ + 2, 26, 0.1, 5), dust = F.motes(60, '#fffaf0', (i, t) => [((hh(i * 1.7) * 10 + t * (0.05 + 0.07 * hh(i))) % 10) - 5, 0.1 + 2.4 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.7 + i), -10 + 13 * hh(i * 4.3), 0.006 + 0.01 * hh(i * 3.1)]);
    const sun = light('#fff2dc', -9, 16, -3), fill = light('#e8eef4', 3, 7, 9), gl = light('#fff0d0', 0, 1.8, GZ + 1.6);
    return { frame(k2, n, M, t) {
      const g = clamp(M.gate ?? 1), b = ss(0.02, 0.75, g), P = M.shadow === undefined ? S.prisoner : M.shadow; V.tint(WHITE, 0.8); SA.tint(WHITE, 0.8);
      leaves.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * 1.92 * (g * g * (3 - 2 * g)); }); sun.intensity = 70 * k2; fill.intensity = 12 * k2; gl.intensity = 5 * k2 * b;
      day.material.color.setScalar(lerp(0.9, 1, b)); path.material.opacity = 0.42 * b; glow.material.opacity = 0.42 * b * (1 + 0.04 * Math.sin(t * 0.7)); shafts.forEach((m, i) => { m.material.opacity = 0.12 * b * (1 + 0.12 * Math.sin(t * 0.5 + i * 2)); }); slit.material.opacity = 0.5 * (1 - b); haze.material.opacity = 0.05 + 0.07 * b; dust(t, 0.5);
      foot.visible = foot2.visible = !!P; if (P) { const [x, z] = P.length > 2 ? [P[0], P[2]] : P; foot.position.set(x, G + 0.026, z); foot2.position.set(x + 0.45, G + 0.025, z + 0.16); }
    } };
  }
  return { makeHouse, makeLoft, makeArena };
}
