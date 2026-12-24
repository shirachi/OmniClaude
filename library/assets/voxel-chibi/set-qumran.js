// @reel rock-tested-bible
// set-qumran.js: the desert cliff and the jar cave of `rock-tested-bible` (Qumran, 1947). Proof: reels/_set_qumran_proof. Props: props-qumran.mjs.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'qumranCliff' | 'qumranCave';
//   import { CLIFF, CAVE, CAM, cliffMood, caveMood } from '../../../library/assets/voxel-chibi/set-qumran.js';
//   export const mood = (f) => cliffMood('day')            day | dusk | night, or cliffMood('dusk', { key: 0.3 }) for any hour between (key 1 day, 0.5 dusk, 0 night)
//   export const mood = (f) => cliffMood('night', { fire: 1, fireAt: CLIFF.fire })      fire 0..1 = firelight on sand and rock (K.fire draws the flames, this key lights the blocks)
//   export const mood = (f) => caveMood(match, { beam: 1, matchAt: [x, y, z], rows: k })
//     match 0..1  0 = black cave, only the bright hole and the beam; 1 = the match lights rock, jars and cards.  matchAt = the flame, metres over the cave floor.
//     rows  0..1  how far the light reaches down the gallery of jars (default = match).   beam 0..1 daylight shaft from the hole (0 at night).   shaft 0..1 = only its visible haze.
//     clear { from: cam pos, to: face point, r }  no motes between the lens and a face.
//     glint, glint2 { at: [x, height, z], r, k }  a small patch of bounced daylight on one prop while the cave stays dark (k = strength, default off).
//   moodMix() drops these keys: use the two helpers, or spread the keys on last.
// SIZES: chibi metres, ground y -0.8; heights below are over the ground / cave floor. Camera az 0 looks toward -z. The cave floor lies lower than the sand outside.
// LIGHT: every block is lit in stage space by the shader in litMaterial() (Bethlehem rig + baked sun shadow + a real beam). Props that use litMaterial(THREE, room) take exactly the same light.
// The cave holds jars and rock only. Empty places for prop jars: CAVE.broken (under the hole) and CAVE.open (the lidded one he opens).
// This file imports nothing and touches no browser global at top level (perf modules and acting.mjs load it in node).
export const GROUND = -0.8;
const G = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };
const cam0 = (at, az, dist, h, lookH, fov, roll = 0) => ({ at, az, dist, h, lookH, fov, roll, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
const camL = (pos, look, fov, roll = 0) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll });

