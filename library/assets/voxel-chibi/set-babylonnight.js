// @reel prize-third-place
// set-babylonnight.js: the vista from a hill (spot babylonNight): walled Babylon at night by its river, blue glazed gate with gold beasts, stepped ziggurat,
// palace with hanging gardens, palms, hundreds of gold windows, moon and stars; behind the near crest, hills of tents and campfires. No soldiers, no weapons, no smoke, no damage.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// HOW TO USE (proof: reels/_set_ptp_night_proof, shots p1..p7)
//   perf: export const SET = 'fjallbacka', SPOT = 'babylonNight'; import { NIGHT } from '.../set-babylonnight.js', { MOODS } from '.../acting.mjs'. No actors needed (pose -> { hidden: true }).
//   cam:  NIGHT.cams.city   the city fills the frame down to y ~1100, the camp is behind the lens
//         NIGHT.cams.hills  same axis, further back and higher: camp in the lower half, the city above it
//         NIGHT.move(k)     the ONE backward move, k 0 (= city) .. 1 (= hills), pass an already eased k (give it 1.5 s or more). Use it instead of blending pos / look
//                           by hand: it climbs early, so the lens clears the crest and the tents. Checked range: az 0 only (orbit up to -6..6 at most).
//   mood: (f) => ({ ...MOODS.babNight, lights: 1, camp: 0 })    moodMix() drops the set's own keys, so spread them on after it.
//         lights 1 all lit .. 0 all out: windows, lamps and floodlight go dark from the city's edges in; at about 0.1 only the palace is left, at 0 the city is a dark
//                                        shape against the moonlit sky (moon, stars and camp stay).
//         camp   0 dark tents .. 1 all lit: campfires and lantern-lit tents come on from the crest toward the lens.
/** a camera: plain orbit numbers plus the finished pos / look */
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
const G = -0.8, AT = [0, G, -30];
const CITY = cam0(AT, 0, 30, 7, 0.62, 46), HILLS = cam0(AT, 0, 56, 16, -1.12, 46);
export const NIGHT = {
  cams: { city: CITY, hills: HILLS },
  move(k) {
    const q = Math.min(1, Math.max(0, k)), up = Math.sin(q * Math.PI / 2), mix = (a, b, x) => a + (b - a) * x;
    return cam0(AT, 0, mix(CITY.dist, HILLS.dist, q), mix(CITY.h, HILLS.h, up), mix(CITY.lookH, HILLS.lookH, q), 46);
  },
};
export const BABNIGHT_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-6, 6], room: 'babylonNight' };
export const BABNIGHT_MOODS = {
  babNight: { gain: '#eceeff', lift: '#05060f', sat: 1.1, exposure: 1.0, vig: 0.24, hour: 23.5, fjGain: '#eceeff', fjExposure: 1.0, card: [0.93, 0.9, 0.96], fog: '#24356a' },
};

