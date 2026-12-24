// @reel win-no-ending
// set-hezmuseum.js: the museum gallery (spot hezMuseum) and the fishing cabin (spot hezFish) of `win-no-ending`. Proof: reels/_set_hezmuseum_proof. Props: props-hezmuseum.mjs.
//
// HOW TO USE (perf file)
//   import { HEZMUSEUM as H, HEZFISH as F } from '../../../library/assets/voxel-chibi/set-hezmuseum.js';
//   export const SET = 'fjallbacka', SPOT = 'hezMuseum' | 'hezFish';
//   export const mood = (f) => ({ ...MOODS.hezMuseum, lampB: 1, lampP: ss(40, 43, f) });        (hezFish: MOODS.hezFish, no keys)
//   cam = () => H.cams.two, or orbit(C.at, { ...C, az: C.az + 6 }). Keep the life layer low on tight shots: export const LIFE = { camAmt: 0.5 }.
// MOOD KEYS hezMuseum (default 1; moodMix drops them, so spread them on last): lampB = light on the Bible, lampP = light on the prism (lamp head, beam, plinth, floor pool).
//   rope 0..1 (default 0) = a red rope on brass posts in the foreground, for the square-on stacks camera. hezFish: swing = { i: rad } tilts picture i of fish[] on its nail (a tap).
//   glass 0..1 = the thin glass box round the prism. The set does not light the props: pass the same number to them, prism.set({ lit: lampP }).
// MARKS (ground y -0.8). openBible(K, { tag: null }).set(H.bibleSet) lies on the sloped cradle, pages to the lens. prism(K).set({ pos: H.prism, turn, lit }); H.prismBare = the turn that shows the bare side.
//   stackB / stackP: goldStack pos, on the front shelf of each plinth. plateB / plateP: plate30 pos, in front of that shelf. visitor: right of the prism, heading about -80 (looks left at it).
// CAMS hezMuseum: two (both plinths and lamps), prism, stacks (Bible, prism, both stacks, both plates whole, all above y 1120), visitor, bare (only bare clay, needs turn: H.prismBare). az -25..25.
//   hezFish: brag (king at kingA in the middle of ten tiny fish), empty (king at kingB, the big frame whole). fish[] = centres of the ten pictures [x, height], for his tapping hand. frame = the empty one (at = centre, s = outer side).
// Light: every block is lit by virtual lamps in the shader (no scene lights), so the hour and other sets don't matter. Pure function of (mood, t). No text and no crosses in the sets.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
/** a camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
export const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
export const GROUND = -0.8;
/** the bare clay of the prism's bare side (props-hezmuseum.mjs reads it). The inside of the empty fishing frame has its own tone in makeHezFish, corrected for that warm room; both land on the blank square of set-hezrecord.js on screen. */
export const BARE = '#e6c69a';
const G = GROUND, PX = 0.32;
/** hezMuseum: dark gallery, back wall z -2.2. Two plinths: Bible left, prism right, tops at G + top, a lower shelf (top G + shelf) in front of each. */
export const HEZMUSEUM = {
  back: -2.2, top: 0.62, shelf: 0.36, bible: [-PX, G + 0.8, 0.0], prism: [PX, G + 0.62, 0], prismH: 0.5, prismR: 0.15, prismBare: 0.5,
  bibleSet: { pos: [-PX, G + 0.81, 0.0], rx: 0.98, s: 0.8 },
  stackB: [-PX, G + 0.36, 0.31], stackP: [PX, G + 0.36, 0.31], plateB: [-PX, G + 0.075, 0.445], plateP: [PX, G + 0.075, 0.445], visitor: [0.81, G, 0.06],
  cams: { two: cam0([0, G, 0], 0, 3.6, 1.1, 0.62, 38), prism: cam0([PX, G, 0], 8, 2.2, 1.12, 0.68, 36), stacks: cam0([0, G, 0.2], 0, 3.6, 1.2, 0.18, 36), visitor: cam0([0.58, G, 0], 4, 3.0, 0.95, 0.56, 38), bare: cam0([PX, G, 0], 0, 0.6, 0.85, 0.85, 22) },
};
/** hezFish: cabin back wall z -0.7, ten tiny framed fish, one big empty frame. The king walks from kingA to kingB (in front of the empty frame, too small to cover it). */
export const HEZFISH = {
  back: -0.7, frame: { at: [0.98, G + 1.2, -0.66], s: 1.02 }, fishS: 0.22,
  fish: [[-0.93, 0.7], [-0.95, 1.0], [-0.92, 1.3], [-0.72, 1.61], [-0.35, 1.63], [0.0, 1.6], [0.26, 1.36], [0.17, 1.09], [0.27, 0.82], [0.15, 0.55]], kingA: [-0.35, G, -0.2], kingB: [0.68, G, -0.2],
  cams: { brag: cam0([-0.36, G, -0.3], 3, 3.6, 0.95, 0.5, 40), empty: cam0([0.82, G, -0.3], -4, 3.95, 0.95, 0.48, 40) },
};
const SPOT = (room, ok) => ({ at: [-110, 150, -100], yaw: 50, k: 1.7, ok, room });
export const HEZMUSEUM_SPOT = SPOT('hezMuseum', [-25, 25]), HEZFISH_SPOT = SPOT('hezFish', [-25, 25]);
export const HEZMUSEUM_MOODS = {
  hezMuseum: { gain: '#fff6ea', lift: '#04050a', sat: 1.06, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#fff6ea', fjExposure: 1.0, card: [1.0, 0.95, 0.87], fog: '#10131c', key: 0 },
  hezFish: { gain: '#fff4e0', lift: '#040200', sat: 1.12, exposure: 1.02, vig: 0.2, hour: 23.5, fjGain: '#fff4e0', fjExposure: 1.0, card: [1.0, 0.95, 0.86], fog: '#e8d8b8', key: 1 },
};
export function hezmuseumSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  // ---- virtual light rig and voxel kit, after set-bethlehem.js (heights above the ground)
  function rig({ amb, sun = [0, 0, 0], sd = [-0.5, 0.7, 0.5] }) {
    const L = [], u = { uAmb: { value: new THREE.Vector3(...amb) }, uMoon: { value: new THREE.Vector3(...sun) }, uMd: { value: new THREE.Vector3(...sd).normalize() }, uL: { value: [] }, uC: { value: [] } };
    return { u, L, lamp(x, y, z, r, c, id = null) { L.push({ c, id, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(new THREE.Vector3(...c)); }, set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
  }
  function litMaterial(R) {
    const n = R.L.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, R.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmb, uMoon, uMd; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.82 + 0.3 * N.y + 0.12 * N.z) + uMoon * max(0., dot(N, uMd));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
 diffuseColor.rgb *= li;`); };
    m.customProgramCacheKey = () => `hezm${n}`; return m;
  }
  /** add(tone, x, y0, z, w, h, d, ry, brightness, rz): x z centre, y0 bottom. R null = self-lit blocks */
  function kit(grp, R, gain = 1) {
    const A = [];
    return { add(t, x, y0, z, w, h, d, ry = 0, m = 1, rz = 0) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, rz]); },
      done() {
        const im = new THREE.InstancedMesh(geo, R ? litMaterial(R) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false }), A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
        A.forEach(([t, x, y, z, w, h, d, ry, m, rz], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, ry, rz, 'YXZ')), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); }); im.frustumCulled = false; grp.add(im); return im;
      } };
  }
  const texs = (canvasTex) => ({
    round: canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    beam: canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < h; y++) { const k = y / h, hw = w * (0.07 + 0.4 * k), a = 0.9 * (1 - 0.72 * k) * Math.min(1, (1 - k) * 5), g = c.createLinearGradient(w / 2 - hw, 0, w / 2 + hw, 0); for (const [p, q] of [[0, 0], [0.3, 0.55], [0.5, 1], [0.7, 0.55], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a * q})`); c.fillStyle = g; c.fillRect(w / 2 - hw, y, 2 * hw, 1); } }) });
  /** soft glow cards; spr = faces the lens, card = fixed plane (rx turns it flat); add false = a soft dark patch */
  function glows(grp) {
    const L = [], keep = (m, o, id) => { grp.add(m); L.push({ m, o, id }); return m; }, mat = (map, hex, o, add) => ({ map, color: hex, opacity: o, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    return {
      spr(map, hex, x, y, z, w, h, o, id) { const m = new THREE.Sprite(new THREE.SpriteMaterial(mat(map, hex, o, true))); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = 3; return keep(m, o, id); },
      card(map, hex, x, y, z, w, h, o, id, { rx = 0, ry = 0, rz = 0, add = true, order = 2 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ ...mat(map, hex, o, add), side: THREE.DoubleSide })); m.rotation.set(rx, ry, rz, 'YXZ'); m.position.set(x, G + y, z); m.renderOrder = order; return keep(m, o, id); },
      set(fn) { for (const l of L) { const k = fn(l); l.m.visible = k > 0.003; l.m.material.opacity = l.o * k; } } };
  }
  /** blocks in running bond: ax 'x' = wall along x facing +z, ax 'z' = along z facing f * x; a dark backing closes the joints */
  function wall(K, ax, at, f, u0, u1, y0, y1, pal, { bw = 0.24, bh = 0.12, jit = 0.02, m = 1, sd = 0, gap = 0.005 } = {}) {
    const put = (t, u, y, o, w, h, d, q) => (ax === 'x' ? K.add(t, u, y, at + o, w, h, d, 0, q) : K.add(t, at + f * o, y, u, d, h, w, 0, q)), n = Math.round((y1 - y0) / bh), b = (y1 - y0) / n;
    put(pal[0], (u0 + u1) / 2, y0, -0.13, u1 - u0, y1 - y0, 0.06, m * 0.55);
    for (let r = 0; r < n; r++) for (let a = u0 - (r % 2) * bw / 2; a < u1 - 1e-4; a += bw) { const s = Math.max(a, u0), e = Math.min(a + bw, u1); if (e - s < 0.015) continue; const q = hh(sd + r * 7.3 + a * 3.1); put(pick(pal, q), (s + e) / 2, y0 + r * b, -0.06 + jit * (hh(q * 91 + r) - 0.5), e - s - gap, b - gap, 0.12, m * (0.93 + 0.14 * hh(q * 37))); }
  }
  const jar = (K, x, y, z, s, C, m = 1) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s, 0, m); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s * 0.99, r * 2 * s, 0, m); return yy + h * s; }, y);
  function motes(grp, n, color, [x0, x1, y0, y1, z0, z1], op) {
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, fog: false, depthWrite: false }), n), M = new THREE.Matrix4(); im.frustumCulled = false; grp.add(im);
    return (t) => { for (let i = 0; i < n; i++) { const p = hh(i * 2.9) + t * 0.014 * (0.5 + hh(i)), u = p - Math.floor(p), q = (0.004 + 0.005 * hh(i * 3.1)) * Math.sin(Math.PI * u); M.makeScale(q, q, q); M.setPosition(x0 + (x1 - x0) * hh(i * 1.7) + 0.05 * Math.sin(t * 0.4 + i), G + y0 + (y1 - y0) * u, z0 + (z1 - z0) * hh(i * 4.3) + 0.04 * Math.sin(t * 0.3 + i * 2)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; };
  }
  const FLAT = -Math.PI / 2;

  function makeHezMuseum(grp) {
    const T = tools(grp), B = HEZMUSEUM.back, X = 2.3, CH = 2.5, tx = texs(T.canvasTex), R = rig({ amb: [0.3, 0.33, 0.42], sun: [0.1, 0.1, 0.13] });
    for (const [s, id] of [[-1, 'B'], [1, 'P']]) { R.lamp(s * PX, 1.5, 0.28, 1.75, [2.3, 1.85, 1.25], id); R.lamp(s * PX, 0.7, 1.15, 1.2, [1.5, 1.2, 0.8], id); }
    R.lamp(0, 1.2, B - 1.0, 2.0, [1.15, 0.95, 0.75]); for (const s of [-1, 1]) R.lamp(s * 1.28, 1.1, B + 0.45, 1.25, [1.0, 0.72, 0.42]);
    const V = kit(grp, R), O = kit(grp, null, 0.8), gl = glows(grp);
    const TEAL = ['#2c5560', '#28505b', '#315c67', '#264a55'], WOOD = ['#4a2f20', '#42291c', '#533626', '#3b2418'], STONE = ['#3c434e', '#363d47', '#434b57'], BR = ['#c99b45', '#b98b3a', '#d8ac56'], CLAY = ['#b8683c', '#c4774a', '#a85c34'], SAND = ['#c8ab78', '#b99a68', '#d4ba8a'], F1 = ['#2b3038', '#31363f', '#272c34'], F2 = ['#454b55', '#4c525d', '#3f454f'];
    // floor: polished dark tiles in two tones, small brass squares at the corners
    for (let i = -9; i <= 9; i++) for (let j = -18; j <= 13; j++) { const x = i * 0.3, z = j * 0.3 - 0.15; V.add(pick((i + j) & 1 ? F1 : F2, hh(i * 3.1 + j * 7.7)), x, -0.1, z, 0.292, 0.1 + 0.003 * hh(i + j * 3), 0.292); if ((i + j) & 1) V.add(BR[1], x + 0.15, -0.001, z + 0.15, 0.045, 0.0055, 0.045, Math.PI / 4); }
    V.add('#15181d', 0, -0.23, -0.6, 6, 0.12, 11);
    // back wall round an open doorway, side walls, wainscot, brass rails
    const D = 0.44, DH = 1.62;
    for (const s of [-1, 1]) {
      const a = s < 0 ? -X : D, b = s < 0 ? -D : X; wall(V, 'x', B, 1, a, b, 0.56, CH, TEAL, { sd: 11 + s }); wall(V, 'z', s * X, -s, B, 4.4, 0.56, CH, TEAL, { sd: 21 + s }); wall(V, 'z', s * X, -s, B, 4.4, 0, 0.56, WOOD, { bw: 0.3, bh: 0.28, sd: 31 });
      for (let x = a + 0.15; x < b; x += 0.31) { V.add(WOOD[0], x, 0, B - 0.05, 0.3, 0.52, 0.1); V.add(WOOD[2], x, 0.1, B + 0.005, 0.2, 0.32, 0.03); }
      V.add(WOOD[3], (a + b) / 2, 0, B + 0.02, b - a, 0.07, 0.08); V.add(BR[0], (a + b) / 2, 0.52, B + 0.015, b - a, 0.035, 0.07);
      V.add(STONE[2], s * (D + 0.05), 0, B + 0.03, 0.13, DH, 0.18); V.add(BR[1], s * (D + 0.05), DH - 0.08, B + 0.04, 0.16, 0.05, 0.2); for (let y = 0; y < 5; y++) V.add(pick(TEAL, hh(y)), s * (D + 0.06), y * 0.34, B - 0.28, 0.12, 0.335, 0.4, 0, 0.8);
    }
    wall(V, 'x', B, 1, -D, D, DH + 0.16, CH, TEAL, { sd: 17 }); V.add(STONE[2], 0, DH, B + 0.03, 2 * D + 0.28, 0.16, 0.2); V.add(BR[0], 0, DH + 0.16, B + 0.04, 2 * D + 0.34, 0.035, 0.24); V.add(BR[2], 0, CH - 0.22, B + 0.02, 2 * X, 0.04, 0.08); V.add(WOOD[1], 0, CH - 0.16, B + 0.03, 2 * X, 0.16, 0.12);
    // the next room, warmer: a dim case with two jars, seen between the plinths
    const RED = ['#34406a', '#3a4773', '#2e3960']; wall(V, 'x', B - 1.9, 1, -1.7, 1.7, 0, CH, RED, { sd: 41 }); for (const s of [-1, 1]) wall(V, 'z', s * 1.7, -s, B - 1.9, B - 0.4, 0, CH, RED, { sd: 43 });
    V.add(WOOD[2], 0, 0, B - 1.35, 0.8, 0.5, 0.36); V.add(BR[0], 0, 0.5, B - 1.35, 0.84, 0.03, 0.4); O.add('#54607a', 0, 0.53, B - 1.56, 0.76, 0.66, 0.02, 0, 0.3); jar(V, -0.24, 0.53, B - 1.35, 0.95, CLAY, 0.5); jar(V, 0.25, 0.53, B - 1.35, 0.85, CLAY, 0.5);   // dim and nothing pale in the middle: the eye stays on the two plinths
    V.add(BR[1], 0, 1.19, B - 1.4, 0.84, 0.05, 0.36); for (const s of [-1, 1]) V.add(BR[1], s * 0.39, 0.53, B - 1.2, 0.025, 0.66, 0.025);
    gl.spr(tx.round, '#a9c0e0', 0, 0.9, B - 1.2, 1.3, 1.1, 0.12); gl.card(tx.round, '#ffb867', 0, 0.012, B + 0.1, 1.3, 1.8, 0.16, null, { rx: FLAT });
    // lit wall cases with clay tablets, jars and beads on three shelves; slim floor cases down the sides
    const tablet = (x, y, z, w, h, c, m = 1.1) => { V.add(c, x, y, z, w, h, 0.035, 0, m); for (let r = 0; r < Math.floor(h / 0.026) - 1; r++) V.add('#7d4a2a', x - w * 0.06 * hh(r + x * 9), y + h - 0.03 - r * 0.026, z + 0.0185, w * (0.6 + 0.2 * hh(r * 3 + x)), 0.007, 0.004); };
    for (const s of [-1, 1]) {
      const x = s * 1.22, w = 0.78, y0 = 0.64, h = 1.16, z = B + 0.1; O.add('#eabf7c', x, y0, B + 0.012, w, h, 0.012, 0, 0.5);
      for (const e of [-1, 1]) { V.add(WOOD[3], x + e * (w / 2 + 0.03), y0 - 0.05, B + 0.09, 0.07, h + 0.12, 0.2); V.add(BR[1], x + e * (w / 2 - 0.006), y0, B + 0.19, 0.016, h, 0.016); }
      for (const y of [y0 - 0.05, y0 + h]) V.add(WOOD[3], x, y, B + 0.09, w + 0.12, 0.06, 0.22); for (const y of [0.37, 0.76]) V.add('#8b6a44', x, y0 + y, B + 0.09, w, 0.022, 0.16);
      jar(V, x - 0.24, y0 + 0.01, z, 0.8, CLAY, 1.2); tablet(x + 0.02, y0 + 0.01, z, 0.17, 0.22, SAND[0]); jar(V, x + 0.27, y0 + 0.01, z, 0.65, SAND, 1.2);
      tablet(x - 0.23, y0 + 0.392, z, 0.2, 0.25, CLAY[1]); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; V.add(i % 2 ? '#3f8f9c' : BR[2], x - 0.0 - 0.075 * Math.cos(a), y0 + 0.5 - 0.075 * Math.sin(a), z, 0.022, 0.022, 0.022, 0, 1.2); } jar(V, x + 0.22, y0 + 0.392, z, 0.85, ['#3f7f8c', '#4a8d99'], 1.2);
      jar(V, x - 0.18, y0 + 0.782, z, 0.75, SAND, 1.2); tablet(x + 0.1, y0 + 0.782, z, 0.22, 0.2, CLAY[0]); V.add(BR[2], x + 0.3, y0 + 0.782, z, 0.1, 0.03, 0.1); V.add(BR[2], x + 0.3, y0 + 0.81, z, 0.14, 0.03, 0.12); gl.spr(tx.round, '#ffc27a', x, y0 + 0.7, B + 0.25, 1.3, 1.6, 0.2);
      for (const cz of [-0.95, 0.7]) { const cx = s * 1.75; V.add(WOOD[2], cx, 0, cz, 0.52, 0.5, 0.52); V.add(BR[0], cx, 0.5, cz, 0.56, 0.03, 0.56); O.add('#e9c286', cx, 0.53, cz, 0.46, 0.012, 0.46, 0, 0.55); if (cz < 0) jar(V, cx, 0.545, cz, 1.4, CLAY, 1.7); else tablet(cx, 0.545, cz, 0.26, 0.32, SAND[2], 1.6);
        for (const a of [-1, 1]) for (const b of [-1, 1]) V.add(BR[1], cx + a * 0.25, 0.53, cz + b * 0.25, 0.016, 0.56, 0.016); V.add(BR[1], cx, 1.09, cz, 0.52, 0.02, 0.52); gl.spr(tx.round, '#ffcb8a', cx, 0.75, cz, 0.8, 0.8, 0.22); }
    }
    // rope behind the plinths
    for (const x of [-1.05, 1.05]) { V.add(BR[0], x, 0, -0.85, 0.15, 0.025, 0.15); V.add(BR[1], x, 0.02, -0.85, 0.032, 0.46, 0.032); V.add(BR[2], x, 0.48, -0.85, 0.06, 0.05, 0.06); }
    for (let i = 0; i < 32; i++) { const k = (i + 0.5) / 32; V.add(i % 2 ? '#8e2a32' : '#7c232b', -1.05 + 2.1 * k, 0.43 - 0.7 * k * (1 - k), -0.85, 0.07, 0.034, 0.034, 0, 1.25, 0.33 * (2 * k - 1)); }
    // ceiling, track, the two spot lamps, beams, plinths
    for (let x = -X + 0.25, i = 0; x < X; x += 0.5, i++) V.add(WOOD[i % 4], x, CH, 0.5, 0.494, 0.08, 7.6); for (const z of [-1.5, -0.2, 1.2, 2.6]) V.add(WOOD[3], 0, CH - 0.12, z, 2 * X, 0.12, 0.14); V.add('#191b20', 0, 1.98, -0.3, 1.7, 0.035, 0.05); for (const s of [-1, 1]) V.add('#191b20', s * 0.75, 2.0, -0.3, 0.02, 0.5, 0.02);
    const lens = {};
    for (const [s, id] of [[-1, 'B'], [1, 'P']]) {
      const x = s * PX; V.add('#22252c', x, 1.84, -0.3, 0.03, 0.15, 0.03); V.add('#2a2e36', x, 1.68, -0.3, 0.15, 0.17, 0.15); V.add('#2a2e36', x, 1.68, -0.3, 0.12, 0.17, 0.18); V.add(BR[0], x, 1.655, -0.3, 0.19, 0.035, 0.19);
      const m = new THREE.MeshBasicMaterial({ fog: false }), o = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.15), m); o.position.set(x, G + 1.65, -0.3); grp.add(o); lens[id] = m;
      gl.spr(tx.round, '#ffe2ae', x, 1.64, -0.18, 0.62, 0.5, 0.95, id); gl.card(tx.beam, '#ffdca0', x, 1.12, -0.24, 1.15, 1.06, 0.5, id); gl.card(tx.round, '#ffd69a', x, 0.92, -0.26, 1.0, 1.15, 0.34, id); gl.card(tx.round, '#ffcf90', x, 0.014, 0.35, 1.5, 1.9, 0.5, id, { rx: FLAT }); gl.card(tx.round, '#05060a', x, 0.011, 0.12, 1.0, 1.15, 0.75, 'sh', { rx: FLAT, add: false, order: 1 });
      for (let r = 0; r < 4; r++) V.add(STONE[r % 3], x, 0.05 + r * 0.135, -0.02, 0.5 - 0.004 * (r % 2), 0.132, 0.44); V.add(STONE[0], x, 0, 0.08, 0.58, 0.05, 0.72); V.add(STONE[2], x, 0.585, -0.02, 0.56, 0.035, 0.48); V.add(BR[0], x, 0.572, -0.02, 0.53, 0.014, 0.46);
      for (let r = 0; r < 2; r++) V.add(STONE[(r + 1) % 3], x, 0.05 + r * 0.135, 0.31, 0.52, 0.132, 0.2); V.add(STONE[2], x, 0.325, 0.31, 0.58, 0.035, 0.24); V.add(BR[0], x, 0.313, 0.31, 0.545, 0.013, 0.215);
    }
    // sloped walnut cradle under the Bible, brass lip at its foot
    for (let i = 0; i < 7; i++) V.add(WOOD[2], -PX, 0.62, 0.1 - i * 0.034, 0.34, 0.03 + i * 0.046, 0.033, 0, 1.2); V.add(BR[2], -PX, 0.62, 0.14, 0.44, 0.03, 0.03);
    // red ribbon down the Bible's fold, hanging over the brass lip
    const rib = new THREE.MeshBasicMaterial({ color: '#a8242c', fog: false }), bp = HEZMUSEUM.bibleSet, rg = new THREE.Group(), strip = (w, h, d, x, y, z) => { const o = new THREE.Mesh(geo, rib); o.scale.set(w, h, d); o.position.set(x, y, z); rg.add(o); }; rg.position.set(...bp.pos); rg.rotation.x = bp.rx; rg.scale.setScalar(bp.s); grp.add(rg); strip(0.022, 0.005, 0.47, 0.012, 0.017, 0.0); strip(0.022, 0.005, 0.1, 0.012, 0.012, 0.275);
    // glass box round the prism: thin bright edges and two soft streaks
    const gm = new THREE.MeshBasicMaterial({ color: '#cfe6ea', transparent: true, opacity: 0.3, depthWrite: false, fog: false }), gg = new THREE.Group(), bar = (w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gm); o.position.set(x, y, z); gg.add(o); }, gw = 0.4, gh = 0.6, e = 0.007; gg.position.set(PX, G + 0.62, -0.02); grp.add(gg);
    for (const a of [-1, 1]) { for (const b of [-1, 1]) bar(e, gh, e, a * gw / 2, gh / 2, b * gw / 2); bar(gw, e, e, 0, gh, a * gw / 2); bar(e, e, gw, a * gw / 2, gh, 0); }
    for (const [x, w] of [[-0.172, 0.02], [0.165, 0.032]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, gh * 0.8), new THREE.MeshBasicMaterial({ color: '#dff2f5', transparent: true, opacity: 0.09, depthWrite: false, fog: false })); o.position.set(x, gh * 0.52, gw / 2); gg.add(o); }
    // foreground rope (mood key rope): two brass posts and a sagging red rope between the lens and the plinths
    const fr = new THREE.Group(), FV = kit(fr, null, 0.62), RZ = 1.9; grp.add(fr); for (const x of [-0.34, 0.34]) { FV.add(BR[1], x, 0, RZ, 0.12, 0.025, 0.12, 0, 0.8); FV.add(BR[1], x, 0.02, RZ, 0.032, 0.36, 0.032, 0, 0.9); FV.add(BR[0], x - 0.008, 0.02, RZ + 0.014, 0.008, 0.36, 0.008, 0, 1.15); FV.add(BR[2], x, 0.38, RZ, 0.058, 0.045, 0.058); }
    for (let j = -1; j <= 1; j++) for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26; FV.add(i % 2 ? '#8e2a32' : '#73202a', (j - 0.5 + k) * 0.68, 0.355 - 0.5 * k * (1 - k), RZ, 0.033, 0.032, 0.032, 0, 1, 0.7 * (2 * k - 1)); } FV.done();
    V.done(); O.done(); const dust = motes(grp, 44, '#ffe2b4', [-0.75, 0.75, 0.6, 1.7, -0.25, 0.35], 0.55);
    return { frame(k2, n, M, t) {
      const b = clamp(M.lampB ?? 1); fr.visible = (M.rope ?? 0) > 0.5; rib.color.set('#a8242c').multiplyScalar(0.3 + 0.7 * b); const p = clamp(M.lampP ?? 1), gk = clamp(M.glass ?? 1), w = (l) => (l.id === 'B' ? b : l.id === 'P' ? p : 1) * (l.id === 'sh' ? 1 : 0.985 + 0.015 * Math.sin(t * 1.3 + (l.id === 'P' ? 2 : 0)));
      R.set(w); gl.set(w); lens.B.color.set('#fff0cc').multiplyScalar(0.12 + 0.95 * b); lens.P.color.set('#fff0cc').multiplyScalar(0.12 + 0.95 * p); gg.visible = gk > 0.01; gm.opacity = 0.3 * gk * (0.35 + 0.65 * p); dust(t);
    } };
  }

  function makeHezFish(grp) {
    const T = tools(grp), H = HEZFISH, B = H.back, X = 2.5, CH = 2.35, tx = texs(T.canvasTex), R = rig({ amb: [0.66, 0.6, 0.52], sun: [0.42, 0.36, 0.24], sd: [-0.55, 0.45, 0.7] });
    R.lamp(-1.75, 1.6, 0.4, 2.6, [0.6, 0.48, 0.28]); R.lamp(0.98, 1.3, 0.6, 1.7, [0.34, 0.28, 0.18]);
    const V = kit(grp, R), gl = glows(grp), PINE = ['#c6a174', '#bc9668', '#cfac80', '#b38d60', '#c9a578'], WALL = ['#6f5a47', '#665240', '#77614d', '#5f4c3c', '#715c49'], DK = ['#7a4c2a', '#6c4224', '#885732'], FL = ['#94643a', '#885a33', '#a07042', '#7d512d'], GR = ['#4f7d5a', '#47724f'], RED = ['#c2463a', '#b03c32'], ROPE = ['#d9bf88', '#c9ad74'], IRON = '#5a626b', CRM = '#f2e6cc', GILT = '#e0b04e';
    // plank walls (long boards with a dark seam and knots), posts, floor, ceiling beams
    const boards = (ax, at, f, u0, u1, sd) => {
      const back = ax === 'x'; V.add(DK[1], back ? (u0 + u1) / 2 : at - f * 0.14, 0, back ? at - 0.14 : (u0 + u1) / 2, back ? u1 - u0 : 0.06, CH, back ? 0.06 : u1 - u0, 0, 0.6);
      for (let y = 0, r = 0; y < CH - 0.01; y += 0.147, r++) for (let a = u0 - 0.9 * hh(r * 3.7 + sd); a < u1; a += 0.9) { const s = Math.max(u0, a), e = Math.min(u1, a + 0.9); if (e - s < 0.02) continue; const q = hh(r * 5.1 + a * 2.3 + sd), o = -0.05 + 0.012 * (q - 0.5), m = 0.93 + 0.13 * hh(q * 77);
        if (back) V.add(pick(WALL, q), (s + e) / 2, y, at + o, e - s - 0.005, 0.139, 0.1, 0, m); else V.add(pick(WALL, q), at + f * o, y, (s + e) / 2, 0.1, 0.139, e - s - 0.005, 0, m); if (back && q > 0.6) V.add('#4a3a2d', s + (e - s) * hh(q * 13), y + 0.05, at + 0.004, 0.05, 0.026, 0.006, 0, m); }
    };
    const wx = -1.76, ww = 0.66, w0 = 0.82, wh = 0.84; boards('x', B, 1, -X, X, 1); for (const s of [-1, 1]) boards('z', s * X, -s, B, 4.3, 5 + s); for (const x of [-X + 0.08, 1.98]) V.add(DK[2], x, 0, B + 0.04, 0.17, CH, 0.14);
    for (let i = 0; i < 18; i++) for (let a = B - hh(i * 3.3); a < 4.3; a += 1.1) { const s = Math.max(B, a), e = Math.min(4.3, a + 1.1); if (e > s + 0.02) V.add(pick(FL, hh(i * 7.1 + a)), -X + 0.14 + i * 0.28, -0.1, (s + e) / 2, 0.273, 0.1 + 0.003 * hh(i + a), e - s - 0.006, 0, 0.95 + 0.12 * hh(a * 5 + i)); }
    V.add(DK[1], 0, -0.23, 1.8, 2 * X + 0.4, 0.115, 5.4, 0, 0.6); V.add(DK[0], 0, 0, B + 0.015, 2 * X, 0.09, 0.04);
    for (let x = -X + 0.2, i = 0; x < X; x += 0.4, i++) V.add(PINE[i % 5], x, CH, 1.7, 0.394, 0.07, 5.2, 0, 0.85); [-0.3, 0.9, 2.1].forEach((z, i) => V.add(DK[i], 0, CH - 0.16, z, 2 * X, 0.17, 0.17));
    // window on the lake, far left (mullions in thirds, never a cross), checked curtains
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ fog: false, color: '#e2e2e2', map: T.canvasTex(256, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#8fd0f0'], [0.5, '#d8f0f4'], [0.55, '#4f9fc0'], [1, '#2f7fa6']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#4c8a5a' : '#3f7a50'; const y = 90 + 30 * hh(i); c.fillRect(i * 16, y, 17, 176 - y); } for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(hh(i * 3) * w, 185 + hh(i * 7) * 130, 18 + 20 * hh(i), 4); } }) }));
    lake.position.set(wx, G + w0 + wh / 2, B + 0.012); grp.add(lake);
    for (const s of [-1, 1]) V.add(CRM, wx + s * (ww / 2 + 0.03), w0 - 0.04, B + 0.04, 0.07, wh + 0.1, 0.09); for (const y of [w0 - 0.07, w0 + wh]) V.add(CRM, wx, y, B + 0.05, ww + 0.2, 0.07, 0.12); for (const k of [1, 2]) V.add(CRM, wx - ww / 2 + k * ww / 3, w0, B + 0.03, 0.025, wh, 0.03); gl.spr(tx.round, '#fff0c8', wx, w0 + wh / 2, B + 0.2, 1.5, 1.5, 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) V.add((i + j) % 2 ? RED[0] : CRM, wx + s * (ww / 2 + 0.09 - i * 0.055), w0 + wh + 0.04 - (j + 1) * 0.11, B + 0.1 + 0.012 * (i % 2), 0.055, 0.11, 0.02);
    // sun on the wall and the floor: slanted patches, three panes wide like the window, and two soft shafts
    const sunT = T.canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(3px)'; c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(14 + i * 62, 10); c.lineTo(66 + i * 62, 10); c.lineTo(112 + i * 62, 246); c.lineTo(60 + i * 62, 246); c.fill(); } });
    const shaftT = T.canvasTex(128, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.3, 0.7], [0.6, 0.9], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    gl.card(sunT, '#ffd98a', -0.42, 1.12, B + 0.016, 1.5, 1.5, 0.17, 'sun'); gl.card(sunT, '#ffcf80', 0.1, 0.018, 0.85, 1.9, 1.7, 0.22, 'sun', { rx: FLAT }); for (const [x, y, rz, o] of [[-0.75, 1.5, -0.5, 0.07], [-0.65, 1.22, -0.52, 0.05]]) gl.card(shaftT, '#ffe0a0', x, y, B + 0.14, 2.1, 0.34, o, 'sun', { rz });
    // ten tiny framed fish, every one different
    const FC = [['#e8743c', '#ffd9a0'], ['#4f8fc4', '#d8ecf6'], ['#6aa65a', '#e6f0c0'], ['#d8a83a', '#fff0c0'], ['#c4506a', '#ffd8d8'], ['#7a68b0', '#e2daf4'], ['#3fa09a', '#d4f0e8'], ['#b8683c', '#f4d8b8'], ['#5a7a9a', '#dfe8ee'], ['#e09a3c', '#fbe6b8']], WB = ['#bfe0e4', '#f2e4c0', '#cfe4c8', '#f0d4c0', '#d8e0f0'];
    const nails = H.fish.map(([x, yc], i) => {
      const s = H.fishS * (0.92 + 0.16 * hh(i * 3.3)), hS = s * (0.78 + 0.14 * hh(i * 5.7)), fr = [DK[0], '#c99a40', '#d8c8a4', DK[2]][i % 4], z = B + 0.028, b = 0.026, ny = G + yc + hS / 2 + 0.02, inner = new THREE.Group(), nail = new THREE.Group(), FK = kit(inner, R); inner.position.set(-x, -ny, 0); nail.position.set(x, ny, 0); nail.add(inner); grp.add(nail);   // swings about its nail
      for (const e of [-1, 1]) { FK.add(fr, x + e * (s - b) / 2, yc - hS / 2, z, b, hS, 0.05, 0, 1.1); FK.add(fr, x, yc + e * (hS - b) / 2 - b / 2, z, s, b, 0.054, 0, 1.15); } FK.done(); V.add('#8a8f94', x, yc + hS / 2, B + 0.01, 0.012, 0.03, 0.02);
      const tex = T.canvasTex(192, 160, (c, w, h) => {
        c.fillStyle = WB[i % 5]; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; for (const y of [26, 138]) { c.beginPath(); for (let a = 0; a <= w; a += 6) c.lineTo(a, y + 5 * Math.sin(a * 0.12 + i)); c.stroke(); }
        const L = 46 + 12 * hh(i * 2.3), q = 20 + 14 * hh(i * 4.1), [a0, a1] = FC[i], poly = (...P) => { c.beginPath(); P.forEach(([a, d]) => c.lineTo(a, d)); c.closePath(); c.stroke(); c.fill(); }; c.translate(86, 82); if (i % 3 === 1) { c.translate(20, 0); c.scale(-1, 1); } c.strokeStyle = '#2c1a12'; c.lineWidth = 7; c.lineJoin = 'round'; c.fillStyle = a0;
        poly([L * 0.8, 0], [L * 1.45, -q * 0.95], [L * 1.25, 0], [L * 1.45, q * 0.95]); poly([-L * 0.2, -q * 0.8], [L * 0.2, -q * 1.6], [L * 0.45, -q * 0.6]); c.beginPath(); c.ellipse(0, 0, L, q, 0, 0, 7); c.stroke(); c.fill();
        c.save(); c.clip(); c.fillStyle = a1; c.beginPath(); c.ellipse(0, q * 0.75, L, q * 0.7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(40,20,10,.35)'; if (i % 2) for (let k = 0; k < 4; k++) c.fillRect(-L * 0.25 + k * L * 0.28, -q, 7, 2 * q); else for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(-L * 0.2 + k * L * 0.16, -q * 0.35 + (k % 2) * 10, 4, 0, 7); c.fill(); } c.restore();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-L * 0.6, -q * 0.18, 8, 0, 7); c.fill(); c.fillStyle = '#1a0f0a'; c.beginPath(); c.arc(-L * 0.62, -q * 0.18, 4.5, 0, 7); c.fill();
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s - 2 * b + 0.004, hS - 2 * b + 0.004), new THREE.MeshBasicMaterial({ map: tex, fog: false, color: '#dedede' })); m.position.set(x, G + yc, B + 0.02); inner.add(m); return nail;
    });
    // the one big empty frame: walnut and gilt round plain bare clay, the same colour as the blank square and the bare side of the prism
    const [fx, , fz] = H.frame.at, fy = H.frame.at[1] - G, S = H.frame.s, b1 = 0.075, i2 = S - 2 * b1, b2 = 0.026, cn = 12;
    for (const e of [-1, 1]) { V.add('#5e2f18', fx + e * (S - b1) / 2, fy - S / 2, fz, b1, S, 0.09, 0, 1.05); V.add('#5e2f18', fx, fy + e * (S - b1) / 2 - b1 / 2, fz, S, b1, 0.088, 0, 1.05); V.add(GILT, fx + e * (i2 - b2) / 2, fy - i2 / 2, fz + 0.005, b2, i2, 0.07, 0, 1.15); V.add(GILT, fx, fy + e * (i2 - b2) / 2 - b2 / 2, fz + 0.005, i2, b2, 0.068, 0, 1.15); for (const c of [-1, 1]) V.add(GILT, fx + e * (S / 2 - 0.037), fy + c * (S / 2 - 0.037) - 0.05, fz + 0.006, 0.1, 0.1, 0.1, 0, 1.15); }
    const i3 = i2 - 2 * b2, b3 = 0.02; for (const e of [-1, 1]) { V.add('#3a1d10', fx + e * (i3 - b3) / 2, fy - i3 / 2, fz + 0.004, b3, i3, 0.05); V.add('#3a1d10', fx, fy + e * (i3 - b3) / 2 - b3 / 2, fz + 0.004, i3, b3, 0.048); }   // dark inner rim: the empty square jumps out
    // the tone is BARE corrected for this warm room: on screen it lands on the blank square of hezRecord
    for (let i = 0; i < cn; i++) for (let j = 0; j < cn; j++) V.add('#e6c6b4', fx - i2 / 2 + (i + 0.5) * i2 / cn, fy - i2 / 2 + j * i2 / cn, fz - 0.01, i2 / cn + 0.001, i2 / cn + 0.001, 0.03, 0, 0.93 + 0.02 * hh(i * 3.7 + j * 9.1)); gl.card(tx.round, '#2a1408', fx + 0.04, fy - 0.06, B + 0.012, S * 1.45, S * 1.45, 0.5, null, { add: false, order: 1 });
    // low bench with tackle: open green box of bobbers, reels, coiled rope
    for (let i = 0; i < 3; i++) V.add(DK[i], -0.62, 0.27, B + 0.1 + i * 0.1, 2.0, 0.035, 0.095, 0, 1.1); for (const x of [-1.5, -0.62, 0.28]) V.add(DK[1], x, 0, B + 0.18, 0.06, 0.27, 0.24);
    const bob = (x, y, z, s, c) => { V.add(CRM, x, y, z, 0.05 * s, 0.025 * s, 0.05 * s, 0, 1.05); V.add(c, x, y + 0.025 * s, z, 0.054 * s, 0.028 * s, 0.054 * s, 0, 1.1); V.add(DK[1], x, y + 0.053 * s, z, 0.012, 0.022, 0.012); };
    const bx = -0.87, by = 0.305, bz = B + 0.2; V.add(GR[0], bx, by, bz, 0.3, 0.11, 0.17, 0, 1.1); V.add(GR[1], bx, by + 0.11, bz - 0.07, 0.3, 0.1, 0.02, 0, 1.1); V.add('#d8a94c', bx, by + 0.07, bz + 0.088, 0.05, 0.035, 0.01); bob(bx - 0.08, by + 0.1, bz, 1.1, RED[0]); bob(bx + 0.01, by + 0.1, bz + 0.02, 1.1, '#3f8fb0'); bob(bx + 0.09, by + 0.1, bz - 0.01, 1.1, GILT);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; for (let k = 0; k < 2; k++) V.add(ROPE[(i + k) % 2], -1.3 + Math.sin(a) * 0.1, 0.305 + k * 0.035, bz + Math.cos(a) * 0.08, 0.06, 0.036, 0.05, a); } for (const [x, c] of [[0.08, IRON], [0.25, '#8a949c']]) { V.add(c, x, 0.305, bz, 0.11, 0.11, 0.05); V.add(CRM, x, 0.325, bz + 0.005, 0.075, 0.07, 0.06); V.add(DK[0], x + 0.075, 0.35, bz + 0.03, 0.04, 0.025, 0.03); }
    // landing net on a peg at the right, two spare rods leaning in the corner
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; V.add(DK[2], 1.72 + Math.sin(a) * 0.13, 1.42 + Math.cos(a) * 0.17, B + 0.05, 0.045, 0.045, 0.03, 0, 1.15); } for (let i = -2; i <= 2; i++) { V.add(ROPE[0], 1.72 + i * 0.048, 1.45 - 0.15 * Math.cos(i * 0.5), B + 0.04, 0.007, 0.3 * Math.cos(i * 0.5), 0.007); V.add(ROPE[1], 1.72, 1.44 + i * 0.055, B + 0.04, 0.25 * Math.cos(i * 0.5), 0.007, 0.007); } V.add(DK[0], 1.72, 0.82, B + 0.05, 0.035, 0.44, 0.035, 0, 1.1);
    for (const [x, rz, c] of [[2.14, 0.06, '#c9a05a'], [2.26, -0.03, '#a8763c']]) { V.add(c, x, 0.02, B + 0.12, 0.022, 1.8, 0.022, 0, 1.1, rz); V.add('#b08458', x, 0.2, B + 0.12, 0.04, 0.26, 0.04, 0, 1, rz); }
    // floor: bucket, rubber boots, striped rug
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; V.add(i % 2 ? '#8fa3ad' : '#9db0b9', 1.55 + Math.sin(a) * 0.11, 0, -0.35 + Math.cos(a) * 0.11, 0.062, 0.22, 0.062, a); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; for (const y of [0.03, 0.2]) V.add('#6d808a', 1.55 + Math.sin(a) * 0.118, y, -0.35 + Math.cos(a) * 0.118, 0.066, 0.022, 0.062, a); } V.add('#4f93b0', 1.55, 0.17, -0.35, 0.18, 0.02, 0.18); for (const x of [-1.22, -1.06]) { V.add(GR[0], x, 0, -0.14, 0.1, 0.26, 0.1, 0, 1.1); V.add(GR[1], x, 0, -0.09, 0.1, 0.08, 0.19, 0, 1.1); V.add(CRM, x, 0.235, -0.14, 0.106, 0.025, 0.106); }
    for (let i = 0; i < 26; i++) { V.add([RED[1], '#e8d4a4', '#3f7f8c', '#e8d4a4'][Math.floor(i / 2) % 4], -1.0 + i * 0.09, 0, 0.35, 0.088, 0.014, 1.0); for (const e of [-1, 1]) V.add('#e8d4a4', -1.0 + i * 0.09, 0, 0.35 + e * 0.53, 0.03, 0.01, 0.07); }
    for (const [x, z] of [[1.55, -0.3], [-1.14, -0.1]]) gl.card(tx.round, '#2a1408', x, 0.012, z, 0.6, 0.42, 0.5, null, { rx: FLAT, add: false, order: 1 });
    V.done(); const dust = motes(grp, 40, '#fff0c0', [-1.2, 1.2, 0.4, 1.8, -0.55, 0.4], 0.6);
    return { frame(k2, n, M, t) { nails.forEach((o, i) => { const r = M.swing?.[i] ?? 0; o.rotation.z = r; o.position.z = 0.25 * Math.abs(r); }); gl.set((l) => (l.id === 'sun' ? 0.96 + 0.04 * Math.sin(t * 0.7) : 1)); dust(t); } };
  }
  return { makeHezMuseum, makeHezFish };
}
