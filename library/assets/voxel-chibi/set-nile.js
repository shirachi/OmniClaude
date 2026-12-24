// @reel rowed-wrong-way
// set-nile.js: the Nile by day for the Fjällbacka adapter (ROOMS.nileRiver, ROOMS.nileLanding), 2026-12-19, rowed-wrong-way (Athanasius, AD 362).
//   nileRiver: open river at HERE. Far bank (-z): mud, reeds, a green strip, date palms, a mudbrick farm with a pigeon tower and a shaduf; from x 8 on (screen right) only EMPTY stepped
//     dunes; three tiny far pyramids in the haze. A low near bank lies behind the lens, and both banks swing in at |x| > 26 so the along-river views close on palms and dunes.
//   nileLanding: steps into the water, a small dock, a mudbrick house with a doorway and a lamp window, a long wall (statue spots left EMPTY behind it), palms, jars, nets, a village behind.
// The water is a surface of voxel cells drawn in a shader: every row of cells slides toward -x (NILE_FLOW m/s), a pure function of time: no wrap, no texture loop, nothing pops.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Numbers mirror reels/rowed-wrong-way/perf/_layout.mjs (WATER, LANDING); the proof perf asserts that they agree. Proof: reels/_set_nile_proof.
export const GROUND = -0.8;
const G0 = GROUND;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** current toward -x (screen left, home), metres per second: anything left to drift (petals, a lost oar, foam) moves at this speed */
export const NILE_FLOW = 0.42;

/** Open river (SPOTS_FJ.nileRiver), stage-local chibi metres. Water surface y = GROUND (WATER of _layout.mjs); boats travel x -14..14 in lane z -3..3; az 0 looks at the far bank.
 *  farm / palms stand at x < 6, desert = the x range of the far bank with nothing but dunes. frog = lily pad for the s12 frog (pad top y), shown with mood key pads 1.
 *  reeds = the s08 reed bed, shown with mood key reeds 1 (default 0: the lane is open water). Front reeds z front, back reeds z back, the skiff slides through `channel`;
 *  sit = skiff centre when hidden (heading 90). Tops above water: frontTop hides ducked heads, backTop lets the big boat's helmets rise over it (barge centre z <= bargeZ). */
export const NILE_RIVER = {
  waterY: G0, flow: NILE_FLOW, lane: { x: [-14, 14], z: [-3, 3] }, farm: [-5.2, G0 + 0.3, -13.2], desert: [8, 30], pyramids: [7.6, G0, -66], sun: [-24, 13, -70],
  reeds: { x: [2.7, 6.3], front: [0.5, 0.95], back: [-1.35, -0.75], channel: [-0.6, 0.4], sit: [4.5, G0, -0.1], frontTop: 0.58, backTop: 0.92, bargeZ: -2.2 },
  frog: [0.55, G0 + 0.02, 1.15],
};
/** far / near waterline z at x (river spot) */
export const farZ = (x) => -8.7 + 0.45 * Math.sin(x * 0.35 + 0.8) + 0.2 * Math.sin(x * 0.9) + 15 * ss(24, 62, Math.abs(x));
export const nearZ = (x) => 9.8 + 0.4 * Math.sin(x * 0.3 + 2) + 0.2 * Math.sin(x * 0.8 + 1) + 17 * ss(22, 62, Math.abs(x));
/** Landing (SPOTS_FJ.nileLanding), seen from the river. All y are world heights like LANDING in _layout.mjs (GROUND + height above water). land = dry ground and dock deck.
 *  ath = on the second step (top 0.16), woman = waist-deep in front of the steps. house = front wall plane (z) with a doorway and the lamp window; wallPlane = where a shadow prop goes
 *  (flat wall, nothing sticks out past it). statue / idols = EMPTY spots behind the wall with clean sky behind them. doorway = standing spot in the lit door (opening 1.14 high, so a
 *  1.05 m chibi fits). yard = standing spots on dry ground. Mood key lamp 0..1 lights window, doorway, wall pool, yard pool and the streak on the water. */
export const NILE_LANDING = {
  waterY: G0, land: 0.32, dock: { x: [0.1, 2.3], z: [-1.0, -0.15] }, berth: { x: 1.3, z: 0.35 }, steps: { x: [-1.1, 0.0], z: [-0.9, 0.1] }, ath: [-0.25, G0 + 0.16, -0.45], woman: [-0.75, G0 - 0.3, -0.1],
  house: { at: [-1.35, G0 + 0.32, -2.5], w: 1.9, h: 1.75, door: [-0.8, 1.14], window: [-1.85, 1.0] }, wallPlane: { z: -2.46, x: [-2.3, -0.4], y: [G0 + 0.32, G0 + 2.07] },
  doorway: [-0.8, G0 + 0.36, -2.42], yard: [[-0.5, G0 + 0.32, -1.5], [0.35, G0 + 0.32, -1.6], [-1.5, G0 + 0.32, -1.6]], onDock: [1.0, G0 + 0.32, -0.6],
  wall: { x: [0.6, 5], z: -2.9, h: 1.15 }, statue: [1.5, G0 + 0.32, -3.4], idols: [[0.85, G0 + 0.32, -3.35], [2.15, G0 + 0.32, -3.35]], sun: [-24, 9, -70],
};
/** landing waterline: straight stone quay at x -2.9..3.3, natural bank beyond; on the right the shore falls back and the river opens */
export const quayZ = (x) => { const o = Math.max(0, x - 3.3, -2.9 - x), k = ss(0, 2.5, o); return -0.9 + k * (0.28 * Math.sin(x * 0.7 + 0.5) + 0.14 * Math.sin(x * 1.7)) + (x > 0 ? -11 * ss(6, 22, x) + 12 * ss(34, 64, x) : 5 * ss(7, 26, -x)); };

export const NILE_RIVER_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'nileRiver' };
export const NILE_LANDING_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'nileLanding' };
/** key runs on the sun: 1.4 fresh morning .. 1 clear day .. 0.75 gold .. 0 dusk, so moodMix between any two is the time of day passing (all share one hour: no sky re-bake).
 *  lamp 0..1 = the window. moodMix drops `lamp` but carries `bulb`, which mirrors it; to drive it in a perf use nileMood('nileMorning', { lamp: k }) or nileMix(a, b, k, { lamp }). */
const BASE = { lift: '#020200', hour: 10.5, fjExposure: 1.0 };
export const NILE_MOODS = {
  nileMorning: { ...BASE, gain: '#fff4e8', sat: 1.1, exposure: 1.02, vig: 0.18, fjGain: '#fffaf6', card: [1.0, 0.96, 0.92], fog: '#f0e0d2', key: 1.4, lamp: 0.8, bulb: 0.8 },
  nileDay: { ...BASE, gain: '#fff8ea', sat: 1.14, exposure: 1.03, vig: 0.16, fjGain: '#fffdfa', card: [1.0, 0.975, 0.92], fog: '#e6e8d6', key: 1, lamp: 0, bulb: 0 },
  nileGold: { ...BASE, gain: '#ffeccc', sat: 1.13, exposure: 1.0, vig: 0.2, fjGain: '#fff6e8', card: [1.0, 0.93, 0.82], fog: '#f6cf9c', key: 0.75, lamp: 0, bulb: 0 },
  nileDusk: { ...BASE, gain: '#e6d0ec', sat: 1.06, exposure: 0.96, vig: 0.28, fjGain: '#fff3ee', card: [0.9, 0.82, 0.9], fog: '#b88aa6', key: 0, lamp: 1, bulb: 1 },
};
/** a mood with keys spread on: nileMood('nileDusk', { lamp: 0.4 }); keys: lamp 0..1, reeds 0 | 1, pads 0 | 1 (river) */
export const nileMood = (m, keys = {}) => { const M = { ...(typeof m === 'string' ? NILE_MOODS[m] : m), ...keys }; if (keys.lamp != null) M.bulb = keys.lamp; return M; };
/** smooth mix of two Nile moods (card and lamp included), then keys spread on */
export const nileMix = (a, b, k, keys = {}) => {
  const A = typeof a === 'string' ? NILE_MOODS[a] : a, B = typeof b === 'string' ? NILE_MOODS[b] : b, u = clamp(k), h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), O = {};
  for (const n of Object.keys(A)) { const p = A[n], q = B[n] ?? p; O[n] = typeof p === 'number' ? lerp(p, q, u) : Array.isArray(p) ? p.map((v, i) => lerp(v, q[i], u)) : typeof p === 'string' && p[0] === '#' ? '#' + h(p).map((v, i) => Math.round(lerp(v, h(q)[i], u)).toString(16).padStart(2, '0')).join('') : p; }
  return nileMood(O, keys);
};

