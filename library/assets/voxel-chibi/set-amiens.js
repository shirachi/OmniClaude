// @reel half-a-coat
// set-amiens.js: the two sets of `half-a-coat` (Martin of Tours, Amiens, about AD 334). Nothing modern, no weapons, no readable text, no people built in. Proof: reels/_set_amiens_proof (perf g1, r1; strip qa/sheets/amiens_strip.png).
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'amiensGate' | 'martinRoom';
//   import { AMIENS_GATE, MARTIN_ROOM, amiensMood } from '../../../library/assets/voxel-chibi/set-amiens.js';
//   export const mood = (f) => amiensMood('amiensDusk', { snowUp: 0.2 });      or      amiensMood('martinNight', { warm: k, open: k2 })
//   Use amiensMood, not moodMix (it drops the keys) and not a bare spread: warm and open also turn the card light and the grade from blue to gold.
// KEYS amiensDusk (defaults in brackets; each runs 0..1 and may be animated)
//   snowUp [0.2]  drifts climb the doors, the cart and the tower feet. 0 = trodden street with ruts and footprints, 1 = everything buried to the latches. The floor at HERE rises about 5 cm only past 0.45.
//   torch [1]     both wall torches; [left, right] for one each: { torch: [0, 1] } puts the left one out.      door [1]  the right-hand house door, 1 = open with light on the snow.
//   lit [1]       every window and the far doorway.      snow [1]  amount of falling snow.      snowT  seconds of the snow and flame clock (default: shot-local f / 30).
//   LOOP: all movement here is a closed form of that clock. For a last frame equal to frame 0 of another shot pass { snowT: (f - lastF) / 30 }.
// KEYS martinNight:  warm [0]  gold light: window first, then a window-shaped patch runs over the floor (about 0.2..0.6) and reaches the straw and the coat's edge (0.7..1).
//   open [0]  the wall dissolves block by block from the window outward (in frame gone at about 0.85) onto a pale floor, cloud banks and even gold haze; no disc, no halo. Floor boards and bed stay. Keep warm at 1 while opening. snow falls behind the window.
// PLACES (ground points [x, y, z]; chibi metres, ground y -0.8, az 0 looks toward -z)
//   AMIENS_GATE: clear square |x| < 2, z -1.6..2.4 round HERE; arch 1.8 wide, 2.35 high at z -3.4, street behind it to z -13. man = the begging man, right of the arch, manSeat = same on the stone ledge; gift = the two marks for the coat;
//     crowd = four marks in front of the arch; walk = passers' line across; torches, door, window, cart = things to look at.
//   MARTIN_ROOM: lie and sit are whole poses (spread them, add expr); bed top 0.3; dream = where the figure stands, 1.9 m behind the bed, on the boards.
// CAMERAS THAT WORKED (cams.* = { pos, look, fov, at, az, dist, h, lookH }: use as they are, or orbit(C.at, { ...C, az: 10 }))
//   gate: hook (mid, arch frames the head), vista (empty street, all four keys read in it), street (through the arch, down the street), man, side (az 42), wide, gift. hook also at az -35 (open door behind) and az 35 (cart and window behind) with dist 4, fov 42.
//   room: bed (window, floor strip, whole bed; face above y 1120), close, dream (over the sitter's shoulder). bed also at az -18 and 18.
// LIMITS  gate: az -35..48, dist up to 4.5 off axis, eye height; there is no fourth side (never look toward +z), and below h 0.5 the near drifts hide the feet. A shot past az 48 needs its own check.
//   room: az -20..20, camera |x| < 1.9, h under 2.2 (beams). A card is unlit: the light patch crosses the straw, not the figure, so light on the coat itself belongs to the cloth prop.
// Light: every block is lit in stage space by virtual lamps in the shader (no scene lights). Pure function of (mood, clock).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
export const GROUND = -0.8;
const G = GROUND;
/** a checked camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });

export const AMIENS_GATE = {
  wallZ: -3.4, arch: { r: 0.9, spring: 1.45, crown: 2.35, depth: 1.2 }, clear: { x: [-2, 2], z: [-1.6, 2.4] },
  martin: [0, G, 0], man: [1.3, G, -2.35], manSeat: { pos: [1.3, G, -2.52], y: 0.13, sit: 1 }, gift: { martin: [-0.3, G, -1.9], man: [0.34, G, -1.98] },
  crowd: [[-0.95, G, -1.5], [-0.42, G, -1.95], [0.5, G, -1.9], [1.0, G, -1.45]], walk: [[-3.4, G, -0.6], [3.4, G, -0.6]], street: [[0, G, 1.6], [0, G, -12]],
  torches: [[-1.2, G + 1.62, -3.2], [1.2, G + 1.62, -3.2]], door: [2.32, G, -2.0], window: [-2.34, G + 1.0, -2.0], cart: [-2.15, G, -1.4],
  cams: { hook: cam0([0, G, 0], 0, 2.95, 0.72, 0.56, 38), vista: cam0([0, G, -2.4], 0, 11.2, 2.3, 1.2, 46), street: cam0([0, G, -8.4], 0, 5.2, 1.5, 0.8, 50), man: cam0([1.02, G, -2.35], -8, 3.3, 0.78, 0.6, 40), side: cam0([1.05, G, -1.95], 42, 3.9, 0.72, 0.64, 42), wide: cam0([0, G, -1.2], 0, 6.2, 1.15, 0.85, 46), gift: cam0([0, G, -1.95], 18, 2.7, 0.8, 0.6, 38) },
};
export const MARTIN_ROOM = {
  x: 2.1, back: -2.4, h: 2.35, window: [-0.82, 0.02, 1.0, 1.72], bed: { x: [-0.62, 0.66], z: [-0.52, 0.16], top: 0.3 },
  lie: { pos: [0.1, G, -0.14], y: 0.24, roll: 90, rollHalf: 0.2, headUp: 0.3, yaw: 0, arms: { L: { a: -24, b: 0 }, R: { a: -20, b: 0 } } },
  sit: { pos: [-0.34, G, -0.1], y: 0.2, sit: 1, yaw: -20 }, dream: [0.28, G, -2.0], floorZ: -0.6,
  cams: { bed: cam0([0, G, -0.3], 0, 4.3, 1.75, 0.44, 40), close: cam0([0.12, G, -0.2], 0, 2.5, 1.0, 0.42, 38), dream: cam0([0, G, -1.2], 0, 3.7, 0.95, 0.62, 40) },
};
const SPOT = (room, ok) => ({ at: [-110, 150, -100], yaw: 70, k: 1.7, ok, room });
export const AMIENS_GATE_SPOT = SPOT('amiensGate', [-35, 60]), MARTIN_ROOM_SPOT = SPOT('martinRoom', [-20, 20]);
export const AMIENS_MOODS = {
  amiensDusk:  { gain: '#eef2ff', lift: '#05070f', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#f2f4ff', fjExposure: 1.0, card: [0.86, 0.92, 1.04], fog: '#56648c', snow: 1, snowUp: 0.2, torch: 1, door: 1, lit: 1 },
  martinNight: { gain: '#e6ecff', lift: '#04060f', sat: 1.06, exposure: 1.0, vig: 0.34, hour: 23.5, fjGain: '#eef1ff', fjExposure: 1.0, card: [0.72, 0.81, 1.02], snow: 1, warm: 0, open: 0 },
};
/** a mood with its keys, card light included: amiensMood('amiensDusk', { snowUp: 1, torch: 0 }) or amiensMood('martinNight', { warm: k, open: k }). Use this, not a plain spread: warm and open also turn the card light from blue to gold. */
export function amiensMood(name, keys = {}) {
  const m = { ...AMIENS_MOODS[name], ...keys }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), c01 = (v) => Math.min(1, Math.max(0, v ?? 0));
  if (name === 'martinNight' && !keys.fjGain) m.fjGain = '#' + mix(mix([238, 241, 255], [255, 240, 214], c01(m.warm)), [255, 243, 220], c01(m.open)).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  if (name === 'martinNight' && !keys.card) m.card = mix(mix(m.card, [1.0, 0.89, 0.74], c01(m.warm) * 0.8), [1.06, 0.97, 0.84], c01(m.open));
  return m;
}

