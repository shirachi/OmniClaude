// @reel stone-broke-pieces
// set-dhiban-rooms.js: the 1860s consulate study in Jerusalem at night (spot jeruStudy) and the plain museum hall (spot louvreHall). Proof: reels/_sbp_rooms.
//
// HOW TO USE (perf file)
//   import { STUDY, LOUVRE, studyMood, DHIBAN_ROOM_MOODS as RM } from '../../../library/assets/voxel-chibi/set-dhiban-rooms.js';
//   export const SET = 'fjallbacka', SPOT = 'jeruStudy' | 'louvreHall';
//   export const mood = () => RM.studyLamp;  or  RM.studyDark;  or  (f) => studyMood(ss(0, 30, f), gold)   (k 0 = lamp, 1 = dark; moodMix drops the keys)
//   export const mood = (f) => ({ ...RM.louvre, spot: 1 });
//   cam = () => STUDY.cams.two | desk | reveal;  LOUVRE.cams.brag | pair.   Orbit: orbit(C.at, { ...C, az: C.az + 6 }), az -15..15.
// MOOD KEYS  study: low 0..1 (lamp turned down, room falls to near black), gold 0..1 (soft gold light and motes rising from the page area).
//   hall: spot 0..1 (light on the plinth: beam, pool, stone-back niche).
// MARKS (ground y -0.8). STUDY.desk = { top, lamp (base of the oil lamp, drawn by the set), page { pos, w, d }, roll (roll centre) }. STUDY.stone = base of the floating stone.
//   STUDY.scholar / helper = the two-shot ground marks (in front of the desk); STUDY.behind = the man at the desk.
//   LOUVRE.plinth = top centre of the plinth (stone base). LOUVRE.stand = openBible(K, { tag: null }).set(LOUVRE.stand): sloped reading stand, pages to the lens.
//   LOUVRE.mesha = in front of the plinth (brag). LOUVRE.between = between stone and Bible (pair).
// Light: every block is lit by virtual lamps in the shader, so hour and other sets don't matter. Pure function of (mood, t). No text in either room.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
export const GROUND = -0.8;
const G = GROUND;
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
export const STUDY = {
  back: -1.3, top: 0.42,
  desk: { top: G + 0.42, lamp: [-0.44, G + 0.42, 0.0], page: { pos: [0.02, G + 0.422, 0.14], w: 0.74, d: 0.36 }, roll: [0.46, G + 0.455, 0.22] },
  stone: [0, G + 0.56, 0.05], behind: [0, G, -0.36], scholar: [-0.28, G, 0.62], helper: [0.36, G, 0.62],
  cams: { two: cam0([0, G, 0.55], -10, 3.25, 1.2, 0.56, 38), desk: cam0([0, G, 0], 0, 2.7, 1.55, 0.49, 36), reveal: cam0([0, G, 0.05], 0, 3.4, 1.12, 0.69, 38) },
};
export const LOUVRE = {
  back: -1.9, plinth: [0, G + 0.3, -0.12],
  stand: { pos: [0.92, G + 0.55, 0.1], rx: 0.92, ry: 0, s: 0.74 },
  mesha: [0, G, 0.42], between: [0.45, G, 0.28],
  cams: { brag: cam0([0, G, 0.1], 0, 3.35, 0.92, 0.52, 38), pair: cam0([0.41, G, 0.05], 0, 4.5, 1.05, 0.64, 38) },
};
const SPOT = (room) => ({ at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-25, 25], room });
export const JERU_STUDY_SPOT = SPOT('jeruStudy'), LOUVRE_HALL_SPOT = SPOT('louvreHall');
const base = { gain: '#fff4e4', lift: '#040302', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#fff4e4', fjExposure: 1.0, card: [1.0, 0.91, 0.78], fog: '#120b06' };
const LAMP = { ...base, low: 0, gold: 0 }, DARK = { ...base, vig: 0.46, lift: '#010103', card: [0.6, 0.49, 0.4], low: 1, gold: 0 };
export const DHIBAN_ROOM_MOODS = { studyLamp: LAMP, studyDark: DARK, louvre: { ...base, vig: 0.28, card: [1.0, 0.95, 0.86], fog: '#e8d8bc', spot: 1 } };
/** any point between the lamp-lit study (k 0) and the dark one (k 1), with the gold light (0..1) warming the card */
export function studyMood(k = 0, gold = 0) {
  const q = Math.min(1, Math.max(0, k)), g = Math.min(1, Math.max(0, gold)), mix = (a, b) => a + (b - a) * q;
  return { ...LAMP, vig: mix(LAMP.vig, DARK.vig), card: LAMP.card.map((v, i) => Math.min(1, mix(v, DARK.card[i]) + g * q * [0.3, 0.24, 0.1][i])), low: q, gold: g };
}

export function dhibanRoomSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), FLAT = -Math.PI / 2;
  // ---- virtual light rig, voxel kit, glow cards, block walls (after set-hezmuseum.js)
  function rig(amb) {
    const L = [], u = { uAmb: { value: new THREE.Vector3(...amb) }, uL: { value: [] }, uC: { value: [] } };
    return { u, L, amb, lamp(x, y, z, r, c, id = null) { L.push({ c, id, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(new THREE.Vector3(...c)); }, set(fn, a = 1) { u.uAmb.value.set(...amb).multiplyScalar(a); for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
  }
  function litMaterial(R) {
    const n = R.L.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, R.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmb; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.82 + 0.3 * N.y + 0.12 * N.z);
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
 diffuseColor.rgb *= li;`); };
    m.customProgramCacheKey = () => `dhibanRoom${n}`; return m;
  }
  /** add(tone, x, y0, z, w, h, d, ry, brightness, rz): x z centre, y0 bottom. R null = self-lit blocks */
  function kit(grp, R) {
    const A = [];
    return { add(t, x, y0, z, w, h, d, ry = 0, m = 1, rz = 0) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, rz]); },
      done() {
        const im = new THREE.InstancedMesh(geo, R ? litMaterial(R) : new THREE.MeshBasicMaterial({ fog: false }), A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
        A.forEach(([t, x, y, z, w, h, d, ry, m, rz], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, ry, rz, 'YXZ')), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); }); im.frustumCulled = false; grp.add(im); return im;
      } };
  }
  const textures = (canvasTex) => ({
    round: canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }),
    beam: canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < h; y++) { const k = y / h, hw = w * (0.08 + 0.4 * k), a = 0.9 * (1 - 0.7 * k) * Math.min(1, (1 - k) * 4, k * 8), g = c.createLinearGradient(w / 2 - hw, 0, w / 2 + hw, 0); for (const [p, q] of [[0, 0], [0.3, 0.55], [0.5, 1], [0.7, 0.55], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a * q})`); c.fillStyle = g; c.fillRect(w / 2 - hw, y, 2 * hw, 1); } }) });
  /** soft glow cards; spr = faces the lens, card = fixed plane (rx = FLAT turns it flat); add false = a soft dark patch */
  function glows(grp) {
    const L = [], keep = (m, o, id) => { grp.add(m); L.push({ m, o, id }); return m; }, mat = (map, hex, o, add) => ({ map, color: hex, opacity: o, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    return {
      spr(map, hex, x, y, z, w, h, o, id) { const m = new THREE.Sprite(new THREE.SpriteMaterial(mat(map, hex, o, true))); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = -1; return keep(m, o, id); },   // drawn before the character cards, so a glow never washes over a face
      card(map, hex, x, y, z, w, h, o, id, { rx = 0, add = true, order = -1 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ ...mat(map, hex, o, add), side: THREE.DoubleSide })); m.rotation.x = rx; m.position.set(x, G + y, z); m.renderOrder = order; return keep(m, o, id); },
      set(fn) { for (const l of L) { const k = fn(l); l.m.visible = k > 0.003; l.m.material.opacity = l.o * k; } } };
  }
  /** blocks in running bond: ax 'x' = wall along x facing +z, ax 'z' = along z facing f * x; a dark backing closes the joints.
   *  cut(yLo, yHi) -> [u0, u1] = an opening to leave out of that course */
  function wall(K, ax, at, f, u0, u1, y0, y1, pal, { bw = 0.26, bh = 0.13, jit = 0.02, m = 1, sd = 0, gap = 0.006, cut = null, depth = 0.12 } = {}) {
    const put = (t, u, y, o, w, h, d, q) => (ax === 'x' ? K.add(t, u, y, at + o, w, h, d, 0, q) : K.add(t, at + f * o, y, u, d, h, w, 0, q)), n = Math.round((y1 - y0) / bh), b = (y1 - y0) / n;
    for (let r = 0; r < n; r++) {
      const hole = cut?.(y0 + r * b, y0 + (r + 1) * b), runs = hole ? [[u0, hole[0]], [hole[1], u1]] : [[u0, u1]];
      for (const [a0, a1] of runs) {
        put(pal[0], (a0 + a1) / 2, y0 + r * b, -0.13, a1 - a0, b, 0.05, m * 0.6);
        for (let a = u0 - (r % 2) * bw / 2; a < u1 - 1e-4; a += bw) { const s = Math.max(a, a0), e = Math.min(a + bw, a1); if (e - s < 0.015) continue; const q = hh(sd + r * 7.3 + a * 3.1); put(pick(pal, q), (s + e) / 2, y0 + r * b, -depth / 2 + jit * (hh(q * 91 + r) - 0.5), e - s - gap, b - gap, depth, m * (0.93 + 0.14 * hh(q * 37))); }
      }
    }
  }
  /** voussoirs round a half ellipse (centre cx, cy; radii rx, ry), h = radial thickness */
  function arch(K, cx, cy, z, rx, ry, h, d, pal, n, { sd = 0, m = 1 } = {}) {
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI, dx = -Math.sin(a) * rx, dy = Math.cos(a) * ry, len = Math.hypot(dx, dy) * Math.PI / n + h * 0.12, q = hh(sd + i * 5.3);
      K.add(pick(pal, q), cx + Math.cos(a) * (rx + h / 2), cy + Math.sin(a) * (ry + h / 2) - h / 2, z + 0.012 * (q - 0.5), len - 0.006, h, d, 0, m * (0.94 + 0.12 * hh(q * 17)), Math.atan2(dy, dx) + Math.PI); }
  }
  const pot = (K, x, y, z, s, C, m = 1) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.072, 0.045], [0.045, 0.05], [0.062, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s, 0, m); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s * 0.99, r * 2 * s, 0, m); return yy + h * s; }, y);
  function motes(grp, n, color, [x0, x1, y0, y1, z0, z1], { speed = 0.014, size = 0.004, blend = THREE.NormalBlending } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, fog: false, depthWrite: false, blending: blend }), im = new THREE.InstancedMesh(geo, mat, n), M = new THREE.Matrix4(); im.frustumCulled = false; grp.add(im);
    return (t, k = 1) => { im.visible = k > 0.003; mat.opacity = 0.6 * k; for (let i = 0; i < n; i++) { const p = hh(i * 2.9) + t * speed * (0.5 + hh(i)), u = p - Math.floor(p), q = (size + size * 1.2 * hh(i * 3.1)) * Math.sin(Math.PI * u); M.makeScale(q, q, q); M.setPosition(x0 + (x1 - x0) * hh(i * 1.7) + 0.035 * Math.sin(t * 0.7 + i), G + y0 + (y1 - y0) * u, z0 + (z1 - z0) * hh(i * 4.3) + 0.03 * Math.sin(t * 0.5 + i * 2)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; };
  }

  // ======================================================================== the Jerusalem study
  function makeJeruStudy(grp) {
    const T = tools(grp), B = STUDY.back, X = 2.2, tx = textures(T.canvasTex);
    const R = rig([0.3, 0.25, 0.26]);
    R.lamp(-0.44, 0.78, 0.14, 2.0, [2.5, 1.55, 0.7], 'lamp');       // the oil lamp on desk and man
    R.lamp(-0.62, 1.1, -0.72, 1.9, [2.0, 1.3, 0.62], 'wall');       // its pool on the wall and shelves
    R.lamp(0.5, 1.35, 1.6, 3.0, [0.8, 0.62, 0.42], 'fill');         // warm room fill from the lens side
    R.lamp(0.42, 1.35, -0.95, 1.25, [0.5, 0.8, 1.6], 'moon');       // night light on the window stones
    R.lamp(0.02, 0.72, 0.16, 1.9, [1.9, 1.25, 0.34], 'gold');       // light rising from the page
    const V = kit(grp, R), O = kit(grp, null), gl = glows(grp);
    const LIME = ['#d9c39a', '#cfb78d', '#e2cfa8', '#c6ad83', '#d5bd92'], TRIM = ['#e8d7b2', '#ddc9a0', '#d3bc92'], WOOD = ['#6b3f24', '#5d3620', '#7a4a2b', '#52301c'], DARKW = ['#3a2216', '#432819', '#321d12'];
    const BOOK = ['#8e3b2e', '#2f5a52', '#a9772f', '#44507a', '#6e2f3c', '#7a5a35', '#35603a'], PAPER = ['#efe2c2', '#e6d6b2', '#f4e9cc'], CLAY = ['#b8683c', '#c4774a', '#a85c34'], GLAZE = ['#3f7f8c', '#4a8d99', '#356e7a'], BRASS = ['#c99b45', '#b98b3a', '#e0b35c'];
    // floor: worn stone flags, then a knotted rug in blocks
    for (let i = -8; i <= 8; i++) for (let j = -5; j <= 11; j++) { const x = i * 0.28 + (j % 2) * 0.09, z = j * 0.28; V.add(pick(['#9c8766', '#8f7a5b', '#a69170', '#877254'], hh(i * 3.1 + j * 7.7)), x, -0.1, z, 0.272, 0.1 + 0.004 * hh(i + j * 3), 0.272); }
    V.add('#3c2f22', 0, -0.2, 0.8, 5.2, 0.08, 5.0);
    for (let i = 0; i < 26; i++) for (let j = 0; j < 18; j++) { const x = -1.0 + i * 0.08, z = -0.28 + j * 0.08, e = Math.min(i, 25 - i, j, 17 - j), c = e < 1 ? '#c9a672' : e < 3 ? '#2f3a5e' : (Math.abs(i - 12.5) + Math.abs(j - 8.5)) % 6 < 2 ? '#c99a5a' : '#8a2f2a'; V.add(c, x, 0.0, z, 0.077, 0.012, 0.077, 0, 0.88 + 0.2 * hh(i * 5.3 + j * 2.7)); }
    for (let i = 0; i < 26; i += 2) for (const z of [-0.34, 1.14]) V.add('#d9c394', -1.0 + i * 0.08, 0.0, z, 0.03, 0.008, 0.07);
    // back wall round the arched window
    const wx = 0.36, hw = 0.33, sill = 0.86, spring = 1.38, rise = 0.36, half = (y) => (y < sill || y > spring + rise ? 0 : y <= spring ? hw : hw * Math.sqrt(Math.max(0, 1 - ((y - spring) / rise) ** 2)));
    wall(V, 'x', B, 1, -X, X, 0, 2.86, LIME, { sd: 3, bh: 0.13, cut: (a, b) => { const q = half((a + b) / 2); return q > 0.02 ? [wx - q, wx + q] : null; } });
    arch(V, wx, spring, B + 0.005, hw - 0.01, rise - 0.01, 0.12, 0.13, TRIM, 13, { sd: 7, m: 1.04 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) V.add(TRIM[i % 3], wx + s * (hw + 0.05 - (i % 2) * 0.01), sill + i * (spring - sill) / 4, B + 0.005, 0.12 - (i % 2) * 0.02, (spring - sill) / 4 - 0.006, 0.13);
    V.add(TRIM[0], wx, sill - 0.09, B + 0.04, 2 * hw + 0.3, 0.09, 0.2);
    for (const s of [-1, 1]) V.add(TRIM[2], wx + s * (hw - 0.012), sill, B - 0.14, 0.03, spring - sill, 0.2, 0, 0.8); V.add(TRIM[2], wx, sill - 0.03, B - 0.14, 2 * hw, 0.035, 0.2);
    // wooden frame: two shutters' glazing bars, thirds (never a cross)
    for (const k of [-1, 1]) V.add(DARKW[0], wx + k * hw / 3, sill, B - 0.13, 0.018, spring - sill + rise * 0.9, 0.02); V.add(DARKW[1], wx, sill, B - 0.12, 2 * hw, 0.03, 0.035);
    // the vault: a big stone arch springing from the side piers, a second one in front, and the barrel above
    arch(V, 0, 1.28, B + 0.07, 1.14, 0.82, 0.19, 0.16, TRIM, 23, { sd: 11, m: 0.98 });
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) V.add(pick(TRIM, hh(i * 3 + s)), s * 1.25, i * 0.16, B + 0.08, 0.21, 0.154, 0.18, 0, 0.98); V.add(TRIM[0], s * 1.25, 1.24, B + 0.1, 0.27, 0.07, 0.23); }
    for (let k = 1; k <= 4; k++) arch(V, 0, 1.28, B + 0.07 + k * 0.17, 1.38, 1.0 - k * 0.012, 0.2, 0.165, LIME, 25, { sd: 20 + k, m: 0.62 - k * 0.07 });
    for (const s of [-1, 1]) wall(V, 'z', s * 1.6, -s, B, 3.2, 0, 2.6, LIME, { sd: 41 + s, m: 0.85 });
    // night outside: blocky sky, then flat roofs and domes in voxels with a few lit windows (self-lit)
    const sky = T.canvasTex(48, 64, (c, w, h) => { for (let y = 0; y < h; y++) { const k = clamp(y / (h * 0.75)); c.fillStyle = `rgb(${14 + 34 * k | 0},${24 + 62 * k | 0},${66 + 94 * k | 0})`; c.fillRect(0, y, w, 1); } for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(235,240,255,${0.35 + 0.6 * hh(i * 3)})`; c.fillRect(hh(i) * w | 0, hh(i * 7) * h * 0.6 | 0, 1, 1); } });
    sky.magFilter = THREE.NearestFilter;
    const skyM = new THREE.MeshBasicMaterial({ map: sky, fog: false }), sp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), skyM); sp.position.set(wx, G + 1.3, B - 1.75); grp.add(sp);
    const city = new THREE.Group(), C = kit(city, null); grp.add(city);
    for (let i = 0; i < 26; i++) { const c = (a, b) => hh(i * a + b), layer = i % 3, z = B - 1.55 + layer * 0.38, x = wx - 1.05 + (Math.floor(i / 3) + 0.3 * layer + 0.35 * (c(3.1, 1) - 0.5)) * 0.25, w = 0.19 + 0.11 * c(5.3, 2), top = 1.14 - layer * 0.16 + 0.12 * (c(7.7, 3) - 0.5), tone = ['#2a4272', '#3a5688', '#4d6a9c'][layer];
      C.add(tone, x, 0, z, w, top, 0.16, 0, 0.82 + 0.3 * c(9.1, 4)); C.add('#7894c4', x, top, z, w + 0.02, 0.018, 0.18, 0, 0.7 + 0.2 * layer);
      for (let q = 0; q < 2; q++) if (c(11 + q, 5) > 0.55) C.add('#ffbe63', x - w * 0.22 + q * w * 0.42, top - 0.1 - 0.07 * c(q + 2, 6), z + 0.083, 0.028, 0.042, 0.006); }
    const dome = (x, y, z, r, tone, lit) => { C.add('#5c76a8', x, y - 0.08, z, r * 2.1, 0.09, r * 1.6); for (let k = 0; k < 6; k++) { const a = k / 6, q = Math.sqrt(1 - a * a); C.add(tone, x, y + k * r * 0.17, z, 2 * r * q, r * 0.17, 2 * r * q * 0.7, 0, 0.82 + 0.09 * k); C.add(lit, x - r * q * 0.55, y + k * r * 0.17, z + r * q * 0.36, r * q * 0.4, r * 0.16, 0.012, 0, 0.9 + 0.05 * k); } C.add('#c9b06a', x, y + r * 1.02, z, 0.022, 0.05, 0.022); };
    dome(wx + 0.09, 1.19, B - 0.95, 0.2, '#7d93bc', '#aec0de'); dome(wx - 0.24, 1.02, B - 0.62, 0.11, '#6a82ae', '#97acd0'); dome(wx + 0.32, 0.98, B - 0.5, 0.085, '#6a82ae', '#97acd0');
    for (let i = 0; i < 5; i++) C.add('#4a6496', wx - 0.19, 0.8 + i * 0.1, B - 1.1, 0.085 - i * 0.004, 0.097, 0.085, 0, 0.9 + 0.06 * i); C.add('#90a8d2', wx - 0.19, 1.3, B - 1.1, 0.11, 0.03, 0.11); C.add('#ffbe63', wx - 0.19, 1.18, B - 1.052, 0.025, 0.05, 0.006);
    const cityIm = C.done();
    O.add('#fdf3d0', wx, 1.54, B - 1.6, 0.11, 0.11, 0.02); O.add('#fdf3d0', wx, 1.515, B - 1.6, 0.065, 0.16, 0.019); O.add('#fdf3d0', wx, 1.565, B - 1.6, 0.16, 0.06, 0.018);
    const moonHalo = gl.spr(tx.round, '#9fc0ff', wx, 1.595, B - 1.55, 0.5, 0.5, 0.4, 'sky');
    // shelves on the left with books, pots and a box
    const books = (x0, x1, y, z, sd) => { let x = x0, i = 0; while (x < x1 - 0.03) { const q = hh(sd + i * 3.7), w = 0.028 + 0.028 * hh(sd + i * 5.1), h = 0.14 + 0.09 * hh(sd + i * 9.3), lean = hh(sd + i * 2.2) > 0.88 ? -0.22 : 0; V.add(pick(BOOK, q), x + w / 2 - lean * 0.2, y, z, w - 0.004, h, 0.14, 0, 1.05, lean); V.add(BRASS[0], x + w / 2 - lean * 0.2, y + h * 0.72, z + 0.072, w - 0.008, 0.012, 0.004, 0, 1, lean); x += w + (lean ? 0.05 : 0); i++; } };
    const SX = -0.6, SW = 0.78;
    for (const s of [-1, 1]) V.add(WOOD[1], SX + s * (SW / 2 + 0.025), 0.3, B + 0.1, 0.05, 1.45, 0.2);
    for (const y of [0.5, 0.87, 1.24, 1.61]) { V.add(WOOD[2], SX, y, B + 0.11, SW + 0.14, 0.045, 0.22); V.add(DARKW[0], SX, y - 0.05, B + 0.05, SW, 0.05, 0.08); }
    books(SX - 0.37, SX + 0.04, 0.915, B + 0.1, 1); pot(V, SX + 0.2, 0.915, B + 0.11, 0.85, CLAY, 1.05); pot(V, SX + 0.33, 0.915, B + 0.11, 0.55, GLAZE, 1.1);
    pot(V, SX - 0.27, 1.285, B + 0.11, 0.75, GLAZE, 1.1); books(SX - 0.14, SX + 0.38, 1.285, B + 0.1, 40);
    books(SX - 0.37, SX - 0.1, 0.545, B + 0.1, 80); for (let i = 0; i < 4; i++) V.add(pick(PAPER, hh(i + 4)), SX + 0.12, 0.545 + i * 0.034, B + 0.11, 0.27 - 0.02 * i, 0.03, 0.16, 0.1 * (hh(i) - 0.5)); pot(V, SX + 0.32, 0.545, B + 0.11, 0.7, CLAY);
    pot(V, SX - 0.22, 1.655, B + 0.11, 0.8, CLAY); V.add(WOOD[3], SX + 0.14, 1.655, B + 0.11, 0.3, 0.13, 0.17); V.add(BRASS[1], SX + 0.14, 1.72, B + 0.2, 0.3, 0.016, 0.01);
    // right of the window: a deep red curtain on a brass rod, a brass tray table with a jug
    for (let i = 0; i < 6; i++) { const x = wx + hw + 0.17 + i * 0.045; V.add(i % 2 ? '#7a2630' : '#99323a', x, 0.62 + 0.02 * hh(i), B + 0.07 + 0.025 * (i % 2), 0.046, 1.15, 0.05); V.add(BRASS[0], x, 0.66 + 0.02 * hh(i), B + 0.105 + 0.025 * (i % 2), 0.046, 0.025, 0.006); }
    V.add(BRASS[1], wx + hw + 0.29, 1.77, B + 0.09, 0.36, 0.025, 0.03); V.add(BRASS[2], wx + hw + 0.12, 1.755, B + 0.09, 0.045, 0.055, 0.045);
    for (const s of [-1, 1]) V.add(DARKW[2], 0.98 + s * 0.12, 0, B + 0.26, 0.04, 0.34, 0.04); V.add(BRASS[0], 0.98, 0.34, B + 0.26, 0.34, 0.025, 0.28); pot(V, 0.98, 0.365, B + 0.26, 1.0, BRASS);
    // the desk: thick top with a green writing cloth, two drawer pedestals, panelled front
    const top = STUDY.top;
    for (let i = 0; i < 4; i++) V.add(WOOD[i % 3], 0, top - 0.055, -0.14 + i * 0.138 + 0.02, 1.38, 0.047, 0.136);
    V.add(DARKW[1], 0, top - 0.078, 0.11, 1.34, 0.024, 0.52); V.add(BRASS[1], 0, top - 0.042, 0.395, 1.385, 0.012, 0.006);
    V.add('#2c4a42', 0.02, top - 0.009, 0.14, 0.92, 0.01, 0.42); for (const s of [-1, 1]) V.add(BRASS[1], 0.02 + s * 0.465, top - 0.009, 0.14, 0.012, 0.011, 0.43);
    for (const s of [-1, 1]) { const x = s * 0.47; V.add(WOOD[3], x, 0.035, 0.09, 0.36, top - 0.11, 0.44); for (let i = 0; i < 2; i++) { V.add(WOOD[0], x, 0.07 + i * 0.13, 0.315, 0.29, 0.11, 0.02); V.add(BRASS[2], x, 0.115 + i * 0.13, 0.33, 0.075, 0.02, 0.012); } for (const q of [-1, 1]) for (const z of [-0.1, 0.28]) V.add(DARKW[0], x + q * 0.155, 0, z, 0.05, 0.05, 0.05); V.add(DARKW[0], x, 0.035, 0.317, 0.38, 0.022, 0.022); }
    for (let i = 0; i < 5; i++) V.add(i % 2 ? DARKW[0] : DARKW[1], -0.23 + i * 0.115, 0.14, -0.08, 0.112, top - 0.2, 0.03);
    // oil lamp: brass foot and font, glass chimney, flame
    const [lx, , lz] = STUDY.desk.lamp;
    V.add(BRASS[0], lx, top, lz, 0.13, 0.022, 0.12); V.add(BRASS[1], lx, top + 0.022, lz, 0.05, 0.05, 0.05); V.add(BRASS[2], lx, top + 0.07, lz, 0.15, 0.04, 0.12); V.add(BRASS[0], lx, top + 0.07, lz, 0.11, 0.055, 0.14); V.add(BRASS[2], lx, top + 0.125, lz, 0.07, 0.025, 0.07);
    const flame = new THREE.Group(), fm = [new THREE.MeshBasicMaterial({ color: '#ffb02e', fog: false }), new THREE.MeshBasicMaterial({ color: '#fff2b8', fog: false })]; flame.position.set(lx, G + top + 0.15, lz); grp.add(flame);
    for (const [m, w, h, y, z] of [[fm[0], 0.045, 0.055, 0.028, 0], [fm[0], 0.026, 0.04, 0.072, 0], [fm[1], 0.022, 0.042, 0.024, 0.024]]) { const o = new THREE.Mesh(geo, m); o.scale.set(w, h, 0.03); o.position.set(0, y, z); flame.add(o); }
    const glass = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0.16, depthWrite: false, fog: false })); glass.scale.set(0.09, 0.15, 0.09); glass.position.set(lx, G + top + 0.225, lz); grp.add(glass);
    for (const a of [-1, 1]) V.add('#f6e2b8', lx + a * 0.046, top + 0.15, lz + 0.046, 0.006, 0.15, 0.006, 0, 1.3); V.add(BRASS[1], lx, top + 0.3, lz, 0.075, 0.014, 0.075);
    // desk clutter, kept to the back and the ends so the page area and the air above stay clear
    const pile = (x, z, n, y, sd, w = 0.2) => { let yy = y; for (let i = 0; i < n; i++) { const q = hh(sd + i * 3.3), h = 0.03 + 0.016 * hh(sd + i), ry = 0.35 * (hh(sd + i * 7) - 0.5), ww = w * (1 - 0.07 * i); V.add(pick(BOOK, q), x, yy, z, ww, h, ww * 0.72, ry, 1.08); V.add(PAPER[1], x + 0.008, yy + 0.006, z + 0.006, ww - 0.004, h - 0.012, ww * 0.72 - 0.004, ry); yy += h + 0.002; } };
    pile(0.53, -0.05, 3, top, 5); pot(V, 0.34, top, -0.09, 0.42, ['#2a2a34', '#343442'], 1.2); for (let i = 0; i < 3; i++) V.add('#efe6cc', 0.355 + i * 0.011, top + 0.09 + i * 0.033, -0.09, 0.012, 0.04, 0.012, 0, 1, -0.35);
    for (let i = 0; i < 5; i++) V.add(PAPER[i % 3], -0.42 + 0.01 * (hh(i) - 0.5), top + i * 0.006, 0.27, 0.2, 0.006, 0.19, 0.25 * (hh(i * 3) - 0.3));
    const [rx, , rz] = STUDY.desk.roll; V.add(PAPER[0], rx + 0.04, top, rz, 0.24, 0.06, 0.05, -0.35); V.add(PAPER[2], rx + 0.04, top + 0.004, rz, 0.23, 0.052, 0.062, -0.35); V.add('#9a3a30', rx + 0.04, top - 0.001, rz, 0.026, 0.064, 0.066, -0.35);
    // floor: book stacks and a basket of rolls; a chair back at the left
    pile(-0.98, 0.2, 5, 0, 21, 0.28); pile(0.93, 0.34, 4, 0, 33, 0.26); pile(-0.95, -0.72, 6, 0, 47, 0.27);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; V.add(i % 2 ? '#8a6436' : '#9c7440', 0.9 + Math.sin(a) * 0.11, 0, -0.42 + Math.cos(a) * 0.11, 0.075, 0.24, 0.05, a); } for (let i = 0; i < 5; i++) V.add(PAPER[i % 3], 0.9 + (hh(i * 5) - 0.5) * 0.13, 0.05, -0.42 + (hh(i * 9) - 0.5) * 0.12, 0.04, 0.36 + 0.1 * hh(i), 0.04, 0, 1, 0.3 * (hh(i * 2) - 0.5));
    // foreground framing, low at both corners of the frame
    pile(-0.66, 1.25, 4, 0, 61, 0.27); pile(0.68, 1.34, 3, 0, 77, 0.28); for (let i = 0; i < 3; i++) V.add(PAPER[i % 3], 0.69, 0.13 + i * 0.01, 1.34, 0.2, 0.01, 0.17, 0.4 - i * 0.2);
    V.done(); const selfIm = O.done();
    // glows and pools
    gl.spr(tx.round, '#ffb24a', lx, top + 0.2, lz + 0.06, 0.62, 0.62, 0.5, 'lamp'); gl.spr(tx.round, '#ffd890', lx, top + 0.19, lz + 0.08, 0.2, 0.22, 0.75, 'lamp'); gl.card(tx.round, '#ffa040', -0.6, 1.1, B + 0.26, 1.5, 1.4, 0.17, 'wall'); gl.card(tx.round, '#ffb656', lx + 0.12, top + 0.006, lz + 0.14, 0.72, 0.55, 0.34, 'lamp', { rx: FLAT });
    gl.card(tx.round, '#1a0f08', 0, 0.02, 0.16, 1.9, 1.0, 0.55, 'sh', { rx: FLAT, add: false, order: -2 });
    gl.card(tx.round, '#ffc04a', 0.02, top + 0.012, 0.15, 1.15, 0.6, 0.95, 'gold', { rx: FLAT }); gl.spr(tx.round, '#ffbe45', 0.02, 0.47, 0.05, 1.2, 0.34, 0.4, 'gold'); gl.spr(tx.round, '#ffb840', 0.02, 0.95, -0.56, 1.5, 1.7, 0.3, 'gold'); gl.card(tx.beam, '#ffcf66', 0.02, 0.86, -0.55, 1.3, -0.9, 0.34, 'gold');   // the tall ones stand behind the man at the desk (z -0.36)
    const dust = motes(grp, 40, '#ffdfae', [-0.9, 0.9, 0.5, 1.8, -0.9, 0.3]), sparks = motes(grp, 36, '#ffd56a', [-0.42, 0.46, 0.44, 1.35, -0.02, 0.3], { speed: 0.12, size: 0.0045, blend: THREE.AdditiveBlending });
    const pl = T.light('#ffb45e', lx + 0.2, top + 0.45, lz + 0.5);
    return { frame(k2, n, M, t) {
      const low = clamp(M.low ?? 0), gold = clamp(M.gold ?? 0), f = 0.95 + 0.03 * Math.sin(t * 9.1) + 0.02 * Math.sin(t * 15.7 + 1.3), lamp = (1 - 0.74 * low) * f, sk = 1 - 0.7 * low;
      R.set((l) => ({ lamp, wall: lamp * (1 - 0.8 * low), fill: 1 - 0.97 * low, moon: 1 - 0.8 * low, gold: gold * 0.85 })[l.id], 1 - 0.95 * low);
      gl.set((l) => ({ lamp, wall: lamp * (1 - 0.8 * low), gold: gold * (0.93 + 0.07 * Math.sin(t * 2.3)), sky: sk, sh: 1 })[l.id]); moonHalo.material.opacity = 0.4 * sk;
      skyM.color.setScalar(sk); cityIm.material.color.setScalar(sk); selfIm.material.color.setScalar(sk);
      flame.scale.set(1 - 0.3 * low, (1 - 0.45 * low) * (0.92 + 0.6 * (f - 0.95) + 0.08), 1); dust(t, 1 - 0.8 * low); sparks(t, gold);
      pl.intensity = (1.1 * lamp + 1.2 * gold) * k2 * 0.5; pl.distance = 0;
    } };
  }

  // ======================================================================== the museum hall
  function makeLouvreHall(grp) {
    const T = tools(grp), B = LOUVRE.back, X = 2.6, tx = textures(T.canvasTex);
    const R = rig([0.56, 0.5, 0.43]);
    R.lamp(0, 1.75, 0.5, 2.4, [0.75, 0.62, 0.42], 'spot');          // on the plinth
    R.lamp(0, 1.45, B + 0.12, 1.6, [0.5, 0.39, 0.24], 'spot');      // the niche behind the stone
    R.lamp(-1.18, 1.6, B + 0.1, 1.6, [0.5, 0.38, 0.22]); R.lamp(1.18, 1.6, B + 0.1, 1.6, [0.5, 0.38, 0.22]);
    R.lamp(-1.7, 2.0, 1.2, 3.4, [0.55, 0.47, 0.34]);                // high daylight from the left
    R.lamp(0.85, 1.25, 0.75, 1.3, [0.45, 0.36, 0.22]);              // the reading stand
    const V = kit(grp, R), gl = glows(grp);
    const STONEC = ['#cdb894', '#c4ae8a', '#d5c29e', '#bca684', '#c9b390'], PALE = ['#e6d6b4', '#ddcba8', '#ecdfc0'], NICHE = ['#e3cfa6', '#dbc69c', '#e9d7b0'], DEEP = ['#8d7658', '#846d51', '#968062'], BRASS = ['#c99b45', '#b98b3a', '#e0b35c'], WOOD = ['#6b4128', '#5c3721', '#7a4c2e'], CLAY = ['#b8683c', '#c4774a', '#a85c34'];
    // floor: big pale flags with small dark keystones
    for (let i = -8; i <= 8; i++) for (let j = -7; j <= 12; j++) { const x = i * 0.34, z = j * 0.34; V.add(pick((i + j) & 1 ? ['#a18d70', '#978367', '#a99577'] : ['#86735a', '#7d6b53', '#8d7a60'], hh(i * 3.1 + j * 7.7)), x, -0.1, z, 0.332, 0.1 + 0.003 * hh(i + j * 3), 0.332); if ((i & 1) && (j & 1)) V.add('#6e5a42', x + 0.17, -0.001, z + 0.17, 0.07, 0.0055, 0.07, Math.PI / 4); }
    V.add('#4a3b2a', 0, -0.22, 0.8, 6.4, 0.1, 6.8);
    // back wall with three tall arched bays: a lit niche in the middle, deeper bays with display cases at the sides
    const BAYS = [[-1.18, 0.34], [0, 0.56], [1.18, 0.34]], spring = 1.5;
    const halfAt = (y, hw) => (y <= spring ? hw : y < spring + hw ? Math.sqrt(hw * hw - (y - spring) ** 2) : 0);
    {
      const bh = 0.15;
      for (let y = 0, r = 0; y < 2.99; y += bh, r++) {
        const holes = BAYS.map(([c, hw]) => [c - halfAt(y + bh / 2, hw), c + halfAt(y + bh / 2, hw)]).filter((h) => h[1] - h[0] > 0.04);
        let a = -X; for (const [h0, h1] of [...holes, [X, X]]) { if (h0 > a + 0.02) wall(V, 'x', B, 1, a, h0, y, y + bh, STONEC, { sd: 5 + r * 1.7 + a, bh, bw: 0.3, depth: 0.14 }); a = h1; }
      }
    }
    for (const [c, hw] of BAYS) {
      const mid = c === 0, z = B - (mid ? 0.22 : 0.42), pal = mid ? NICHE : DEEP;
      wall(V, 'x', z, 1, c - hw - 0.06, c + hw + 0.06, 0, spring + hw + 0.1, pal, { sd: 31 + c * 7, bw: 0.24, bh: 0.15 });
      for (const s of [-1, 1]) { V.add(pal[1], c + s * (hw + 0.02), 0, (z + B) / 2 - 0.06, 0.05, spring, B - z, 0, 0.82); V.add(PALE[0], c + s * (hw + 0.045), 0, B + 0.015, 0.09, spring, 0.07); V.add(PALE[2], c + s * (hw + 0.045), spring - 0.04, B + 0.035, 0.14, 0.08, 0.1); V.add(PALE[1], c + s * (hw + 0.045), 0, B + 0.035, 0.14, 0.16, 0.1); }
      arch(V, c, spring, B + 0.015, hw - 0.005, hw - 0.005, 0.11, 0.09, PALE, mid ? 17 : 11, { sd: 13 + c * 3 });
      V.add(PALE[2], c, spring + hw + 0.02, B + 0.04, 0.12, 0.17, 0.12);
    }
    for (const s of [-1, 1]) { for (let i = 0; i < 16; i++) V.add(pick(PALE, hh(i * 2 + s)), s * 0.69, 0.16 + i * 0.16, B + 0.05, 0.13, 0.155, 0.12, 0, 0.96); V.add(PALE[2], s * 0.69, 2.72, B + 0.08, 0.2, 0.09, 0.18); }
    V.add(PALE[1], 0, 2.81, B + 0.06, 2 * X, 0.06, 0.16); V.add(PALE[0], 0, 2.87, B + 0.1, 2 * X, 0.05, 0.24);
    // frieze over the bays: a dark band with pale dentils, and a carved roundel between the arches
    V.add(DEEP[0], 0, 2.3, B + 0.02, 2 * X, 0.15, 0.04); V.add(PALE[0], 0, 2.26, B + 0.06, 2 * X, 0.045, 0.12); V.add(PALE[2], 0, 2.45, B + 0.07, 2 * X, 0.05, 0.14);
    for (let x = -2.04; x < 2.1; x += 0.12) V.add(PALE[1], x, 2.31, B + 0.065, 0.055, 0.13, 0.05);
    for (const x of [-0.69, 0.69]) { for (let i = 0; i < 2; i++) V.add(PALE[2 - i], x, 1.98 - 0.09, B + 0.11 + i * 0.012, 0.18 - i * 0.07, 0.18 - i * 0.07, 0.05, 0, 1.04, Math.PI / 4); }
    for (const s of [-1, 1]) wall(V, 'z', s * 2.0, -s, B, 4.2, 0, 3.0, STONEC, { sd: 61 + s, bw: 0.32, bh: 0.16, m: 0.9 });
    // vague display cases in the side bays: dark foot, a few soft shapes, thin glass edges
    for (const s of [-1, 1]) {
      const x = s * 1.18, z = B - 0.14;
      V.add(WOOD[1], x, 0, z, 0.6, 0.48, 0.34); V.add(BRASS[1], x, 0.48, z, 0.63, 0.03, 0.37); V.add('#e8d2a0', x, 0.51, z, 0.56, 0.012, 0.3, 0, 1.15);
      if (s < 0) { pot(V, x - 0.14, 0.52, z, 1.25, CLAY); pot(V, x + 0.14, 0.52, z, 0.85, ['#3f7f8c', '#4a8d99']); }
      else { V.add('#b39a72', x - 0.11, 0.52, z, 0.2, 0.28, 0.06); V.add('#a48a64', x - 0.11, 0.8, z, 0.14, 0.05, 0.06); pot(V, x + 0.15, 0.52, z, 1.0, CLAY); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) V.add(BRASS[0], x + a * 0.29, 0.51, z + b * 0.15, 0.014, 0.5, 0.014); for (const b of [-1, 1]) V.add(BRASS[0], x, 1.01, z + b * 0.15, 0.6, 0.014, 0.014); for (const a of [-1, 1]) V.add(BRASS[0], x + a * 0.29, 1.01, z, 0.014, 0.014, 0.3);
      gl.spr(tx.round, '#ffd9a0', x, 0.85, z + 0.2, 0.8, 0.9, 0.2);
    }
    // the plinth: plain pale stone, 0.3 high, a shadow gap and a low foot
    const [px, , pz] = LOUVRE.plinth;
    V.add('#9b8766', px, 0, pz, 0.98, 0.035, 0.5); for (let i = 0; i < 4; i++) V.add(pick(PALE, hh(i * 9)), px - 0.33 + i * 0.22, 0.035, pz, 0.218, 0.225, 0.44, 0, 1.02); V.add('#8d7a5c', px, 0.258, pz, 0.85, 0.014, 0.41); V.add(PALE[2], px, 0.272, pz, 0.92, 0.028, 0.46, 0, 1.06);
    // reading stand on the right: walnut pedestal and a sloped top the Bible lies on (the prop brings its own cover)
    const st = LOUVRE.stand, sx = st.pos[0], sz = st.pos[2];
    V.add(WOOD[1], sx, 0, sz - 0.04, 0.34, 0.04, 0.3); V.add(WOOD[2], sx, 0.04, sz - 0.04, 0.24, 0.035, 0.22); V.add(WOOD[0], sx, 0.07, sz - 0.05, 0.11, 0.38, 0.11); V.add(BRASS[0], sx, 0.2, sz - 0.05, 0.13, 0.025, 0.13); V.add(WOOD[2], sx, 0.42, sz - 0.05, 0.18, 0.05, 0.15);
    { const sg = new THREE.Group(); sg.position.set(sx, G + st.pos[1], sz); sg.rotation.x = st.rx; grp.add(sg);
      const plank = (w, h, d, x, y, z, c) => { const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, fog: false })); o.scale.set(w, h, d); o.position.set(x, y, z); sg.add(o); };
      plank(0.54, 0.03, 0.38, 0, -0.045, 0, '#5c3721'); plank(0.54, 0.05, 0.028, 0, -0.012, 0.194, '#b98b3a'); plank(0.56, 0.02, 0.4, 0, -0.066, 0, '#3d2414'); }
    // foreground: one low brass barrier across the bottom of the frame (under the figures' feet in every cam), red rope sagging between the posts
    const RZ = 1.5, RH = 0.2, POSTS = [-0.52, 0.41, 1.34];
    for (const x of POSTS) { V.add(BRASS[0], x, 0, RZ, 0.13, 0.025, 0.11); V.add(BRASS[1], x, 0.025, RZ, 0.045, RH - 0.02, 0.045); V.add(BRASS[2], x - 0.01, 0.025, RZ + 0.024, 0.012, RH - 0.02, 0.004, 0, 1.2); V.add(BRASS[2], x, RH, RZ, 0.075, 0.055, 0.075); }
    for (let j = 0; j < 2; j++) { const x0 = POSTS[j], L = POSTS[j + 1] - x0, N = 30; for (let i = 0; i < N; i++) { const k = (i + 0.5) / N, sl = -0.36 * (1 - 2 * k) / L; V.add(i % 2 ? '#a3323c' : '#94293a', x0 + L * k, RH - 0.09 * 4 * k * (1 - k), RZ, L / N * Math.hypot(1, sl) + 0.004, 0.04, 0.04, 0, 1.2, Math.atan(sl)); } }
    V.done();
    gl.card(tx.round, '#2a1c10', px, 0.014, pz + 0.1, 1.45, 0.85, 0.55, 'sh', { rx: FLAT, add: false, order: -2 }); gl.card(tx.round, '#2a1c10', sx, 0.015, sz, 0.6, 0.5, 0.5, 'sh', { rx: FLAT, add: false, order: -2 });
    gl.card(tx.round, '#ffd99a', 0, 0.02, 0.35, 1.7, 1.7, 0.3, 'spot', { rx: FLAT }); gl.card(tx.beam, '#ffe3b0', 0, 1.45, -0.45, 1.4, 2.1, 0.24, 'spot'); gl.card(tx.round, '#ffd596', 0, 1.1, B - 0.12, 1.35, 1.7, 0.2, 'spot');
    gl.card(tx.beam, '#fff0cc', -1.05, 1.7, -1.0, 0.8, 2.4, 0.1, null);
    const dust = motes(grp, 46, '#fff0cc', [-0.9, 1.2, 0.5, 2.0, -0.9, 0.2]);
    const pl = T.light('#ffd9a8', 0.3, 1.5, 1.2);
    return { frame(k2, n, M, t) {
      const s = clamp(M.spot ?? 1), b = 0.99 + 0.01 * Math.sin(t * 0.8);
      R.set((l) => (l.id === 'spot' ? s * b : 1)); gl.set((l) => (l.id === 'spot' ? s * b : 1)); dust(t);
      pl.intensity = (0.8 + 0.5 * s) * k2; pl.distance = 0;
    } };
  }
  return { makeJeruStudy, makeLouvreHall };
}
