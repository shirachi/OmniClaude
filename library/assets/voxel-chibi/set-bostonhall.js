// @reel nobody-went-home
// set-bostonhall.js: a Tremont Temple-like hall in Boston, 1863, evening, for the Fjällbacka adapter: spots `bostonHall` (door end) and `bostonStage` (podium end).
// Factory gets { THREE, tools, hh }. This file imports nothing and touches no browser global at top level (perf modules and acting.mjs import it in node).
// Everything is a pure function of (mood, t). All voxels are InstancedMesh with instanceColor and ONE light shader (gas lamps, blue door light, travelling gold front),
// so the light can change row by row. Camera az 0 looks toward -z. Ground G = -0.8. Heights below are above the ground.
//
// HALL mood keys: crowd 0..1 · up 0..1 sit -> stand · turn 0..1 face lens -> backs, facing the door · droop 0..1 (row by row) · cheer 0..1 · fold 0..1 · clear [z0, z1] (rows left empty
//   near the aisle for actor cards) · gas 0..1 · clock hours · door 0 shut .. 1 open · handle 0..1 · under 0..1 gold line under the shut door · lightZ (z of the gold light front; null off)
//   · full 0..1 (whole hall gold).
// STAGE mood keys: gas, spot 0..1, heads 0..1 (front rows seen from behind), droop 0..1, crowd (chair sitters).
export const GROUND = -0.8;
const G0 = GROUND;

const ROWS = [-5.9, -4.95, -3.98, -3.02, -2.07, -1.25, -0.4, 0.55, 1.5];   // bench rows (seat centre z), back (door) to front
const seatX = [-1.86, -1.34, -0.82, 0.82, 1.34, 1.86], backX = [-1.84, -1.32, -0.8, 0.8, 1.32, 1.84];

export const HALL = {
  x: 4.2, back: -7, h: 4.6, aisle: 0.55, rows: ROWS, sitY: 0.03,
  door: { x: 0, z: -7, w: 1.0, h: 1.75 }, clock: { at: [0, G0 + 2.75, -6.9], r: 0.62 }, board: { at: [-1.1, G0 + 1.3, -6.86], w: 0.9, h: 0.6 },
  usher: [0.24, G0, -6.72],
  backRow1: backX.map((x) => [x, G0, -4.95]), backRow2: backX.map((x) => [x, G0, -5.9]),
  frontRow: seatX.map((x) => [x, G0, 0.55]),
  aisleRun: [[0, G0, -6.8], [0, G0, -5.2], [0, G0, -3.5], [0, G0, -2.0], [0, G0, -0.6]],
  cams: {
    hook: { pos: [0.02, G0 + 1.36, -2.35], look: [0.06, G0 + 0.72, -6.72], fov: 57, roll: 0 },
    front: { pos: [0.72, G0 + 1.08, 3.3], look: [1.32, G0 + 0.66, 0.55], fov: 49, roll: 0 },
    clock: { pos: [-1.15, G0 + 1.38, -0.3], look: [0, G0 + 2.08, -7], fov: 34, roll: 0 },
    hold: { pos: [0, G0 + 2.2, 3.5], look: [0, G0 + 0.82, -7], fov: 39, roll: 0 },
    door: { pos: [-0.48, G0 + 1.2, -3.4], look: [-0.5, G0 + 0.3, -7], fov: 53, roll: 0 },
    run: { pos: [0.05, G0 + 1.85, 1.1], look: [0, G0 + 0.6, -4.4], fov: 52, roll: 0 },
    wide: { pos: [0, G0 + 2.45, 4.4], look: [0, G0 + 1.3, -7], fov: 50, roll: 0 },
  },
};
export const STAGE = {
  platform: 0.35, wallZ: -1.1, wall: { at: [0, G0 + 0.35 + 1.3, -1.09], w: 4, h: 2.6 }, x: 3.2,
  speaker: [0, G0 + 0.35, 0], lectern: [0, G0 + 0.35, 0.36], chairs: [[-1.16, G0 + 0.35, -0.6], [1.52, G0 + 0.35, -0.6]], rows: [2.9, 3.65, 4.4],
  cams: {
    low: { pos: [0.32, G0 + 0.62, 2.45], look: [0, G0 + 1.08, 0], fov: 40, roll: 0 },
    wall: { pos: [0, G0 + 1.4, 5.5], look: [0, G0 + 1.42, -1.1], fov: 44, roll: 0 },
    behind: { pos: [0.1, G0 + 1.45, 5.4], look: [0, G0 + 0.95, 0], fov: 43, roll: 0 },
  },
};
export const BHALL_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 30], room: 'bostonHall' };
export const BSTAGE_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 30], room: 'bostonStage' };

const base = { lift: '#080503', hour: 23.5, key: 0, fog: '#150e09', crowd: 1, up: 0, turn: 0, droop: 0, cheer: 0, fold: 0, clear: null, clock: 7, door: 0, handle: 0, under: 0, lightZ: null, full: 0, spot: 0, heads: 1 };
// card = lamp light on the actor cards. It carries the INVERSE of fjGain's warmth on purpose: the set stays warm, skin stays as drawn (check: reels/nobody-went-home/skin.mjs)
export const BHALL_MOODS = {
  hallWarm: { ...base, gain: '#ffe8c8', sat: 0.98, exposure: 1.0, vig: 0.28, fjGain: '#fff0dc', fjExposure: 1.0, card: [0.92, 1.08, 1.24], gas: 1 },
  hallLow: { ...base, gain: '#f2dcc8', sat: 0.94, exposure: 0.96, vig: 0.36, fjGain: '#f6e6d6', fjExposure: 1.0, card: [0.94, 1.18, 1.32], gas: 0.55 },
  hallBlue: { ...base, gain: '#c8d2ee', sat: 0.96, exposure: 0.92, vig: 0.34, fjGain: '#e0e8ff', fjExposure: 1.08, card: [0.6, 0.67, 0.92], gas: 0.25 },
  hallGold: { ...base, gain: '#fff0c8', sat: 0.94, exposure: 1.0, vig: 0.22, fjGain: '#fff4da', fjExposure: 1.0, card: [0.91, 1.07, 1.34], gas: 1, full: 1 },
};
/** a mood with its hall keys set: hallMood('hallBlue', { door: 1, turn: 1 }); also takes an object (a moodMix result), but spread the hall keys on AFTER moodMix */
export const hallMood = (name = 'hallWarm', keys = {}) => ({ ...(typeof name === 'string' ? BHALL_MOODS[name] : name), ...keys });