export function amiensSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _v = new THREE.Vector3(), fr = (v) => v - Math.floor(v);
  // ---- virtual light rig (no scene lights): ambient + sky key + n lamps in stage space, depth haze, optional window beam
  function rig({ amb, moon = [0, 0, 0], md = [-0.42, 0.75, 0.5], fog = null, near = 6, far = 26, fmax = 0.8, beam = null }) {
    const V3 = (a) => new THREE.Vector3(...a), L = [], u = { uAmb: { value: V3(amb) }, uMoon: { value: V3(moon) }, uMd: { value: V3(md).normalize() }, uL: { value: [] }, uC: { value: [] }, uFogC: { value: new THREE.Color(fog ?? '#000000') }, uFogR: { value: new THREE.Vector3(near * 1.7, far * 1.7, fog ? fmax : 0) } };
    if (beam) Object.assign(u, { uBw: { value: new THREE.Vector4(...beam.win) }, uBz: { value: beam.z }, uBd: { value: V3([0, -1, 1]) }, uBc: { value: V3([0, 0, 0]) } });
    return { u, L, beam,
      lamp(x, y, z, r, c, id = null) { L.push({ c, id, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(V3(c)); },
      set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
  }
  function litMaterial(R, uM) {
    const n = R.L.length, b = !!R.beam, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, R.u, { uM });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vDep; uniform mat4 uM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (uM * instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(uM) * mat3(instanceMatrix) * normal;').replace('#include <project_vertex>', '#include <project_vertex>\n vDep = -mvPosition.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vDep; uniform vec3 uAmb, uMoon, uMd, uFogC, uFogR; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];${b ? ' uniform vec4 uBw; uniform float uBz; uniform vec3 uBd, uBc;' : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.8 + 0.32 * N.y + 0.12 * N.z) + uMoon * max(0., dot(N, uMd));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
${b ? ` { float s = vSP.z - uBz; vec2 w = vSP.xy - uBd.xy * s; float e = .03 + .035 * s; vec2 c = (uBw.xz + uBw.yw) * .5;
   float m = smoothstep(uBw.x - e, uBw.x + e, w.x) * (1. - smoothstep(uBw.y - e, uBw.y + e, w.x)) * smoothstep(uBw.z - e, uBw.z + e, w.y) * (1. - smoothstep(uBw.w - e, uBw.w + e, w.y));
   m *= 1. - .6 * (1. - smoothstep(.012, .012 + e, abs(w.x - c.x))); m *= 1. - .6 * (1. - smoothstep(.012, .012 + e, abs(w.y - c.y)));
   li += uBc * m * step(0.02, s) * (.25 + .75 * max(0., dot(N, normalize(-uBd)))); }` : ''}
 diffuseColor.rgb = mix(diffuseColor.rgb * li, uFogC, uFogR.z * smoothstep(uFogR.x, uFogR.y, vDep));`);
    };
    m.customProgramCacheKey = () => `amiens${n}${b}`; return m;
  }
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry | [rx, ry, rz], m): x z centre, y0 bottom above the ground. One instanced mesh. R null = self-lit blocks. each(fn) rewrites the matrices: fn(i, a) -> [scale, dx, dy, dz] or null */
  function kit(grp, R, { base = G, gain = 1 } = {}) {
    const A = [], uM = { value: new THREE.Matrix4() }, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const put = (im, i, a, k = 1, dx = 0, dy = 0, dz = 0) => { const r = a[7]; e.set(...(Array.isArray(r) ? r : [0, r, 0])); im.setMatrixAt(i, M.compose(p.set(a[1] + dx, a[2] + dy, a[3] + dz), q.setFromEuler(e), s.set(a[4] * k, a[5] * k, a[6] * k))); };
    return { uM, A, mesh: null,
      add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, base + y0 + h / 2, z, w, h, d, ry, m]); },
      done() {
        const mat = R ? litMaterial(R, uM) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false }), im = new THREE.InstancedMesh(geo, mat, A.length);
        A.forEach((a, i) => { put(im, i, a); im.setColorAt(i, _c.set(a[0]).multiplyScalar(a[8])); });
        im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
      },
      each(fn) { A.forEach((a, i) => { const r = fn(i, a); if (r) put(this.mesh, i, a, ...r); }); this.mesh.instanceMatrix.needsUpdate = true; } };
  }
  const STONE = ['#a9a49c', '#9b978f', '#b6b1a8', '#8f8b85', '#a39c90'], STONED = ['#7b7874', '#6e6c6a', '#878380'], BRICK = ['#8c6f62', '#7f6459', '#97786a'], PAVE = ['#9c9a9c', '#8d8c91', '#a8a6a8', '#828288'], WOOD = ['#75523a', '#674731', '#805b40', '#593c29'];
  const PLAS = [['#b5ab9b', '#aca291', '#beb5a6', '#a59a88'], ['#a7a9a8', '#9b9f9f', '#b1b3b1', '#929696'], ['#b8a78c', '#ad9c82', '#c2b299', '#a39278']], SNOW = ['#eef3fb', '#e2eaf6', '#f6f9fd', '#d8e2f1'], ICE = ['#cfe2f5', '#bcd5ee'], TEAL = ['#4d6b72', '#44606a', '#577780'], CLAY = ['#a8694a', '#b5775a', '#965b40'], STRAW = ['#d9b860', '#c9a44c', '#e6ca7c', '#b8923e', '#d0ae58'], LIN = ['#d8cfbb', '#cbc1ab', '#e2dac8'];
  const WARM = [1.5, 0.74, 0.28], PANE = ['#f2a04c', '#ea9240', '#f8ae5c', '#ffbe70'];
  /** frame on a wall: origin (ox, oz), turned ry (0 faces +z), mirror s. put(K, tone, u, y0, out, wu, h, wo, m); at(u, out) -> [x, z] */
  function face(ox, oz, ry = 0, s = 1) {
    const c = Math.cos(ry), n = Math.sin(ry), at = (u, o) => [ox + s * u * c + o * n, oz - s * u * n + o * c];
    const put = (K, t, u, y0, o, wu, h, wo, m = 1) => { const [x, z] = at(u, o); K.add(t, x, y0, z, wu, h, wo, ry, m); }; put.at = at; put.ry = ry; return put;
  }
  /** coursed wall with clean holes [u0, u1, y0, y1] or arches { c, r, y0, spring }; band = every nth course in brick */
  function wall(K, put, u0, u1, h, { y0 = 0, holes = [], pal = STONE, dark = STONED, bw = 0.22, bh = 0.13, dep = 0.2, jit = 0.03, sd = 0, foot = 0.8, m = 1, band = 0, back = true } = {}) {
    const n = Math.round((h - y0) / bh), b = (h - y0) / n;
    for (let r = 0; r < n; r++) {
      const y = y0 + r * b, yc = y + b / 2, br = band && r % band === band - 1; let segs = [[u0, u1]];
      for (const H of holes) {
        let a, c; if (Array.isArray(H)) { if (!(yc > H[2] && yc < H[3])) continue; [a, c] = H; } else { if (yc < H.y0) continue; const q = yc < H.spring ? H.r : Math.sqrt(Math.max(0, H.r ** 2 - (yc - H.spring) ** 2)); if (q < 0.02) continue; a = H.c - q; c = H.c + q; }
        segs = segs.flatMap(([s, e]) => [[s, Math.min(e, a)], [Math.max(s, c), e]].filter(([x, z]) => z - x > 0.01));
      }
      for (const [s, e] of segs) {
        if (back) put(K, '#3b3a3c', (s + e) / 2, y, -dep + 0.004, Math.max(0.01, e - s - 0.06), b + 0.001, 0.02, m * 0.7);
        const W = br ? bw * 1.15 : bw;
        for (let a = s, i = 0; a < e - 0.001; i++) { const j = hh(sd + r * 7.31 + i * 3.17 + s * 5.1), q = hh(sd * 1.7 + r * 3.9 + i * 11.3); let w = W * (0.65 + 0.8 * j); if (e - a - w < W * 0.45) w = e - a; put(K, br ? pick(BRICK, j) : q < 0.14 ? pick(dark, j) : pick(pal, hh(q * 91 + r)), a + w / 2, y, -dep / 2 + jit * (q - 0.5), w - 0.006, b - 0.005, dep, m * (y < 0.35 ? lerp(foot, 1, clamp(y / 0.35)) : 1) * (0.92 + 0.16 * q)); a += w; }
      }
    }
  }
  /** snow lying along an edge: u0..u1 at height y, centred out o, depth d */
  const snowCap = (K, put, u0, u1, y, o, d, h = 0.09, sd = 0, st = 0.17) => { for (let a = u0, i = 0; a < u1 - 0.01; a += st, i++) { const w = Math.min(st, u1 - a); put(K, pick(SNOW, hh(i * 3.3 + sd)), a + w / 2, y, o + 0.02 * (hh(i * 5.1 + sd) - 0.5), w + 0.004, h * (0.65 + 0.7 * hh(i * 7.7 + sd)), d * (0.94 + 0.12 * hh(i * 2.3 + sd))); } };
  const icicles = (K, put, u0, u1, y, o, sd = 0, st = 0.1, len = 0.16) => { for (let a = u0, i = 0; a < u1; a += st * (0.6 + 0.8 * hh(i * 3.1 + sd)), i++) { const L = len * (0.25 + hh(i * 7.9 + sd)), w = 0.028; put(K, ICE[i % 2], a, y - L * 0.6, o, w, L * 0.6, w, 1.05); put(K, ICE[1], a, y - L, o, w * 0.5, L * 0.42, w * 0.5, 1.05); } };
  const jarAt = (V, x, z, s, snow = false) => { let y = 0; [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].forEach(([r, h], i) => { V.add(CLAY[i % 3], x, y, z, r * 2 * s, h * s, r * 1.4 * s, 0, 0.9); V.add(CLAY[(i + 1) % 3], x, y, z, r * 1.4 * s, h * s * 0.99, r * 2 * s, 0, 0.9); y += h * s; }); if (snow) V.add(SNOW[0], x, y, z, 0.11 * s, 0.05, 0.11 * s); };
  const radialT = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  function glows(grp, canvasTex) {
    const rt = radialT(canvasTex), L = [], keep = (m, o, id) => { grp.add(m); L.push({ m, o, id, s: L.length }); return m; };
    return {
      spr(hex, x, y, z, w, h, o, id = null) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = 3; return keep(m, o, id); },
      flat(hex, x, y, z, w, d, o, id = null, add = true) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.renderOrder = add ? 2 : 1; return keep(m, o, id); },
      set(fn) { for (const l of L) { l.m.material.opacity = l.o * fn(l); l.m.visible = l.m.material.opacity > 0.004; } } };
  }
  const flick = (t, s) => 0.94 + 0.06 * Math.sin(t * 7.1 + s * 2.1) * Math.sin(t * 3.3 + s);
  function dome(grp, canvasTex, stops, deco = null, r = 70, gain = 1) {
    const t = canvasTex(4096, 2048, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of stops) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); deco?.(c, w, h); });
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(gain, gain, gain), side: THREE.BackSide, fog: false, depthWrite: false })); t.magFilter = THREE.NearestFilter; m.position.y = G; m.renderOrder = -10; grp.add(m); return m;
  }
  /** snowfall in a box [x0, x1, y0, y1, z0, z1], a closed form of time T (seconds): same T = same flakes. px = flake size in metres */
  function snowfall(grp, n, [x0, x1, y0, y1, z0, z1], { px = 0.03, v = 0.5, slant = 0.12, cut = '' } = {}) {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([hh(i * 1.31 + 5), hh(i * 2.17 + 9), hh(i * 3.71 + 2)], i * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const u = { uT: { value: 0 }, uA: { value: 1 }, uH: { value: 1920 }, uC: { value: new THREE.Color('#eef4ff') } }, f = (x) => x.toFixed(3), H = y1 - y0;
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `uniform float uT, uH, uA; varying float vA; void main(){ vec3 s = position; float sp = ${f(v)} * (.7 + .6 * s.z), fall = mod(s.y * ${f(H)} - uT * sp, ${f(H)});
        vec3 p = vec3(${f(x0)} + mod(s.x * ${f(x1 - x0)} + ${f(slant)} * uT + .14 * sin(uT * .8 + s.y * 40.), ${f(x1 - x0)}), ${f(y0 + G)} + fall, ${f(z0)} + s.z * ${f(z1 - z0)} + .1 * cos(uT * .6 + s.x * 40.));
        vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z; vA = smoothstep(1.2, 2.6, d) * (.6 + .4 * fract(s.x * 91.7)) * step(fract(s.y * 37.3 + s.x * 11.), uA); ${cut}
        gl_PointSize = clamp(uH * .5 * projectionMatrix[1][1] * ${f(px * 1.7)} * (.55 + .9 * fract(s.y * 53.1)) / max(d, .1), 1.5, 26.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5 || vA < .01) discard; gl_FragColor = vec4(uC, vA * smoothstep(.5, .28, r)); }` }));
    const v2 = new THREE.Vector2(); m.onBeforeRender = (r) => { u.uH.value = r.getDrawingBufferSize(v2).y; }; m.frustumCulled = false; m.renderOrder = 3; grp.add(m);
    return (k, T) => { m.visible = k > 0.01; u.uA.value = k; u.uT.value = T + 40; };
  }

  // ============================================================ amiensGate =====================================================
  function makeAmiensGate(grp) {
    const T = tools(grp), gl = glows(grp, T.canvasTex), A = AMIENS_GATE, Z = A.wallZ, { r: AR, spring: AS, depth: AD } = A.arch;
    const R = rig({ amb: [0.092, 0.112, 0.168], moon: [0.085, 0.1, 0.142], fog: '#56648c', near: 7, far: 30, fmax: 0.72 });
    const V = kit(grp, R), W = kit(grp, null, { gain: 1.1 }), D = kit(grp, null, { gain: 1.1 }), front = face(0, Z);
    dome(grp, T.canvasTex, [[0, '#182040'], [0.2, '#28355f'], [0.32, '#435684'], [0.4, '#7383ab'], [0.45, '#a39fba'], [0.49, '#c9afb9'], [0.52, '#8c90ae'], [1, '#39456a']], (c, w, h) => {
      for (let i = 0; i < 700; i++) { const b = hh(i * 3.7); c.fillStyle = `rgba(225,233,255,${0.12 + 0.4 * b})`; c.fillRect(Math.floor(hh(i * 7.77) * w), Math.floor(hh(i * 5.13) * h * 0.3), b > 0.85 ? 5 : 3, b > 0.85 ? 5 : 3); }
      // block clouds: stepped heaps, pale on top, slate underneath
      for (let i = 0; i < 90; i++) { const x = Math.floor(hh(i * 4.1) * w / 9) * 9, y = Math.floor(h * (0.27 + 0.17 * hh(i * 2.9)) / 9) * 9, n = 12 + Math.floor(22 * hh(i * 6.1)), q = 0.1 + 0.16 * hh(i * 1.7); for (let k = 0; k < n; k++) { const e = Math.sin(Math.PI * (k + 0.5) / n), up = Math.round(e * (1.5 + 3.5 * hh(i * 9 + Math.floor(k / 3)))), dn = Math.round(e * 1.6); for (let m = -dn; m <= up; m++) { c.fillStyle = m >= up - 1 ? `rgba(222,214,228,${q * 1.5})` : `rgba(126,138,176,${q * 1.3})`; c.fillRect((x + k * 9) % w, y - m * 9, 9, 9); } } } }, 70, 0.72);
    // ---- torch lamps (lamps must all be in before V.done: the shader needs the count)
    for (const [i, q] of A.torches.entries()) { R.lamp(q[0], q[1] - G + 0.12, q[2] + 0.35, 2.1, [1.9, 0.86, 0.3], `t${i}`); R.lamp(q[0] * 1.1, 0.5, q[2] + 0.9, 1.7, [0.5, 0.24, 0.09], `t${i}`); }
    R.lamp(0, 1.4, -4.1, 1.6, [0.5, 0.26, 0.11], 'lit');
    // ---- the gate: banded stone, arch of wedge stones, gallery of small arches, cornices, merlons, two towers
    const gal = [-0.95, -0.32, 0.32, 0.95].map((c) => ({ c, r: 0.17, y0: 2.95, spring: 3.3 }));
    wall(V, front, -1.6, 1.6, 4.0, { sd: 1, bw: 0.25, bh: 0.135, dep: 0.3, jit: 0.035, band: 6, holes: [{ c: 0, r: AR, y0: 0, spring: AS }, ...gal] });
    for (let i = 0; i < 17; i++) { const a = Math.PI * (i + 0.5) / 17, q = AR + 0.13; V.add(pick(['#c2bcb0', '#b3ada2', '#cdc7bb'], hh(i * 3.7)), Math.cos(a) * q, AS + Math.sin(a) * q - 0.15, Z + 0.01, 0.2, 0.3, 0.24 + (i === 8 ? 0.1 : 0), [0, 0, a - Math.PI / 2], i === 8 ? 1.12 : 1); }
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) V.add(pick(['#bdb7ab', '#aea89d'], hh(i * 3 + s)), s * (AR + 0.1 + 0.02 * (i % 2)), i * AS / 8, Z, 0.2 + 0.05 * (i % 2), AS / 8 - 0.006, 0.26); V.add('#c9c3b7', s * (AR + 0.1), AS - 0.06, Z + 0.03, 0.3, 0.09, 0.3); snowCap(V, front, s * (AR + 0.1) - 0.14, s * (AR + 0.1) + 0.14, AS + 0.03, 0.16, 0.06, 0.04, s); }
    for (const [y, o, h] of [[2.66, 0.07, 0.1], [3.72, 0.06, 0.09]]) { for (let x = -1.6, i = 0; x < 1.59; x += 0.2, i++) V.add(pick(STONE, hh(i * 5 + y)), x + 0.1, y, Z + o, 0.196, h, 0.2); snowCap(V, front, -1.6, 1.6, y + h, o + 0.02, 0.16, 0.07, y); icicles(V, front, -1.5, 1.5, y, o + 0.08, y * 3, 0.13, 0.15); }
    for (const g of gal) { for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 0.5) / 7; V.add(pick(BRICK, hh(i + g.c)), g.c + Math.cos(a) * 0.22, 3.3 + Math.sin(a) * 0.22 - 0.05, Z + 0.015, 0.09, 0.1, 0.1, [0, 0, a - Math.PI / 2], 1.1); } V.add('#252c44', g.c, 2.9, Z - 0.29, 0.5, 0.7, 0.03); snowCap(V, front, g.c - 0.16, g.c + 0.16, 2.95, -0.04, 0.16, 0.08, g.c * 7, 0.08); }
    const merlons = (put, u0, u1, y, o, sd) => { const n = Math.round((u1 - u0) / 0.42), st = (u1 - u0) / n; for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * st; put(V, pick(STONE, hh(i * 3 + sd)), u, y, o, st * 0.62, 0.17, 0.24); put(V, pick(STONE, hh(i * 5 + sd)), u, y + 0.17, o, st * 0.6, 0.13, 0.235); snowCap(V, put, u - st * 0.33, u + st * 0.33, y + 0.3, o, 0.27, 0.12, sd + i, st * 0.33); } snowCap(V, put, u0, u1, y, o - 0.02, 0.2, 0.05, sd + 9); };
    merlons(front, -1.6, 1.6, 4.0, -0.12, 11);
    for (const s of [-1, 1]) {
      const cx = s * 2.28, hw = 0.74, zf = Z + 0.5, f = face(cx, zf), inn = face(cx - s * hw, zf - 0.75, -s * Math.PI / 2, s), TH = 4.75;
      const slit = [{ c: 0, r: 0.16, y0: 2.2, spring: 2.5 }, { c: -0.3, r: 0.14, y0: 3.6, spring: 3.9 }, { c: 0.3, r: 0.14, y0: 3.6, spring: 3.9 }];
      wall(V, f, -hw, hw, TH, { sd: 20 + s, bw: 0.26, bh: 0.135, dep: 0.3, jit: 0.035, band: 6, holes: slit }); wall(V, inn, -0.78, 0.74, TH, { sd: 24 + s, bw: 0.24, bh: 0.135, dep: 0.25, band: 6 }); wall(V, face(cx + s * hw, zf - 0.75, s * Math.PI / 2, 1), -0.78, 0.74, TH, { sd: 26 + s, bw: 0.3, bh: 0.135, band: 6, foot: 0.7 });
      for (const q of slit) { V.add('#232a42', cx + q.c, q.y0 - 0.02, zf - 0.28, 0.42, 0.6, 0.03); for (let i = 0; i < 5; i++) { const a = Math.PI * (i + 0.5) / 5; V.add(pick(BRICK, hh(i + q.c)), cx + q.c + Math.cos(a) * 0.2, q.spring + Math.sin(a) * 0.2 - 0.05, zf + 0.015, 0.1, 0.1, 0.1, [0, 0, a - Math.PI / 2], 1.1); } snowCap(V, f, q.c - 0.15, q.c + 0.15, q.y0, -0.03, 0.16, 0.08, q.c * 5 + s, 0.08); }
      for (const [y, h] of [[0, 0.22], [1.95, 0.1], [3.36, 0.1], [4.66, 0.12]]) { for (let i = 0; i < 8; i++) f(V, pick(STONE, hh(i * 5 + y)), -hw + (i + 0.5) * hw / 4, y, 0.05, hw / 4 - 0.005, h, 0.16); for (let i = 0; i < 8; i++) inn(V, pick(STONE, hh(i * 7 + y)), -0.74 + (i + 0.5) * 0.185, y, 0.05, 0.18, h, 0.16); snowCap(V, f, -hw - 0.05, hw + 0.05, y + h, 0.07, 0.13, 0.06, y + s); snowCap(V, inn, -0.7, 0.75, y + h, 0.07, 0.13, 0.06, y + s * 3); if (y) icicles(V, f, -hw, hw, y, 0.11, y * 5 + s, 0.14, 0.14); }
      merlons(f, -hw, hw, TH, -0.1, 30 + s); merlons(inn, -0.74, 0.74, TH, -0.1, 33 + s);
      for (let r = 0; r < 8; r++) { const q = (hw + 0.02) * (1 - r / 8.4); for (let i = 0; i < 5; i++) for (const e of [1, -1]) { V.add(pick(SNOW, hh(i * 3 + r * 7 + e)), cx - q + (i + 0.5) * q * 0.4, TH + 0.12 + r * 0.14, zf - 0.75 + e * (q - 0.09), q * 0.4 + 0.002, 0.15, 0.2, 0, 0.98); V.add(pick(SNOW, hh(i * 5 + r * 3 + e)), cx + e * (q - 0.09), TH + 0.12 + r * 0.14, zf - 0.75 - q + (i + 0.5) * q * 0.4, 0.2, 0.149, q * 0.4 + 0.002, 0, 0.98); } } V.add('#8f7a54', cx, TH + 1.2, zf - 0.75, 0.06, 0.26, 0.06);
      // city wall running on behind the houses
      wall(V, face(0, Z - 0.1, 0, s), 2.9, 9, 3.3, { sd: 41 + s, bw: 0.45, bh: 0.22, band: 5, dep: 0.4 }); snowCap(V, face(0, Z - 0.1, 0, s), 2.9, 9, 3.3, -0.2, 0.5, 0.14, 43 + s, 0.4);
      // passage: side walls, stepped vault, a heavy open door leaf folded back
      const pw = face(s * AR, Z - 0.3, -s * Math.PI / 2, s); wall(V, pw, -(AD - 0.3), 0, AS, { sd: 46 + s, dep: 0.2, m: 0.85 }); for (let i = 0; i < 4; i++) V.add(WOOD[i % 4], s * (AR - 0.05), 0.04, Z - 0.42 - i * 0.18, 0.05, AS + 0.2 - 0.02 * i, 0.172, 0, 0.9); for (const y of [0.3, 1.1]) V.add('#44444e', s * (AR - 0.085), y, Z - 0.69, 0.025, 0.07, 0.72);
    }
    for (let i = 0; i < 14; i++) { const a = Math.PI * (i + 0.5) / 14, q = AR + 0.09; for (let j = 0; j < 4; j++) V.add(pick(STONE, hh(i * 3 + j * 7)), Math.cos(a) * q, AS + Math.sin(a) * q - 0.1, Z - 0.4 - j * 0.24, 0.24, 0.2, 0.238, [0, 0, a - Math.PI / 2], 0.8); }
    wall(V, face(0, Z - AD, Math.PI), -1.6, 1.6, 3.9, { sd: 51, bw: 0.3, bh: 0.15, holes: [{ c: 0, r: AR + 0.13, y0: 0, spring: AS }] }); icicles(V, front, -0.6, 0.6, AS + 0.8, 0.02, 77, 0.17, 0.1);
    // ---- houses: window, shutter, door and roof helpers on any face
    const shutters = (put, u0, u1, y0, y1, open, sd) => { const w = (u1 - u0) / 2, h = y1 - y0, pal = sd % 2 ? TEAL : WOOD; for (const s of [-1, 1]) { const c = open ? (s < 0 ? u0 - w / 2 - 0.035 : u1 + w / 2 + 0.035) : (u0 + u1) / 2 + s * w / 2; for (let i = 0; i < 3; i++) put(V, pick(pal, hh(i * 3 + sd)), c + (i - 1) * w / 3, y0 - 0.02, 0.045, w / 3 - 0.006, h + 0.04, 0.035, 1.05); for (const q of [0.16, 0.74]) put(V, WOOD[3], c, y0 + h * q, 0.07, w - 0.03, 0.04, 0.02); } };
    const win = (put, u0, u1, y0, y1, { open = true, sd = 0, lamp = 0, K = W, id = 'lit' } = {}) => {
      const w = u1 - u0, h = y1 - y0, uc = (u0 + u1) / 2; if (open) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) put(K, pick(PANE, hh(i * 3 + j * 5 + sd)), u0 + (i + 0.5) * w / 4, y0 + j * h / 4, -0.15, w / 4, h / 4, 0.02, 1 - 0.36 * Math.hypot((i - 1.5) / 2, (j - 1.4) / 2)); put(V, WOOD[3], uc, y0, -0.1, 0.025, h, 0.03); put(V, WOOD[3], uc, y0 + h / 2 - 0.012, -0.1, w, 0.025, 0.03); }
      else put(V, '#20263a', uc, y0, -0.16, w, h, 0.02);
      shutters(put, u0, u1, y0, y1, open, sd); put(V, WOOD[1], uc, y1, 0.0, w + 0.14, 0.08, 0.14); put(V, STONE[2], uc, y0 - 0.06, 0.03, w + 0.12, 0.06, 0.16); snowCap(V, put, u0 - 0.05, u1 + 0.05, y0, 0.05, 0.1, 0.06, sd, 0.1); snowCap(V, put, u0 - 0.07, u1 + 0.07, y1 + 0.08, 0.02, 0.12, 0.06, sd + 3, 0.12); icicles(V, put, u0 - 0.04, u1 + 0.04, y1, 0.07, sd * 3, 0.1, 0.09);
      if (open) { const [gx, gz] = put.at(uc, 0.08); gl.spr('#ff9c44', gx, (y0 + y1) / 2, gz, w * 3, h * 2.6, 0.3, id); if (lamp) { const [lx, lz] = put.at(uc, 0.55); R.lamp(lx, (y0 + y1) / 2 - 0.15, lz, 1.6, WARM.map((v) => v * lamp), id); } } };
    const doorFrame = (put, u0, u1, h, sd) => { const uc = (u0 + u1) / 2, w = u1 - u0; put(V, WOOD[1], uc, h, 0, w + 0.24, 0.11, 0.18); for (const u of [u0 - 0.045, u1 + 0.045]) put(V, STONE[0], u, 0, 0, 0.09, h, 0.14); for (let i = 0; i < 3; i++) put(V, pick(STONE, hh(i + sd)), u0 + (i + 0.5) * w / 3, 0, 0.14, w / 3 - 0.005, 0.075, 0.3); snowCap(V, put, u0 - 0.12, u1 + 0.12, h + 0.11, 0.02, 0.16, 0.08, sd + 1, 0.13); icicles(V, put, u0, u1, h, 0.08, sd + 4, 0.1, 0.1); };
    const shutDoor = (put, u0, u1, h, sd) => { const w = u1 - u0, uc = (u0 + u1) / 2, n = 5, P = sd % 2 ? TEAL : WOOD; for (let i = 0; i < n; i++) put(V, pick(P, hh(i * 3 + sd)), u0 + (i + 0.5) * w / n, 0.06, -0.08, w / n - 0.006, h - 0.06, 0.05); for (const y of [0.24, 0.8]) put(V, WOOD[3], uc, y, -0.04, w - 0.06, 0.07, 0.03); put(V, '#4a4a55', uc + w * 0.3, 0.52, -0.035, 0.04, 0.09, 0.04); doorFrame(put, u0, u1, h, sd); };
    const roof = (put, u0, u1, h, n, sd, rise = 0.13, run = 0.2) => { for (let a = u0 + 0.12; a < u1; a += 0.36) put(V, WOOD[2], a, h - 0.1, 0.1, 0.08, 0.08, 0.26); for (let a = u0 - 0.06, i = 0; a < u1 + 0.05; a += 0.16, i++) put(V, pick(CLAY, hh(i * 3 + sd)), a + 0.08, h - 0.025, 0.12, 0.15, 0.06, 0.3, 0.8); for (let r = 0; r < n; r++) for (let a = u0 - 0.06, i = 0; a < u1 + 0.05; i++) { const w = Math.min(u1 + 0.06 - a, 0.22 + 0.14 * hh(i * 3 + r * 5 + sd)); put(V, pick(SNOW, hh(i * 7 + r * 3 + sd)), a + w / 2, h + 0.03 + r * rise, 0.12 - r * run + 0.02 * (hh(i + r * 9 + sd) - 0.5), w + 0.002, rise + 0.02 + 0.02 * hh(i * 5 + r + sd), run + 0.1); a += w; } icicles(V, put, u0, u1, h - 0.02, 0.24, sd, 0.12, 0.17); };
    const Ry = 0.67, RF = face(1.9, -2.35, -Ry, 1), LF = face(-1.9, -2.35, Ry, -1), FL = 3.95, FH = 1.95;
    // right house: the door that opens (u 0.24..0.82), a window with teal shutters, a shuttered one
    const dh = [0.24, 0.82, 0.07, 1.16]; wall(V, RF, 0, FL, FH, { sd: 61, pal: PLAS[0], bw: 0.24, bh: 0.13, holes: [[dh[0], dh[1], 0, dh[3]], [1.3, 1.72, 0.78, 1.28], [2.5, 2.9, 0.78, 1.28]] }); win(RF, 1.3, 1.72, 0.78, 1.28, { sd: 5, lamp: 0.7 }); win(RF, 2.5, 2.9, 0.78, 1.28, { open: false, sd: 8 }); roof(RF, 0, FL, FH, 9, 3); wall(V, face(1.9, -2.35, -Ry - Math.PI / 2, 1), -1.4, 0, FH, { sd: 66, pal: PLAS[0] });
    // left house: the hero window first, then a shut door, then a window
    wall(V, LF, 0, FL, FH, { sd: 71, pal: PLAS[2], bw: 0.24, bh: 0.13, holes: [[0.34, 0.78, 0.76, 1.28], [1.28, 1.84, 0, 1.14], [2.4, 2.84, 0.78, 1.28]] }); win(LF, 0.34, 0.78, 0.76, 1.28, { sd: 7, lamp: 1 }); shutDoor(LF, 1.28, 1.84, 1.14, 4); win(LF, 2.4, 2.84, 0.78, 1.28, { sd: 12, lamp: 0.6 }); roof(LF, 0, FL, FH, 9, 8); wall(V, face(-1.9, -2.35, Ry + Math.PI / 2, 1), 0, 1.4, FH, { sd: 76, pal: PLAS[2] });
    // houses along both sides of the square (seen by the side and wide cameras)
    for (const s of [-1, 1]) { const f = face(s * 5, -0.1, -s * Math.PI / 2, s), sd = 80 + s * 7; wall(V, f, 0, 8, 2.1, { sd, pal: PLAS[s < 0 ? 1 : 0], bw: 0.28, bh: 0.15, holes: [[0.5, 0.95, 0.8, 1.3], [1.5, 2.08, 0, 1.16], [2.7, 3.15, 0.8, 1.3], [4.2, 4.65, 0.8, 1.3], [5.3, 5.88, 0, 1.16]] }); win(f, 0.5, 0.95, 0.8, 1.3, { sd: sd + 2, lamp: 0.6 }); shutDoor(f, 1.5, 2.08, 1.16, sd + 1); win(f, 2.7, 3.15, 0.8, 1.3, { sd: sd + 5 }); win(f, 4.2, 4.65, 0.8, 1.3, { open: false, sd: sd + 9 }); shutDoor(f, 5.3, 5.88, 1.16, sd + 4); roof(f, 0, 8, 2.1, 8, sd); }
    // ---- the open door: lit recess, light on the snow, the leaf on its hinge
    { const uc = (dh[0] + dh[1]) / 2, w = dh[1] - dh[0], h = dh[3] - 0.07; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) RF(D, pick(['#e8943c', '#de8632', '#f0a24a'], hh(i * 3 + j * 5)), dh[0] + (i + 0.5) * w / 5, 0.07 + j * h / 8, -0.72, w / 5, h / 8, 0.02, 1 - 0.3 * Math.hypot((i - 2) / 2.6, (j - 3.5) / 4.5)); for (const e of [-1, 1]) RF(D, '#b06c30', uc + e * w / 2, 0.07, -0.44, 0.02, h, 0.56, 0.9); RF(D, '#c88a48', uc, 0.055, -0.44, w, 0.02, 0.56); RF(D, '#7e4a22', uc, dh[3] - 0.01, -0.44, w, 0.02, 0.56);
      RF(D, '#8a5226', uc + 0.1, 0.5, -0.64, 0.34, 0.03, 0.12); for (const [a, c] of [[0, '#c06a3c'], [0.1, '#5c8088'], [0.2, '#d09a50']]) RF(D, c, uc + a, 0.53, -0.64, 0.07, 0.1, 0.07); doorFrame(RF, dh[0], dh[1], dh[3], 63); const [lx, lz] = RF.at(uc, 0.45); R.lamp(lx, 0.55, lz, 1.9, WARM.map((v) => v * 1.25), 'door'); const [gx, gz] = RF.at(uc, 0.0), [fx, fz] = RF.at(uc, 0.75); gl.spr('#ff9c44', gx, 0.62, gz, 1.5, 1.9, 0.26, 'door'); gl.flat('#ffa850', fx, 0.16, fz, 1.5, 1.4, 0.3, 'door'); }
    const leaf = new THREE.Group(), LK = kit(leaf, R, { base: 0 }); { const [hx, hz] = RF.at(dh[1] - 0.01, -0.06); leaf.position.set(hx, G + 0.07, hz); grp.add(leaf); const w = dh[1] - dh[0] - 0.03, h = dh[3] - 0.09; for (let i = 0; i < 5; i++) LK.add(pick(WOOD, hh(i * 3.7)), -(i + 0.5) * w / 5, 0.01, 0, w / 5 - 0.006, h, 0.05, 0, 1.1); for (const y of [0.2, 0.8]) LK.add(WOOD[3], -w / 2, y, 0.035, w - 0.05, 0.07, 0.03); LK.add('#4a4a55', -w + 0.08, 0.5, 0.04, 0.04, 0.1, 0.05); }
    // ---- the street behind the arch: stepped house fronts, then a small columned forum front
    for (const [s, zn, zf, xf, h, p, wl, dl] of [[-1, -4.7, -7.0, 1.2, 2.1, 2, [0.7], 1.6], [1, -4.7, -6.6, 1.28, 2.5, 1, [1.3], 0.5], [-1, -7.0, -10.0, 1.0, 2.6, 0, [0.7, 2.3], 1.5], [1, -6.6, -9.4, 1.02, 2.0, 2, [2.2], 1.1], [-1, -10, -13.4, 0.86, 2.0, 1, [1.0, 2.6], 1.8], [1, -9.4, -13.4, 0.84, 2.5, 0, [0.8, 3.2], 2.0]]) {
      const f = face(s * xf, zn, -s * Math.PI / 2, -s), e = face(s * xf, zn, 0, s), L = zn - zf, sd = Math.round(100 - zn * 7 + s * 3), hw = wl.map((u) => [u - 0.2, u + 0.2, 0.78, 1.26]);
      wall(V, f, 0, L, h, { sd, pal: PLAS[p], holes: [...hw, [dl - 0.27, dl + 0.27, 0, 1.12]] }); hw.forEach((q, i) => win(f, ...q, { sd: sd + i * 3, lamp: i === 0 ? 0.55 : 0 })); shutDoor(f, dl - 0.27, dl + 0.27, 1.12, sd); wall(V, e, 0, 1.7, h, { sd: sd + 5, pal: PLAS[p] }); roof(f, 0, L, h, 6, sd); roof(e, 0, 1.7, h, 1, sd + 7); }
    { const z = -14.6, f = face(0, z); wall(V, f, -2.4, 2.4, 2.3, { sd: 151, pal: PLAS[1], holes: [{ c: 0, r: 0.34, y0: 0.2, spring: 1.1 }] }); for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) f(W, pick(['#c8702e', '#b86428', '#d67e38'], hh(i * 3 + j * 5)), -0.36 + (i + 0.5) * 0.12, 0.2 + j * 0.15, -0.16, 0.12, 0.15, 0.02, 0.9 - 0.45 * Math.hypot((i - 2.5) / 3.2, (j - 2.5) / 6)); for (const x of [-0.12, 0.12]) f(V, WOOD[3], x, 0.2, -0.12, 0.03, 1.3, 0.03); gl.spr('#ff9440', 0, 0.8, z + 0.2, 2.2, 2.4, 0.22, 'lit'); R.lamp(0, 0.7, z + 1.1, 2.6, WARM, 'lit'); for (let i = 0; i < 3; i++) for (let x = -1.9; x < 1.9; x += 0.38) V.add(pick(STONE, hh(x * 7 + i)), x + 0.19, 0, z + 0.95 - i * 0.2, 0.375, 0.07 * (i + 1), 0.22);
      for (const x of [-1.5, -0.62, 0.62, 1.5]) { for (let i = 0; i < 8; i++) V.add(pick(['#c4c0b8', '#b8b4ac'], hh(i + x)), x, 0.2 + i * 0.21, z + 0.5, 0.2 - i * 0.004, 0.206, 0.2 - i * 0.004); V.add('#cfcac0', x, 1.88, z + 0.5, 0.3, 0.1, 0.3); } for (let i = 0; i < 10; i++) V.add(STONE[i % 5], -1.75 + i * 0.39, 1.98, z + 0.5, 0.386, 0.2, 0.4); for (let r = 0; r < 6; r++) { const q = 1.95 * (1 - r / 6); V.add(STONE[r % 5], 0, 2.18 + r * 0.12, z + 0.42, q * 2, 0.12, 0.3); for (const s of [-1, 1]) V.add(SNOW[r % 4], s * (q - 0.14), 2.27 + r * 0.12, z + 0.46, 0.42, 0.1, 0.5); } }
    // snowy rise with bare trees behind everything
    for (let x = -20; x < 20; x += 0.9) for (let z = -18; z > -30; z -= 1) { const y = 0.35 * (-z - 17) * (0.8 + 0.3 * Math.sin(x * 0.3)); V.add(pick(SNOW, hh(x * 3.1 + z)), x, 0, z, 0.9, 0.5 + y, 1, 0, 0.72); }
    for (let i = 0; i < 34; i++) { const x = -17 + 34 * hh(i * 3.3), z = -18 - 10 * hh(i * 5.9), y = 0.3 + 0.35 * (-z - 17), h = 1.6 + 1.6 * hh(i * 2.1); V.add('#3d3a44', x, y, z, 0.16, h, 0.16); for (let k = 0; k < 6; k++) { const e = k % 2 ? 1 : -1, yy = y + h * (0.4 + 0.1 * k); V.add('#3d3a44', x + e * 0.25, yy, z, 0.5 - k * 0.05, 0.07, 0.07, [0, hh(i + k) * 3, e * 0.6]); V.add('#dfe7f4', x + e * 0.3, yy + 0.1, z, 0.3, 0.05, 0.1, [0, hh(i + k) * 3, e * 0.6]); } }
    // ---- paving under trodden snow: slabs show along the cart ruts, snow lies between
    const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 1.9 + z * 0.7) + 0.25 * Math.sin(z * 1.3 - x * 0.8 + 2);
    const ground = (x0, x1, z0, z1, s) => { for (let z = z0, r = 0; z < z1 - 0.001; z += s, r++) for (let x = x0 - s * hh(r * 3.3), i = 0; x < x1; i++) { const w = s * (0.75 + 0.7 * hh(i * 5.7 + r * 3.1)), j = hh(i * 2.3 + r * 9.7), xc = x + w / 2, zc = z + s / 2, rut = Math.exp(-(((Math.abs(xc - 0.12 * Math.sin(zc * 0.6)) - 0.42) / 0.13) ** 2)), bare = rut * 0.75 + 0.5 * (noise(xc, zc) - 0.5) + 0.28 * j, st = bare > 0.62; V.add(st ? pick(PAVE, hh(j * 37)) : pick(SNOW, hh(j * 53)), xc, -0.3, zc, w - (st ? 0.014 : 0), 0.3 + (st ? 0 : 0.016 + 0.016 * hh(j * 77)) + 0.006 * hh(j * 7), s - (st ? 0.014 : 0), 0, st ? 0.95 : 0.9 + 0.1 * hh(j * 31) - 0.16 * rut); x += w; } };
    ground(-5.1, 5.1, -4.8, 8.4, 0.2); ground(-1.4, 1.4, -14, -4.8, 0.2); V.add('#4a536c', 0, -0.34, -6, 60, 0.04, 50);
    // footprints: people come and go through the gate and along the walk line (gone under the new snow once snowUp passes about 0.6)
    const steps = (pts, sd) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 0.2), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, e = i % 2 ? 0.06 : -0.06, j = hh(i * 3.1 + sd + k); V.add(j > 0.5 ? '#c3d0e6' : '#b7c6e0', lerp(a[0], b[0], u) + Math.cos(ry) * e + 0.03 * (j - 0.5), 0.02, lerp(a[1], b[1], u) - Math.sin(ry) * e, 0.062, 0.0135, 0.11, ry + 0.3 * (j - 0.5), 0.74); } } };
    steps([[-4.6, 0.4], [-1.6, -0.7], [1.4, -0.75], [4.6, 0.5]], 3); steps([[0.05, -3.0], [0.15, -1.2], [-0.35, 1.2], [-0.75, 3.6], [-0.6, 7]], 9); steps([[2.2, -1.7], [1.3, -1.2], [0.75, 1.0], [0.95, 3.4], [2.6, 6.5]], 17); steps([[0.7, -2.9], [1.15, -2.1], [2.0, -1.0], [3.9, 1.9]], 23); steps([[-0.05, -4.8], [0.1, -8], [-0.05, -13]], 31);
    // ---- things in the square: cart, barrels, firewood, jars, stone ledge, worn stone posts
    const cart = (cx, cz, ry) => { const f = face(cx, cz, ry); for (let i = 0; i < 6; i++) f(V, WOOD[i % 4], 0, 0.36, -0.25 + i * 0.1, 1.1, 0.05, 0.096); for (const o of [-0.3, 0.3]) for (let k = 0; k < 2; k++) f(V, WOOD[(k + 1) % 4], 0, 0.42 + k * 0.11, o, 1.1, 0.1, 0.04); for (const u of [-0.55, 0.55]) f(V, WOOD[1], u, 0.42, 0, 0.04, 0.2, 0.6); for (const o of [-0.2, 0.2]) f(V, WOOD[2], 0.86, 0.34, o, 0.8, 0.05, 0.05);
      for (const o of [-0.38, 0.38]) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, [x, z] = f.at(-0.1 + Math.cos(a) * 0.29, o); V.add(WOOD[i % 2 ? 3 : 1], x, 0.31 + Math.sin(a) * 0.29 - 0.035, z, 0.165, 0.07, 0.06, [0, ry, a - Math.PI / 2], 1.05); } for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI, [x, z] = f.at(-0.1, o); V.add(WOOD[2], x, 0.29, z, 0.54, 0.04, 0.035, [0, ry, a]); } f(V, '#4a4a55', -0.1, 0.26, o, 0.1, 0.1, 0.09); }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) f(V, pick(STRAW, hh(i * 3 + j)), -0.4 + i * 0.2, 0.41, -0.18 + j * 0.18, 0.21, 0.16 + 0.08 * hh(i + j * 5), 0.19, 0.8); snowCap(V, f, -0.5, 0.5, 0.58, 0, 0.52, 0.12, 5, 0.14); snowCap(V, f, -0.55, 0.55, 0.63, 0.3, 0.06, 0.05, 8, 0.12); };
    cart(A.cart[0], A.cart[2], 0.45 + Math.PI);
    const barrel = (x, z, s = 1) => { for (const [i, w] of [0.3, 0.35, 0.37, 0.35, 0.3].entries()) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; V.add(i === 1 || i === 3 ? '#50505a' : WOOD[k % 4], x + Math.sin(a) * w * 0.42 * s, i * 0.1 * s, z + Math.cos(a) * w * 0.42 * s, w * 0.36 * s, 0.098 * s, 0.05 * s, a); } V.add(WOOD[1], x, 0.44 * s, z, 0.24 * s, 0.03, 0.24 * s); V.add(SNOW[0], x, 0.47 * s, z, 0.28 * s, 0.07, 0.26 * s); V.add(SNOW[2], x, 0.53 * s, z, 0.18 * s, 0.05, 0.18 * s); };
    barrel(3.25, -0.95, 1.1); barrel(3.65, -0.72, 0.95); barrel(-1.2, 4.0, 1.15); barrel(-1.62, 3.75, 1.0); V.add(WOOD[1], 1.36, 0, 4.1, 0.46, 0.34, 0.4, 0.3); V.add(WOOD[0], 1.36, 0.34, 4.1, 0.5, 0.04, 0.44, 0.3); V.add(SNOW[0], 1.36, 0.38, 4.1, 0.46, 0.09, 0.4, 0.3); barrel(-4.6, 0.9, 1.1); barrel(4.6, 1.15, 1.05);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const [x, z] = RF.at(1.15 + i * 0.12 + r * 0.06, 0.16); V.add(pick(WOOD, hh(i + r * 5)), x, r * 0.1, z, 0.11, 0.096, 0.26, -Ry, 1.05); } snowCap(V, RF, 1.28, 1.6, 0.38, 0.16, 0.26, 0.08, 17, 0.1);
    for (const [x, z, s] of [[1.84, -2.3, 1.2], [-1.42, -2.62, 1.4], [-1.2, -2.7, 1.0], [...LF.at(2.15, 0.2), 1.4], [...RF.at(2.2, 0.2), 1.4]]) jarAt(V, x, z, s, true);
    for (let i = 0; i < 4; i++) V.add(STONE[i], 1.02 + i * 0.19, 0, -2.68, 0.196, 0.15, 0.24, 0, 1.05);                       // low stone ledge at the tower foot, right of the arch: the begging man's seat
    for (const [x, z] of [[3.1, 3.3], [-2.9, 2.6]]) { for (let i = 0; i < 4; i++) V.add(STONE[i], x, i * 0.17, z, 0.24 - i * 0.02, 0.168, 0.24 - i * 0.02); V.add(SNOW[0], x, 0.68, z, 0.22, 0.08, 0.22); }
    // ---- torches: iron bracket, wooden shaft, block flames
    const FN = 13, flame = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ fog: false, color: new THREE.Color(1.15, 1.15, 1.15) }), FN * 2); flame.frustumCulled = false; grp.add(flame); const M4 = new THREE.Matrix4();
    for (const q of A.torches) { const [x, y, z] = [q[0], q[1] - G, q[2]]; V.add('#3c3c46', x, y - 0.3, Z + 0.05, 0.12, 0.3, 0.04); V.add('#3c3c46', x, y - 0.2, (Z + z) / 2, 0.035, 0.035, z - Z); V.add(WOOD[1], x, y - 0.36, z, 0.06, 0.34, 0.06, [0.16, 0, 0]); V.add('#3c3c46', x, y - 0.06, z + 0.02, 0.12, 0.06, 0.12); V.add('#2c2420', x, y - 0.02, z + 0.02, 0.09, 0.05, 0.09); }
    A.torches.forEach((q, i) => { gl.spr('#ff9436', q[0], q[1] - G + 0.12, q[2] + 0.1, 1.5, 1.6, 0.55, `t${i}`); gl.spr('#ffd28a', q[0], q[1] - G + 0.1, q[2] + 0.08, 0.45, 0.55, 0.7, `t${i}`); });
    // ---- drifts: low banks at every foot now, up to the door latches and the cart bed at snowUp 1. The actors' floor rises a few cm only past snowUp 0.45
    const dr = kit(grp, R), seg = (p, a, b) => { const [x, z] = p, dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k); };
    const feet = [[[-5, 0.1], [-1.9, -2.35]], [[1.9, -2.35], [5, 0.1]], [[-5, 0], [-5, 8]], [[5, 0], [5, 8]], [[-1.9, -2.6], [-1.6, -2.85]], [[1.6, -2.85], [1.9, -2.6]], [[-1.5, -3.35], [-1.1, -3.35]], [[1.1, -3.35], [1.5, -3.35]], [[-1.15, -14], [-1.15, -4.7]], [[1.15, -14], [1.15, -4.7]]], H = [], hs = 0.17;
    const bank = (x, z, street) => { let d = 9; for (const [a, b] of feet) d = Math.min(d, seg([x, z], a, b)); const c = Math.hypot(x - A.cart[0], z - A.cart[2]), n = 0.7 + 0.6 * noise(x * 1.7, z * 1.7), p = Math.abs(x) < 1.1 && z < -2.6 && z > -4.8 ? 0.35 : 1; return [0.13 * n * Math.exp(-((d / 0.2) ** 2)) * p * ss(0.2, 0.55, Math.hypot(x - A.man[0], z - A.man[2])), (0.78 * n * Math.exp(-((d / (street ? 0.3 : 0.5)) ** 1.6)) + 0.5 * Math.exp(-((c / 0.62) ** 2)) + 0.055 + 0.16 * (noise(x * 0.8 + 3, z * 0.9) - 0.3) * ss(0.2, 1.4, Math.abs(x))) * p]; };
    const cells = (x0, x1, z0, z1, street) => { for (let x = x0; x < x1; x += hs) for (let z = z0; z < z1; z += hs) { if (!street && z < -0.1 && z > -2.6 && Math.abs(x + hs / 2) > 2.07 + (z + 2.35) * 1.26) continue; const j = hh(x * 7.1 + z * 3.7), [a, b] = bank(x + hs / 2, z + hs / 2, street); dr.add(pick(SNOW, hh(j * 61)), x + hs / 2, 0, z + hs / 2, hs + 0.004, 1, hs + 0.004, 0, 0.94 + 0.1 * j); H.push([a * (0.8 + 0.4 * j), Math.max(0.03, b * (0.88 + 0.24 * j))]); } };
    cells(-5, 5, -3.35, 7, false); cells(-1.3, 1.3, -14, -3.35, true);
    V.done(); W.done(); D.done(); LK.done(); dr.done(); let upWas = -1; const dm = new THREE.Matrix4();
    const setUp = (k) => { if (k === upWas) return; upWas = k; const e = k * k * (3 - 2 * k) * 0.35 + k * 0.65, o = ss(0.45, 1, k); dr.A.forEach((a, i) => { const [p, q] = H[i], h = lerp(p, Math.max(p, q), q < 0.12 ? o : e) - 0.012, on = h > 0.02 ? 1 : 0; dm.makeScale(a[4] * on, h * on, a[6] * on); dm.setPosition(a[1], G + h / 2, a[3]); dr.mesh.setMatrixAt(i, dm); }); dr.mesh.instanceMatrix.needsUpdate = true; };
    const fall = snowfall(grp, 5200, [-6, 6, 0, 7, -14, 7.4], { px: 0.034, v: 0.55, cut: 'if (abs(p.x) < 1. && p.z < -3.4 && p.z > -4.6) vA = 0.;' });
    const arr = (v, i, d) => clamp(Array.isArray(v) ? v[i] ?? d : v ?? d);
    return { frame(k2, n, M, t) {
      const tq = [arr(M.torch, 0, 1), arr(M.torch, 1, 1)], lit = clamp(M.lit ?? 1), door = clamp(M.door ?? 1), op = ss(0, 0.7, door), T0 = M.snowT ?? t;
      const w = (l) => (l.id === 't0' ? tq[0] * flick(T0, 1) : l.id === 't1' ? tq[1] * flick(T0, 4) : l.id === 'door' ? op : l.id === 'lit' ? lit : 1); R.set(w); gl.set(w); if (M.fog) R.u.uFogC.value.set(M.fog);
      const wc = lerp(0.02, 1.05, lit); W.mesh.material.color.setRGB(wc, lerp(0.03, 1.05, lit), lerp(0.09, 1.05, lit)); D.mesh.material.color.setScalar(0.8 * lerp(0.3, 1, op));
      leaf.rotation.y = -Ry - op * 1.9; leaf.updateMatrix(); LK.uM.value.copy(leaf.matrix); setUp(clamp(M.snowUp ?? 0.2)); fall(M.snow ?? 1, T0);
      A.torches.forEach((q, j) => { for (let i = 0; i < FN; i++) { const u = fr(T0 * (1.1 + 0.5 * hh(i * 3.1)) + hh(i * 5.7 + j)), s = tq[j] * 0.1 * (1 - u) ** 0.7 * (0.6 + 0.6 * hh(i * 2.3)), a = hh(i * 9.1 + j) * 6.283, r = 0.045 * (1 - u); M4.makeRotationY(a); M4.scale(_v.set(s, s * 1.25, s)); M4.setPosition(q[0] + Math.sin(a) * r + 0.02 * Math.sin(T0 * 6 + i) * u, q[1] + 0.05 + u * 0.3, q[2] + 0.02 + Math.cos(a) * r); flame.setMatrixAt(i + j * FN, M4); flame.setColorAt(i + j * FN, _c.set(u < 0.22 ? '#fff0b0' : u < 0.5 ? '#ffc04a' : u < 0.78 ? '#ff8a28' : '#e2571a')); } }); flame.instanceMatrix.needsUpdate = true; flame.instanceColor.needsUpdate = true;
    } };
  }

  // ============================================================ martinRoom =====================================================
  function makeMartinRoom(grp) {
    const T = tools(grp), Q = MARTIN_ROOM, X = Q.x, B = Q.back, H = Q.h, [wx0, wx1, wy0, wy1] = Q.window, wc = [(wx0 + wx1) / 2, (wy0 + wy1) / 2], gl = glows(grp, T.canvasTex);
    const R = rig({ amb: [0.07, 0.092, 0.165], moon: [0.05, 0.07, 0.125], md: [-0.2, 0.6, 0.75], beam: { win: [wx0, wx1, wy0 + G, wy1 + G], z: B } }), V = kit(grp, R), S = kit(grp, R);
    R.lamp(wc[0], wc[1], B + 0.35, 2.1, [0.55, 0.8, 1.5], 'cold'); R.lamp(0.3, 1.3, 1.5, 3.2, [0.13, 0.19, 0.36], 'cold'); R.lamp(wc[0], 0.9, B + 0.7, 3.4, [0.95, 0.5, 0.13], 'gold'); R.lamp(0, 0.75, 0.3, 1.9, [0.5, 0.27, 0.075], 'gold2'); R.lamp(0, 1.4, B + 0.3, 5, [0.35, 0.22, 0.08], 'open');
    // ---- shell (dissolves on `open`): plaster over stone courses, window, beams, reed ceiling
    const back = face(0, B), PL = ['#b9b0a2', '#afa698', '#c3baad', '#a69d8f'], shell = (put, u0, u1, sd, holes = []) => { wall(S, put, u0, u1, 0.72, { sd, pal: STONE, bw: 0.24, bh: 0.12, holes, back: false, jit: 0.04 }); wall(S, put, u0, u1, H, { y0: 0.72, sd: sd + 3, pal: PL, dark: STONE.slice(0, 2), bw: 0.26, bh: 0.136, holes, back: false, jit: 0.02 }); };
    shell(back, -X, X, 1, [Q.window]); for (const s of [-1, 1]) shell(face(s * X, B, -s * Math.PI / 2, s), 0, 5.6, 5 + s);
    for (let x = -X; x < X; x += 0.17) for (let z = B; z < 3.2; z += 0.8) S.add(pick(['#7d6a48', '#6f5d3e', '#8a7651'], hh(x * 9 + z)), x + 0.085, H + 0.05, z + 0.4, 0.165, 0.04, 0.79); for (const z of [-1.9, -0.9, 0.1, 1.1]) for (let i = 0; i < 10; i++) S.add(pick(WOOD, hh(i + z * 7)), -X + (i + 0.5) * X / 5, H - 0.12 + 0.008 * hh(i + z), z, X / 5 + 0.01, 0.16, 0.16);
    back(S, WOOD[1], wc[0], wy1, 0.0, wx1 - wx0 + 0.28, 0.12, 0.24); back(S, WOOD[0], wc[0], wy0 - 0.08, 0.06, wx1 - wx0 + 0.24, 0.08, 0.3); for (const u of [wx0 - 0.035, wx1 + 0.035]) back(S, WOOD[3], u, wy0, -0.02, 0.07, wy1 - wy0, 0.2); back(S, WOOD[2], wc[0], wy0, -0.08, 0.04, wy1 - wy0, 0.04); back(S, WOOD[2], wc[0], wc[1] - 0.02, -0.08, wx1 - wx0, 0.04, 0.04);
    for (let i = 0; i < 9; i++) back(S, pick(SNOW, hh(i * 3)), wx0 + (i + 0.5) * (wx1 - wx0) / 9, wy0, -0.1, (wx1 - wx0) / 9 + 0.002, 0.05 + 0.05 * hh(i * 7) + 0.05 * Math.abs(i - 4) / 4, 0.12);   // snow on the sill
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = 0.07; back(S, pick(TEAL, hh(i * 3 + s)), (s < 0 ? wx0 - 0.09 : wx1 + 0.09) + s * (i + 0.5) * w, wy0 - 0.02, 0.05, w - 0.005, wy1 - wy0 + 0.04, 0.035); }
    for (let i = 0; i < 26; i++) { const a = i % 4, u = 0.09 * hh(i * 3.1), v = 0.09 * hh(i * 5.3); back(S, ICE[i % 2], a % 2 ? wx1 - u : wx0 + u, (a < 2 ? wy0 + 0.06 : wy1 - 0.03) + (a < 2 ? v : -v), -0.07, 0.03, 0.03, 0.01, 1.1); }   // frost in the corners
    // on the walls: pegs with the empty bag, a rope, a straw hat; a shelf with a jug
    for (let i = 0; i < 5; i++) back(S, WOOD[3], 0.42 + i * 0.27, 1.5, 0.06, 0.035, 0.035, 0.12); back(S, WOOD[0], 0.96, 1.46, 0.01, 1.36, 0.1, 0.04);
    for (const [w, h, y, c] of [[0.2, 0.06, 1.08, '#6d4a30'], [0.25, 0.16, 1.14, '#7d5738'], [0.22, 0.06, 1.3, '#8a6340']]) back(S, c, 0.69, y, 0.07, w, h, 0.1); back(S, '#5a3c26', 0.69, 1.2, 0.125, 0.24, 0.05, 0.02); for (const e of [-1, 1]) back(S, '#5a3c26', 0.69 + e * 0.07, 1.35, 0.07, 0.02, 0.16, 0.02); back(S, '#5a3c26', 0.69, 1.5, 0.07, 0.16, 0.02, 0.02);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; back(S, '#a88b5c', 1.23 + Math.sin(a) * 0.08, 1.36 + Math.cos(a) * 0.13, 0.05, 0.04, 0.04, 0.04); } for (let r = 0; r < 4; r++) back(S, STRAW[r], 1.5, 1.4 - 0.02 * r, 0.05 + r * 0.025, 0.3 - r * 0.06 + (r ? 0 : 0.06), 0.26 - r * 0.05, 0.026, 0.8);
    back(S, WOOD[0], 1.25, 0.9, 0.12, 0.8, 0.045, 0.22); for (const u of [0.95, 1.55]) back(S, WOOD[3], u, 0.8, 0.07, 0.04, 0.1, 0.12); for (const [u, w, h, c] of [[1.0, 0.13, 0.16, CLAY[0]], [1.0, 0.08, 0.22, CLAY[1]], [1.24, 0.18, 0.05, WOOD[2]], [1.46, 0.1, 0.12, TEAL[0]]]) back(S, c, u, 0.945, 0.12, w, h, w);
    V.add('#2e2219', 0, -0.2, 0.4, 2 * X, 0.09, 5.6);
    // ---- plank floor (stays in the dream) with a few straws
    for (let x = -X - 0.105, i = 0; x < X; x += 0.21, i++) for (let z = B - 0.1 - 0.6 * hh(i * 3), j = 0; z < 3.2; j++) { const L = 0.9 + 0.8 * hh(i * 5 + j * 3), z0 = Math.max(B, z), z1 = Math.min(3.2, z + L), q = hh(i * 7.3 + j * 2.9); if (z1 > z0 + 0.02) V.add(pick(['#8d6a49', '#7f5e40', '#997553', '#745538'], q), x + 0.105, -0.12, (z0 + z1) / 2, 0.202, 0.12 + 0.006 * hh(q * 33), z1 - z0 - 0.008, 0, 0.92 + 0.16 * hh(q * 77)); z += L; }
    // ---- straw bed along x: plank box on blocks, deep straw, a straw-stuffed sack for a pillow at screen right
    const [bx0, bx1] = Q.bed.x, [bz0, bz1] = Q.bed.z, bt = Q.bed.top, bm = (bz0 + bz1) / 2; for (const x of [bx0 + 0.08, bx1 - 0.08]) for (const z of [bz0 + 0.05, bz1 - 0.05]) V.add(WOOD[3], x, 0, z, 0.1, 0.12, 0.1);
    for (const z of [bz0, bz1]) for (let k = 0; k < 2; k++) V.add(WOOD[k * 2], 0, 0.08 + k * 0.085, z, bx1 - bx0 + 0.08, 0.08, 0.05); for (const x of [bx0 - 0.02, bx1 + 0.02]) { V.add(WOOD[1], x, 0.08, bm, 0.05, 0.24 + (x > 0 ? 0.16 : 0), bz1 - bz0 + 0.06); for (const z of [bz0, bz1]) V.add(WOOD[3], x, 0, z, 0.08, 0.36 + (x > 0 ? 0.16 : 0), 0.08); }
    for (let x = bx0 + 0.04; x < bx1; x += 0.085) for (let z = bz0 + 0.06; z < bz1; z += 0.085) V.add(pick(STRAW, hh(x * 31 + z * 17)), x, 0.1, z, 0.088, bt - 0.135 + 0.035 * hh(x * 13 + z * 7), 0.088, 0, 0.9);
    for (let i = 0; i < 900; i++) { const x = lerp(bx0 - 0.03, bx1 + 0.03, hh(i * 1.7)), z = lerp(bz0 - 0.04, bz1 + 0.05, hh(i * 3.1)), ov = z > bz1 - 0.03; V.add(pick(STRAW, hh(i * 7.7)), x, bt - 0.035 + 0.025 * hh(i * 3.3) - (ov ? 0.05 * hh(i) : 0), z, 0.1 + 0.1 * hh(i * 4.1), 0.011, 0.012, [0, hh(i * 9.1) * 3.14, (hh(i * 2.9) - 0.5) * 0.7], 0.85 + 0.35 * hh(i)); }
    for (let i = 0; i < 130; i++) { const x = -1.3 + 2.6 * hh(i * 1.9), z = lerp(bz1, 0.75, hh(i * 4.3) ** 2); V.add(pick(STRAW, hh(i * 5)), x, 0.005, z, 0.07 + 0.08 * hh(i * 4), 0.008, 0.01, hh(i * 9) * 3.14, 0.85); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) V.add(LIN[(i + j) % 3], bx1 - 0.26 + i * 0.1, bt - 0.02, bm - 0.2 + j * 0.13, 0.102, 0.1 - 0.025 * Math.abs(i - 1) - 0.012 * Math.abs(j - 1.5), 0.132);
    // ---- small things: cold brazier with grey ash, stool with an unlit clay lamp, sandals, bucket with ice, jars
    const tub = (x, z, r, h, pal, y = 0) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; V.add(pal[i % pal.length], x + Math.sin(a) * r, y, z + Math.cos(a) * r, r * 0.56, h, 0.035, a); } }, IRON = ['#4b4c58', '#42434e'];
    tub(-1.28, -0.75, 0.17, 0.1, IRON, 0.22); V.add('#83848c', -1.28, 0.25, -0.75, 0.29, 0.045, 0.29); for (let i = 0; i < 9; i++) V.add(pick(['#2c2c34', '#9a9ba2', '#3a3a42'], hh(i * 3)), -1.28 + 0.2 * (hh(i * 5) - 0.5), 0.285, -0.75 + 0.2 * (hh(i * 7) - 0.5), 0.06, 0.035, 0.05, hh(i) * 3); for (let i = 0; i < 3; i++) { const a = i * 2.09; V.add(IRON[0], -1.28 + Math.sin(a) * 0.14, 0, -0.75 + Math.cos(a) * 0.14, 0.035, 0.23, 0.035); }
    V.add(WOOD[0], 1.2, 0.24, -0.28, 0.3, 0.045, 0.28); for (const a of [-1, 1]) for (const b of [-1, 1]) V.add(WOOD[3], 1.2 + a * 0.11, 0, -0.28 + b * 0.1, 0.04, 0.24, 0.04); for (const [w, h, y] of [[0.07, 0.02, 0.285], [0.12, 0.03, 0.305], [0.09, 0.015, 0.335]]) V.add(CLAY[1], 1.2, y, -0.28, w, h, w * 0.8); tub(1.36, -1.5, 0.15, 0.26, WOOD); V.add(ICE[0], 1.36, 0.2, -1.5, 0.26, 0.03, 0.26); jarAt(V, -1.6, -2.0, 1.9); jarAt(V, -1.3, -2.14, 1.3); for (const [x, r] of [[-0.52, 0.3], [-0.38, 0.1]]) { V.add('#6e4c32', x, 0, 0.42, 0.07, 0.018, 0.16, r); V.add('#4e3422', x, 0.018, 0.4, 0.075, 0.02, 0.025, r); }
    // ---- the night outside the window: deep blue pane, snowy roofs, falling flakes; a dark cover behind the shell until it opens
    const paneM = new THREE.MeshBasicMaterial({ fog: false, map: T.canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa6d8'); g.addColorStop(1, '#e4ebfb'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#8293c0'; for (let i = 0; i < 9; i++) c.fillRect(i * 30 - 4, h * (0.74 - 0.12 * hh(i * 3)), 30, h); c.fillStyle = '#f4f7ff'; for (let i = 0; i < 9; i++) c.fillRect(i * 30 - 4, h * (0.74 - 0.12 * hh(i * 3)) - 8, 30, 11); }) }), pane = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0 + 0.3, wy1 - wy0 + 0.3), paneM); pane.position.set(wc[0], G + wc[1], B - 0.5); grp.add(pane);
    const FN = 46, fl = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ fog: false, color: '#ffffff' }), FN); fl.frustumCulled = false; grp.add(fl); const M4 = new THREE.Matrix4();
    const cover = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#10131f', fog: false })); cover.scale.set(9, 7, 0.02); cover.position.set(0, G + 1.5, B - 0.56); grp.add(cover);
    gl.spr('#8fb4ff', wc[0], wc[1], B + 0.12, 1.9, 1.7, 0.34, 'cold'); gl.spr('#ff9f30', wc[0], wc[1], B + 0.14, 2.4, 2.1, 0.3, 'gold'); gl.flat('#0a0c16', 0, 0.014, bm + 0.08, 2.5, 1.35, 0.6, 'sh', false);
    // light shaft: stacked soft sheets from the window down to the patch (rebuilt from the beam slope)
    const SN = 12, sg = new THREE.BufferGeometry(), sp = new Float32Array(SN * 12), su = new Float32Array(SN * 8), si = []; for (let i = 0; i < SN; i++) { su.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.BufferAttribute(su, 2)); sg.setIndex(si);
    const shaft = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, color: '#ffa836', map: T.canvasTex(64, 64, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.min(x, w - 1 - x) / (w * 0.22), v = y / h, a = Math.min(1, u) * v ** 0.8 * Math.min(1, (1 - v) * 12); im.data.set([255, 255, 255, 255 * a], (y * w + x) * 4); } c.putImageData(im, 0, 0); }) })); shaft.frustumCulled = false; shaft.renderOrder = 3; grp.add(shaft);
    // ---- the dream: pale gold floor and cloud banks in an even gold haze (no disc, no centre glow)
    const dg = new THREE.Group(); grp.add(dg); dome(dg, T.canvasTex, [[0, '#c46a1c'], [0.22, '#dd8a30'], [0.34, '#f0a848'], [0.43, '#fcc670'], [0.5, '#ffdd9c'], [0.56, '#f8c474'], [1, '#cc8434']], null, 70, 0.78); 
    const DR = rig({ amb: [0.36, 0.275, 0.165], moon: [0.42, 0.315, 0.175], md: [-0.55, 0.75, 0.35], fog: '#e8b466', near: 6, far: 26, fmax: 0.8 }); DR.lamp(0, 1, -3, 1, [0, 0, 0]); const DV = kit(dg, DR), CR = ['#f3e2bd', '#ecd8ae', '#f9ecd0', '#e6cf9f'];
    for (let x = -12; x < 12; x += 0.4) for (let z = -18; z < 3.2; z += 0.4) { if (Math.abs(x + 0.2) < X && z > B - 0.2) continue; const q = hh(x * 5.3 + z * 3.1); DV.add(pick(CR, q), x + 0.2, -0.16, z + 0.2, 0.39, 0.14 + 0.012 * hh(q * 41), 0.39, 0, 0.94 + 0.1 * hh(q * 17)); }
    DV.add('#d9bd88', 0, -0.2, -7.4, 24, 0.05, 21.2);
    const cloud = (cx, cz, w, h, sd, y0 = 0) => { for (let i = 0; i < 90; i++) { const a = hh(i * 1.9 + sd) * 2 - 1, b = hh(i * 3.7 + sd) * 2 - 1, top = h * (1 - a * a) * (0.6 + 0.4 * hh(Math.round(a * 4) * 3 + sd)), y = top * hh(i * 5.3 + sd), s = 0.3 + 0.24 * hh(i * 7.1 + sd); DV.add(pick(['#fff6e2', '#fcecc8', '#fffaf0', '#f6dda8'], clamp(0.5 * y / h + 0.5 * hh(i * 2.1))), cx + a * w, y0 + y - 0.1, cz + b * w * 0.4, s * 1.25, s, s, 0, 0.92 + 0.14 * y / h); } };
    for (const [x, z, w, h, sd, y0] of [[-3.0, -4.6, 1.3, 1.15, 1], [3.1, -5.2, 1.4, 1.5, 2], [-4.2, -7.6, 1.9, 2.3, 3], [4.3, -8.4, 2.0, 2.0, 4], [-1.9, -11, 1.7, 0.9, 5], [1.8, -12, 1.8, 1.2, 6], [-6.0, -11, 2.4, 3.2, 7], [6.2, -12, 2.4, 3.4, 8], [0, -15, 3, 0.9, 9], [-2.5, -7.4, 0.9, 1.9, 10], [2.7, -7.8, 0.95, 2.3, 11], [-2.0, -10.5, 0.9, 0.5, 12, 3.3], [1.7, -11.5, 1.1, 0.6, 13, 4.2], [-0.6, -14, 1.0, 0.45, 14, 5.4]]) cloud(x, z, w, h, sd, y0);
    const rayT = T.canvasTex(64, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.sin(Math.PI * (x + 0.5) / w) ** 1.6, v = 1 - y / h; im.data.set([255, 255, 255, 255 * u * Math.min(1, v * 1.5) * Math.min(1, (1 - v) * 5)], (y * w + x) * 4); } c.putImageData(im, 0, 0); });
    const rays = [[-1.7, -5.4, 0.9, 0.34], [-0.75, -6.6, 0.5, 0.26], [1.35, -6.0, 0.8, 0.32], [2.4, -7.2, 1.2, 0.3], [0.45, -8.5, 0.6, 0.2]].map(([x, z, w, o], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 7), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffb648', opacity: o })); m.position.set(x, G + 2.9, z); m.rotation.z = -0.3; m.renderOrder = 2; m.userData = { o, i }; dg.add(m); return m; });
    const MN = 80, mo = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fffbe8', fog: false }), MN); mo.frustumCulled = false; grp.add(mo);
    V.done(); S.done(); DV.done();
    const far = 2.6, dS = S.A.map((a) => Math.min(1, Math.hypot(a[1] - wc[0], a[2] - G - wc[1], (a[3] - B) * 1.1) / far)); let opWas = 0;
    const amb0 = [0.07, 0.092, 0.165], ambW = [0.13, 0.092, 0.07], ambO = [0.27, 0.19, 0.09], moon0 = [0.05, 0.07, 0.125], moonO = [0.16, 0.11, 0.045], m3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), cA = new THREE.Color('#5f78b6'), cB = new THREE.Color('#e8a23c');
    return { frame(k2, n, M, t) {
      const wm = clamp(M.warm ?? 0), op = clamp(M.open ?? 0), T0 = M.snowT ?? t, we = ss(0, 1, wm);
      R.u.uAmb.value.set(...m3(m3(amb0, ambW, we), ambO, op)); R.u.uMoon.value.set(...m3(moon0, moonO, op));
      const sl = lerp(3.4, 0.62, we), dx = 0.16; R.u.uBd.value.set(dx, -sl, 1); R.u.uBc.value.set(3.4, 1.8, 0.42).multiplyScalar(ss(0, 0.2, wm) * (1 - 0.65 * op));
      const w = (l) => (l.id === 'cold' ? (1 - 0.75 * we) * (1 - op) : l.id === 'gold' ? ss(0, 0.5, wm) * (1 - ss(0, 0.4, op)) : l.id === 'gold2' ? ss(0.55, 1, wm) * (1 - 0.5 * op) : l.id === 'open' ? op : l.id === 'sh' ? 1 - 0.5 * op : 1); R.set(w); gl.set(w);
      paneM.color.copy(cA).lerp(cB, ss(0, 0.45, wm)); pane.visible = fl.visible = op < 0.12; cover.visible = op < 0.004; dg.visible = !cover.visible;
      if (op !== opWas) { opWas = op; S.each((i) => { const k = 1 - ss(dS[i] * 0.72, dS[i] * 0.72 + 0.26, op); return [k, 0, 0.35 * (1 - k), -0.5 * (1 - k)]; }); } S.mesh.visible = op < 0.999;
      for (let i = 0; i < FN; i++) { const u = fr(hh(i * 3.1) - T0 * (0.2 + 0.14 * hh(i * 1.3))), s = 0.016 + 0.016 * hh(i * 5.1); M4.makeScale(s, s, s); M4.setPosition(wx0 - 0.1 + (wx1 - wx0 + 0.2) * hh(i * 7.3) + 0.03 * Math.sin(T0 * 0.9 + i), G + wy0 - 0.12 + (wy1 - wy0 + 0.24) * u, B - 0.24 - 0.2 * hh(i * 2.7)); fl.setMatrixAt(i, M4); } fl.instanceMatrix.needsUpdate = true; fl.material.color.setRGB(lerp(0.8, 1, we), lerp(0.88, 0.95, we), lerp(1.05, 0.75, we));
      const Lz = Math.min(2.5, 1.5 / sl + 0.15); for (let i = 0; i < SN; i++) { const y = G + lerp(wy0 + 0.03, wy1 - 0.03, i / (SN - 1)), z0 = B + 0.02; sp.set([wx0 + 0.03, y, z0, wx1 - 0.03, y, z0, wx0 + dx * Lz, y - sl * Lz, z0 + Lz, wx1 + dx * Lz, y - sl * Lz, z0 + Lz], i * 12); } sg.attributes.position.needsUpdate = true; shaft.material.opacity = 0.028 * ss(0.05, 0.5, wm) * (1 - ss(0, 0.3, op)); shaft.visible = shaft.material.opacity > 0.002;
      for (const m of rays) m.material.opacity = 0.6 * m.userData.o * ss(0.2, 0.9, op) * (0.85 + 0.15 * Math.sin(T0 * 0.5 + m.userData.i * 1.7));
      const mk = Math.max(0.55 * ss(0.4, 1, wm), op); mo.visible = mk > 0.01; for (let i = 0; i < MN; i++) { const u = fr(hh(i * 2.9) + T0 * 0.018 * (0.5 + hh(i))), s = mk * 0.018 * (0.4 + hh(i * 3.1)) * Math.sin(Math.PI * u) * (op > 0.3 || i % 3 === 0 ? 1 : 0); M4.makeScale(s, s, s); M4.setPosition(-1.6 + 3.2 * hh(i * 1.7) + 0.08 * Math.sin(T0 * 0.35 + i), G + 0.2 + 1.9 * u, -4.2 + 4.4 * hh(i * 4.3) + 0.06 * Math.sin(T0 * 0.3 + i * 2)); mo.setMatrixAt(i, M4); } mo.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeAmiensGate, makeMartinRoom };
}
