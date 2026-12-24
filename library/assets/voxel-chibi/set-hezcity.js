// @reel win-no-ending
// set-hezcity.js: Jerusalem under siege, 701 BC: the city wall at night (spot hezWall) and the temple doors (spot hezTemple). Solomon-era temple, no crosses, nothing modern, no weapons.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// HOW TO USE (proof of every line below: reels/_set_hezcity_proof, perf/t1.mjs = temple, perf/w1.mjs = wall, stills in renders/keyframes3d)
//   perf: export const SET = 'fjallbacka', SPOT = 'hezWall' | 'hezTemple'; import { HEZWALL, HEZTEMPLE } from '.../set-hezcity.js', { MOODS, orbit } from '.../acting.mjs'; the props from '.../props-hezcity.mjs'.
//   cam:  (f) => HEZWALL.cams.face, or orbit(C.at, { ...C, az, dist }) to move it. All cameras are for 1080x1920; faces, letters and acting hands sit above y 1120 in them. Checked range: hezWall az -35..35 and 155..205, hezTemple az -32..32 and 162..198.
//   mood: (f) => ({ ...MOODS.hezNight, fires: 0.15 }). moodMix() drops the set's own keys below, so spread them on after it.
//     hezNight / hezDawn (hezWall)              fires 0..1 (0.15 = a few, then a wave from the near slope to the crest), tents 0..1 (below 0.5 the bare tent poles show), smoke 0..1 (eleven cold columns), wind 0..1 (they drift and lean over), key 0 night .. 1 sunrise, bulb 0..1 lamps
//                                               dawn = { ...MOODS.hezDawn, fires: 0, tents: 0, smoke: 1 } with cams.dawn; the sun comes up behind the ridge where the road leaves
//     hezTempleNight (court) / hezTempleIn (inside)   door 0 shut .. 1 open, gold 1 whole .. 0.5 (left leaf bare: while goldSheet is shown) .. 0 stripped, glow = strength of the light behind the lens, plus fires / tents / smoke
//   hezWall shots
//     s06 cams.face: hez at HEZWALL.hez.   s07 cams.family: hez at .guard, the others at .people (left to right on screen: mary, hezekiah, martha, silas). mary has no lineup face: use eyes 'open' and mouth 'frown'; 'wide' gives her ring eyes, 'neutral' a smile.
//     s10 cams.out + farCart + fires 0.15 -> 1.   s11 cams.letter + bigLetter: hez at .reader; the three lines end at y 1010.   s13 cams.dawn: hez stays at .hez, the others walk to .dawnPeople.
//   hezTemple shots
//     s08 cams.cart + handCart: hez at .cartHez, driver at .driver.   s09 cams.doors + goldSheet: hez at .peel.
//     s12 mood { ...MOODS.hezTempleIn, door: 1, gold: 0 }, push cams.hold -> cams.holdEnd (blend pos and look), floorLetter at .letterIn (flatten 0 -> 1) and
//         poses: hezekiah: { ...HEZTEMPLE.prayPose }   + in extras   const pp = prayPalms(K, L); ... pp.set({ pose: poses.hezekiah, cam })   (the rig has no hands; without it the arms end in bare sticks).
//         The kneel is made of sit + crouch + legs.out (shins back along the floor): change them together, never add kneel. To come down from standing, blend sit, crouch, legs, lean and tilt from 0. Eyes 'sparkle' = shining but dry; 'teary' draws tears.
/** a camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
export const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
export const GROUND = -0.8;
const G = GROUND;
/** height of the hills (above GROUND) and the middle of the cart road, for z from -4 (valley) to -34 (crest) */
export const hillBase = (z) => -2.2 + 0.235 * Math.max(0, -z - 7), roadX = (z) => 1.35 + 1.05 * Math.sin((-z - 5) * 0.28 - 0.8);
/** world point on the road, k 0 (hidden under the wall) .. 1 (far up the hill); visible over the parapet from about k 0.12 */
export const hezRoad = (k) => { const z = -5 - 24 * k; return [roadX(z), G + hillBase(z), z]; };
export const HEZWALL = {
  parapetZ: -0.55, parapetH: 0.4, parapetLow: 0.26, hez: [0, G, -0.2], guard: [0.2, G, -0.2], people: { mary: [0.67, G, 0.02], martha: [-0.27, G, 0.1], silas: [-0.7, G, 0.14] }, dawnPeople: { martha: [-0.54, G, -0.14], mary: [0.5, G, -0.16], silas: [0.98, G, -0.1] }, road: [0, 0.34, 0.67, 1].map(hezRoad),
  letter: { from: [0.4, G + 0.75, -1.7], land: [0.4, G + 0.02, -0.42], end: [0.4, G + 0.02, 1.5], w: 1.0 }, reader: [-0.46, G, 0.2],
  cams: {
    face: cam0([0, G, -0.2], 180, 2.6, 0.78, 0.52, 36), family: cam0([-0.02, G, 0.1], 172, 4.55, 1.0, 0.24, 42), out: cam0([0, G, -0.4], 0, 4.6, 1.9, 0.75, 46), letter: cam0([0.06, G, 0.1], 10, 3.7, 2.2, -0.32, 46), dawn: cam0([0.22, G, -0.4], 0, 4.9, 1.9, 0.85, 46),
  },
};
/** the gold sheet pattern of one door leaf: nx x ny tiles, 20 rows of art (top first) used twice: rim, open flower, palm (1 Kings 6:32-35) */
export const HEZ_DOOR = { nx: 12, ny: 40, gold: ['#eab23a', '#dca02c', '#f2c354', '#d09428'],
  art: ['############', '#..........#', '#....oo....#', '#...oOOo...#', '#...oOOo...#', '#....oo....#', '#..........#', '#.ff.ff.ff.#', '#fff.ff.fff#', '#ffffffffff#', '#ff.ffff.ff#', '#f.ffttff.f#', '#..f.tt.f..#', '#....tt....#', '#....tt....#', '#....tt....#', '#...tttt...#', '#..tttttt..#', '#..........#', '############'] };
