// @reel name-under-stairs
// set-praetorium.js: Pilate's Roman judgement hall in morning daylight (spot `praetorium`), 2026-12-19.
//   Pale marble, warm plaster, a sea-green marble dado with thin gold lines, columns down both sides, a polished floor with true reflections. Back left: the judge's seat on three steps
//   under a big clean sunny wall (the emperor's shadow climbs it). Back right: a tall plain doorway onto a bright court. The statue and the wash bowl are props: perf/_statue.mjs, perf/_bowl.mjs.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Voxel build (SET_QUALITY_BAR.md). The sun patches and the statue's shadow are computed per pixel in the set's own materials (one parallel light, SUN), so both fold correctly over wall, steps, seat and floor.
// (seat: tips over sideways in the first half, sinks in the second)
// Mood keys: door 0..1 (two leaves shut .. open on daylight), seat 0..1 (0 = there, 1 = the seat AND its platform have dropped away, bare floor is left), light 0..1 (1 = full morning sun, 0 = sun gone, quiet grey).
//   moodMix() drops these keys: use praetoriumMood(name, { door, seat, light }) or spread them on afterwards.
// Proof: reels/_set_nus_hall_proof. Cameras az -25..25, dist 2..8 (never past z 8.5), eye or low; nothing above h 3.4.
export const GROUND = -0.8;
const G0 = GROUND, D = Math.PI / 180;
/** the one sun: a point (x, y, z) throws its shadow on the back wall at (x + dx * (z - back), y - dy * (z - back)) */
const SUN = { dx: 0.3, dy: 0.35 };
/** camera from [at, az, dist, h, lookH, fov, side] (side = metres to screen right) */
const C = (at, az, dist, h, lookH, fov, side = 0) => { const c = Math.cos(az * D), s = Math.sin(az * D), x = at[0] + side * c, z = at[1] - side * s; return { pos: [x + dist * s, G0 + h, z + dist * c], look: [x, G0 + lookH, z], fov, roll: 0 }; };

/** Stage-local chibi metres, heights above ground. az 0 looks from +z at the back wall.
 *  seat = sitting point (pose sit: 1, y: sitY); seatStand = standing on the platform before the seat (y: daisH); seatFloor = same place on the bare floor (after `seat` 1).
 *  statue = plinth centre (perf/_statue.mjs stands there by default); polish = where Pilate stands to polish the plinth; bowl = stand centre, wash = Pilate behind it.
 *  door = { x centre, w, h }: the way out runs doorIn -> doorway -> doorOut -> doorGone (hidden behind the wall, right). crowd = six marks along the front edge, backs to the lens. */
export const PRAETORIUM = {
  x: 3.4, back: -4.2, front: 4.2, h: 4.3, sun: SUN,
  door: { x: 1.05, w: 1.0, h: 2.55 }, doorIn: [1.05, G0, -3.3], doorway: [1.05, G0, -4.3], doorOut: [1.15, G0, -6.0], doorGone: [3.4, G0, -7.0], doorSides: [[0.55, G0, -2.75], [1.74, G0, -2.95]],
  dais: { x: -0.5, hw: 0.86, z: -2.35, h: 0.45 }, daisH: 0.45, seat: [-0.5, G0, -3.3], sitY: 0.48, seatStand: [-0.5, G0, -3.1], seatFloor: [-0.5, G0, -3.2],
  statue: [-1.74, G0, -3.0], polish: [-1.2, G0, -2.15],
  ask: [[-0.4, G0, -0.9], [0.42, G0, -0.9]], jesusBelow: [0.5, G0, -1.9],
  bowl: [0.36, G0, 1.2], wash: [0.04, G0, 0.86], jesusLit: [0.95, G0, -1.5], exit: [[0.95, -1.5], [1.05, -4.3], [1.15, -6.0], [3.4, -7.0]],
  crowd: [[-1.4, G0, 0.15], [-1.12, G0, 1.05], [-0.86, G0, 0.15], [-0.6, G0, 1.1], [-0.2, G0, 0.3], [0.02, G0, 1.1]],
  cam: {
    wide: C([-0.36, -2.6], 0, 9.9, 1.45, 1.36, 42),                     // s20: seat, statue and empty doorway in one frame
    polish: C([-1.52, -2.3], 12, 4.5, 1.15, 1.35, 42),                  // s04: Pilate at the plinth, the statue's eyes over him
    seat: C([-1.14, -3.2], 4, 5.9, 1.05, 1.36, 41),                     // s05: small on his seat under the statue
    door: C([1.1, -2.8], -5, 4.9, 0.95, 0.98, 39),                      // s06: Jesus between two townspeople
    ask: C([0.01, -0.9], 5, 3.9, 0.82, 0.56, 38),                       // s07: level two-shot
    release: C([0.25, -1.1], -8, 4.9, 1.0, 0.9, 41),                    // s08: the open door behind them
    crowd: C([-0.86, -3.1], 3, 7.9, 1.85, 0.84, 36),                     // s09: over the crowd at Pilate, the statue beside him
    fear: C([-0.62, -3.0], 2, 8.1, 1.8, 1.26, 41),                       // s10: shadow, seat, Jesus, crowd
    fearMid: C([-0.5, -3.3], 2, 2.9, 1.1, 0.98, 36),                    // s10 last beat
    hold: C([0.31, 1.16], 0, 3.0, 0.98, 0.52, 38),                      // s11 / s12 THE HOLD
  },
};
export const PRAETORIUM_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room: 'praetorium' };
export const PRAETORIUM_MOODS = {
  praetoriumDay:   { gain: '#fff8ec', lift: '#030202', sat: 1.08, exposure: 1.0, vig: 0.24, hour: 23.5, fjGain: '#fffaf2', fjExposure: 1.0, card: [1.0, 0.97, 0.9], fog: '#efe4cc', key: 1, door: 1, seat: 0, light: 1 },      // warm morning sun, the door open
  praetoriumStill: { gain: '#f2f0f4', lift: '#040407', sat: 0.98, exposure: 0.96, vig: 0.32, hour: 23.5, fjGain: '#f3f2fa', fjExposure: 0.97, card: [0.9, 0.89, 0.92], fog: '#d8d4d2', key: 1, door: 1, seat: 0, light: 0.35 },   // s20: wide and quiet, the sun has moved on
};
/** a mood with its hall keys set: praetoriumMood('praetoriumDay', { door: 0.4, light: 0.8 }) */
export const praetoriumMood = (name = 'praetoriumDay', o = {}) => ({ ...PRAETORIUM_MOODS[name], ...o });