/** The big hole: centre [x, height, z of the rock face], half width, half height. Marks are ground points [x, y, z]. */
export const CLIFF = {
  hole: { x: 0.55, y: 1.25, z: -1.1, rx: 0.6, ry: 0.5 }, holeAt: [0.55, G + 1.25, -1.15], deep: [0.55, G + 1.2, -2.0],     // holeAt = the mouth, deep = where a thrown rock vanishes
  thrower: [-0.44, G, 0.42], look: [0.1, G + 0.3, -0.5], step: [0.5, G + 0.3, -0.72],                                        // step = top of the flat stone under the hole (0.3 high): he looks in and climbs from it
  beside: [-0.75, G + 1.45, -0.85],                                                                                         // centre for a plate left of the hole
  walk: [[2.6, G, 0.1], [-2.4, G, 0.5]], bell: [0.1, G, 0.75], tiny: [0.35, G, 0.1],
  camp: [-2.45, G, 0.95], campSeat: [-2.37, G, 1.18], seatH: 0.2, fire: [-1.62, G, 1.12],                                        // seat stone (0.2 high) and the fire beside it, never in front of his face
};
/** Cave: hole high in the back wall, beam down to `drop`; a low arch under the hole opens into a long gallery of jars (z -2 .. -9). */
export const CAVE = {
  hole: { x: 0.15, y: 1.9, z: -1.7, rx: 0.56, ry: 0.48 }, holeAt: [0.15, G + 1.9, -1.75], x: 1.35, h: 3.0, back: -1.7,
  peek: [0.42, G + 1.17, -2.0],                                                                                               // feet of a 1 m figure whose face looks in through the hole
  drop: [0.24, G, 0.5], broken: [-0.33, G + 0.29, -0.5], brokenBeside: [0.24, G, -0.06], open: [0.62, G, 0.2], openBeside: [0.14, G, 0.12], lidRest: [0.4, G, 0.66], match: [0.55, 0.95, 0.75],
};
/** Cameras proven in reels/_set_qumran_proof. s06 = one camera for both lights. */
export const CAM = {
  s01: camL([-0.28, 0.72, 3.3], [-0.03, 0.8, -0.6], 46),
  s02: camL([0.1, 1.45, 1.95], [0.14, 1.62, -1.7], 44),
  s03: camL([-0.2, 0.8, 2.55], [0.02, 0.98, -0.6], 40),
  s04: camL([0.3, 0.85, 9.2], [0.0, 1.45, -1.2], 52),
  s05: camL([0.1, 0.62, 2.0], [0.08, 0.1, 0.7], 34),
  s06: camL([-0.52, 0.18, 0.9], [0.06, 1.4, -1.7], 43),
  s07: camL([0.0, 0.88, 2.15], [-0.04, 0.68, -0.5], 40),
  s08: camL([0.12, 1.95, 4.7], [0.08, 0.8, -0.6], 46),
  s10: camL([0.3, 0.92, 2.35], [0.27, 0.62, 0.1], 40),
  s11: camL([2.3, 0.7, 3.6], [-0.7, 0.9, 0.65], 44),
  s12: camL([-0.25, 0.66, 3.8], [-2.15, 0.74, 1.12], 42),
};
const SPOT = (room) => ({ at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room });
export const QUMRAN_CLIFF_SPOT = SPOT('qumranCliff'), QUMRAN_CAVE_SPOT = SPOT('qumranCave');
export const QUMRAN_MOODS = {
  qumranDay:   { gain: '#fff8ea', lift: '#020200', sat: 1.12, exposure: 1.0, vig: 0.2, hour: 11.4, fjGain: '#fffdf6', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#e8dcc0', key: 1, fire: 0 },
  qumranDusk:  { gain: '#ffe6d6', lift: '#060308', sat: 1.12, exposure: 1.0, vig: 0.26, hour: 23.5, fjGain: '#fff0e6', fjExposure: 1.0, card: [1.0, 0.84, 0.74], fog: '#a06a6a', key: 0.5, fire: 0 },
  qumranNight: { gain: '#eef0ff', lift: '#04050e', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#f2f2ff', fjExposure: 1.0, card: [1.0, 0.85, 0.69], fog: '#141c38', key: 0, fire: 1 },
  qumranDark:  { gain: '#ffffff', lift: '#020204', sat: 1.04, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#ffffff', fjExposure: 1.0, card: [0.74, 0.72, 0.78], fog: '#050507', key: 0, match: 0, beam: 1 },
  qumranLit:   { gain: '#fff2de', lift: '#060302', sat: 1.06, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#fff4e4', fjExposure: 1.0, card: [1.0, 0.88, 0.69], fog: '#120b06', key: 1, match: 1, beam: 1 },
};
/** 'day' | 'dusk' | 'night' plus extra keys (key, fire, fireAt) */
export const cliffMood = (name = 'day', o = {}) => ({ ...QUMRAN_MOODS[{ day: 'qumranDay', dusk: 'qumranDusk', night: 'qumranNight' }[name] ?? name], ...o });
/** cave light for a match level 0..1; the card colour follows it without a jump */
export const caveMood = (match = 0, o = {}) => { const k = clamp(match), A = QUMRAN_MOODS.qumranDark, B = QUMRAN_MOODS.qumranLit; return { ...A, vig: lerp(A.vig, B.vig, k), sat: lerp(A.sat, B.sat, k), key: k, match: k, card: A.card.map((v, i) => lerp(v, B.card[i], k)), ...o }; };

// ---- light rigs: plain arrays, made once per room, shared by the set and by every prop built with litMaterial(THREE, room)
//   lamps: [x, height, z, radius, [r, g, b], id]
const LAMPS = {
  qumranCliff: [[-1.83, 0.42, 1.02, 2.7, [1.75, 0.78, 0.24], 'fire'], [-1.83, 1.1, 0.7, 5.2, [0.62, 0.25, 0.075], 'fire2']],
  qumranCave: [[0.55, 0.95, 0.75, 2.7, [2.5, 1.32, 0.5], 'match'], [-0.2, 1.1, 1.9, 3.1, [1.15, 0.64, 0.28], 'fill'], [0, 1.0, -2.7, 2.5, [2.5, 1.25, 0.46], 'row1'], [0, 0.95, -4.7, 2.5, [1.75, 0.82, 0.28], 'row2'], [0, 0.95, -6.7, 2.5, [0.95, 0.42, 0.14], 'row3'],
    [0.25, 0.5, 0.55, 2.1, [0.5, 0.4, 0.25], 'beam'], [0.15, 1.95, -1.4, 1.15, [0.75, 0.78, 0.8], 'rim'], [0.05, 2.2, 0.2, 3.2, [0.075, 0.08, 0.1], 'beam'], [0, 1, 0, 1.2, [1, 0.86, 0.62], 'glint'], [0, 1, 0, 1.2, [1, 0.86, 0.62], 'glint2']],
};
const RIGS = {}, ID16 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
export function rigOf(room) {
  return (RIGS[room] ??= { lamps: LAMPS[room], u: {
    uAmb: { value: [0.3, 0.3, 0.3] }, uBnc: { value: [0, 0, 0] }, uSun: { value: [0, 0, 0] }, uMd: { value: unit([-0.5, 0.74, 0.46]) }, uInv: { value: ID16.slice() },
    uL: { value: LAMPS[room].flatMap(([x, y, z, r]) => [x, G + y, z, r]) }, uC: { value: LAMPS[room].flatMap(() => [0, 0, 0]) }, uBo: { value: [0, 0, 0] }, uBd: { value: [0, -1, 0] }, uBc: { value: [0, 0, 0] }, uBr: { value: [0.4, 0.5, 3] }, uMatch: { value: 1 } } });
}
/** hush = how much light the thing takes while the match is out (0.04 = a black shape). Unlit material + the room's light in stage space. Works on instanced and plain meshes; instance or vertex colours multiply. */
export function litMaterial(THREE, room, { shadow = false, hush = 1, ...o } = {}) {
  const R = rigOf(room), n = R.lamps.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, ...o }); if (shadow) m.defines = { HAS_S: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, R.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform mat4 uInv;\n#ifdef HAS_S\nattribute float aS;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n mat4 sM = uInv * modelMatrix * instanceMatrix;\n#else\n mat4 sM = uInv * modelMatrix;\n#endif\n vSP = (sM * vec4(position, 1.)).xyz; vSN = mat3(sM) * normal;\n#ifdef HAS_S\n vSh = aS;\n#else\n vSh = 1.;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform vec3 uAmb, uBnc, uSun, uMd, uBo, uBd, uBc, uBr; uniform vec4 uL[${n}]; uniform vec3 uC[${n}]; uniform float uMatch;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.8 + 0.3 * N.y + 0.1 * N.z) + uBnc * (0.5 - 0.5 * N.y) + uSun * max(0., dot(N, uMd)) * vSh;
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.28 + 0.72 * max(0., dot(N, d / max(r, 1e-3)))); }
 { vec3 w = vSP - uBo; float a = dot(w, uBd), q = length(w - uBd * a), R = mix(uBr.x, uBr.y, clamp(a / uBr.z, 0., 1.)); li += uBc * smoothstep(R, R * 0.5, q) * step(0., a) * (0.22 + 0.78 * max(0., dot(N, -uBd))); }
 diffuseColor.rgb *= li * mix(${hush.toFixed(3)}, 1., uMatch);`);
  };
  m.customProgramCacheKey = () => `qum${n}${shadow ? 's' : ''}${hush}`; return m;
}

// ---- jar: tall cylinder, short neck, bowl lid (the Qumran shape). One model for the rows and for the prop. Height JAR_H without the lid.
export const JAR_H = 0.6, CLAY = ['#c98f60', '#c08555', '#d29a6c', '#b87c4e', '#cc9364'], CLAYD = ['#a56c44', '#b0764c', '#9a623c'];
const PROF = [[0.02, 0.1], [0.05, 0.118], [0.1, 0.136], [0.16, 0.145], [0.22, 0.149], [0.28, 0.15], [0.34, 0.149], [0.4, 0.146], [0.445, 0.138], [0.48, 0.12], [0.51, 0.1], [0.555, 0.094], [0.6, 0.112]];   // [top of the layer, radius]
const LID = [[0.628, 0.136], [0.652, 0.12], [0.672, 0.092], [0.7, 0.04]];
export const jarR = (y) => { for (const [t, r] of PROF) if (y <= t + 1e-6) return r; return 0.112; };
/** boxes [tone, x, y0, z, w, h, d, ry, m] of one jar at the origin (octagon layers) */
export function jarBoxes(seed = 0, { lid = true, body = true } = {}) {
  const out = [], oct = (r, y, h, tone, m) => { for (let i = 0; i < 4; i++) out.push([tone, 0, y, 0, 2 * r * (1 - 0.002 * i), h - 0.0006 * i, 0.828 * r, (i * Math.PI) / 4 + 0.2 * hash(seed), m]); };
  const base = hash(seed * 3.3), pal = base < 0.3 ? CLAYD : CLAY; let y = 0;
  if (body) for (const [t, r] of PROF) { const j = hash(seed * 7.1 + t * 91); oct(r * (1 + 0.012 * (j - 0.5)), y, t - y, pick(pal, j), (0.93 + 0.14 * hash(seed + t * 37)) * (y < 0.06 ? 0.8 : 1)); y = t; }
  y = JAR_H; if (lid) for (const [t, r] of LID) { oct(r, y, t - y, pick(CLAYD.concat(CLAY[1]), hash(seed * 5.7 + t * 53)), 0.98 + 0.1 * hash(seed + t)); y = t; }
  return out;
}

// ---- the cliff as a function: out(x, y) = z of the rock face (also used for the sun shadow)
const LAYERS = (() => { const L = []; let y = 0; for (let i = 0; y < 12; i++) { const thick = [0.5, 0.22, 1.1, 0.2, 0.62, 0.26, 0.9, 0.18][i % 8] * (0.8 + 0.5 * hash(i * 3.1)); L.push({ y0: y, y1: y + thick, out: [0.1, -0.04, 0.02, -0.09, 0.13, -0.06, 0.05, -0.12][i % 8], p: [1, 2, 0, 2, 0, 3, 1, 2][i % 8] }); y += thick; } return L; })();
const layerAt = (x, y) => { const q = y + 0.09 * Math.sin(x * 0.45 + 0.4) + 0.04 * Math.sin(x * 1.3); return LAYERS.find((l) => q < l.y1) ?? LAYERS[LAYERS.length - 1]; };
const faceZ = (x, y) => { const H = CLIFF.hole, w = ss(0.75, 2.3, Math.hypot((x - H.x) / 1.05, (y - H.y) / 1.2));
  return H.z + w * (1.9 * (vn(x * 0.55 + 3.3, y * 0.13, 1) - 0.52) + 0.8 * (vn(x * 1.45, y * 0.5, 2) - 0.5)) + 0.46 * (vn(x * 2.3, y * 1.9, 3) - 0.5) + 0.2 * (vn(x * 5.7, y * 4.9, 5) - 0.5) + (0.35 + 0.65 * w) * layerAt(x, y).out - 0.075 * y - 0.05 * Math.max(0, y - 3); };
const topOf = (x) => 5.5 + 1.5 * vn(x * 0.42, 1.5, 7) + 0.35 * Math.round(3 * vn(x * 1.1, 4.5, 8)) - 1.6 * ss(-2.6, -3.6, x) - 1.7 * ss(-6.5, -7.4, x);
/** many smaller holes [x, height, half width, half height] */
const HOLES = [[-1.75, 2.75, 0.3, 0.24], [-0.55, 3.35, 0.2, 0.17], [1.1, 3.0, 0.34, 0.26], [2.35, 2.5, 0.22, 0.2], [2.5, 1.0, 0.17, 0.17], [-2.5, 1.55, 0.2, 0.2], [0.3, 4.35, 0.3, 0.22], [-1.5, 4.45, 0.36, 0.28], [1.75, 4.2, 0.2, 0.18], [2.9, 4.0, 0.34, 0.27], [-2.7, 3.6, 0.2, 0.17], [-0.45, 5.4, 0.22, 0.18], [1.2, 5.45, 0.36, 0.26], [2.6, 5.4, 0.24, 0.2],
  [3.9, 2.9, 0.32, 0.25], [4.6, 4.5, 0.26, 0.2], [3.7, 1.1, 0.22, 0.2], [-2.2, 5.3, 0.18, 0.15], [5.6, 3.1, 0.3, 0.24], [-8.6, 1.2, 0.3, 0.26], [6.8, 4.6, 0.3, 0.25], [0.35, 6.2, 0.16, 0.14]];

export function qumranSets({ THREE, tools, hh }) {
  void hh; const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m, s): x z centre, y0 bottom over the ground, m brightness, s sun 0..1. One instanced mesh. room null = self-lit. */
  function kit(grp, room, { gain = 1, hush = 1 } = {}) {
    const A = [];
    return { A, add(t, x, y0, z, w, h, d, ry = 0, m = 1, s = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, s]); },
      done() {
        const g2 = geo.clone(), S = new Float32Array(A.length), mat = room ? litMaterial(THREE, room, { shadow: true, hush }) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false });
        const im = new THREE.InstancedMesh(g2, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s3 = new THREE.Vector3();
        A.forEach(([t, x, y, z, w, h, d, ry, m, s], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); S[i] = s; });
        g2.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 1)); im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
      } };
  }
  const radialT = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const inHole = (H, u, y, k = 1) => ((u - H.x) / (H.rx * k)) ** 2 + ((y - H.y) / (H.ry * k)) ** 2 < 1;
  /** rock in courses with clean round holes. surf(u, y) = how far the face stands out; put maps (u, y0, out, wu, h, depth) to the world. */
  function rockRows(K, { u0, u1, y0 = 0, y1, bw, bh, surf, holes = [], put, tone, shade = () => 1, sun = () => 1, top = null, sd = 0, dmin = 0.3, dmax = 3 }) {
    const n = Math.round((y1 - y0) / bh), b = (y1 - y0) / n;
    for (let r = 0; r < n; r++) {
      const y = y0 + r * b, yc = y + b / 2; let segs = [[u0, u1]];
      for (const H of holes) { const q = (yc - H.y) / H.ry; if (Math.abs(q) >= 1) continue; const c = Math.sqrt(1 - q * q), a = H.x - H.rx * c * (1 + 0.14 * (hash(r * 3.7 + H.x + sd) - 0.5)), e = H.x + H.rx * c * (1 + 0.14 * (hash(r * 5.3 + H.y + sd) - 0.5)); segs = segs.flatMap(([s, t]) => [[s, Math.min(t, a)], [Math.max(s, e), t]].filter(([p, z]) => z - p > 0.012)); }
      for (const [s, e] of segs) for (let a = s, i = 0; a < e - 0.001; i++) {
        const c0 = Math.floor((a - u0) / bw + 1e-4); let w = u0 + (c0 + 1) * bw - a; if (hash(sd + (r >> 1) * 7.31 + c0 * 3.17) > 0.86) w += bw; if (e - a - w < bw * 0.3) w = e - a; const u = a + w / 2, ua = a; a += w; if (top && yc > top(u)) continue;
        const o = Math.round(surf(u, yc) / (bw * 0.36)) * bw * 0.36, mn = Math.min(surf(ua - 0.06, yc), surf(ua + w + 0.06, yc), surf(u, yc + b), surf(u, yc - b)), j = hash(sd * 1.7 + r * 3.9 + i * 11.3 + s), o2 = o + 0.012 * (j - 0.5), d = clamp(o - mn + 0.14, dmin, dmax);
        put(K, tone(u, yc, j), u, y, o2, w - 0.004, b - 0.003, d, shade(u, yc, o) * (0.93 + 0.14 * hash(j * 91 + r)), sun(u, yc, o2)); }
    }
  }
  const putZ = (z) => (K, t, u, y, o, w, h, d, m, s) => K.add(t, u, y, z + o - d / 2, w, h, d, 0, m, s);                // wall facing +z
  const putX = (x, f) => (K, t, u, y, o, w, h, d, m, s) => K.add(t, x + f * (o - d / 2), y, u, d, h, w, 0, m, s);         // wall facing +x (f 1) or -x (f -1)
  /** the inside of a hole: rings of rock going back and dark. out = face at the mouth. M = brightness per ring */
  function tunnel(K, H, out, { step = 0.2, bh = 0.1, M = [0.62, 0.36, 0.2, 0.1, 0.05, 0.03], pal, back = true, narrow = 0.05, sd = 0, lip = 1.5 } = {}) {
    M.forEach((m, k) => { const f = 1 - narrow * k, z = out - 0.16 - k * step, rx = H.rx * f, ry = H.ry * f;
      for (let y = H.y - H.ry - bh * 2, r = 0; y < H.y + H.ry + bh * 2; y += bh, r++) { const q = (y + bh / 2 - H.y) / ry, low = q < -0.35 ? lip : 1, t = (i) => pick(pal, hash(i + r * 3.1 + k * 7.7 + sd));
        if (Math.abs(q) >= 1) { for (let i = 0; i < 4; i++) K.add(t(i), H.x + (i - 1.5) * (H.rx + 0.22) / 2, y, z - step / 2, (H.rx + 0.22) / 2 + 0.002, bh + 0.002, step, 0, m * low * (0.9 + 0.2 * hash(r + i * 5)), 0.2); continue; }
        const c = Math.sqrt(1 - q * q) * rx * (1 + 0.1 * (hash(r * 3.3 + k + sd) - 0.5)), w = H.rx + 0.22 - c; for (const s of [-1, 1]) K.add(t(s + 8), H.x + s * (c + w / 2), y, z - step / 2, w, bh - 0.003, step, 0, m * low * (0.9 + 0.2 * hash(r * 2 + s)), 0.2); } });
    if (back) K.add('#050304', H.x, H.y - H.ry - 0.2, out - 0.16 - M.length * step - 0.05, H.rx * 2 + 0.4, H.ry * 2 + 0.4, 0.06, 0, 0.4, 0);
  }
  /** boulder: stacked voxel discs with a flat top when flat = 1 */
  function boulder(K, cx, y0, cz, rx, ry, rz, g, sd, pal, flat = 0, sun = 1) {
    const ny = Math.max(1, Math.round(ry / g)); for (let iy = 0; iy < ny; iy++) { const q = (iy + 0.4) / ny, s = Math.sqrt(1 - (q * lerp(0.8, 0.3, flat)) ** 2), nx = Math.ceil(rx / g), nz = Math.ceil(rz / g);
      for (let ix = -nx; ix <= nx; ix++) for (let iz = -nz; iz <= nz; iz++) { const x = ix * g, z = iz * g, e = Math.hypot(x / (rx * s), z / (rz * s)); if (e > 1 + 0.14 * (hash(sd + ix * 7 + iz * 3 + iy) - 0.5) || (iy < ny - 1 && e < 0.4)) continue; const j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
        K.add(pick(pal, j), cx + x, y0 + iy * ry / ny - (iy ? 0 : 0.06), cz + z, g - 0.002, ry / ny + (iy ? 0 : 0.06) + (iy === ny - 1 ? 0.014 * (j - 0.5) : 0), g - 0.002, 0, lerp(0.74, 1.04, q) * (0.94 + 0.12 * j), sun); } }
  }
  const PAL = [['#ecdcb8', '#e4d1a8', '#f1e4c6', '#dcc79b', '#e8d6b0'], ['#dcc08e', '#d3b480', '#e3ca9c', '#caa972', '#d8ba88'], ['#cfa36c', '#c4965f', '#d8af7a', '#ba8a54'], ['#cdc2a8', '#c0b499', '#d8ceb6', '#b5a98e']];
  const SAND = ['#e6b878', '#dfae6c', '#ecc488', '#d6a463', '#e3b372'], PEB = ['#d9c7a2', '#c8b38a', '#e9dcc0', '#b59f78', '#a68f6a'];

  // ============================================================ qumranCliff ====================================================
  function makeQumranCliff(grp) {
    const room = 'qumranCliff', { canvasTex } = tools(grp), R = rigOf(room), V = kit(grp, room), F = kit(grp, room), H0 = CLIFF.hole, holes = [H0, ...HOLES.map(([x, y, rx, ry]) => ({ x, y, rx, ry }))];
    // ---- sky: three domes (night under dusk under day), block stars, flat clouds
    const dome = (st, r, o, draw) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: canvasTex(draw ? 4096 : 8, draw ? 2048 : 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of st) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); draw?.(c, w, h); }), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = o; grp.add(m); return m; };
    dome([[0, '#080f30'], [0.25, '#101b48'], [0.4, '#1e3068'], [0.485, '#3a4f8c'], [0.52, '#2c3c70'], [1, '#141c38']], 86, -12, (c, w, h) => { for (let i = 0; i < 3600; i++) { const y = hash(i * 5.13) * h * 0.485, b = hash(i * 3.7), s = b > 0.94 ? 5 : b > 0.6 ? 3 : 2; c.fillStyle = `rgba(${b > 0.8 ? '255,240,210' : '215,226,255'},${0.35 + 0.65 * b})`; c.fillRect(Math.floor(hash(i * 7.77) * w), Math.floor(y), s, s); } });
    const duskD = dome([[0, '#2b3470'], [0.2, '#4a4a8c'], [0.34, '#8a5f96'], [0.42, '#d07a78'], [0.47, '#f4a066'], [0.497, '#ffc880'], [0.52, '#c08a70'], [1, '#6a4a50']], 85.5, -11), dayD = dome([[0, '#1557b8'], [0.22, '#2474d0'], [0.34, '#4a9ae4'], [0.42, '#86c2ee'], [0.475, '#c6e0ea'], [0.497, '#ece8d4'], [0.52, '#d8c8a0'], [1, '#b89c6c']], 85, -10);
    const CL = kit(grp, null); for (const [ad, y, s] of [[-28, 19, 1.5], [14, 25, 1.9], [38, 17, 1.4], [-52, 27, 1.8], [-12, 33, 1.5], [-36, 11, 1.0]]) { const a = ad * Math.PI / 180, ox = Math.sin(a) * 66, oz = -Math.cos(a) * 66; for (let j = 0; j < 8; j++) { const u = (j - 3.5) / 4, e = 1 - u * u, w = (1.6 + 1.5 * hash(ad + j * 1.7)) * s, x = ox + u * 5 * s * Math.cos(a), z = oz + u * 5 * s * Math.sin(a); CL.add('#dfe8ee', x, y - 0.2 * s, z, w * 0.94, 0.24 * s, 1.1 * s); CL.add('#fbfaf4', x, y, z, w, (0.4 + 0.5 * e) * s, 1.3 * s); if (hash(ad + j * 2.9) < 0.4 + 0.5 * e) CL.add('#ffffff', x, y + (0.4 + 0.5 * e) * s, z, w * 0.6, (0.3 + 0.3 * e) * s, 1.1 * s); } }
    // ---- the cliff
    const SD = [[-0.6, 0.64, 0.48], [-0.52, 0.7, 0.48], [-0.66, 0.57, 0.48]].map(unit), inGap = (x) => x > -7.4 && x < -3.5;
    const sunAt = (x, y, z) => { let s = 0; for (const D of SD) { let hit = 0; for (let t = 0.12; t < 3.2 && !hit; t += 0.16) { const X = x + D[0] * t, Y = y + D[1] * t; if (inGap(X) || Y > topOf(X)) break; if (faceZ(X, Y) > z + D[2] * t + 0.05) hit = 1; } s += 1 - hit; } return 0.12 + 0.88 * s / 3; };
    const ao = (u, y, o) => { const a = 0 + (faceZ(u - 0.3, y) + faceZ(u + 0.3, y) + faceZ(u, y + 0.28) + faceZ(u, y - 0.28)) / 4 - o; return 0.88 * clamp(1 - 2.2 * a, 0.55, 1.14) * (0.8 + 0.2 * ss(0, 0.5, y)); };
    const tone = (u, y, j) => { const p = layerAt(u, y).p, st = vn(u * 2.7, y * 0.3, 11); return st > 0.74 && j < 0.75 ? pick(PAL[2], j * 1.3) : pick(PAL[j > 0.9 ? 1 : p], hash(j * 77 + u)); };
    const part = (u0, u1, y0, y1, bw, bh, sd) => rockRows(V, { u0, u1, y0, y1, bw, bh, sd, surf: faceZ, holes, put: putZ(0), tone, shade: ao, sun: sunAt, top: topOf });
    part(-3.4, 4.0, 0, 3.6, 0.115, 0.115, 1); part(-3.5, 4.0, 3.6, 8.6, 0.17, 0.17, 2); part(4.0, 15, 0, 8.6, 0.3, 0.26, 3); part(-17, -7.4, 0, 8.6, 0.3, 0.26, 4);
    for (const H of holes) { let o = 9; for (let i = 0; i < 12; i++) o = Math.min(o, faceZ(H.x + H.rx * 1.1 * Math.sin(i * 0.5236), H.y + H.ry * 1.1 * Math.cos(i * 0.5236))); const big = H === H0; tunnel(V, H, o + (big ? 0.06 : 0.1), { pal: PAL[1], sd: H.x * 9 + H.y, bh: big ? 0.1 : H.x > 4 || H.x < -5 ? 0.16 : 0.11, ...(big ? { M: [0.6, 0.3, 0.14, 0.06, 0.03, 0.02], step: 0.2 } : { M: [0.42, 0.18, 0.07, 0.03], step: 0.17 }) }); }
    // the two side walls of the wadi that cuts the cliff, and dark backing behind every joint
    const side = (x, f, sd) => { const sf = (u, y) => 0.9 * (vn(u * 0.6, y * 0.2, sd) - 0.5) + 0.35 * (vn(u * 1.7, y * 0.6, sd + 1) - 0.5) + layerAt(u, y).out - 0.05 * y; rockRows(V, { u0: -10, u1: -1.6, y1: 7.6, bw: 0.36, bh: 0.2, sd, surf: sf, put: putX(x, f), tone: (u, y, j) => pick(PAL[layerAt(u, y).p], j), shade: (u, y) => 0.75 + 0.2 * ss(0, 2, y), sun: (u) => (f > 0 ? 0.25 : 0.95) * ss(-11, -2, u), top: (u) => (f > 0 ? 1.7 + 0.12 * Math.max(0, -u - 2) : 4.4) + 1.2 * vn(u * 0.6, 2.5, sd) }); };
    side(-7.5, 1, 21); side(-3.6, -1, 23);
    for (const [x0, x1, h] of [[-3.0, 15, 4.4], [-17, -8.2, 1.6]]) V.add('#4a3a28', (x0 + x1) / 2, -0.2, -3.6, x1 - x0, h, 0.2, 0, 0.5, 0);
    // ---- far hills through the gap and at the sides
    for (const [z, base, amp, s, bw, pal] of [[-15, 2.4, 2.0, 1, 0.6, ['#d9bf92', '#cfb386', '#e0c9a0']], [-25, 4.4, 3.0, 4, 0.9, ['#cdb9a0', '#c4ae96', '#d6c4ad']], [-40, 7.0, 4.0, 9, 1.4, ['#b4b4bc', '#aaacb8', '#c0bec4']]]) for (let x = -44; x < 30; x += bw) { const h = base + amp * vn(x * 0.16 + s, 0.5, s) + 0.5 * amp * vn(x * 0.5, 1.5, s), n = Math.max(2, Math.round(h / (bw * 0.7))); for (let i = 0; i < n; i++) F.add(pick(pal, hash(x * 3.1 + i * 7 + s)), x, i * h / n, z - i * 0.18 * bw + 0.3 * vn(x * 0.7, i * 0.5, s), bw, h / n, 2.4, 0, 0.86 + 0.2 * i / n, 0.5 + 0.5 * vn(x * 0.4, i, s + 3)); }
    // ---- sand: flat where people walk, drifted against the rock, soft wind ripples
    const hgt = (x, z) => { const d = inGap(x) ? 9 : z - faceZ(x, 0.1); return 0.2 * ss(0.75, 0, d) * (0.5 + vn(x * 0.9, 0.5, 31)) + 0.012 * Math.sin(z * 9 + 1.6 * Math.sin(x * 1.1) + x * 0.8) + 0.07 * ss(3.2, 6, Math.abs(x)) * vn(x * 0.6, z * 0.6, 32); };
    const tile = (x, z, s) => { const j = hash(x * 4.7 + z * 9.1), w = Math.sin(z * 9 + 1.6 * Math.sin(x * 1.1) + x * 0.8), near = inGap(x) ? 1 : ss(0, 0.5, z - faceZ(x, 0.1)); V.add(pick(SAND, vn(x * 1.3, z * 1.3, 33) * 0.7 + 0.3 * j), x, -0.5, z, s, 0.5 + hgt(x, z) + 0.006 * (j - 0.5), s, 0, 0.84 * (0.94 + 0.06 * w) * (0.72 + 0.28 * near) * (0.97 + 0.06 * hash(j * 31)), 0.35 + 0.65 * near); };
    const fine = (x, z) => x > -1.69 && x < 1.69 && z > 0.07 && z < 3.1; for (let x = -4.1; x < 4.1; x += 0.13) for (let z = -2.4; z < 4.2; z += 0.13) if (!fine(x, z) && (z > faceZ(x, 0.1) - 0.35 || inGap(x))) tile(x, z, 0.131);
    for (let x = -1.73; x < 1.73; x += 0.065) for (let z = 0.02; z < 3.16; z += 0.065) { if (!(x > -0.5 && x < 0.8 && z > 0.1 && z < 1.8)) tile(x, z, 0.0655); else for (const a of [-0.01625, 0.01625]) for (const b of [-0.01625, 0.01625]) tile(x + a, z + b, 0.0328); } for (let x = -3.4; x < 3.4; x += 0.15) for (let z = 4.2; z < 9; z += 0.15) tile(x, z, 0.151);
    for (let x = -12.9; x < 12; x += 0.4) for (let z = -13; z < 13; z += 0.4) if (!(Math.abs(x) < 3.95 && z > -2.2 && z < 4.05) && !(Math.abs(x) < 3.2 && z > 4 && z < 8.8) && (z > -3 || inGap(x))) tile(x, z, 0.402);
    F.add('#dcbf8c', 0, -0.62, -20, 130, 0.5, 80, 0, 0.95, 0.9);
    // pebbles, stones, boulders along the foot, the climbing stone under the hole, the camp seat
    const ROCK = ['#c2ad8c', '#b39d7c', '#cdb998', '#a58e6e', '#bca582'];
    for (let i = 0; i < 1700; i++) { const x = -4.6 + 9.2 * hash(i * 1.31), z = -1.2 + 8.2 * hash(i * 2.71) ** 1.1, s = 0.012 + 0.04 * hash(i * 5.3) ** 3; if (hash(i * 3.97) > 0.35 + 0.5 * ss(0.4, 1.6, Math.abs(x)) + 0.4 * vn(x, z, 41) - 0.2) continue; V.add(pick(PEB, hash(i * 7.1)), x, hgt(x, z) - 0.004, z, s * 1.3, s * 0.75, s, 0, 0.95); }
    for (let i = 0; i < 90; i++) { const a = hash(i * 2.3) * 6.283, r = 0.16 + 0.6 * hash(i * 4.9), x = 0.12 + Math.sin(a) * r, z = 0.85 + Math.cos(a) * r * 1.1, s = 0.006 + 0.02 * hash(i * 6.1) ** 3; V.add(pick(PEB, hash(i * 3.1)), x, hgt(x, z) - 0.002, z, s * 1.3, s * 0.8, s, a, 0.9); }
    boulder(V, 0.5, 0, -0.72, 0.5, 0.3, 0.26, 0.085, 5, ROCK, 1); boulder(V, CLIFF.camp[0], 0, CLIFF.camp[2] - 0.02, 0.32, CLIFF.seatH, 0.22, 0.07, 9, ROCK, 1);
    for (const [x, z, rx, ry, rz, g] of [[-1.45, -0.75, 0.34, 0.34, 0.26, 0.085], [-1.02, -0.62, 0.17, 0.15, 0.14, 0.06], [1.5, -0.72, 0.3, 0.24, 0.24, 0.08], [2.0, -0.5, 0.42, 0.4, 0.32, 0.1], [-2.35, -0.55, 0.4, 0.46, 0.34, 0.1], [2.6, 0.3, 0.2, 0.16, 0.18, 0.065], [1.28, 1.25, 0.15, 0.11, 0.13, 0.05], [-1.5, 1.5, 0.12, 0.09, 0.1, 0.045], [-3.3, 0.0, 0.5, 0.4, 0.4, 0.1], [3.3, -0.2, 0.5, 0.55, 0.4, 0.11], [0.95, 2.35, 0.17, 0.11, 0.13, 0.05], [0.72, 2.5, 0.08, 0.06, 0.07, 0.035], [-0.95, 2.55, 0.1, 0.07, 0.09, 0.04], [-3.5, -2.6, 0.5, 0.5, 0.4, 0.12], [-6.6, -3.4, 0.8, 0.7, 0.6, 0.16], [-5.0, -6, 0.9, 0.8, 0.7, 0.18],
      [1.45, 5.4, 0.42, 0.3, 0.32, 0.08], [1.0, 5.9, 0.2, 0.13, 0.16, 0.06], [-0.35, 6.2, 0.2, 0.12, 0.16, 0.05], [0.2, 5.0, 0.16, 0.1, 0.13, 0.045], [-1.2, 4.9, 0.3, 0.22, 0.24, 0.06], [0.7, 7.1, 0.2, 0.12, 0.15, 0.05], [-0.5, 4.2, 0.2, 0.13, 0.16, 0.055], [2.2, 3.2, 0.3, 0.24, 0.24, 0.075], [-2.2, 3.3, 0.26, 0.2, 0.2, 0.07], [-0.75, 7.3, 0.14, 0.09, 0.12, 0.045], [-1.15, 0.55, 0.06, 0.05, 0.06, 0.03], [-3.1, 1.5, 0.22, 0.17, 0.18, 0.06], [-1.35, 2.35, 0.14, 0.1, 0.12, 0.045]]) { boulder(V, x, 0, z, rx, ry, rz, g, x * 7.7 + z, ROCK); V.add('#b08e5c', x + rx * 0.5, hgt(x, z) + 0.002, z - rz * 0.3, rx * 2.1, 0.008, rz * 1.7, 0, 0.8, 0.1); }
    // dry desert bushes: bare twigs, a few grey-green tufts
    const bush = (x, z, h, n, sd) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, lean = 0.25 + 0.75 * hash(sd + i * 1.9), L = h * (0.6 + 0.5 * hash(sd + i * 3.3)), m = Math.round(L / 0.02); let X = x, Y = 0, Z = z; for (let k = 0; k < m; k++) { const b = a + 0.9 * Math.sin(k * 0.35 + i), q = lean * (k / m); X += Math.sin(b) * 0.02 * q; Z += Math.cos(b) * 0.02 * q; Y += 0.02 * (1 - 0.45 * q); const w = lerp(0.02, 0.009, k / m); V.add(pick(['#8a6a44', '#9c7a50', '#75583a'], hash(i + k * 0.1)), X, Y, Z, w, 0.023, w); if (k > m * 0.5 && hash(sd + i * 7 + k) < 0.3) V.add(pick(['#9aa06a', '#b3ae74', '#868f5c'], hash(k + i)), X + 0.016 * Math.sin(k * 2.1), Y, Z + 0.016 * Math.cos(k * 2.1), 0.024, 0.02, 0.024); } } };
    bush(-1.62, 0.2, 0.5, 26, 1.3); bush(2.3, 1.0, 0.36, 20, 4.1); bush(1.15, 5.2, 0.5, 30, 7.7); bush(-3.0, -0.6, 0.5, 22, 9.2); bush(-0.72, 5.7, 0.4, 26, 12.4); bush(-1.5, 3.9, 0.5, 24, 22.4); bush(-3.35, 1.1, 0.42, 20, 15.1); bush(3.6, 1.8, 0.5, 20, 18.8);
    for (const D of CL.A) D[8] = 1; CL.done(); V.done(); F.done();
    // ---- light of the hour: key 1 day, 0.5 dusk, 0 night
    const HR = [{ amb: [0.06, 0.088, 0.21], sun: [0.075, 0.115, 0.25], b: [0.0, 0.0, 0.01] }, { amb: [0.2, 0.17, 0.33], sun: [1.12, 0.52, 0.27], b: [0.08, 0.04, 0.05] }, { amb: [0.25, 0.32, 0.47], sun: [1.52, 1.27, 0.88], b: [0.2, 0.14, 0.07] }];
    const inv = new THREE.Matrix4(), flick = (t, s) => 0.93 + 0.07 * Math.sin(t * 9.1 + s * 2.1) * Math.sin(t * 5.3 + s) + 0.04 * Math.sin(t * 17 + s);
    return { frame(k2, n, M, t) {
      const key = clamp(M.key ?? 1), i = key < 0.5 ? 0 : 1, q = key < 0.5 ? key * 2 : key * 2 - 1, mx = (p) => HR[i][p].map((v, c) => lerp(v, HR[i + 1][p][c], q)), u = R.u, fire = (M.fire ?? 0) * flick(t, 1), at = M.fireAt ?? CLIFF.fire;
      u.uAmb.value = mx('amb'); u.uSun.value = mx('sun'); u.uBnc.value = mx('b'); u.uMd.value = unit([-0.6, 0.64, 0.48].map((v, c) => lerp(v, [-0.78, 0.3, 0.5][c], 1 - Math.abs(key * 2 - 1))));
      u.uL.value = R.lamps.flatMap(([, y, , r], j) => [at[0], at[1] + y, at[2] - (j ? 0.3 : 0), r]); u.uC.value = R.lamps.flatMap(([, , , , c]) => c.map((v) => v * fire));
      grp.updateWorldMatrix(true, false); u.uInv.value = inv.copy(grp.matrixWorld).invert().toArray();
      dayD.material.opacity = ss(0.5, 1, key); dayD.visible = key > 0.5; duskD.material.opacity = ss(0, 0.5, key); duskD.visible = key > 0; CL.mesh.visible = key > 0.15; CL.mesh.material.color.setRGB(...(i ? [1, lerp(0.6, 0.98, q), lerp(0.5, 0.96, q)] : [lerp(0.1, 1, q), lerp(0.12, 0.6, q), lerp(0.22, 0.5, q)]));
    } };
  }

  // ============================================================ qumranCave =====================================================
  function makeQumranCave(grp) {
    const room = 'qumranCave', { canvasTex } = tools(grp), R = rigOf(room), V = kit(grp, room), C = CAVE, H = C.hole, X = C.x, ROCK = ['#b99a70', '#ad8d64', '#c4a67c', '#a08058', '#b4946a'], DK = ['#97784f', '#8b6d47', '#a3845a'];
    const black = new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), new THREE.MeshBasicMaterial({ color: '#020203', side: THREE.BackSide, fog: false, depthWrite: false })); black.position.y = G; black.renderOrder = -10; grp.add(black);
    // daylight behind the hole
    const day = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.16), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#6fb4ea'], [0.4, '#a9d6f2'], [0.68, '#f2efdc'], [1, '#fff2cf']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }) })); day.position.set(H.x, G + H.y, H.z - 0.6); grp.add(day);
    V.add('#4a3a28', 0, 1.1, -2.75, 3.2, 0.26, 1.0, 0, 0.6); V.add('#050304', 0, 1.2, -3.3, 4, 2.4, 0.1, 0, 0.1);
    const tone = (u, y, j) => (vn(u * 1.1, y * 2.6, 51) > 0.66 ? pick(DK, j) : pick(ROCK, j)), arch = { x: 0.02, y: 0.28, rx: 1.02, ry: 0.92 };
    const bump = (s, a = 1) => (u, y) => a * (0.34 * (vn(u * 1.15, y * 1.0, s) - 0.5) + 0.14 * (vn(u * 3.1, y * 2.7, s + 1) - 0.5));
    const aoB = (f) => (u, y, o) => clamp(1 - 1.8 * ((f(u - 0.25, y) + f(u + 0.25, y) + f(u, y + 0.22) + f(u, y - 0.22)) / 4 - o), 0.6, 1.15) * (0.8 + 0.2 * ss(0, 0.5, y));
    // back wall with the hole and the arch
    { const f0 = bump(61), f = (u, y) => { const w = ss(0.5, 1.1, Math.hypot(u - H.x, y - H.y)); return f0(u, y) * (0.35 + 0.65 * w) + 0.1 * ss(2.2, 3.2, y); }; rockRows(V, { u0: -2.2, u1: 2.2, y1: 3.4, bw: 0.12, bh: 0.12, sd: 61, surf: f, holes: [H, arch], put: putZ(C.back), tone, shade: aoB(f), dmin: 0.34 });
      tunnel(V, H, C.back + 0.02, { pal: ROCK, M: [1.0, 1.15, 1.3], step: 0.18, back: false, narrow: -0.06, sd: 3, bh: 0.1, lip: 1.25 }); }
    // side walls lean in toward the roof, roof in stepped blocks
    for (const s of [-1, 1]) { const f0 = bump(s > 0 ? 71 : 75), f = (u, y) => f0(u, y) + 0.75 * ss(1.5, 3.2, y) ** 1.5 + 0.1 * ss(0.4, 0, y); rockRows(V, { u0: C.back - 0.2, u1: 5.2, y1: 3.3, bw: 0.14, bh: 0.14, sd: 70 + s, surf: f, put: putX(s * (X + 0.06), -s), tone, shade: aoB(f), dmin: 0.34 }); }
    for (let x = -1.5; x < 1.5; x += 0.2) for (let z = C.back - 0.1, i = 0; z < 5.2; z += 0.2, i++) { const y = 2.95 + 0.3 * (vn(x * 1.3, z * 1.3, 81) - 0.5) - 0.18 * Math.abs(x); V.add(tone(x, z, hash(x * 3 + z * 7)), x + 0.1, y, z, 0.197, 0.6, 0.197, 0, 0.75 + 0.2 * hash(x * 5 + z)); }
    // the gallery behind the arch: low and long, into the dark
    for (const s of [-1, 1]) { const f = bump(s > 0 ? 91 : 95, 0.8); rockRows(V, { u0: -9.2, u1: C.back - 0.25, y1: 1.4, bw: 0.18, bh: 0.14, sd: 90 + s, surf: (u, y) => f(u, y) + 0.4 * ss(0.5, 1.4, y) ** 2, put: putX(s * 1.2, -s), tone, shade: aoB(f), dmin: 0.34 }); }
    for (let x = -1.2; x < 1.25; x += 0.22) for (let z = -9.2; z < C.back - 0.3; z += 0.22) V.add(tone(x, z, hash(x * 3 + z * 7)), x, 1.22 + 0.16 * (vn(x * 1.6, z * 1.2, 83) - 0.5) - 0.1 * x * x, z, 0.217, 0.3, 0.217, 0, 0.75); V.add('#050304', 0, -0.2, -9.4, 4, 2.2, 0.2, 0, 0.1);
    // floor: trodden dust over rock; rubble heap under the hole (the broken jar stands on it), loose stones
    for (let x = -1.55; x < 1.6; x += 0.16) for (let z = -9.2; z < 5.4; z += 0.16) { if (z < C.back - 0.3 && Math.abs(x) > 1.3) continue; const j = hash(x * 4.7 + z * 9.1); V.add(pick(['#c9ab7e', '#c0a174', '#d2b588', '#b69768'], 0.6 * vn(x * 1.5, z * 1.5, 85) + 0.4 * j), x, -0.3, z, 0.159, 0.3 + 0.022 * (vn(x * 2, z * 2, 86) - 0.5) + 0.008 * j, 0.159, 0, 0.74 + 0.12 * hash(j * 57)); }
    const [bx, , bz] = C.broken; boulder(V, bx, 0, bz, 0.42, 0.29, 0.34, 0.075, 15, ROCK, 1); boulder(V, bx + 0.02, 0, bz - 0.6, 0.6, 0.2, 0.36, 0.09, 17, ROCK, 0.6);
    for (let i = 0; i < 90; i++) { const a = hash(i * 1.9) * 6.283, r = 0.35 + 0.75 * hash(i * 3.7) ** 1.4, x = bx + Math.sin(a) * r * 1.1, z = bz + Math.cos(a) * r, s = 0.025 + 0.06 * hash(i * 5.1) ** 2; if (Math.hypot(x - C.drop[0], z - C.drop[2]) < 0.2 && s > 0.04) continue; V.add(pick(ROCK, hash(i * 7)), x, 0, z, s * 1.3, s * 0.8, s, a, 0.95); }
    // ---- jars: both sides of the chamber, two rows deep, then four files down the gallery. Places near CAVE.open stay free for the prop.
    const J = kit(grp, room, { hush: 0.14 }), put = (x, z, s, sd, o) => { for (const [t, , y, , w, h, d, ry, m] of jarBoxes(sd, o)) J.add(t, x, y * s, z, w * s, h * s, d * s, ry, m); for (let i = 0; i < 4; i++) V.add('#6a4e30', x, 0.004, z, 0.3 * s, 0.018 - 0.0005 * i, 0.124 * s, i * Math.PI / 4, 0.55); };
    const jars = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const z = -1.3 + i * 0.4 + 0.05 * hash(i * 3 + s), x = s * (1.0 + 0.05 * hash(i + s * 3)); if (s < 0 && z > 0.7 && z < 1.75) continue; jars.push([x, z, 0.96 + 0.2 * hash(i * 5 + s)]); }
      for (let i = 0; i < 5; i++) { const z = -1.1 + i * 0.4, x = s * 0.72; if ((s < 0 && i > 0) || (s > 0 && i > 1)) continue; jars.push([x, z + 0.04 * hash(i), 0.9 + 0.14 * hash(i * 9 + s)]); }
      for (let i = 0; i < 17; i++) { const z = -2.05 - i * 0.41; jars.push([s * (0.9 + 0.05 * hash(i * 3 + s)), z, 0.95 + 0.2 * hash(i * 7 + s)]); jars.push([s * (0.55 + 0.05 * hash(i * 5 + s)), z - 0.2, 0.9 + 0.18 * hash(i * 11 + s)]); } }
    jars.forEach(([x, z, s], i) => put(x, z, s * 1.04, i * 1.37 + 2)); J.done(); V.done();
    // ---- the beam: soft shells from the hole to the floor, a pool, motes
    const O = [H.x, G + H.y, H.z + 0.05], E = [C.drop[0], G, C.drop[2]], D = unit(E.map((v, i) => v - O[i])), len = Math.hypot(...E.map((v, i) => v - O[i])), rt = radialT(canvasTex);
    const shaftT = canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.abs(x / (w - 1) - 0.5) * 2, a = (1 - q * q) ** 1.6 * (1 - 0.72 * (y / h)) * (0.86 + 0.14 * Math.sin(x * 0.35) * Math.sin(x * 0.13 + 1)), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.min(1, a) * ss(0, 110, y) * ss(h, h - 60, y); } c.putImageData(im, 0, 0); });
    const add = (map, hex, o, ro = 3) => new THREE.MeshBasicMaterial({ map, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), sheets = [];
    for (let i = 0; i < 3; i++) { const g = new THREE.BufferGeometry(), r0 = H.rx * 0.92 - i * 0.1, r1 = 0.6 - i * 0.1, dz = (i - 1) * 0.16; g.setAttribute('position', new THREE.Float32BufferAttribute([O[0] - r0, O[1], O[2] + dz * 0.4, O[0] + r0, O[1], O[2] + dz * 0.4, E[0] - r1, E[1], -0.3 + dz * 0.3, E[0] + r1, E[1], -0.3 + dz * 0.3], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3]); const m = new THREE.Mesh(g, add(shaftT, '#ffe2a8', 0.2)); m.frustumCulled = false; m.renderOrder = 3; grp.add(m); sheets.push(m); }
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.2), add(rt, '#dfeaf4', 0.22)); halo.position.set(H.x, G + H.y, H.z + 0.22); halo.renderOrder = 3; grp.add(halo);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9).rotateX(-Math.PI / 2), add(rt, '#ffd690', 0.3)); pool.position.set(E[0], G + 0.03, E[2]); pool.renderOrder = 2; grp.add(pool);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), add(rt, '#ff9a40', 0)); far.position.set(0, G + 0.6, -5.2); far.renderOrder = 2; grp.add(far);
    const NM = 70, mot = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffe9bc', transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NM), M4 = new THREE.Matrix4(); mot.frustumCulled = false; mot.renderOrder = 4; grp.add(mot);
    // mood key clear: { from: lens, to: face, r } keeps the motes off a face (r = metres round the far end of the line)
    const clearOf = (p, c) => { if (!c) return 1; const d = c.to.map((v, i) => v - c.from[i]), q = p.map((v, i) => v - c.from[i]), k = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); return k <= 0 || k > 1 ? 1 : Math.max(0.001, ss(0.85, 1.1, Math.hypot(...q.map((v, i) => v - d[i] * k)) / (c.r * k))); };
    const inv = new THREE.Matrix4(), flick = (t, s) => 0.95 + 0.05 * Math.sin(t * 8.1 + s * 2.1) * Math.sin(t * 4.7 + s) + 0.03 * Math.sin(t * 15 + s);
    return { frame(k2, n, M, t) {
      const m = clamp(M.match ?? 0), b = clamp(M.beam ?? 1), rows = clamp(M.rows ?? m), at = M.matchAt ?? C.match, u = R.u, fl = flick(t, 2), lv = { match: m * fl, fill: m * fl, row1: rows * ss(0, 0.5, rows) * fl, row2: ss(0.25, 0.8, rows), row3: ss(0.5, 1, rows), beam: b, rim: b, glint: M.glint?.k ?? 0, glint2: M.glint2?.k ?? 0 };
      u.uAmb.value = [0.022 * b + 0.085 * m, 0.025 * b + 0.06 * m, 0.036 * b + 0.05 * m]; u.uBnc.value = [0.03 * m, 0.02 * m, 0.01 * m]; u.uSun.value = [0, 0, 0];
      u.uL.value = R.lamps.flatMap(([x, y, z, r, , id]) => (id === 'match' ? [at[0], G + at[1], at[2], r] : M[id]?.at ? [M[id].at[0], G + M[id].at[1], M[id].at[2], M[id].r ?? r] : [x, G + y, z, r])); u.uC.value = R.lamps.flatMap(([, , , , c, id]) => c.map((v) => v * lv[id]));
      u.uBo.value = O; u.uBd.value = D; u.uBr.value = [H.rx * 0.95, 0.66, len]; u.uBc.value = [1.15 * b, 0.95 * b, 0.62 * b]; u.uMatch.value = m; grp.updateWorldMatrix(true, false); u.uInv.value = inv.copy(grp.matrixWorld).invert().toArray();
      const sh = b * clamp(M.shaft ?? 1); sheets.forEach((s, i) => { s.material.opacity = sh * (0.085 + 0.012 * Math.sin(t * 0.7 + i * 2)); }); halo.material.opacity = 0.05 * b; pool.material.opacity = 0.07 * b; far.material.opacity = 0.2 * ss(0.4, 1, rows); day.material.color.setScalar(0.03 + 0.83 * b);
      mot.material.opacity = 0.7 * sh; for (let i = 0; i < NM; i++) { const v = (hash(i * 1.7) + t * 0.022 * (0.5 + hash(i * 2.9))) % 1, r = 0.5 * Math.sqrt(hash(i * 4.3)), a = hash(i * 5.1) * 6.283 + t * 0.12, p = [lerp(O[0], E[0], v) + r * Math.cos(a), lerp(O[1], E[1], v) + 0.03 * Math.sin(t * 0.8 + i), lerp(O[2], E[2], v) + 0.5 * r * Math.sin(a)], s = (0.004 + 0.006 * hash(i * 3.3)) * clearOf(p, M.clear); M4.makeScale(s, s, s); M4.setPosition(...p); mot.setMatrixAt(i, M4); } mot.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeQumranCliff, makeQumranCave };
}