const h1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** tile (column i from the hinge, row j from the floor) -> [colour, relief depth, brightness] */
export const hezGold = (i, j) => { const a = HEZ_DOOR.art[19 - (j % 20)][i], r = h1(i * 3.1 + j * 7.7), c = HEZ_DOOR.gold[Math.floor(r * 4)]; return a === '.' ? ['#c98a24', 0, 0.92 + 0.14 * r] : a === 'O' ? ['#ffe08a', 0.02, 1.25] : [c, a === '#' ? 0.016 : 0.012, (a === 't' ? 1.05 : 1.18) + 0.14 * r]; };
const KNEEL = [0, G + 0.24, -3.4];
export const HEZTEMPLE = {
  doorZ: -1.8, doorW: 1.5, doorH: 2.5, swing: 112, steps: { n: 3, rise: 0.08, run: 0.22 }, stepH: 0.24, pillars: [[-1.28, G, -1.46], [1.28, G, -1.46]], cart: [0.42, G, 0.35], cartHez: [-0.3, G, 0.2], driver: [1.0, G, -0.1], peel: [-0.34, G + 0.24, -1.36],
  sheet: [-0.375, G + 0.24, -1.825],
  kneel: KNEEL, letterIn: { pos: [0, G + 0.262, -3.95], w: 0.98, len: 0.8 },
  prayPose: { pos: KNEEL, size: 1, yaw: 38, lean: 3, tilt: -17, headDy: -4, look: [0.7, -1.8], sit: 0.35, crouch: 62, legs: { L: { out: -135 }, R: { out: -165, lift: 15 } }, expr: { eyes: 'sparkle', brows: 'worried', mouth: 'rest', browLift: -8 },
    arms: { L: { a: 44, b: 50, fwd: 1, top: true }, R: { a: 66, b: 46, fwd: 0.95 } } },
  cams: { cart: cam0([0.29, G, 0.2], -8, 5.0, 1.15, 0.43, 40), doors: cam0([0, G, -1.5], 6, 4.7, 0.9, 1.0, 48), hold: cam0([0, G + 0.24, -3.4], 180, 3.05, 1.05, -0.22, 52), holdEnd: cam0([0, G + 0.24, -3.4], 180, 2.78, 0.96, -0.23, 52) },
};
/** ok = checked az range looking toward -z; okBack = checked az range of the reverse angle */
const SPOT = (room, ok, okBack) => ({ at: [-110, 150, -100], yaw: 50, k: 1.7, ok, okBack, room });
export const HEZWALL_SPOT = SPOT('hezWall', [-35, 35], [155, 205]), HEZTEMPLE_SPOT = SPOT('hezTemple', [-32, 32], [162, 198]);
export const HEZCITY_MOODS = {
  hezNight: { gain: '#e6eaff', lift: '#05060f', sat: 1.06, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#e6eaff', fjExposure: 1.0, card: [0.95, 0.91, 0.94], fog: '#1a2340', key: 0 },
  hezDawn: { gain: '#fff6ec', lift: '#04050a', sat: 1.12, exposure: 1.0, vig: 0.2, hour: 23.5, fjGain: '#fff6ec', fjExposure: 1.0, card: [1.0, 0.94, 0.86], fog: '#e8cfc4', key: 1 },
  hezTempleNight: { gain: '#f2ecff', lift: '#05060f', sat: 1.08, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#f2ecff', fjExposure: 1.0, card: [1.0, 0.91, 0.82], fog: '#1a2036', key: 0 },
  hezTempleIn: { gain: '#fff0da', lift: '#080402', sat: 1.06, exposure: 1.0, vig: 0.32, hour: 23.5, fjGain: '#fff0da', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#160d08', key: 0 },
};

export function hezcitySets({ THREE, tools, hh }) {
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
    m.customProgramCacheKey = () => `hez${n}`; return m;
  }
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom above the ground, m = brightness. One instanced mesh. R = light rig; R null = self-lit (glowing) blocks. */
  function kit(grp, R, { base = G, gain = 1 } = {}) {
    const A = [], uM = { value: new THREE.Matrix4() };
    return { uM, mesh: null, n: () => A.length,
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
    const t = canvasTex(4096, 2048, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#0a1234'], [0.25, '#13204e'], [0.4, '#22356e'], [0.49, '#3d5490'], [0.52, '#3a4d84'], [1, '#141c38']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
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
  const pave = (K, x0, x1, z0, z1, s, sd, m = () => 1, pal = PAVE, y = 0) => { for (let z = z0, r = 0; z < z1 - 0.001; z += s, r++) for (let x = x0 - s * hh(r * 3.3 + sd), i = 0; x < x1; i++) { const w = s * (0.75 + 0.7 * hh(i * 5.7 + r * 3.1 + sd)), j = hh(i * 2.3 + r * 9.7 + sd); K.add(pick(pal, j), x + w / 2, y - 0.3, z + s / 2, w - 0.012, 0.3 + 0.014 * (hh(j * 77) - 0.5), s - 0.012, 0, m(x + w / 2, z + s / 2) * (0.92 + 0.16 * hh(j * 31))); x += w; } };
  const NIGHT = { amb: [0.062, 0.092, 0.225], moon: [0.07, 0.1, 0.21] };
  const stage = (grp) => { const T = tools(grp), gl = glows(grp, T.canvasTex), R = rig(NIGHT); return { grp, T, gl, R, V: kit(grp, R), O: kit(grp, null, { gain: 1.15 }), sway: [], near: [], late: [] }; };
  const swayF = (S, t) => { for (const [g, ax, s] of S.sway) { const a = 0.012 * Math.sin(t * 0.7 + s * 1.9); if (ax === 'x') g.position.x = a; else g.position.z = a; g.position.y = 0.004 * Math.sin(t * 1.5 + s); } };
  const CEDAR = ['#8a4f2c', '#7c4526', '#985a34', '#704022'], BRONZE = ['#b87a34', '#a66a2a', '#ca8c42', '#8f5a24'];
  const DAWN = { amb: [0.27, 0.3, 0.46], moon: [0.86, 0.56, 0.3], md: [-0.12, 0.55, -0.83] }, DAWNW = { amb: [0.25, 0.29, 0.46], moon: [0.78, 0.46, 0.2], md: [-0.55, 0.5, -0.67] }, SUN = [-1.4, 6.9, -62], MD0 = [-0.42, 0.75, 0.5];
  const _v = new THREE.Vector3();
  /** night -> dawn for one light rig */
  const toDay = (R, N, k, DAWN0 = DAWN) => { R.u.uAmb.value.set(...N.amb.map((v, i) => lerp(v, DAWN0.amb[i], k))); R.u.uMoon.value.set(...N.moon.map((v, i) => lerp(v, DAWN0.moon[i], k))); R.u.uMd.value.copy(_v.set(...MD0.map((v, i) => lerp(v, DAWN0.md[i], k))).normalize()); };
  /** dawn dome faded in over the night dome */
  function dawnSky(grp, canvasTex) {
    const t = canvasTex(8, 4096, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#3c68b4'], [0.3, '#5c8ace'], [0.425, '#4f88e2'], [0.44, '#7d9eea'], [0.451, '#c8a8da'], [0.46, '#f0a0b0'], [0.468, '#ffa878'], [0.477, '#ffcc74'], [0.49, '#ffe6a4'], [0.52, '#e6c8b0'], [1, '#8a7f86']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const m = new THREE.Mesh(new THREE.SphereGeometry(69, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0 })); m.position.y = G; m.renderOrder = -9; grp.add(m); return (k) => { m.material.opacity = k; m.visible = k > 0.001; };
  }
  /** flame of stacked blocks at (x, y, z); flicker = a pure function of t */
  function flame(S, x, y, z, s, id, { lamp = 1, r = 2.6, glow = 1 } = {}) {
    const g = new THREE.Group(), K = kit(g, null, { base: 0, gain: 1.25 }); g.position.set(x, G + y, z); S.grp.add(g);
    for (const [dx, yy, w, h, c] of [[0, 0, 0.11, 0.06, '#ff8a2a'], [-0.02, 0.05, 0.085, 0.07, '#ffa53a'], [0.015, 0.1, 0.055, 0.07, '#ffc75a'], [0, 0.03, 0.05, 0.07, '#fff0b8'], [0.005, 0.16, 0.025, 0.05, '#ffd978']]) K.add(c, dx * s, yy * s, 0, w * s, h * s, w * s);
    K.done();
    S.gl.spr('#ffa040', x, y + 0.1 * s, z + 0.04, 1.1 * s, 1.1 * s, 0.75 * glow, id); S.gl.spr('#ff8a34', x, y + 0.05 * s, z, 2.8 * s, 2.6 * s, 0.17 * glow, id);
    if (lamp) S.R.lamp(x, y + 0.12, z + 0.06, r, WARM.map((v) => v * lamp), id);
    S.flames.push([g, x * 3 + z]);
  }
  const flamesF = (S, t, k = 1) => { for (const [g, s] of S.flames) { g.scale.set(k * (1 + 0.06 * Math.sin(t * 9 + s)), k * (1 + 0.16 * Math.sin(t * 7.3 + s * 2) * Math.sin(t * 3.1 + s)), k); g.rotation.y = 0.3 * Math.sin(t * 2 + s); g.visible = k > 0.02; } };
  /** standing bronze fire bowl */
  function bowl(S, x, z, y0, h, s, id, o) {
    const { V } = S; V.add(BRONZE[1], x, y0, z, 0.2 * s, 0.05, 0.2 * s); V.add(BRONZE[3], x, y0 + 0.05, z, 0.07 * s, h - 0.05, 0.07 * s); V.add(BRONZE[2], x, y0 + h * 0.5, z, 0.11 * s, 0.05, 0.11 * s);
    [[0.16, 0.04], [0.24, 0.05], [0.28, 0.04]].reduce((y, [w, b], i) => { V.add(BRONZE[i % 3], x, y, z, w * s, b * s, w * s); return y + b * s; }, y0 + h); flame(S, x, y0 + h + 0.12 * s, z, s * 1.25, id, o);
  }
  const stg = (grp) => Object.assign(stage(grp), { flames: [] });

  /** The besieged hills, built toward -z from z -4 to the crest at z -34 (own coordinates; par may be turned). frame({ fires, tents, smoke, key }, t). */
  function hills(par, canvasTex, { half = (d) => Math.min(27, 6 + 0.85 * d), road = true, ridge = true, wide = 0.3 } = {}) {
    const N = { amb: [0.075, 0.1, 0.22], moon: [0.07, 0.095, 0.19] }, FR = rig(N), RR = rig(N), RK = kit(par, RR); FR.lamp(SUN[0], 7.5, -40, 34, [2.3, 1.25, 0.5], 'sun'); RR.lamp(SUN[0], 7.5, -40, 52, [3.2, 2.0, 0.95], 'sun');   // sun over the far ridge: gold on the crest, cool shade near the wall; the road catches more
    const H = kit(par, FR), TK = kit(par, FR), PK = kit(par, FR);
    const raw = (x, z) => { const d = -z; return hillBase(z) + (0.55 * Math.sin(x * 0.17 + 0.8) + 0.3 * Math.sin(x * 0.43 + 2.1)) * ss(12, 26, d) + 0.22 * Math.sin(x * 0.5 + z * 0.4) * ss(8, 13, d); };
    const hgt = (x, z) => { const w = road ? ss(2.0, 0.7, Math.abs(x - roadX(z))) : 0; return Math.round(lerp(raw(x, z), hillBase(z), w) / 0.06) * 0.06; };
    const LAND = ['#8c8a58', '#7c7c4c', '#9a9462', '#948058', '#857450'], DRY = ['#b39c6c', '#a68e60', '#bda878'], ROAD = ['#d8c296', '#cab386', '#e2cea6'];
    const tile = (x, z, s) => { const j = hh(x * 3.1 + z * 1.7), on = road && Math.abs(x - roadX(z)) < 0.46 + 0.08 * Math.sin(z * 2.1), n = Math.sin(x * 0.7 + Math.sin(z * 0.6)) + Math.sin(z * 0.9 + x * 0.3), h = hgt(x, z) + (on ? 0 : 0.05 * (j - 0.5)); (on ? RK : H).add(on ? pick(ROAD, j) : n > 0.5 ? pick(DRY, j) : pick(LAND, j), x, h - 1.4, z, s, 1.4, s, 0, (on ? 1.15 : 0.92) * (0.93 + 0.14 * hh(j * 41))); };
    for (let z = -4; z > -18; z -= 0.36) { const X = half(-z); for (let x = -X; x < X; x += 0.36) tile(x, z, 0.361); }
    for (let z = -18.3; z > -34.5; z -= 0.6) { const X = half(-z); for (let x = -X; x < X; x += 0.6) tile(x, z, 0.601); }
    if (ridge) for (const [z, y, m] of [[-39, 4.9, 0.62], [-45, 6.3, 0.45]]) for (let x = -34; x < 34; x += 0.9) H.add('#6f7a78', x, 0, z, 0.91, y + 0.8 * Math.sin(x * 0.21 + z) + 0.35 * Math.sin(x * 0.63 + z) + 0.12 * hh(x + z), 1, 0, m);
    for (let i = 0; i < 70; i++) {                                                                                                       // olive bushes
      const z = -8 - 25 * hh(i * 2.17 + 0.4), x = (hh(i * 3.9 + 0.2) - 0.5) * 2 * half(-z) * 0.95; if (road && Math.abs(x - roadX(z)) < 1) continue; const y = hgt(x, z) - 0.04, s = 0.5 + 0.5 * hh(i * 7);
      for (let k = 0; k < 4; k++) H.add(pick(['#5f6e44', '#526039', '#6c7c50'], hh(i + k * 3)), x + 0.5 * s * (hh(i + k) - 0.5), y + 0.16 * s * k * hh(i * 3 + k), z + 0.2 * (hh(i * 5 + k) - 0.5), 0.42 * s, 0.34 * s, 0.42 * s);
    }
    // camps: a fire with one or two tents beside it. th = the value of `fires` / `tents` at which it shows: a few anywhere first, then a wave from the near slope up to the crest
    const F = [], TT = [];
    for (let i = 0; i < 230; i++) {
      const u = hh(i * 2.39 + 0.17), d = 8.8 + 24.5 * Math.sqrt(u) * (0.75 + 0.25 * u), z = -d, x = (hh(i * 5.71 + 0.31) - 0.5) * 2 * Math.min(half(d) * 0.94, 3 + 0.62 * d);
      if ((road && Math.abs(x - roadX(z)) < 0.8) || F.some((q) => Math.hypot(q.x - x, (q.z - z) * 0.8) < 0.75)) continue;
      const first = hh(i * 9.1) < 0.1 && d > 13, th = first ? 0.14 * hh(i * 3.3) : 0.17 + 0.72 * clamp(0.72 * (d - 9) / 24 + 0.28 * hh(i * 7.7)); F.push({ x, z, y: hgt(x, z), th, s: 0.85 + 0.5 * hh(i * 4.3), i });
    }
    F.forEach((q, n) => {
      for (let k = 0; k < 6; k++) { const a = k * 1.047; H.add('#7c766c', q.x + 0.17 * Math.sin(a), q.y - 0.02, q.z + 0.17 * Math.cos(a), 0.1, 0.09, 0.1, a); }
      H.add('#2c2624', q.x, q.y - 0.01, q.z, 0.2, 0.05, 0.2); H.add('#8e8a86', q.x + 0.03, q.y + 0.03, q.z + 0.02, 0.1, 0.02, 0.09);                 // ring of stones, charcoal, ash
      for (const s of [-1, 1]) if (hh(n * 3.7 + s) < 0.5) { const x = q.x + s * (0.75 + 0.3 * hh(n + s)), z = q.z - 0.15 - 0.4 * hh(n * 5 + s); if (!(road && Math.abs(x - roadX(z)) < 1.05)) TT.push({ x, z, y: hgt(x, z), th: 0.02 + 0.96 * hh(n * 6.1 + s * 2), sd: n * 2 + s, s: 0.85 + 0.4 * hh(n * 8 + s) }); }
    });
    TT.sort((a, b) => a.th - b.th); const cum = [], CL = [['#d8bd8c', '#c9ac78'], ['#b5533f', '#d9bf90'], ['#8d7460', '#a58a70'], ['#cdb183', '#9c4a3a']];
    for (const q of TT) {
      const [a, b] = pick(CL, hh(q.sd * 1.9)), n = 6, W = 1.05 * q.s;
      for (let j = 0; j < n; j++) { const w = W * (1 - j / n) + 0.06; for (let k = 0; k < 4; k++) TK.add(k % 2 ? a : b, q.x, q.y - 0.12 + (j ? 0.12 : 0) + j * 0.125 * q.s, q.z - 0.36 + k * 0.24 * q.s, w, (j ? 0.126 : 0.246) * q.s, 0.241 * q.s, 0, 0.92 + 0.12 * hh(j + k * 3 + q.sd)); }
      TK.add('#241812', q.x, q.y, q.z - 0.36 + 0.86 * q.s, 0.22 * q.s, 0.34 * q.s, 0.02); TK.add('#6a4a30', q.x, q.y + n * 0.125 * q.s, q.z + 0.4 * q.s, 0.04, 0.16, 0.04); cum.push(TK.n());
    }
    // what is left at dawn: bare poles and fallen cloth
    for (let i = 0; i < 9; i++) {
      const x = [-2.1, -3.4, 3.9, -0.6, -1.2, 5.2, -5.6, 4.4, -2.4][i], z = [-11, -14.5, -12.5, -16.5, -20, -18, -19, -22, -25][i], y = hgt(x, z); PK.add('#7a5a3c', x, y - 0.1, z, 0.07, 0.95, 0.07);
      if (i % 2) { PK.add('#6a4a30', x + 0.55, y - 0.1, z, 0.06, 0.65, 0.06); PK.add('#6a4a30', x - 0.3, y - 0.1, z + 0.2, 0.06, 0.3, 0.06); } else for (let k = 0; k < 5; k++) PK.add(k % 2 ? '#c9ac78' : '#b5533f', x + 0.2 + k * 0.14, y - 0.02 + 0.03 * hh(i + k), z + 0.12 * Math.sin(k), 0.145, 0.08, 0.4, 0.3);
    }
        for (const [x, z] of [[-2.5, -11.6], [3.5, -13.2], [-4.4, -18], [4.6, -20.5], [-1.4, -24]]) { const y = hgt(x, z) - 0.05, W = 1.15, n = 7; for (const d of [-0.4, 0.4]) for (const s of [-1, 1]) for (let j = 0; j < n; j++) PK.add(j % 2 ? '#8a6844' : '#7a5a3c', x + s * W / 2 * (1 - j / n), y + j * 0.15, z + d, 0.075, 0.17, 0.07); PK.add('#8a6844', x, y + n * 0.15 - 0.04, z, 0.07, 0.07, 1.1); }   // bare tent frames
    H.done(); RK.done(); TK.done(); PK.done();
    const M4 = new THREE.Matrix4(), NF = F.length, PART = [[0, 0, 0.2, 0.12, '#ff7a22'], [-0.02, 0.1, 0.15, 0.13, '#ffa236'], [0.02, 0.21, 0.09, 0.12, '#ffce62'], [0, 0.05, 0.1, 0.12, '#fff0b4']];
    const rt = radialT(canvasTex), am = () => new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), pg = new THREE.PlaneGeometry(1, 1);
    const fm = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ fog: false }), NF * 4), gm = new THREE.InstancedMesh(pg, am(), NF * 2);
    F.forEach((q, i) => { PART.forEach((p, k) => fm.setColorAt(i * 4 + k, _c.set(p[4]).multiplyScalar(1.2))); gm.setColorAt(i * 2, _c.set('#ff9a3c')); gm.setColorAt(i * 2 + 1, _c.set('#ff7a28').multiplyScalar(wide)); });
    for (const m of [fm, gm]) { m.frustumCulled = false; par.add(m); } gm.renderOrder = 2;
    // dawn: eleven thin cold smoke columns over dead fires, spread over the view of cams.dawn
    const SF = [[-2.2, -10.6], [-1.2, -13.5], [3.1, -11], [4.4, -15.5], [-3.6, -15.5], [-4.6, -20], [-2.4, -20], [3.0, -21], [6.4, -25], [-6, -27], [-0.6, -28]].reduce((L, [x, z]) => { const q = F.filter((e) => !L.includes(e)).sort((m, n) => Math.hypot(m.x - x, m.z - z) - Math.hypot(n.x - x, n.z - z))[0]; return q ? [...L, q] : L; }, []), NP = 18;
    const sm = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }), SF.length * NP); sm.frustumCulled = false; sm.renderOrder = 4; for (let i = 0; i < SF.length * NP; i++) sm.setColorAt(i, _c.set('#ccd6e6')); par.add(sm);
    return { hgt, frame({ fires = 1, tents = 1, smoke = 0, key = 0, wind = 0 }, t) {
      for (const q of [FR, RR]) { toDay(q, N, key); q.set(() => key); } let n = 0; while (n < TT.length && TT[n].th <= tents) n++; TK.mesh.count = n ? cum[n - 1] : 0; TK.mesh.visible = n > 0; PK.mesh.visible = tents < 0.5;
      for (let i = 0; i < NF; i++) {
        const q = F[i], a = clamp((fires - q.th) / 0.035), k = a <= 0 ? 0 : a < 1 ? a * (1 + 0.9 * (1 - a)) : 1, w = 1 + 0.12 * Math.sin(t * 6 + i * 2.1) * Math.sin(t * 2.3 + i), s = Math.max(1e-4, k * q.s * 1.15);
        PART.forEach(([dx, y, b, h], j) => { M4.makeScale(b * s, h * s * w, b * s); M4.setPosition(q.x + dx * s, G + q.y + 0.03 + (y + h / 2) * s * w, q.z); fm.setMatrixAt(i * 4 + j, M4); });
        [[0.95, 0.22], [2.7, 0.45]].forEach(([b, z], j) => { M4.makeScale(b * s * w, b * s * w, 1); M4.setPosition(q.x, G + q.y + 0.2 + 0.1 * j, q.z + z); gm.setMatrixAt(i * 2 + j, M4); });
      }
      fm.instanceMatrix.needsUpdate = gm.instanceMatrix.needsUpdate = true; fm.visible = gm.visible = fires > 0; sm.visible = smoke > 0.001;
      if (sm.visible) {
        SF.forEach((q, i) => { const H2 = 3.1 + 1.3 * hh(i * 4.7); for (let j = 0; j < NP; j++) { const p = j / NP + t * (0.03 + 0.13 * wind) + hh(i * 3.3), u = p - Math.floor(p), y = 0.1 + H2 * u, e = Math.min(1, u * 9) * Math.min(1, (1 - u) * 2.2), g2 = 1 + 0.02 * -q.z; M4.makeScale((0.15 + 0.32 * u) * g2 * e + 1e-4, 0.95 * (u < 0.1 ? 0.4 + 6 * u : 1), 1); M4.setPosition(q.x + (0.75 + wind * (0.5 + 0.35 * Math.sin(t * 1.1 + i * 0.4))) * u * u + (0.09 + 0.05 * wind) * Math.sin(u * 6 + i * 2 + t * (0.35 - 2.2 * wind)), G + q.y + y, q.z + 0.1); sm.setMatrixAt(i * NP + j, M4); } });
        sm.instanceMatrix.needsUpdate = true; sm.material.opacity = 0.5 * smoke; sm.material.color.setScalar(lerp(0.35, 1, key));
      }
    } };
  }

  // ============================================================ hezWall ======================================================
  function makeHezWall(grp) {
    const S = stg(grp), { V, O, R, gl } = S, W = HEZWALL; nightSky(grp, S.T.canvasTex, gl.spr); const dawn = dawnSky(grp, S.T.canvasTex); R.lamp(0, 1.25, 1.9, 2.9, [0.85, 0.46, 0.2], 'fill');
    const HL = hills(grp, S.T.canvasTex), ZI = W.parapetZ - 0.06, ZO = ZI - 0.26, zc = (ZI + ZO) / 2, LO = W.parapetLow, MH = W.parapetH - LO;
    // walkway and parapet: outer face down into the dark, crenels with a gap at x 0, worn cap stones
    pave(V, -7, 7, ZI, 3.4, 0.25, 11, (x, z) => 0.9 + 0.12 * ss(1.8, 0.2, Math.hypot(x, z - 0.6))); V.add('#4c4234', 0, -2.6, 1.4, 14, 2.28, 3.9);
    wall(V, 'x', ZI, 1, -7, 7, LO, { sd: 21, dep: 0.13, bw: 0.24, bh: 0.13, foot: 0.75 }); wall(V, 'x', ZO, -1, -7, 7, LO, { y0: -2.4, sd: 22, dark: [STONE[3]], dep: 0.13, bw: 0.34, bh: 0.2, foot: 1 });
    for (let a = -6.9, i = 0; a < 7; a += 0.2, i++) V.add(pick(STONE, hh(i * 7)), a, LO - 0.04, zc, 0.196, 0.045 + 0.008 * hh(i), 0.31);
    for (let c = -6.8; c < 6.9; c += 0.8) for (let r = 0; r < 2; r++) for (const s of [-1, 1]) V.add(pick(STONE, hh(c * 3 + r * 5 + s)), c + s * 0.105, LO + r * MH / 2, zc, 0.206, MH / 2 - 0.003, 0.28 + 0.012 * hh(c + r + s));
    // towers at both ends
    for (const s of [-1, 1]) {
      const x0 = s * 3.1, x1 = s * 5.6, hole = [s * 3.95 - 0.2, s * 3.95 + 0.2, 1.1, 1.6], side = [-0.62, -0.22, 1.1, 1.6];
      wall(V, 'x', 0.7, 1, x0, x1, 2.5, { sd: 31 + s, bw: 0.3, bh: 0.17, holes: [hole] }); wall(V, 'x', -1.5, -1, x0, x1, 2.5, { y0: -2.4, sd: 35 + s, bw: 0.34, bh: 0.2, foot: 1, holes: [hole] }); wall(V, 'z', x0, -s, -1.5, 0.7, 2.5, { sd: 39 + s, bw: 0.3, bh: 0.17, holes: [side] });
      litWindow(S, 'x', 0.7, 1, hole, { heads: 0, sd: 41 + s, lamp: 0 }); litWindow(S, 'x', -1.5, -1, hole, { heads: 0, sd: 43 + s, lamp: 0 }); litWindow(S, 'z', x0, -s, side, { heads: 0, sd: 45 + s, lamp: 0.7, r: 1.6 }); V.add(STONED[0], s * 4.35, 2.46, -0.4, 2.5, 0.08, 2.2);
      for (let a = 0.12; a < 2.5; a += 0.5) for (const z of [0.6, -1.4]) V.add(pick(STONE, hh(a + z)), x0 + s * a, 2.5, z, 0.27, 0.24, 0.24); for (let z = -0.9; z < 0.6; z += 0.5) V.add(pick(STONE, hh(z * 5)), x0 + s * 0.12, 2.5, z, 0.24, 0.24, 0.27);
    }
    // on the wall: mending stones, jars, grain baskets, folded blankets, small clay lamps on two crenels, torches on the city side
    for (const [x, y, z, r] of [[-1.06, 0, 0.0, 0.1], [-1.4, 0, -0.1, -0.1], [-1.22, 0.17, -0.06, 0.2], [-1.1, 0, 0.34, 0.5], [2.35, 0, -0.1, 0], [2.7, 0, 0.0, 0.2], [2.52, 0.17, -0.04, -0.15]]) V.add(pick(STONE, hh(x * 7 + y)), x, y, z, 0.32, 0.168, 0.24, r, 1.04);
    jar(V, 1.76, 0, -0.26, 1.7); jar(V, 2.0, 0, 0.02, 1.2); jar(V, 1.66, 0, 0.22, 0.95); basket(V, -1.62, 0, 0.5, 0.13, 4); for (let i = 0; i < 12; i++) V.add(pick(STRAW, hh(i)), -1.62 + 0.14 * (hh(i * 3) - 0.5), 0.14, 0.5 + 0.14 * (hh(i * 5) - 0.5), 0.06, 0.05, 0.06); for (let i = 0; i < 4; i++) V.add(CLOTH[i % 4][i % 2], 1.7, i * 0.055, 0.6, 0.34, 0.053, 0.26, 0.1);
    for (const x of [-1.2, 1.2]) { V.add(CLAY[1], x, W.parapetH, zc, 0.12, 0.03, 0.1); V.add(CLAY[0], x, W.parapetH + 0.03, zc, 0.09, 0.015, 0.08); flame(S, x, W.parapetH + 0.04, zc, 0.36, 'small', { lamp: 0.55, r: 1.3, glow: 0.9 }); }
    for (const x of [-2.9, -0.98, 0.98, 2.9]) { V.add(WOOD[1], x, 0, 3.15, 0.09, 1.02, 0.09); V.add(BRONZE[1], x, 1.0, 3.15, 0.17, 0.06, 0.17); flame(S, x, 1.07, 3.15, 0.85, 'torch', { lamp: Math.abs(x) < 2 ? 1 : 0, r: 2.6 }); }
    V.add(WOOD[0], 0, 0.42, 3.2, 14, 0.06, 0.06); V.add(WOOD[2], 0, 0.2, 3.2, 14, 0.05, 0.05); for (let x = -6.6; x < 7; x += 1.1) V.add(WOOD[3], x, 0, 3.2, 0.06, 0.5, 0.06);
    // ---- the city behind him: terraces of flat roofs climbing to the temple, windows lit
    [[4.7, 0.12, 1.9], [6.9, 0.8, 1.6], [9.3, 1.5, 1.7], [12.1, 2.25, 1.8], [15.3, 3.1, 1.9], [19, 4.0, 2.1], [23.2, 4.9, 2.2]].forEach(([z, top, tall], r) => {
      const X = 4.5 + 0.62 * z;
      for (let x = -X - 0.8 * hh(r * 3.1), i = 0; x < X; i++) {
        const j = r * 17 + i, w = (1.15 + 0.9 * hh(j * 2.3)) * (1 + r * 0.06), h = tall + 0.5, y1 = top + 0.5 * (hh(j * 3.7) - 0.35), y0 = y1 - h, zz = z + 0.5 * (hh(j * 5.9) - 0.5), cx = x + w / 2; x += w + (hh(j * 7.1) < 0.25 ? 0.3 : 0.02); if (r === 6 && Math.abs(cx) < 2.6) continue;
        const wn = w > 1.5 ? 2 : 1, holes = []; for (let k = 0; k < wn; k++) if (hh(j * 11 + k) < 0.8) { const u = cx + (k - (wn - 1) / 2) * w * 0.48, ww = 0.15 + 0.03 * r, yy = y1 - 0.62 - 0.12 * hh(j + k); holes.push([u - ww, u + ww, yy, yy + 0.34 + 0.02 * r]); }
        wall(V, 'x', zz, -1, cx - w / 2, cx + w / 2, y1, { y0, sd: j, dep: 0.12, bw: 0.26 + 0.03 * r, bh: 0.155 + 0.012 * r, foot: 1, holes, m: 0.98 }); holes.forEach((q, k) => litWindow(S, 'x', zz, -1, q, { heads: 0, sd: j * 3 + k, lamp: 0 })); V.add(pick(STONED, hh(j)), cx, y0, zz + 1.02, w - 0.03, h - 0.05, 1.78);
        for (let a = cx - w / 2 + 0.11, k = 0; a < cx + w / 2; a += 0.22, k++) V.add(pick(STONE, hh(j + k * 3)), a, y1, zz + 0.07, 0.214, 0.12 + 0.03 * hh(j + k), 0.16);
        if (hh(j * 13) < 0.3) jar(V, cx + 0.2 * w, y1, zz + 0.4, 1.6); if (hh(j * 19) < 0.22) { V.add(pick(STONE, hh(j * 2)), cx - w * 0.15, y1, zz + 1.0, w * 0.5, 0.62, 0.8); O.add('#ffb850', cx - w * 0.15, y1 + 0.2, zz + 0.585, 0.2, 0.24, 0.03); }
      }
    });
    for (const [x, y, z] of [[-2.2, 0.4, 5.9], [2.4, 0.5, 5.9], [0.3, 1.2, 8.3], [-4.6, 2.0, 11], [4.2, 2.0, 11], [-0.8, 3.4, 14.4]]) R.lamp(x, y, z, 3.6, [0.8, 0.4, 0.15], 'city'); V.add('#33302c', 0, -3.2, 15, 60, 1, 24);
    const tz = 25.5, ty = 4.6; V.add(STONE[2], 0, ty - 2, tz + 1.5, 6.4, 2.5, 4.6, 0, 1.1); wall(V, 'x', tz, -1, -1.9, 1.9, ty + 4.2, { y0: ty, sd: 77, bw: 0.4, bh: 0.26, foot: 1, dep: 0.3, holes: [[-0.55, 0.55, ty, ty + 2.2]], m: 1.15 }); V.add(STONE[0], 0, ty, tz + 2.4, 3.6, 4.1, 4.2);
    O.add('#f0a83a', 0, ty, tz + 0.2, 1.1, 2.2, 0.05); O.add('#a8641c', 0, ty, tz + 0.16, 0.04, 2.2, 0.03); for (let k = -4; k <= 4; k++) V.add(STONE[2], k * 0.45, ty + 4.2, tz + 0.15, 0.26, 0.24, 0.3, 0, 1.15);
    for (const s of [-1, 1]) { for (let k = 0; k < 8; k++) V.add(BRONZE[k % 3], s * 0.95, ty + k * 0.3, tz - 0.5, 0.3, 0.3, 0.3, 0, 1.6); V.add(BRONZE[2], s * 0.95, ty + 2.4, tz - 0.5, 0.46, 0.3, 0.46, 0, 1.6); } R.lamp(0, ty + 1.2, tz - 1.6, 4.5, [1.2, 0.66, 0.26], 'city'); gl.spr('#ffb04a', 0, ty + 1.2, tz - 0.8, 6, 5, 0.34, 'win');
    V.done(); O.done(); gl.flat('#8fa8ff', 0, 0.012, 0.2, 3, 2.4, 0.1, 'moon'); gl.flat('#ffa048', 0, 0.014, 2.3, 4.6, 2.4, 0.2, 'fill');
    for (const [c, w, h, o] of [['#fff4cc', 5.5, 5.5, 1], ['#ffd07c', 17, 13, 0.75], ['#ff9a5c', 46, 20, 0.42]]) gl.spr(c, ...SUN, w, h, o, 'sun'); gl.spr('#ffbe74', SUN[0] * 0.7, 4.6, -33.5, 20, 7, 0.3, 'sun');   // the sun behind the ridge and its haze in front of it
    return { frame(k2, n, M, t) {
      const k = clamp(M.key ?? 0), b = M.bulb ?? 1, dim = 1 - 0.82 * k, L = (l) => (l.id === 'star' ? (1 - k) * (0.8 + 0.2 * Math.sin(t * 1.3 + l.s * 2)) : l.id === 'moon' ? 1 - k : l.id === 'sun' ? k * k : b * dim * flick(t, l.s ?? l.i));
      dawn(k); toDay(R, NIGHT, k, DAWNW); R.set(L); gl.set(L); flamesF(S, t, lerp(1, 0.55, k)); HL.frame({ fires: M.fires ?? (k > 0.5 ? 0 : 1), tents: M.tents ?? (k > 0.5 ? 0 : 1), smoke: M.smoke ?? (k > 0.5 ? 1 : 0), wind: M.wind ?? 0, key: k }, t);
    } };
  }

  // ============================================================ hezTemple ====================================================
  function makeHezTemple(grp) {
    const C = HEZTEMPLE, F = C.stepH, Z = C.doorZ, DW = C.doorW / 2, DH = C.doorH, S = stg(grp), { V, O, R, gl } = S; nightSky(grp, S.T.canvasTex, gl.spr); const dawn = dawnSky(grp, S.T.canvasTex);
    R.lamp(0, 1.9, -0.5, 2.5, [0.95, 0.62, 0.3], 'fill'); R.lamp(0.2, 1.3, 1.5, 2.6, [0.62, 0.4, 0.22], 'fill');
    const hg = new THREE.Group(); hg.rotation.y = Math.PI; hg.position.set(0, -2.3, 12); grp.add(hg); const HL = hills(hg, S.T.canvasTex, { road: false, ridge: false, wide: 0.2, half: (d) => 9 + 0.6 * d });
    // ---- the front: courses of white stone with a band of cedar beams, narrow high windows
    const XW = 4.6, TOP = 5.4, hole = [-DW - 0.16, DW + 0.16, 0, F + DH + 0.16], holes = [hole, [-3.1, -2.8, 2.1, 3.2], [2.8, 3.1, 2.1, 3.2]], POST = ['#8a5f3a', '#825733', '#936943'], WH = ['#e6d8ba', '#dccdac', '#efe3c8', '#d2c29e', '#e0d1b2'];
    wall(V, 'x', Z, 1, -XW, XW, TOP, { pal: WH, sd: 51, bw: 0.4, bh: 0.21, dep: 0.26, holes, foot: 0.85 }); for (const y of [1.04, 3.6]) for (let x = -XW + 0.2, i = 0; x < XW; x += 0.4, i++) if (Math.abs(x) > DW + 0.3 || y > 3) V.add(pick(CEDAR, hh(i * 3 + y)), x, y, Z + 0.015, 0.394, 0.13, 0.06, 0, 1.15);
    for (const s of [-1, 1]) litWindow(S, 'x', Z, 1, [s * 2.95 - 0.15, s * 2.95 + 0.15, 2.1, 3.2], { heads: 0, sd: 5 + s, lamp: 0.5 });
    for (let x = -XW + 0.15, i = 0; x < XW; x += 0.3, i++) { V.add(pick(WH, hh(i)), x, TOP, Z - 0.05, 0.29, 0.14, 0.4); if (i % 2) V.add(pick(WH, hh(i * 3)), x, TOP + 0.14, Z - 0.05, 0.29, 0.2, 0.3); }
    // door frame: olive wood posts and lintel, already bare, with the old nail holes
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { V.add(pick(POST, hh(i * 3 + s)), s * (DW + 0.08), F + i * DH / 10, Z - 0.02, 0.16, DH / 10 - 0.004, 0.34, 0, 1.2); V.add('#3a2416', s * (DW + 0.08), F + (i + 0.5) * DH / 10, Z + 0.152, 0.022, 0.022, 0.006); }
    for (let i = 0; i < 8; i++) V.add(pick(POST, hh(i * 5)), -DW - 0.16 + (i + 0.5) * (C.doorW + 0.32) / 8, F + DH, Z - 0.02, (C.doorW + 0.32) / 8 - 0.004, 0.17, 0.36, 0, 1.2);
    // porch platform and three steps, court paving, low terrace wall at the far side
    const pz1 = Z + 0.56, XP = 1.95; pave(V, -XP, XP, Z - 0.28, pz1, 0.28, 13, () => 1.12, WH, F);
    for (let i = 1; i < C.steps.n; i++) for (let a = 0; a < 13; a++) V.add(pick(WH, hh(a * 3 + i * 7)), -XP + (a + 0.5) * XP * 2 / 13, 0, pz1 + (i - 0.5) * C.steps.run, XP * 2 / 13 - 0.005, F - i * C.steps.rise - 0.003 * hh(a + i), C.steps.run, 0, 1.08);
    pave(V, -6, 6, pz1 + 0.44, 6.2, 0.3, 15, (x, z) => 0.86 + 0.16 * ss(3, 0.4, Math.hypot(x, z))); for (const s of [-1, 1]) pave(V, s > 0 ? XP : -6, s > 0 ? 6 : -XP, Z, pz1 + 0.44, 0.3, 17 + s); V.add('#4c4234', 0, -2.2, 2, 13, 1.88, 9);
    wall(V, 'x', 6.2, -1, -6, 6, 0.3, { sd: 55, bw: 0.3, bh: 0.15, dep: 0.25 }); for (let a = -5.9, i = 0; a < 6; a += 0.3, i++) V.add(pick(WH, hh(i)), a, 0.3, 6.32, 0.294, 0.05, 0.34);
    for (const s of [-1, 1]) { wall(V, 'z', s * 4.3, -s, Z, 6.2, 1.9, { sd: 57 + s, bw: 0.36, bh: 0.2, pal: WH, dep: 0.25 }); for (const z of [-0.6, 0.9, 2.4, 3.9]) { for (let k = 0; k < 8; k++) V.add(pick(WH, hh(k + z)), s * 3.5, k * 0.27, z, 0.28, 0.268, 0.28); V.add(WH[2], s * 3.5, 2.16, z, 0.4, 0.1, 0.4); } V.add(CEDAR[0], s * 3.8, 2.26, 1.7, 1.1, 0.14, 6.6, 0, 1.1); }
    // the two bronze pillars: rings, net and pomegranates, lily tops
    for (const [x, , z] of C.pillars) {
      V.add(BRONZE[1], x, F, z, 0.46, 0.12, 0.46, 0, 1.25); V.add(BRONZE[2], x, F + 0.12, z, 0.4, 0.07, 0.4, 0, 1.25);
      for (let k = 0; k < 16; k++) { const y = F + 0.19 + k * 0.155, c = k % 5 === 4 ? BRONZE[1] : BRONZE[k % 2 ? 0 : 2]; V.add(c, x, y, z, 0.32, 0.154, 0.22, 0, 1.3); V.add(c, x, y, z, 0.22, 0.153, 0.32, 0, 1.3); V.add(c, x, y, z, 0.28, 0.1525, 0.28, 0, 1.3); }
      const y = F + 0.19 + 16 * 0.155; V.add(BRONZE[3], x, y, z, 0.4, 0.06, 0.4, 0, 1.3); V.add(BRONZE[0], x, y + 0.06, z, 0.44, 0.24, 0.44, 0, 1.3);
      for (let q = 0; q < 2; q++) for (let k = -2; k <= 2; k++) for (const [a, b] of [[k * 0.09, 0.23], [0.23, k * 0.09], [-0.23, k * 0.09], [k * 0.09, -0.23]]) V.add(q ? '#d99a48' : BRONZE[3], x + a, y + 0.1 + q * 0.11, z + b, 0.05, 0.055, 0.05, 0, 1.35);
      [0.36, 0.44, 0.54].forEach((w, i) => V.add(BRONZE[2], x, y + 0.3 + i * 0.07, z, w, 0.07, w, 0, 1.35));
    }
    for (const s of [-1, 1]) bowl(S, s * 1.14, -0.62, 0, 0.6, 0.9, 'bowl', { lamp: 1.25, r: 2.8 });
    jar(V, -2.45, 0, -0.9, 2.2); jar(V, -2.2, 0, -1.15, 1.5); jar(V, 2.4, 0, -0.95, 2.0); for (const [x, z, s] of [[-2.7, 0.5, 1.6], [2.75, 0.5, 1.7]]) jar(V, x, 0, z, s); basket(V, 2.6, 0, 1.2, 0.15, 5);
    V.done(); O.done(); gl.flat('#ffa850', 0, 0.016, 0.3, 3.4, 2.8, 0.2, 'fill'); gl.flat('#ffb050', 0, F + 0.016, Z + 0.3, 2.4, 0.8, 0.22, 'fill');
    // ---- inside: stone floor, cedar panels with carved palms and flowers, beams; the light stands behind the lens
    const IR = rig({ amb: [0.1, 0.078, 0.095], moon: [0.03, 0.035, 0.07], md: [0, 0.4, 0.9] }), I = kit(grp, IR), ig = glows(grp, S.T.canvasTex), X = 2.3, B = -8.8, H = 3.5, zi = Z - 0.28, FLR = ['#c2a988', '#b59b7a', '#cdb594', '#a88e6e', '#bba180'], CP = { y0: F, pal: CEDAR, dark: CEDAR, foot: 1 };
    IR.lamp(0, 1.9, -6.1, 4.6, [2.1, 1.28, 0.6], 'lens'); IR.lamp(0, 1.1, -4.3, 2.2, [0.85, 0.52, 0.25], 'lens'); IR.lamp(0, 1.2, Z - 0.2, 1.5, [0.22, 0.32, 0.72], 'cool'); IR.lamp(0, 1.0, C.kneel[2] + 0.1, 1.5, [0.85, 0.52, 0.25], 'lens');
    pave(I, -X, X, B, zi, 0.33, 19, () => 1, FLR, F); I.add('#4a2f1c', 0, F - 0.3, (B + zi) / 2, 2 * X, 0.27, zi - B); wall(I, 'x', zi, -1, -X, X, H, { ...CP, bw: 0.3, bh: 0.5, dep: 0.1, jit: 0.01, sd: 63, holes: [hole] }); wall(I, 'x', B, 1, -X, X, H, { ...CP, bw: 0.3, bh: 0.5, sd: 64 });
    for (const s of [-1, 1]) {
      wall(I, 'z', s * X, -s, B, zi, H, { ...CP, bw: 0.26, bh: 0.6, jit: 0.012, sd: 65 + s });
      for (let q = 0; q < 6; q++) { const z0 = zi - 0.55 - q * 1.08; for (let j = 0; j < 20; j++) for (let i = 0; i < 12; i++) { const a = HEZ_DOOR.art[19 - j][i]; if (a !== '.' && a !== '#') I.add(CEDAR[2], s * (X - 0.012), F + 0.5 + j * 0.08, z0 + (i - 5.5) * 0.07, 0.04, 0.079, 0.069, 0, 1.35); } }
    }
    I.add('#2a180e', 0, H + 0.1, (B + zi) / 2, 2 * X + 0.3, 0.08, zi - B + 0.2); for (let z = B + 0.4; z < zi; z += 0.8) I.add(pick(CEDAR, hh(z)), 0, H - 0.06, z, 2 * X, 0.18, 0.2);
    I.done(); ig.flat('#ffb65c', 0, F + 0.012, -4.4, 3.4, 3.8, 0.3, 'lens'); ig.flat('#ffc070', 0, F + 0.013, C.kneel[2], 2.2, 1.5, 0.3, 'lens'); ig.flat('#7f9cff', 0, F + 0.012, Z - 0.5, 1.7, 1.3, 0.22, 'cool');
    const NM = 22, mo = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.5, fog: false, depthWrite: false }), NM), M4 = new THREE.Matrix4(); mo.frustumCulled = false; grp.add(mo);
    // ---- the leaves: bare planks with the pale ghost and nail holes of the sheet; gold tiles counted bottom row first. Own rig: court light when shut, lens light when open
    const LR = rig(NIGHT); for (const l of R.L.filter((q) => q.id === 'bowl' || q.id === 'fill')) { const q = R.u.uL.value[l.i]; LR.lamp(q.x, q.y - G, q.z, q.w, l.c, 'out'); } LR.lamp(0, 1.5, -5.6, 5.2, [2.0, 1.22, 0.58], 'in'); LR.lamp(0, 1.0, -1.2, 1.4, [0.1, 0.16, 0.4], 'cool');
    const { nx, ny, art } = HEZ_DOOR, lw = DW - 0.008, tw = lw / nx, th = DH / ny, WB = ['#9a6d45', '#8c603a', '#a87a50', '#7e5532'];
    const leaves = [-1, 1].map((s) => {
      const g = new THREE.Group(), K = kit(g, LR, { base: 0 }), Q = kit(g, LR, { base: 0 }), ux = (a) => -s * a; g.position.set(s * DW, G + F, Z - 0.1); grp.add(g);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) K.add(pick(WB, hh(i * 3.7 + j * 1.9 + s)), ux((i + 0.5) * lw / 6), 0.01 + j * (DH - 0.02) / 5, 0, lw / 6 - 0.005, (DH - 0.02) / 5 - 0.003, 0.06, 0, 1.12 + 0.1 * hh(i + j * 7));
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = art[19 - (j % 20)][i]; if ('fotO'.includes(a) && hh(i * 3 + j * 7 + s) < 0.9) K.add('#c79b68', ux((i + 0.5) * tw), j * th, 0.031, tw * 0.96, th * 0.96, 0.006, 0, 1.05); if (a === '#' && (i + j) % 4 === 0) K.add('#35200f', ux((i + 0.5) * tw), (j + 0.35) * th, 0.033, 0.016, 0.016, 0.006); }
      for (const [i, j, w] of [[0, 0, 5], [0, 1, 3], [0, 2, 2], [9, 0, 3], [11, 39, 1], [10, 38, 1], [0, 37, 1], [0, 21, 1], [11, 17, 1], [11, 18, 1]]) for (let k = 0; k < w; k++) K.add(pick(HEZ_DOOR.gold, hh(i + j + k)), ux((i + k + 0.5) * tw), j * th, 0.034, tw * 0.98, th * (0.6 + 0.4 * hh(k + j)), 0.012, 0, 1.2);   // torn scraps left under the nails
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [c, d, m] = hezGold(i, j); Q.add(c, ux((i + 0.5) * tw), j * th, 0.04 + d / 2, tw - 0.001, th - 0.001, 0.016 + d, 0, m * 1.4); }
      K.add('#b87a34', ux(lw - 0.07), DH * 0.42, 0.06, 0.03, 0.16, 0.05, 0, 1.3); K.done(); Q.done(); return { g, K, Q, s };
    });
    return { frame(k2, n, M, t) {
      const d = clamp(M.door ?? 0), gold = clamp(M.gold ?? 1), glow = M.glow ?? 1, b = M.bulb ?? 1, k = clamp(M.key ?? 0), L = (l) => (l.id === 'star' ? (1 - k) * (0.8 + 0.2 * Math.sin(t * 1.3 + l.s * 2)) : b * flick(t, l.s ?? l.i)), J = (l) => (l.id === 'cool' ? 0.3 + 0.7 * d : glow * (0.98 + 0.02 * Math.sin(t * 1.4 + 1)));
      dawn(k); toDay(R, NIGHT, k); flamesF(S, t); R.set(L); gl.set(L); IR.set(J); ig.set((l) => J(l) * (l.id === 'cool' ? d : 1)); LR.set((l) => (l.id === 'out' ? b * flick(t, l.i) * (1 - 0.85 * d) : l.id === 'in' ? d * glow : d));
      leaves.forEach(({ g, K, Q, s }) => { g.rotation.y = -s * d * C.swing * Math.PI / 180; g.updateMatrix(); K.uM.value.copy(g.matrix); Q.uM.value.copy(g.matrix); const share = s < 0 ? clamp(gold * 2 - 1) : clamp(gold * 2); Q.mesh.count = Math.round(share * ny) * nx; Q.mesh.visible = share > 0.01; });
      HL.frame({ fires: M.fires ?? 1, tents: M.tents ?? 0.55, smoke: M.smoke ?? 0, key: k }, t);
      for (let i = 0; i < NM; i++) { const p = hh(i * 2.9) + t * 0.008, u = p - Math.floor(p), z = (0.004 + 0.004 * hh(i * 3.1)) * Math.sin(Math.PI * u); M4.makeScale(z, z, z); M4.setPosition((hh(i * 1.7) - 0.5) * 2.4, G + F + 0.5 + 1.5 * u, -5 + 2 * hh(i * 4.3)); mo.setMatrixAt(i, M4); } mo.instanceMatrix.needsUpdate = true; mo.visible = d > 0.2;
    } };
  }
  return { makeHezWall, makeHezTemple };
}
