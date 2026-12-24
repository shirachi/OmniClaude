// @reel sky-sang
// set-shephill.js: the shepherds' hill over Bethlehem at night (Luke 2), reel `sky-sang`. Proof: reels/_set_shephill_proof. No modern things, no crosses, no domes.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'shepHill';
//   import { SHEPHILL, POINT, hay, shepMood, shepMix } from '../../../library/assets/voxel-chibi/set-shephill.js';
//   export const mood = (f) => shepMood('hillNight')                     hillNight | hillGlory
//   export const mood = (f) => shepMood('hillNight', { glow: k, point: j, town: t })     or shepMix(k, o): night -> glory, k 0..1 (moodMix drops these keys: use the helpers)
//     glow  0..1  warm gold light floods the sky behind the boy, rim light on rocks and grass.
//     gold  0..1  the grass lights up gold in a ring spreading out from the origin (bright ring edge while it travels).
//     point 0..1  light gathers into one star at POINT (motes stream in, then the star and its rays).
//     town  0..1  town windows light one after another (about a quarter are lit at 0; the hillNight default 0.2 lights nearly half).
//   export const cam = () => SHEPHILL.cams.wide;       cams: hook (boy, medium), wide, vista (high), low (from the grass, big sky), townward (past the hill edge to the town).
// SIZES: chibi metres, ground y -0.8, a figure is about 1.0 m. Camera az 0 looks toward -z. Flat grass |x| < 2.6, z -2.6..1.6 is empty (dancers).
//   Open sky everywhere above stage y 1.2 over the hill (angel choir: SHEPHILL.choir). The olive tree stays at the back left corner. Checked az -35..35, dist 2.0..7.
// Light: every block is lit in stage space by virtual lamps in the shader (no scene lights). Everything is a pure function of (mood, t).
// This file imports nothing and touches no browser global at top level (perf modules and acting.mjs load it in node).
export const GROUND = -0.8;
const G = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });

/** the one star-like point of light (stage coords) */
export const POINT = [0, 1.9, -5];
/** the hay pile by the sheepfold, right: the lambs run for it */
export const hay = [1.5, G, -2.92];
export const SHEPHILL = {
  boy: [0, G, 0], old: [[-0.72, G, -0.55], [0.74, G, -0.7], [-1.15, G, 0.15]], angel: [0, 0.75, -2.2], point: POINT, hay, embers: [-1.3, G, -2.9], town: [-2.7, -1.0, -15.5],
  floor: { x: 2.6, z0: -2.6, z1: 1.6 }, brow: -3.7,                                                          // empty grass; the hill starts to fall at z = brow
  choir: { rows: [{ y: 1.25, z: -2.8, x: 1.3 }, { y: 1.9, z: -3.8, x: 1.9 }, { y: 2.6, z: -4.8, x: 2.4 }] },  // stage coords of the rows' feet, x = half width
  cams: {
    hook: cam0([0, G, 0], 12, 2.7, 0.86, 0.96, 42), wide: cam0([0, G, 0], 0, 4.6, 0.75, 0.98, 50), vista: cam0([0, G, -0.6], -10, 6.4, 1.75, 1.9, 50),
    low: cam0([0, G, 0], 6, 3.3, 0.2, 1.08, 52), townward: cam0([-0.7, G, -1.5], 12, 4.5, 1.2, 0.72, 40),
  },
};
export const SHEPHILL_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'shepHill' };
export const SHEPHILL_MOODS = {
  hillNight: { gain: '#f0f2ff', lift: '#04050e', sat: 1.1, exposure: 1.0, vig: 0.26, hour: 23.5, fjGain: '#f0f2ff', fjExposure: 1.0, card: [1.14, 1.05, 0.96], fog: '#2a3a6a', glow: 0, gold: 0, point: 0, town: 0.2 },
  hillGlory: { gain: '#fff3de', lift: '#0a0604', sat: 1.12, exposure: 1.02, vig: 0.2, hour: 23.5, fjGain: '#fff4e2', fjExposure: 1.0, card: [1.0, 0.95, 0.8], fog: '#7a5a50', glow: 1, gold: 1, point: 0, town: 0.6 },
};
/** 'hillNight' | 'hillGlory' plus keys; the card light turns warm with glow / gold */
export function shepMood(name = 'hillNight', o = {}) {
  const M = { ...SHEPHILL_MOODS[name], ...o }, w = clamp(Math.max(M.glow, M.gold * 0.8)), A = SHEPHILL_MOODS.hillNight.card, B = SHEPHILL_MOODS.hillGlory.card;
  return { ...M, card: o.card ?? A.map((v, i) => lerp(v, B[i], w)) };
}
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), mixHex = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], k)).toString(16).padStart(2, '0')).join('');
/** night -> glory, k 0..1; extra keys win (e.g. shepMix(k, { gold: 0, town: 1 })) */
export function shepMix(k = 0, o = {}) {
  const t = clamp(k), A = SHEPHILL_MOODS.hillNight, B = SHEPHILL_MOODS.hillGlory, M = { ...A };
  for (const p of Object.keys(A)) if (p !== 'card') M[p] = typeof A[p] === 'number' ? lerp(A[p], B[p], t) : mixHex(A[p], B[p], t);
  const q = { ...M, ...o }, w = clamp(Math.max(q.glow, q.gold * 0.8));
  return { ...q, card: o.card ?? A.card.map((v, i) => lerp(v, B.card[i], w)) };
}

