// @reel no-innkeeper
// set-bethlehem.js: the three night sets of `no-innkeeper` (Luke 2, the kataluma). First-century Bethlehem: no Temple, no domes, no crosses, nothing modern. Proof: reels/_set_bethlehem_proof.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'bethStreet' | 'bethDoor' | 'bethLower';  export const mood = (f) => MOODS.bethNight;
//   import { BETH_STREET, BETH_DOOR, BETH_LOWER } from '../../../library/assets/voxel-chibi/set-bethlehem.js';      (props: props-bethlehem.mjs)
// MOODS (in acting.mjs MOODS after registration). moodMix inside a pair only: bethNight <-> bethInside (key 0 <-> 1), lowerNight <-> lowerGlow (key 0 <-> 1).
//   bethNight   street and house front, moonlit blue stone, warm windows.      bethInside  inside the house: warm lamp; the house front is cut away (camera may stand where the street was).
//   lowerNight  amber lamp, deep soft shadows.                                 lowerGlow   same, the light under the upstairs door about twice as strong.
// EXTRA MOOD KEYS (moodMix drops them, so spread them on last):  { ...MOODS.bethNight, door: k }   or   { ...moodMix('bethNight', 'bethInside', k), door: 1 }
//   door 0..1  bethDoor: the leaf swings inward 0 -> 105 deg, light pours out over the step. bethInside shows it open unless you pass door.
//   cut  0 | 1 bethDoor: 1 hides the house front and the street (default: 1 when key > 0.5). For a camera that flies in through the door, keep cut 0 until the lens is past z -1.2.
//   no   [k1, k2, k3] bethStreet: the head in near window 1, 2, 3 shakes no; each k runs 0..1 over one shake (about 18 f), 0 and 1 = still.   { ...MOODS.bethNight, no: [k, 0, 0], shutter: 0 }
//   shutter 0..1  bethStreet: near window 3 closes its two leaves (0 open, 1 shut, its light goes out).
//   glow 0..1  bethLower: overrides key for the door light only.
// SIZES (chibi metres, ground y -0.8, a figure is about 1.0 m). Camera az 0 looks toward -z.
//   bethStreet  clear lane |x| < 1.1 from z 1.6 to z -4.5.  Checked: az -35..35, dist 3.0..4.6, h 0.5..1.2, fov 38..46.
//   bethDoor    house front at z -0.9, door opening x -0.4..0.4, y 0.08..1.38 over one step (top G + 0.08).  Room behind: x -1.6..1.6, z -1.15..-3.75, ceiling 1.85, floor G + 0.08.
//               Outside: az -25..25, dist 2.6..4.6 from [0, G, -0.9]. Sign + full figure + step: cams.frame.  Inside (bethInside): cams.inside, az -22..12, h 0.8..1.95, look at z about -2.2.
//   bethLower   trough at the origin, back wall z -2.5, door bottom G + 0.8 at x -0.45, side walls |x| 1.9.  cams.wide = trough + baby + door light in ONE frame; cams.close = the trough.  az -25..25, h 0.55..1.3.
// Marks are ground points [x, y, z]; BETH_DOOR.shoulder = the figure seen from behind in cams.over. sleep[] entries are whole poses (spread them on a character). cams.* = { pos, look, fov, at, az, dist, h, lookH }: use as they are, or orbit(C.at, { ...C, az: 10 }) to vary.
// The house front has NO sign and NO bracket: both belong to hangSign (props-bethlehem.mjs). Without that prop it is a family home.
// bethStreet cams: two (two-shot), wide, vista (high, BETHLEHEM board in the upper third), win1 / win2 (heads that say no), win3 (the shutter), step (Mary on the door step: pose BETH_STREET.sit).
// Light: every block is lit in stage space by virtual lamps in the shader (no scene lights), so the look does not depend on the hour or on other sets. Pure function of (mood, t).
// CASTING (2026-12-17): Joseph = boaz (beard, headband), innkeeper = samaritan (beard, turban), Mary = mary, relative at the door = naomi; sleepers shadrach, martha, silas. Bearded characters never show a mouth.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
export const GROUND = -0.8;
const G = GROUND;