export function babylonNightSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const geo = new THREE.BoxGeometry(1, 1, 1), pg = new THREE.PlaneGeometry(1, 1), _c = new THREE.Color(), _M = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

  // ---- light rig: ambient + moon + lamps (stage space), and a voxel kit (one instanced mesh)
  function rig(amb, moon) {
    const L = [], u = { uAmb: { value: new THREE.Vector3(...amb) }, uMoon: { value: new THREE.Vector3(...moon) }, uMd: { value: new THREE.Vector3(-0.35, 0.8, 0.45).normalize() }, uL: { value: [] }, uC: { value: [] } };
    return { u, L,
      lamp(x, y, z, r, c, th = 0) { L.push({ c, th, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(new THREE.Vector3(...c)); },
      set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
  }
  function litMaterial(R, uM) {
    const n = R.L.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, R.u, { uM });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform mat4 uM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (uM * instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(uM) * mat3(instanceMatrix) * normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmb, uMoon, uMd; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.7 + 0.55 * N.y + 0.1 * N.z) + uMoon * max(0., dot(N, uMd));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
 diffuseColor.rgb *= li;`);
    };
    m.customProgramCacheKey = () => `bab${n}`; return m;
  }
  /** add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom above the ground, m = brightness. R = light rig; R null = self-lit blocks */
  function kit(grp, R) {
    const A = [];
    return { mesh: null, n: () => A.length,
      add(t, x, y0, z, w, h, d, ry = 0, m = 1, rz = 0) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, rz]); },
      done() {
        const mat = R ? litMaterial(R, { value: new THREE.Matrix4() }) : new THREE.MeshBasicMaterial({ fog: false }), im = new THREE.InstancedMesh(geo, mat, A.length);
        A.forEach(([t, x, y, z, w, h, d, ry, m, rz], i) => { im.setMatrixAt(i, _M.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, rz, 'YXZ')), _s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); });
        im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
      } };
  }

  function makeBabylonNight(grp) {
    const { canvasTex } = tools(grp);
    const radial = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const addMat = () => new THREE.MeshBasicMaterial({ map: radial, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
    const sprite = (hex, x, y, z, w, h, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = 3; grp.add(m); return m; };

    // ---------------------------------------------------------------- sky, moon, stars
    {
      const t = canvasTex(4096, 2048, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#060c28'], [0.28, '#0f1c4a'], [0.39, '#233a7a'], [0.44, '#4a6cae'], [0.47, '#7596cc'], [0.49, '#9ab4da'], [0.505, '#8aa2c8'], [0.53, '#2a3a66'], [1, '#0b1026']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 3600; i++) { const y = h * (0.2 + 0.285 * Math.pow(hh(i * 5.13), 0.8)), b = hh(i * 3.7), s = b > 0.975 ? 8 : b > 0.9 ? 5 : b > 0.6 ? 3 : 2, fade = 1 - ss(0.45, 0.49, y / h); c.fillStyle = `rgba(${b > 0.8 ? '255,240,212' : '215,228,255'},${(0.25 + 0.75 * b) * fade})`; c.fillRect(Math.floor(hh(i * 7.77) * w), Math.floor(y), s, s); }
      });
      const m = new THREE.Mesh(new THREE.SphereGeometry(130, 64, 40), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); m.position.y = G; m.renderOrder = -10;   // writes depth: the town world far below (its sea) must never show through grp.add(m);
    }
    const twinkle = [[-19, 27, -96], [-8, 21, -98], [4, 30, -97], [21, 25, -96], [-26, 17, -97], [-3, 16.5, -99], [15, 33, -95], [27, 14, -98]].map(([x, y, z], i) => [sprite('#cfdcff', x, y, z, 1.5, 1.5, 0.9), sprite('#ffffff', x, y, z, 0.5, 0.5, 1), i]);
    const MOON = [12.4, 15.2, -95];
    {
      const t = canvasTex(256, 256, (c) => { c.beginPath(); c.arc(128, 128, 122, 0, 6.2832); c.fillStyle = '#fff6da'; c.fill(); c.save(); c.clip(); for (const [x, y, r, a] of [[92, 90, 32, 0.2], [150, 118, 45, 0.14], [110, 170, 26, 0.18], [176, 66, 20, 0.15], [66, 144, 17, 0.16], [168, 184, 30, 0.1], [130, 58, 12, 0.2]]) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = `rgba(160,140,120,${a})`; c.fill(); } c.restore(); });
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.position.set(MOON[0], G + MOON[1], MOON[2]); m.scale.set(3.2, 3.2, 1); m.renderOrder = -5; grp.add(m);
      for (const [hex, s, o] of [['#fff0c8', 6.5, 0.75], ['#b8c8ff', 17, 0.38], ['#7c98e8', 44, 0.24]]) sprite(hex, MOON[0], MOON[1], MOON[2] - 0.5, s, s, o).renderOrder = -6;
    }
    // moon haze along the horizon, BEHIND the far ridge: the skyline and the dark city stand against it
    for (const [x, y, w, h, o, hex] of [[0, 5.2, 120, 17, 0.5, '#5a7cc8'], [-9, 8.5, 44, 24, 0.42, '#6a88d0'], [8, 7.5, 40, 20, 0.34, '#7c96d8']]) sprite(hex, x, y, -111, w, h, o).renderOrder = -4;
    const clouds = [[-14, 13.5, -100, 34, 1.3, 0.13], [16, 11.6, -101, 30, 1.0, 0.16], [2, 9.4, -102, 46, 1.6, 0.11], [-24, 8.4, -100, 28, 1.1, 0.12], [22, 17.6, -100, 24, 0.9, 0.09]].map(([x, y, z, w, h, o]) => [sprite('#8ea8ee', x, y, z, w, h * 2.2, o * 1.5), x]);

    // ---------------------------------------------------------------- city light data: everything with a threshold th goes out when lights < th
    const CR = rig([0.03, 0.043, 0.12], [0.037, 0.053, 0.122]);                  // city + river banks
    const thAt = (x, z, sd = 0) => clamp(0.15 + 0.8 * Math.min(1, Math.hypot(x - 1.2, (z + 40) * 0.6) / 34) + 0.08 * (hh(sd + x * 3.3 + z) - 0.5), 0.14, 0.95);
    const WIN = [], GLW = [], REF = [];
    const win = (x, y, z, w, h, th, hex = null) => WIN.push({ x, y, z, w, h, th, hex: hex ?? pick(['#ffc04a', '#ffb23c', '#ffd068', '#ffa836', '#ffdc86'], hh(x * 13.1 + y * 7.3 + z)) });
    const glow = (x, y, z, sx, sy, th, hex, k = 1) => GLW.push({ x, y, z, sx, sy, th, hex, k });
    const refl = (x, th, hex, w, len, k = 1) => REF.push({ x, th, hex, w, len, k, z0: WIN.length && Math.abs(WIN.at(-1).x - x) < 0.01 && WIN.at(-1).z > -29 ? WIN.at(-1).z : -29.6 });
    CR.lamp(1.4, 2.4, -34.6, 7, [1.6, 0.85, 0.3], 0.06);                   // palace warmth
    CR.lamp(-5, 2.6, -46.5, 9, [1.2, 0.66, 0.26], 0.4);
    for (const s of [-1, 1]) CR.lamp(s * 2.9, 1.2, -28.4, 4.2, [1.3, 0.72, 0.3], 0.34);
    for (const [x, y, z] of [[-9, 3, -36], [9.5, 3, -37], [-3, 4, -63], [10, 4.5, -56], [-13, 4.5, -55], [6, 5, -74]]) CR.lamp(x, y, z, 9, [0.85, 0.44, 0.17], thAt(x, z));

    const BRICK = ['#c99a68', '#bd8c5a', '#d6a975', '#b07f50', '#c4935f'], PLASTER = ['#cdb08a', '#c2a27c', '#d8bc96', '#b59672'], DARKB = ['#8a6446', '#7d5a40'];
    const LEAF = ['#4f8a46', '#3f7a3c', '#62a052', '#478240'], TRUNK = ['#8a6844', '#79593a'];
    const V = kit(grp, CR);
    /** date palm: curved ringed trunk and drooping voxel fronds */
    const palm = (K, x, y, z, h, s, sd) => {
      const n = 7, bx = (hh(sd) - 0.5) * 0.45 * s; let tx = x;
      for (let i = 0; i < n; i++) { const u = i / (n - 1); tx = x + bx * u * u; K.add(TRUNK[i % 2], tx, y + i * h / n, z, (0.17 - 0.05 * u) * s, h / n + 0.01, (0.17 - 0.05 * u) * s); }
      const top = y + h;
      for (let f = 0; f < 9; f++) {
        const a = f / 9 * 6.283 + hh(sd + 2) * 3, L = (0.85 + 0.35 * hh(sd + f)) * s, rise = 0.14 + 0.22 * hh(sd + f * 3);
        for (let j = 1; j <= 6; j++) { const u = j / 6; K.add(pick(LEAF, hh(sd + f * 7)), tx + Math.sin(a) * L * u, top + (rise * Math.sin(u * 2.4) - 0.5 * u * u) * s, z + Math.cos(a) * L * u, (0.21 - 0.11 * u) * s, 0.115 * s, L / 6 * 1.4, a, 0.9 + 0.35 * u); }
      }
      K.add('#c07828', tx, top - 0.2 * s, z, 0.2 * s, 0.18 * s, 0.2 * s); K.add('#3f7a3c', tx, top, z, 0.2 * s, 0.14 * s, 0.2 * s);
    };
    /** coursed block face toward +z from x0..x1, y0..y1, holes left dark behind */
    const face = (K, x0, x1, y0, y1, z, bw, bh, pal, sd, m = () => 1, dep = 0.3) => {
      const n = Math.max(1, Math.round((y1 - y0) / bh)), b = (y1 - y0) / n;
      for (let r = 0; r < n; r++) for (let a = x0, i = 0; a < x1 - 0.001; i++) { const j = hh(sd + r * 7.31 + i * 3.17); let w = bw * (0.7 + 0.7 * j); if (x1 - a - w < bw * 0.45) w = x1 - a; K.add(pick(pal, hh(j * 91 + r)), a + w / 2, y0 + r * b, z - dep / 2 + 0.05 * (hh(sd + i * 11 + r) - 0.5), w - 0.015, b - 0.012, dep, 0, m(a + w / 2, y0 + r * b) * (0.9 + 0.2 * hh(j * 31))); a += w; }
    };
    const terr = (z) => Math.round(lerp(0.25, 3.6, clamp((-z - 33) / 50)) / 0.25) * 0.25;

    // ground of the city and the far plain, then the far ridge
    for (let z = -30, r = 0; z > -96; z -= 1.6, r++) for (let x = -46; x < 46; x += 1.6) { const h = z > -31 ? 0.2 : terr(z); V.add(pick(['#7a6348', '#6e5a42', '#86704f'], hh(x * 3 + z)), x, h - 1.2, z - 0.8, 1.62, 1.2, 1.62, 0, 0.85); }
    for (const [z, y, m, hex] of [[-98, 3.7, 0.7, '#33426e'], [-106, 5.0, 0.6, '#42528a']]) for (let x = -56; x < 56; x += 1.5) V.add(hex, x, 0, z, 1.52, y + 0.6 * Math.sin(x * 0.11 + z) + 0.3 * Math.sin(x * 0.37 + z) + 0.25 * hh(x + z), 1, 0, m);

    // ---- houses: rising terraces of mud-brick cubes, gold windows
    const free = (x, z, w) => !((x + w / 2 > -11 && x - w / 2 < 1.4 && z < -47 && z > -61) || (x + w / 2 > -2.9 && x - w / 2 < 5.3 && z < -33 && z > -45.5) || (x + w / 2 > 5.3 && x - w / 2 < 10.6 && z < -35 && z > -44) || (Math.abs(x) < 3.2 && z > -33.5));
    for (let z = -32.8, r = 0; z > -90; z -= 2.15 + 0.012 * r, r++) {
      for (let x = -38 - hh(r) * 2, i = 0; x < 38; i++) {
        const j = r * 57 + i, w = 1.0 + 1.3 * hh(j * 2.3), cx = x + w / 2, zz = z + 0.7 * (hh(j * 5.9) - 0.5); x += w + 0.08 + (hh(j * 7.1) < 0.2 ? 0.55 : 0);
        if (!free(cx, zz, w)) continue;
        const base = terr(zz), far = -zz > 58 || Math.abs(cx) > 15;
        if (hh(j * 17) < 0.1) { palm(V, cx, base, zz, 1.2 + 1.1 * hh(j), 1.0 + 0.35 * hh(j * 3), j); continue; }
        const h = 0.75 + 1.25 * hh(j * 3.7) + (r === 0 ? -0.15 : 0), pal = hh(j * 9) < 0.4 ? PLASTER : hh(j * 9) < 0.85 ? BRICK : DARKB, m = 0.82 + 0.3 * hh(j * 4.1);
        if (far) { V.add(pick(pal, hh(j)), cx, base, zz - 0.8, w - 0.05, h, 1.6, 0, m); V.add(pick(PLASTER, hh(j * 2)), cx, base + h, zz - 0.8, w + 0.04, 0.12, 1.66, 0, m * 1.2); }
        else { V.add(pick(DARKB, hh(j)), cx, base, zz - 0.95, w - 0.1, h - 0.02, 1.45, 0, 0.9); face(V, cx - w / 2, cx + w / 2, base, base + h, zz, 0.4, 0.3, pal, j, () => m); for (let a = cx - w / 2 + 0.11, k = 0; a < cx + w / 2; a += 0.27, k++) V.add(pick(PLASTER, hh(j + k)), a, base + h, zz - 0.12, 0.23, 0.16 + 0.05 * hh(k + j), 0.24, 0, m * 1.15); V.add(pick(BRICK, hh(j * 6)), cx, base + h, zz - 0.95, w - 0.04, 0.1, 1.55, 0, m * 1.1); }
        if (hh(j * 19) < 0.24) { const uw = w * 0.5, ux = cx + (hh(j) - 0.5) * w * 0.4, uh = 0.55 + 0.4 * hh(j * 8); V.add(pick(pal, hh(j * 6)), ux, base + h, zz - 1.0, uw, uh, 1.0, 0, m); V.add(pick(PLASTER, hh(j * 2)), ux, base + h + uh, zz - 1.0, uw + 0.1, 0.1, 1.08, 0, m * 1.2); win(ux, base + h + uh * 0.5, zz - 0.48, 0.15, 0.22, thAt(ux, zz, j)); }
        const nw = 1 + Math.floor(hh(j * 11) * (w > 1.6 ? 3 : 2)) - (hh(j * 29) < 0.2 ? 1 : 0), th = thAt(cx, zz, j);
        for (let k = 0; k < nw; k++) { const wx = cx - w / 2 + (k + 0.5) * w / nw + 0.1 * (hh(j + k) - 0.5), wy = base + h * (0.35 + 0.28 * hh(j * 3 + k)); win(wx, wy, zz + 0.02, far ? 0.28 : 0.2, far ? 0.38 : 0.3, th + 0.03 * (hh(j * 13 + k) - 0.5)); if (k === 0 && hh(j * 23) < 0.6) glow(wx, wy, zz + 0.12, far ? 1.3 : 1.0, far ? 1.3 : 1.0, th, '#ff9a34', 0.55); }
      }
    }
    for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (3.4 + 13 * hh(i * 3.1)), z = -31.6 - 1.2 * hh(i * 7.7); palm(V, x, terr(z), z, 2.0 + 1.2 * hh(i), 1.1 + 0.3 * hh(i * 2), i * 5 + 1); }

    // ---- front wall with stepped merlons and towers; reflections of its torches
    const WALL = ['#b98456', '#aa764b', '#c59263', '#9d6c45'];
    V.add(DARKB[1], 0, 0, -31.1, 92, 2.0, 0.6, 0, 0.9);
    face(V, -24, -2.6, 0, 2.05, -30.5, 0.46, 0.3, WALL, 5, (x, y) => (y < 0.35 ? 0.7 : 1)); face(V, 2.6, 24, 0, 2.05, -30.5, 0.46, 0.3, WALL, 6, (x, y) => (y < 0.35 ? 0.7 : 1));
    for (let x = -24; x < 24; x += 0.62) if (Math.abs(x) > 2.6) { V.add(WALL[2], x, 2.05, -30.65, 0.44, 0.22, 0.34); V.add(WALL[0], x, 2.27, -30.65, 0.2, 0.18, 0.34); }
    for (let x = -24; x < 24; x += 0.3) if (Math.abs(x) > 2.6) V.add('#2f62c8', x, 1.62, -30.47, 0.27, 0.13, 0.06, 0, 1.5);
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
      const x = s * (4.3 + k * 3.25), th = thAt(x, -31, k);
      face(V, x - 0.65, x + 0.65, 0, 3.0, -29.95, 0.4, 0.3, WALL, 40 + k * s, (a, y) => (y < 0.35 ? 0.75 : 1.08)); V.add(WALL[1], x, 0, -30.6, 1.28, 2.98, 0.8, 0, 0.9);
      V.add(WALL[2], x, 3.0, -30.2, 1.5, 0.14, 1.0); for (let q = -2; q <= 2; q += 2) { V.add(WALL[2], x + q * 0.28, 3.14, -29.85, 0.3, 0.22, 0.3); V.add(WALL[0], x + q * 0.28, 3.36, -29.85, 0.14, 0.16, 0.3); }
      win(x, 2.35, -29.9, 0.16, 0.3, th); glow(x, 2.35, -29.75, 0.9, 1.0, th, '#ff9a34', 0.6); refl(x, th, '#ffae44', 0.2, 6 + 3 * hh(k + s), 0.8);
      const tx = x + s * 1.62; win(tx, 0.9, -30.44, 0.11, 0.2, thAt(tx, -31)); glow(tx, 0.9, -30.3, 0.9, 0.9, thAt(tx, -31), '#ff8a2a', 0.6); refl(tx, thAt(tx, -31), '#ff9a3a', 0.12, 4 + 3 * hh(k * 3 + s), 0.55);
    }
    V.done();

    // ---------------------------------------------------------------- floodlit monuments: self-lit blocks whose brightness follows the lights (each group its own th)
    const DIM = [0.052, 0.068, 0.145], mono = (th) => ({ K: kit(grp, null), th });
    // ---- the blue gate
    const gate = mono(0.34), Gk = gate.K;
    const BLUE = ['#1f58c8', '#2664d6', '#1a4cb4', '#2a6ee0', '#2158c0'], GOLD = ['#ffcf55', '#f4bc40', '#ffdc72'];
    const up = (y, h) => 1.12 - 0.5 * clamp(y / h) + 0.18 * Math.exp(-y * 3);                       // torch light from below
    const BEAST = [['.......##', '##....###', '.########', '.#######.', '.##..##..', '.#...#...'], ['##.......', '.#....##.', '.#######.', '.########', '..##...#.', '..#....#.']];
    const beast = (cx, y, z, p, flip, br) => BEAST[p].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') Gk.add(pick(GOLD, hh(i * 3 + j * 7 + cx)), cx + (i - 4) * 0.118 * (flip ? -1 : 1), y + (5 - j) * 0.108, z, 0.116, 0.106, 0.09, 0, br); });
    const gold = (x0, x1, y, z, br = 1) => { for (let a = x0; a < x1 - 0.05; a += 0.19) Gk.add(pick(GOLD, hh(a * 7 + y)), a + 0.095, y, z, 0.17, 0.11, 0.1, 0, br); };
    const merlons = (x0, x1, y, z, pal) => { for (let a = x0 + 0.17; a < x1; a += 0.48) { Gk.add(pick(pal, hh(a)), a, y, z, 0.34, 0.2, 0.34, 0, 0.85); Gk.add(pick(pal, hh(a * 3)), a, y + 0.2, z, 0.18, 0.18, 0.34, 0, 0.8); Gk.add(GOLD[0], a, y + 0.38, z, 0.11, 0.07, 0.34, 0, 0.9); } };
    for (const s of [-1, 1]) {
      const x0 = s * 1.78 - 0.82, x1 = s * 1.78 + 0.82, H = 4.6;
      face(Gk, x0, x1, 0, H, -29.0, 0.27, 0.19, BLUE, 60 + s, (x, y) => up(y, H)); Gk.add(BLUE[2], s * 1.78, 0, -29.9, 1.6, H - 0.02, 1.2, 0, 0.45);
      gold(x0, x1, 0.28, -28.94); gold(x0, x1, H - 0.34, -28.94, 0.95); gold(x0, x1, H - 0.1, -28.94, 0.85);
      [0.72, 1.86, 3.0].forEach((y, r) => beast(s * 1.78, y, -28.93, r % 2, s > 0, up(y, H) + 0.15));
      Gk.add(BLUE[3], s * 1.78, H, -29.35, 1.82, 0.16, 0.95, 0, 0.75); merlons(x0 - 0.08, x1 + 0.08, H + 0.16, -29.05, BLUE);
      for (const y of [1.55, 2.7]) Gk.add('#0c1f55', s * 0.99, y, -29.0, 0.05, 0.62, 0.05);
      win(s * 1.78, 4.0, -28.95, 0.2, 0.22, 0.36); glow(s * 1.78, 4.0, -28.8, 1.1, 1.0, 0.36, '#ffb048', 0.6);
      glow(s * 2.9, 0.8, -28.7, 1.6, 1.8, 0.34, '#ff9030', 0.85); win(s * 2.9, 0.62, -28.8, 0.16, 0.3, 0.34);
    }
    {
      const H = 3.6, ow = 0.56;
      face(Gk, -0.96, -ow, 0, 2.0, -29.5, 0.24, 0.19, BLUE, 71, (x, y) => up(y, H)); face(Gk, ow, 0.96, 0, 2.0, -29.5, 0.24, 0.19, BLUE, 72, (x, y) => up(y, H));
      [[2.0, 2.19, 0.4], [2.19, 2.38, 0.24]].forEach(([a, b, o]) => { face(Gk, -0.96, -o, a, b, -29.5, 0.24, 0.19, BLUE, 73, (x, y) => up(y, H)); face(Gk, o, 0.96, a, b, -29.5, 0.24, 0.19, BLUE, 74, (x, y) => up(y, H)); });
      face(Gk, -0.96, 0.96, 2.38, H, -29.5, 0.24, 0.19, BLUE, 75, (x, y) => up(y, H));
      for (const [x, y] of [[-0.62, 0.2], [-0.62, 0.55], [-0.62, 0.9], [-0.62, 1.25], [-0.62, 1.6], [-0.62, 1.95], [-0.47, 2.19], [-0.3, 2.38], [-0.1, 2.42], [0.1, 2.42], [0.3, 2.38], [0.47, 2.19], [0.62, 1.95], [0.62, 1.6], [0.62, 1.25], [0.62, 0.9], [0.62, 0.55], [0.62, 0.2]]) Gk.add(pick(GOLD, hh(x * 9 + y)), x, y - 0.1, -29.44, 0.13, 0.22, 0.1, 0, 1.05);
      beast(-0.44, 2.66, -29.44, 0, false, 1); beast(0.44, 2.66, -29.44, 0, true, 1); gold(-0.96, 0.96, H - 0.22, -29.44);
      merlons(-0.98, 0.98, H, -29.65, BLUE);
      // the passage behind the arch: warm light
      for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const x = -0.5 + i * 0.2, y = j * 0.19; win(x, y + 0.095, -30.05, 0.2, 0.19, 0.33, pick(['#ffb648', '#ffa63a', '#ffc25c'], hh(i * 3 + j))); }
      for (const [x, y] of [[-0.3, 0], [0.26, 0]]) { Gk.add('#3a2038', x, y, -29.95, 0.2, 0.34, 0.08, 0, 0.6); Gk.add('#3a2038', x, y + 0.34, -29.95, 0.14, 0.15, 0.08, 0, 0.6); }
      glow(0, 0.9, -29.35, 2.2, 2.4, 0.33, '#ffa03a', 0.55); refl(0, 0.33, '#ffb040', 0.7, 12, 1);
      for (const s of [-1, 1]) { refl(s * 1.78, 0.34, '#3a78ff', 1.1, 10, 0.75); refl(s * 2.9, 0.34, '#ff9a34', 0.3, 9, 1); }
    }
    gate.K.done();

    // ---- palace (brightest, last to go dark) on its stepped platform, behind the gate
    const pal = mono(0.07), P = pal.K, PX = 1.2, PZ = -38.5;
    const SAND = ['#eebc6c', '#e2ac5c', '#f6c87a', '#d6a256'], lit = (y0, h) => (x, y) => 1.04 - 0.46 * clamp((y - y0) / h);
    const crown = (x0, x1, y, z) => { for (let a = x0 + 0.16; a < x1; a += 0.42) { P.add(pick(SAND, hh(a)), a, y, z, 0.29, 0.18, 0.28, 0, 0.95); P.add(pick(SAND, hh(a * 3)), a, y + 0.18, z, 0.15, 0.15, 0.28, 0, 0.9); } };
    const block = (x0, x1, y0, y1, z, sd) => { face(P, x0, x1, y0, y1, z, 0.4, 0.26, SAND, sd, lit(y0, y1 - y0)); P.add('#8a6038', (x0 + x1) / 2, y0, z - 1.0, x1 - x0 - 0.06, y1 - y0 - 0.02, 1.5, 0, 0.5); for (let a = x0; a < x1 - 0.05; a += 0.22) P.add('#2f62cc', a + 0.11, y1 - 0.34, z + 0.03, 0.19, 0.16, 0.06, 0, 1.1); for (let a = x0; a < x1 - 0.05; a += 0.44) P.add('#ffd25c', a + 0.22, y1 - 0.16, z + 0.04, 0.3, 0.08, 0.06); P.add(SAND[2], (x0 + x1) / 2, y1, z - 0.85, x1 - x0 + 0.14, 0.12, 1.9, 0, 0.8); crown(x0, x1, y1 + 0.12, z + 0.02); };
    face(P, PX - 4.1, PX + 4.1, 0.2, 2.7, PZ + 1.2, 0.5, 0.3, ['#c08e58', '#b4844e', '#cc9a62'], 90, lit(0.2, 2.5)); P.add('#6e4c30', PX, 0.2, PZ + 0.1, 8.1, 2.48, 1.9, 0, 0.6); for (let a = -3.9; a <= 3.9; a += 0.78) P.add('#d4a368', PX + a, 0.2, PZ + 1.24, 0.24, 2.3, 0.14, 0, 0.95);
    for (const s of [-1, 1]) block(PX + s * 2.95 - 0.85, PX + s * 2.95 + 0.85, 2.7, 5.5, PZ + 0.5, 100 + s);
    block(PX - 2.1, PX + 2.1, 2.7, 4.9, PZ, 103); block(PX - 1.25, PX + 1.25, 5.02, 6.7, PZ - 0.5, 104); block(PX - 0.6, PX + 0.6, 6.82, 7.6, PZ - 0.9, 105);
    const arch = (x, y, z, w, h, th, hex) => { win(x, y + h / 2, z, w, h, th, hex); win(x, y + h + 0.045, z, w * 0.62, 0.09, th, hex); P.add(SAND[2], x, y - 0.07, z + 0.02, w + 0.14, 0.07, 0.12, 0, 1.1); };
    for (let i = -4; i <= 4; i++) arch(PX + i * 0.44, 3.35, PZ + 0.04, 0.24, 0.66, 0.04 + 0.004 * Math.abs(i), '#ffd674');
    for (const s of [-1, 1]) for (const dx of [-0.38, 0.38]) { arch(PX + s * 2.95 + dx, 3.3, PZ + 0.54, 0.24, 0.5, 0.07, '#ffc85c'); arch(PX + s * 2.95 + dx, 4.3, PZ + 0.54, 0.2, 0.34, 0.07, '#ffd278'); }
    for (const dx of [-0.7, 0, 0.7]) arch(PX + dx, 5.4, PZ - 0.46, 0.26, 0.56, 0.035, '#ffe08c'); arch(PX, 7.0, PZ - 0.86, 0.32, 0.32, 0.03, '#ffe9a8');
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = PX + s * (0.85 + k * 1.25); win(x, 2.98, PZ + 1.22, 0.14, 0.22, 0.06, '#ffc050'); glow(x, 3.0, PZ + 1.35, 0.8, 0.9, 0.06, '#ff9a34', 0.8); }
    glow(PX, 4.1, PZ + 0.5, 5.6, 2.9, 0.06, '#ffa83c', 0.2); glow(PX, 6.0, PZ, 3.6, 3.2, 0.05, '#ffbc50', 0.2); glow(PX, 4.8, PZ - 2.6, 13, 7.5, 0.05, '#ff9c3c', 0.3);
    refl(PX + 2.9, 0.07, '#ffb648', 0.55, 12, 0.9); refl(PX - 2.9, 0.07, '#ffb648', 0.5, 11, 0.8); refl(PX + 4.0, 0.1, '#ffc060', 0.25, 9, 0.7);
    pal.K.done();

    // ---- the stepped ziggurat with its stairs, terrace lamps and blue shrine on top
    const zig = mono(0.42), Z = zig.K, ZX = -5.1, ZB = 3.0, ZT = ['#d89c62', '#cc9058', '#e4aa6e', '#c0844e'];
    let y = ZB, zf = -48;
    face(Z, ZX - 6.2, ZX + 6.2, 0.2, ZB, -47.2, 0.5, 0.3, ['#b07f50', '#a47448', '#bc8b5a'], 199, (x, yy) => 1.0 - 0.45 * clamp(yy / ZB)); Z.add('#5c4030', ZX, 0.2, -48.6, 12.3, ZB - 0.21, 2.6, 0, 0.5);
    [[11.4, 2.3], [9.5, 1.85], [7.8, 1.6], [6.2, 1.4], [4.7, 1.25], [3.3, 1.1]].forEach(([w, h], i) => {
      face(Z, ZX - w / 2, ZX + w / 2, y, y + h, zf, 0.46, 0.3, ZT, 200 + i, (x, yy) => (1.05 - 0.6 * Math.pow(clamp((yy - y) / h), 0.7)) * (1 - 0.018 * i)); Z.add('#6c4a34', ZX, y, zf - 1.2, w - 0.08, h - 0.01, 1.9, 0, 0.55);
      for (let a = -w / 2 + 0.42; a < w / 2 - 0.2; a += 0.84) Z.add('#8c5c3a', ZX + a, y + 0.06, zf + 0.04, 0.26, h - 0.3, 0.07, 0, 0.62);                       // buttress niches
      Z.add('#ffd9a0', ZX, y + h - 0.02, zf - 0.06, w + 0.16, 0.13, 0.32, 0, 0.92); Z.add('#6c4a34', ZX, y + h, zf - 0.6, w, 0.08, 1.2, 0, 0.5);        // bright ledge
      const n = Math.max(2, Math.round(w / 1.5)); for (let k = 0; k <= n; k++) { const x = ZX - w / 2 + 0.3 + k * (w - 0.6) / n; if (i < 3 && Math.abs(x - ZX) < 1.3) continue; const th = 0.4 + 0.1 * Math.abs(k / n - 0.5) * 2; win(x, y + h + 0.24, zf + 0.02, 0.15, 0.22, th, '#ffd062'); glow(x, y + h + 0.24, zf + 0.15, 0.95, 0.95, th, '#ff9a30', 0.75); }
      y += h; zf -= 0.62;
    });
    // central stair up the front, to the third terrace
    { const top = ZB + 5.75, low = 1.0, n = 30; for (let k = 0; k < n; k++) { const u = k / n, yy = low + u * (top - low), z = -45.3 - u * 3.7; Z.add('#f0c488', ZX, yy, z, 1.5, (top - low) / n + 0.01, 0.45, 0, 1.0 - 0.3 * u); Z.add('#8a5e3e', ZX, low - 0.4, z - 0.2, 1.46, yy - low + 0.4, 0.3, 0, 0.55); for (const s of [-1, 1]) Z.add('#c8905a', ZX + s * 0.93, yy, z, 0.3, 0.36, 0.42, 0, 0.95 - 0.25 * u); if (k % 5 === 2) for (const s of [-1, 1]) { win(ZX + s * 0.93, yy + 0.52, z, 0.14, 0.2, 0.42, '#ffcc5c'); glow(ZX + s * 0.93, yy + 0.52, z + 0.2, 0.9, 0.9, 0.42, '#ff962c', 0.7); } } }
    { const h = 1.5, w = 2.1; face(Z, ZX - w / 2, ZX + w / 2, y, y + h, zf, 0.26, 0.19, BLUE, 220, (x, yy) => 1.2 - 0.4 * clamp((yy - y) / h)); Z.add(BLUE[2], ZX, y, zf - 0.8, w - 0.06, h - 0.01, 1.3, 0, 0.5); for (let a = -w / 2 + 0.1; a < w / 2; a += 0.21) Z.add('#ffd25c', ZX + a, y + h - 0.18, zf + 0.04, 0.18, 0.11, 0.07); Z.add('#ffdc80', ZX, y + h, zf - 0.6, w + 0.2, 0.14, 1.5); for (let a = -w / 2 + 0.16; a < w / 2; a += 0.45) { Z.add(BLUE[1], ZX + a, y + h + 0.14, zf - 0.05, 0.28, 0.2, 0.28); Z.add('#ffd25c', ZX + a, y + h + 0.34, zf - 0.05, 0.13, 0.1, 0.28); }
      win(ZX, y + 0.5, zf + 0.04, 0.46, 0.86, 0.43, '#ffdc84'); for (const s of [-1, 1]) win(ZX + s * 0.68, y + 0.62, zf + 0.04, 0.18, 0.34, 0.44, '#ffd062'); glow(ZX, y + 0.7, zf + 0.4, 3.6, 3.0, 0.43, '#ffb044', 0.55); }
    for (const [x, yy, z] of [[ZX - 3.6, 2.2, -46.8], [ZX + 3.6, 2.2, -46.8]]) glow(x, yy, z, 4.2, 3.4, 0.45, '#ff9434', 0.34);
    glow(ZX, 7, -55, 17, 13, 0.4, '#e88a50', 0.26);
    zig.K.done();

    // ---- hanging gardens beside the palace
    const gar = mono(0.3), H = gar.K, HX = 7.9;
    let gy = 0.5, gz = -36.5;
    [[5.0, 1.4], [3.9, 1.2], [2.8, 1.05], [1.8, 0.9]].forEach(([w, h], i) => {
      face(H, HX - w / 2, HX + w / 2, gy, gy + h, gz, 0.4, 0.28, ['#d6a26c', '#c89460', '#e0ae78'], 300 + i, (x, yy) => 1.05 - 0.55 * clamp((yy - gy) / h)); H.add('#5c4230', HX, gy, gz - 1.0, w - 0.06, h - 0.01, 1.5, 0, 0.5);
      for (let a = -w / 2 + 0.55; a < w / 2 - 0.3; a += 0.8) { win(HX + a, gy + h * 0.38, gz + 0.04, 0.26, h * 0.52, 0.3 + 0.03 * i, '#ffbc50'); glow(HX + a, gy + h * 0.38, gz + 0.2, 0.8, 0.9, 0.3, '#ff9a34', 0.45); }
      for (let a = -w / 2, k = 0; a < w / 2; a += 0.2, k++) { const q = hh(i * 31 + k); H.add(pick(LEAF, q), HX + a, gy + h - 0.02, gz + 0.02, 0.24, 0.14 + 0.2 * hh(k * 3 + i), 0.3, q, 0.82); if (q < 0.45) for (let v = 1; v < 2 + q * 9; v++) H.add(pick(LEAF, hh(k + v)), HX + a, gy + h - 0.14 * v, gz + 0.09, 0.14, 0.15, 0.08, 0, 0.7 - 0.06 * v); if (q > 0.93) H.add('#e05070', HX + a, gy + h + 0.14, gz + 0.1, 0.11, 0.11, 0.11); }
      for (let k = 0; k < 4 - i; k++) palm(H, HX - w / 2 + (k + 0.5) * w / (4 - i), gy + h, gz - 0.45, 0.8 + 0.4 * hh(i * 5 + k), 0.75, i * 11 + k);
      gy += h; gz -= 0.55;
    });
    palm(H, HX, gy, gz, 1.2, 0.9, 340); refl(HX, 0.3, '#ffb044', 0.6, 9, 0.6);
    gar.K.done();
    const MONO = [gate, pal, zig, gar];

    // ---- reed boats with a lantern each: life on the water (their lamps are city lights too)
    const boats = kit(grp, CR);
    for (const [x, z, s, dir, th] of [[-2.7, -21.5, 1.15, 1, 0.8], [3.1, -18.8, 1.0, -1, 0.72], [-4.9, -26, 0.9, -1, 0.9], [5.6, -24.5, 0.95, 1, 0.88], [1.5, -15.9, 0.75, 1, 0.66]]) {
      for (let i = -4; i <= 4; i++) { const e = Math.abs(i) / 4; boats.add(pick(['#c8a058', '#b88e4a', '#d8b068'], hh(i + x)), x + i * 0.2 * s, 0.06 + 0.2 * e * e * s, z, 0.205 * s, (0.2 - 0.07 * e) * s, (0.55 - 0.34 * e) * s); }
      boats.add('#6a4a2c', x, 0.24 * s, z, 1.1 * s, 0.05, 0.34 * s); boats.add('#6a4a2c', x + dir * 0.5 * s, 0.25 * s, z, 0.05, 0.62 * s, 0.05); boats.add('#d8b068', x - dir * 0.2 * s, 0.28 * s, z, 0.3 * s, 0.2 * s, 0.26 * s);
      const lx = x + dir * 0.5 * s; win(lx, 0.95 * s, z, 0.17 * s, 0.22 * s, th, '#ffd068'); glow(lx, 0.95 * s, z + 0.1, 1.3 * s, 1.3 * s, th, '#ff9a34', 0.8); refl(lx, th, '#ffae44', 0.24, 5, 0.7);
    }
    boats.done();

    // ---------------------------------------------------------------- the river: water, broken reflections, moon path
    {
      const t = canvasTex(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#2c3f78'], [0.2, '#1b2c60'], [0.65, '#101c46'], [1, '#0a1232']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(92, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, G + 0.05, -23.5); grp.add(m);
    }
    const rip = [], moonPath = [];
    REF.forEach((r, k) => { const n = Math.round(r.len / 0.33); for (let i = 0; i < n; i++) { const u = i / n, j = hh(k * 17 + i * 3.7); rip.push({ x: r.x + (hh(k + i * 9.1) - 0.5) * r.w * 0.5, z: r.z0 + u * Math.min(r.len, -15.6 - r.z0), w: r.w * (0.45 + 0.9 * j) * (1 - 0.35 * u), m: r.k * (1 - 0.75 * u) * (0.55 + 0.7 * hh(i * 5 + k)), th: r.th, hex: r.hex, sd: j * 6.28 }); } });
    for (let i = 0; i < 90; i++) { const u = hh(i * 2.9), z = -29 + 11.6 * u; moonPath.push({ x: 0.098 * (30 + 12 * (1 - u)) + 2.6 + (hh(i * 7.3) - 0.5) * (0.6 + 1.6 * u), z, w: 0.12 + 0.5 * hh(i * 4.1), m: 0.3 + 0.5 * hh(i * 5.7), sd: i }); }
    for (let i = 0; i < 130; i++) moonPath.push({ x: -10 + 20 * hh(i * 8.3), z: -29 + 11.6 * hh(i * 6.1), w: 0.2 + 0.55 * hh(i * 1.7), m: 0.09 + 0.1 * hh(i), sd: i * 2.3 });
    const inst = (geom, mat, n, order) => { const im = new THREE.InstancedMesh(geom, mat, Math.max(1, n)); im.frustumCulled = false; im.renderOrder = order; grp.add(im); return im; };
    const flatGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const water = () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const rm = inst(flatGeo, water(), rip.length, 1), mm = inst(flatGeo, water(), moonPath.length, 1);
    for (let i = 0; i < moonPath.length; i++) mm.setColorAt(i, _c.set('#b8ccff').multiplyScalar(moonPath[i].m));

    // ---------------------------------------------------------------- near slope down to the river, the crest, the camp side
    const PROF = [[-17.2, -0.25], [-16.6, 0.15], [-12, 1.0], [-8, 2.2], [-4, 3.6], [0, 5.4], [4, 7.8], [7, 7.0], [11, 5.9], [13, 5.3], [18, 4.5], [34, 4.0]];
    const base = (z) => { if (z <= PROF[0][0]) return PROF[0][1]; for (let i = 1; i < PROF.length; i++) if (z <= PROF[i][0]) return lerp(PROF[i - 1][1], PROF[i][1], (z - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0])); return PROF.at(-1)[1]; };
    const hgt = (x, z) => { const side = ss(1.2, 6, Math.abs(x)), far = ss(-16, -11, z); return Math.round((base(z) + far * (0.35 * Math.sin(x * 0.55 + z * 0.22) + 0.22 * Math.sin(x * 1.3 - z * 0.7) + 0.35 * side)) / 0.08) * 0.08; };
    const HR = rig([0.075, 0.1, 0.24], [0.1, 0.13, 0.28]);
    for (const [x, z, th] of [[-2.6, 5.2, 0.08], [2.2, 5.6, 0.12], [0, 7.2, 0.3], [-3.4, 8.2, 0.42], [3.2, 8.6, 0.46], [-1.2, 10.4, 0.66], [2.0, 11, 0.74], [-4, 12, 0.82], [0.4, 12.6, 0.9]]) HR.lamp(x, hgt(x, z) + 0.6, z, 3.4, [1.15, 0.52, 0.17], th);
    const B = kit(grp, HR);
    const LAND = ['#8c8a58', '#7c7c4c', '#9a9462', '#948058', '#857450'], DRY = ['#b39c6c', '#a68e60', '#bda878'];
    const tile = (x, z, s) => { const j = hh(x * 3.1 + z * 1.7), n = Math.sin(x * 0.9 + Math.sin(z * 0.7)) + Math.sin(z * 0.8 + x * 0.4), h = hgt(x, z) + 0.05 * (j - 0.5); B.add(n > 0.6 ? pick(DRY, j) : pick(LAND, j), x, h - 1.3, z, s, 1.3, s, 0, 0.66 + 0.26 * hh(j * 41)); };
    for (let z = -16.8; z < 2; z += 0.4) for (let x = -9; x < 9; x += 0.4) tile(x, z, 0.402);
    for (let z = 2; z < 16; z += 0.3) for (let x = -7.2; x < 7.2; x += 0.3) tile(x, z, 0.302);
    for (let z = -16.8; z < 30; z += 0.9) for (let x = -30; x < 30; x += 0.9) if (!(z < 16 && x > (z < 2 ? -9.4 : -7.6) && x < (z < 2 ? 8.7 : 6.9))) tile(x, z, 0.91);
    // bushes, rocks, grass tufts and reeds; palms that frame the city view
    for (let i = 0; i < 150; i++) { const z = -15.5 + 16 * hh(i * 2.17), x = (hh(i * 3.9) - 0.5) * 16, y = hgt(x, z) - 0.05, s = 0.45 + 0.55 * hh(i * 7); for (let k = 0; k < 4; k++) B.add(pick(['#4f7a40', '#43703a', '#5e8a48'], hh(i + k * 3)), x + 0.5 * s * (hh(i + k) - 0.5), y + 0.12 * s * k * hh(i * 3 + k), z + 0.4 * s * (hh(i * 5 + k) - 0.5), 0.34 * s, 0.28 * s, 0.34 * s, hh(k + i)); }
    for (let i = 0; i < 22; i++) { const z = -15 + 15 * hh(i * 4.7 + 1), x = (hh(i * 6.3 + 2) - 0.5) * 13, y = hgt(x, z) - 0.1, s = 0.3 + 0.5 * hh(i * 9); B.add(pick(['#8c7a68', '#7c6c5c', '#9a8874'], hh(i)), x, y, z, 0.6 * s, 0.45 * s, 0.5 * s, hh(i * 2) * 3); B.add('#9a8874', x + 0.3 * s, y, z + 0.16 * s, 0.3 * s, 0.26 * s, 0.3 * s, hh(i * 3) * 3); }
    for (let i = 0; i < 520; i++) { const z = i < 130 ? -16.9 + 1.2 * hh(i * 1.9) : -15 + 16 * hh(i * 1.9), x = (hh(i * 2.7 + 5) - 0.5) * 17, y = hgt(x, z), reed = i < 130; for (let k = 0; k < 3; k++) B.add(reed ? '#8aa45a' : pick(['#a8a466', '#8c9458'], hh(i + k)), x + (k - 1) * 0.07, y - 0.02, z + 0.05 * (hh(i + k) - 0.5), 0.035, (reed ? 0.5 : 0.16) * (0.6 + hh(i * 5 + k)), 0.035, 0, 1.1, (k - 1) * 0.2); }
    for (let i = 0; i < 240; i++) { const z = -15.5 + 15 * hh(i * 3.3 + 2), x = (hh(i * 4.9 + 7) - 0.5) * 11; B.add(pick(['#f4eee0', '#e8a0b0', '#f0d880'], hh(i * 2)), x, hgt(x, z) + 0.06, z, 0.065, 0.065, 0.065, 0, 1.15); }
    for (let k = 0; k < 34; k++) { const z = -16 + k * 0.45, x = 0.55 * Math.sin(k * 0.23) - 0.1; for (let i = 0; i < 3; i++) B.add(pick(['#a8865a', '#9a7a50', '#b49466'], hh(k + i * 7)), x + (i - 1) * 0.24 + 0.05 * hh(k * i), hgt(x + (i - 1) * 0.24, z) - 0.02, z, 0.22, 0.09, 0.34, 0, 0.85); }
    for (const [z, side] of [[-5.6, 1], [-8.4, -1], [-11.2, 1], [-13.6, -1], [-15.8, 1]]) { const x = 0.55 * Math.sin((z + 16) / 0.45 * 0.23) - 0.1 + side * 0.62, y = hgt(x, z), th = 0.84; B.add('#6a4a2c', x, y - 0.05, z, 0.07, 0.55, 0.07); B.add('#6a4a2c', x, y + 0.69, z, 0.2, 0.05, 0.2); win(x, y + 0.6, z + 0.03, 0.13, 0.17, th, '#ffd068'); glow(x, y + 0.6, z + 0.12, 0.9, 0.9, th, '#ff9a34', 0.8); HR.lamp(x, y + 0.7, z + 0.15, 1.8, [0.75, 0.36, 0.12], th); HR.L.at(-1).path = true; }
    for (const [x, z, h, s, sd] of [[-1.75, -5.6, 1.2, 0.68, 3], [1.85, -6.4, 1.35, 0.72, 12], [-2.25, -9.8, 1.5, 0.85, 8], [2.35, -10.8, 1.7, 0.9, 21], [-2.7, -12.4, 1.8, 1.0, 61], [3.0, -13.2, 1.7, 0.95, 77], [-0.95, -14.6, 1.0, 0.7, 84], [-5.4, -13, 2.4, 1.1, 30], [5.6, -14.5, 2.2, 1.1, 41], [-1.9, -15.4, 1.5, 0.85, 52]]) palm(B, x, hgt(x, z) - 0.1, z, h, s, sd);

    // ---- the camp: fires and tents over the crest. th = value of `camp` at which each comes on: the crest first, then toward the lens
    const thC = (z, sd) => clamp(0.04 + 0.86 * (z - 3.4) / 9.6 + 0.1 * (hh(sd) - 0.5), 0.02, 0.95);
    const FIRE = [], TENT = [], DOOR = [];
    const taken = [];
    for (let i = 0; i < 2400; i++) {
      const u = hh(i * 2.39 + 0.17), z = 3.5 + 11 * u, x = (hh(i * 5.71 + 0.31) - 0.5) * 2 * (z < 16 ? 7 : 10), tent = hh(i * 8.9) < 0.56, r = tent ? 0.56 : 0.42;
      if (Math.abs(x) < (z < 8 ? 0.6 : 0.2) && tent) continue; if (taken.some((q) => Math.hypot(q[0] - x, (q[1] - z) * 0.9) < r + q[2])) continue;
      taken.push([x, z, r]); const y = hgt(x, z);
      if (tent) TENT.push({ x, z, y, sd: i, s: 0.82 + 0.3 * hh(i * 4.3), th: thC(z, i * 3.3) }); else FIRE.push({ x, z, y, i, s: 0.75 + 0.4 * hh(i * 4.3), th: thC(z, i * 7.7) });
    }
    for (const q of FIRE) { for (let k = 0; k < 6; k++) { const a = k * 1.047; B.add('#8a745c', q.x + 0.15 * q.s * Math.sin(a), q.y - 0.02, q.z + 0.15 * q.s * Math.cos(a), 0.09, 0.08, 0.09, a); } B.add('#3c2a20', q.x, q.y, q.z, 0.3, 0.05, 0.06, 0.6); B.add('#3c2a20', q.x, q.y, q.z, 0.3, 0.05, 0.06, -0.7); }
    const CL = [['#e8d0a0', '#d4b884'], ['#b85a46', '#e0c49a'], ['#9a7e68', '#b09880'], ['#dcc290', '#a85040'], ['#c8b694', '#6c7ea0']];
    for (const q of TENT) {
      const [a, b] = pick(CL, hh(q.sd * 1.9)), n = 7, W = 0.95 * q.s, H1 = 0.1 * q.s, ry = (hh(q.sd) - 0.5) * 0.7, c = Math.cos(ry), s = Math.sin(ry), y0 = q.y - 0.04;
      const at = (dx, dz) => [q.x + dx * c + dz * s, q.z - dx * s + dz * c];
      for (let j = 0; j < n; j++) { const w = W * (1 - j / n) + 0.05; for (let k = 0; k < 4; k++) { const [x, z] = at(0, (k - 1.5) * 0.19 * q.s); B.add(k % 2 ? a : b, x, y0 + j * H1, z, w, H1 + 0.008, 0.192 * q.s, ry, (0.95 + 0.25 * (j / n)) * (0.92 + 0.14 * hh(j + k * 3 + q.sd))); } }
      { const [x, z] = at(0, 0.39 * q.s); B.add('#1c1210', x, y0, z, 0.2 * q.s, 0.34 * q.s, 0.02, ry); B.add('#7a5838', x, y0 + n * H1, z, 0.035, 0.14, 0.035, ry); }
      const [dx, dz] = at(0, 0.41 * q.s); DOOR.push({ x: dx, z: dz, y: y0, s: q.s, ry, th: q.th, sd: q.sd });
    }
    B.done();
    const PART = [[0, 0, 0.2, 0.12, '#ff6a18'], [-0.025, 0.09, 0.14, 0.13, '#ff9a2c'], [0.022, 0.2, 0.085, 0.12, '#ffc850'], [0, 0.04, 0.09, 0.12, '#fff0b0']];
    const fm = inst(geo, new THREE.MeshBasicMaterial({ fog: false }), FIRE.length * 4, 0), fg = inst(pg, addMat(), FIRE.length * 2, 2), ff = inst(flatGeo, addMat(), FIRE.length, 1);
    const dm = inst(geo, new THREE.MeshBasicMaterial({ fog: false }), DOOR.length * 2, 0), dg = inst(pg, addMat(), DOOR.length, 2);
    FIRE.forEach((q, i) => { PART.forEach((p, k) => fm.setColorAt(i * 4 + k, _c.set(p[4]).multiplyScalar(1.25))); fg.setColorAt(i * 2, _c.set('#ff9a34').multiplyScalar(0.95)); fg.setColorAt(i * 2 + 1, _c.set('#ff6c20').multiplyScalar(0.2)); ff.setColorAt(i, _c.set('#ff7c24').multiplyScalar(0.34)); });

    // ---- windows and glows
    const wm = inst(geo, new THREE.MeshBasicMaterial({ fog: false }), WIN.length, 0), gm = inst(pg, addMat(), GLW.length, 2);
    WIN.forEach((q, i) => { wm.setMatrixAt(i, _M.compose(_p.set(q.x, G + q.y, q.z), _q.identity(), _s.set(q.w, q.h, 0.06))); q.on = new THREE.Color(q.hex).multiplyScalar(1.15); });
    GLW.forEach((q, i) => { gm.setMatrixAt(i, _M.compose(_p.set(q.x, G + q.y, q.z), _q.identity(), _s.set(q.sx, q.sy, 1))); q.on = new THREE.Color(q.hex).multiplyScalar(q.k); });
    const OFF = new THREE.Color('#0a0d22');

    // ---------------------------------------------------------------- per frame
    return { frame(k2, n, M, t) {
      const lights = clamp(M.lights ?? 1), camp = clamp(M.camp ?? 0), on = (th) => ss(th - 0.025, th + 0.015, lights * 1.015);
      CR.set((l) => on(l.th)); for (const m of MONO) { const k = on(m.th); m.K.mesh.material.color.setRGB(lerp(DIM[0], 1, k), lerp(DIM[1], 1, k), lerp(DIM[2], 1, k)); }
      for (let i = 0; i < WIN.length; i++) { const q = WIN[i], k = on(q.th) * (0.93 + 0.07 * Math.sin(t * 3.1 + i * 2.7)); wm.setColorAt(i, _c.copy(OFF).lerp(q.on, k)); } wm.instanceColor.needsUpdate = true;
      for (let i = 0; i < GLW.length; i++) { const q = GLW[i]; gm.setColorAt(i, _c.copy(q.on).multiplyScalar(on(q.th) * (0.92 + 0.08 * Math.sin(t * 5.3 + i * 1.7) * Math.sin(t * 2.1 + i)))); } gm.instanceColor.needsUpdate = true;
      rip.forEach((q, i) => { const k = on(q.th), w = q.w * (0.75 + 0.35 * Math.sin(t * 2.2 + q.sd * 3 + q.z * 4)); rm.setMatrixAt(i, _M.compose(_p.set(q.x + 0.09 * Math.sin(t * 1.4 + q.z * 3.1 + q.sd), G + 0.08, q.z), _q.identity(), _s.set(w, 1, 0.13))); rm.setColorAt(i, _c.set(q.hex).multiplyScalar(q.m * k)); }); rm.instanceMatrix.needsUpdate = true; rm.instanceColor.needsUpdate = true;
      moonPath.forEach((q, i) => mm.setMatrixAt(i, _M.compose(_p.set(q.x + 0.14 * Math.sin(t * 0.8 + q.sd), G + 0.07, q.z), _q.identity(), _s.set(q.w * (0.6 + 0.4 * Math.sin(t * 1.9 + q.sd * 2.3)), 1, 0.09)))); mm.instanceMatrix.needsUpdate = true;
      twinkle.forEach(([a, b, i]) => { const k = 0.75 + 0.25 * Math.sin(t * 2.3 + i * 1.9); a.material.opacity = 0.9 * k; b.material.opacity = k; });
      clouds.forEach(([c, x], i) => { c.position.x = x + 0.25 * t * (i % 2 ? 1 : -1); });
      HR.set((l) => (l.path ? on(l.th) : ss(l.th - 0.05, l.th + 0.08, camp)) * (0.92 + 0.08 * Math.sin(t * 6 + l.i * 2) * Math.sin(t * 2.3 + l.i)));
      const grow = (th) => { const a = clamp((camp - th) / 0.05); return a <= 0 ? 0 : a < 1 ? a * (1 + 0.8 * (1 - a)) : 1; };
      FIRE.forEach((q, i) => {
        const k = grow(q.th), w = 1 + 0.14 * Math.sin(t * 6.3 + i * 2.1) * Math.sin(t * 2.3 + i), s = Math.max(1e-4, k * q.s);
        PART.forEach(([dx, y, b, h], j) => { _M.makeScale(b * s, h * s * w, b * s); _M.setPosition(q.x + dx * s + 0.012 * Math.sin(t * 8 + i + j), G + q.y + 0.03 + (y + h / 2) * s * w, q.z); fm.setMatrixAt(i * 4 + j, _M); });
        [[0.8, 0.2], [2.1, 0.34]].forEach(([b, z], j) => { _M.makeScale(b * s * w, b * s * w, 1); _M.setPosition(q.x, G + q.y + 0.2 + 0.08 * j, q.z + z); fg.setMatrixAt(i * 2 + j, _M); });
        _M.makeScale(1.7 * s * w, 1, 1.5 * s * w); _M.setPosition(q.x, G + q.y + 0.1, q.z); ff.setMatrixAt(i, _M);
      });
      DOOR.forEach((q, i) => {
        const k = grow(q.th), s = Math.max(1e-4, Math.min(1, k) * q.s);
        [[0.17, 0.29, 0.09], [0.08, 0.07, 0.33]].forEach(([w, h, y], j) => { dm.setMatrixAt(i * 2 + j, _M.compose(_p.set(q.x, G + q.y + (j ? y : h / 2) * q.s, q.z), _q.setFromEuler(_e.set(0, q.ry, 0)), _s.set(w * s, h * s, 0.025))); dm.setColorAt(i * 2 + j, _c.set(j ? '#ffd478' : '#ffb04a')); });
        dg.setMatrixAt(i, _M.compose(_p.set(q.x, G + q.y + 0.2 * q.s, q.z + 0.08), _q.identity(), _s.set(1.1 * s, 0.95 * s, 1))); dg.setColorAt(i, _c.set('#ff9a34').multiplyScalar(0.7));
      });
      for (const m of [fm, fg, ff, dm, dg]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = camp > 0.001; }
    } };
  }
  return { makeBabylonNight };
}