export function shephillSets({ THREE, tools }) {
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();

  function makeShepHill(grp) {
    const { canvasTex } = tools(grp);
    // ---------------------------------------------------------------- light
    const LAMPS = [[-1.3, 0.22, -2.9, 2.3, [1.9, 0.62, 0.14], 'fire'], [-1.3, 0.8, -2.6, 3.6, [0.42, 0.17, 0.05], 'fire2'], [0.1, 1.9, 0.7, 3.4, [0.12, 0.14, 0.2], 'fill'], [1.9, 0.75, -3.2, 2.9, [1.6, 0.78, 0.22], 'lamp'],
      [-4.1, 0.3, -13.4, 3.6, [1.1, 0.52, 0.16], 'town'], [-1.7, 0.2, -14.2, 3.6, [1.1, 0.52, 0.16], 'town'], [-3.2, 0.7, -16.8, 4.2, [0.9, 0.44, 0.14], 'town'], [0.0, 0.3, -17.2, 3.6, [0.8, 0.4, 0.12], 'town']];
    const U = { uAmb: { value: new THREE.Vector3() }, uMoon: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector3() }, uGold: { value: 0 }, uMd: { value: new THREE.Vector3(-0.5, 0.7, 0.45).normalize() },
      uL: { value: LAMPS.map(([x, y, z, r]) => new THREE.Vector4(x, G + y, z, r)) }, uC: { value: LAMPS.map(() => new THREE.Vector3()) } };
    function lit(ground) {
      const n = LAMPS.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(instanceMatrix) * normal;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmb, uMoon, uMd, uBack; uniform float uGold; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 alb = diffuseColor.rgb; vec3 li = uAmb * (0.82 + 0.34 * N.y + 0.12 * N.z) + uMoon * max(0., dot(N, uMd)) + uBack * max(0., dot(N, vec3(0., 0.55, -0.835)));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / max(r, 1e-3)))); }
 diffuseColor.rgb = alb * li;
 ${ground ? `if (uGold > 0.001) { float R = uGold * 11.0, q = length(vSP.xz) + 0.18 * sin(vSP.x * 3.1) * sin(vSP.z * 2.7); float k = 1. - smoothstep(R - 0.7, R, q); float up = 0.45 + 0.55 * max(0., N.y);
 vec3 gc = (alb * vec3(1.18, 0.9, 0.34) + vec3(0.07, 0.036, 0.004)) * up * (1.0 - 0.45 * smoothstep(1.5, 8.0, q)); diffuseColor.rgb = mix(diffuseColor.rgb, gc, k * smoothstep(0., 0.08, uGold));
 float e = exp(-pow((q - R + 0.3) / 0.22, 2.)) * (1. - smoothstep(0.55, 0.95, uGold)); diffuseColor.rgb += vec3(0.55, 0.32, 0.04) * e * up; }` : ''}`);
      };
      m.customProgramCacheKey = () => `shep${n}${ground ? 'g' : ''}`; return m;
    }
    /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom over the ground, m brightness. mat 'lit' | 'ground' | 'flat' (self-lit) */
    function kit(mat = 'lit', parent = grp) {
      const A = [];
      return { A, add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m]); },
        done() {
          const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
          const im = new THREE.InstancedMesh(geo, mat === 'flat' ? new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }) : lit(mat === 'ground'), A.length);
          A.forEach(([t, x, y, z, w, h, d, ry, m], i) => { im.setMatrixAt(i, M4.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); });
          im.frustumCulled = false; parent.add(im); return im;
        } };
    }
    const T = kit('ground'), V = kit('lit'), F = kit('flat');
    const rt = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const spr = (color, x, y, z, w, h, o, ro = 3) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color, fog: false, opacity: o })); m.position.set(x, y, z); m.scale.set(w, h, 1); m.renderOrder = ro; grp.add(m); return m; };

    // ---------------------------------------------------------------- sky: gradient + block stars, then the gold flood
    const sky = new THREE.Mesh(new THREE.SphereGeometry(86, 48, 32), new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, side: THREE.BackSide, map: canvasTex(4096, 2048, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#060a22'], [0.24, '#0c1540'], [0.36, '#17265c'], [0.44, '#2b4282'], [0.485, '#4a62a0'], [0.503, '#6a78ac'], [0.53, '#2a3668'], [1, '#0e1430']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 6200; i++) { const y = hash(i * 5.13) * h * 0.485, b = hash(i * 3.7), s = b > 0.965 ? 6 : b > 0.85 ? 4 : b > 0.55 ? 3 : 2; c.fillStyle = `rgba(${b > 0.8 ? '255,238,208' : '212,224,255'},${(0.25 + 0.75 * b) * (1 - 0.7 * ss(0.4, 0.49, y / h))})`; c.fillRect(Math.floor(hash(i * 7.77) * w), Math.floor(y), s, s); }
    }) })); sky.position.y = G; sky.renderOrder = -12; grp.add(sky);
    const stars = []; [[-9, 13, -46, 2.2], [11, 18, -44, 2.4], [4, 25, -46, 1.8], [-16, 22, -42, 1.9], [19, 9, -46, 1.6], [-3, 17, -48, 1.3], [-22, 10, -44, 1.7], [8, 11, -50, 1.2]].forEach(([x, y, z, s], i) => stars.push([spr('#cfdcff', x, y, z, s, s, 0.7, -9), spr('#ffffff', x, y, z, s * 0.26, s * 0.26, 1, -9), i]));
    const floodU = { uGlow: { value: 0 }, uT: { value: 0 }, uDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() } };
    const flood = new THREE.Mesh(new THREE.SphereGeometry(82, 64, 48), new THREE.ShaderMaterial({ uniforms: floodU, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uGlow, uT; uniform vec3 uDir; varying vec3 vD;
void main(){ vec3 d = normalize(vD); float a = acos(clamp(dot(d, uDir), -1., 1.)); vec3 X = normalize(cross(uDir, vec3(0., 1., 0.))), Y = cross(X, uDir); float an = atan(dot(d, Y), dot(d, X));
 float rays = pow(0.5 + 0.5 * sin(an * 17. + 1.7 * sin(an * 5. + uT * 0.35) + uT * 0.22), 2.) * smoothstep(0.03, 0.14, a) * exp(-a * 3.4);
 float core = exp(-a * a / 0.022), wide = exp(-a * a / 0.2), band = exp(-pow((d.y - 0.02) / 0.11, 2.)) * exp(-a * a / 1.6);
 vec3 c = vec3(1.0, 0.74, 0.36) * core * 0.72 + vec3(0.62, 0.34, 0.09) * wide * 0.62 + vec3(0.42, 0.2, 0.09) * band * 0.45 + vec3(0.8, 0.52, 0.17) * rays * 0.55;
 gl_FragColor = vec4(c * uGlow, 1.); }` })); flood.position.y = G; flood.renderOrder = -11; grp.add(flood);

    // ---------------------------------------------------------------- the hill top
    const GRASS = ['#86a85c', '#789a52', '#94b266', '#6d8c4a', '#a2b06a'], DRY = ['#b8aa6c', '#a89a60', '#c2b478'], EARTH = ['#8a6e4c', '#7a6044', '#9a7c56'], PATH = ['#a0965c', '#94905a', '#aa9c62'], ROCK = ['#c2b49a', '#b2a48a', '#cfc2a8', '#a09278'], ROCKD = ['#8a7e68', '#978a72'];
    const hgt = (x, z) => { const fall = ss(SHEPHILL.brow, -8.5, z), side = ss(6.5, 11, Math.abs(x)); return -2.9 * fall - 1.6 * side * (1 - fall) - 0.25 * ss(1.0, 0, fall) * ss(2.9, 4.5, Math.abs(x)) * (vn(x * 1.1, z * 1.1, 3) - 0.6); };
    const townG = (x, z) => lerp(-1.75, -0.55, ss(-12.2, -19, z)) - 1.3 * ss(3.2, 6, Math.abs(x + 2.4)) * (1 - ss(-21, -24, z));
    const tile = (x, z, s, y, sd = 0) => { const j = hash(x * 4.7 + z * 9.1 + sd), p = vn(x * 0.9, z * 0.9, 7), q = vn(x * 1.5 + 4, z * 1.5, 21) + 0.18 * (j - 0.5), tone = q > 0.76 ? pick(PATH, hash(j * 13)) : p + 0.14 * (j - 0.5) > 0.66 ? pick(DRY, hash(j * 5)) : pick(GRASS, 0.75 * vn(x * 2.2, z * 2.2, 8) + 0.25 * j); T.add(tone, x, y - 0.5, z, s * 1.004, 0.5 + 0.024 * (hash(j * 77) - 0.5) - (q > 0.76 ? 0.006 : 0), s * 1.004, 0, 0.93 + 0.14 * hash(j * 31)); };
    for (let x = -3.6; x < 3.6; x += 0.12) for (let z = -3.72; z < 3.6; z += 0.12) tile(x + 0.06, z + 0.06, 0.12, hgt(x, z));
    for (let x = -10; x < 10; x += 0.24) for (let z = -3.72; z < 9; z += 0.24) if (!(x > -3.61 && x < 3.59 && z < 3.59)) tile(x + 0.12, z + 0.12, 0.24, hgt(x, z));
    // the fall: stepped terraces of grass, earth risers and rock, down to the valley and up to the town
    for (let x = -17; x < 14; x += 0.34) for (let z = -23; z < -3.72; z += 0.34) {
      const cx = x + 0.17, cz = z + 0.17, raw = cz > -11 ? hgt(cx, cz) + 0.3 * (vn(cx * 0.7, cz * 0.7, 9) - 0.5) * ss(-3.8, -5.5, cz) : townG(cx, cz), y = Math.round(raw / 0.16) * 0.16, j = hash(cx * 3.3 + cz * 5.9);
      const rocky = vn(cx * 1.1, cz * 1.1, 12) > 0.72;
      T.add(rocky ? pick(ROCKD, j) : pick(GRASS, j), x + 0.17, y - 0.12, cz, 0.342, 0.12, 0.342, 0, (cz < -11 ? 0.62 : 0.9) * (0.9 + 0.2 * j));
      V.add(pick(EARTH, hash(j * 9)), x + 0.17, y - 0.9, cz, 0.342, 0.79, 0.342, 0, cz < -11 ? 0.6 : 0.8);
    }
    F.add('#141d38', 0, -7, -30, 90, 3.6, 40);                                                   // valley floor under everything
    const rockAt = (K, cx, y0, cz, r, hh2, g, sd) => { const nx = Math.ceil(r / g), ny = Math.max(1, Math.round(hh2 / g)); for (let iy = 0; iy < ny; iy++) { const k = Math.sqrt(1 - ((iy + 0.3) / (ny + 0.3)) ** 2); for (let ix = -nx; ix <= nx; ix++) for (let iz = -nx; iz <= nx; iz++) { const e = Math.hypot(ix * g / (r * k), iz * g / (r * 0.8 * k)); if (e > 1 + 0.2 * (hash(sd + ix * 7 + iz * 3 + iy) - 0.5)) continue; const j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3); K.add(pick(ROCK, j), cx + ix * g, y0 + iy * hh2 / ny - (iy ? 0 : 0.05), cz + iz * g, g - 0.004, hh2 / ny + (iy ? 0 : 0.05) + 0.015 * (j - 0.5), g - 0.004, 0, 0.82 + 0.24 * (iy + 1) / ny); } } };
    // rocks: the brow, the corners, and a few low ones in front of the floor (foreground)
    for (let i = 0; i < 30; i++) { const x = -5 + 10 * hash(i * 2.3), z = SHEPHILL.brow - 0.05 - 0.9 * hash(i * 4.1), r = 0.1 + 0.2 * hash(i * 6.7) ** 2; if (Math.abs(x + 1.3) < 0.45 || Math.abs(x - 1.5) < 0.7) continue; rockAt(V, x, hgt(x, z) - 0.03, z, r, r * (0.5 + 0.4 * hash(i)), 0.075, i * 11); }
    for (const [x, z, r, h, g] of [[-3.15, -1.5, 0.45, 0.42, 0.09], [-2.95, -0.75, 0.22, 0.2, 0.07], [-3.4, 0.6, 0.3, 0.24, 0.08], [3.15, 0.55, 0.3, 0.26, 0.08], [3.4, 1.6, 0.42, 0.36, 0.09], [-1.45, 2.15, 0.24, 0.17, 0.055], [-1.05, 2.45, 0.11, 0.08, 0.04], [1.5, 1.95, 0.19, 0.13, 0.05], [-3.0, 2.4, 0.45, 0.34, 0.09], [2.6, 3.0, 0.3, 0.2, 0.07], [-2.05, -3.05, 0.2, 0.18, 0.06]]) rockAt(V, x, 0, z, r, h, g, x * 31 + z * 7);
    for (let i = 0; i < 1100; i++) { const x = -3.6 + 7.2 * hash(i * 1.31), z = -3.6 + 7 * hash(i * 2.71), s = 0.012 + 0.028 * hash(i * 5.3) ** 3; if (hash(i * 3.97) > (Math.abs(x) < 2.5 && z > -2.5 && z < 1.6 ? 0.12 : 0.55)) continue; T.add(pick(ROCKD, hash(i * 7.1)), x, -0.003, z, s * 1.3, s * 0.7, s, i, 0.72); }
    // grass tufts: short on the dance floor, tall round the edges and in front; small white flowers
    const tuft = (x, z, h, n, sd) => { for (let i = 0; i < n; i++) { const a = hash(sd + i * 2.3) * 6.283, r = 0.045 * Math.sqrt(hash(sd + i * 5.7)), L = h * (0.55 + 0.6 * hash(sd + i * 1.9)), bx = x + r * Math.cos(a), bz = z + r * Math.sin(a), c = pick(hash(sd) > 0.75 ? DRY : GRASS, hash(sd + i)); T.add(c, bx, hgt(x, z), bz, 0.009, L * 0.6, 0.009, a, 0.78); T.add(c, bx + 0.35 * r * Math.cos(a), hgt(x, z) + L * 0.55, bz + 0.35 * r * Math.sin(a), 0.006, L * 0.45, 0.006, a, 1.08); } };
    for (let i = 0; i < 1500; i++) { const x = -4.6 + 9.2 * hash(i * 1.7 + 1), z = -3.65 + 7.2 * hash(i * 2.9 + 2), floor = Math.abs(x) < 2.6 && z > -2.6 && z < 1.6; if (floor && hash(i * 7) > 0.28) continue; tuft(x, z, floor ? 0.038 : 0.05 + 0.075 * hash(i * 4.3) ** 2, floor ? 5 : 9, i * 13); }
    for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (0.62 + 1.5 * hash(i * 3.1)), z = 1.75 + 1.6 * hash(i * 4.7); tuft(x, z, 0.055 + 0.055 * hash(i), 13, 900 + i * 7); }
    for (let i = 0; i < 220; i++) { const x = -3.4 + 6.8 * hash(i * 6.1), z = -3.5 + 6.5 * hash(i * 8.3); if (vn(x * 1.4, z * 1.4, 17) < 0.55) continue; const h = 0.025 + 0.025 * hash(i); T.add(GRASS[1], x, 0, z, 0.008, h, 0.008); T.add(i % 3 ? '#ffe4a8' : '#f0b850', x, h, z, 0.024, 0.014, 0.024, i, 1.1); }

    // ---------------------------------------------------------------- sheepfold wall (dry stone), hay, gear
    const dry = (x0, z0, x1, z1, h, sd) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ry = Math.atan2(-uz, ux); for (let r = 0, y = -0.02; y < h - 0.02; r++) { const bh = 0.085 + 0.025 * hash(sd + r); for (let a = hash(sd + r * 3) * 0.08, i = 0; a < L; i++) { const j = hash(sd + r * 17 + i * 5.3), w = Math.min(0.09 + 0.12 * j, L - a + 0.04); V.add(pick(['#d2b48a', '#b0926c', '#e4c89c', '#967a5a'], hash(j * 91)), x0 + ux * (a + w / 2), y, z0 + uz * (a + w / 2), w - 0.008, bh - 0.008 + (y + bh >= h - 0.02 ? 0.05 * hash(j * 7) : 0), 0.17 + 0.05 * hash(j * 33), ry, 0.72 + 0.5 * j); a += w; } y += bh; } };
    dry(0.6, -3.62, 3.55, -3.56, 0.42, 5); dry(3.55, -3.56, 3.62, -0.7, 0.4, 25); dry(2.6, -2.7, 3.55, -2.72, 0.34, 45); dry(0.6, -3.62, 0.52, -3.2, 0.3, 65);
    const STRAW = ['#e8c464', '#d8b254', '#f4d884', '#c49c44'];
    for (let i = 0; i < 900; i++) { const a = hash(i * 1.3) * 6.283, r = 0.52 * Math.sqrt(hash(i * 2.9)), y = 0.4 * (1 - (r / 0.54) ** 2) * hash(i * 4.1) ** 0.45, ry = hash(i * 5.7) * 3.14, L = 0.07 + 0.09 * hash(i * 3.3); T.add(pick(STRAW, hash(i * 7.9)), hay[0] + r * Math.cos(a), y, hay[2] + r * Math.sin(a) * 0.75, L, 0.02, 0.022, ry, 0.9 + 0.35 * y); }
    for (let i = 0; i < 60; i++) { const a = hash(i * 9.1) * 6.283, r = 0.4 + 0.35 * hash(i * 4.4); T.add(pick(STRAW, hash(i)), hay[0] + r * Math.cos(a), 0.004, hay[2] + r * Math.sin(a) * 0.6, 0.1, 0.008, 0.016, i, 0.9); }
    const WOOD = ['#9a7248', '#86603c', '#ae845a'];
    const crook = (x, y, z, h, sd) => { for (let i = 0; i < 9; i++) V.add(pick(WOOD, hash(sd + i)), x + 0.012 * i * h / 9 * 4, y + i * h / 9, z - 0.02 * i / 9, 0.03, h / 9 + 0.006, 0.03); const tx = x + 0.048 * h; V.add(WOOD[2], tx + 0.035, y + h - 0.01, z - 0.02, 0.1, 0.03, 0.03); V.add(WOOD[2], tx + 0.075, y + h - 0.08, z - 0.02, 0.03, 0.08, 0.03); };
    // a clay oil lamp on a post in the fold: the warm light at the right
    V.add(WOOD[1], 2.1, 0, -3.45, 0.055, 0.66, 0.055); V.add(WOOD[0], 2.06, 0.62, -3.42, 0.16, 0.035, 0.1); V.add('#b46c3c', 2.02, 0.655, -3.4, 0.1, 0.05, 0.08); F.add('#ffb040', 1.985, 0.705, -3.4, 0.028, 0.06, 0.028); F.add('#fff0b0', 1.985, 0.71, -3.385, 0.015, 0.035, 0.008);
    const lampGlow = spr('#ff9c3c', 1.99, G + 0.73, -3.35, 0.75, 0.75, 0.55);
    crook(2.62, 0, -2.62, 0.78, 3); crook(2.78, 0, -2.63, 0.66, 9);
    const jar = (x, z, s, C) => [[0.05, 0.03], [0.085, 0.045], [0.1, 0.07], [0.095, 0.055], [0.065, 0.045], [0.04, 0.05], [0.055, 0.022]].reduce((y, [r, h], i) => { V.add(C[i % C.length], x, y, z, r * 2 * s, h * s, r * 1.4 * s); V.add(C[(i + 1) % C.length], x, y, z, r * 1.4 * s, h * s * 0.98, r * 2 * s); return y + h * s; }, 0);
    jar(2.3, -2.95, 1.1, ['#c47a48', '#b46c3c']); jar(-1.92, -2.72, 0.9, ['#c8845a', '#b06a40']);
    for (const [x, z, w, d, c] of [[-0.8, -2.98, 0.26, 0.17, '#8a5a44'], [-2.0, -3.22, 0.2, 0.2, '#6a7a8c']]) { V.add(c, x, 0, z, w, 0.1, d, 0.3); V.add(c, x, 0.09, z, w * 0.7, 0.05, d * 0.7, 0.3, 1.15); V.add('#c8a860', x, 0.13, z, w * 0.25, 0.04, d * 0.25, 0.3); }
    // embers: a stone ring, logs, glowing coals, little flames
    const E = SHEPHILL.embers;
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; V.add(pick(ROCK, hash(i * 3)), E[0] + 0.26 * Math.cos(a), -0.01, E[2] + 0.22 * Math.sin(a), 0.11, 0.075 + 0.03 * hash(i), 0.1, -a); }
    for (let i = 0; i < 4; i++) { V.add('#3a2418', E[0] + 0.02 * Math.cos(i * 1.7), 0.01 + 0.012 * i, E[2], 0.34, 0.035, 0.05, i * 0.8 + 0.3); }
    for (let i = 0; i < 46; i++) { const a = hash(i * 2.2) * 6.283, r = 0.17 * Math.sqrt(hash(i * 3.4)); F.add(pick(['#ff7a1c', '#ff5410', '#ffa838', '#a8280a'], hash(i * 5)), E[0] + r * Math.cos(a), 0.004 + 0.04 * (1 - r / 0.17) * hash(i), E[2] + r * Math.sin(a) * 0.8, 0.035, 0.028, 0.035, a); }
    const flames = [[0, 0, 0.17], [-0.07, 0.03, 0.11], [0.08, -0.02, 0.12]].map(([dx, dz, h], i) => { const g = new THREE.Group(), K = kit('flat', g); K.add('#ff6a14', 0, 0, 0, 0.07, h * 0.5, 0.05); K.add('#ff9a24', 0.008, h * 0.45, 0, 0.045, h * 0.32, 0.035); K.add('#ffd060', 0.012, h * 0.74, 0, 0.024, h * 0.3, 0.02); K.add('#ffe8a0', 0, 0.015, 0.028, 0.035, h * 0.3, 0.01); const im = K.done(); im.position.y = -G; g.position.set(E[0] + dx, G + 0.04, E[2] + dz); grp.add(g); return g; });
    const fireGlow = spr('#ff8a2c', E[0], G + 0.15, E[2] + 0.1, 0.9, 0.65, 0.34), sparks = [0, 1, 2, 3, 4, 5, 6].map(() => spr('#ffb050', 0, 0, 0, 0.03, 0.03, 0.9));

    // ---------------------------------------------------------------- sheep resting in the fold and along the brow
    const sheep = [], WOOL = ['#ffdcaa', '#f8cf98', '#ffe4b8'], FACE = '#b07c58';
    const lamb = (x, z, ry, s, sd) => { const g = new THREE.Group(), K = kit('lit', g); g.position.set(x, G, z); g.rotation.y = ry; grp.add(g);
      const A = (t, lx, ly, lz, w, h, d, m = 1) => K.add(t, lx * s, ly * s - G, lz * s, w * s, h * s, d * s, 0, m);
      for (let i = -3; i <= 3; i++) for (let k = -2; k <= 2; k++) for (let l = 0; l < 4; l++) { const e = (i / 3.4) ** 2 + (k / 2.5) ** 2 + ((l - 1.4) / 2.5) ** 2; if (e > 1.05 || e < 0.45) continue; const j = hash(sd + i * 7 + k * 13 + l * 29); A(pick(WOOL, j), i * 0.05, 0.03 + l * 0.055 + 0.012 * j, k * 0.05, 0.062, 0.062, 0.062, 0.95 + 0.1 * j); }
      A(WOOL[0], 0, 0.04, 0, 0.3, 0.18, 0.2, 0.92); A(FACE, 0.215, 0.165, 0, 0.12, 0.135, 0.12); A(FACE, 0.28, 0.165, 0, 0.055, 0.075, 0.09, 1.15); A(WOOL[2], 0.195, 0.29, 0, 0.11, 0.055, 0.13); for (const q of [-1, 1]) { A(FACE, 0.19, 0.24, q * 0.09, 0.045, 0.035, 0.065, 0.85); A('#1c120c', 0.278, 0.225, q * 0.032, 0.006, 0.026, 0.022); A('#ffffff', 0.282, 0.24, q * 0.035, 0.003, 0.009, 0.008); A(FACE, 0.14, 0, q * 0.07, 0.09, 0.035, 0.04); A(FACE, -0.1, 0, q * 0.09, 0.08, 0.035, 0.04); }
      const im = K.done(); im.position.y = 0; sheep.push([g, sd, s]); };
    lamb(2.72, -3.18, 2.6, 1.05, 3); lamb(3.12, -2.05, 1.9, 1.0, 11); lamb(2.95, -1.2, 2.5, 0.8, 17); lamb(0.72, -3.95, -0.4, 0.85, 23); lamb(2.0, -3.24, 3.3, 0.95, 53); lamb(0.86, -3.3, -0.25, 0.72, 61); lamb(-3.05, -2.45, 0.5, 1.0, 31); lamb(-0.45, -4.2, 3.4, 0.9, 41);

    // ---------------------------------------------------------------- olive tree (back left), a cypress (back right)
    const BARK = ['#7a6450', '#6a5444', '#8c7660'], LEAF = ['#8aa078', '#748c66', '#9cb08a', '#62785a', '#b0c0a0'];
    const branch = (a, b, r, sd) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.06)); for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(r, r * 0.6, k), j = hash(sd + i * 3.1); V.add(pick(BARK, j), lerp(a[0], b[0], k) + 0.03 * Math.sin(k * 7 + sd), lerp(a[1], b[1], k), lerp(a[2], b[2], k), w * (0.85 + 0.35 * j), 0.075, w * (0.85 + 0.35 * hash(j * 9)), j); } };
    const tx = -2.12, tz = -3.32;
    branch([tx, -0.04, tz], [tx + 0.1, 0.5, tz], 0.24, 1); branch([tx + 0.14, -0.04, tz + 0.04], [tx + 0.04, 0.36, tz], 0.13, 2); branch([tx + 0.1, 0.48, tz], [tx - 0.34, 1.05, tz - 0.05], 0.14, 3); branch([tx + 0.1, 0.48, tz], [tx + 0.42, 1.12, tz + 0.04], 0.13, 4); branch([tx + 0.05, 0.5, tz], [tx + 0.02, 1.35, tz - 0.1], 0.11, 5);
    for (const [k, [cx, cy, cz, r]] of [[-0.42, 1.2, 0, 0.4], [0.46, 1.24, 0.05, 0.36], [0.02, 1.52, -0.1, 0.42], [-0.62, 0.98, 0.08, 0.26], [0.2, 1.2, 0.12, 0.28], [-0.14, 1.24, 0.1, 0.3]].entries()) for (let i = 0; i < 260; i++) { const a = hash(k * 100 + i * 1.7) * 6.283, b = Math.acos(2 * hash(k * 50 + i * 2.9) - 1), d = r * (0.45 + 0.55 * hash(i * 4.3 + k) ** 0.5); V.add(pick(LEAF, hash(i * 5.1 + k)), tx + cx + d * Math.sin(b) * Math.cos(a), cy + 0.65 * d * Math.cos(b), tz + cz + d * Math.sin(b) * Math.sin(a), 0.062, 0.038, 0.05, a, 0.85 + 0.4 * (Math.cos(b) * 0.5 + 0.5)); }
    const cypress = (K, x, y0, z, h, r, m = 1) => { const n = Math.round(h / 0.1); for (let i = 0; i < n; i++) { const q = i / n, w = 2 * r * Math.sin(Math.PI * (0.16 + 0.82 * q)) * (0.9 + 0.2 * hash(x * 7 + i)); K.add(pick(['#35543c', '#2c4834', '#3f6046'], hash(i + x)), x, y0 + i * 0.1, z, w, 0.104, w, hash(i * 3 + x) * 1.5, m * (0.9 + 0.3 * q)); } };
    cypress(V, 4.0, -0.05, -3.5, 1.35, 0.17);

    // ---------------------------------------------------------------- Bethlehem across the valley: flat roofed stone houses with lamplit windows
    const STONE = ['#d0ba90', '#c0aa80', '#dcc8a0', '#ae9870'], wins = [];
    const house = (x, z, w, h, d, sd) => {
      const y0 = Math.round(townG(x, z) / 0.16) * 0.16 - 0.1, rows = Math.max(2, Math.round(h / 0.16)), bh = h / rows, tone = pick(STONE, hash(sd));
      for (let r = 0; r < rows; r++) for (let a = -w / 2, i = 0; a < w / 2 - 0.01; i++) { let bw = 0.17 + 0.14 * hash(sd + r * 7 + i); if (w / 2 - a - bw < 0.1) bw = w / 2 - a; V.add(hash(sd + r * 3 + i * 5) < 0.25 ? pick(STONE, hash(i + r + sd)) : tone, x + a + bw / 2, y0 + r * bh, z + d / 2 - 0.05, bw - 0.008, bh - 0.008, 0.1, 0, 0.9 + 0.2 * hash(sd + i + r * 11)); a += bw; }
      V.add(tone, x, y0, z - 0.02, w - 0.02, h, d - 0.1, 0, 0.72);
      V.add(tone, x, y0 + h, z, w + 0.07, 0.07, d + 0.07, 0, 1.12);
      for (let i = 0; i < 4; i++) V.add(tone, x - w / 2 + (i + 0.5) * w / 4, y0 + h + 0.06, z + d / 2, w / 4 - 0.07, 0.07, 0.08);
      if (hash(sd * 3) < 0.4) { V.add(tone, x - w / 6, y0 + h + 0.07, z - d / 6, w * 0.48, 0.34, d * 0.5, 0, 0.9); V.add(tone, x - w / 6, y0 + h + 0.4, z - d / 6, w * 0.54, 0.05, d * 0.56, 0, 1.1); }
      const nw = Math.max(1, Math.floor(w / 0.34)); for (let i = 0; i < nw; i++) { if (hash(sd + i * 13) < 0.22) continue; const door = i === 0 && hash(sd * 5) < 0.45; wins.push({ x: x - w / 2 + (i + 0.5) * w / nw, y: door ? y0 + 0.22 : y0 + h * (0.52 + 0.14 * hash(sd + i)), z: z + d / 2 + 0.012, w: door ? 0.17 : 0.145, h: door ? 0.37 : 0.19 }); }
    };
    [[-5.6, -13.0, 0.95, 0.7], [-4.3, -13.3, 1.15, 0.92], [-2.9, -12.8, 0.9, 0.62], [-1.75, -13.6, 1.05, 0.85], [-0.55, -13.2, 0.8, 0.58], [-6.3, -14.8, 1.1, 0.8], [-4.9, -15.0, 0.95, 1.05], [-3.55, -14.6, 1.2, 0.72], [-2.2, -15.2, 0.9, 1.1], [-1.0, -15.0, 1.1, 0.7], [0.35, -14.7, 0.95, 0.82],
      [-5.5, -16.8, 1.2, 0.85], [-4.0, -17.0, 1.0, 0.75], [-2.85, -16.6, 0.85, 1.15], [-1.5, -17.2, 1.25, 0.82], [0.0, -16.6, 0.95, 0.9], [1.3, -16.0, 0.9, 0.65], [-4.6, -18.8, 1.1, 0.8], [-3.0, -19.2, 1.3, 0.9], [-1.2, -19.0, 1.0, 0.72], [0.7, -18.6, 1.1, 0.8], [2.2, -17.8, 0.8, 0.6], [-7.2, -16.5, 0.9, 0.6]].forEach(([x, z, w, h], i) => house(x, z, w, h, 0.85 + 0.3 * hash(i), i * 37 + 5));
    for (const [x, z, h] of [[-6.6, -13.6, 1.3], [-3.6, -16.0, 1.5], [-0.3, -14.0, 1.1], [1.9, -15.2, 1.35], [-5.1, -17.9, 1.6], [0.9, -17.4, 1.5], [-2.2, -18.2, 1.7], [5.0, -11.0, 1.2], [6.2, -13.2, 1.0], [-8.4, -12.0, 1.3]]) cypress(V, x, townG(x, z) - 0.1, z, h, 0.19, 0.9);
    // olive clumps on the slope
    for (let i = 0; i < 46; i++) { const x = -10 + 20 * hash(i * 3.9), z = -5 - 6.5 * hash(i * 7.3), y = hgt(x, z) - 0.08, r = 0.16 + 0.2 * hash(i); for (let k = 0; k < 26; k++) { const a = hash(i * 31 + k) * 6.283, q = hash(i * 17 + k * 3); V.add(pick(LEAF, hash(k + i)), x + r * Math.cos(a) * q, y + 0.06 + r * 1.1 * hash(i + k * 7) * (1 - 0.6 * q), z + r * Math.sin(a) * q, 0.14, 0.1, 0.14, a, 0.6 + 0.3 * hash(k)); } }
    // windows: order of lighting is shuffled across the town, the first quarter is always lit
    const order = wins.map((_, i) => i).sort((a, b) => hash(a * 9.77 + 2) - hash(b * 9.77 + 2)); order.forEach((i, k) => { wins[i].th = k / wins.length - 0.24; });
    const winIM = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), wins.length), M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    wins.forEach((w, i) => { winIM.setMatrixAt(i, M4.compose(P3.set(w.x, G + w.y, w.z), q0, S3.set(w.w, w.h, 0.02))); winIM.setColorAt(i, _c.set('#1a1620')); V.add('#6a5238', w.x, w.y + w.h / 2, w.z, w.w + 0.05, 0.035, 0.05); w.g = spr('#ff9c3c', w.x, G + w.y, w.z + 0.07, 0.68, 0.62, 0); }); winIM.frustumCulled = false; grp.add(winIM);

    // ---------------------------------------------------------------- far hills and haze
    for (const [z, base, amp, s, bw, col] of [[-26, -0.9, 1.5, 2, 0.55, '#1b2a55'], [-37, -0.1, 2.3, 7, 0.8, '#27396a'], [-52, 0.9, 3.4, 13, 1.15, '#354a80']]) for (let x = -52; x < 52; x += bw) { const top = base + amp * vn(x * 0.11 + s, 0.5, s) + 0.3 * amp * vn(x * 0.42, 1.5, s), t2 = Math.round(top / (bw * 0.3)) * bw * 0.3; const zz = z - 0.5 * vn(x * 0.3, 2.5, s), ch = bw * 0.3; F.add(col, x, -5, zz, bw * 1.01, t2 + 5 - 7 * ch, 0.6, 0, 0.94); for (let k = 7; k >= 1; k--) F.add(col, x, t2 - k * ch, zz, bw * 1.01, ch * 1.01, 0.6, 0, 0.9 + 0.2 * vn(x * 0.9, k * 0.8, s + 5) + (hash(x * 3.1 + k * 7 + s) < 0.08 ? 0.12 : 0)); if (hash(x * 5.9 + s) < 0.16) { const th = (0.3 + 0.4 * hash(x + s * 2)) * bw; F.add(mixHex(col, '#050a18', 0.45), x, t2, zz + 0.1, bw * 0.34, th, 0.5); F.add(mixHex(col, '#050a18', 0.45), x, t2, zz + 0.12, bw * 0.62, th * 0.55, 0.5); } F.add(mixHex(col, '#7a90c8', 0.22), x, t2, z - 0.5 * vn(x * 0.3, 2.5, s), bw * 1.01, 0.07 + 0.001 * -z, 0.62);
      if (hash(x * 7.3 + s) < 0.035 && z > -40) F.add('#ffc060', x, t2 - 0.3 - 0.5 * hash(x), z + 0.34, 0.09, 0.09, 0.02); }
    const haze = [[-9.5, 1.7, -1.9, 0.2], [-22.5, 3, -0.7, 0.32], [-33, 3.5, 0.3, 0.2]].map(([z, h, y, o], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(70, h), new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, opacity: o, color: '#5870b0', map: canvasTex(512, 64, (c, w, hh2) => { for (let k = 0; k < 90; k++) { const x = hash(k * 1.9 + i) * w, y2 = hh2 * (0.5 + 0.3 * (hash(k * 3.7) - 0.5)), r = 14 + 18 * hash(k * 5.3); for (const ox of [-w, 0, w]) { const g = c.createRadialGradient(x + ox, y2, 0, x + ox, y2, r); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y2 - r, 2 * r, 2 * r); } } }) })); m.material.map.wrapS = THREE.RepeatWrapping; m.position.set(0, G + y, z); m.renderOrder = -1; grp.add(m); return m; });
    T.done(); V.done(); F.done();

    // ---------------------------------------------------------------- the gathered point of light
    const [px, py, pz] = POINT, NM = 130, motes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffdc88', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NM); motes.frustumCulled = false; motes.renderOrder = 4; grp.add(motes);
    const halo = spr('#ffb040', px, py, pz, 2, 2, 0), core = spr('#fff6da', px, py, pz, 0.5, 0.5, 0, 5), heart = spr('#ffffff', px, py, pz, 0.2, 0.2, 0, 6), rayH = spr('#ffe6a8', px, py, pz, 2.6, 0.075, 0, 5), rayV = spr('#ffe6a8', px, py, pz, 0.075, 2.6, 0, 5);

    return { frame(k2, n, M, t) {
      const glow = clamp(M.glow ?? 0), gold = clamp(M.gold ?? 0), pt = clamp(M.point ?? 0), town = clamp(M.town ?? 0);
      U.uAmb.value.set(0.12 + 0.06 * glow, 0.155 + 0.045 * glow, 0.25 - 0.03 * glow); U.uMoon.value.set(0.17, 0.215, 0.3); U.uBack.value.set(0.85 * glow + 0.12 * pt, 0.52 * glow + 0.09 * pt, 0.17 * glow + 0.04 * pt); U.uGold.value = gold;
      const fl = 0.9 + 0.07 * Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1) + 0.04 * Math.sin(t * 17.3);
      LAMPS.forEach(([, , , , c, id], i) => { const k = id === 'town' ? 0.45 + 0.75 * town : id === 'fill' ? 1 : fl; U.uC.value[i].set(c[0] * k, c[1] * k, c[2] * k); });
      floodU.uGlow.value = glow; floodU.uT.value = t; flood.visible = glow > 0.002;
      for (const [a, b, i] of stars) { const tw = 0.8 + 0.2 * Math.sin(t * (1.3 + 0.21 * i) + i * 2.4); a.material.opacity = 0.7 * tw * (1 - 0.6 * glow); b.material.opacity = tw * (1 - 0.4 * glow); }
      flames.forEach((g, i) => { g.scale.set(1, 0.75 + 0.35 * (0.5 + 0.5 * Math.sin(t * (8 + i * 2.3) + i * 2)) * fl, 1); g.rotation.y = 0.3 * Math.sin(t * 3 + i); });
      fireGlow.material.opacity = 0.34 * fl * (1 - 0.5 * gold);
      sparks.forEach((s, i) => { const v = (hash(i * 1.7) + t * (0.35 + 0.2 * hash(i * 2.9))) % 1; s.position.set(E[0] + 0.1 * (hash(i * 4.3) - 0.5) + 0.07 * Math.sin(t * 2 + i + v * 5), G + 0.08 + 0.75 * v, E[2]); s.material.opacity = 0.85 * (1 - v) * ss(0, 0.1, v); });
      lampGlow.material.opacity = 0.55 * (0.9 + 0.1 * Math.sin(t * 7.1) * Math.sin(t * 3.3));
      for (const [g, sd, s] of sheep) g.scale.set(1, 1 + 0.025 * Math.sin(t * 2.1 + sd) * s, 1);
      wins.forEach((w, i) => { const k = ss(w.th - 0.012, w.th + 0.012, town), f2 = 0.94 + 0.06 * Math.sin(t * 5.7 + i * 2.1) * Math.sin(t * 3.1 + i); winIM.setColorAt(i, _c.setRGB(lerp(0.012, 1.5 * f2, k), lerp(0.01, 0.8 * f2, k), lerp(0.022, 0.26 * f2, k))); w.g.material.opacity = 0.4 * k * f2; }); winIM.instanceColor.needsUpdate = true;
      haze.forEach((m, i) => { m.material.map.offset.x = (t * (0.004 + 0.002 * i) + i * 0.37) % 1; m.material.color.set('#5870b0').lerp(_c.set('#c89058'), glow * 0.8); });
      // light gathering: motes stream in from all round, the star grows as they arrive
      const arr = ss(0.25, 1, pt), pulse = 1 + 0.07 * Math.sin(t * 7) * arr;
      motes.visible = halo.visible = core.visible = heart.visible = rayH.visible = rayV.visible = pt > 0.002;
      for (let i = 0; i < NM; i++) { const d0 = hash(i * 1.3) * 0.45, e = ss(d0, d0 + 0.55, pt), a = hash(i * 2.9) * 6.283 + e * 2.6 + t * 0.15, r = (0.5 + 2.3 * hash(i * 4.7)) * (1 - e) ** 1.3, el = (hash(i * 6.1) - 0.5) * 2.2, s = (0.014 + 0.028 * hash(i * 8.3)) * ss(0, 0.08, pt) * (1 - ss(0.86, 1, e)) * (0.7 + 0.3 * Math.sin(t * 6 + i));
        motes.setMatrixAt(i, M4.compose(P3.set(px + r * Math.cos(a), py + r * 0.6 * el, pz + r * 0.4 * Math.sin(a)), q0, S3.setScalar(Math.max(1e-4, s)))); }
      motes.instanceMatrix.needsUpdate = true;
      halo.material.opacity = 0.62 * arr; halo.scale.setScalar((0.6 + 1.7 * arr) * pulse); core.material.opacity = ss(0.05, 0.5, pt); core.scale.setScalar((0.2 + 0.42 * arr) * pulse); heart.material.opacity = ss(0.1, 0.6, pt); heart.scale.setScalar(0.08 + 0.2 * arr);
      rayH.material.opacity = rayV.material.opacity = 0.9 * ss(0.55, 1, pt); rayH.scale.x = 2.8 * ss(0.5, 1, pt) * pulse + 0.01; rayV.scale.y = 2.4 * ss(0.5, 1, pt) * pulse + 0.01;
    } };
  }
  return { makeShepHill };
}