/** a checked camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
export const BETH_STREET = {
  mary: [-0.16, G, 0.02], joseph: [0.2, G, -0.06], walk: [[0, G, 1.4], [0, G, -4.4]], clearX: 1.1,
  doors: [[1.62, G, -1.0], [-1.62, G, -0.6], [0.58, G, -6.4]], windows: [[1.6, G + 1.0, -2.2], [-1.6, G + 1.0, -1.7], [-0.03, G + 1.0, -6.4], [0.8, G + 1.75, -6.4]],   // things to look at
  board: [0.1, G + 2.65, -6.46],                                             // centre of the BETHLEHEM board
  near: [[-2.27, G + 1.05, 0.5], [2.32, G + 1.05, 0.9], [-0.16, G + 1.0, -6.5]],   // the three acting windows (all face +z): 1 and 2 have a head that shakes no, 3 has the shutter
  sit: { pos: [1.34, G, -0.67], y: 0.13, sit: 1, yaw: -12 }, step: [1.24, 1.72, -1.5, -0.7, 0.22],      // a pose on the door step at screen right; step = x0, x1, z0, z1, height
  cams: { two: cam0([0.02, G, 0], 0, 3.5, 0.72, 0.66, 42), wide: cam0([0, G, -0.4], 0, 4.6, 1.1, 0.85, 46), vista: cam0([0.1, G, -3.4], -10, 6.6, 2.7, 1.05, 46), win1: cam0([-2.27, G, 0.5], 25, 1.7, 0.75, 1.0, 36), win2: cam0([2.32, G, 0.9], -25, 1.7, 0.75, 1.0, 36), win3: cam0([-0.16, G, -6.5], 5, 1.9, 0.75, 0.97, 36), step: cam0([1.0, G, -0.95], 12, 2.6, 0.7, 0.27, 40) },
};
const F0 = 0.08;
const lie = (x, z, head, o = {}) => ({ pos: [x, G, z], y: F0 + 0.03, roll: 82 * head, rollHalf: 0.22, headUp: 0.65, yaw: 0, arms: { L: { a: -24, b: 0 }, R: { a: -20, b: 0 } }, expr: { eyes: 'sadclosed', brows: 'rest', mouth: 'rest' }, ...o });
export const BETH_DOOR = {
  front: -0.9, opening: [-0.4, 0.4, F0, 1.38], step: F0, floor: G + F0,
  inn: [0, G + F0, -0.98], relative: [0.04, G + F0, -0.98], joseph: [-0.3, G, 0.1], mary: [-0.68, G, 0.3], shoulder: [-0.03, G, 0.34], knock: [-0.16, G, -0.28], inside: [0.12, G + F0, -1.62],
  sign: { pos: [0.37, G + 1.93, -0.6] },                                     // hangSign(K) position: the middle of the iron bar; the board hangs G + 1.40 .. 1.82
  steps: { top: [0.5, G + F0, -1.7], x: [0.5, 1.6], z: [-2.1, -1.32], point: [1.0, G - 0.1, -1.7], n: 5 },        // first tread edge, pit extents, where a hand should point
  sleep: [lie(-0.8, -3.42, 1), lie(0.22, -3.4, -1), lie(1.1, -3.3, 1), lie(-0.62, -2.82, -1), lie(0.7, -2.72, 1), lie(-0.95, -2.24, 1), lie(-0.95, -1.62, -1)],   // head +1 = head at screen right
  fill: [[-0.95, -1.0, 1], [0.1, -0.62, -1], [1.14, -0.7, 1], [-1.0, -0.4, -1], [0.62, -0.1, 1], [-0.02, -2.36, 1]],              // [x, z, head]: more sleeper(K) spots near the lens, only for inside shots (pos [x, floor + 0.02, z])
  cams: { frame: cam0([0.06, G, -0.9], 0, 3.75, 0.95, 0.95, 40), over: cam0([0.05, G, -0.9], 13, 3.5, 1.0, 0.82, 40), inside: cam0([0.3, G, -1.85], -10, 3.6, 1.88, 0.3, 46) },
};
export const BETH_LOWER = {
  x: 1.9, back: -2.5, trough: [0, G, 0], bed: [0, G + 0.235, 0], mary: [-0.5, G, 0.1], joseph: [0.52, G, 0.06], animals: [{ pos: [-0.78, G, -0.62], ry: 0.62 }, { pos: [0.8, G, -0.62], ry: -0.62 }],   // [ox, donkey], noses toward the trough
  door: [-0.45, G + 0.8, -2.5], lightLine: [-0.45, G + 0.815, -2.46], lamp: [0.66, G + 1.12, -0.95], steps: { x: [-0.1, 0.9], z: [-2.5, -1.95], n: 5 },
  cams: { wide: cam0([0, G, 0], 0, 3.1, 0.78, 0.367, 41), close: cam0([0, G, 0], 0, 1.55, 0.72, 0.25, 34) },
};
const SPOT = (room, ok) => ({ at: [-110, 150, -100], yaw: 70, k: 1.7, ok, room });
export const BETH_STREET_SPOT = SPOT('bethStreet', [-35, 35]), BETH_DOOR_SPOT = SPOT('bethDoor', [-25, 25]), BETH_LOWER_SPOT = SPOT('bethLower', [-25, 25]);
export const BETH_MOODS = {
  bethNight:  { gain: '#eef0ff', lift: '#05060f', sat: 1.08, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#eef0ff', fjExposure: 1.0, card: [0.98, 0.91, 0.9], fog: '#1a2340', key: 0 },
  bethInside: { gain: '#fff0dc', lift: '#080402', sat: 1.05, exposure: 1.0, vig: 0.26, hour: 23.5, fjGain: '#fff0dc', fjExposure: 1.0, card: [1.0, 0.89, 0.74], fog: '#1a100a', key: 1 },
  lowerNight: { gain: '#ffecd2', lift: '#080402', sat: 1.05, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#ffecd2', fjExposure: 1.0, card: [1.0, 0.86, 0.68], fog: '#120b07', key: 0 },
  lowerGlow:  { gain: '#fff0da', lift: '#080402', sat: 1.06, exposure: 1.02, vig: 0.3, hour: 23.5, fjGain: '#fff0da', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#160d08', key: 1 },
};

export function bethlehemSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  // ---- virtual light rig: ambient + moon + n lamps, all in stage space. Add every lamp before the kits that use the rig call done().
  function rig({ amb, moon = [0, 0, 0], md = [-0.42, 0.75, 0.5] }) {
    const L = [], u = { uAmb: { value: new THREE.Vector3(...amb) }, uMoon: { value: new THREE.Vector3(...moon) }, uMd: { value: new THREE.Vector3(...md).normalize() }, uL: { value: [] }, uC: { value: [] } };
    return { u, L,
      lamp(x, y, z, r, c, id = null) { L.push({ c, id, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(new THREE.Vector3(...c)); },
      set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
  }
  function litMaterial(R, uM) {
    const n = R.L.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, R.u, { uM });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform mat4 uM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (uM * instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(uM) * mat3(instanceMatrix) * normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmb, uMoon, uMd; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.82 + 0.3 * N.y + 0.12 * N.z) + uMoon * max(0., dot(N, uMd));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
 diffuseColor.rgb *= li;`);
    };
    m.customProgramCacheKey = () => `beth${n}`; return m;
  }
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom above the ground, m = brightness. One instanced mesh. R = light rig; R null = self-lit (glowing) blocks. */
  function kit(grp, R, { base = G, gain = 1 } = {}) {
    const A = [], uM = { value: new THREE.Matrix4() };
    return { uM, mesh: null,
      add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, base + y0 + h / 2, z, w, h, d, ry, m]); },
      done() {
        const mat = R ? litMaterial(R, uM) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false }), im = new THREE.InstancedMesh(geo, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
        A.forEach(([t, x, y, z, w, h, d, ry, m], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); });
        im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
      } };
  }
  const STONE = ['#d8c6a2', '#cdb992', '#e2d2b0', '#c2ad86', '#d2bf9a'], STONED = ['#ab9774', '#9d8a68', '#b8a482'], PAVE = ['#bba888', '#ad9a7a', '#c8b696', '#a08d6e', '#b4a182'], WOOD = ['#8a5f3a', '#7a5232', '#966a42', '#6b4628'], CLAY = ['#b8683c', '#c4774a', '#a85c34'], STRAW = ['#e2bf64', '#d4ad50', '#f0d27e', '#c49a42', '#dcb65a'], LIN = ['#efe2c6', '#e4d4b4', '#f6ecd6'], CLOTH = [['#9a4038', '#a84a40'], ['#3f6f78', '#4a7d86'], ['#c08a3c', '#cc9848'], ['#6a5a8c', '#766698']];
  const WARM = [1.5, 0.72, 0.26], PANE = ['#ffc466', '#ffb850', '#ffce78', '#ffd88c'];
  const jar = (K, x, y, z, s, C = CLAY) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s * 0.99, r * 2 * s); return yy + h * s; }, y);
  const basket = (K, x, y, z, r0, rows) => { for (let l = 0; l < rows; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = r0 + 0.01 * l; K.add(pick(['#b0824a', '#9c7240', '#c09056'], hh(i + l * 5 + x)), x + Math.sin(a) * r, y + l * 0.042, z + Math.cos(a) * r, r0 * 0.58, 0.044, r0 * 0.58); } };
  /** a frame on a wall: ax 'x' = the wall runs along x and faces +z (f 1) / -z (f -1); ax 'z' = runs along z and faces +x / -x. put(K, tone, u, y0, out, wu, h, wo, m) */
  const plane = (ax, at, f) => (K, t, u, y0, out, wu, h, wo, m = 1) => (ax === 'x' ? K.add(t, u, y0, at + f * out, wu, h, wo, 0, m) : K.add(t, at + f * out, y0, u, wo, h, wu, 0, m));
  /** coursed stone wall with clean holes [[u0, u1, y0, y1]]; blocks of random width, depth jitter, darker foot */
  function wall(K, ax, at, f, u0, u1, h, { y0 = 0, holes = [], pal = STONE, bw = 0.2, bh = 0.13, dep = 0.2, jit = 0.024, sd = 0, foot = 0.8, m = 1, dark = STONED } = {}) {
    const put = plane(ax, at, f), n = Math.round((h - y0) / bh), b = (h - y0) / n;
    for (let r = 0; r < n; r++) {
      const y = y0 + r * b, yc = y + b / 2; let segs = [[Math.min(u0, u1), Math.max(u0, u1)]];
      for (const [a, c, p, q] of holes) if (yc > p && yc < q) segs = segs.flatMap(([s, e]) => [[s, Math.min(e, a)], [Math.max(s, c), e]].filter(([x, z]) => z - x > 0.01));
      for (const [s, e] of segs) put(K, '#3a2c20', (s + e) / 2, y, -dep + 0.004, Math.max(0.01, e - s - 0.08), b + 0.001, 0.02, m * 0.7);                    // backing, so no gap between blocks shows the world behind
      for (const [s, e] of segs) for (let a = s, i = 0; a < e - 0.001; i++) { const j = hh(sd + r * 7.31 + i * 3.17 + s * 5.1), q = hh(sd * 1.7 + r * 3.9 + i * 11.3); let w = bw * (0.65 + 0.8 * j); if (e - a - w < bw * 0.45) w = e - a; put(K, q < 0.12 ? pick(dark, j) : pick(pal, hh(q * 91 + r)), a + w / 2, y, -dep / 2 + jit * (q - 0.5), w - 0.006, b - 0.005, dep, m * (y < 0.3 ? lerp(foot, 1, clamp(y / 0.3)) : 1) * (0.93 + 0.14 * q)); a += w; }
    }
  }
  const radialT = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  /** additive glow cards; flat = lying on the ground (add false = a soft dark patch) */
  function glows(grp, canvasTex) {
    const rt = radialT(canvasTex), L = [], keep = (m, o, id) => { grp.add(m); L.push({ m, o, id, s: L.length }); return m; };
    return {
      spr(hex, x, y, z, w, h, o, id = null) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = 3; return keep(m, o, id); },
      flat(hex, x, y, z, w, d, o, id = null, add = true) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.renderOrder = add ? 2 : 1; return keep(m, o, id); },
      set(fn) { for (const l of L) l.m.material.opacity = l.o * fn(l); } };
  }
  const flick = (t, s) => 0.95 + 0.05 * Math.sin(t * 6.1 + s * 2.1) * Math.sin(t * 2.7 + s);
  /** night sky dome: deep blue to a soft lighter horizon, block stars, a few brighter ones with a glow */
  function nightSky(grp, canvasTex, spr) {
    const t = canvasTex(2048, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#0a1234'], [0.25, '#13204e'], [0.4, '#22356e'], [0.49, '#3d5490'], [0.52, '#3a4d84'], [1, '#141c38']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) { const y = hh(i * 5.13) * h * 0.485, b = hh(i * 3.7), s = b > 0.93 ? 5 : b > 0.6 ? 3 : 2; c.fillStyle = `rgba(${b > 0.8 ? '255,240,210' : '215,226,255'},${0.3 + 0.7 * b})`; c.fillRect(Math.floor(hh(i * 7.77) * w), Math.floor(y), s, s); } });
    const m = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.y = G; m.renderOrder = -10; grp.add(m);
    for (const [x, y, z, s] of [[-5.5, 17, -48, 2.6], [8, 21, -46, 2.2], [-13, 24, -44, 2], [3, 26, -46, 1.8], [15, 15, -46, 1.9], [-20, 15, -42, 2]]) { spr('#cfdcff', x, y, z, s, s, 0.75, 'star'); spr('#ffffff', x, y, z, s * 0.28, s * 0.28, 1, 'star'); }
  }
  /** lit window in a wall hole [u0, u1, y0, y1]: recessed warm pane, people inside as soft brown shapes that sway, timber and stone frame, glow, lamp on the rig */
  function litWindow(S, ax, at, f, [u0, u1, y0, y1], { heads = 2, sd = 0, lamp = 1, r = 1.7 } = {}) {
    const { V, O, R, gl, sway, grp } = S, put = plane(ax, at, f), w = u1 - u0, h = y1 - y0, uc = (u0 + u1) / 2, nu = 5, ny = 5;
    for (let i = 0; i < nu; i++) for (let j = 0; j < ny; j++) { const q = 1 - 0.34 * Math.hypot((i - 2) / 2.4, (j - 2.8) / 2.6); put(O, pick(PANE, hh(i * 3 + j * 5 + sd)), u0 + (i + 0.5) * w / nu, y0 + j * h / ny, -0.17, w / nu, h / ny, 0.02, q); }
    if (w < 0.4) heads = Math.min(heads, 1);
    if (heads) {
      const g = new THREE.Group(), K = kit(g, null); grp.add(g);
      for (let i = 0; i < heads; i++) { const u = u0 + (i + 0.5 + 0.24 * (hh(sd + i) - 0.5)) * w / heads, hy = h * (0.27 + 0.16 * hh(sd * 3 + i)), s = Math.min(0.16, h * 0.36, w / heads * 0.72) * (0.88 + 0.2 * hh(sd + i * 7)), c = pick(['#4c200c', '#592810', '#401a0a'], hh(sd + i * 3)), o = -0.13 + 0.012 * i;
        put(K, c, u, y0, o, s * 1.36, hy - s * 0.24, 0.012); put(K, c, u, y0, o, s * 1.16, hy - s * 0.04, 0.0122); put(K, c, u, y0 + hy - s * 0.1, o, s, s * 1.06, 0.0124); put(K, c, u, y0 + hy + s * 0.06, o, s * 1.16, s * 0.72, 0.011); }
      K.done(); sway.push([g, ax, sd]);
    }
    put(V, WOOD[1], uc, y1, 0.0, w + 0.14, 0.07, 0.1); put(V, STONE[2], uc, y0 - 0.06, 0.02, w + 0.14, 0.065, 0.12); for (const u of [u0 + 0.012, u1 - 0.012]) put(V, WOOD[3], u, y0, -0.06, 0.028, h, 0.06);
    const P = (o) => (ax === 'x' ? [uc, at + f * o] : [at + f * o, uc]), [gx, gz] = P(0.06), [lx, lz] = P(0.5); gl.spr('#ff9a3c', gx, (y0 + y1) / 2, gz, w * 3.2, h * 2.8, 0.27, 'win'); if (lamp) R.lamp(lx, (y0 + y1) / 2 - 0.05, lz, r, WARM.map((v) => v * lamp), 'win');
  }
  /** close-up window facing +z in a hole [u0, u1, y0, y1]: deep lit recess, a person with a face who can shake no, optional pair of shutters. Returns set(k, shut, t). */
  function nearWindow(S, z, [u0, u1, y0, y1], { who = 0, shutter = false, sd = 0, r = 1.7 } = {}) {
    const { V, O, R, gl, grp } = S, w = u1 - u0, h = y1 - y0, uc = (u0 + u1) / 2, q = Math.min(w / 0.52, h / 0.5), n = 6;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) O.add(pick(['#f0a040', '#e89434', '#f6ac4c'], hh(i * 3 + j * 5 + sd)), u0 + (i + 0.5) * w / n, y0 + j * h / n, z - 0.36, w / n, h / n, 0.02, 0, 0.82 - 0.3 * Math.hypot((i - 2.5) / 3, (j - 3) / 3));
    for (const u of [u0, u1]) O.add('#a8622c', u, y0, z - 0.27, 0.02, h, 0.18); O.add('#c07a3a', uc, y0 - 0.01, z - 0.25, w, 0.02, 0.24); O.add('#7a441e', uc, y1 - 0.01, z - 0.25, w, 0.02, 0.24);
    V.add(WOOD[1], uc, y1 - 0.045, z - 0.01, w + 0.16, 0.14, 0.14); V.add(STONE[2], uc, y0 - 0.07, z + 0.02, w + 0.16, 0.07, 0.14); for (const u of [u0 + 0.014, u1 - 0.014]) V.add(WOOD[3], u, y0, z - 0.05, 0.03, h, 0.08);
    const [robe, cloth, band, skin, hair, beard] = [['#5e7f88', '#f0e0c0', '#b8483c', '#d99a68', '#4a2a18', 1], ['#a8503e', '#d9a24c', '#7a3a30', '#e2a674', '#6a3c20', 0], ['#6a5a8c', '#e8d6b4', '#4f8088', '#d09060', '#8a7a6c', 1]][who % 3];
    const body = new THREE.Group(), head = new THREE.Group(); grp.add(body); body.add(head); body.position.set(uc, G + y0, z - 0.2); body.scale.setScalar(q); head.position.set(0, 0.13, 0); const B = kit(body, null, { base: 0, gain: 0.9 }), H = kit(head, null, { base: 0, gain: 0.9 });
    B.add(robe, 0, 0, 0, 0.32, 0.1, 0.14); B.add(robe, 0, 0.09, 0, 0.24, 0.04, 0.12, 0, 0.9);
    H.add(skin, 0, 0, 0, 0.2, 0.17, 0.15); H.add(cloth, 0, 0.15, -0.005, 0.24, 0.075, 0.19); H.add(cloth, 0, 0.215, -0.005, 0.18, 0.035, 0.15); H.add(band, 0, 0.15, 0, 0.245, 0.022, 0.195); for (const s of [-1, 1]) { H.add(cloth, s * 0.108, 0.0, -0.025, 0.026, 0.16, 0.13, 0, 0.85); H.add('#1a0f0c', s * 0.048, 0.075, 0.077, 0.032, 0.045, 0.006); H.add('#ffffff', s * 0.048 - 0.006, 0.1, 0.081, 0.011, 0.012, 0.003); H.add(hair, s * 0.048, 0.13, 0.078, 0.045, 0.01, 0.006); }
    if (beard) { H.add(hair, 0, -0.035, 0.012, 0.19, 0.085, 0.15); H.add(hair, 0, 0.045, 0.078, 0.08, 0.016, 0.01); } else H.add('#7a3a2a', 0, 0.038, 0.077, 0.05, 0.009, 0.005); H.add(skin, 0, 0.062, 0.08, 0.02, 0.018, 0.012, 0, 0.85); B.done(); H.done();
    const id = `near${sd}`; gl.spr('#ff9a3c', uc, (y0 + y1) / 2, z + 0.06, w * 2.6, h * 2.4, 0.16, id); R.lamp(uc, (y0 + y1) / 2 - 0.05, z + 0.5, r, WARM, id);
    const leaves = shutter ? [-1, 1].map((s) => { const g = new THREE.Group(), K = kit(g, R, { base: 0 }); g.position.set(uc + s * (w / 2 + 0.015), G + y0 - 0.01, z + 0.075); grp.add(g); for (let i = 0; i < 3; i++) K.add(pick(WOOD, hh(i + s * 3)), -s * (i + 0.5) * (w / 2 + 0.012) / 3, 0, 0, (w / 2 + 0.012) / 3 - 0.004, h + 0.02, 0.03, 0, 1.25); for (const y of [0.16, 0.74]) K.add(WOOD[3], -s * w / 4, y * h, 0.02, w / 2 - 0.02, 0.05, 0.02); return { g, K, s }; }) : [];
    S.late.push(() => leaves.forEach((l) => l.K.done()));
    return { id, set(k = 0, shut = 0, t = 0) { const e = clamp(k), c = clamp(shut); head.rotation.y = 0.62 * Math.sin(e * Math.PI * 4) * Math.sin(Math.PI * e) ** 0.6; head.rotation.z = 0.03 * Math.sin(t * 0.8 + sd); body.position.y = G + y0 + 0.004 * Math.sin(t * 1.5 + sd); body.visible = c < 0.97;
      for (const { g, K, s } of leaves) { g.rotation.y = s * lerp(168, 0, c) * Math.PI / 180; g.updateMatrix(); K.uM.value.copy(g.matrix); } } };
  }
  /** shut plank door with light all round it and a spill on the ground */
  function litDoor(S, ax, at, f, uc, w, h, { sd = 0, y0 = 0, tint = WOOD } = {}) {
    const { V, O, R, gl } = S, put = plane(ax, at, f), n = 5;
    for (let i = 0; i < n; i++) put(V, pick(tint, hh(i * 3 + sd)), uc + (i - 2) * (w - 0.06) / n, y0 + 0.03, -0.1, (w - 0.06) / n - 0.006, h - 0.055, 0.05);
    for (const y of [0.22, 0.72]) put(V, WOOD[3], uc, y0 + h * y, -0.07, w - 0.08, 0.07, 0.03); put(V, '#4a3a30', uc + w * 0.3, y0 + h * 0.48, -0.06, 0.035, 0.08, 0.04);
    put(O, '#ffcc74', uc, y0, -0.14, w, h, 0.02);
    put(V, STONE[2], uc, y0 + h, 0.01, w + 0.26, 0.13, 0.14); for (const s of [-1, 1]) put(V, STONE[0], uc + s * (w / 2 + 0.05), y0, 0.0, 0.1, h, 0.12);
    const P = (o) => (ax === 'x' ? [uc, at + f * o] : [at + f * o, uc]), [gx, gz] = P(0.02), [sx, sz] = P(0.26), [lx, lz] = P(0.4); gl.spr('#ff9c40', gx, y0 + 0.06, gz, w * 1.7, 0.5, 0.5, 'win'); gl.flat('#ffa048', sx, y0 + 0.035, sz, ax === 'x' ? w * 1.5 : 0.75, ax === 'x' ? 0.75 : w * 1.5, 0.5, 'win'); R.lamp(lx, y0 + 0.14, lz, 1.2, WARM.map((v) => v * 0.9), 'win');
  }
  /** flat-roofed house seen from the lane: the lane wall (side s) and the near end wall, parapet, roof poles. wl / we = windows on them, each a number or [u, y, w, h]; dl = door on the lane wall */
  function house(S, s, zn, zf, xf, h, { wl = [], we = [], dl = null, sd = 0, wide = 2.4, near = null } = {}) {
    const { V } = S, NW = near ? [s * (xf + near.u) - 0.26, s * (xf + near.u) + 0.26, 0.8, 1.3] : null, win = (u, y = 0.8, w = 0.36, wh = 0.4) => [u - w / 2, u + w / 2, y, y + wh], LW = wl.map((a) => win(...[].concat(a))), EW = we.map((a) => { const [u, ...q] = [].concat(a); return win(s * (xf + u), ...q); });
    wall(V, 'z', s * xf, -s, zf, zn, h, { sd, holes: [...LW, ...(dl != null ? [[dl - 0.27, dl + 0.27, 0, 1.12]] : [])] }); wall(V, 'x', zn, 1, s * xf, s * (xf + wide), h, { sd: sd + 9, holes: NW ? [...EW, NW] : EW }); if (NW) S.near[near.i] = nearWindow(S, zn, NW, { who: near.i, sd: sd + 60 });
    LW.forEach((q, i) => litWindow(S, 'z', s * xf, -s, q, { heads: 1 + Math.round(1.3 * hh(sd + i)), sd: sd + i * 3 })); EW.forEach((q, i) => litWindow(S, 'x', zn, 1, q, { heads: 1 + Math.round(hh(sd + i * 5)), sd: sd + 20 + i * 3 })); if (dl != null) litDoor(S, 'z', s * xf, -s, dl, 0.54, 1.12, { sd });
    V.add(STONED[1], s * (xf + wide / 2), h - 0.04, (zn + zf) / 2, wide, 0.06, zn - zf);                                       // roof
    for (let a = zf + 0.1, i = 0; a < zn; a += 0.2, i++) V.add(pick(STONE, hh(sd + i)), s * (xf + 0.07), h, a, 0.24, 0.17 + 0.03 * hh(sd + i * 3), 0.195); for (let a = 0.1, i = 0; a < wide; a += 0.2, i++) V.add(pick(STONE, hh(sd + i * 7)), s * (xf + a), h, zn - 0.07, 0.195, 0.17 + 0.03 * hh(sd + i * 5), 0.24);
    for (let a = zf + 0.25; a < zn - 0.1; a += 0.42) V.add(WOOD[2], s * (xf - 0.06), h - 0.2, a, 0.16, 0.065, 0.065); for (let a = 0.25; a < wide; a += 0.42) V.add(WOOD[2], s * (xf + a), h - 0.2, zn + 0.06, 0.065, 0.065, 0.16);
  }
  const pave = (K, x0, x1, z0, z1, s, sd, m = () => 1, pal = PAVE) => { for (let z = z0, r = 0; z < z1 - 0.001; z += s, r++) for (let x = x0 - s * hh(r * 3.3 + sd), i = 0; x < x1; i++) { const w = s * (0.75 + 0.7 * hh(i * 5.7 + r * 3.1 + sd)), j = hh(i * 2.3 + r * 9.7 + sd); K.add(pick(pal, j), x + w / 2, -0.3, z + s / 2, w - 0.012, 0.3 + 0.014 * (hh(j * 77) - 0.5), s - 0.012, 0, m(x + w / 2, z + s / 2) * (0.92 + 0.16 * hh(j * 31))); x += w; } };
  const NIGHT = { amb: [0.062, 0.092, 0.225], moon: [0.07, 0.1, 0.21] };
  const stage = (grp) => { const T = tools(grp), gl = glows(grp, T.canvasTex), R = rig(NIGHT); return { grp, T, gl, R, V: kit(grp, R), O: kit(grp, null, { gain: 1.15 }), sway: [], near: [], late: [] }; };
  const swayF = (S, t) => { for (const [g, ax, s] of S.sway) { const a = 0.012 * Math.sin(t * 0.7 + s * 1.9); if (ax === 'x') g.position.x = a; else g.position.z = a; g.position.y = 0.004 * Math.sin(t * 1.5 + s); } };

  // ============================================================ bethStreet =====================================================
  function makeBethStreet(grp) {
    const S = stage(grp), { V, O, R, gl } = S;
    nightSky(grp, S.T.canvasTex, gl.spr);
    pave(V, -3.1, 3.1, -7.2, 4.6, 0.2, 1, (x) => 0.86 + 0.16 * ss(1.6, 0.2, Math.abs(x))); V.add('#6b6250', 0, -0.34, -6, 40, 0.2, 30);
    // near ends flare out (the lens swings to az 35), then the lane closes in with depth
    house(S, -1, 4.8, 0.5, 2.95, 2.1, { wl: [3.2, 1.6], sd: 1 }); house(S, 1, 4.8, 0.9, 2.95, 2.0, { wl: [3.4, 1.9], sd: 2 });
    house(S, -1, 0.5, -1.35, 1.72, 2.0, { wl: [0.1], dl: -0.65, near: { i: 0, u: 0.55 }, sd: 3 }); house(S, 1, 0.9, -1.7, 1.72, 2.25, { wl: [0.35, -0.35, [0.0, 1.5, 0.3, 0.32]], dl: -1.1, near: { i: 1, u: 0.6 }, sd: 4 });
    house(S, -1, -1.35, -3.1, 1.46, 2.35, { wl: [-1.8, -2.5, [-2.15, 1.5, 0.3, 0.32]], sd: 5 }); house(S, 1, -1.7, -3.3, 1.44, 1.9, { wl: [-2.15, -2.85], sd: 6 });
    house(S, -1, -3.1, -5.2, 1.16, 1.95, { wl: [-3.6], dl: -4.4, we: [[0.2, 0.84, 0.26, 0.36]], sd: 7 }); house(S, 1, -3.3, -6.4, 1.16, 2.5, { wl: [-3.8, -4.6, [-4.2, 1.6, 0.3, 0.32]], we: [[0.22, 0.84, 0.28, 0.38], [0.22, 1.62, 0.26, 0.32]], sd: 8 });
    // the house that closes the lane, with an upper floor; a side lane slips away to the left of it
    const Z = -6.5, N3 = [-0.42, 0.1, 0.75, 1.25], E = [[1.0, 1.4, 0.74, 1.2], [-0.4, 0.02, 1.54, 1.96], [0.2, 0.62, 1.54, 1.96], [0.8, 1.22, 1.54, 1.96]]; S.near[2] = nearWindow(S, Z, N3, { who: 2, shutter: true, sd: 90 }); wall(V, 'x', Z, 1, -0.75, 2.6, 3.0, { sd: 31, holes: [N3, ...E, [0.3, 0.86, 0, 1.14]] }); E.forEach((q, i) => litWindow(S, 'x', Z, 1, q, { heads: i === 2 ? 1 : 2, sd: 40 + i * 3, lamp: 0.8 })); litDoor(S, 'x', Z, 1, 0.58, 0.56, 1.14, { sd: 44 });
    for (let a = -0.65, i = 0; a < 2.6; a += 0.2, i++) V.add(pick(STONE, hh(i * 7)), a, 3.0, Z - 0.07, 0.195, 0.17 + 0.03 * hh(i), 0.24); for (let a = -0.4; a < 2.6; a += 0.4) V.add(WOOD[2], a, 2.2, Z + 0.06, 0.065, 0.065, 0.16); wall(V, 'z', -0.75, -1, Z - 2.4, Z, 3.0, { sd: 33 });
    // the town board: cream letters on a solid dark plate, high on the end house
    const [bxc, , bz] = BETH_STREET.board; V.add(WOOD[0], bxc, 2.42, bz, 1.72, 0.46, 0.05, 0, 1.2); const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.38), new THREE.MeshBasicMaterial({ fog: false, color: new THREE.Color(0.84, 0.66, 0.4), map: S.T.canvasTex(1640, 380, (c, w, h) => { c.fillStyle = '#2c180c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b98a4c'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36); let f = 300; c.font = `900 ${f}px "Outfit", "Arial Black", Arial, sans-serif`; const m = c.measureText('BETHLEHEM').width; f *= Math.min(1, 1480 / m); c.font = `900 ${f}px "Outfit", "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; const sy = Math.min(1.5, 236 / (f * 0.715)); c.save(); c.translate(w / 2, h / 2 + f * 0.357 * sy); c.scale(1, sy); c.fillStyle = '#fff0cc'; c.fillText('BETHLEHEM', 0, 0); c.restore(); }) })); bd.position.set(bxc, G + 2.65, bz + 0.027); grp.add(bd);
    wall(V, 'x', -8.9, 1, -4.2, -0.4, 2.7, { sd: 35, holes: [[-1.15, -0.8, 0.8, 1.2], [-1.9, -1.5, 1.6, 2.0]] }); litWindow(S, 'x', -8.9, 1, [-1.15, -0.8, 0.8, 1.2], { sd: 50 }); litWindow(S, 'x', -8.9, 1, [-1.9, -1.5, 1.6, 2.0], { sd: 53, lamp: 0 }); pave(V, -4.2, -0.4, -9, -7.2, 0.2, 5);
    // hillside village: stepped terraces, small houses with lit windows, olive trees
    const FR = rig({ amb: [0.05, 0.078, 0.2], moon: [0.06, 0.085, 0.18] }); FR.lamp(0, 3, -9, 5, [0.2, 0.12, 0.06]); const H = kit(grp, FR), hill = (x, z) => Math.round((Math.max(0, (-z - 9.5) * 0.46) * (0.86 + 0.14 * Math.sin(x * 0.24 + 1)) + 0.5 * Math.sin(x * 0.4 + z * 0.3)) / 0.4) * 0.4;
    for (let z = -10; z > -30; z -= 1) for (let x = -24; x < 24; x += 1) H.add(pick(['#7d8a58', '#6e7c4e', '#8c9464', '#857c58'], hh(x * 3.1 + z * 1.7)), x, -0.6, z, 1, 0.7 + Math.max(0, hill(x, z)), 1, 0, 0.85 + 0.3 * hh(x + z * 5));
    for (let i = 0; i < 64; i++) { const x = -15 + 30 * hh(i * 3.91 + 0.3), z = -11.5 - 16 * hh(i * 2.17), y = Math.max(0, hill(x, z)), w = 1.0 + 0.8 * hh(i * 5.1), h = 0.9 + 0.7 * hh(i * 7.3); H.add(pick(STONE, hh(i)), x, y, z, w, h, 1.1, 0, 1.05); H.add(pick(STONED, hh(i * 3)), x, y + h, z, w + 0.1, 0.12, 1.2); if (hh(i * 9) < 0.4) H.add(pick(STONE, hh(i * 2)), x + w * 0.18, y + h, z, w * 0.5, 0.65, 0.7);
      for (let k = 0; k < 2; k++) if (hh(i * 11 + k) < 0.92) O.add(pick(['#ff9c30', '#ffae42', '#ff9028'], hh(i + k)), x + (k - 0.5) * w * 0.48, y + h * 0.36, z + 0.56, 0.26, 0.34, 0.03); if (i % 3 === 0) gl.spr('#ff9a40', x, y + h * 0.55, z + 0.75, 2, 1.6, 0.3, 'win'); }
    for (let i = 0; i < 40; i++) { const x = -14 + 28 * hh(i * 1.91 + 5), z = -11 - 15 * hh(i * 4.17), y = Math.max(0, hill(x, z)); H.add('#5a4a38', x, y, z, 0.14, 0.5, 0.14); for (let k = 0; k < 5; k++) H.add(pick(['#667a48', '#58703e', '#748654'], hh(i * 3 + k)), x + 0.35 * (hh(i + k * 3) - 0.5), y + 0.4 + 0.3 * hh(i * 5 + k), z + 0.3 * (hh(i * 7 + k) - 0.5), 0.5, 0.36, 0.5); }
    // lane clutter at |x| > 1.12: jars, baskets, a bench with a blanket, stacked wood
    for (const [x, z, s] of [[-1.5, 0.12, 1.5], [-1.36, -0.12, 1.05], [2.5, 0.98, 1.3], [1.28, -1.98, 1.5], [-1.26, -1.62, 1.25], [-1.3, -2.9, 1.5], [0.98, -6.2, 1.3], [-0.3, -6.3, 1.1], [1.02, -3.6, 1.1]]) jar(V, x, 0, z, s); basket(V, 1.5, 0, -0.46, 0.11, 4); for (let i = 0; i < 4; i++) V.add(pick(STONE, hh(i * 3)), 1.48, 0, -1.4 + i * 0.2, 0.48, 0.22 - 0.004 * hh(i), 0.196, 0, 1.05); basket(V, -1.27, 0, -2.2, 0.12, 5); basket(V, -1.02, 0, -3.4, 0.1, 4);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) V.add(pick(WOOD, hh(i + r * 5)), 1.34, r * 0.09, -2.5 + i * 0.1 + r * 0.05, 0.22, 0.085, 0.09);
    // washing line high across the lane
    const sag = (x) => 2.02 - 0.2 * Math.sin(Math.PI * (x + 1.4) / 2.8); for (let i = 0; i < 26; i++) { const x = -1.4 + i * 0.112; V.add('#b7a380', x, sag(x), -2.9, 0.115, 0.014, 0.014); } [[-1.14, 0.26, 0.36, 1], [-0.8, 0.22, 0.28, 0], [0.84, 0.26, 0.34, 2], [1.16, 0.2, 0.26, 3]].forEach(([x, w, h, c], k) => { const n = Math.round(w / 0.05); for (let i = 0; i < n; i++) V.add(CLOTH[c][i % 2], x - w / 2 + (i + 0.5) * 0.05, sag(x) - h, -2.9 + 0.012 * Math.sin(i * 1.4 + k), 0.05, h, 0.02); });
    V.done(); O.done(); H.done(); S.late.forEach((f) => f()); gl.flat('#8fa8ff', 0, 0.012, -0.3, 2.6, 2.6, 0.12, 'moon');
    return { frame(k2, n, M, t) { const no = [].concat(M.no ?? 0), sh = clamp(M.shutter ?? 0), dim = (l) => (l.id === S.near[2].id ? 1 - 0.92 * sh : 1); S.near.forEach((w, i) => w.set(no[i] ?? 0, i === 2 ? sh : 0, t)); R.set((l) => (M.bulb ?? 1) * flick(t, l.i) * dim(l)); gl.set((l) => (l.id === 'star' ? 0.8 + 0.2 * Math.sin(t * 1.3 + l.s * 2) : flick(t, l.s) * dim(l))); swayF(S, t); } };
  }

  // ============================================================ bethDoor =======================================================
  function makeBethDoor(grp) {
    const D = BETH_DOOR, Z = D.front, out = new THREE.Group(), cutG = new THREE.Group(); grp.add(out); grp.add(cutG); const S = stage(out), { V, O, R, gl } = S, [dx0, dx1, , dt] = D.opening;
    // ---- the street side
    nightSky(out, S.T.canvasTex, gl.spr); pave(V, -3.6, 3.6, Z, 5, 0.2, 3, () => 0.95); V.add('#6b6250', 0, -0.34, 2, 30, 0.2, 5.6);
    const W1 = [-0.96, -0.6, 0.72, 1.18], W2 = [0.6, 0.96, 0.72, 1.18];
    wall(V, 'x', Z, 1, -3.4, 3.4, 2.2, { sd: 61, dep: 0.25, bw: 0.17, bh: 0.11, holes: [[dx0, dx1, 0, dt], W1, W2] }); S.near = [nearWindow(S, Z, W1, { who: 1, sd: 62, r: 1.5 }), nearWindow(S, Z, W2, { who: 0, sd: 66, r: 1.5 })];
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) V.add(pick([STONE[2], STONE[0], STONE[4]], hh(i * 3 + s)), s * (0.4 + 0.055 + 0.02 * (i % 2)), F0 + i * (dt - F0) / 8, Z - 0.1, 0.11 + 0.04 * (i % 2), (dt - F0) / 8 - 0.005, 0.3);
    V.add(WOOD[1], 0, dt, Z - 0.1, 1.12, 0.13, 0.32); for (let i = 0; i < 7; i++) V.add(STONE[i % 3], -0.48 + i * 0.16, dt + 0.13, Z - 0.1, 0.155, 0.1, 0.3);
    for (let i = 0; i < 6; i++) V.add(pick(STONE, hh(i * 3.3)), -0.5 + i * 0.2, 0, Z + 0.2, 0.196, F0 - 0.004 * hh(i), 0.42); for (let i = 0; i < 4; i++) V.add(pick(STONE, hh(i * 5)), -0.3 + i * 0.2, 0, Z - 0.13, 0.196, F0, 0.26);
    for (let a = -3.3, i = 0; a < 3.4; a += 0.2, i++) V.add(pick(STONE, hh(i * 7)), a, 2.2, Z - 0.07, 0.195, 0.16 + 0.04 * hh(i), 0.26); for (let a = -3.2; a < 3.4; a += 0.4) V.add(WOOD[2], a, 2.02, Z + 0.07, 0.07, 0.07, 0.2);
    house(S, -1, 4.6, Z + 0.02, 2.6, 2.6, { wl: [1.6, 0.3], sd: 71 }); house(S, 1, 4.6, Z + 0.02, 2.6, 2.4, { wl: [1.9, 0.5], sd: 73 });
    // by the door: jars, a bench, a vine up the wall, sandals on the step
    jar(V, -0.66, 0, Z + 0.22, 1.5); jar(V, -0.9, 0, Z + 0.17, 1.1); jar(V, 0.78, 0, Z + 0.18, 1.2); basket(V, 1.06, 0, Z + 0.22, 0.12, 4); for (const x of [-1.5, -1.1]) V.add(STONED[0], x, 0, Z + 0.16, 0.12, 0.2, 0.22); V.add(WOOD[0], -1.3, 0.2, Z + 0.16, 0.64, 0.045, 0.24);
    for (let i = 0; i < 130; i++) { const u = i / 130, x = -1.28 + 0.2 * Math.sin(u * 7) + 0.85 * ss(0.55, 1, u) + 0.22 * (hh(i * 3.1) - 0.5), y = 0.1 + 1.98 * Math.min(1, u * 1.5) + 0.16 * (hh(i * 5.7) - 0.5); if (y > 1.26 || x < -1.1) V.add(pick(['#7f9c52', '#6c8a46', '#92ac62', '#5c7a3e'], hh(i * 7.7)), x, y, Z + 0.03 + 0.04 * hh(i), 0.07, 0.06, 0.04); }
    for (const [x, r] of [[0.46, 0.2], [0.37, -0.1]]) { V.add('#8a5a34', x, F0, Z + 0.28, 0.05, 0.018, 0.11, r); V.add('#5c3a22', x, F0 + 0.018, Z + 0.26, 0.055, 0.016, 0.02, r); }
    R.lamp(0, 0.8, Z + 0.2, 1.5, [1.5, 0.74, 0.26], 'door'); R.lamp(0, 0.3, Z + 0.8, 1.7, [1.3, 0.64, 0.22], 'door'); R.lamp(0.45, 1.75, Z + 0.5, 1.2, [0.55, 0.33, 0.16], 'sign'); R.lamp(0, 0.16, Z + 0.3, 0.9, [1.3, 0.62, 0.22], 'crack');
    gl.flat('#ffa850', 0, F0 + 0.008, Z + 0.22, 1.3, 0.5, 0.4, 'door'); gl.flat('#ff9c44', 0, 0.02, Z + 0.95, 1.5, 1.7, 0.34, 'door'); gl.spr('#ffa850', 0, 0.75, Z - 0.5, 1.5, 2.0, 0.2, 'door'); gl.spr('#ffa040', 0, 0.12, Z + 0.06, 1.3, 0.5, 0.5, 'crack');
    V.done(); O.done();
    // ---- the room behind it
    const IR = rig({ amb: [0.12, 0.085, 0.085], moon: [0.06, 0.048, 0.045], md: [0.2, 0.7, 0.7] }), I = kit(grp, IR), IO = kit(grp, null, { gain: 1.15 }), C = kit(cutG, IR), ig = glows(grp, S.T.canvasTex), B = -3.75, X = 1.6, H = 1.85, PL = ['#e4cda4', '#dac297', '#ecd8b4', '#d0b78a', '#dfc79c'], [px0, px1] = D.steps.x, [pz0, pz1] = D.steps.z, pit = (x, z) => x > px0 && z > pz0 && z < pz1;
    IR.lamp(-0.42, 1.2, -2.4, 2.7, [1.8, 1.1, 0.56], 'lamp'); IR.lamp(0.72, 1.2, -3.45, 1.7, [1.7, 0.85, 0.32], 'lamp2'); IR.lamp(0.1, 1.5, -0.6, 3.2, [0.62, 0.42, 0.28], 'fill'); IR.lamp(1.75, -0.35, -1.77, 1.0, [0.9, 0.46, 0.17], 'lamp2');
    const niche = [0.56, 0.88, 1.0, 1.34], hole = [-1.2, -0.94, 1.2, 1.52], opt = { pal: PL, dark: ['#c4ab80', '#b89f74'], bw: 0.16, bh: 0.1, jit: 0.012, foot: 0.7 };
    wall(I, 'x', B, 1, -X, X, H, { ...opt, sd: 81, holes: [niche, hole] }); wall(I, 'z', -X, 1, B, Z - 0.25, H, { ...opt, sd: 83 }); wall(I, 'z', X, -1, B, Z - 0.25, H, { ...opt, sd: 85, holes: [[pz0, pz1, 0, 1.02]] }); for (const s of [-1, 1]) wall(C, 'z', s * X, -s, Z - 0.25, -0.55, H, { ...opt, sd: 87 + s });
    for (const s of [-1, 1]) I.add('#3a2c20', s * (X + 0.14), -0.1, B - 0.14, 0.23, H + 0.2, 0.23, 0, 0.7);
    const FL = ['#b89468', '#ac885c', '#c4a074', '#a27f54'], floor = (K, z0, z1) => { const n = Math.round((z1 - z0) / 0.2), d = (z1 - z0) / n; for (let x = -X + 0.1; x < X; x += 0.2) for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * d; if (!pit(x, z)) K.add(pick(FL, hh(x * 5.3 + z * 3.1)), x, -0.12, z, 0.194, 0.2 + 0.006 * hh(x + z * 7), d - 0.006); } }; floor(I, B, pz0); floor(I, pz0, pz1); floor(I, pz1, Z - 0.25); floor(C, Z - 0.25, 1.4);
    I.add('#3a2818', 0, H + 0.03, (B + Z) / 2 - 0.12, 2 * X + 0.4, 0.05, Z - B - 0.02); for (let x = -X; x < X; x += 0.13) I.add(pick(['#b8965a', '#a8864c', '#c6a468'], hh(x * 9)), x, H, (B + Z) / 2 - 0.15, 0.125, 0.04, Z - B - 0.25); for (let z = B + 0.3; z < Z - 0.3; z += 0.62) I.add(pick(WOOD, hh(z)), 0, H - 0.12, z, 2 * X, 0.12, 0.12);
    // steps down at screen right, into an arch in the side wall: pit walls, treads, curb, a post with a rail
    for (let i = 0; i < 8; i++) { const top = F0 - 0.15 * (i + 1), x = px0 + (i + 0.5) * 0.22, e = (pz1 - pz0) / 4; for (let j = 0; j < 4; j++) I.add(pick(STONE, hh(i * 3 + j)), x, top - 0.3, pz0 + (j + 0.5) * e, 0.216, 0.3 - 0.004 * hh(i + j), e - 0.005, 0, [1.35, 1.1, 0.85, 0.62, 0.42, 0.28, 0.2, 0.15][i]); }
    for (const [z, s] of [[pz0, 1], [pz1, -1]]) wall(I, 'x', z, s, px0, px1 + 1.1, 0.0, { y0: -1.3, sd: 91 + s, bw: 0.18, bh: 0.1, m: 0.5, dep: 0.1 }); wall(I, 'x', pz0, 1, px1 + 0.12, px1 + 1.1, 1.1, { y0: 0, sd: 95, m: 0.5, dep: 0.1 }); I.add('#4a3826', px1 + 0.6, 1.02, (pz0 + pz1) / 2, 1.1, 0.1, 0.8); I.add('#2a1a10', px1 + 1.15, -1.3, (pz0 + pz1) / 2, 0.08, 2.4, 0.8);
    for (let x = px0 + 0.08; x < px1; x += 0.16) { I.add(pick(STONE, hh(x * 7)), x, 0, pz0 - 0.05, 0.155, F0 + 0.035, 0.1, 0, 1.1); I.add(pick(STONE, hh(x * 9)), x, 0, pz1 + 0.05, 0.155, F0 + 0.012, 0.1, 0, 1.1); } for (const x of [px0 + 0.04, px1 - 0.06]) I.add(WOOD[2], x, F0, pz0 - 0.05, 0.06, 0.5, 0.06); for (const y of [0.3, 0.52]) I.add(WOOD[0], (px0 + px1) / 2, F0 + y - 0.06, pz0 - 0.05, px1 - px0, 0.045, 0.04); for (let j = 0; j < 6; j++) I.add(STONE[j % 4], X - 0.02, 1.02, pz0 - 0.05 + j * 0.15, 0.12, 0.12, 0.145);
    // sleeping mats, one under every sleep mark
    const mat = (K, x, z, w, d, c, ry = 0) => { const n = Math.round(w / 0.07); for (let i = 0; i < n; i++) { const u = (i + 0.5) * 0.07 - w / 2; K.add(i === 1 || i === n - 2 ? LIN[0] : i % 4 === 0 ? LIN[1] : CLOTH[c][i % 2], x + u * Math.cos(ry), F0, z - u * Math.sin(ry), 0.069, 0.026, d, ry); } };
    D.sleep.forEach((s, i) => mat(I, s.pos[0], s.pos[2], 1.0, 0.44, i % 4, 0.05 * (hh(i * 3) - 0.5))); mat(C, -0.95, -0.95, 1.0, 0.44, 2);
    // back wall: lamp niche, small night window, shelf with jars, hanging cloths and onions, tall jars, folded blankets, a ladder to the roof
    I.add('#c9b084', 0.72, 0.98, B - 0.14, 0.36, 0.4, 0.04); IO.add('#101c44', -1.07, 1.18, B - 0.15, 0.3, 0.38, 0.02); for (const [x, y] of [[-1.13, 1.42], [-1.02, 1.34], [-1.07, 1.27]]) IO.add('#dfe6ff', x, y, B - 0.135, 0.012, 0.012, 0.01); I.add(WOOD[1], -1.07, 1.52, B + 0.01, 0.38, 0.05, 0.08); I.add(STONE[2], -1.07, 1.15, B + 0.02, 0.36, 0.05, 0.1);
    I.add(WOOD[0], -0.22, 1.12, B + 0.1, 0.9, 0.04, 0.2); for (const x of [-0.6, 0.16]) I.add(WOOD[3], x, 1.0, B + 0.05, 0.04, 0.12, 0.1); [[-0.56, 0.7], [-0.36, 0.55], [-0.18, 0.75], [0.02, 0.5], [0.16, 0.62]].forEach(([x, s], i) => jar(I, x, 1.16, B + 0.11, s, i % 2 ? ['#4a7d86', '#568a92'] : CLAY));
    I.add(WOOD[3], 1.24, 1.58, B + 0.06, 0.56, 0.03, 0.03); for (let i = 0; i < 10; i++) I.add(i < 5 ? CLOTH[0][i % 2] : CLOTH[1][i % 2], 1.02 + i * 0.048, 1.08 + (i < 5 ? 0 : 0.14), B + 0.07 + 0.01 * Math.sin(i * 1.5), 0.048, i < 5 ? 0.5 : 0.36, 0.02); for (let h = 0; h < 3; h++) for (let i = 0; i < 5; i++) I.add(pick(['#c98a4a', '#e0b070', '#b87a3e'], hh(i + h * 5)), 0.36 + h * 0.07 + 0.02 * (i % 2), 1.36 + i * 0.05, B + 0.05, 0.05, 0.05, 0.05);
    jar(I, 1.44, F0, -2.36, 1.7); jar(I, -1.44, F0, -2.02, 1.5); jar(I, -1.46, F0, B + 0.2, 1.8); for (let i = 0; i < 5; i++) I.add(CLOTH[i % 4][i % 2], -1.47, F0 + i * 0.06, -2.62, 0.2, 0.058, 0.34); for (const z of [-3.1, -2.84]) I.add(WOOD[2], -X + 0.04, F0, z, 0.04, 1.7, 0.04); for (let i = 0; i < 6; i++) I.add(WOOD[0], -X + 0.04, F0 + 0.2 + i * 0.25, -2.97, 0.035, 0.035, 0.26);
    // a hanging clay lamp and the niche lamp
    const lampAt = (x, y, z) => { for (const [r, h, yy] of [[0.04, 0.016, 0], [0.06, 0.022, 0.016], [0.05, 0.012, 0.038]]) I.add(CLAY[1], x, y + yy, z, r * 2, h, r * 1.6, 0, 1.2); IO.add('#ffdf98', x - 0.03, y + 0.05, z, 0.024, 0.03, 0.02); IO.add('#fff2c8', x - 0.03, y + 0.075, z, 0.014, 0.028, 0.012); }; lampAt(-0.42, 1.36, -2.4); for (const s of [-1, 1]) I.add('#8a6a44', -0.42 + s * 0.05, 1.4, -2.4, 0.01, 0.35, 0.01); lampAt(0.72, 1.0, B - 0.02);
    ig.spr('#ffa84c', -0.45, 1.43, -2.36, 1.1, 1.1, 0.6, 'lamp'); ig.spr('#ff9c40', 0.7, 1.08, B + 0.08, 1.0, 0.9, 0.6, 'lamp'); ig.spr('#ff9a48', -0.3, 0.9, B + 0.1, 3.4, 2.2, 0.1, 'lamp'); ig.spr('#ff9c48', 1.72, -0.2, -1.77, 0.8, 0.9, 0.28, 'lamp'); for (const s of D.sleep) ig.flat('#1c0f08', s.pos[0], F0 + 0.032, s.pos[2], 1.25, 0.6, 0.5, 'sh', false);
    I.done(); IO.done(); C.done();
    // ---- the leaf: hinge at screen left, swings inward
    const leaf = new THREE.Group(), LK = kit(leaf, R, { base: 0 }); out.add(leaf); leaf.position.set(dx0 + 0.02, G + F0, Z - 0.17); const lw = dx1 - dx0 - 0.04, lh = dt - F0 - 0.025; for (let i = 0; i < 6; i++) LK.add(pick(WOOD, hh(i * 3.7)), (i + 0.5) * lw / 6, 0.018, 0, lw / 6 - 0.006, lh - 0.012, 0.05, 0, 1.15); for (const y of [0.2, 0.98]) { LK.add(WOOD[3], lw / 2, y, 0.03, lw - 0.06, 0.09, 0.03); for (const x of [0.1, 0.35, 0.6]) LK.add('#5a4a40', x, y + 0.03, 0.05, 0.03, 0.03, 0.015); } LK.add('#54463c', lw - 0.1, 0.55, 0.045, 0.04, 0.12, 0.05); LK.done();
    const crack = kit(out, null, { gain: 1.25 }); crack.add('#ffce7c', 0, F0, Z - 0.21, dx1 - dx0, dt - F0, 0.012); crack.done();
    return { frame(k2, n, M, t) {
      const key = clamp(M.key ?? 0), cut = (M.cut ?? (key > 0.5 ? 1 : 0)) > 0.5, d = clamp(M.door ?? (key > 0.5 ? 1 : 0)), op = ss(0, 0.8, d), b = M.bulb ?? 1; out.visible = !cut; cutG.visible = cut;
      leaf.rotation.y = d * 105 * Math.PI / 180; leaf.updateMatrix(); LK.uM.value.copy(leaf.matrix); crack.mesh.visible = d < 0.02;
      R.set((l) => b * flick(t, l.i) * (l.id === 'door' ? op : l.id === 'crack' ? 1 - op : 1)); gl.set((l) => (l.id === 'door' ? op * flick(t, 1) : l.id === 'crack' ? 1 - op : l.id === 'star' ? 0.8 + 0.2 * Math.sin(t * 1.3 + l.s * 2) : flick(t, l.s))); swayF(S, t); S.near.forEach((w) => w.set(0, 0, t));
      IR.set((l) => b * flick(t, l.i + 3) * (l.id === 'fill' ? lerp(0.6, 1, key) : 1)); ig.set((l) => (l.id === 'sh' ? 1 : b * flick(t, l.s)));
    } };
  }

  // ============================================================ bethLower ======================================================
  function makeBethLower(grp) {
    const T = tools(grp), L = BETH_LOWER, R = rig({ amb: [0.062, 0.056, 0.085], moon: [0.03, 0.03, 0.045], md: [0.3, 0.7, 0.6] }), V = kit(grp, R), O = kit(grp, null, { gain: 1.2 }), gl = glows(grp, T.canvasTex), X = L.x, B = L.back, H = 2.25, ROCK = ['#b59c7c', '#a88f70', '#c2aa88', '#9a8264', '#ae9676'], RD = ['#8a7458', '#7d684e', '#96805f'];
    const [lx, ly, lz] = [L.lamp[0], L.lamp[1] - G, L.lamp[2]], dx = L.door[0], LH = 0.8, dw = 0.62, dh = 1.02;
    R.lamp(lx, ly - 0.1, lz + 0.25, 2.5, [1.7, 0.92, 0.4], 'lamp'); R.lamp(0.15, 0.95, 0.75, 1.9, [1.2, 0.74, 0.38], 'key'); R.lamp(dx, LH + 0.06, B + 0.2, 1.25, [2.6, 1.5, 0.66], 'door'); R.lamp(dx + 0.35, LH + 0.1, B + 0.7, 2.1, [0.9, 0.5, 0.2], 'door'); R.lamp(0, 0.5, 0.1, 0.9, [0.75, 0.46, 0.2], 'key'); R.lamp(-1.5, 0.9, 0.3, 1.7, [0.16, 0.22, 0.5], 'cool'); R.lamp(1.55, 0.7, -1.9, 1.5, [0.14, 0.19, 0.44], 'cool');
    // ---- rough stone shell: uneven courses; earth floor; reed ceiling on low beams
    const rock = { pal: ROCK, dark: RD, jit: 0.075, foot: 0.62 }; wall(V, 'x', B, 1, -X, X, H, { ...rock, m: 0.8, sd: 101, bw: 0.24, bh: 0.15, holes: [[dx - dw / 2, dx + dw / 2, LH, LH + dh]] }); for (const s of [-1, 1]) wall(V, 'z', s * X, -s, B, 3.4, H, { ...rock, sd: 103 + s, bw: 0.26, bh: 0.16 });
    for (let x = -X + 0.1; x < X; x += 0.2) for (let z = B + 0.1; z < 3.4; z += 0.2) { const j = hh(x * 5.3 + z * 3.1); V.add(pick(['#94744e', '#886946', '#a08058', '#7c5f3e'], j), x, -0.2, z, 0.2, 0.2 + 0.016 * (hh(j * 55) - 0.5), 0.2, 0, 0.9 + 0.2 * hh(j * 31)); }
    V.add('#2c1e12', 0, H + 0.1, 0.4, 2 * X + 0.4, 0.06, 6.2); for (let x = -X; x < X; x += 0.16) V.add(pick(['#8f7040', '#7f6236', '#a0804c'], hh(x * 9)), x, H + 0.06, 0.4, 0.15, 0.04, 5.8); for (const z of [-1.75, -0.95, -0.1, 0.8]) for (let i = 0; i < 8; i++) V.add(pick(WOOD, hh(i + z * 7)), -X + (i + 0.5) * X / 4, H - 0.13 + 0.008 * hh(i * 3 + z), z, X / 4 + 0.01, 0.15, 0.15);
    for (const [x, z] of [[-1.28, -0.95], [1.22, -0.95]]) { for (let i = 0; i < 9; i++) V.add(pick(WOOD, hh(i * 3 + x)), x, i * 0.24, z, 0.13 + 0.012 * hh(i), 0.238, 0.13 + 0.012 * hh(i * 5)); for (let i = 0; i < 4; i++) V.add(WOOD[i % 2], x - Math.sign(x) * (0.08 + i * 0.07), H - 0.46 + i * 0.075, z, 0.1, 0.1, 0.09); V.add('#c9b088', x, 1.0, z, 0.155, 0.05, 0.155); }
    for (const s of [-1, 1]) V.add('#3a2c20', s * (X + 0.2), -0.1, B - 0.2, 0.28, H + 0.3, 0.28, 0, 0.7);
    // ---- steps up the back wall to the closed door; landing on solid stone
    const n = L.steps.n, [sx0, sx1] = L.steps.x, zc = (L.steps.z[0] + L.steps.z[1]) / 2, sd = L.steps.z[1] - L.steps.z[0], rw = (sx1 - sx0) / n, block = (x0, x1, top) => { for (let y = 0, r = 0; y < top - 0.001; r++) { const h = Math.min(0.16, top - y); for (let x = x0, i = 0; x < x1 - 0.001; i++) { let w = 0.15 + 0.1 * hh(i * 3.1 + r * 7 + x0); if (x1 - x - w < 0.08) w = x1 - x; const last = y + h > top - 0.02; V.add(pick(last ? ['#dcc6a0', '#d2ba92'] : ROCK, hh(i * 5 + r * 3.7 + x0)), x + w / 2, y, zc + (last ? 0.012 : 0.015 * (hh(i + r * 9) - 0.5)), w - 0.006, h - 0.005, sd, 0, last ? 1.35 : 0.8); x += w; } y += h; } };
    const tread = (i) => LH - (i + 1) * LH / (n + 1); block(dx - 0.5, sx0, LH); for (let i = 0; i < n; i++) block(sx0 + i * rw, sx0 + (i + 1) * rw, tread(i));
    const put = plane('x', B, 1); for (let i = 0; i < 6; i++) put(V, pick(WOOD, hh(i * 3.3)), dx + (i - 2.5) * dw / 6, LH + 0.034, -0.06, dw / 6 - 0.007, dh - 0.04, 0.05, 1.1); for (const y of [0.2, 0.74]) put(V, WOOD[3], dx, LH + y, -0.025, dw - 0.06, 0.08, 0.03); put(V, '#54463c', dx + 0.2, LH + 0.48, -0.02, 0.04, 0.1, 0.05);
    put(O, '#ffdc98', dx, LH, -0.1, dw, dh, 0.02); put(O, '#ffe6ac', dx, LH + 0.002, -0.03, dw - 0.01, 0.03, 0.06); put(V, WOOD[1], dx, LH + dh, 0.02, dw + 0.3, 0.12, 0.16); for (const s of [-1, 1]) put(V, WOOD[0], dx + s * (dw / 2 + 0.045), LH, 0.02, 0.09, dh, 0.12);
    gl.spr('#ffb45c', dx, LH + 0.02, B + 0.1, 1.5, 0.42, 0.95, 'door'); gl.spr('#ffa348', dx, LH + 0.1, B + 0.12, 2.1, 1.3, 0.34, 'door'); gl.flat('#ffbc68', dx + 0.05, LH + 0.016, zc + 0.02, 1.15, 0.62, 0.85, 'door'); for (let i = 0; i < 3; i++) gl.flat('#ffae58', sx0 + (i + 0.5) * rw, tread(i) + 0.016, zc, rw * 1.7, 0.6, 0.5 - 0.14 * i, 'door');
    // ---- straw: a deep golden bed round the trough, thinning to the walls; loose stalks at every angle
    for (let i = 0; i < 6800; i++) { const a = hh(i * 1.37) * 6.283, r = 2.2 * Math.sqrt(hh(i * 2.71)), x = Math.sin(a) * r * 0.95, z = 0.1 + Math.cos(a) * r * 1.2; if (Math.abs(x) > X - 0.05 || z < B + 0.6) continue; const d = Math.exp(-((r / 1.25) ** 2)); if (hh(i * 5.1) > 0.42 + 0.8 * d) continue; V.add(pick(STRAW, hh(i * 7.7)), x, 0.004 + 0.045 * d * hh(i * 3.3), z, 0.07 + 0.09 * hh(i * 4.1), 0.008, 0.0085, hh(i * 9.1) * 3.14, 0.85 + 0.3 * hh(i)); }
    const heap = (x, z, r, h, sd2) => { for (let i = 0; i < 260; i++) { const a = hh(i * 1.9 + sd2) * 6.283, q = Math.sqrt(hh(i * 3.7 + sd2)), hy = h * (1 - q * q); V.add(pick(STRAW, hh(i * 5.3 + sd2)), x + Math.sin(a) * q * r, Math.max(0, hy - 0.08 - 0.05 * hh(i)), z + Math.cos(a) * q * r * 0.8, 0.16 + 0.08 * hh(i * 7), 0.07, 0.05, hh(i * 9 + sd2) * 3.14, 0.85 + 0.3 * hh(i * 2.1)); } }; heap(1.5, -1.75, 0.5, 0.62, 3); heap(-1.6, -1.5, 0.42, 0.4, 7); heap(1.65, 0.9, 0.4, 0.34, 11);
    const bale = (x, y, z, ry) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) V.add(pick(STRAW, hh(i * 3 + j * 7 + x * 5)), x + (i - 2) * 0.09 * Math.cos(ry), y + j * 0.065, z - (i - 2) * 0.09 * Math.sin(ry), 0.092, 0.064, 0.26 + 0.02 * hh(i + j), ry); for (const o of [-0.13, 0.13]) V.add('#8a6a3c', x + o * Math.cos(ry), y - 0.002, z - o * Math.sin(ry), 0.022, 0.268, 0.29, ry); }; bale(-1.5, 0, 0.75, 0.3); bale(-1.48, 0.27, 0.78, 0.1); bale(-1.62, 0, 0.35, 0.2);
    // ---- working clutter: water jars, a bucket, hay rack, yoke and rope, a folded blanket on the bottom step
    jar(V, -1.5, 0, -2.1, 2.0); jar(V, -1.2, 0, -2.2, 1.4); jar(V, 1.15, 0, -2.2, 1.6); jar(V, 1.42, 0, -2.28, 1.1); basket(V, -1.15, 0, -1.6, 0.13, 5); for (let i = 0; i < 10; i++) { const a = i * 0.628; V.add(WOOD[i % 3], 1.3 + Math.sin(a) * 0.1, 0, -0.4 + Math.cos(a) * 0.1, 0.07, 0.2, 0.07); } V.add('#5f87a4', 1.3, 0.14, -0.4, 0.17, 0.02, 0.17);
    for (let i = 0; i < 7; i++) V.add(WOOD[i % 2], X - 0.14, 0.75, -1.5 + i * 0.16, 0.04, 0.42, 0.04); for (const y of [0.74, 1.16]) V.add(WOOD[3], X - 0.14, y, -1.02, 0.06, 0.05, 1.1); for (let i = 0; i < 50; i++) V.add(pick(STRAW, hh(i)), X - 0.1 - 0.08 * hh(i * 3), 0.8 + 0.4 * hh(i * 5), -1.5 + hh(i * 7), 0.03, 0.03, 0.16, 0.6 * (hh(i * 9) - 0.5));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; V.add('#c9a468', 0.62 + Math.sin(a) * 0.11, 1.3 + Math.cos(a) * 0.15, B + 0.05, 0.045, 0.045, 0.04); } V.add(WOOD[3], 0.62, 1.44, B + 0.05, 0.04, 0.04, 0.12); V.add(WOOD[2], 1.12, 1.34, B + 0.07, 0.62, 0.07, 0.07); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) V.add(WOOD[1], 1.12 + s * (0.12 + (i > 1 ? 0.02 : 0)), 1.28 - i * 0.055, B + 0.07, 0.03, 0.06, 0.03); V.add(CLOTH[0][0], sx1 - 0.1, tread(n - 1) + 0.002, zc + 0.1, 0.17, 0.05, 0.2); V.add(LIN[0], sx1 - 0.1, tread(n - 1) + 0.052, zc + 0.1, 0.16, 0.035, 0.19);
    // ---- the lamp: clay, on two cords from a beam
    for (const [r, h, y] of [[0.04, 0.018, 0], [0.066, 0.024, 0.018], [0.055, 0.012, 0.042]]) V.add(CLAY[1], lx, ly - 0.06 + y, lz, r * 2, h, r * 1.7, 0, 1.3); for (const s of [-1, 1]) V.add('#8a6a44', lx + s * 0.055, ly - 0.01, lz, 0.01, H - ly - 0.1, 0.01); O.add('#ffdc90', lx - 0.02, ly - 0.004, lz, 0.028, 0.034, 0.024); O.add('#fff3cc', lx - 0.02, ly + 0.026, lz, 0.016, 0.034, 0.014);
    gl.spr('#ffac50', lx - 0.02, ly + 0.03, lz + 0.03, 1.1, 1.1, 0.8, 'lamp'); gl.spr('#ff9440', lx, ly - 0.1, lz + 0.1, 2.6, 2.4, 0.16, 'lamp'); gl.flat('#ffb050', 0.05, 0.014, 0.12, 2.5, 1.9, 0.22, 'key'); gl.flat('#140a06', 0, 0.02, 0.02, 1.0, 0.62, 0.7, 'sh', false);
    // dust in the lamplight
    const NM = 34, mm = new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.6, fog: false, depthWrite: false }), mo = new THREE.InstancedMesh(geo, mm, NM), M4 = new THREE.Matrix4(); mo.frustumCulled = false; grp.add(mo); V.done(); O.done();
    return { frame(k2, nn, M, t) {
      const g = clamp(M.glow ?? M.key ?? 0), b = M.bulb ?? 1, dl = lerp(0.72, 1.45, g), w = (l) => (l.id === 'lamp' ? b * flick(t, l.i ?? l.s) : l.id === 'key' ? b * (0.97 + 0.03 * Math.sin(t * 1.9)) : l.id === 'door' ? dl * (0.98 + 0.02 * Math.sin(t * 1.1 + 1)) : 1);
      R.set(w); gl.set(w); for (let i = 0; i < NM; i++) { const s = 0.004 + 0.005 * hh(i * 3.1), p = hh(i * 2.9) + t * 0.012 * (0.5 + hh(i)), u = p - Math.floor(p), q = s * Math.sin(Math.PI * u); M4.makeScale(q, q, q); M4.setPosition(-0.8 + 1.8 * hh(i * 1.7) + 0.05 * Math.sin(t * 0.4 + i), G + 0.25 + 1.2 * u, -1.5 + 1.9 * hh(i * 4.3) + 0.04 * Math.sin(t * 0.3 + i * 2)); mo.setMatrixAt(i, M4); } mo.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeBethStreet, makeBethDoor, makeBethLower };
}