export function bostonHallSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);

  /** shared light uniforms + the voxel material */
  function lightRig() {
    const U = { uGas: { value: 1 }, uDoor: { value: 0 }, uFull: { value: 0 }, uFront: { value: 0 }, uLightZ: { value: -7 }, uSpot: { value: 0 }, uKey: { value: 0 }, uUnder: { value: 0 }, uRim: { value: 1 }, uLamps: { value: Array.from({ length: 12 }, () => V(0, 40, 0)) } };
    const mat = (selfLit = 0, off = [0, 0, 0]) => {
      const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U, { uOff: { value: V(...off) } });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP;\nvarying vec3 vBN;\nuniform vec3 uOff;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 blp = vec4(transformed, 1.0); vec3 bnn = normal;\n#ifdef USE_INSTANCING\nblp = instanceMatrix * blp; bnn = mat3(instanceMatrix) * bnn;\n#endif\nvBP = blp.xyz + uOff; vBN = bnn;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBP; varying vec3 vBN; uniform float uGas, uDoor, uFull, uFront, uLightZ, uSpot, uKey, uUnder, uRim; uniform vec3 uLamps[12];`)
          .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 n = normalize(vBN); float h = vBP.y - (${G0.toFixed(2)});
  float form = 0.52 + 0.34 * max(n.y, 0.0) + 0.30 * max(n.z, 0.0) + 0.10 * abs(n.x);
  float g = uGas;
  vec3 amb = mix(vec3(0.075, 0.122, 0.37), vec3(0.50, 0.36, 0.25), clamp((g - 0.22) / 0.78, 0.0, 1.0));
  float lamp = 0.0;
  for (int i = 0; i < 12; i++) { vec3 d = uLamps[i] - vBP; float r2 = dot(d, d) + 0.04; lamp += (max(dot(n, d / sqrt(r2)), 0.0) * 0.7 + 0.3) / (1.0 + r2 * 2.2); }
  vec3 lit = amb * form + vec3(1.0, 0.62, 0.28) * min(lamp, 1.1) * g * 0.85;
  float dd = length(vBP.xz - vec2(0.0, -7.3));
  lit += vec3(0.08, 0.22, 0.85) * uDoor * (1.0 - 0.7 * g) * (0.18 + 0.9 * max(n.y, 0.0) + 0.45 * max(-n.z, 0.0)) * (0.30 + 1.3 / (1.0 + dd * dd * 0.22));
  float gk = uFront > 0.5 ? 1.0 - smoothstep(uLightZ - 0.45, uLightZ + 0.45, vBP.z) : 0.0;
  float crest = uFront > 0.5 ? exp(-pow((vBP.z - uLightZ + 0.35) / 0.45, 2.0)) * (1.0 - uFull) : 0.0;
  gk = max(gk, uFull);
  vec3 gold = vec3(1.34, 0.66, 0.09) * (0.56 + 0.34 * max(n.y, 0.0) + 0.28 * max(n.z, 0.0) + 0.10 * abs(n.x));
  lit = mix(lit, gold, gk) + vec3(0.95, 0.55, 0.06) * crest * (0.35 + 0.65 * max(n.y, 0.0) + 0.3 * max(n.z, 0.0));
  if (uSpot > 0.0) { float r = length(vec3(vBP.x, (h - 1.1) * 0.55, vBP.z * 0.8)); lit *= mix(1.0, 0.24 + 0.78 * smoothstep(1.7, 2.6, vBP.z) + 1.12 * smoothstep(1.9, 0.25, r), uSpot); }
  float nd = smoothstep(2.1, 0.25, length(vec2(vBP.x + 0.4, vBP.z + 7.0)));
  lit += vec3(0.30, 0.31, 0.46) * uKey * nd + vec3(0.95, 0.50, 0.07) * uUnder * exp(-max(h, 0.0) * 1.9) * nd;
  lit *= 0.70 + 0.30 * smoothstep(0.0, 0.75, h);
  diffuseColor.rgb *= mix(lit, vec3(1.0), ${selfLit.toFixed(2)});
  if (${selfLit.toFixed(2)} < 0.05) diffuseColor.rgb += vec3(0.004, 0.010, 0.040) * uDoor * (1.0 - g) * max(n.z, 0.0) * smoothstep(0.2, 0.7, h) * (1.0 - gk) * smoothstep(-6.6, -6.2, vBP.z);
  // rim on every top face: heads, shoulders and hats separate from each other even in the dark
  if (${selfLit.toFixed(2)} < 0.5) diffuseColor.rgb += max(n.y, 0.0) * smoothstep(0.1, 0.6, h) * (vec3(0.010, 0.030, 0.140) * uDoor * (1.0 - g) + vec3(0.030, 0.016, 0.006) * max(g, 0.35)) * uRim * (1.0 - gk);
}`);
      };
      m.customProgramCacheKey = () => `bostonhall${selfLit}`;
      return m;
    };
    return { U, mat };
  }

  /** boxes into one InstancedMesh with per-instance colour. add(x, yBottom, z, w, h, d, hex, ry, rz): (x, z) centre, heights above ground */
  function blocks(grp, mat) {
    const L = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), geo = new THREE.BoxGeometry(1, 1, 1), c = new THREE.Color();
    const add = (x, y, z, w, h, d, col, ry = 0, rz = 0) => { L.push([x, y, z, w, h, d, col, ry, rz]); };
    const done = () => { const im = new THREE.InstancedMesh(geo, mat, L.length); im.frustumCulled = false;
      L.forEach(([x, y, z, w, h, d, col, ry, rz], i) => { q.setFromEuler(e.set(0, ry, rz, 'YXZ')); im.setMatrixAt(i, M.compose(V(x, G0 + y + h / 2, z), q, V(w, h, d))); im.setColorAt(i, c.set(col)); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; grp.add(im); return im; };
    /** wall in a plane normal to n ('x' | 'z') at p, spanning a0..a1 and y0..y1, running bond with tone and depth jitter; holes = [[a0, a1, y0, y1]] */
    const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.34, bh = 0.2, t = 0.12, jit = 0.02, seed = 0, holes = [] } = {}) => { let r = 0;
      for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = (r % 2) * bw / 2, hg = Math.min(bh, y1 - y);
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { let spans = [[Math.max(a, a0), Math.min(a + bw, a1)]];
          for (const [ha, hb, hy0, hy1] of holes) if (y + hg > hy0 + 1e-6 && y < hy1 - 1e-6) spans = spans.flatMap(([s0, s1]) => [[s0, Math.min(s1, ha)], [Math.max(s0, hb), s1]]);
          for (const [s0, s1] of spans) { if (s1 - s0 < 0.02) continue; const ac = (s0 + s1) / 2, dp = jit * 2 * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5), col = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
            if (n === 'z') add(ac, y, p + dp / 2, s1 - s0, hg, t + Math.abs(dp), col); else add(p + dp / 2, y, ac, t + Math.abs(dp), hg, s1 - s0, col); } } } };
    return { add, wall, done };
  }

  /** per-frame box buffer: box(centre (set space), w, h, d, hex, quaternion) */
  function dynBlocks(grp, mat, max) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, max), M = new THREE.Matrix4(), s = V(), c = new THREE.Color(), cache = new Map(); im.frustumCulled = false; grp.add(im); let n = 0;
    const col = (hex) => { let v = cache.get(hex); if (!v) cache.set(hex, (v = new THREE.Color(hex))); return v; };
    im.setColorAt(0, c.set('#000000'));
    return { begin: () => { n = 0; }, box: (p, w, h, d, hex, q) => { if (n >= max) return; im.setMatrixAt(n, M.compose(p, q, s.set(w, h, d))); im.setColorAt(n, col(hex)); n++; },
      end: () => { im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } };
  }

  // ---------------------------------------------------------------- people
  const SKIN = ['#63402a', '#a36c48', '#e2b08a', '#724a32', '#b57c55', '#f0c4a0', '#85563a', '#966140', '#d9a27c'];
  const HAIR = { dark: ['#17100d', '#231713', '#2e1d14'], light: ['#2a1a10', '#5a3418', '#8a5a2a', '#3a2314', '#9a9089'] };
  const COATM = ['#35303c', '#4a3527', '#2b3e55', '#5e3136', '#3f4f3a', '#5c566a', '#6a4a30', '#2f4a4a'];
  const COATW = ['#7a3540', '#3f5378', '#56663f', '#6d4a6e', '#8a5a34', '#40606a', '#80602e', '#4a3b60'];
  const SHAWL = ['#b06048', '#8fa0b0', '#c09a5c', '#7c8c62', '#d8c8a8', '#9a5a6a', '#5a6a8c'];
  const BONNET = ['#e4d8bc', '#6a7ca6', '#9a5262', '#c4a878', '#54606e', '#b8c0a4'];
  function makePerson(i, o) {
    const r = (k) => hh(i * 17.3 + k * 5.71 + 0.37);
    const woman = r(1) < 0.5, child = !o.noChild && r(2) < 0.13, sk = (i * 4 + Math.floor(r(3) * 2) * 3 + (o.row ?? 0) * 2) % SKIN.length, skin = SKIN[sk], darkSkin = sk % 3 !== 2;
    const hair = pick(darkSkin ? HAIR.dark : HAIR.light, r(4));
    const hat = woman ? (r(5) < 0.46 ? 'bonnet' : r(5) < 0.68 ? 'wrap' : 'bun') : r(5) < (child ? 0.45 : 0.16) ? 'cap' : r(5) < 0.3 && !child ? 'top' : 'none';
    return { ...o, i, woman, child, skin, hair, hat, hatC: woman ? pick(BONNET, r(6)) : pick(['#1c1820', '#2e2620', '#3a3440'], r(6)), coat: pick(woman ? COATW : COATM, r(7)), accent: pick(SHAWL, r(8)), shawl: woman && r(9) < 0.7,
      beard: !woman && !child && r(10) < 0.3, legs: pick(['#2c2832', '#3a2e24', '#283040'], r(11)), s: (child ? 0.76 : 1) * (0.95 + 0.1 * r(12)) * (o.scale ?? 1), ph: r(13) * 6.28, d1: r(14), d2: r(15) };
  }
  const qY = new THREE.Quaternion(), qL = new THREE.Quaternion(), qP = new THREE.Quaternion(), qH = new THREE.Quaternion(), qW = new THREE.Quaternion(), I = new THREE.Quaternion(), X1 = V(1, 0, 0);
  const tmp = V(), tmp2 = V(), dirv = V();
  /** draw one person. st = { sit 0..1, heading, headYaw, pitch, fold, cheer, lean, t, y (hop) } */
  function drawPerson(D, P, st) {
    const k = P.s, { sit, heading, headYaw, pitch, fold, cheer, t } = st;
    qY.setFromAxisAngle(UP, heading);
    const fwd = 0.13 * (1 - sit) * (P.seated ? 1 : 0), bx = P.x + Math.sin(heading) * 0, bz = P.z + fwd, by = G0 + (P.yBase ?? 0) + (st.y ?? 0) + 0.004 * Math.sin(t * 2.1 + P.ph);
    const W = (x, y, z, out = tmp) => out.set(x * k, y * k, z * k).applyQuaternion(qY).add(tmp2.set(bx, by, bz));
    const box = (x, y, z, w, h, d, c, q = null) => D.box(W(x, y, z), w * k, h * k, d * k, c, q ? qW.copy(qY).multiply(q) : qY);
    /** limb from a to b (person-local) */
    const limb = (a, b, th, c) => { const A = W(a[0], a[1], a[2], V()), B = W(b[0], b[1], b[2], V()); dirv.subVectors(B, A); const len = dirv.length(); if (len < 1e-4) return; qL.setFromUnitVectors(UP, dirv.multiplyScalar(1 / len)); D.box(A.add(B).multiplyScalar(0.5), th * k, len + th * k * 0.45, th * k, c, qL); };
    const hipY = P.seated ? lerp(0.38, 0.29 / k, sit) : lerp(0.38, 0.29 / k, sit);
    // legs
    const kneeF = 0.17 * sit, footF = 0.2 * sit, kneeY = lerp(hipY / 2, hipY - 0.01, sit);
    for (const s of [-1, 1]) { if (!P.woman) { limb([s * 0.075, hipY, 0], [s * 0.078, kneeY, kneeF], 0.105, P.legs); limb([s * 0.078, kneeY, kneeF], [s * 0.078, 0.05, footF], 0.095, P.legs); }
      box(s * 0.078, 0.028, footF + 0.025, 0.1, 0.055, 0.14, '#1b1512'); }
    if (P.woman) { if (sit < 0.5) { box(0, hipY * 0.72, 0, 0.32, hipY * 0.55, 0.23, P.coat); box(0, hipY * 0.27, 0, 0.4, hipY * 0.44, 0.29, P.coat); box(0, 0.06, 0, 0.42, 0.04, 0.31, P.accent); }
      else { box(0, hipY - 0.005, 0.085, 0.34, 0.12, 0.27, P.coat); box(0, hipY * 0.5, 0.2, 0.34, hipY, 0.09, P.coat); box(0, 0.06, 0.205, 0.36, 0.04, 0.095, P.accent); } }
    // torso: lean forward a little when the head droops
    const lz = 0.035 * st.lean, ty = hipY;
    box(0, ty + 0.085, lz * 0.4, 0.28, 0.17, 0.19, P.coat); box(0, ty + 0.25, lz, 0.33, 0.18, 0.21, P.coat);
    if (P.shawl) { box(0, ty + 0.285, lz, 0.39, 0.11, 0.245, P.accent); box(0, ty + 0.19, lz + 0.115, 0.14, 0.1, 0.02, P.accent); }
    else if (!P.woman) { box(0, ty + 0.285, lz + 0.106, 0.09, 0.09, 0.012, '#e8dcc4'); box(0, ty + 0.255, lz + 0.114, 0.045, 0.05, 0.012, P.accent); for (let b = 0; b < 2; b++) box(0, ty + 0.1 + b * 0.08, lz + 0.104 - (b ? 0 : 0.01), 0.022, 0.022, 0.012, '#c8a060'); }
    else box(0, ty + 0.32, lz + 0.106, 0.14, 0.035, 0.012, '#e8dcc4');
    if (P.shawl) { box(0, ty + 0.17, lz - 0.117, 0.24, 0.1, 0.02, P.accent); box(0, ty + 0.095, lz - 0.12, 0.11, 0.07, 0.02, P.accent); }
    else box(0, ty + 0.33, lz - 0.11, 0.15, 0.04, 0.012, P.woman ? P.accent : '#e8dcc4');
    // arms: rest (standing / lap) -> folded -> cheering
    const sh = ty + 0.3, wave = Math.sin(t * 8.5 + P.ph) * 0.05;
    for (const s of [-1, 1]) {
      let E = [s * 0.215, ty + 0.15, lz + 0.015 * sit], H = [lerp(s * 0.22, s * 0.09, sit), ty + lerp(-0.005, 0.055, sit), lerp(0.025, 0.17, sit) + lz * sit];
      if (fold > 0) { const E2 = [s * 0.225, ty + 0.155, lz + 0.075], H2 = [-s * 0.085, ty + 0.18 + (s > 0 ? 0.035 : -0.012), lz + 0.15 + (s > 0 ? 0.018 : 0)]; E = E.map((v, j) => lerp(v, E2[j], fold)); H = H.map((v, j) => lerp(v, H2[j], fold)); }
      if (cheer > 0) { const u = ease(cheer), E2 = [s * 0.3, ty + 0.37 + wave * 0.4, 0.02], H2 = [s * (0.31 + 0.07 * Math.sin(P.ph * (s > 0 ? 1 : 2.3))) , ty + 0.6 + wave * s, 0.05]; E = E.map((v, j) => lerp(v, E2[j], u)); H = H.map((v, j) => lerp(v, H2[j], u)); }
      limb([s * 0.185, sh, lz], E, 0.088, P.coat); limb(E, H, 0.078, P.coat); box(H[0], H[1], H[2], 0.074, 0.074, 0.074, P.skin);
    }
    // head (own yaw and pitch about the neck)
    const ny = ty + 0.34, nz = lz + 0.05 * st.lean, dy = -0.035 * st.lean;
    qP.setFromAxisAngle(X1, pitch); qH.setFromAxisAngle(UP, headYaw).multiply(qP);
    const HD = (x, y, z, w, h, d, c) => { tmp2.set(x, y, z).applyQuaternion(qH); const px = tmp2.x, py = tmp2.y + ny + dy, pz = tmp2.z + nz; D.box(W(px, py, pz), w * k, h * k, d * k, c, qW.copy(qY).multiply(qH)); };
    HD(0, 0.15, 0, 0.3, 0.23, 0.27, P.skin); HD(0, 0.15, -0.002, 0.245, 0.29, 0.268, P.skin);
    const shut = st.pitch > 0.34 || ((t * 0.27 + P.d1) % 1) < 0.028;
    for (const s of [-1, 1]) { HD(s * 0.066, 0.138, 0.139, 0.042, shut ? 0.013 : cheer > 0.4 ? 0.026 : 0.055, 0.012, '#120c0a'); if (!shut && cheer <= 0.4) HD(s * 0.066 + 0.009, 0.155, 0.146, 0.013, 0.013, 0.006, '#f4ead8'); }
    if (cheer > 0.25 && !P.beard) { HD(0, 0.062, 0.139, 0.085, 0.052 + 0.012 * Math.sin(t * 7 + P.ph), 0.012, '#4a1c18'); HD(0, 0.082, 0.143, 0.07, 0.014, 0.008, '#f2e6d4'); }
    if (P.beard) { HD(0, 0.04, 0.128, 0.24, 0.1, 0.05, P.hair); for (const s of [-1, 1]) HD(s * 0.14, 0.085, 0.055, 0.035, 0.13, 0.14, P.hair); }
    // hair
    HD(0, 0.3, -0.005, 0.315, 0.045, 0.285, P.hair); HD(0, 0.332, -0.012, 0.25, 0.035, 0.22, P.hair); HD(0, 0.36, -0.02, 0.15, 0.025, 0.13, P.hair); HD(0, 0.2, -0.135, 0.32, 0.15, 0.05, P.hair); HD(0, 0.2, -0.14, 0.24, 0.23, 0.052, P.hair);
    HD(0, -0.005, -0.03, 0.14, 0.07, 0.13, P.skin); if (P.hat !== 'bonnet') for (const s of [-1, 1]) HD(s * 0.165, 0.13, 0.01, 0.035, 0.08, 0.06, P.skin);
    for (const s of [-1, 1]) HD(s * 0.152, 0.215, -0.03, 0.025, 0.14, 0.19, P.hair);
    HD(-0.06, 0.268, 0.135, 0.18, 0.045, 0.018, P.hair);
    if (P.hat === 'top') { HD(0, 0.34, 0, 0.4, 0.028, 0.37, P.hatC); HD(0, 0.44, 0, 0.25, 0.18, 0.23, P.hatC); HD(0, 0.375, 0, 0.262, 0.035, 0.242, '#6a3a30'); }
    else if (P.hat === 'cap') { HD(0, 0.34, -0.01, 0.33, 0.07, 0.3, P.hatC); HD(0, 0.32, 0.16, 0.24, 0.028, 0.07, P.hatC); }
    else if (P.hat === 'bonnet') { HD(0, 0.33, -0.025, 0.36, 0.075, 0.29, P.hatC); HD(0, 0.19, -0.155, 0.36, 0.3, 0.075, P.hatC); for (const s of [-1, 1]) { HD(s * 0.175, 0.17, -0.025, 0.045, 0.27, 0.27, P.hatC); HD(s * 0.14, 0.02, 0.11, 0.035, 0.07, 0.03, P.accent); } HD(0, 0.34, 0.135, 0.37, 0.05, 0.05, P.hatC); HD(0, 0.21, -0.197, 0.37, 0.05, 0.02, P.accent); }
    else if (P.hat === 'wrap') { HD(0, 0.33, -0.015, 0.34, 0.11, 0.31, P.accent); HD(0.05, 0.405, -0.01, 0.17, 0.07, 0.16, P.accent); HD(0, 0.292, 0.145, 0.33, 0.03, 0.015, P.hatC); }
    else if (P.woman) HD(0, 0.18, -0.19, 0.18, 0.16, 0.08, P.hair);
  }

  /** textures shared by both rooms */
  function kit(grp) {
    const T = tools(grp), { canvasTex } = T;
    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const glowSpr = (color, x, y, z, s, op, order = 3) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradT, color, opacity: op, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sp.position.set(x, G0 + y, z); sp.scale.set(s, s, 1); sp.renderOrder = order; grp.add(sp); return sp; };
    const addPlane = (color, op, w, h, x, y, z, rx = 0, ry = 0, map = gradT, additive = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color, opacity: op, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); m.rotation.set(rx, ry, 0, 'YXZ'); m.position.set(x, G0 + y, z); m.renderOrder = 2; grp.add(m); return m; };
    const basicM = (hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false });
    const bbox = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, G0 + y, z); grp.add(o); return o; };
    /** gas lamp: brass arm from (x,y,z) toward normal (nx,nz), round glass with a visible flame */
    const gasLamps = [];
    const flameM = basicM('#ffe3a0'), flame2M = basicM('#ff9a26'), glassM = new THREE.MeshBasicMaterial({ color: '#ffcf80', transparent: true, opacity: 0.3, depthWrite: false, fog: false });
    const sph = new THREE.SphereGeometry(0.1, 14, 10);
    const lamp = (K, x, y, z, nx, nz, s = 1) => { const tx = x + nx * 0.19 * s, tz = z + nz * 0.19 * s, ry = Math.atan2(nx, nz);
      K.add(x + nx * 0.02, y - 0.22 * s, z + nz * 0.02, 0.11 * s, 0.3 * s, 0.04, '#b8893a', ry); K.add(x + nx * 0.1 * s, y - 0.13 * s, z + nz * 0.1 * s, 0.035 * s, 0.035 * s, 0.2 * s, '#c99c48', ry); K.add(tx, y - 0.12 * s, tz, 0.11 * s, 0.035 * s, 0.11 * s, '#d8ae58', ry); K.add(tx, y - 0.085 * s, tz, 0.06 * s, 0.045 * s, 0.06 * s, '#b8893a', ry);
      const gl = new THREE.Mesh(sph, glassM); gl.scale.setScalar(s); gl.position.set(tx, G0 + y + 0.04 * s, tz); gl.renderOrder = 2; grp.add(gl);
      const f1 = bbox(flame2M, tx, y + 0.02 * s, tz, 0.055 * s, 0.085 * s, 0.055 * s), f2 = bbox(flameM, tx, y + 0.015 * s, tz + nz * 0.012 + 0.012, 0.038 * s, 0.06 * s, 0.038 * s);
      gasLamps.push({ f1, f2, x: tx, y, z: tz, s, halo: glowSpr('#ffb45a', tx, y + 0.04 * s, tz + 0.03, 0.75 * s, 0.5), wash: nz ? addPlane('#ff9c48', 0.3, 1.5 * s, 1.8 * s, tx, y + 0.1, z + nz * 0.085, 0, 0) : null }); };
    const flicker = (g, t, gold) => { const lv = 0.22 + 0.78 * g; glassM.opacity = 0.14 + 0.2 * g;
      gasLamps.forEach((L, i) => { const fl = 0.92 + 0.08 * Math.sin(t * 9.1 + i * 2.3) * Math.sin(t * 5.3 + i); L.f1.scale.set(1, (0.45 + 0.55 * g) * (1 + 0.18 * Math.sin(t * 11 + i * 1.7)), 1); L.f2.scale.y = L.f1.scale.y;
        L.halo.material.opacity = 0.42 * lv * fl; L.halo.scale.setScalar((0.45 + 0.35 * g) * L.s); if (L.wash) L.wash.material.opacity = 0.2 * g * fl * (1 - 0.7 * gold); }); };
    return { T, gradT, glowSpr, addPlane, basicM, bbox, lamp, flicker };
  }

  const WOOD = ['#8a5a34', '#7c4f2d', '#96653b', '#714628'], DKWOOD = ['#4c2f1d', '#573622', '#41271a', '#5f3c26'], PLAS = ['#d9b98a', '#d0ae7e', '#e0c294', '#c8a676', '#d5b485'], CREAM = ['#e8d6ae', '#dfcca2', '#efe0bc'], GILT = '#d3a84a', GREEN = ['#2f5a30', '#3b6b38', '#264c2a', '#487a40'];
  const garland = (K, x0, x1, y, z, sag, seed, axis = 'x', s = 0.075) => { const L = Math.abs(x1 - x0), n = Math.max(2, Math.round(L / (s * 0.6)));
    for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(x0, x1, u), dy = -sag * 4 * u * (1 - u);
      for (let j = 0; j < 3; j++) { const q = hh(i * 3.1 + j * 7.3 + seed), sz = s * (0.6 + 0.6 * q), ox = (hh(i + j * 5 + seed) - 0.5) * s, oy = (hh(i * 2 + j + seed) - 0.5) * s * 1.2;
        const c = pick(GREEN, q); if (axis === 'x') K.add(a + ox, y + dy + oy - sz / 2, z + 0.02 * j, sz, sz, sz, c, 0, q * 1.4); else K.add(z + 0.02 * j, y + dy + oy - sz / 2, a + ox, sz, sz, sz, c, q * 1.4, 0); }
      if (i % 5 === 2) { if (axis === 'x') K.add(a, y + dy - 0.035, z + 0.085, 0.035, 0.035, 0.035, '#b83428'); else K.add(z - Math.sign(z) * 0.085, y + dy - 0.035, a, 0.035, 0.035, 0.035, '#b83428'); } } };
  /** bow of red ribbon where swags meet */
  const bow = (K, x, y, z) => { K.add(x, y - 0.04, z, 0.07, 0.07, 0.05, '#a82a24'); for (const s of [-1, 1]) { K.add(x + s * 0.07, y - 0.03, z, 0.09, 0.065, 0.035, '#c0362c', 0, s * 0.4); K.add(x + s * 0.035, y - 0.19, z, 0.04, 0.16, 0.025, '#a82a24', 0, s * 0.25); } };

  // ================================================================ the hall, door end
  function makeBostonHall(grp) {
    const R = HALL, X = R.x, B = R.back, H = R.h, F = 9, { U, mat } = lightRig(), lit = mat(0), Kt = kit(grp), { glowSpr, addPlane, basicM, bbox, lamp, gradT } = Kt, { canvasTex } = Kt.T;
    const K = blocks(grp, lit);

    // ---- floor: long planks, red aisle runner with gold edges
    for (let x = -X, c = 0; x < X - 0.01; x += 0.24, c++) for (let z = B - 0.2 - (c % 3) * 0.4; z < F; z += 1.3) { const z0 = Math.max(z, B - 0.06), z1 = Math.min(z + 1.3, F); if (z1 - z0 < 0.05) continue; K.add(x + 0.12, -0.1, (z0 + z1) / 2, 0.232, 0.1 - 0.006 * hh(c * 3 + z), z1 - z0 - 0.012, pick(['#8c6038', '#805732', '#966a40', '#76502e'], hh(c * 5.1 + z * 2.3))); }
    K.add(0, -0.2, (B + F) / 2, 2 * X, 0.1, F - B, '#33200f');
    for (let z = B; z < F; z += 0.2) { for (let i = -2; i <= 2; i++) K.add(i * 0.176, 0.0, z + 0.1, 0.172, 0.012 + 0.002 * hh(i + z), 0.196, pick(['#8e2a2c', '#842528', '#982f30'], hh(i * 7 + z * 3))); for (const s of [-1, 1]) { K.add(s * 0.47, 0.0, z + 0.1, 0.05, 0.014, 0.196, GILT); K.add(s * 0.53, 0.0, z + 0.1, 0.06, 0.012, 0.196, '#5a1a1e'); } }

    // ---- back wall: plaster around the door and the two arched windows, dark wainscot, cornice
    const D = R.door, holes = [[-D.w / 2 - 0.02, D.w / 2 + 0.02, 0, D.h + 0.02]];
    K.wall('z', B - 0.1, -X - 0.1, X + 0.1, 0.98, H, PLAS, { holes, seed: 3 });
    for (let x = -X, i = 0; x < X - 0.01; x += 0.21, i++) { const x1 = Math.min(x + 0.21, X), xc = (x + x1) / 2; if (Math.abs(xc) < 0.62) continue;
      K.add(xc, 0, B - 0.03, x1 - x - 0.014, 0.98, 0.1, pick(DKWOOD, hh(i * 3.3))); K.add(xc, 0.16, B + 0.025, x1 - x - 0.075, 0.66, 0.02, pick(WOOD, hh(i * 5.3))); }
    for (const s of [-1, 1]) { const a = s * 0.62, b = s * X, xc = (a + b) / 2, w = Math.abs(b - a); K.add(xc, 0.98, B + 0.01, w, 0.07, 0.17, DKWOOD[1]); K.add(xc, 1.05, B, w, 0.035, 0.14, GILT); K.add(xc, 0, B + 0.02, w, 0.1, 0.14, DKWOOD[2]); }
    for (let x = -X + 0.15; x < X; x += 0.3) { K.add(x, H - 0.34, B + 0.02, 0.292, 0.12, 0.16, CREAM[1]); K.add(x, H - 0.22, B + 0.06, 0.292, 0.22, 0.24, DKWOOD[0]); K.add(x, H - 0.46, B, 0.09, 0.11, 0.12, CREAM[0]); }
    // tall arched windows with a snowy blue night
    const paneT = canvasTex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#132259'); g.addColorStop(1, '#4c6cbc'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(235,242,255,${0.35 + 0.6 * hh(i * 1.9)})`; const s = hh(i * 4.3) < 0.2 ? 5 : 3; c.fillRect(hh(i * 7.3) * w, hh(i * 5.1) * h, s, s); } c.fillStyle = '#d8e4fa'; c.fillRect(0, h - 14, w, 14); });
    const paneM = new THREE.MeshBasicMaterial({ map: paneT, fog: false });
    for (const wx of [-2.25, 2.25]) { const w = 0.62, y0 = 1.3, y1 = 3.35, o = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), paneM); o.position.set(wx, G0 + (y0 + y1) / 2, B + 0.005); grp.add(o);
      for (const s of [-1, 1]) for (let j = 0; j < 7; j++) K.add(wx + s * (w / 2 + 0.05), y0 + j * (y1 - y0) / 7, B + 0.02, j % 2 ? 0.1 : 0.13, (y1 - y0) / 7 - 0.006, 0.12, CREAM[j % 3]);
      K.add(wx, y0 - 0.1, B + 0.05, w + 0.34, 0.1, 0.18, CREAM[2]); K.add(wx, y0 - 0.02, B + 0.06, w + 0.1, 0.035, 0.1, '#eef4ff');
      for (const [ww, dy] of [[w + 0.26, 0], [w + 0.04, 0.11], [w - 0.26, 0.2]]) K.add(wx, y1 + dy, B + 0.04, ww, 0.11, 0.13, CREAM[0]);
      K.add(wx, y0, B + 0.03, 0.035, y1 - y0, 0.04, DKWOOD[0]); for (const v of [0.34, 0.67]) K.add(wx, y0 + (y1 - y0) * v, B + 0.03, w, 0.032, 0.04, DKWOOD[0]);
      // drawn red curtains
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const cx = wx + s * (w / 2 + 0.15 + i * 0.06); K.add(cx, 1.15, B + 0.07 + (i % 2) * 0.035, 0.062, 2.42, 0.06, pick(['#7a2430', '#8c2c38', '#681c28'], (i + 1) / 4 + 0.01 * i)); }
      for (const s of [-1, 1]) K.add(wx + s * (w / 2 + 0.24), 1.9, B + 0.15, 0.27, 0.05, 0.05, GILT); K.add(wx, 3.57, B + 0.12, w + 0.72, 0.09, 0.12, DKWOOD[1]); }

    // ---- door surround: posts, fixed side panels, lintel, pediment, garland
    for (const s of [-1, 1]) { for (let j = 0; j < 7; j++) K.add(s * 0.565, j * D.h / 7, B + 0.03, 0.115, D.h / 7 - 0.006, 0.19, j % 2 ? DKWOOD[0] : DKWOOD[3]); K.add(s * 0.565, 0, B + 0.05, 0.15, 0.16, 0.24, DKWOOD[2]); K.add(s * 0.565, D.h - 0.08, B + 0.05, 0.15, 0.1, 0.24, GILT); }
    K.add(0, D.h, B + 0.04, 1.34, 0.13, 0.22, DKWOOD[1]); K.add(0, D.h + 0.13, B + 0.06, 1.48, 0.06, 0.26, CREAM[2]); K.add(0, D.h + 0.19, B + 0.03, 1.0, 0.07, 0.16, DKWOOD[0]);
    K.add(0, -0.005, B - 0.06, D.w + 0.06, 0.028, 0.34, '#8a8078');
    garland(K, -0.66, 0, D.h + 0.1, B + 0.2, 0.1, 71, 'x', 0.065); garland(K, 0, 0.66, D.h + 0.1, B + 0.2, 0.1, 72, 'x', 0.065); for (const s of [-1, 0, 1]) bow(K, s * 0.66, D.h + 0.13, B + 0.24);

    // ---- the clock: cream voxel moulding, wood rim, white face with black Roman ticks, hands
    const C = R.clock, cy = C.at[1] - G0;
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; K.add(Math.sin(a) * (C.r + 0.055), cy + Math.cos(a) * (C.r + 0.055) - 0.06, B + 0.05, 0.12, 0.12, 0.16 + 0.02 * (i % 2), i % 2 ? '#8a5228' : '#7a4520', 0, -a); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; K.add(Math.sin(a) * (C.r + 0.015), cy + Math.cos(a) * (C.r + 0.015) - 0.022, B + 0.11, 0.17, 0.045, 0.08, GILT, 0, -a); }
    const faceT = canvasTex(1024, 1024, (c, w) => { const m = w / 2; c.fillStyle = '#fbf6e8'; c.beginPath(); c.arc(m, m, m, 0, 7); c.fill(); c.strokeStyle = '#120c08'; c.lineWidth = 10; for (const r of [0.93, 0.83]) { c.beginPath(); c.arc(m, m, m * r, 0, 7); c.stroke(); }
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; c.lineWidth = i % 5 ? 6 : 18; c.beginPath(); c.moveTo(m + Math.sin(a) * m * 0.93, m - Math.cos(a) * m * 0.93); c.lineTo(m + Math.sin(a) * m * 0.83, m - Math.cos(a) * m * 0.83); c.stroke(); }
      c.fillStyle = '#120c08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 122px Georgia, serif';
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * Math.PI * 2; c.fillText(n, m + Math.sin(a) * m * 0.665, m - Math.cos(a) * m * 0.665 + 6); }); });
    const faceM = new THREE.MeshBasicMaterial({ map: faceT, fog: false, transparent: true }), face = new THREE.Mesh(new THREE.CircleGeometry(C.r, 64), faceM); face.position.set(0, G0 + cy, B + 0.135); grp.add(face);
    const handM = basicM('#0c0806'), hand = (len, w, z) => { const g = new THREE.Group(); g.position.set(0, G0 + cy, z); const a = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.015), handM); a.position.y = len / 2 - 0.06; const tip = new THREE.Mesh(new THREE.BoxGeometry(w * 1.7, w * 1.7, 0.016), handM); tip.rotation.z = Math.PI / 4; tip.position.y = len - 0.11; g.add(a, tip); grp.add(g); return g; };
    const hHand = hand(C.r * 0.56, 0.058, B + 0.16), mHand = hand(C.r * 0.86, 0.034, B + 0.176);
    bbox(basicM('#c99c48'), 0, cy, B + 0.19, 0.07, 0.07, 0.03);
    const clockGlow = glowSpr('#ffd28a', 0, cy, B + 0.22, 1.9, 0.14);

    // ---- side walls: wainscot, plaster, tall windows between the columns
    for (const s of [-1, 1]) { K.wall('x', s * (X + 0.06), B, F, 0.98, H, PLAS, { seed: 11 + s }); for (let z = B, i = 0; z < F - 0.01; z += 0.22, i++) { K.add(s * (X - 0.01), 0, z + 0.11, 0.1, 0.98, 0.206, pick(DKWOOD, hh(i * 3.9 + s))); K.add(s * (X - 0.07), 0.16, z + 0.11, 0.02, 0.66, 0.14, pick(WOOD, hh(i * 4.7 + s))); }
      K.add(s * (X - 0.05), 0.98, (B + F) / 2, 0.15, 0.07, F - B, DKWOOD[1]); K.add(s * (X - 0.07), H - 0.22, (B + F) / 2, 0.24, 0.22, F - B, DKWOOD[0]); K.add(s * (X - 0.05), H - 0.34, (B + F) / 2, 0.15, 0.12, F - B, CREAM[1]);
      for (const z of [-5.65, -3.15, -0.65, 1.85]) for (const [y0, y1] of [[0.95, 1.85], [2.8, 3.9]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.6, y1 - y0), paneM); o.position.set(s * (X - 0.015), G0 + (y0 + y1) / 2, z); o.rotation.y = -s * Math.PI / 2; grp.add(o);
          for (const k of [-1, 1]) K.add(s * (X - 0.02), y0, z + k * 0.34, 0.1, y1 - y0, 0.09, CREAM[0]); K.add(s * (X - 0.03), y0 - 0.08, z, 0.15, 0.08, 0.84, CREAM[2]); K.add(s * (X - 0.02), y1, z, 0.12, 0.11, 0.8, CREAM[1]); K.add(s * (X - 0.02), y1 + 0.11, z, 0.11, 0.08, 0.52, CREAM[0]); K.add(s * (X - 0.04), y0, z, 0.04, y1 - y0, 0.035, DKWOOD[0]); K.add(s * (X - 0.04), (y0 + y1) / 2, z, 0.04, 0.032, 0.6, DKWOOD[0]); } }

    // ---- columns, galleries with railing, garland swags
    const colZ = [-6.82, -4.42, -1.92, 0.58, 3.08];
    for (const s of [-1, 1]) {
      for (const z of colZ) { const cx = s * 2.98; K.add(cx, 0, z, 0.3, 0.14, 0.3, DKWOOD[0]); K.add(cx, 0.14, z, 0.24, 0.12, 0.24, CREAM[1]);
        for (let y = 0.26, i = 0; y < H - 0.4; y += 0.32, i++) { const h = Math.min(0.32, H - 0.4 - y) - 0.006, c = pick(CREAM, hh(i * 1.7 + z + s)); K.add(cx, y, z, 0.19, h, 0.13, c); K.add(cx, y, z, 0.13, h, 0.19, c); K.add(cx, y, z, 0.165, h, 0.165, c); }
        K.add(cx, H - 0.4, z, 0.25, 0.09, 0.25, GILT); K.add(cx, H - 0.31, z, 0.32, 0.12, 0.32, CREAM[2]); K.add(cx, H - 0.19, z, 0.38, 0.19, 0.38, DKWOOD[1]);
        K.add(cx, 1.92, z, 0.27, 0.1, 0.27, GILT); }
      for (let z = B; z < 3.4; z += 0.4) { for (let j = 0; j < 3; j++) K.add(s * (3.0 + 0.2 + j * 0.4), 2.02, z + 0.2, 0.392, 0.13, 0.392, pick(DKWOOD, hh(j * 3 + z + s)));
        K.add(s * 2.9, 2.0, z + 0.2, 0.1, 0.24, 0.392, DKWOOD[0]); K.add(s * 2.84, 2.05, z + 0.2, 0.025, 0.14, 0.3, CREAM[Math.floor(hh(z) * 3)]); K.add(s * 2.828, 2.09, z + 0.2, 0.012, 0.055, 0.12, GILT);
        K.add(s * 2.9, 2.59, z + 0.2, 0.09, 0.06, 0.392, WOOD[2]); for (let b = 0; b < 3; b++) K.add(s * 2.9, 2.22, z + 0.07 + b * 0.133, 0.045, 0.37, 0.045, CREAM[b % 3]);
        // gallery back bench
        K.add(s * 3.42, 2.15, z + 0.2, 0.22, 0.22, 0.392, DKWOOD[2]); K.add(s * 3.95, 2.15, z + 0.2, 0.3, 0.48, 0.392, DKWOOD[3]); }
      for (let i = 0; i < colZ.length - 1; i++) { garland(K, colZ[i], colZ[i + 1], 2.56, s * 2.8, 0.34, 40 + i + s, 'z', 0.08); }
      for (const z of colZ) { K.add(s * 2.77, 2.52, z, 0.05, 0.09, 0.14, '#b02e26'); K.add(s * 2.77, 2.33, z, 0.03, 0.19, 0.05, '#a02820'); }
    }

    // ---- ceiling: coffers and beams; two brass gas chandeliers
    for (let x = -X, i = 0; x < X - 0.01; x += 0.6, i++) for (let z = B, j = 0; z < F; z += 0.6, j++) K.add(x + 0.3, H, z + 0.3, 0.59, 0.1 + 0.02 * hh(i + j * 3), 0.59, pick(['#b09066', '#a6875e', '#b8986e'], hh(i * 7 + j)));
    for (let z = B + 1.25; z < F; z += 1.25) K.add(0, H - 0.17, z, 2 * X, 0.17, 0.14, DKWOOD[1]); for (const x of [-1.5, 1.5]) K.add(x, H - 0.13, (B + F) / 2, 0.14, 0.13, F - B, DKWOOD[0]);
    for (const [cx, cz] of [[-1.5, -4.5], [1.5, -4.5], [-1.5, -0.75], [1.5, -0.75]]) { for (let y = 3.62; y < H - 0.15; y += 0.1) K.add(cx, y, cz, 0.03, 0.075, 0.03, '#b8893a'); K.add(cx, 3.46, cz, 0.12, 0.16, 0.12, GILT);
      for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) lamp(K, cx + ax * 0.04, 3.6, cz + az * 0.04, ax, az, 0.62); }

    // ---- wall lamps
    for (const s of [-1, 1]) { lamp(K, s * 1.05, 1.98, B + 0.02, 0, 1, 1.05); lamp(K, s * 3.25, 1.62, B + 0.02, 0, 1, 1);
      for (const z of [-4.42, -1.92, 0.58]) lamp(K, s * 2.86, 1.62, z, -s, 0, 0.9); for (const z of [-4.4, -1.9]) lamp(K, s * (X - 0.03), 3.3, z, -s, 0, 0.9); }
    const LAMPS = [[-1.05, 2.0, -6.7], [1.05, 2.0, -6.7], [-2.6, 1.7, -4.4], [2.6, 1.7, -4.4], [-2.6, 1.7, -1.9], [2.6, 1.7, -1.9], [-2.6, 1.7, 0.6], [2.6, 1.7, 0.6], [-1.5, 3.55, -4.5], [1.5, 3.55, -4.5], [-1.5, 3.55, -0.75], [1.5, 3.55, -0.75]];
    LAMPS.forEach(([x, y, z], i) => U.uLamps.value[i].set(x, G0 + y, z));

    // ---- benches both sides
    const lastRow = new THREE.Group(); grp.add(lastRow); const KL = blocks(lastRow, lit);
    ROWS.forEach((z, r) => { const Kb = r === ROWS.length - 1 ? KL : K; for (const s of [-1, 1]) { const x0 = 0.62, x1 = 2.86;
      for (let x = x0, i = 0; x < x1 - 0.01; x += 0.448, i++) { const xc = s * (x + 0.224); Kb.add(xc, 0.2, z, 0.442, 0.055, 0.27, pick(WOOD, hh(r * 7 + i + s))); Kb.add(xc, 0.47, z - 0.15, 0.442, 0.09, 0.05, pick(WOOD, hh(r * 3 + i * 5 + s))); Kb.add(xc, 0.33, z - 0.15, 0.442, 0.08, 0.035, pick(WOOD, hh(r * 9 + i + s))); Kb.add(xc, 0.555, z - 0.155, 0.448, 0.03, 0.075, DKWOOD[0]); Kb.add(xc, 0.0, z - 0.13, 0.06, 0.2, 0.05, DKWOOD[2]); }
      for (const [ex, tall] of [[x0, 1], [x1, 0]]) { const xc = s * ex; Kb.add(xc, 0, z - 0.03, 0.07, 0.36, 0.34, DKWOOD[1]); Kb.add(xc, 0.36, z - 0.14, 0.07, 0.27, 0.13, DKWOOD[3]); if (tall) { Kb.add(s * (ex - 0.02), 0.63, z - 0.14, 0.075, 0.045, 0.075, '#9a7434'); Kb.add(s * (ex - 0.02), 0.34, z + 0.03, 0.09, 0.05, 0.2, DKWOOD[0]); } } } });

    KL.done();
    K.done();

    // ---- the street beyond the door: snow, a brick row house with lit windows, a gas street lamp, falling snow
    const street = new THREE.Group(); grp.add(street); const S = blocks(street, mat(1));
    for (let x = -3.4; x < 3.4; x += 0.3) for (let z = -10.6; z < B - 0.2; z += 0.3) S.add(x, -0.14, z, 0.295, 0.13 + 0.035 * hh(x * 3 + z * 7), 0.295, pick(['#b4c8ee', '#a8bce6', '#c2d4f6', '#9cb0da'], hh(x * 5 + z)));
    for (let y = 0, r = 0; y < 2.4; y += 0.16, r++) for (let x = -3.4 + (r % 2) * 0.16; x < 3.4; x += 0.32) S.add(x, y, -10.8, 0.31, 0.152, 0.2, pick(['#2c2c58', '#34305c', '#262850', '#3a3262'], hh(x * 9 + r * 3)));
    for (let x = -3.4; x < 3.4; x += 0.28) { S.add(x, 2.4, -10.72, 0.275, 0.12 + 0.05 * hh(x), 0.4, '#c8d8f8'); }
    for (const [x, y, on] of [[-0.95, 0.55, 1], [-0.3, 0.55, 0], [0.42, 0.55, 1], [1.1, 0.55, 1], [-0.62, 1.45, 0], [0.06, 1.45, 1], [0.76, 1.45, 0], [-1.3, 1.45, 1], [1.45, 1.45, 1]]) { S.add(x, y, -10.68, 0.3, 0.46, 0.05, on ? '#ffc466' : '#161a3a'); S.add(x, y - 0.06, -10.63, 0.4, 0.06, 0.12, '#dce8ff'); S.add(x, y + 0.46, -10.66, 0.38, 0.07, 0.09, '#1a1c40'); S.add(x, y, -10.65, 0.025, 0.46, 0.02, '#3a2a30'); S.add(x, y + 0.22, -10.65, 0.3, 0.025, 0.02, '#3a2a30'); }
    for (const x of [-0.9, 1.25]) for (let i = 0; i < 6; i++) S.add(x + 0.06 * (hh(i + x) - 0.5), i * 0.2, -9.6, 0.09 - i * 0.008, 0.2, 0.09, '#22203a');
    S.add(0.27, 0, -8.5, 0.16, 0.12, 0.16, '#1a1a30'); S.add(0.27, 0.12, -8.5, 0.055, 1.05, 0.055, '#181828'); S.add(0.27, 1.17, -8.5, 0.2, 0.035, 0.2, '#181828'); S.add(0.27, 1.2, -8.5, 0.11, 0.16, 0.11, '#ffd488'); S.add(0.27, 1.36, -8.5, 0.19, 0.045, 0.19, '#181828'); S.add(0.27, 1.405, -8.5, 0.14, 0.04, 0.14, '#e4eeff');
    S.done(); glowSpr('#ffb460', 0.27, 1.28, -8.42, 0.8, 0.6); addPlane('#ffb464', 0.35, 1.3, 1.1, 0.27, 0.03, -8.4, -Math.PI / 2);
    const skyT = canvasTex(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1540'); g.addColorStop(0.55, '#2a4490'); g.addColorStop(1, '#6a88cc'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(240,245,255,${0.3 + 0.6 * hh(i * 1.3)})`; c.fillRect(hh(i * 7.1) * w, hh(i * 3.3) * h * 0.5, 2, 2); } });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.4), new THREE.MeshBasicMaterial({ map: skyT, fog: false })); sky.position.set(0, G0 + 2.6, -11.2); street.add(sky);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.4), new THREE.MeshBasicMaterial({ color: '#1a2456', fog: false, side: THREE.DoubleSide })); o.rotation.y = Math.PI / 2; o.position.set(s * 3.5, G0 + 2.6, -9.2); street.add(o); }
    const NS = 170, snow = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basicM('#eef4ff'), NS); snow.frustumCulled = false; grp.add(snow);
    // warm street behind him when he bursts in
    const goldT = canvasTex(128, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.7, 0, w / 2, h * 0.7, h * 0.62); for (const [p, q] of [[0, '#f0a828'], [0.35, '#d9820e'], [0.7, '#a95604'], [1, '#6a3002']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const goldBack = addPlane('#ffffff', 0, 2.6, 3.4, 0, 1.2, -7.55, 0, 0, goldT, false); goldBack.material.toneMapped = false; const goldDoor = glowSpr('#ffc862', 0, 0.95, B + 0.05, 2.6, 0);
    const blueGlow = glowSpr('#7aa0ff', 0, 1.0, B - 0.15, 2.1, 0);
    const pathT = canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, u = x / w, e = 0.08 + 0.3 * v, a = Math.min(1, u / e, (1 - u) / e), b = 1 - v, i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.max(0, a) ** 2 * (0.2 + 0.8 * b * b) * Math.min(1, b * 4); } c.putImageData(im, 0, 0); });
    const bluePath = addPlane('#5c86ff', 0, 1.7, 5.4, 0, 0.022, B + 2.7, -Math.PI / 2, 0, pathT);

    // ---- the leaf of the door: hinged on the right, swings into the hall; brass lever handle
    const leaf = new THREE.Group(); leaf.position.set(D.w / 2, G0, B - 0.02); grp.add(leaf); const L = blocks(leaf, mat(0.14, [D.w / 2, G0, B - 0.02]));
    // blocks() measures from the ground, the leaf group sits on it: build in leaf space then shift by -G0
    const lb = (x, y, z, w, h, d, c) => L.add(x, y - G0, z, w, h, d, c);
    for (let i = 0; i < 5; i++) lb(-(i + 0.5) * D.w / 5, 0.03, 0, D.w / 5 - 0.01, D.h - 0.04, 0.07 + 0.008 * (i % 2), pick(WOOD, i / 5 + 0.01));
    for (const side of [1, -1]) { for (const [py, ph] of [[0.14, 0.5], [1.04, 0.56]]) for (const px of [-0.27, -0.73]) { lb(px, py, side * 0.05, 0.34, ph, 0.02, DKWOOD[1]); lb(px, py + 0.05, side * 0.064, 0.24, ph - 0.1, 0.018, WOOD[2]); }
      lb(-0.5, 0.71, side * 0.05, 0.96, 0.05, 0.02, DKWOOD[3]); lb(-0.5, 0.98, side * 0.05, 0.96, 0.05, 0.02, DKWOOD[3]);
      for (const hy of [0.22, 0.85, 1.48]) lb(-0.045, hy, side * 0.066, 0.07, 0.13, 0.015, '#3a3038');
      lb(-0.87, 0.72, side * 0.07, 0.1, 0.25, 0.022, '#c99c48'); lb(-0.87, 0.735, side * 0.084, 0.024, 0.045, 0.006, '#201408'); }
    L.done();   // blocks() adds G0, lb() takes it off: leaf-local y = height above ground (leaf.position.y = G0)
    const lever = new THREE.Group(); lever.position.set(-0.87, 0.875, 0.13); leaf.add(lever);
    const brassM = basicM('#f0c060'), brassD = basicM('#b8842c');
    const lvb = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); lever.add(o); };
    lvb(brassD, 0, 0, -0.04, 0.085, 0.085, 0.05); lvb(brassM, 0.085, 0, 0, 0.22, 0.045, 0.045); lvb(brassM, 0.205, 0, 0, 0.06, 0.07, 0.06); lvb(brassM, 0, 0, 0, 0.07, 0.07, 0.05);
    // the door's own light: gold line under it, spill on the floor
    const underM = basicM('#e8900c'); underM.toneMapped = false; const underLine = bbox(underM, 0, 0.022, B + 0.04, D.w - 0.06, 0.03, 0.05);
    const underGlow = addPlane('#ffb434', 0, 1.7, 0.95, 0, 0.026, B + 0.22, -Math.PI / 2), underHalo = glowSpr('#ffbc40', 0, 0.04, B + 0.14, 0.5, 0);
    underHalo.scale.set(1.5, 0.26, 1);
    // the travelling front: a soft band of light on the floor + a low haze + sparks
    const frontFloor = addPlane('#ffb836', 0, 4.6, 1.5, 0, 0.03, -5, -Math.PI / 2), frontHaze = addPlane('#ffc24e', 0, 4.4, 2.0, 0, 0.75, -5);
    const NM = 90, motes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffd970', transparent: true, opacity: 0.95, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NM); motes.frustumCulled = false; motes.renderOrder = 3; grp.add(motes);

    // ---- the crowd
    const people = []; let n = 0; const P = (o) => { people.push(makePerson(n++, o)); };
    ROWS.forEach((z, r) => { for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const x = s * (0.82 + j * 0.46 + 0.05 * (hh(r * 13 + j * 7 + s) - 0.5)); P({ x, z: z + 0.01, row: r, col: j, seated: true, zone: 'bench' }); } });
    for (const s of [-1, 1]) for (let j = 0, z = -6.4; z < 1.6; z += 0.55, j++) { P({ x: s * 3.3, z: z + 0.1 * hh(j + s), yBase: 2.15, row: j % 7, seated: true, zone: 'gallery', face: -s * 0.75 }); if (j % 2 === 0) P({ x: s * 3.82, z: z + 0.3, yBase: 2.36, row: (j + 3) % 7, seated: false, zone: 'gallery', face: -s * 0.75, noChild: true }); }
    for (const s of [-1, 1]) for (let j = 0, z = -6.55; z < 1.2; z += 0.62, j++) if (!(s > 0 && z < -6.0)) P({ x: s * (3.45 + 0.35 * hh(j * 3 + s)), z, row: (j + 2) % 8, seated: false, zone: 'wall', face: -s * 0.55, noChild: true });
    for (const [x, z] of [[-3.0, -6.25], [-2.5, -6.55], [-1.95, -6.5], [1.95, -6.55], [2.55, -6.5], [-1.5, -6.62], [1.5, -6.65]]) P({ x, z, row: 0, seated: false, zone: 'wall', face: 0, back: true });
    const D2 = dynBlocks(grp, lit, people.length * 46);

    const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = V(), v2 = V(), warm = new THREE.Color('#fff0d4'), cool = new THREE.Color('#8ea6e8'), goldC = new THREE.Color('#ffe2a0');
    return { frame(k2, n_, M, t = 0) {
      const gas = clamp01(M.gas ?? 1), door = clamp01(M.door ?? 0), full = clamp01(M.full ?? 0), lz = M.lightZ, front = lz !== null && lz !== undefined;
      const gold = full > 0 ? full : 0, doorGold = Math.max(front ? clamp01((lz - B) / 0.6 + 0.4) : 0, gold);
      const shutK = (1 - clamp01(door * 3)) * clamp01(Math.max(M.under ?? 0, M.handle ?? 0));
      U.uKey.value = shutK; U.uUnder.value = shutK * clamp01(M.under ?? 0);
      U.uGas.value = gas; U.uDoor.value = door * (1 - doorGold); U.uFull.value = full; U.uFront.value = front ? 1 : 0; U.uLightZ.value = front ? lz : B; U.uSpot.value = 0;
      Kt.flicker(Math.max(gas, full), t, gold);
      // clock
      const hr = M.clock ?? 7; hHand.rotation.z = -(hr % 12) / 12 * Math.PI * 2; mHand.rotation.z = -(hr % 1) * Math.PI * 2;
      const faceGold = front && lz > B + 0.3 ? 1 : full; faceM.color.copy(cool).lerp(warm, gas).multiplyScalar(0.72 + 0.2 * gas); faceM.color.lerp(goldC, faceGold);
      clockGlow.material.opacity = 0.05 + 0.1 * Math.max(gas, faceGold);
      // door, handle, gold under it
      leaf.rotation.y = ease(door) * 1.6; lever.rotation.z = -ease(clamp01(M.handle ?? 0)) * 0.95;
      const under = clamp01(M.under ?? 0) * (1 - clamp01(door * 5)), pulse = 0.9 + 0.1 * Math.sin(t * 4.3);
      underLine.visible = under > 0.01; underLine.scale.set(Math.min(1, 0.35 + under), 0.4 + 0.6 * under, 1); underGlow.material.opacity = 0.75 * under * pulse; underHalo.material.opacity = 0.7 * under * pulse;
      // blue night through the open door, gold when the news comes
      const blue = clamp01(door * 3) * (1 - doorGold);
      blueGlow.material.opacity = 0.34 * blue; bluePath.material.opacity = (0.16 + 0.55 * (1 - gas)) * blue;
      goldBack.material.opacity = 0.93 * clamp01(door * 3) * doorGold; goldDoor.material.opacity = 0.16 * doorGold * clamp01(door * 3) * (front && !gold ? clamp01(1 - (lz - B) / 7) * 0.7 + 0.3 : 0.25);
      // travelling front
      const moving = front && full < 0.99;
      frontFloor.visible = frontHaze.visible = moving; if (moving) { frontFloor.position.z = lz - 0.25; frontFloor.material.opacity = 0.5 + 0.06 * Math.sin(t * 7); frontHaze.position.z = lz - 0.3; frontHaze.material.opacity = 0.1; }
      const mk = front || full > 0 ? 1 : 0;
      for (let i = 0; i < NM; i++) { const u = (hh(i * 3.9) + t * (0.12 + 0.1 * hh(i))) % 1, z = full > 0.5 || !front ? lerp(B + 0.3, 2.0, hh(i * 5.7)) : Math.max(B + 0.2, lz - 1.6 * hh(i * 5.7) ** 2 + 0.2);
        v1.set((hh(i * 7.1) - 0.5) * (full > 0.5 ? 5 : 3.4) + 0.05 * Math.sin(t * 2 + i), G0 + 0.2 + 2.0 * u, z); motes.setMatrixAt(i, M4.compose(v1, q0, v2.setScalar(mk * (0.008 + 0.014 * hh(i * 2.3)) * Math.sin(u * Math.PI)))); }
      motes.instanceMatrix.needsUpdate = true;
      // snow outside
      for (let i = 0; i < NS; i++) { const u = (hh(i * 2.9) - t * (0.1 + 0.08 * hh(i * 1.7))) % 1, uu = u < 0 ? u + 1 : u; v1.set((hh(i * 4.7) - 0.5) * 3.6 + 0.09 * Math.sin(t * 1.3 + i), G0 + 2.8 * uu, B - 0.45 - 2.6 * hh(i * 8.3)); snow.setMatrixAt(i, M4.compose(v1, q0, v2.setScalar(0.014 + 0.016 * hh(i * 6.1)))); }
      snow.instanceMatrix.needsUpdate = true;
      // people
      const up = clamp01(M.up ?? 0), turn = clamp01(M.turn ?? 0), droop = clamp01(M.droop ?? 0), cheer = clamp01(M.cheer ?? 0), fold = clamp01(M.fold ?? 0), present = M.crowd ?? 1, clr = M.clear;
      lastRow.visible = !(clr && Math.max(clr[0], clr[1]) >= 1.44);
      D2.begin();
      for (const p of people) {
        if (present < 1 && hh(p.i * 9.7 + 2) >= present) continue;
        if (clr && p.zone === 'bench' && p.z >= Math.min(clr[0], clr[1]) - 0.06 && p.z <= Math.max(clr[0], clr[1]) + 0.06 && Math.abs(p.x) < 2.3) continue;
        if (clr && p.zone === 'wall' && p.z < -6 && Math.abs(p.x) < 1.6) continue;
        const h0 = p.back ? 0 : (p.face ?? 0), side = p.x < 0 ? 1 : -1;
        const hEnd = p.zone === 'gallery' || p.zone === 'wall' && !p.back ? side * (Math.PI - 0.32) : side * Math.PI;
        const kb = ease(clamp01(turn * 1.45 - p.d1 * 0.45)), kh = ease(clamp01(turn * 1.9 - p.d1 * 0.35));
        const dr = ease(clamp01(droop * 1.9 - (p.row / 8) * 0.9 - 0.12 * p.d2));
        const uk = ease(clamp01(up * 1.3 - p.d2 * 0.3)), ck = clamp01(cheer * 1.25 - p.d1 * 0.25);
        const hop = ck * Math.abs(Math.sin(t * 7.2 + p.ph)) * (uk > 0.6 || !p.seated ? 0.11 : 0.04);
        drawPerson(D2, p, { sit: p.seated ? 1 - uk : 0, heading: lerp(h0, hEnd, kb), headYaw: (hEnd - h0) * (kh - kb) * 0.62 + 0.06 * Math.sin(t * 0.7 + p.ph * 3) * (1 - turn), pitch: dr * (0.44 + 0.1 * p.d1) + 0.025 * Math.sin(t * 1.4 + p.ph) - 0.14 * ck,
          lean: dr, fold: fold * (1 - ck) * (p.d2 < 0.86 ? 1 : 0), cheer: ck, t, y: hop });
      }
      D2.end();
    } };
  }

  // ================================================================ the podium end
  function makeBostonStage(grp) {
    const R = STAGE, X = R.x, P = R.platform, { U, mat } = lightRig(), lit = mat(0), Kt = kit(grp), { glowSpr, addPlane, lamp } = Kt, { canvasTex } = Kt.T;
    const K = blocks(grp, lit), ZW = R.wallZ, B = ZW - 0.5;
    // hall floor and platform: planks, moulded fascia, two steps at the sides
    for (let x = -X, c = 0; x < X - 0.01; x += 0.24, c++) for (let z = 0.9 - (c % 3) * 0.4; z < 8; z += 1.3) { const z0 = Math.max(z, 0.9), z1 = Math.min(z + 1.3, 8); if (z1 > z0 + 0.05) K.add(x + 0.12, -0.1, (z0 + z1) / 2, 0.232, 0.1, z1 - z0 - 0.012, pick(['#8c6038', '#805732', '#966a40'], hh(c * 5.1 + z))); }
    for (let x = -X, c = 0; x < X - 0.01; x += 0.22, c++) { K.add(x + 0.11, P - 0.06, (B + 0.9) / 2, 0.212, 0.06, 0.9 - B, pick(['#9a6a3e', '#8e6038', '#a47446'], hh(c * 3.7))); K.add(x + 0.11, 0, 0.82, 0.21, P - 0.06, 0.1, pick(DKWOOD, hh(c * 2.9))); K.add(x + 0.11, 0.07, 0.875, 0.13, P - 0.2, 0.02, pick(WOOD, hh(c * 7.1))); }
    K.add(0, P - 0.065, 0.9, 2 * X, 0.05, 0.08, GILT);
    // red carpet on the platform
    for (let i = -5; i <= 5; i++) for (let z = -0.95; z < 0.75; z += 0.2) K.add(i * 0.17, P, z + 0.1, 0.166, 0.01, 0.196, Math.abs(i) === 5 || z < -0.9 || z > 0.5 ? GILT : pick(['#8e2a2c', '#842528', '#982f30'], hh(i * 7 + z * 9)));
    // ---- the big bare cream wall: flat front face (a shadow lies on it), 4 x 2.6
    for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const off = (j % 2) * 0.25, a = Math.max(-2, -2 + i * 0.5 - off), b = Math.min(2, -2 + (i + 1) * 0.5 - off); if (b - a < 0.02) continue; K.add((a + b) / 2, P + j * 0.325, ZW - 0.1, b - a, 0.325, 0.2, pick(['#ecdcb6', '#e8d7b0', '#efe0bc', '#e9d9b3'], hh(i * 7.3 + j * 3.1))); }
    for (const s of [-1, 1]) { for (let j = 0; j < 9; j++) K.add(s * 2.14, P + j * 0.29, ZW - 0.02, 0.24, 0.284, 0.24, j % 2 ? DKWOOD[0] : DKWOOD[3]); K.add(s * 2.14, P, ZW, 0.32, 0.16, 0.3, DKWOOD[2]); K.add(s * 2.14, P + 2.5, ZW, 0.34, 0.12, 0.3, GILT); }
    for (let x = -2.3; x < 2.3; x += 0.23) { K.add(x + 0.115, P + 2.6, ZW - 0.02, 0.224, 0.12, 0.26, DKWOOD[1]); K.add(x + 0.115, P + 2.72, ZW + 0.02, 0.224, 0.06, 0.3, CREAM[1]); K.add(x + 0.115, P, ZW + 0.02, 0.224, 0.09, 0.07, DKWOOD[0]); }
    garland(K, -2.14, -0.71, P + 2.64, ZW + 0.16, 0.17, 5); garland(K, -0.71, 0.71, P + 2.64, ZW + 0.16, 0.17, 9); garland(K, 0.71, 2.14, P + 2.64, ZW + 0.16, 0.17, 13); for (const x of [-2.14, -0.71, 0.71, 2.14]) bow(K, x, P + 2.66, ZW + 0.22);
    // outer walls left and right of the screen wall, with tall windows
    for (const s of [-1, 1]) { K.wall('z', ZW - 0.3, s < 0 ? -X : 2.26, s < 0 ? -2.26 : X, P, 4.6, PLAS, { seed: 20 + s }); K.wall('x', s * (X + 0.06), ZW - 0.3, 8, 0.98, 4.6, PLAS, { seed: 30 + s });
      for (let z = ZW, i = 0; z < 8; z += 0.22, i++) K.add(s * (X - 0.01), 0, z + 0.11, 0.1, 0.98, 0.206, pick(DKWOOD, hh(i * 3.9 + s))); K.add(s * (X - 0.05), 0.98, 3.4, 0.15, 0.07, 9, DKWOOD[1]);
      // side gallery rail
      for (let z = ZW; z < 8; z += 0.4) { K.add(s * 2.95, 2.05, z + 0.2, 0.12, 0.22, 0.392, DKWOOD[0]); K.add(s * 2.95, 2.62, z + 0.2, 0.09, 0.06, 0.392, WOOD[2]); for (let b = 0; b < 3; b++) K.add(s * 2.95, 2.27, z + 0.07 + b * 0.133, 0.045, 0.35, 0.045, CREAM[b % 3]); K.add(s * 3.45, 2.05, z + 0.2, 0.9, 0.13, 0.392, DKWOOD[2]); }
      for (const z of [-0.9, 1.6, 4.1]) { for (let j = 0; j < 14; j++) K.add(s * 2.98, j * 0.32, z, 0.18, 0.314, 0.18, CREAM[j % 3]); K.add(s * 2.98, 1.92, z, 0.26, 0.12, 0.26, GILT); }
      for (let i = 0; i < 2; i++) garland(K, -0.9 + i * 2.5, 1.6 + i * 2.5, 2.6, s * 2.85, 0.3, 50 + i + s, 'z'); }
    // ---- organ pipes high above the wall: a wooden case, rows of tin pipes with gilt mouths
    K.add(0, P + 2.78, ZW - 0.3, 4.4, 0.16, 0.4, DKWOOD[0]);
    for (const [cx, n, hmax] of [[-1.55, 7, 1.0], [0, 11, 1.4], [1.55, 7, 1.0]]) { for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), h = hmax * (1 - 0.42 * u * u), x = cx + (i - (n - 1) / 2) * 0.11, y = P + 2.94, c = i % 2 ? '#b8bcc4' : '#d2d4da';
        K.add(x, y, ZW - 0.3, 0.085, h, 0.085, c); K.add(x, y, ZW - 0.3, 0.062, h, 0.1, c); K.add(x, y + 0.2, ZW - 0.248, 0.066, 0.035, 0.012, GILT); K.add(x, y + h, ZW - 0.3, 0.1, 0.035, 0.1, GILT); K.add(x, y - 0.04, ZW - 0.3, 0.05, 0.06, 0.05, '#8a8c94'); }
      for (const s of [-1, 1]) { const x = cx + s * (n * 0.055 + 0.06); K.add(x, P + 2.94, ZW - 0.3, 0.1, hmax * 0.82, 0.18, DKWOOD[1]); K.add(x, P + 2.94 + hmax * 0.82, ZW - 0.3, 0.14, 0.09, 0.2, GILT); } }
    K.wall('z', ZW - 0.55, -2.26, 2.26, P + 2.9, 4.9, DKWOOD, { bw: 0.3, bh: 0.22, seed: 61 });
    for (let x = -X, i = 0; x < X - 0.01; x += 0.6, i++) for (let z = B, j = 0; z < 8; z += 0.6, j++) K.add(x + 0.3, 4.75, z + 0.3, 0.59, 0.1, 0.59, pick(['#b09066', '#a6875e'], hh(i * 7 + j)));
    // ---- lectern: dark wood, low enough to leave face and hands free
    const lz = R.lectern[2];
    K.add(0, P, lz, 0.36, 0.045, 0.22, DKWOOD[2]); K.add(0, P + 0.045, lz, 0.2, 0.17, 0.12, DKWOOD[0]); K.add(0, P + 0.065, lz + 0.065, 0.11, 0.13, 0.012, WOOD[1]); K.add(0, P + 0.215, lz, 0.3, 0.03, 0.17, DKWOOD[3]); K.add(0, P + 0.245, lz, 0.46, 0.04, 0.24, DKWOOD[1]); K.add(0, P + 0.285, lz + 0.1, 0.46, 0.022, 0.035, GILT); K.add(0.03, P + 0.285, lz - 0.01, 0.2, 0.008, 0.14, '#f2e8d0', 0.12);
    for (let i = -1; i <= 1; i++) K.add(i * 0.05, P + 0.095 + (i ? 0 : 0.035), lz + 0.074, 0.028, 0.028, 0.008, GILT);
    // water jug on a small table at the side
    K.add(-0.78, P + 0.3, 0.05, 0.3, 0.035, 0.24, DKWOOD[3]); K.add(-0.78, P, 0.05, 0.06, 0.3, 0.06, DKWOOD[0]); K.add(-0.78, P, 0.05, 0.2, 0.03, 0.18, DKWOOD[2]); K.add(-0.82, P + 0.335, 0.05, 0.09, 0.14, 0.09, '#c4d4e4'); K.add(-0.82, P + 0.475, 0.05, 0.05, 0.05, 0.05, '#d8e6f4'); K.add(-0.69, P + 0.335, 0.08, 0.055, 0.07, 0.055, '#c4d4e4');
    // flowers/greens along the platform edge
    for (const x of [-1.9, 1.9]) { K.add(x, P, 0.55, 0.24, 0.2, 0.24, '#8a5a3a'); K.add(x, P + 0.2, 0.55, 0.28, 0.04, 0.28, GILT); for (let i = 0; i < 46; i++) K.add(x + (hh(i * 3.1 + x) - 0.5) * 0.36, P + 0.22 + hh(i * 5.3) * 0.34, 0.55 + (hh(i * 7.7) - 0.5) * 0.3, 0.075, 0.075, 0.075, i % 9 === 4 ? '#c8382c' : pick(GREEN, hh(i)), i); }
    // ---- gas standards left and right
    for (const s of [-1, 1]) { const x = s * 1.78, z = -0.72; K.add(x, P, z, 0.26, 0.06, 0.26, '#8a6228'); K.add(x, P + 0.06, z, 0.16, 0.07, 0.16, '#b8893a'); K.add(x, P + 0.13, z, 0.045, 1.08, 0.045, '#c99c48'); for (const y of [0.42, 0.8]) K.add(x, P + y, z, 0.085, 0.05, 0.085, GILT); K.add(x, P + 1.21, z, 0.36, 0.035, 0.035, '#b8893a');
      for (const k of [-1, 1]) lamp(K, x + k * 0.14, P + 1.4, z - 0.02, 0, 0.12, 0.95); lamp(K, s * 2.62, 2.0, ZW - 0.22, 0, 1, 1.05); }
    // ---- two chairs
    for (const [cx, , cz] of R.chairs) { const s = Math.sign(cx); K.add(cx, P + 0.24, cz, 0.42, 0.05, 0.36, '#8e2a2c'); K.add(cx, P + 0.21, cz, 0.45, 0.04, 0.39, DKWOOD[1]); for (const a of [-1, 1]) for (const b of [-1, 1]) K.add(cx + a * 0.19, P, cz + b * 0.16, 0.05, 0.22, 0.05, DKWOOD[0]);
      for (const a of [-1, 1]) { K.add(cx + a * 0.2, P + 0.29, cz - 0.17, 0.055, 0.56, 0.055, DKWOOD[3]); K.add(cx + a * 0.2, P + 0.85, cz - 0.17, 0.08, 0.06, 0.08, GILT); K.add(cx + a * 0.23, P + 0.4, cz + 0.02, 0.05, 0.035, 0.36, DKWOOD[1]); } K.add(cx, P + 0.42, cz - 0.175, 0.36, 0.34, 0.04, '#7a2226'); K.add(cx, P + 0.76, cz - 0.175, 0.38, 0.06, 0.055, DKWOOD[0]); void s; }
    // ---- front rows (benches seen from behind)
    for (const z of R.rows) for (let x = -2.6, i = 0; x < 2.55; x += 0.433, i++) { K.add(x + 0.215, 0.2, z, 0.428, 0.055, 0.27, pick(WOOD, hh(i + z))); K.add(x + 0.215, 0.32, z + 0.16, 0.428, 0.07, 0.05, pick(WOOD, hh(i * 5 + z))); K.add(x + 0.215, 0.405, z + 0.165, 0.433, 0.025, 0.07, DKWOOD[0]); K.add(x + 0.215, 0, z + 0.13, 0.06, 0.2, 0.05, DKWOOD[2]); }
    addPlane('#000000', 0.45, 4.6, 0.7, 0, 0.012, 1.1, -Math.PI / 2, 0, Kt.gradT, false);
    K.done();

    const sitters = R.chairs.map(([x, , z], i) => makePerson([211, 318][i], { x, z: z + 0.02, yBase: P, seated: true, face: -Math.sign(x) * 0.35, row: i, noChild: true }));
    const heads = []; let n = 0;
    R.rows.forEach((z, r) => { for (let j = 0; j < 9; j++) { const x = -1.95 + j * 0.485 + (r % 2 ? 0.24 : 0); heads.push(makePerson(400 + n++, { x: x + 0.04 * (hh(n) - 0.5), z, row: r, seated: true })); } });
    const D2 = dynBlocks(grp, lit, (heads.length + 2) * 46);
    [[-1.78, P + 1.5, -0.6], [1.78, P + 1.5, -0.6], [-2.6, 2.1, -1.2], [2.6, 2.1, -1.2], [0, 3.0, 2.4], [-1.6, 3.2, 3.6], [1.6, 3.2, 3.6]].forEach(([x, y, z], i) => U.uLamps.value[i].set(x, G0 + y, z));
    const spotPool = addPlane('#ffcf88', 0, 1.9, 1.3, 0, P + 0.016, 0.1, -Math.PI / 2), rim = glowSpr('#ffca80', 0, P + 0.95, -0.35, 2.0, 0);
    const beam = addPlane('#ffd8a0', 0, 1.3, 3.2, 0, P + 1.6, -0.45, 0, 0, canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, half = 0.16 + 0.34 * v, u = Math.abs(x / w - 0.5), a = Math.max(0, 1 - u / half), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a * a * (1 - 0.6 * v); } c.putImageData(im, 0, 0); }));

    return { frame(k2, n_, M, t = 0) {
      const gas = clamp01(M.gas ?? 1), spot = clamp01(M.spot ?? 0), droop = clamp01(M.droop ?? 0);
      U.uRim.value = 2.6; U.uGas.value = gas; U.uDoor.value = 0; U.uFull.value = clamp01(M.full ?? 0); U.uFront.value = 0; U.uSpot.value = spot;
      Kt.flicker(gas, t, 0);
      spotPool.material.opacity = 0.3 * spot; rim.material.opacity = 0.1 + 0.08 * spot; beam.material.opacity = 0.12 * spot;
      D2.begin();
      if ((M.crowd ?? 1) > 0) for (const p of sitters) drawPerson(D2, p, { sit: 1, heading: p.face, headYaw: -Math.sign(p.x) * 0.3, pitch: droop * 0.35 + 0.02 * Math.sin(t * 1.2 + p.ph), lean: droop, fold: 0, cheer: 0, t });
      const hk = M.heads ?? 1;
      for (const p of heads) { if (hk < 1 && hh(p.i * 9.7 + 2) >= hk) continue;
        const dr = ease(clamp01(droop * 1.7 - p.row * 0.3 - 0.15 * p.d2));
        drawPerson(D2, p, { sit: 1, heading: Math.PI + 0.05 * Math.sin(p.ph), headYaw: (p.d1 - 0.5) * 0.25, pitch: dr * (0.5 + 0.12 * p.d1) + 0.02 * Math.sin(t * 1.3 + p.ph), lean: dr * 1.6, fold: 0, cheer: 0, t }); }
      D2.end();
    } };
  }
  return { makeBostonHall, makeBostonStage };
}