export function nileSets({ THREE, tools, hh }) {
  const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color();
  const C = (h) => new THREE.Color(h);
  // ---- time of day: weights over [dusk, gold, day, morning]
  const weights = (key) => (key <= 0.75 ? [1 - key / 0.75, key / 0.75, 0, 0] : key <= 1 ? [0, (1 - key) / 0.25, (key - 0.75) / 0.25, 0] : [0, 0, 1 - clamp((key - 1) / 0.4), clamp((key - 1) / 0.4)]);
  const four = (...hex) => { const L = hex.map(C), o = new THREE.Color(); return (w) => { o.setRGB(0, 0, 0); L.forEach((c, i) => { o.r += c.r * w[i]; o.g += c.g * w[i]; o.b += c.b * w[i]; }); return o; }; };
  const num = (...v) => (w) => v.reduce((s, x, i) => s + x * w[i], 0);
  const TINT = four('#8d84ad', '#ffeccb', '#ffffff', '#fdf3ec');

  /** voxel kit: add(tone, x, y0, z, w, h, d) (centre x z, bottom y0); rot(tone, x, y, z, w, h, d, ry, rz, rx) centre + turn (Ry Rz Rx). tone '#day' or '#day|#dusk'; one InstancedMesh per tone.
   *  haze = share of the fog colour at day; sway = metres of wind sway per metre above `swayY`. */
  function kit(grp, G, { E0 = 0.32, basic = false, shadow = true, cast = shadow, haze = 0, sway = 0, swayY = 0, uT } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YZX');
    const put = (t, r) => { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(r); };
    const wind = (m) => {
      if (!sway) return m;
      m.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        { float hy = max(0.0, mvPosition.y - (${(G + swayY).toFixed(3)})), ph = instanceMatrix[3].x * 0.55 + instanceMatrix[3].z * 0.4;
          mvPosition.x += ${sway.toFixed(4)} * hy * (sin(uT * 1.25 + ph) + 0.4 * sin(uT * 2.9 + ph * 2.3)); mvPosition.z += ${(sway * 0.5).toFixed(4)} * hy * sin(uT * 0.9 + ph * 1.4); }
        mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`); };
      m.customProgramCacheKey = () => `nile${sway}/${swayY}`; return m;
    };
    return {
      add(t, x, y0, z, w, h, d) { put(t, [x, y0 + h / 2, z, w, h, d]); }, rot(t, x, y, z, w, h, d, ry, rz = 0, rx = 0) { put(t, [x, y, z, w, h, d, ry, rz, rx]); },
      done() {
        for (const [t, L] of by) {
          const [a, b] = t.split('|'), m = wind(basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: C(a), emissiveIntensity: 1, fog: false })), im = new THREE.InstancedMesh(geo, m, L.length);
          L.forEach((r, i) => { P.set(r[0], G + r[1], r[2]); S.set(r[3], r[4], r[5]); if (r.length > 6) Q.setFromEuler(E.set(r[8], r[6], r[7], 'YZX')); else Q.identity(); im.setMatrixAt(i, M4.compose(P, Q, S)); });
          im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: C(a), b: b ? C(b) : null });
        }
        by.clear();
      },
      look({ tint, dusk, fog, e = 1 }) {
        for (const { m, a, b } of ms) {
          _c.copy(a).multiply(tint); if (b) _c.lerp(b, dusk); if (haze) _c.lerp(fog, haze * (1 + 0.5 * dusk));
          if (basic) m.color.copy(_c); else { m.emissive.copy(_c).multiplyScalar(E0 * e + 0.3 * dusk); m.color.copy(_c).multiplyScalar(1 - 0.5 * dusk); }
        }
      },
    };
  }
  const radial = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });

  // ============================================================ the water =======================================================
  const N3 = (c) => `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4)).join(', ')})`, L3 = (h) => N3(C(h));
  /** one big plane, coloured per voxel cell in the fragment shader. bank = GLSL `float bankF(float x)` (far waterline), near = `float bankN(float x)` (second waterline or 1e3),
   *  refl = `vec4 mirror(vec3 p, vec3 R, float j)`: what the reflected ray meets (linear rgb, a = cover) */
  function waterPlane(grp, G, { bank, near, refl, sun }) {
    const U = { uT: { value: 0 }, uLamp: { value: 0 }, uDusk: { value: 0 }, uPath: { value: 0 }, uSun: { value: new THREE.Vector2(sun[0], sun[2]).normalize() } };
    for (const n of ['uDeep', 'uMid', 'uLite', 'uShal', 'uHor', 'uSky', 'uGlint', 'uSunC', 'uTint']) U[n] = { value: new THREE.Color() };
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vCam;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position; vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; varying vec3 vCam; uniform float uT, uLamp, uDusk, uPath; uniform vec2 uSun; uniform vec3 uDeep, uMid, uLite, uShal, uHor, uSky, uGlint, uSunC, uTint;
        float h1(float n) { vec2 p = fract(vec2(n) * vec2(0.1031, 0.11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
        float h2(vec2 q) { vec3 p = fract(vec3(q.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        ${bank}
        ${near}
        ${refl}
        vec3 cells(vec3 p, vec3 V, float lod, vec2 fw) {
          vec2 c = vec2(0.27, 0.088) * exp2(lod); float r = floor(p.z / c.y); c.x *= 0.65 + 1.1 * h1(r * 3.3 + 77.0); float zc = (r + 0.5) * c.y, v = ${NILE_FLOW.toFixed(3)} * (1.0 + 0.2 * sin(zc * 1.3) + 0.1 * sin(zc * 3.7 + 1.0)), off = uT * v + (0.5 * mod(r, 2.0) + 0.35 * h1(r * 1.7 + 500.0)) * c.x;
          float fx = p.x + off, ix = floor(fx / c.x), id = h2(vec2(ix, r) + lod * 37.0 + 900.0), id2 = h2(vec2(ix * 1.7 + 709.0, r * 1.3 + 904.0));
          vec2 q = vec2((ix + 0.5) * c.x + 400.0, zc + 400.0), g = fract(vec2(fx, p.z) / c); float soft = 1.0 - smoothstep(0.25, 0.8, max(fw.x / c.x, fw.y / c.y));
          float patchy = vn(q * vec2(0.2, 0.55) + vec2(0.0, uT * 0.05)), chop = vn(q * vec2(0.8, 2.6) + vec2(0.0, uT * 0.3)), stripe = vn(q * vec2(0.28, 3.4) + vec2(7.0, uT * 0.12));
          float swell = 0.5 + 0.5 * sin(zc * 3.1 + 4.0 * vn(q * vec2(0.35, 0.5) + 3.0) - uT * 0.9);
          float j = (id - 0.5) * soft; vec3 pc = vec3(p.x + (0.5 - g.x) * c.x, p.y, zc); V = normalize(vCam - pc);   // everything below is one colour per cell
          vec3 col = mix(uDeep, uMid, clamp(0.15 + 0.75 * patchy + 0.5 * j, 0.0, 1.0));
          float wv = 0.5 * chop + 0.5 * swell + 0.3 * j;
          col = mix(col, uDeep * 0.82, (1.0 - smoothstep(0.12, 0.42, wv)) * 0.6);
          col = mix(col, uLite, smoothstep(0.56, 0.92, wv) * 0.62);
          col = mix(col, uLite, smoothstep(0.7, 0.86, stripe + 0.12 * j) * 0.5);
          float vy = clamp(V.y, 0.0, 1.0), fres = 0.05 + 0.66 * pow(1.0 - vy, 3.4);
          vec3 R = normalize(vec3(-V.x + 0.16 * (chop - 0.5), V.y + 0.03 + 0.05 * j, -V.z)); vec3 sky = mix(uHor, uSky, smoothstep(0.0, 0.55, R.y + 0.12 * j));
          vec4 mir = mirror(pc, R, 1.6 * j + chop - 0.5);
          sky = mix(sky, mir.rgb, mir.a * 0.85);
          col = mix(col, sky, clamp(fres + 0.12 * j * fres + 0.22 * mir.a * (1.0 - fres), 0.0, 0.92));
          float db = p.z - bankF(p.x), dn = bankN(p.x) - p.z, d = min(db, dn);
          col = mix(col, uShal, 0.6 * (1.0 - smoothstep(0.0, 1.5 + 0.5 * j, d)));
          float al = dot(normalize(R.xz), uSun), sp = uPath * (1.0 - mir.a) * smoothstep(0.97, 1.0, al) * (1.0 - smoothstep(0.08, 0.5, R.y)) * smoothstep(0.35, 0.8, wv + 0.15);   // broken sun path
          col = mix(col, uSunC, clamp(smoothstep(0.0, 0.14, sp * 0.8 - id2) * 0.8 * soft + 0.18 * sp, 0.0, 1.0));
          float wk = max(0.0, sin(uT * (1.4 + 1.8 * id) + id2 * 400.0)); wk *= wk; col = mix(col, uGlint, step(0.965, id2) * wk * 0.6 * soft);   // winking cells
          vec2 e = min(g, 1.0 - g) * c; float gap = 1.0 - smoothstep(0.004, 0.004 + max(fw.y, 0.006), min(e.x, e.y)); col *= 1.0 - 0.05 * gap * soft; col += (0.035 + 0.05 * wv) * uLite * step(0.7, g.y) * soft;   // joints and a lit lip
          float lap = 0.07 + 0.05 * sin(uT * 1.1 + q.x * 0.9) + 0.07 * id; col = mix(col, uGlint, 0.75 * (1.0 - smoothstep(0.03, 0.08, abs(d - lap))) * step(0.22, id2));   // foam along the bank
          return col;
        }`).replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 V = vCam - vL; float dist = length(V); V /= dist; vec2 fw = vec2(length(vec2(dFdx(vL.x), dFdy(vL.x))), length(vec2(dFdx(vL.z), dFdy(vL.z))));
          float lod = clamp(log2(dist / 5.5), 0.0, 5.0), l0 = floor(lod), k = smoothstep(0.3, 0.7, lod - l0);
          vec3 a = k < 0.999 ? cells(vL, V, l0, fw) : vec3(0.0), b = k > 0.001 ? cells(vL, V, l0 + 1.0, fw) : vec3(0.0); diffuseColor.rgb = mix(a, b, k); }`);
    };
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), m); pl.position.y = G; pl.frustumCulled = false; grp.add(pl);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#08303a', opacity: 0.3, transparent: true, depthWrite: false, fog: false })); sh.position.y = G + 0.004; sh.receiveShadow = true; sh.renderOrder = 1; grp.add(sh);   // boats, palms and the dock shade the water
    // raised ripples: low blocks that rise, ride the current and sink again (closed form, zero size at both ends of their life)
    const N = 1000, rm = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), rip = new THREE.InstancedMesh(geo, rm, N), M4 = new THREE.Matrix4(); rip.frustumCulled = false; grp.add(rip);
    const ripple = (t, ok) => {
      for (let i = 0; i < N; i++) {
        const T = 3 + 3 * hh(i * 1.9), ph = t / T + hh(i * 7.7), n = Math.floor(ph), u = ph - n, s = i * 3.17 + n * 11.3, z = -6.5 + 13 * hh(s + 1.3), x = -17 + 34 * hh(s) + NILE_FLOW * T * (0.5 - u), a = ok(x, z) ? Math.sin(Math.PI * u) ** 1.5 : 0;
        M4.makeScale((0.1 + 0.2 * hh(s + 4.4) ** 2) * a + 1e-5, 0.034 * a + 1e-5, (0.024 + 0.026 * hh(s + 2.2)) * (a > 0 ? 1 : 0) + 1e-5); M4.setPosition(x, G + 0.006 * a, z); rip.setMatrixAt(i, M4);
      }
      rip.instanceMatrix.needsUpdate = true;
    };
    const pal = { uDeep: four('#2c3a5e', '#24858c', '#1f8290', '#2f7f8e'), uMid: four('#4c5580', '#46a6a0', '#37a3a8', '#54a3a8'), uLite: four('#9a7fa4', '#b2d4b0', '#7fd0c4', '#a5d6cc'), uShal: four('#6a5a70', '#a09a66', '#86b48c', '#9aae90'), uHor: four('#e8a08c', '#ffdca0', '#cfeaf0', '#fbe3cf'),
      uSky: four('#4a4684', '#79b4cf', '#5fb2e6', '#86bfe2'), uGlint: four('#e8b0b4', '#fff0c4', '#f6fffb', '#fff6ea'), uSunC: four('#ffb07c', '#ffdc8e', '#fffbe0', '#ffe9c0'), uTint: TINT };
    const path = num(0.7, 1.0, 0.25, 0.6);
    return { U, frame(t, w, lamp, ok) { U.uT.value = t; U.uLamp.value = lamp; U.uDusk.value = w[0]; U.uPath.value = path(w); for (const n in pal) U[n].value.copy(pal[n](w)); rm.color.copy(U.uLite.value).lerp(U.uGlint.value, 0.3); ripple(t, ok); } };
  }

  // ============================================================ sky, birds, plants ==============================================
  function sky(grp, G, canvasTex, sun, clouds) {
    const dome = (st, r, order) => {
      const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m;
    };
    const D = [dome([[0, '#1c2558'], [0.22, '#333a78'], [0.33, '#5f5596'], [0.41, '#a56e9e'], [0.452, '#e28a8a'], [0.482, '#ffb27a'], [0.499, '#ffd79a'], [0.52, '#c08a86'], [1, '#4a4058']], 96, -8),
      dome([[0, '#3a78c8'], [0.22, '#5c9fe0'], [0.32, '#92bfe6'], [0.385, '#dcc8cc'], [0.43, '#fcc9a0'], [0.465, '#ffd693'], [0.49, '#ffe9b6'], [0.51, '#e8c48c'], [1, '#8a6f4c']], 95.5, -7),
      dome([[0, '#1c62c4'], [0.24, '#2f84dc'], [0.36, '#5aa8ec'], [0.43, '#8cc8f2'], [0.475, '#c4e4f0'], [0.497, '#ecf2e0'], [0.51, '#d8cfa8'], [1, '#a89468']], 95, -6),
      dome([[0, '#2c68bc'], [0.24, '#4a92de'], [0.35, '#64abec'], [0.42, '#8ec7f2'], [0.455, '#bfdff2'], [0.478, '#f4e2d0'], [0.495, '#ffdfb4'], [0.51, '#e0c8a8'], [1, '#8f8270']], 94.5, -5)];
    const rt = radial(canvasTex), glow = (hex, p, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(p[0], G + p[1], p[2]); m.scale.set(s, s, 1); grp.add(m); return m; };
    const halo = glow('#ffc070', sun, 52, 0), disc = glow('#fff2cc', sun, 9, 0); halo.renderOrder = disc.renderOrder = -3; const CL = kit(grp, G, { basic: true });
    for (const [ad, y, s] of clouds) {
      const a = ad * Math.PI / 180, r = 78, sd = ad * 3.7 + 11, ox = Math.sin(a) * r, oz = -Math.cos(a) * r, n = 8;
      for (let j = 0; j < n; j++) {
        const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.6 + 1.5 * hh(sd + j * 1.7)) * s, x = ox + u * 4.8 * s * Math.cos(a), z = oz + u * 4.8 * s * Math.sin(a);
        CL.add('#e2ebee|#c2708c', x, y - 0.2 * s, z, w * 0.94, 0.24 * s, 1.1 * s); CL.add(pick(['#fbfaf2|#ee9a94', '#f4f6f0|#e68f92'], hh(sd + j)), x, y, z, w, (0.4 + 0.5 * e) * s, 1.3 * s);
        if (hh(sd + j * 2.9) < 0.3 + 0.6 * e) CL.add('#ffffff|#b47aa4', x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.4 + 0.45 * e) * s, z, w * 0.62, (0.3 + 0.3 * e) * s, 1.1 * s);
      }
    }
    CL.done(); const ho = num(0.75, 0.7, 0.16, 0.38), dy = num(-6, 0, 12, -2);
    return { glow, rt, frame(w, L) {
      D[0].visible = w[0] > 0; D[1].visible = w[1] > 0; D[1].material.opacity = w[0] > 0 ? w[1] : 1; D[2].visible = w[2] > 0; D[2].material.opacity = w[1] > 0 ? w[2] : 1; D[3].visible = w[3] > 0; D[3].material.opacity = w[3];
      halo.material.opacity = ho(w); disc.material.opacity = Math.min(1, ho(w) * 1.2); halo.position.y = disc.position.y = G + sun[1] + dy(w); CL.look(L); } };
  }
  /** white egrets gliding in closed form: [x, y, z, size, phase] */
  function flock(grp, G, list) {
    const M = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), bs = list.map(([x, y, z, s, p]) => {
      const g = new THREE.Group(), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, M); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, 0, 0); o.add(b); } g.add(o); return o; });
      const b = new THREE.Mesh(geo, M); b.scale.set(0.12 * s, 0.1 * s, 0.42 * s); g.add(b); grp.add(g); return { g, w, x, y, z, p }; });
    return (t, c) => { M.color.copy(c); for (const b of bs) { const a = t * 0.3 + b.p; b.g.position.set(b.x + 2.2 * Math.sin(a), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z + Math.cos(a)); b.g.rotation.y = a + Math.PI / 2;
      const fl = 0.55 * Math.sin(t * 8 + b.p * 3) * (0.55 + 0.45 * Math.sin(t * 0.9 + b.p)); b.w[0].rotation.z = -fl - 0.12; b.w[1].rotation.z = fl + 0.12; } };
  }
  const TRUNK = ['#8a6a4a|#4a3a52', '#7a5c3f|#423349', '#98775a|#54425a', '#6c5038|#3a2d42'], FR = ['#5f9a3a|#3c4a52', '#6fae44|#465658', '#4f8632|#33424c', '#82bb52|#54625c'], FRD = ['#3f7030|#2a3644', '#4a7c36|#303e48'], FDRY = ['#b59a58|#6a5464', '#a48a4c|#604c5c'], DATE = ['#c0692a|#6a4048', '#d8862f|#7a4c4a', '#a85524|#5c3844'];
  const REED = ['#7c9a46|#46504e', '#8fae54|#525c54', '#6b8a3c|#3c4848', '#a3b865|#5e645a', '#5c7a36|#344042'], PLUME = ['#cbb27c|#8a6c74', '#b99a64|#7a5e6a', '#d9c592|#987a7e'];
  /** date palm: bent trunk with leaf-scar rings (kit T), feathered fronds of turned slats and date clusters (kit L). m = slat steps per frond (3 far .. 7 near) */
  function palm(T, L, x, y0, z, h, s, sd, { n = 13, m = 7, lean = 0.5 } = {}) {
    const la = hh(sd) * 6.283, lx = Math.cos(la) * lean * h * 0.22, lz = Math.sin(la) * lean * h * 0.22, N = Math.ceil(h / (m > 4 ? 0.13 : 0.26));
    for (let i = 0; i < N; i++) { const u = i / N, w = (0.2 - 0.07 * u + (i < 2 ? 0.06 : 0) + (i % 2 ? 0.025 : 0)) * s; T.rot(pick(TRUNK, hh(sd + i * 3.1)), x + lx * u * u, y0 + (i + 0.5) * h / N, z + lz * u * u, w, h / N + 0.01, w, hh(sd + i) * 0.5); }
    const cx = x + lx, cy = y0 + h, cz = z + lz; T.add(TRUNK[1], cx, cy - 0.06 * s, cz, 0.24 * s, 0.2 * s, 0.24 * s);
    for (let i = 0; i < n; i++) {
      const a = i * 2.399 + sd, k = i / (n - 1), dry = k > 0.86, Ln = (1.12 + 0.28 * hh(sd + i * 3)) * s * (dry ? 0.75 : 1), el0 = lerp(1.15, -0.35, k), ca = Math.cos(a), sa = Math.sin(a); let r = 0.05 * s, y = 0.06 * s;
      for (let j = 0; j < m; j++) {
        const u = (j + 0.5) / m, el = el0 - 1.5 * u * u - 0.2 * u, dl = Ln / m, mr = r + Math.cos(el) * dl / 2, my = y + Math.sin(el) * dl / 2; r += Math.cos(el) * dl; y += Math.sin(el) * dl;
        const tone = dry ? pick(FDRY, hh(sd + i + j)) : u + k * 0.6 > 1.05 ? pick(FRD, hh(sd + i * 3 + j)) : pick(FR, hh(sd + i * 5 + j * 2)), lf = (0.36 * Math.sin(Math.PI * (0.2 + 0.74 * u)) + 0.05) * s * (0.86 + 0.28 * hh(sd + i * 7 + j * 3)), dr = 0.5 + 0.5 * u;
        L.rot(dry ? FDRY[0] : FRD[0], cx + ca * mr, cy + my, cz + sa * mr, dl * 1.12, 0.035 * s, 0.045 * s, -a, el);
        for (const q of [-1, 1]) { const oz = q * Math.cos(dr) * lf / 2, oy = -Math.sin(dr) * lf / 2, ux = -Math.sin(el) * oy, uy = Math.cos(el) * oy; L.rot(tone, cx + ca * (mr + ux) - sa * oz, cy + my + uy, cz + sa * (mr + ux) + ca * oz, dl * (m > 4 ? 0.6 : 0.82), 0.022 * s, lf, -a, el, q * dr); }
      }
    }
    if (m > 3) for (let c = 0; c < 4; c++) { const a = c * 1.57 + sd * 2, n2 = m > 5 ? 11 : 5; for (let i = 0; i < n2; i++) { const u = i / n2; T.add(pick(DATE, hh(sd + c * 7 + i)), cx + Math.cos(a) * (0.17 + 0.06 * hh(i + c)) * s, cy - (0.12 + 0.3 * u) * s, cz + Math.sin(a) * (0.17 + 0.06 * hh(i * 3 + c)) * s, 0.07 * s, 0.07 * s, 0.07 * s); } }
  }
  /** reeds / papyrus: n stems in an ellipse (rx, rz), bent blades, some with a feathery head. Put them in a swaying kit. */
  function reeds(K, x, y0, z, n, h, rx, rz, sd, { head = 0.3, w = 0.026, spread = 0.35 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.399 + sd, q = Math.sqrt((i + 0.5) / n), h1 = h * (0.72 + 0.28 * hh(sd + i * 1.7)), bx = x + Math.cos(a) * q * rx, bz = z + Math.sin(a) * q * rz, b = (hh(sd + i * 3.3) - 0.5) * spread * h1, t = pick(REED, hh(sd + i * 5.9)), S = 4;
      for (let k = 0; k < S; k++) { const u = (k + 0.5) / S; K.rot(t, bx + b * u * u, y0 + h1 * u, bz, w * (1 - 0.14 * k), h1 / S * 1.04, w * (1 - 0.14 * k), 0, -b * u * 2 / h1); }
      if (hh(sd + i * 4.1) < head) { K.rot(pick(PLUME, hh(i + sd)), bx + b, y0 + h1 + 0.035, bz, 0.036, 0.11, 0.036, 0, -b * 2 / h1); K.rot(pick(PLUME, hh(i * 2 + sd)), bx + b * 1.1, y0 + h1 + 0.1, bz, 0.022, 0.07, 0.022, 0, -b * 2 / h1); }
      else if (hh(sd + i * 8.3) < 0.55) { const s = hh(i * 3 + sd) < 0.5 ? -1 : 1; K.rot(pick(REED, hh(sd + i * 2.2)), bx + b * 0.4 + s * 0.07, y0 + h1 * 0.66, bz, 0.018, h1 * 0.34, 0.03, 0, -s * 0.55); }
    }
  }
  const CLAY = ['#b0683e|#6c4452', '#bd7548|#764c56', '#a45d36|#62404e'], CLAY2 = ['#c98a5a|#805660', '#bd7c4c|#78505a'];
  const jar = (K, x, y, z, s, T) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(T[i % T.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(T[(i + 1) % T.length], x, yy, z, r * 1.4 * s, h * s - 0.001, r * 2 * s); return yy + h * s; }, y);
  const MUD = ['#c99a66|#7a5a66', '#c09060|#725460', '#d1a470|#82606a', '#b88858|#6c4e5c', '#cc9f6c|#7c5c68'], MUDD = ['#a67a4e|#5e4454', '#9a7048|#563e50', '#b08456|#664a58'], PLAS = ['#e3c69a|#8e7080', '#ddbf92|#886a7a', '#e8cda4|#947684', '#d9b98a|#846674'];
  const WOOD = ['#8a6340|#503c4c', '#7a5636|#463444', '#98704a|#5a4454', '#6b4a2e|#3c2c3c'], DARK = '#3a2a20|#1e1728', LINEN = ['#efe4cb|#a48c9c', '#e4d6b8|#9a8292', '#f5ecd8|#ac94a2'];
  const CROP = ['#7fae48|#4c5a54', '#8fbc52|#56645a', '#6f9e3e|#424f4e', '#9cc660|#606e5e'], GRASS = ['#93a850|#565c56', '#84994a|#4c524e', '#a3b55c|#62685c', '#788c42|#444a48'], SAND = ['#e2c48c|#947280', '#dcbc82|#8e6c7a', '#e9ce9a|#9c7a86', '#d5b378|#866474', '#e5c992|#967482'], WETS = ['#9a7a54|#54424e', '#8e6f4c|#4c3a48', '#a6855c|#5e4a54'];
  const DUNE = ['#ecc27c|#a87880', '#e6b970|#a07078', '#f2cd8c|#b48488', '#deae66|#966870', '#f6d79a|#bc8e8e'], DUNS = ['#bd7f48|#70496a', '#b57640|#674262', '#cf975a|#825a70'];
  /** dune field height 0..1: long winding ridges with a sharp crest (gentle windward side, steep lee side) */
  const ridge = (p, e = 0.68) => { const u = p - Math.floor(p); return u < e ? (u / e) ** 1.25 : ((1 - u) / (1 - e)) ** 1.1; };
  const dunes = (x, z) => 0.6 * ridge(x * 0.1 - z * 0.085 + 0.22 * Math.sin(z * 0.2 + x * 0.07) + 0.35, 0.62) + 0.28 * ridge(x * 0.19 - z * 0.05 + 0.2 * Math.sin(z * 0.31 + 1) + 0.1, 0.6) + 0.12;
  /** lit windward faces, one clear shaded lee face behind each crest; little random jitter, so the ridges read */
  const duneTone = (h, x, z, q, j) => { const e = 0.5, sl = h(x + e, z) - h(x - e, z); return sl < -0.2 ? pick(DUNS.slice(0, 2), q) : sl < -0.07 ? DUNS[j < 0.75 ? 2 : 0] : sl > 0.2 ? pick([DUNE[4], DUNE[2]], q) : j < 0.8 ? DUNE[0] : j < 0.93 ? DUNE[1] : DUNE[2]; };
  /** mudbrick wall face of blocks: plane 'z' (runs along x) or 'x' (runs along z); face = outer plane, dir = +1 / -1 the way it looks, holes [[a0, a1, y0, y1]]; blocks only ever recede from the face */
  function bricks(K, plane, face, dir, a0, a1, y0, y1, th, { bw = 0.2, bh = 0.125, holes = [], T = MUD, TD = MUDD, sd = 0, jit = 0.012, dark = 0.1 } = {}) {
    const rows = Math.round((y1 - y0) / bh), rh = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * rh;
      for (let a = a0 - (r % 2) * bw / 2; a < a1 - 1e-4; a += bw) {
        let seg = [[Math.max(a, a0), Math.min(a + bw, a1)]];
        for (const [h0, h1, v0, v1] of holes) if (y + rh / 2 > v0 && y + rh / 2 < v1) seg = seg.flatMap(([s, e]) => [[s, Math.min(e, h0)], [Math.max(s, h1), e]]);
        for (const [s, e] of seg) {
          if (e - s < 0.012) continue;
          const c = (s + e) / 2, j = hh(c * 7.7 + r * 3.1 + sd), d = jit * j, t = hh(c * 3.3 + r * 9.1 + sd) < dark ? pick(TD, j) : pick(T, hh(c * 5.1 + r * 2.3 + sd)), m = face - dir * (d + th / 2);
          if (plane === 'z') K.add(t, c, y, m, e - s, rh, th); else K.add(t, m, y, c, th, rh, e - s);
        }
      }
    }
  }
  /** simple far house: voxel front and sides, parapet, dark door and windows on +z; lamps collects window points */
  function farHouse(K, x, y, z, w, h, d, sd, lamps, T = MUD) {
    const b = 0.3, nx = Math.max(2, Math.round(w / b)), ny = Math.max(2, Math.round(h / b)), bx = w / nx, by = h / ny;
    for (let i = 0; i < nx; i++) for (let r = 0; r < ny; r++) K.add(pick(T, hh(sd + i * 3.1 + r * 7.3)), x - w / 2 + (i + 0.5) * bx, y + r * by, z + d / 2 - 0.15 + 0.03 * hh(sd + i * 5 + r), bx, by, 0.3);
    for (const q of [-1, 1]) for (let i = 0; i < Math.round(d / 0.4); i++) for (let r = 0; r < ny; r++) K.add(pick(T, hh(sd + i * 4.1 + r * 2.3 + q)), x + q * (w / 2 - 0.1), y + r * by, z - d / 2 + (i + 0.5) * 0.4, 0.2 + 0.03 * hh(i + r), by, 0.4);
    K.add(MUDD[0], x, y, z - 0.1, w * 0.94, h - 0.1, d * 0.8); for (let i = 0; i < nx; i++) if (i % 2 === 0) K.add(pick(T, hh(sd + i)), x - w / 2 + (i + 0.5) * bx, y + h, z + d / 2 - 0.12, bx, 0.14, 0.24);
    K.add(DARK, x - w * 0.18, y, z + d / 2 + 0.01, 0.42, 0.95, 0.05); K.add(WOOD[3], x - w * 0.18, y + 0.95, z + d / 2 + 0.02, 0.56, 0.08, 0.07);
    for (const q of w > 1.8 ? [0.12, 0.34] : [0.24]) { K.add(DARK, x + q * w, y + h * 0.55, z + d / 2 + 0.01, 0.24, 0.28, 0.05); if (lamps) lamps.push([x + q * w, y + h * 0.55 + 0.14, z + d / 2 + 0.08]); }
    for (let i = 0; i < 5; i++) K.add(WOOD[i % 4], x - w / 2 + (i + 0.5) * w / 5, y + h - 0.16, z + d / 2 + 0.04, 0.07, 0.07, 0.16);
  }
  function hazeRings(grp, G, canvasTex, rings) {
    const t = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(0.9, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const ms = rings.map(([r, h, a], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: a, side: THREE.BackSide })); m.position.y = G + h / 2 - 0.6; m.renderOrder = 2 - i * 0.1; grp.add(m); return [m, a, i]; });
    return (t2, fog) => { for (const [m, a, i] of ms) { m.material.color.copy(fog); m.material.opacity = a * (1 + 0.06 * Math.sin(t2 * 0.35 + i * 2)); } };
  }
  function motes(grp, G, n, box) {
    const m = new THREE.MeshBasicMaterial({ color: '#ffedc8', transparent: true, opacity: 0.35, fog: false }), im = new THREE.InstancedMesh(geo, m, n), M4 = new THREE.Matrix4(); im.frustumCulled = false; grp.add(im);
    return (t) => { for (let i = 0; i < n; i++) { const u = (hh(i * 1.7) + t * (0.012 + 0.012 * hh(i))) % 1, s = (0.004 + 0.006 * hh(i * 3.1)) * Math.min(1, 8 * u, 8 * (1 - u)) + 1e-5; M4.makeScale(s, s, s); M4.setPosition(box[0] + (box[1] - box[0]) * u, G + 0.2 + 1.6 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.8 + i), box[2] + (box[3] - box[2]) * hh(i * 4.3)); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; };
  }
  const shadeOn = (grp, G, rt) => (x, y, z, w, d, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, color: '#3a2a1c', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, G + y, z); m.renderOrder = 1; grp.add(m); return m; };
  const CLOUDS = [[-63, 14, 1.3], [-46, 22, 1.1], [-35, 12.5, 0.8], [-20, 18, 1.1], [-7, 27, 1.2], [-2, 14.5, 0.7], [9, 20, 1.1], [17, 13.2, 0.8], [30, 24, 1.2], [42, 16, 1.0], [56, 21, 1.2], [5, 34, 1.3], [-28, 32, 1.3], [78, 15, 1.1], [-80, 17, 1.2], [96, 22, 1.2], [-100, 24, 1.2]];
  /** light rig shared by both spots */
  function sunRig(light) {
    const sunL = light('#fff0d4', 5, 8, 4), rim = light('#ffb870', -7, 4.5, -8), fill = light('#dfe8f4', -2, 4.5, 6), si = num(5, 22, 34, 24), ri = num(16, 40, 5, 22), fi = num(5, 12, 13, 14), fc = four('#a89cd8', '#e6d4c8', '#dfe8f4', '#e2def0'), rc = four('#ff9a74', '#ffb870', '#ffe0b0', '#ffc898');
    return (k2, w) => { sunL.intensity = si(w) * k2; rim.intensity = ri(w) * k2; rim.color.copy(rc(w)); fill.intensity = fi(w) * k2; fill.color.copy(fc(w)); };
  }
  /** small standing egret, beak toward dir */
  const egret = (K, x, y, z, s, dir = 1) => { const W = ['#fbfaf4|#c4a8b4', '#f0efe6|#b89ca8']; for (const q of [-1, 1]) K.add('#4a4038|#2a2030', x + q * 0.012 * s, y, z + q * 0.015 * s, 0.012 * s, 0.13 * s, 0.012 * s); K.add(W[0], x, y + 0.13 * s, z, 0.15 * s, 0.07 * s, 0.07 * s); K.add(W[1], x - dir * 0.085 * s, y + 0.12 * s, z, 0.06 * s, 0.045 * s, 0.05 * s); K.add(W[0], x + dir * 0.07 * s, y + 0.18 * s, z, 0.03 * s, 0.11 * s, 0.03 * s); K.add(W[0], x + dir * 0.085 * s, y + 0.28 * s, z, 0.06 * s, 0.045 * s, 0.045 * s); K.add('#e0a030|#8a6048', x + dir * 0.14 * s, y + 0.29 * s, z, 0.06 * s, 0.016 * s, 0.016 * s); };
  const pad = (K, x, z, r, sd, flower) => { const g = r / 3; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const e = Math.hypot(i, j) / 3.1, a = Math.atan2(j, i); if (e > 1.02 || (e > 0.3 && Math.abs(a - 0.6) < 0.22)) continue; K.add(pick(['#5f9a3e|#3c4e50', '#6caa48|#445a56', '#548c38|#344448'], hh(sd + i * 3.1 + j * 7.7)), x + i * g, 0, z + j * g, g * 0.97, 0.016 + (e > 0.8 ? 0.008 : 0), g * 0.97); }
    if (flower) { K.add('#f6d25a|#a87c60', x + r * 0.3, 0.03, z - r * 0.2, 0.03, 0.05, 0.03); for (let i = 0; i < 8; i++) { const a = i * 0.785; K.rot(i % 2 ? '#f8e6f0|#b890a8' : '#f2bcd4|#ac7c9c', x + r * 0.3 + Math.cos(a) * 0.04, 0.055, z - r * 0.2 + Math.sin(a) * 0.04, 0.06, 0.016, 0.03, -a, 0.6); } } };

  // ============================================================ the open river ==================================================
  function makeNileRiver(grp) {
    const { G, canvasTex, light } = tools(grp), S = NILE_RIVER;
    const water = waterPlane(grp, G, { sun: S.sun,
      bank: 'float bankF(float x) { return -8.7 + 0.45 * sin(x * 0.35 + 0.8) + 0.2 * sin(x * 0.9) + 15.0 * smoothstep(24.0, 62.0, abs(x)); }',
      near: 'float bankN(float x) { return 9.8 + 0.4 * sin(x * 0.3 + 2.0) + 0.2 * sin(x * 0.8 + 1.0) + 17.0 * smoothstep(22.0, 62.0, abs(x)); }',
      refl: `vec4 mirror(vec3 p, vec3 R, float j) {
        if (R.z > -0.03) return vec4(0.0); float s = (bankF(p.x) - 0.5 - p.z) / R.z; if (s < 0.0) return vec4(0.0);
        float x = p.x + R.x * s, y = R.y * s + 0.16 * j * min(1.0, s * 0.2), left = 1.0 - smoothstep(5.5, 8.5, x);
        float tr = 0.7 + 2.0 * smoothstep(0.4, 0.75, vn(vec2(x * 0.6 + 400.0, 3.5))), dn = 0.5 + 0.5 * vn(vec2(x * 0.25 + 400.0, 8.5)), top = mix(dn, tr, left);
        vec3 c = mix(${L3('#d8ad6c')}, mix(${L3('#5c8a44')}, ${L3('#a88a58')}, step(y, 0.22)), left) * uTint;
        return vec4(c, (1.0 - smoothstep(top - 0.2, top + 0.15, y)) * 0.85); }` }), uT = water.U.uT;
    const V = kit(grp, G, { E0: 0.3 }), FAR = kit(grp, G, { E0: 0.46, shadow: false, haze: 0.12 }), PYR = kit(grp, G, { E0: 0.6, shadow: false, haze: 0.42 }), PL = kit(grp, G, { E0: 0.34, sway: 0.018, swayY: 1.2, uT }), RD = kit(grp, G, { E0: 0.36, cast: false, sway: 0.06, uT }), kits = [V, FAR, PYR, PL, RD];

    // ---- far bank: mud lip, reeds, green strip and fields on the left, bare stepped dunes from x 8 on; dunes behind everything, a low gap toward the pyramids
    const desert = (x) => ss(5.6, 8.6, x), hgt = (x, z) => {
      const d = farZ(x) - z, D = desert(x), U = d - lerp(11, 1.5, D), gap = 1 - 0.86 * Math.exp(-(((x + 7.6 * z / 66) / (2.4 + 0.05 * -z)) ** 2)) * ss(-13, -22, z);
      const A = ss(0, 9, U) * 2.5 * dunes(x, z) + ss(9, 36, U) * 4.4 * dunes(x * 0.6 + 9, z * 0.6), q = d < 14 ? 0.07 : 0.16;
      return lerp(-0.14, 0.3, ss(0, 1, d)) + Math.round(Math.max(0, A) * gap * lerp(0.8, 1, D) / q) * q;
    };
    const plot = (x, z) => Math.floor((x + 40) / 2.7) * 7 + Math.floor((z + 60) / 3.1) * 13, tone = (x, z) => {
      const d = farZ(x) - z, D = desert(x), j = hh(x * 7.3 + z * 3.1), q = hh(x * 1.9 + z * 5.3), h = hgt(x, z);
      if (d < 0.34 + 0.12 * j) return pick(WETS, q);
      if (h > 0.36 || (D > 0.5 && d > 0.7)) { return duneTone(hgt, x, z, q, j); }
      if (d < 0.9) return pick(j < 0.4 * (1 - D) ? GRASS : SAND, q);
      if (D > 0.3 && j < D) return pick(SAND, q);
      if (d < 2) return pick(j < 0.82 ? GRASS : SAND, q);
      const P = hh(plot(x, z) + 0.5), edge = (x + 40) % 2.7 < 0.3 || (z + 60) % 3.1 < 0.3; return edge ? pick(SAND, q) : P < 0.5 ? pick(CROP, 0.5 * q + 0.5 * hh(Math.floor(x / 0.5) * 3.3)) : P < 0.75 ? pick(GRASS, q) : pick(WETS, q);
    };
    const tile = (K, x, z, s) => { const h = hgt(x, z), j = hh(x * 4.7 + z * 9.1); K.add(tone(x, z), x, -0.5, z, s, 0.5 + h + 0.02 * (j - 0.5), s); };
    const R3 = (K, x0, x1, z0, z1, s, ok) => { for (let x = x0 + s / 2; x < x1; x += s) for (let z = z0 + s / 2; z < z1; z += s) if (ok(x, z)) tile(K, x, z, s); };
    R3(V, -24, 24, -12.5, -7, 0.25, (x, z) => farZ(x) - z > -0.12); R3(V, -24, 5, -20, -12.5, 0.5, () => true); R3(V, 5, 24, -20, -12.5, 0.3125, () => true); R3(FAR, -77, 77, -79.2, 9, 1.1, (x, z) => farZ(x) - z > -0.3 && !(Math.abs(x) < 23.4 && z > -19.4));
    for (let x = -24; x < 5.4; x += 0.25) for (let k = 0; k < 2; k++) { const z = farZ(x) - 2.1 - 2.4 * hh(x * 3.3 + k * 5); if (hh(plot(x, z) + 0.5) < 0.5) V.add(pick(CROP, hh(x * 5 + k)), x, 0.28, z, 0.1, 0.16 + 0.12 * hh(x * 9 + k), 0.1); }   // crop tufts
    for (let i = 0; i < 70; i++) { const x = -23 + 46 * hh(i * 1.9), z = farZ(x) - 0.3 - 2.6 * hh(i * 3.7), s = 0.08 + 0.14 * hh(i * 4.3); V.add(pick(['#b99a6c|#745868', '#a88a5e|#684e5e', '#c8ac80|#80646e'], hh(i)), x, hgt(x, z) - 0.03, z, s * 1.4, s * 0.8, s); }   // stones

    // ---- three tiny pyramids, far in the haze
    for (const [px, pz, w, n] of [[S.pyramids[0], S.pyramids[2], 6.2, 11], [S.pyramids[0] + 5.4, S.pyramids[2] - 2, 5.0, 9], [S.pyramids[0] + 9.2, S.pyramids[2] + 1, 3.0, 6]]) for (let i = 0; i < n; i++) { const c = w * (1 - i / n), b = c / Math.max(1, Math.round(c / 0.8)); for (let a = -c / 2 + b / 2; a < c / 2; a += b) PYR.add(pick(['#e6c894|#b08490', '#dcbc86|#a87c8a', '#eed2a0|#b88c96'], hh(a * 3.3 + i * 7 + px)), px + a, -0.2 + i * 0.44 + 0.3, pz + c / 4, b, 0.45, c / 2); PYR.add('#c9a270|#946a80', px + c * 0.42, -0.2 + i * 0.44 + 0.3, pz - 0.1, c * 0.17, 0.452, c * 0.9); }

    // ---- palms: a grove on the home side, none from x 6 on
    for (const [x, d, h, s] of [[-22.3, 1.6, 2.9, 1.05], [-20.6, 2.6, 3.5, 1.1], [-17.4, 1.3, 2.6, 1], [-15.8, 2.4, 3.4, 1.1], [-14.6, 1.2, 2.4, 0.95], [-11.9, 1.8, 3.2, 1.05], [-10.7, 1.0, 2.3, 0.95], [-8.6, 1.5, 3.4, 1.1], [-7.7, 2.6, 2.7, 1], [-2.9, 1.1, 2.6, 1], [-2.0, 2.3, 3.5, 1.1], [-0.6, 1.5, 2.2, 0.9], [2.7, 1.5, 2.9, 1.05], [3.7, 1.0, 2.2, 0.95], [4.9, 2.2, 3.3, 1.05]]) palm(V, PL, x, 0.2, farZ(x) - d, h, s, x * 3.1 + 40, { n: 15, m: 8 });
    for (const [x, d, h] of [[-28, 2, 3.4], [-31, 3, 3], [-34, 1.6, 3.8], [-38, 3, 3.4], [-43, 2, 3.8], [-47, 3, 3.2], [-52, 2, 3.8], [-57, 4, 3.6], [-62, 2, 4], [-25.6, 5, 3.2], [-19, 7, 3.2], [-13.2, 8, 3], [-9.9, 8.6, 3.2], [-6.9, 8.4, 3.6], [-3.1, 8.2, 3], [-1.1, 7.4, 3.4], [2.9, 6.8, 3.2], [4.2, 8, 2.8], [-16.4, 9, 3.4], [-22, 9, 3.6]]) palm(FAR, PL, x, hgt(x, farZ(x) - d) - 0.1, farZ(x) - d, h, 1.15, x * 1.7 + d, { n: 10, m: 4 });
    for (let i = 0; i < 46; i++) { const x = -24 + 29.5 * hh(i * 2.3), d = 1.1 + 6 * hh(i * 4.1), z = farZ(x) - d, s = 0.35 + 0.35 * hh(i * 7.3); if (Math.abs(x + 5.2) < 2.6 && d > 2) continue; for (let k = 0; k < 16; k++) { const a = k * 2.4, u = k / 16, r = s * 0.6 * Math.sqrt(1 - u), q = s * 0.36; V.add(pick(['#6c8c3e|#424c4c', '#7b9c48|#4e5854', '#5c7a34|#363f44'], hh(i * 3 + k)), x + Math.sin(a) * r, 0.22 + u * s * 0.9, z + Math.cos(a) * r, q, q * 0.8, q); } }   // bushes
    for (let i = 0; i < 150; i++) { const x = -44 + 88 * ((i + 0.5 * hh(i)) / 150), D = desert(x); if (hh(i * 3.3) < 0.16 + 0.62 * D) continue; reeds(RD, x, -0.05, farZ(x) + 0.12 - 0.3 * hh(i * 5.1), D > 0.5 ? 7 : 13, (0.62 + 0.55 * hh(i * 2.7)) * (D > 0.5 ? 0.7 : 1), 0.26, 0.14, i * 7.7, { w: 0.036, head: 0.35 }); }

    // ---- the farm: mudbrick house, barn, two grain silos, a whitewashed pigeon tower, low wall, jetty, shaduf
    const lampP = [], [fx, , fz] = S.farm; farHouse(V, fx, 0.28, fz, 2.8, 1.7, 1.8, 3, lampP); farHouse(V, fx - 2.8, 0.28, fz - 1.6, 2.1, 1.35, 1.6, 17, lampP, PLAS); farHouse(V, fx + 0.5, 1.9, fz - 0.3, 1.5, 0.85, 1.1, 9, null, PLAS);
    for (let r = 0; r < 20; r++) { const u = r / 20, w = 0.62 - 0.26 * u, n = 10; for (let a = 0; a < n; a++) { const t = a / n * 6.283 + (r % 2) * 0.3; V.rot(pick(PLAS, hh(r * 3 + a)), fx + 2.35 + Math.cos(t) * w, 0.34 + r * 0.14, fz - 0.7 + Math.sin(t) * w, 0.24, 0.142, w * 0.64, -t); if (r % 4 === 2 && r > 5 && a % 2) V.rot(DARK, fx + 2.35 + Math.cos(t) * (w + 0.12), 0.34 + r * 0.14, fz - 0.7 + Math.sin(t) * (w + 0.12), 0.03, 0.09, 0.09, -t); if (r % 4 === 0 && r > 4 && a % 3 === 0) V.rot(WOOD[1], fx + 2.35 + Math.cos(t) * (w + 0.2), 0.34 + r * 0.14, fz - 0.7 + Math.sin(t) * (w + 0.2), 0.24, 0.03, 0.03, -t); } }
    for (let a = 0; a < 8; a++) { const t = a * 0.785; V.add(PLAS[a % 4], fx + 2.35 + Math.cos(t) * 0.33, 3.06, fz - 0.7 + Math.sin(t) * 0.33, 0.14, 0.16, 0.14); }
    for (const [sx, sz] of [[fx - 1.85, fz + 1.0], [fx - 2.6, fz + 0.75]]) for (let r = 0; r < 8; r++) { const u = r / 8, w = 0.42 * Math.sqrt(1 - u * u * 0.96); for (let a = 0; a < 9; a++) { const t = a / 9 * 6.283 + r * 0.3; V.rot(pick(PLAS, hh(r + a * 3 + sx)), sx + Math.cos(t) * w * 0.8, 0.34 + r * 0.12, sz + Math.sin(t) * w * 0.8, w * 0.5, 0.122, w * 0.75, -t); } if (r === 4) V.add(DARK, sx, 0.72, sz + w * 0.98, 0.14, 0.16, 0.05); }
    for (let x = fx - 2.6; x < fx + 2.2; x += 0.3) if (Math.abs(x - fx + 0.5) > 0.5) for (let r = 0; r < 3; r++) V.add(pick(MUD, hh(x * 3 + r)), x + (r % 2) * 0.1, 0.28 + r * 0.14, fz + 2.0, 0.3, 0.142, 0.22);
    const jx = fx + 0.2, jz = farZ(jx); for (let i = 0; i < 9; i++) V.add(pick(WOOD, hh(i * 3)), jx + 0.02 * hh(i), 0.2, jz + 1.2 - i * 0.16, 0.62, 0.045, 0.15); for (const q of [-1, 1]) for (const z of [1.2, 0.2]) V.add(WOOD[3], jx + q * 0.32, -0.3, jz + z, 0.07, 0.72, 0.07); jar(V, jx - 0.6, 0.25, jz - 0.6, 1.3, CLAY); jar(V, jx - 0.9, 0.25, jz - 0.75, 1.1, CLAY2); jar(V, jx + 0.75, 0.25, jz - 0.7, 1.2, CLAY);
    { const x = 0.35, z = farZ(x) - 0.5; for (const q of [-1, 1]) for (let r = 0; r < 7; r++) V.add(pick(MUDD, hh(r + q)), x + q * 0.34, 0.1 + r * 0.15, z, 0.19 - 0.008 * r, 0.152, 0.19 - 0.008 * r); V.add(WOOD[1], x, 1.12, z, 0.86, 0.06, 0.06); for (let i = 0; i < 12; i++) V.rot(WOOD[i % 2], x, 1.2 + (i - 4) * 0.075, z + (i - 4) * 0.2, 0.05, 0.05, 0.225, 0, 0, -0.36); V.add('#6e5a44|#42323c', x, 0.72, z - 0.92, 0.26, 0.24, 0.24); V.add(WOOD[2], x, 0.28, z + 1.5, 0.016, 1.4, 0.016); V.add(CLAY[0], x, 0.12, z + 1.5, 0.16, 0.18, 0.16); }   // shaduf
    for (const [x, z, w, h, sd, T] of [[-19.6, -13.4, 2.6, 1.6, 5, MUD], [-17.2, -14.4, 2.2, 1.9, 8, PLAS], [-22.4, -14, 2.4, 1.5, 12, MUD], [-12.6, -14.8, 2.2, 1.5, 21, PLAS]]) farHouse(V, x, 0.28, z, w, h, 1.6, sd, lampP, T);
    for (const [x, d, s, q] of [[-1.6, -0.06, 1.5, 1], [4.4, 0.1, 1.4, -1], [9.6, 0.05, 1.5, -1], [-9.4, 0.1, 1.5, 1], [13.4, 0.15, 1.4, 1]]) egret(V, x, Math.max(-0.04, hgt(x, farZ(x) - d)), farZ(x) - d, s, q);

    // ---- near bank, behind the lens: low grass, short reeds at the lip, palms well back
    const nb = (x, z) => lerp(-0.14, 0.26, ss(0, 1.1, z - nearZ(x))); for (let x = -76; x < 76; x += 0.8) for (let z = 8.5; z < 46; z += 0.8) if (z > nearZ(x) - 0.4 && !(Math.abs(x) < 17.8 && z < 14.4)) { const j = hh(x * 3.1 + z * 7.7), d = z - nearZ(x); FAR.add(d < 0.5 ? pick(WETS, j) : hh(Math.floor(x / 4) + Math.floor(z / 4) * 7) < 0.6 ? pick(GRASS, j) : pick(SAND, j), x, -0.5, z, 0.8, 0.5 + nb(x, z) + 0.05 * j, 0.8); }
    for (let x = -18.2 + 0.13; x < 18.2; x += 0.26) for (let z = 8.8; z < 14.1; z += 0.26) { const d = z - nearZ(x); if (d < -0.15) continue; const j = hh(x * 3.1 + z * 7.7), n2 = Math.sin(x * 0.8 + 0.6 * Math.sin(z)) + Math.sin(z * 1.3 + x * 0.4); V.add(d < 0.4 + 0.2 * j ? pick(WETS, j) : n2 + j > 0.3 ? pick(GRASS, hh(x + z * 3)) : pick(SAND, j), x, -0.5, z, 0.26, 0.5 + nb(x, z) + 0.04 * j, 0.26); }
    for (let i = 0; i < 260; i++) { const x = -18 + 36 * hh(i * 1.9), z = nearZ(x) + 0.35 + 3.6 * hh(i * 3.7); reeds(RD, x, nb(x, z) - 0.03, z, 9, 0.12 + 0.16 * hh(i * 5.1), 0.12, 0.1, i * 4.3, { w: 0.018, head: 0.06, spread: 0.7 }); }
    for (let i = 0; i < 80; i++) { const x = -40 + 80 * (i / 80) + 0.5 * hh(i); reeds(RD, x, -0.04, nearZ(x) + 0.05 + 0.35 * hh(i * 3), 10, 0.32 + 0.2 * hh(i * 7), 0.3, 0.14, i * 3.9 + 5, { w: 0.03, head: 0.2 }); }
    for (let i = 0; i < 26; i++) { const x = -58 + 116 * (i / 26) + 2 * hh(i * 3), z = nearZ(x) + 10.5 + 7 * hh(i * 5); palm(FAR, PL, x, 0.15, z, 2.6 + 1.3 * hh(i * 7), 1.1, i * 5.3, { n: 10, m: 4 }); }

    // ---- switchable: the s08 reed bed (mood key reeds) and the frog's lily pads (mood key pads)
    const rG = new THREE.Group(), pG = new THREE.Group(); grp.add(rG, pG); const RB = kit(rG, G, { E0: 0.4, cast: false, sway: 0.05, uT }), PD = kit(pG, G, { E0: 0.4, cast: false }), B = S.reeds; kits.push(RB, PD);
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = lerp(B.x[0], B.x[1], u); reeds(RB, x, -0.05, (B.front[0] + B.front[1]) / 2 + 0.08 * Math.sin(i * 2.1), 30, B.frontTop + 0.04, 0.3, 0.2, i * 13.1 + 3, { w: 0.028, head: 0, spread: 0.3 }); reeds(RB, x + 0.1, -0.05, (B.back[0] + B.back[1]) / 2 + 0.1 * Math.sin(i * 1.7), 30, B.backTop + 0.03, 0.32, 0.26, i * 17.3 + 8, { w: 0.03, head: 0.16, spread: 0.3 }); }
    for (const [x, z, r, f] of [[S.frog[0], S.frog[2], 0.17, 0], [S.frog[0] + 0.36, S.frog[2] - 0.16, 0.13, 1], [S.frog[0] - 0.3, S.frog[2] + 0.2, 0.12, 0], [S.frog[0] + 0.2, S.frog[2] + 0.3, 0.1, 0]]) pad(PD, x, z, r, x * 9, f);
    for (const K of kits) K.done();

    const SK = sky(grp, G, canvasTex, S.sun, CLOUDS), lampS = lampP.map((p) => SK.glow('#ffb65c', p, 1.1, 0)), hz = hazeRings(grp, G, canvasTex, [[34, 2.6, 0.2], [58, 5.5, 0.4]]), birds = flock(grp, G, [[-7, 6.2, -19, 1, 0.4], [-5.2, 6.9, -21, 0.9, 1.1], [-9, 7.3, -22, 0.9, 0.8], [6, 7.6, -26, 1, 3.3], [16, 8.6, -27, 1, 4.4]]), dust = motes(grp, G, 60, [-6, 6, -5, 0.6]), rig = sunRig(light), fog = new THREE.Color(), birdC = four('#e6b8bc', '#fff0d4', '#ffffff', '#fff6ee');
    return { frame(k2, n, M, t) {
      const w = weights(M.key ?? 1), L = { tint: TINT(w), dusk: w[0], fog: fog.set(M.fog ?? '#e6e8d6') }; uT.value = t;
      for (const K of kits) K.look(L); rG.visible = !!M.reeds; pG.visible = !!M.pads; pG.position.y = 0.006 * Math.sin(t * 1.4); pG.rotation.z = 0.004 * Math.sin(t * 1.1);
      water.frame(t, w, 0, (x, z) => z > farZ(x) + 0.4 && z < nearZ(x) - 0.4); SK.frame(w, L); hz(t, fog); rig(k2, w); birds(t, birdC(w)); dust(t);
      lampS.forEach((s, i) => { s.material.opacity = w[0] * (0.7 + 0.1 * Math.sin(t * 2.3 + i * 1.7)); });
    } };
  }

  // ============================================================ the landing =====================================================
  function makeNileLanding(grp) {
    const { G, canvasTex, light } = tools(grp), S = NILE_LANDING, A = S.land, H = S.house, HZ = H.at[2], hx0 = H.at[0] - H.w / 2, hx1 = H.at[0] + H.w / 2, HH = A + H.h, WX = H.window[0], WYc = A + H.window[1], DX = H.door[0], DT = A + H.door[1], WN = [WX - 0.17, WX + 0.17, WYc - 0.2, WYc + 0.18], DR = [DX - 0.25, DX + 0.25, A, DT];
    const water = waterPlane(grp, G, { sun: S.sun,
      bank: `float bankF(float x) { float o = max(0.0, max(x - 3.3, -2.9 - x)), k = smoothstep(0.0, 2.5, o); return -0.9 + k * (0.28 * sin(x * 0.7 + 0.5) + 0.14 * sin(x * 1.7)) + (x > 0.0 ? -11.0 * smoothstep(6.0, 22.0, x) + 12.0 * smoothstep(34.0, 64.0, x) : 5.0 * smoothstep(7.0, 26.0, -x)); }`,
      near: 'float bankN(float x) { return 1e3; }',
      refl: `vec4 hitAt(vec3 p, vec3 R, float z) { float s = (z - p.z) / R.z; return vec4(p.x + R.x * s, R.y * s, s, 1.0); }
      vec4 mirror(vec3 p, vec3 R, float j) {
        if (R.z > -0.03) return vec4(0.0); vec4 h = hitAt(p, R, bankF(p.x)); if (h.z < 0.0) return vec4(0.0); float w = 0.12 * j * min(1.0, h.z * 0.5);
        if (h.y + w < 0.32) return vec4(${L3('#a8875c')} * uTint, 0.8);
        vec4 a = hitAt(p, R, -2.5); float x = a.x + 0.5 * w, y = a.y + w; vec3 wall = ${L3('#c89a66')} * uTint;
        float gx = abs(x + 1.85), win = (1.0 - smoothstep(0.15, 0.24, gx)) * (1.0 - smoothstep(0.17, 0.3, abs(y - 1.32))), dr = (1.0 - smoothstep(0.22, 0.3, abs(x + 0.8))) * (1.0 - smoothstep(1.4, 1.5, y)), hl = exp(-gx * gx * 3.0) * exp(-(y - 1.32) * (y - 1.32) * 1.6);
        vec3 lampC = ${L3('#ffae54')} * 1.35;
        if (x > -2.3 && x < -0.4 && y < 2.07) return vec4(mix(mix(wall, lampC * 0.8, 0.45 * hl * uLamp * (0.3 + 0.7 * uDusk)), lampC, clamp(win + 0.8 * dr, 0.0, 1.0) * uLamp), 0.85 + 0.15 * win * uLamp);
        if (x > 0.6 && x < 5.0 && y < 1.45) return vec4(wall * 0.95, 0.8);
        vec4 b = hitAt(p, R, -8.0); float top = 1.2 + 2.0 * smoothstep(0.35, 0.75, vn(vec2(b.x * 0.5 + 400.0, 5.5))) * (1.0 - smoothstep(8.0, 11.0, b.x));
        return vec4(mix(${L3('#5c8a44')}, ${L3('#d8ad6c')}, smoothstep(8.0, 11.0, b.x)) * uTint, (1.0 - smoothstep(top - 0.3, top + 0.2, b.y + w)) * 0.7); }` }), uT = water.U.uT;
    const V = kit(grp, G, { E0: 0.3 }), FAR = kit(grp, G, { E0: 0.46, shadow: false, haze: 0.12 }), PL = kit(grp, G, { E0: 0.34, sway: 0.016, swayY: 1.4, uT }), RD = kit(grp, G, { E0: 0.36, cast: false, sway: 0.06, uT }), kits = [V, FAR, PL, RD];

    // ---- ground: packed earth by the quay, fields and dunes behind, natural bank left and right
    const inQuay = (x) => x > -2.9 && x < 3.3, hgt = (x, z) => { const d = quayZ(x) - z, D = ss(8.5, 13, x), U = d - lerp(17, 2.5, D), B = ss(0, 9, U) * 2.4 * dunes(x + 5, z) + ss(9, 36, U) * 4.2 * dunes(x * 0.6 + 3, z * 0.6), q = d < 20 ? 0.07 : 0.16;
      return (inQuay(x) ? A : lerp(-0.14, A, ss(0, 0.95, d))) + Math.round(Math.max(0, B) / q) * q; };
    const tone = (x, z) => {
      const d = quayZ(x) - z, D = ss(8.5, 12, x), j = hh(x * 7.3 + z * 3.1), q = hh(x * 1.9 + z * 5.3), h = hgt(x, z);
      if (!inQuay(x) && d < 0.36 + 0.12 * j) return pick(WETS, q);
      if (h > A + 0.06 || (D > 0.5 && d > 0.8)) { return duneTone(hgt, x, z, q, j); }
      if (z > -4.8 && x > -3.4 && x < 5.2) { const n = Math.sin(x * 2.1 + 0.8 * Math.sin(z * 1.7)) + Math.sin(z * 2.6 + x * 0.6); return n > 1.1 ? pick(['#cdaa74|#846474', '#c4a06a|#7c5c6e'], q) : pick(SAND, 0.6 * q + 0.2); }
      if (d < 1.6) return pick(j < 0.7 ? GRASS : SAND, q);
      if (z < -10) { const P = hh(Math.floor((x + 40) / 2.6) * 7 + Math.floor((z + 60) / 2.8) * 13 + 0.5), e = (x + 40) % 2.6 < 0.3; return e ? pick(SAND, q) : P < 0.65 ? pick(CROP, q) : pick(GRASS, q); }
      return pick(j < 0.38 ? GRASS : SAND, q);
    };
    const tile = (K, x, z, s) => { const j = hh(x * 4.7 + z * 9.1); K.add(tone(x, z), x, -0.5, z, s, 0.5 + hgt(x, z) + (s > 0.2 ? 0.02 : 0.01) * (j - 1), s); }, fine = (x, z) => x > -4.8 && x < 5.6 && z > -5.6;
    for (let x = -4.8 + 0.08; x < 5.6; x += 0.16) for (let z = -5.6 + 0.08; z < -0.3; z += 0.16) if (z < quayZ(x) - (inQuay(x) ? 0.04 : -0.1)) tile(V, x, z, 0.16);
    for (let x = -24 + 0.2; x < 24; x += 0.4) for (let z = -20 + 0.2; z < 6; z += 0.4) if (z < quayZ(x) + 0.15 && !fine(x, z)) tile(V, x, z, 0.4);
    for (let x = -77; x < 77; x += 1.1) for (let z = -78; z < 12; z += 1.1) if (z < quayZ(x) + 0.3 && !(Math.abs(x) < 23.4 && z > -19.4)) tile(FAR, x, z, 1.1);
    for (let i = 0; i < 420; i++) { const x = -4.4 + 9.6 * hh(i * 1.31), z = -1.2 - 3.6 * hh(i * 2.71), s = 0.018 + 0.04 * hh(i * 5.3) ** 2; V.add(pick(['#b89a6e|#745868', '#e4cea2|#987a88', '#9c8058|#604858', '#cbb083|#846672'], hh(i * 7.1)), x, A - 0.008, z, s * 1.4, s * 0.7, s * 1.1); }   // pebbles

    // ---- the quay: limestone blocks, pale cap stones, three steps going down into the water
    const LIME = ['#d6bd92|#886c7e', '#cbb084|#7e6274', '#e0c9a0|#927688', '#c0a478|#74586a'], LIMD = ['#a88c62|#665060', '#9c8058|#5c4656'], stp = S.steps.x, onStep = (x) => x > stp[0] && x < stp[1];
    for (let r = 0; r < 4; r++) for (let x = -2.9 + (r % 2) * 0.17, i = 0; x < 3.3; i++) { const w = 0.3 + 0.12 * hh(i * 3.3 + r * 7), c = x + w / 2; x += w; const e1 = Math.min(c + w / 2, 3.32), cut = c + w / 2 > stp[0] && c - w / 2 < stp[1]; for (const [s, e] of cut ? [[c - w / 2, stp[0]], [stp[1], e1]] : [[c - w / 2, e1]]) if (e - s > 0.02) V.add(r === 0 ? pick(LIMD, hh(i)) : pick(LIME, hh(i * 5 + r * 3)), (s + e) / 2, -0.3 + r * 0.14, -0.98 - 0.015 * hh(i + r * 9), e - s - 0.008, 0.136, 0.22); }
    for (let x = -2.95, i = 0; x < 3.3; i++) { const w = 0.34 + 0.16 * hh(i * 4.7), c = x + w / 2; x += w; const cut = c + w / 2 > stp[0] && c - w / 2 < stp[1]; for (const [s, e] of cut ? [[c - w / 2, stp[0]], [stp[1], c + w / 2]] : [[c - w / 2, c + w / 2]]) if (e - s > 0.02) V.add(pick(LIME, hh(i * 2.9)), (s + e) / 2, 0.24, -1.0, e - s - 0.008, 0.085 + 0.008 * hh(i), 0.33); }
    const tread = (z0, z1, top, sd) => { for (let x = stp[0], i = 0; x < stp[1] - 0.01; i++) { const w = Math.min(0.2 + 0.1 * hh(sd + i * 3.1), stp[1] - x), l = stp[1] - x - w < 0.08 ? stp[1] - x : w; V.add(pick(LIME, hh(sd + i * 7.1)), x + l / 2, -0.5, (z0 + z1) / 2, l - 0.006, 0.5 + top - 0.004 * hh(i + sd), z1 - z0); V.add(LIMD[0], x + l / 2, top - 0.05, z1 + 0.001, l - 0.006, 0.02, 0.006); x += l; } };
    tread(-1.14, -0.86, A - 0.002, 1); tread(-0.88, -0.6, 0.24, 5); tread(-0.6, -0.3, 0.16, 9); tread(-0.3, -0.16, 0.05, 13);
    for (const [x, t] of [[stp[0] - 0.09, 0.4], [stp[1] + 0.045, 0.37]]) for (let i = 0; i < 4; i++) V.add(pick(LIME, hh(i * 3 + x)), x, -0.4, -0.96 + i * 0.19, x < -0.5 ? 0.18 : 0.085, 0.4 + t - i * 0.07, 0.185);   // cheek stones

    // ---- the dock: planks on piles, mooring posts, rope, goods at its far end (middle left clear for two actors)
    const K0 = S.dock; for (let x = K0.x[0], i = 0; x < K0.x[1] - 0.02; i++) { const w = 0.125 + 0.025 * hh(i * 2.3); V.add(pick(WOOD, hh(i * 3.7)), x + w / 2, A - 0.05, (K0.z[0] + K0.z[1]) / 2 + 0.02 * (hh(i * 5) - 0.5), w - 0.01, 0.05 - 0.004 * hh(i), K0.z[1] - K0.z[0] + 0.03 * hh(i * 7)); x += w; }
    for (const z of [-0.24, -0.82]) V.add(WOOD[3], (K0.x[0] + K0.x[1]) / 2, A - 0.13, z, K0.x[1] - K0.x[0] - 0.04, 0.08, 0.07);
    for (const [x, z, t] of [[0.17, -0.2, 0.5], [1.2, -0.2, A - 0.05], [2.24, -0.2, 0.62], [0.17, -0.84, A - 0.05], [1.2, -0.84, A - 0.05], [2.24, -0.84, A - 0.05]]) { for (let i = 0; i < 8; i++) V.add(pick(WOOD, hh(i * 3 + x * 7)), x, -0.4 + i * (t + 0.4) / 8, z, 0.1, (t + 0.4) / 8, 0.1); if (t > 0.4) { V.add(WOOD[2], x, t, z, 0.12, 0.03, 0.12); for (let i = 0; i < 3; i++) V.add(LINEN[1], x, t - 0.14 + i * 0.03, z, 0.125, 0.024, 0.125); } }
    for (let i = 0; i < 34; i++) { const a = i * 0.48, r = 0.12 - 0.0016 * i; V.add(pick(['#c8ac78|#806470', '#b99c68|#745864'], hh(i)), 1.98 + Math.sin(a) * r, A + 0.022 * Math.floor(i / 13), -0.42 + Math.cos(a) * r, 0.055, 0.026, 0.055); }
    const basket = (x, y, z, s, sd) => { for (let l = 0; l < 5; l++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = (0.1 + 0.012 * l) * s; V.add(pick(['#b08448|#6c5058', '#9e743e|#604650', '#c09654|#785c62'], hh(i + l * 5 + sd)), x + Math.sin(a) * r, y + l * 0.038 * s, z + Math.cos(a) * r, 0.06 * s, 0.04 * s, 0.06 * s); } V.add(DARK, x, y, z, 0.17 * s, 0.14 * s, 0.17 * s); };
    basket(2.08, A, -0.76, 1, 3); for (let i = 0; i < 7; i++) { const x = 2.08 + 0.13 * (hh(i * 3) - 0.5), z = -0.76 + 0.12 * (hh(i * 5) - 0.5); V.add(i % 2 ? '#a9bcc2|#7c7488' : '#8fa6ae|#6a6478', x, A + 0.16 + 0.012 * i, z, 0.15, 0.03, 0.045); V.add('#7c929a|#5c586c', x + 0.085, A + 0.155 + 0.012 * i, z, 0.03, 0.045, 0.03); }   // fish

    // ---- the house: flat mudbrick front (takes a shadow prop), doorway, lamp window, parapet roof with a reed awning
    const holes = [[...WN], [...DR]]; bricks(V, 'z', HZ, 1, hx0, hx1, A, HH, 0.26, { holes, bw: 0.19, bh: 0.1167, sd: 4, jit: 0.01, dark: 0.05, T: ['#cfa26c|#7e5e6a', '#c99a64|#785864', '#d5aa76|#866672', '#c8985f|#745460', '#d1a570|#82626e'], TD: ['#bd8e5a|#6c4e5c'] });
    bricks(V, 'x', hx1, 1, HZ - 1.6, HZ, A, HH, 0.24, { sd: 11, jit: 0.02 }); bricks(V, 'x', hx0, -1, HZ - 1.6, HZ, A, HH, 0.24, { sd: 17, jit: 0.02 }); bricks(V, 'z', HZ - 1.6, -1, hx0, hx1, A, HH, 0.2, { sd: 23, bw: 0.3, bh: 0.2 });
    V.add(MUDD[0], (hx0 + hx1) / 2, HH - 0.1, HZ - 0.8, H.w - 0.1, 0.06, 1.5);   // roof
    for (let x = hx0 - 0.02, i = 0; x < hx1; i++) { const w = 0.16 + 0.03 * hh(i); V.add(pick(PLAS, hh(i * 3.1)), x + w / 2, HH, HZ - 0.12, w - 0.006, 0.12 + 0.02 * hh(i * 5), 0.24); x += w; } for (const x of [hx0 + 0.1, hx1 - 0.1]) for (let z = HZ - 0.3; z > HZ - 1.6; z -= 0.17) V.add(pick(PLAS, hh(z * 7 + x)), x, HH, z, 0.2, 0.12 + 0.02 * hh(z * 3), 0.165);
    for (let i = 0; i < 5; i++) { const z = HZ - 0.25 - i * 0.3; V.add(WOOD[i % 4], hx1 + 0.05, HH - 0.2, z, 0.2, 0.07, 0.07); }   // beam ends on the side wall
    V.add(WOOD[1], DX, DT, HZ - 0.07, 0.66, 0.07, 0.13); for (const q of [-1, 1]) V.add(WOOD[3], DX + q * 0.235, A, HZ - 0.1, 0.035, DT - A, 0.13); V.add(LIME[2], DX, A - 0.02, HZ - 0.02, 0.6, 0.06, 0.3);   // door frame and sill stone
    for (let i = 0; i < 4; i++) V.add(WOOD[i], DX - 0.2, A + 0.03, HZ - 0.24 - i * 0.085, 0.03, DT - A - 0.05, 0.082);   // door leaf, open inward
    V.add(WOOD[1], WX, WN[3], HZ - 0.07, 0.44, 0.045, 0.13); V.add(WOOD[2], WX, WN[2] - 0.03, HZ - 0.07, 0.42, 0.035, 0.13); for (const q of [-1, 1]) V.add(WOOD[3], WX + q * 0.16, WN[2], HZ - 0.1, 0.022, WN[3] - WN[2], 0.1);
    V.add('#c98a5a|#c98a5a', WX + 0.02, WN[2] + 0.005, HZ - 0.12, 0.1, 0.03, 0.06); V.add('#b0683e|#b0683e', WX - 0.04, WN[2] + 0.015, HZ - 0.12, 0.05, 0.02, 0.035);   // clay lamp on the sill
    const inM = new THREE.MeshBasicMaterial({ color: '#2b1c16', fog: false }), inside = new THREE.Mesh(geo, inM); inside.scale.set(H.w - 0.5, H.h - 0.2, 0.04); inside.position.set(H.at[0], G + A + H.h / 2, HZ - 0.62); grp.add(inside); V.add(MUDD[1], H.at[0], A, HZ - 0.4, H.w - 0.5, 0.03, 0.5);
    V.add('#54382a|#70482e', DX + 0.1, A + 0.6, HZ - 0.56, 0.4, 0.03, 0.08); jar(V, DX + 0.06, A + 0.63, HZ - 0.55, 0.55, CLAY); jar(V, DX + 0.18, A + 0.63, HZ - 0.55, 0.45, CLAY2); jar(V, DX + 0.12, A + 0.02, HZ - 0.5, 1.2, CLAY);
    for (const [x, z] of [[hx0 + 0.16, HZ - 0.35], [hx0 + 1.0, HZ - 0.35], [hx0 + 0.16, HZ - 1.4], [hx0 + 1.0, HZ - 1.4]]) V.add(WOOD[1], x, HH, z, 0.05, 0.72, 0.05); for (let i = 0; i < 13; i++) V.add(pick(['#c2a25c|#806668', '#b09050|#745a5e', '#d0b26c|#8c7070'], hh(i * 3)), hx0 + 0.08 + i * 0.08, HH + 0.7 + 0.015 * hh(i), HZ - 0.88, 0.078, 0.03, 1.35);   // roof awning
    jar(V, hx1 - 0.3, HH, HZ - 0.5, 1.1, CLAY); jar(V, hx1 - 0.52, HH, HZ - 0.62, 0.9, CLAY2); for (let i = 0; i < 9; i++) V.add(pick(LINEN, hh(i)), hx0 + 0.3 + i * 0.06, HH + 0.1, HZ - 0.05, 0.058, 0.03, 0.3);   // jars; linen folded over the parapet
    for (let i = 0; i < 9; i++) V.rot(i % 2 ? CLAY[1] : CLAY[0], hx0 + 0.3 + i * 0.06, HH - 0.02, HZ - 0.2, 0.03, 0.03, 0.03, 0);

    // ---- the long wall, with a pier at its open end; NOTHING stands behind it at x 0.5..2.6 (statue and idols)
    const Wl = S.wall; bricks(V, 'z', Wl.z + 0.12, 1, Wl.x[0], Wl.x[1], A, A + Wl.h - 0.06, 0.24, { sd: 31, jit: 0.018, dark: 0.12 }); for (let x = Wl.x[0] + 0.2; x < Wl.x[1]; x += 0.1) for (let y = 0; y < 10; y++) { const n = Math.sin(x * 2.3 + 0.7) + Math.sin(y * 0.55 + x * 1.1) + 0.5 * (hh(x * 7 + y * 3) - 0.5); if (y < 3 ? hh(x * 5 + y * 11) < 0.8 - 0.2 * y + 0.25 * Math.sin(x * 1.9) : n > 0.85) V.add(y < 2 ? pick(['#b0583e|#6c3c4a', '#a64f38|#643644', '#bb6548|#744452'], hh(x * 3 + y * 5)) : pick(PLAS, hh(x * 3 + y * 5)), x, A + 0.02 + y * 0.1, Wl.z + 0.125, 0.1, 0.1, 0.02 + 0.006 * hh(x + y)); } for (let x = Wl.x[0] - 0.03, i = 0; x < Wl.x[1]; i++) { const w = 0.24 + 0.1 * hh(i * 3.7); V.add(pick(PLAS, hh(i * 5.1)), x + w / 2, A + Wl.h - 0.06, Wl.z, w - 0.008, 0.06 + 0.012 * hh(i), 0.32); x += w; }
    for (let r = 0; r < 10; r++) V.add(pick(MUD, hh(r * 3)), Wl.x[0], A + r * 0.122, Wl.z, 0.3 - 0.012 * (r % 2), 0.123, 0.32); V.add(PLAS[2], Wl.x[0], A + 1.22, Wl.z, 0.36, 0.07, 0.38);

    // ---- yard life: water jars, net rack, baskets, firewood, a washing line in the alley
    jar(V, hx0 - 0.2, A, HZ + 0.12, 1.25, CLAY); jar(V, hx0 - 0.46, A, HZ + 0.02, 1.0, CLAY2); jar(V, hx0 - 0.3, A, HZ + 0.36, 0.8, CLAY); jar(V, 2.95, A, -2.55, 1.3, CLAY); jar(V, 3.22, A, -2.5, 1.0, CLAY2); jar(V, 3.1, A, -2.3, 0.75, CLAY); basket(3.6, A, -2.5, 1.2, 9); for (let i = 0; i < 16; i++) V.add(pick(DATE, hh(i * 3)), 3.6 + 0.18 * (hh(i) - 0.5), A + 0.2 + 0.03 * hh(i * 2), -2.5 + 0.18 * (hh(i * 5) - 0.5), 0.05, 0.045, 0.05); basket(hx1 + 0.16, A, HZ - 0.1, 0.9, 21);
    jar(V, 2.5, A, -2.58, 1.0, CLAY2); jar(V, 2.3, A, -2.52, 0.7, CLAY); for (let i = 0; i < 22; i++) { const x = 0.9 + 4.1 * hh(i * 2.9); reeds(RD, x, A - 0.02, Wl.z + 0.2 + 0.08 * hh(i), 7, 0.1 + 0.12 * hh(i * 5), 0.08, 0.04, i * 3.3, { w: 0.016, head: 0, spread: 0.8 }); }
    for (let i = 0; i < 14; i++) V.add(pick(WOOD, hh(i * 7)), 4.3 + 0.02 * hh(i), A + 0.07 * Math.floor(i / 5), -2.55 + 0.08 * (i % 5) + 0.03 * Math.floor(i / 5), 0.6, 0.066, 0.072);
    const NET = ['#c9ad78|#80646e', '#b99d6a|#745864'], rk = [[-3.95, -1.55], [-2.8, -1.75]]; for (const [x, z] of rk) for (let i = 0; i < 9; i++) V.add(pick(WOOD, hh(i + x)), x, A - 0.05 + i * 0.12, z, 0.055, 0.122, 0.055); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 1.1 - 0.05; V.add(pick(WOOD, hh(i * 3)), lerp(rk[0][0], rk[1][0], u), A + 0.98, lerp(rk[0][1], rk[1][1], u), 0.15, 0.04, 0.045); }
    { const P = (i, j) => { const u = 0.04 + 0.92 * i / 14, sg = 0.1 * Math.sin(Math.PI * u) * j / 8; return [lerp(rk[0][0], rk[1][0], u) + 0.015 * Math.sin(j + i * 0.4), A + 0.98 - j * 0.095 - sg, lerp(rk[0][1], rk[1][1], u) + 0.035 + 0.04 * Math.sin(i * 0.8) * j / 8]; };
      for (let i = 0; i <= 14; i++) for (let j = 0; j <= 8; j++) { const p = P(i, j); for (const e of [i < 14 ? P(i + 1, j) : null, j < 8 ? P(i, j + 1) : null]) if (e) V.add(NET[(i + j) % 2], (p[0] + e[0]) / 2, (p[1] + e[1]) / 2 - 0.005, (p[2] + e[2]) / 2, Math.max(0.01, Math.abs(e[0] - p[0])), Math.max(0.01, Math.abs(e[1] - p[1])), 0.01); if (j === 8 && i % 2 === 0) V.add('#d08a48|#805448', p[0], p[1] - 0.05, p[2], 0.05, 0.05, 0.05); } }
    for (let i = 0; i < 16; i++) { const u = i / 15; V.add(NET[0], lerp(hx1, Wl.x[0], u), A + 1.42 - 0.1 * Math.sin(Math.PI * u), -3.25, 0.07, 0.014, 0.014); if (i > 1 && i < 14 && i !== 7) for (let j = 0; j < 6; j++) V.add(i < 7 ? (j === 4 ? '#e8c25a|#9a7058' : pick(['#b8503a|#6e3848', '#a84632|#643040'], hh(i + j * 3))) : pick(j === 4 ? ['#4a7c94|#3e4464'] : LINEN, hh(i * 3 + j)), lerp(hx1, Wl.x[0], u), A + 1.33 - 0.1 * Math.sin(Math.PI * u) - j * 0.085, -3.25 + 0.02 * Math.sin(i * 1.4 + j * 0.5), 0.068, 0.087, 0.016); }

    // ---- palms: never behind the statue spots
    for (const [x, z, h, s] of [[-2.95, -3.5, 3.0, 1.1], [-4.6, -2.5, 2.4, 1], [3.55, -3.75, 3.0, 1.1], [4.75, -3.6, 2.4, 1], [6.1, -2.0, 2.8, 1.05], [-6.3, -2.2, 2.9, 1.1], [-7.6, -3.6, 2.3, 1], [-0.35, -5.2, 3.4, 1.1]]) palm(V, PL, x, A - 0.05, z, h, s, x * 3.1 + z, { n: 17, m: 9 });
    for (const [x, z, h] of [[-9.6, -2, 3.2], [-11.8, -4, 3], [-5.4, -8.6, 3.2], [-8.4, -9, 3.4], [-3.4, -10.4, 3], [-1.6, -11.6, 3.4], [6.6, -5.6, 3], [7.6, -7.4, 3.2], [5.2, -9.4, 2.8], [-13.6, -1, 3.2], [-16, 0, 3.4], [-18.4, 0.4, 3], [-11.4, -10, 3.4], [-21, 2, 3.4], [-14.8, -8, 3.2], [-26, 3, 3.6], [-31, 2, 3.4]]) palm(FAR, PL, x, hgt(x, z) - 0.1, z, h, 1.1, x * 1.7 + z, { n: 11, m: 4 });
    for (let i = 0; i < 40; i++) { const x = -15 + 23 * hh(i * 2.3), z = -5.8 - 8 * hh(i * 4.1), s = 0.35 + 0.3 * hh(i * 7.3); for (let k = 0; k < 16; k++) { const a = k * 2.4, u = k / 16, r = s * 0.6 * Math.sqrt(1 - u), q = s * 0.36; V.add(pick(['#6c8c3e|#424c4c', '#7b9c48|#4e5854', '#5c7a34|#363f44'], hh(i * 3 + k)), x + Math.sin(a) * r, A - 0.06 + u * s * 0.9, z + Math.cos(a) * r, q, q * 0.8, q); } }
    // ---- the village behind, low where the statue needs sky
    const lampP = []; for (const [x, z, w, h, d, sd, T] of [[-4.4, -6.2, 2.1, 1.8, 1.6, 3, PLAS], [-6.9, -5.6, 2.3, 1.5, 1.6, 8, MUD], [-9.4, -6.6, 2.4, 2.0, 1.6, 12, MUD], [-2.2, -8.4, 2.4, 2.3, 1.6, 16, MUD], [0.2, -8.0, 1.7, 1.5, 1.4, 22, PLAS], [2.4, -9.6, 2.2, 1.1, 1.4, 27, MUD], [5.2, -6.8, 2.1, 1.4, 1.5, 33, PLAS], [7.6, -9.6, 2.2, 1.6, 1.5, 38, MUD]]) farHouse(V, x, A - 0.04, z, w, h, d, sd, lampP, T);
    // ---- reeds and pads: left and right of the quay, the berth and its approach from the right stay clear
    for (const [x, z, n, h, rx, rz] of [[-3.2, -0.55, 30, 0.85, 0.3, 0.22], [-3.75, -0.35, 30, 0.95, 0.35, 0.25], [-4.5, -0.6, 26, 0.9, 0.35, 0.25], [3.75, -0.85, 26, 0.7, 0.3, 0.16], [4.5, -1.0, 28, 0.9, 0.35, 0.2], [5.3, -1.0, 24, 0.85, 0.35, 0.2]]) reeds(RD, x, -0.06, z, n, h, rx, rz, x * 7.1, { head: 0.3 });
    for (let i = 0; i < 70; i++) { const x = (i % 2 ? 1 : -1) * (5.8 + 26 * hh(i * 1.9)); if (x > 10 && hh(i * 3.3) < 0.6) continue; reeds(RD, x, -0.05, quayZ(x) + 0.08 - 0.3 * hh(i * 5.1), 12, 0.6 + 0.5 * hh(i * 2.7), 0.28, 0.14, i * 7.7, { w: 0.034 }); }
    const pG = new THREE.Group(); grp.add(pG); const PD = kit(pG, G, { E0: 0.4, cast: false }); kits.push(PD); for (const [x, z, r, f] of [[-2.55, -0.45, 0.17, 1], [-2.95, 0.02, 0.15, 0], [-2.35, -0.1, 0.11, 0], [-3.4, 0.25, 0.16, 1], [-2.75, 0.4, 0.1, 0], [3.3, -0.5, 0.14, 0]]) pad(PD, x, z, r, x * 9 + z, f);
    egret(V, 3.95, 0.1, -1.35, 1.2, -1); egret(V, -4.15, 0.05, -0.9, 1.1, 1);
    for (const K of kits) K.done();

    // ---- lamp: glow in the openings, pools on the wall, yard and steps
    const SK = sky(grp, G, canvasTex, S.sun, CLOUDS), shd = shadeOn(grp, G, SK.rt), add = (hex, x, y, z, w, h, flat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SK.rt, color: hex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); if (flat) m.geometry.rotateX(-Math.PI / 2); m.position.set(x, G + y, z); m.renderOrder = 2; grp.add(m); return m; };
    const inW = add('#ff9c3e', WX, WYc - 0.04, HZ - 0.56, 1.5, 1.3), inD = add('#ff9a42', DX + 0.1, A + 0.62, HZ - 0.53, 1.6, 2.0), wallP = add('#ff9240', WX, WYc, HZ + 0.006, 2.3, 2.1), yardW = add('#ff9240', WX + 0.1, A + 0.012, HZ + 0.6, 1.7, 1.5, 1), yardD = add('#ff9240', DX, A + 0.013, HZ + 0.55, 1.1, 1.6, 1), flame = SK.glow('#ffcf80', [WX - 0.05, WN[2] + 0.085, HZ - 0.1], 0.16, 0), halo = SK.glow('#ffac50', [WX, WYc - 0.03, HZ + 0.03], 1.25, 0), fl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#fff2c4', fog: false })); fl.position.set(WX - 0.055, G + WN[2] + 0.07, HZ - 0.12); grp.add(fl);
    const wl = light('#ffa850', WX + 0.05, WYc + 0.05, HZ + 0.5), dl = light('#ffa850', DX, A + 0.7, HZ + 0.45), lampS = lampP.map((p) => SK.glow('#ffb65c', p, 1.0, 0));
    shd(-1.35, A + 0.006, HZ + 0.1, 2.3, 0.6, 0.5); shd(2.8, A + 0.006, Wl.z + 0.25, 4.6, 0.6, 0.5); shd(hx0 - 0.3, A + 0.008, HZ + 0.14, 0.8, 0.6, 0.5); shd(3.2, A + 0.008, -2.45, 1.0, 0.6, 0.5); shd(2.05, A + 0.006, -0.62, 0.5, 0.7, 0.5); shd(1.2, 0.012, -0.5, 2.7, 1.0, 0.8);
    const hz = hazeRings(grp, G, canvasTex, [[30, 2.6, 0.2], [58, 5.5, 0.4]]), birds = flock(grp, G, [[-5, 5.6, -15, 0.9, 0.4], [-3.4, 6.3, -17, 0.8, 1.1], [5, 6.8, -20, 0.9, 3.3], [11, 7.4, -20, 0.9, 4.4]]), dust = motes(grp, G, 60, [-5, 5, -4, 0.2]), rig = sunRig(light), fog = new THREE.Color(), birdC = four('#e6b8bc', '#fff0d4', '#ffffff', '#fff6ee'), day = new THREE.Color('#2b1c16'), lit = new THREE.Color('#c8702c');
    return { frame(k2, n, M, t) {
      const w = weights(M.key ?? 1), L = { tint: TINT(w), dusk: w[0], fog: fog.set(M.fog ?? '#e6e8d6') }, lp = clamp(M.lamp ?? M.bulb ?? 0), fk = lp * (1 + 0.05 * Math.sin(t * 7.1) + 0.035 * Math.sin(t * 12.7 + 1)), dk = 0.32 + 0.68 * w[0]; uT.value = t;
      for (const K of kits) K.look(L); pG.position.y = 0.005 * Math.sin(t * 1.4);
      water.frame(t, w, fk, (x, z) => z > quayZ(x) + 0.5 && !(x > -1.5 && x < 2.7 && z < 0.2)); SK.frame(w, L); hz(t, fog); rig(k2, w); birds(t, birdC(w)); dust(t);
      inM.color.copy(day).multiply(L.tint).lerp(lit, 0.85 * fk); inW.material.opacity = 0.8 * fk; inD.material.opacity = 0.7 * fk; wallP.material.opacity = 0.72 * fk * dk; yardW.material.opacity = 0.6 * fk * dk; yardD.material.opacity = 0.7 * fk * dk; halo.material.opacity = 0.36 * fk * (0.5 + 0.5 * w[0]); flame.material.opacity = fk;
      fl.scale.set(0.022, (0.05 + 0.006 * Math.sin(t * 9.3)) * fk + 1e-5, 0.02); fl.visible = lp > 0.02; wl.intensity = 2.6 * fk * dk * k2; dl.intensity = 1.9 * fk * dk * k2;
      lampS.forEach((s, i) => { s.material.opacity = i % 3 ? w[0] * (0.7 + 0.1 * Math.sin(t * 2.3 + i * 1.7)) : 0; });
    } };
  }
  return { makeNileRiver, makeNileLanding };
}