export function praetoriumSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v)), lerp = (a, b, k) => a + (b - a) * k, pick = (a, r) => a[Math.floor(clamp01(r) * 0.9999 * a.length)];

  function makePraetorium(grp) {
    const { G, canvasTex, light } = tools(grp), R = PRAETORIUM, X = R.x, B = R.back, F = R.front, H = R.h, DR = R.door;
    const MARB = ['#d8d3c8', '#cdc8bd', '#e1dcd2', '#c4beb2', '#d3cec4'], MSH = ['#b3aea4', '#a7a297', '#bdb8ad'], PLAS = ['#d9b985', '#d3b27d', '#dfc190', '#ceab75', '#d6b681'];
    const TEAL = ['#3f6f68', '#39665f', '#467a72', '#335c56', '#417069'], TEALD = ['#2c4f4a', '#284844'], GOLD = ['#d09c3a', '#dcae4c', '#bd8a2e'], CEDAR = ['#7a5232', '#6a4428', '#865c3a', '#5c3a22'], BRONZE = ['#8a6234', '#7b562c', '#9a7040'], TERRA = ['#b5673f', '#a95c36', '#c0744b'];

    // ---- light model shared by every block: sun patches + the statue's shadow, in wall coordinates (SUN)
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
    const U = { uPInv: { value: new THREE.Matrix4() }, uPSun: { value: 1 }, uPShTex: { value: blank }, uPSh: { value: new THREE.Vector4(0, -0.42, 1, 2) }, uPShK: { value: 0 }, uPShZ: { value: R.dais.z }, uPLv: { value: 1 } };
    grp.userData.praetorium = { U, sun: SUN, back: B, G };   // perf/_statue.mjs finds this and writes uPShTex / uPSh (centre x, bottom, width, height on the wall) / uPShK
    const patch = (m, floor = false) => {
      m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uPInv; varying vec3 vPr; varying vec3 vPw;').replace('#include <begin_vertex>', `#include <begin_vertex>
          { vec4 q = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            q = instanceMatrix * q;
          #endif
            q = modelMatrix * q; vPw = q.xyz; vPr = (uPInv * q).xyz; }`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D uPShTex; uniform vec4 uPSh; uniform float uPSun, uPShK, uPShZ, uPLv; varying vec3 vPr; varying vec3 vPw;
          float pBox(float x, float a, float b, float e) { return smoothstep(a - e, a + e, x) * (1.0 - smoothstep(b - e, b + e, x)); }`).replace('#include <opaque_fragment>', `
          { float zz = max(0.0, vPr.z - (${B.toFixed(2)})), hy = abs(vPr.y - (${G.toFixed(2)})); vec2 w = vec2(vPr.x + ${SUN.dx} * zz, hy - ${SUN.dy} * zz); float e = 0.018 + 0.012 * zz;
            float sun = max(pBox(w.x, -2.2, 0.36, e), max(pBox(w.x, -3.6, -2.5, e), max(pBox(w.x, 1.95, 2.75, e), pBox(w.x, 3.1, 3.9, e)))) * (1.0 - smoothstep(3.42 - e, 3.42 + e, w.y)) * step(${(B - 0.2).toFixed(2)}, vPr.z);
            outgoingLight *= mix(vec3(0.83, 0.85, 0.92), vec3(1.24, 1.13, 0.94), sun * uPSun);
            vec2 q = vec2((w.x - uPSh.x) / uPSh.z + 0.5, (w.y - uPSh.y) / uPSh.w);
            if (uPShK > 0.001 && vPr.z < uPShZ + 0.02 && vPr.z > ${(B - 0.3).toFixed(2)} && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) outgoingLight *= mix(vec3(1.0), vec3(0.36, 0.35, 0.47), texture2D(uPShTex, q).a * uPShK * (1.0 - 0.8 * smoothstep(uPShZ - 0.45, uPShZ, vPr.z)));
            ${floor ? 'float c = abs(normalize(cameraPosition - vPw).y); diffuseColor.a = mix(0.62, 0.93, smoothstep(0.02, 0.55, c));' : ''} }
          #include <opaque_fragment>`); };
      m.customProgramCacheKey = () => `praetorium${floor ? '-floor' : ''}`; return m; };

    // ---- block kit: boxes batched into one InstancedMesh per tone; mirror = a second copy under the polished floor
    const mir = new THREE.Group(); mir.scale.y = -1; mir.position.y = 2 * G; grp.add(mir); const geo = new THREE.BoxGeometry(1, 1, 1), allM = [];
    const kit = (par, mpar, { E0 = 0.3, basic = false, floor = false } = {}) => { const by = new Map();
      const add = (x, y, z, w, h, d, c, ry = 0) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x, y, z, w, h, d, ry]); };
      /** running-bond wall normal to n at p, spanning a0..a1, y0..y1 */
      const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.34, bh = 0.22, t = 0.2, jit = 0.014, seed = 0 } = {}) => { let r = 0; for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = (r % 2) * bw / 2, hg = Math.min(bh, y1 - y);
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { const s0 = Math.max(a, a0), s1 = Math.min(a + bw, a1); if (s1 - s0 < 0.02) continue; const ac = (s0 + s1) / 2, dp = jit * 2 * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5), c = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
          if (n === 'z') add(ac, y, p + dp / 2, s1 - s0, hg, t + Math.abs(dp), c); else add(p + dp / 2, y, ac, t + Math.abs(dp), hg, s1 - s0, c); } } };
      const done = () => { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
        for (const [c, L] of by) { const m = basic ? new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.74), fog: false }) : patch(new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0, fog: false, transparent: floor }), floor); if (!basic) allM.push({ m, E0 });
          const im = new THREE.InstancedMesh(geo, m, L.length); L.forEach(([x, y, z, w, h, d, ry], i) => im.setMatrixAt(i, M.compose(p.set(x, G + y + h / 2, z), q.setFromAxisAngle(UP, ry), s.set(w, h, d)))); im.instanceMatrix.needsUpdate = true;
          im.castShadow = im.receiveShadow = !basic && !floor; im.frustumCulled = false; par.add(im);
          if (mpar) { const mm = new THREE.InstancedMesh(geo, m, L.length); mm.instanceMatrix = im.instanceMatrix; mm.frustumCulled = false; mpar.add(mm); } } };
      return { add, wall, done }; };
    const K = kit(grp, mir), FL = kit(grp, null, { floor: true, E0: 0.3 }), O = kit(grp, mir, { basic: true }), OG = kit(grp, null, { basic: true });
    const gD = new THREE.Group(), gDm = new THREE.Group(); grp.add(gD); mir.add(gDm); const KD = kit(gD, gDm);

    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = (map, color, opacity, additive = true) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const plane = (m, w, h, x, y, z, rx = 0, ry = 0, rz = 0, rn = 2) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.set(rx, ry, rz, 'YXZ'); o.position.set(x, G + y, z); o.renderOrder = rn; grp.add(o); return o; };
    const blobM = soft(gradT, '#2a2018', 0.5, false), blob = (x, z, w, d, y = 0.006) => plane(blobM, w, d, x, y, z, -Math.PI / 2);

    // ---- floor: big pale slabs set in thin green strips, a small diamond at every crossing, a border along the walls
    const FT = ['#cfc7b6', '#c6bdab', '#d7d0c0', '#bfb5a2', '#cbc2b0'], FD = ['#a89880', '#9f8f77', '#b1a28a'], bs = 0.62;
    let iz = 0; for (let z = B; z < 9; z += bs, iz++) { let ix = 0; for (let x = -X; x < X - 0.01; x += bs, ix++) { const w = Math.min(bs, X - x); FL.add(x + w / 2, -0.1, z + bs / 2, w - 0.026, 0.1, bs - 0.026, pick((ix + iz) % 2 ? FT : [...FT, FD[0], FD[2]], hh(ix * 3.1 + iz * 7.7)));
      FL.add(x + w / 2, -0.1, z, w - 0.1, 0.1, 0.026, TEAL[ix % 3]); FL.add(x, -0.1, z + bs / 2, 0.026, 0.1, bs - 0.1, TEAL[iz % 3]); FL.add(x, -0.1, z, 0.1, 0.1012, 0.1, pick(['#8a4a3a', '#95533f'], hh(ix + iz * 3)), Math.PI / 4); } }

    // inlaid rosette in the open floor: green and red wedges in thin gold rings, sixteen rays
    { const mx = -0.36, mz = 0.55, RED = '#8a4a3a', by = {}, rg = (r0, r1, n, c, off = 0) => { for (let i = 0; i < n; i++) { const g = (r0 ? 0.0022 : 0) / r1, a = (i + off) / n * Math.PI * 2 + g, b = (i + 1 + off) / n * Math.PI * 2 - g, p = (t, r) => [Math.sin(t) * r, 0, Math.cos(t) * r], L = (by[c[i % c.length]] ??= []); for (let k = 0; k < 3; k++) { const u = a + (b - a) * k / 3, v = a + (b - a) * (k + 1) / 3; L.push(...p(u, r0), ...p(u, r1), ...p(v, r1), ...p(u, r0), ...p(v, r1), ...p(v, r0)); } } };
      rg(0.845, 0.87, 48, [GOLD[0]]); rg(0.69, 0.84, 32, [TEAL[0], FT[2]]); rg(0.66, 0.685, 48, [GOLD[0]]); rg(0.435, 0.655, 16, [RED, FT[0]]); rg(0.405, 0.43, 32, [GOLD[0]]); rg(0.205, 0.4, 16, [FT[2], TEAL[3]], 0.5); rg(0.175, 0.2, 24, [GOLD[0]]); rg(0, 0.172, 16, [RED]);
      for (const c in by) { const g = new THREE.BufferGeometry(), n = by[c].length; g.setAttribute('position', new THREE.Float32BufferAttribute(by[c], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => +(i % 3 === 1)), 3)); const m = patch(new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3, fog: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), true); allM.push({ m, E0: 0.3 }); const q = new THREE.Mesh(g, m); q.position.set(mx, G0 + 0.004, mz); q.renderOrder = 1; grp.add(q); } }

    // ---- walls: green marble dado in framed panels, gold line, warm plaster courses, a frieze under the ceiling
    const dx0 = DR.x - DR.w / 2, dx1 = DR.x + DR.w / 2, DH = 0.84;
    const strip = (n, p, s, a0, a1, y, h, t, c, seg = 0.5) => { for (let a = a0, i = 0; a < a1 - 0.01; a += seg, i++) { const w = Math.min(seg, a1 - a), cc = Array.isArray(c) ? c[i % c.length] : c; if (n === 'z') K.add(a + w / 2, y, p + s * t / 2, w - 0.004, h, t, cc); else K.add(p + s * t / 2, y, a + w / 2, t, h, w - 0.004, cc); } };
    const dress = (n, p, s, a0, a1, seed) => {   // p = wall face, s = the way it faces
      const q = p - s * 0.1; K.wall(n, q, a0, a1, 0, DH, TEAL, { bw: 0.42, bh: 0.28, jit: 0.006, seed }); K.wall(n, q, a0, a1, DH, 3.5, PLAS, { seed: seed + 5 }); K.wall(n, q, a0, a1, 3.5, H, MARB, { bw: 0.6, bh: 0.27, seed: seed + 9 });
      strip(n, p, s, a0, a1, 0, 0.12, 0.07, MARB, 0.6); strip(n, p, s, a0, a1, DH, 0.06, 0.07, MARB, 0.6); strip(n, p, s, a0, a1, DH + 0.06, 0.025, 0.045, GOLD[0], 1);
      const np = Math.max(1, Math.round((a1 - a0) / 0.62)), pw = (a1 - a0) / np; for (let i = 0; i < np; i++) { const c = a0 + (i + 0.5) * pw; strip(n, p, s, c - pw / 2 + 0.07, c + pw / 2 - 0.07, 0.2, 0.54, 0.012, TEALD[i % 2], 2); strip(n, p, s, c - pw / 2 + 0.11, c + pw / 2 - 0.11, 0.24, 0.46, 0.022, TEAL[(i * 2) % 5], 2); }
      strip(n, p, s, a0, a1, 3.46, 0.05, 0.05, GOLD[1], 1); strip(n, p, s, a0, a1, 3.51, 0.2, 0.03, TEAL, 0.4); for (let a = a0 + 0.1, i = 0; a < a1 - 0.05; a += 0.2, i++) strip(n, p, s, a - 0.05, a + 0.05, 3.56, 0.1, 0.045, i % 2 ? GOLD[0] : MARB[2], 1);
      strip(n, p, s, a0, a1, 3.71, 0.05, 0.05, GOLD[1], 1); for (let a = a0; a < a1 - 0.05; a += 0.16) strip(n, p, s, a + 0.03, a + 0.11, 3.78, 0.09, 0.1, MARB[1], 1); strip(n, p, s, a0, a1, 3.87, 0.09, 0.16, MARB, 0.6); };
    dress('z', B, 1, -X - 0.2, dx0 - 0.22, 1); dress('z', B, 1, dx1 + 0.22, X + 0.2, 2); dress('x', -X, 1, B, F, 14); dress('x', X, -1, B, F, 25);
    K.wall('z', B - 0.1, dx0 - 0.22, dx1 + 0.22, DR.h + 0.2, 3.5, PLAS, { seed: 8 }); K.wall('z', B - 0.1, dx0 - 0.22, dx1 + 0.22, 3.5, H, MARB, { bw: 0.6, bh: 0.27, seed: 9 });
    strip('z', B, 1, dx0 - 0.22, dx1 + 0.22, 3.46, 0.05, 0.05, GOLD[1], 1); strip('z', B, 1, dx0 - 0.22, dx1 + 0.22, 3.51, 0.2, 0.03, TEAL, 0.4); for (let a = dx0 - 0.12, i = 0; a < dx1 + 0.2; a += 0.2, i++) strip('z', B, 1, a - 0.05, a + 0.05, 3.56, 0.1, 0.045, i % 2 ? GOLD[0] : MARB[2], 1); strip('z', B, 1, dx0 - 0.22, dx1 + 0.22, 3.71, 0.05, 0.05, GOLD[1], 1); strip('z', B, 1, dx0 - 0.22, dx1 + 0.22, 3.87, 0.09, 0.16, MARB, 0.6);
    // the side walls run on past the front edge so no frame sees their end
    for (const s of [-1, 1]) K.wall('x', s * (X + 0.1), F, 9, 0, H, PLAS, { bw: 0.6, bh: 0.43, seed: 31 + s });
    // pilaster left of the seat wall: frames the shadow wall, keeps its middle clean
    const pil = (x) => { K.add(x, 0, B + 0.07, 0.4, 0.16, 0.16, MARB[3]); for (let j = 0; j < 8; j++) { K.add(x, 0.16 + j * 0.38, B + 0.05, 0.3, 0.376, 0.12, MARB[(j * 2) % 5]); for (const o of [-0.09, 0, 0.09]) K.add(x + o, 0.16 + j * 0.38, B + 0.113, 0.035, 0.376, 0.012, MSH[(j + 1) % 3]); } K.add(x, 3.2, B + 0.07, 0.36, 0.05, 0.16, GOLD[0]); K.add(x, 3.25, B + 0.08, 0.42, 0.21, 0.18, MARB[2]); };
    pil(-2.5); pil(2.5);
    // painted panel lines round the clean wall: they frame the shadow's place without cluttering it
    for (const [x0, x1, y0, y1, w, c] of [[-2.2, 0.16, 1.06, 3.34, 0.028, '#b5673f'], [-2.13, 0.09, 1.13, 3.27, 0.014, '#8c7448'], [1.84, 2.26, 1.06, 3.34, 0.028, '#b5673f']]) { for (const y of [y0, y1]) strip('z', B, 1, x0, x1, y, w, 0.022, c, 0.4); for (const x of [x0, x1]) for (let y = y0 + w; y < y1 - 0.01; y += 0.4) K.add(x + (x === x0 ? w / 2 : -w / 2), y, B + 0.011, w, Math.min(0.4, y1 - y) - 0.003, 0.022, c); }
    for (const x of [-2.2, 0.16]) for (const y of [1.06, 3.34]) K.add(x, y - 0.03, B + 0.02, 0.085, 0.085, 0.03, GOLD[0], 0);

    // ---- columns down both sides, beam, coffered cedar ceiling
    const COL = [[-2.55, -1.75], [-2.55, 0.35], [-2.55, 2.45], [2.45, -2.75], [2.45, -0.75], [2.45, 1.25], [2.45, 3.25]];
    for (const [px, pz] of COL) { K.add(px, 0, pz, 0.62, 0.12, 0.62, MARB[3]); for (const a of [0, 1, 2]) { K.add(px, 0.12, pz, 0.5, 0.09, 0.3, MARB[1], a * Math.PI / 3); K.add(px, 0.21, pz, 0.43, 0.05, 0.26, MSH[0], a * Math.PI / 3); }
      for (let y = 0.26, i = 0; y < 3.0; y += 0.4, i++) { const h = Math.min(0.4, 3.04 - y), w = 0.37 - 0.012 * i; for (const a of [0, 1, 2, 3]) K.add(px, y, pz, w, h - 0.004 - 0.0015 * a, 0.16, MARB[(i + (a % 2 ? 3 : 0)) % 5], a * Math.PI / 4 + 0.2); }
      for (const a of [0, 1, 2]) K.add(px, 3.04, pz, 0.4, 0.05, 0.24, GOLD[0], a * Math.PI / 3); for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; K.add(px + 0.17 * Math.sin(an), 3.09, pz + 0.17 * Math.cos(an), 0.11, 0.2, 0.05, MARB[a % 3], an); K.add(px + 0.21 * Math.sin(an), 3.23, pz + 0.21 * Math.cos(an), 0.08, 0.06, 0.06, GOLD[1], an); } K.add(px, 3.09, pz, 0.3, 0.2, 0.3, MSH[1]); K.add(px, 3.29, pz, 0.54, 0.08, 0.54, MARB[2]); blob(px, pz, 1.2, 1.2); }
    for (const x of [-2.55, 2.45]) for (let z = B + 0.3, i = 0; z < 7; z += 0.6, i++) { K.add(x, 3.37, z, 0.4, 0.3, 0.594, MARB[i % 5]); K.add(x, 3.67, z, 0.5, 0.08, 0.594, GOLD[i % 2]); K.add(x, 3.75, z, 0.44, 0.2, 0.594, MARB[(i + 2) % 5]); }
    for (let z = B + 0.2, r = 0; z < 9; z += 0.4, r++) for (let x = -X + 0.3; x < X; x += 0.6) K.add(x, H, z, 0.596, 0.08, 0.396, pick(CEDAR, hh(x * 2.1 + r * 3.7)));
    for (let z = B + 0.5; z < 8; z += 0.9) K.add(0, H - 0.2, z, 2 * X, 0.2, 0.16, pick(CEDAR, hh(z * 1.3))); for (let x = -2.1; x < 2.3; x += 0.82) K.add(x, H - 0.15, (B + 8) / 2, 0.12, 0.15, 8 - B, CEDAR[2]);
    for (let z = B + 0.95; z < 7; z += 0.9) for (let x = -1.69; x < 2.2; x += 0.82) K.add(x, H - 0.03, z, 0.16, 0.03, 0.16, GOLD[1], Math.PI / 4);

    // ---- the judge's platform and seat (their own group: mood key seat drops it)
    const ax = R.dais.x, hw = R.dais.hw, Y = R.dais.h, sz = -3.62;
    [[hw, R.dais.z, 0.15], [hw - 0.07, R.dais.z - 0.24, 0.3], [hw - 0.14, R.dais.z - 0.48, Y]].forEach(([w, zf, top], i) => { for (let j = 0; j < 5; j++) KD.add(ax - w + (j + 0.5) * w * 2 / 5, top - 0.15, (zf + B + 0.08) / 2, w * 2 / 5 - 0.006, 0.15 - 0.004 * hh(j + i), zf - B - 0.08, MARB[(j * 2 + i) % 5]); KD.add(ax, top - 0.035, zf + 0.012, w * 2 + 0.03, 0.035, 0.03, MARB[2]); KD.add(ax, top - 0.15, zf + 0.004, w * 2, 0.03, 0.012, MSH[1]);
      const rd = i < 2 ? 0.25 : 0.62; KD.add(ax, top, zf - rd / 2 + 0.02, 0.58, 0.012, rd, TEAL[0]); for (const s of [-1, 1]) KD.add(ax + s * 0.25, top + 0.002, zf - rd / 2 + 0.02, 0.035, 0.012, rd, GOLD[1]); KD.add(ax, top - 0.15, zf + 0.03, 0.58, 0.15, 0.012, TEAL[1]); for (const s of [-1, 1]) KD.add(ax + s * 0.25, top - 0.15, zf + 0.032, 0.035, 0.15, 0.012, GOLD[0]); });
    KD.add(ax, Y, sz, 0.72, 0.21, 0.52, MARB[0]); for (const s of [-1, 0, 1]) KD.add(ax + s * 0.21, Y + 0.035, sz + 0.262, 0.16, 0.14, 0.012, s ? TEAL[1] : GOLD[0]); KD.add(ax, Y + 0.21, sz + 0.03, 0.56, 0.055, 0.44, TEAL[2]); KD.add(ax, Y + 0.222, sz + 0.255, 0.56, 0.022, 0.012, GOLD[1]);
    for (const s of [-1, 1]) { const x = ax + s * 0.39; KD.add(x, Y, sz, 0.13, 0.4, 0.56, MARB[2]); KD.add(x, Y + 0.4, sz + 0.01, 0.17, 0.06, 0.6, MARB[4]); KD.add(x, Y + 0.38, sz + 0.3, 0.17, 0.1, 0.06, GOLD[1]); KD.add(x, Y, sz + 0.285, 0.15, 0.07, 0.06, GOLD[0]); KD.add(x, Y, sz - 0.25, 0.14, 1.12, 0.14, MARB[2]); KD.add(x, Y + 1.12, sz - 0.25, 0.18, 0.05, 0.18, GOLD[1]); KD.add(x, Y + 1.17, sz - 0.25, 0.11, 0.1, 0.11, GOLD[0], Math.PI / 4); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) KD.add(ax - 0.256 + i * 0.128, Y + 0.26 + j * 0.2, sz - 0.25, 0.124, 0.196, 0.08, TEAL[(i * 2 + j * 3) % 5]); KD.add(ax, Y + 1.06, sz - 0.25, 0.64, 0.09, 0.13, MARB[1]); [[0.5, 0.07], [0.34, 0.07], [0.16, 0.06]].forEach(([w, h], i) => KD.add(ax, Y + 1.15 + i * 0.07, sz - 0.25, w, h, 0.12, MARB[(i * 2) % 5]));
    for (let i = 0; i < 9; i++) { const a = (-0.5 + i / 8) * 4.4, r = 0.155; KD.add(ax + Math.sin(a) * r, Y + 0.72 - Math.cos(a) * r, sz - 0.2, 0.05, 0.05, 0.03, GOLD[i % 2]); }   // an open gold laurel ring on the seat back
    const blobD = [plane(blobM, 2.3, 0.6, ax, 0.007, R.dais.z + 0.12, -Math.PI / 2)];

    // ---- the doorway: marble jambs and lintel, two plank leaves with bronze bands and studs, swung into the hall
    for (const s of [-1, 1]) { for (let j = 0; j < 7; j++) K.add(DR.x + s * (DR.w / 2 + 0.11), j * (DR.h + 0.0) / 7, B + 0.02, 0.22, DR.h / 7 - 0.004, 0.36, MARB[(j * 2 + (s > 0 ? 1 : 0)) % 5]); K.add(DR.x + s * (DR.w / 2 + 0.11), 0, B + 0.1, 0.28, 0.16, 0.34, MARB[3]); }
    for (let i = 0; i < 4; i++) K.add(dx0 - 0.22 + (i + 0.5) * (DR.w + 0.44) / 4, DR.h, B + 0.02, (DR.w + 0.44) / 4 - 0.004, 0.24, 0.36, MSH[i % 3]); K.add(DR.x, DR.h + 0.24, B + 0.06, DR.w + 0.6, 0.07, 0.42, MARB[1]); K.add(DR.x, 0, B - 0.05, DR.w, 0.012, 0.3, MARB[3]);
    const lm = (c) => { const m = patch(new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3, fog: false })); allM.push({ m, E0: 0.3 }); return m; }, LC = CEDAR.map(lm), LB = lm(BRONZE[0]), LS = lm(GOLD[0]), LW = DR.w / 2 - 0.006, leaves = [];
    for (const par of [grp, mir]) for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(DR.x + s * DR.w / 2, G, B + 0.17); par.add(g); leaves.push([g, s]); const lb = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(geo, m); o.scale.set(w, h, d); o.position.set(-s * x, y + h / 2, z); g.add(o); };
      for (let i = 0; i < 4; i++) lb(LC[(i + (s > 0 ? 1 : 0)) % 4], (i + 0.5) * LW / 4, 0.02, 0, LW / 4 - 0.005, DR.h - 0.03, 0.06 + 0.006 * (i % 2)); for (const y of [0.16, 0.74, 1.32, 1.9, 2.36]) { lb(LB, LW / 2, y, 0, LW - 0.02, 0.07, 0.08); for (let i = 0; i < 4; i++) lb(LS, (i + 0.5) * LW / 4, y + 0.018, 0, 0.034, 0.034, 0.1); } }

    // ---- outside: a bright court, low wall, cypresses, pale houses on a hill, sky. Unlit, so it stays the brightest thing in the hall
    const OP = ['#f3e6c8', '#ecdcba', '#f8eed6', '#e6d4af'], OW = ['#eedfbf', '#e6d5b1', '#f4e8cd'], OS = ['#cdb98f', '#c3ae84'], GR = ['#5f8a4a', '#54803f', '#6d9956', '#4a7238'], HL = ['#c9cf9c', '#bcc48e', '#d4d8ab'];
    for (let z = B - 0.5, r = 0; z > -15; z -= 0.55, r++) for (let x = -5; x < 8; x += 0.55) OG.add(x + (r % 2) * 0.27, -0.1, z, 0.54, 0.095 + 0.006 * hh(x * 5 + r), 0.54, pick(OP, hh(x * 2.3 + r * 7.1)));
    for (let x = -5, i = 0; x < 8; x += 0.5, i++) for (let j = 0; j < 3; j++) O.add(x + (j % 2) * 0.25, j * 0.24, -10.2, 0.494, 0.236, 0.4, pick(j === 2 ? [OP[2]] : OW, hh(i * 3 + j * 7))); for (let x = -5; x < 8; x += 0.5) O.add(x, 0.72, -10.2, 0.5, 0.08, 0.5, OP[2]); O.add(1.5, 0, -9.97, 13, 0.06, 0.06, OS[0]);
    const cyp = (x, z, h, w) => { O.add(x, 0, z, 0.09, 0.4, 0.09, '#7a5a3c'); for (let i = 0, n = Math.round(h / 0.2); i < n; i++) { const u = i / n, r = w * Math.sin(Math.PI * (0.12 + 0.86 * u)) ** 0.8; for (const a of [0, 1]) O.add(x + 0.02 * (hh(i) - 0.5), 0.3 + i * 0.2, z, a ? r : r * 0.7, 0.202, a ? r * 0.7 : r, pick(GR, hh(i * 3.7 + a * 5 + x))); } };
    cyp(0.2, -9.3, 3.5, 0.5); cyp(3.0, -9.4, 3.2, 0.5); cyp(-1.4, -9.2, 3.2, 0.5); cyp(4.2, -9.0, 3.6, 0.5);
    for (let i = 0; i < 22; i++) { const x = -9 + i * 1.1, h = 1.5 + 1.1 * Math.sin(i * 0.55 + 0.8) + 0.4 * hh(i); O.add(x, 0, -19, 1.1, h, 1.5, pick(HL, hh(i * 3))); if (hh(i * 5.3) < 0.62) { const bh = 0.45 + 0.4 * hh(i * 7); O.add(x, h, -18.9, 0.7, bh, 0.9, OW[i % 3]); O.add(x, h + bh, -18.9, 0.78, 0.09, 0.98, '#c98a62'); O.add(x + 0.1, h + 0.16, -18.44, 0.12, 0.2, 0.02, '#a98f6c'); } }
    for (const [x, z, s] of [[1.95, -6.6, 1], [-0.6, -6.8, 1.1]]) { O.add(x, 0, z, 0.42 * s, 0.3 * s, 0.42 * s, '#c98058'); O.add(x, 0.3 * s, z, 0.48 * s, 0.06 * s, 0.48 * s, '#d8966c'); for (let i = 0; i < 26; i++) { const a = hh(i * 3.3) * 6.28, r = 0.24 * s * Math.sqrt(hh(i * 5.1)); O.add(x + r * Math.cos(a), (0.36 + 0.42 * hh(i * 7.7)) * s, z + r * Math.sin(a), 0.11 * s, 0.11 * s, 0.11 * s, i % 6 === 0 ? '#e8795a' : pick(GR, hh(i))); } }
    for (const [x, y, w] of [[-1.5, 6.4, 3.2], [4.8, 5.4, 2.6], [1.2, 8.2, 2.4]]) { O.add(x, y, -30, w, 0.34, 0.5, '#ffffff'); O.add(x + 0.3, y + 0.34, -30, w * 0.55, 0.28, 0.5, '#fbfdff'); }
    const skyT = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#4f98cc'], [0.3, '#6fb0da'], [0.44, '#9accE6'], [0.5, '#d2dcd2'], [0.56, '#9acce6'], [0.7, '#6fb0da'], [1, '#4f98cc']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });   // symmetric: the floor mirrors it
    const dome = new THREE.Mesh(new THREE.SphereGeometry(56, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })); dome.position.set(0, G, 0); dome.renderOrder = -3; grp.add(dome);

    // ---- furniture: scroll table and stools by the right wall, benches, urns, tubs with little olive trees, lamp stands, hanging lamps
    const urn = (x, z, s, C2) => { let y = 0; [[0.09, 0.03], [0.06, 0.04], [0.1, 0.06], [0.15, 0.08], [0.17, 0.09], [0.14, 0.07], [0.08, 0.05], [0.07, 0.08], [0.11, 0.03]].forEach(([r, h], i) => { for (const a of [0, 1, 2]) K.add(x, y, z, r * 2 * s, h * s - a * 0.0006, r * 1.15 * s, i === 4 ? GOLD[0] : pick(C2, hh(i * 3 + x)), a * Math.PI / 3); y += h * s; }); for (const q of [-1, 1]) K.add(x + q * 0.15 * s, 0.34 * s, z, 0.035 * s, 0.16 * s, 0.04 * s, C2[1]); blob(x, z, 0.6 * s, 0.6 * s); };
    urn(-2.95, -3.75, 1.5, TERRA); urn(-2.1, -3.9, 1.0, TERRA); urn(2.0, -3.85, 1.15, TERRA); urn(3.0, -3.8, 1.5, TERRA); urn(-3.0, 1.4, 1.5, TERRA); urn(2.95, 2.3, 1.4, TERRA);
    const tub = (x, z, s) => { K.add(x, 0, z, 0.44 * s, 0.06, 0.44 * s, MSH[0]); K.add(x, 0.06, z, 0.38 * s, 0.3 * s, 0.38 * s, MARB[1]); K.add(x, 0.06 + 0.3 * s, z, 0.46 * s, 0.06, 0.46 * s, MARB[2]); K.add(x, 0.15, z + 0.19 * s, 0.2 * s, 0.1, 0.012, TEAL[2]); for (let i = 0; i < 5; i++) K.add(x + 0.02 * Math.sin(i * 2), 0.4 * s + i * 0.13 * s, z, 0.06, 0.14 * s, 0.06, '#7a624a'); for (let i = 0; i < 70; i++) { const a = hh(i * 3.3 + x) * 6.28, v = hh(i * 5.1) * 2 - 1, r = 0.34 * s * Math.sqrt(1 - v * v) * (0.6 + 0.4 * hh(i * 9)); K.add(x + r * Math.cos(a), 1.2 * s + v * 0.36 * s, z + r * Math.sin(a), 0.12 * s, 0.1 * s, 0.12 * s, pick(['#6f8a4e', '#7f9a5c', '#5f7a42', '#8fa86c'], hh(i * 1.9)), a); } blob(x, z, 0.9 * s, 0.9 * s); };
    tub(-3.0, -2.6, 1.0); tub(3.0, -1.7, 1.0);
    const tx = 2.75, tz = 0.25; K.add(tx, 0.4, tz, 0.5, 0.05, 1.0, CEDAR[2]); for (const a of [-1, 1]) for (const b of [-1, 1]) K.add(tx + a * 0.19, 0, tz + b * 0.42, 0.06, 0.4, 0.06, CEDAR[3]); for (let i = 0; i < 7; i++) { K.add(tx - 0.1 + 0.07 * (i % 3), 0.45 + (i > 4 ? 0.055 : 0), tz - 0.3 + i * 0.08, 0.3, 0.055, 0.055, i % 2 ? '#eadfbd' : '#ddcfa6', 0.2 * (hh(i) - 0.5)); } K.add(tx - 0.05, 0.45, tz + 0.36, 0.1, 0.1, 0.1, BRONZE[2]);
    for (const [x, z, l] of [[-3.05, -0.7, 1.3], [-3.05, 3.2, 1.2], [3.0, 3.4, 1.2]]) { K.add(x, 0.24, z, 0.38, 0.06, l, MARB[2]); for (const q of [-1, 1]) K.add(x, 0, z + q * l * 0.36, 0.3, 0.24, 0.14, MARB[3]); K.add(x, 0.3, z, 0.34, 0.04, l * 0.8, TEAL[2]); blob(x, z, 0.7, l + 0.3); }
    const stand = (x, z) => { for (let a = 0; a < 3; a++) K.add(x + 0.09 * Math.sin(a * 2.09), 0, z + 0.09 * Math.cos(a * 2.09), 0.05, 0.05, 0.16, BRONZE[0], a * 2.09); for (let i = 0; i < 9; i++) K.add(x, 0.04 + i * 0.15, z, i % 3 === 2 ? 0.07 : 0.04, 0.148, i % 3 === 2 ? 0.07 : 0.04, BRONZE[i % 3]); for (const a of [0, 1, 2]) { K.add(x, 1.38, z, 0.26, 0.035, 0.15, BRONZE[2], a * Math.PI / 3); K.add(x, 1.415, z, 0.3, 0.03, 0.17, GOLD[0], a * Math.PI / 3); } blob(x, z, 0.5, 0.5); };
    stand(-2.42, -3.45); stand(0.42, -3.95);
    for (const [x, z] of [[1.75, 0.4]]) { for (let y = 2.75; y < H - 0.2; y += 0.1) K.add(x, y, z, 0.022, 0.066, 0.022, BRONZE[0]); for (const a of [0, 1, 2]) { K.add(x, 2.62, z, 0.36, 0.06, 0.2, BRONZE[1], a * Math.PI / 3); K.add(x, 2.68, z, 0.42, 0.035, 0.24, GOLD[0], a * Math.PI / 3); K.add(x, 2.56, z, 0.2, 0.06, 0.12, BRONZE[2], a * Math.PI / 3); } }
    // green drapes tied back between the left columns and at the front edge: the near layer of a wide frame
    const drape = (x, z0, z1, dir) => { const n = 12; for (let i = 0; i < n; i++) { const z = lerp(z0, z1, (i + 0.5) / n), w = (z1 - z0) / n, fold = 0.05 * Math.sin(i * 2.1); for (let j = 0; j < 11; j++) { const y = 3.3 - (j + 1) * 0.27, pull = dir * (z1 - z0) * 0.62 * Math.max(0, 1 - Math.abs(j - 7) / 5) * (1 - i / n); K.add(x + fold, y, z + (dir > 0 ? pull : pull), 0.06, 0.272, w * 1.25, j === 10 ? GOLD[0] : pick(TEAL, hh(i * 2.3 + (j >> 2)))); } } K.add(x, 3.3, (z0 + z1) / 2, 0.06, 0.06, z1 - z0 + 0.1, BRONZE[1]); };
    drape(-2.6, -1.5, 0.1, 1); drape(-2.6, 0.6, 2.2, 1); drape(2.5, -0.5, 1.0, 1);
    // soft contact shade at the foot of the walls
    const edgeT = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.6, 0.35], [1, 1]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }), shadeM = soft(edgeT, '#2a2018', 0.4, false);
    plane(shadeM, dx0 - 0.22 + X, 0.5, (-X + dx0 - 0.22) / 2, 0.008, B + 0.32, -Math.PI / 2).scale.y = -1; plane(shadeM, X - dx1 - 0.22, 0.5, (X + dx1 + 0.22) / 2, 0.008, B + 0.32, -Math.PI / 2).scale.y = -1; for (const s of [-1, 1]) plane(shadeM, 9 - B, 0.6, s * (X - 0.3), 0.008, (9 + B) / 2, -Math.PI / 2, 0, s * Math.PI / 2);
    plane(soft(edgeT, '#2a2018', 0.5, false), 2 * X, 1.0, 0, H - 0.55, B + 0.17).scale.y = -1;

    // ---- daylight from the door: glow in the opening, its path on the floor, dust in the light
    const pathT = canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, e = 0.05 + 0.22 * v, u = x / w, a = Math.min(1, u / e, (1 - u) / e), b = Math.min(1, (1 - v) / 0.35), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a * a * (3 - 2 * a) * b * b * (3 - 2 * b) * (1 - 0.45 * v); } c.putImageData(im, 0, 0); });
    const pg = new THREE.BufferGeometry(), NS = 10, pp = new Float32Array((NS + 1) * 6), uv = new Float32Array((NS + 1) * 4), idx = []; for (let i = 0; i <= NS; i++) { uv.set([0, i / NS, 1, i / NS], i * 4); if (i < NS) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); pg.setIndex(idx); const path = new THREE.Mesh(pg, soft(pathT, '#fff0cc', 0.5)); path.frustumCulled = false; path.renderOrder = 3; grp.add(path);
    const dGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradT, color: '#fff2d4', opacity: 0.4, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); dGlow.position.set(DR.x + 0.3, G + 1.6, -9.6); dGlow.renderOrder = 3; grp.add(dGlow);
    const NM = 60, motes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NM); motes.frustumCulled = false; motes.renderOrder = 4; grp.add(motes);
    for (const q of [K, FL, O, OG, KD]) q.done();

    const L = { key: light('#fff0d2', -1.2, 3.4, 2.4), fill: light('#e8eefa', 1.0, 2.2, 5.6), wall: light('#ffe2ac', -0.7, 2.4, -1.4), door: light('#fff6e4', DR.x, 1.5, B + 0.9), left: light('#ffe9c8', -2.0, 2.0, -0.4), right: light('#e6eef8', 2.0, 2.4, 0.2) };
    const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    return { frame(k2, n, M, t = 0) {
      const open = clamp01(M.door ?? 1), drop = clamp01(M.seat ?? 0), lt = clamp01(M.light ?? 1); grp.updateMatrixWorld(); U.uPInv.value.copy(grp.matrixWorld).invert(); U.uPSun.value = lt; U.uPLv.value = lt;
      for (const { m, E0 } of allM) m.emissiveIntensity = E0 * (0.72 + 0.28 * lt);
      { const t = clamp01(drop / 0.5), a = -0.4 * t * t * (3 - 2 * t), px = ax + hw, c = Math.cos(a), s = Math.sin(a); gD.rotation.z = a; gD.position.set(px - c * px + s * G, G - s * px - c * G - 1.9 * drop, 0); }   /* tips over its right edge first, then sinks */ gD.visible = drop < 0.995; gDm.visible = drop < 0.02; for (const b of blobD) b.visible = drop < 0.05;
      const ang = open * 1.72; for (const [g, s] of leaves) g.rotation.y = s * ang; const gap = clamp01(1 - Math.cos(Math.min(ang, Math.PI / 2)));
      const w0 = DR.w / 2 * Math.max(0.03, gap); for (let i = 0; i <= NS; i++) { const v = i / NS, z = lerp(-0.2, B + 0.02, v), xc = lerp(0.55, DR.x, v), hw2 = lerp(w0 * 1.5, w0, v); pp.set([xc - hw2, G + 0.009, z, xc + hw2, G + 0.009, z], i * 6); } pg.attributes.position.needsUpdate = true;
      path.visible = dGlow.visible = gap > 0.002; path.material.opacity = (0.4 + 0.12 * (1 - lt)) * Math.min(1, gap * 3); dGlow.material.opacity = 0.2 * gap; dGlow.scale.set(6, 6, 1);
      const a = 0.62 + 0.38 * lt; L.key.intensity = 13 * k2 * a; L.fill.intensity = 13 * k2 * a; L.wall.intensity = 2.2 * k2 * lt; L.left.intensity = 2.0 * k2 * a; L.right.intensity = 2.6 * k2 * a; L.door.intensity = 2.4 * k2 * gap;
      for (let i = 0; i < NM; i++) { const u = hh(i * 3.9), inDoor = i % 2; v1.set((inDoor ? lerp(0.5, 1.2, u) : lerp(-2.2, -0.2, u)) + 0.5 * (hh(i * 7.1) - 0.5) + 0.07 * Math.sin(t * 0.5 + i), G + 0.2 + 2.2 * hh(i * 5.3) + 0.08 * Math.sin(t * 0.37 + i * 2.3), (inDoor ? lerp(-3.9, -0.6, hh(i * 2.1)) : lerp(-3.6, 0.5, hh(i * 2.1))) + 0.05 * Math.sin(t * 0.43 + i));
        motes.setMatrixAt(i, M4.compose(v1, q0, v2.setScalar((0.004 + 0.006 * hh(i)) * (inDoor ? gap : lt)))); } motes.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makePraetorium };
}
