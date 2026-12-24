// @reel nobody-went-home
// set-bostonstreet.js: a snowy Boston street, winter 1863 (ROOMS.bostonStreet / spot `bostonStreet`). Brick row houses, gas lamps, snow banks, a parked sleigh, bare trees,
// a white wooden steeple church in the axis, the hall door (right), the telegraph office (left). Nothing modern, no electric light. Proof: reels/_nwh_street_proof.
//
// USE (perf):  export const SET = 'fjallbacka', SPOT = 'bostonStreet';
//   import { STREET, streetMood } from '../../../library/assets/voxel-chibi/set-bostonstreet.js';
//   export const cam = () => STREET.cams.est | line | dawn;      export const mood = (f) => streetMood('streetNight', { dawn: k });
// Use streetMood, not moodMix (it drops the keys): night and dawn also turn the sky, the grade and the card light.
// KEYS (0..1, all may be animated): night 0 blue evening .. 1 deep night (most house windows out, stars, moon)
//   dawn 0..1  sky pink-gold, stars and moon fade, the sun disc rises behind the steeple (behind the church to about 0.5, full halo at 1), street lamps go out
//   shadows 0|1  soft contact shadows under the seven path marks (use 1 when cards stand on them)
//   church 0..1  the tall church windows glow gold, people sway inside      snow 0..1 falling snow      snowT seconds of the snow / flame / sway clock (default shot-local f / 30)
// PLACES (ground points, chibi metres, y -0.8, az 0 looks toward -z)
//   path[0..6]: the line of messengers, path[0] is the big man nearest the lens, path[6] is at the telegraph office door; the hall door is behind path[0] to the right.
// Pure function of (mood, clock). Imports nothing, touches no browser global at top level.
export const GROUND = -0.8;
const G = GROUND;

export const STREET = {
  path: [[0.2, G, 1.45], [-0.1, G, 0.65], [-0.4, G, -0.2], [-0.68, G, -1.05], [-0.96, G, -1.9], [-1.24, G, -2.7], [-1.52, G, -3.45]],
  door: [1.9, G, -2.85], doorYaw: -34, office: [-1.92, G, -4.1], sign: [-1.9, G + 1.98, -3.98], church: [0, G, -14], sleigh: [1.15, G, -4.5],
  cams: {
    est: { pos: [-0.3, G + 2.0, 6.4], look: [0.1, G + 1.95, -8], fov: 52, roll: 0 },
    line: { pos: [-0.6, G + 1.24, 4.85], look: [-0.29, G + 0.25, -4], fov: 56, roll: 0 },
    dawn: { pos: [0, G + 1.0, -5.0], look: [0, G + 2.25, -13.4], fov: 62, roll: 0 },
  },
};
export const STREET_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-20, 20], room: 'bostonStreet' };
const GRADE = { sat: 1.08, exposure: 1.0, vig: 0.28, hour: 23.5, fjExposure: 1.0 };
export const STREET_MOODS = {
  streetEve:   { ...GRADE, gain: '#eef2ff', lift: '#05070f', fjGain: '#f4f5ff', card: [0.9, 0.9, 1.0], night: 0, dawn: 0, church: 0.7, snow: 0.7 },
  streetNight: { ...GRADE, gain: '#dfe6ff', lift: '#04060f', fjGain: '#e8edff', card: [0.7, 0.76, 1.02], night: 1, dawn: 0, church: 1, snow: 0.5 },
  streetDawn:  { ...GRADE, gain: '#fff0e4', lift: '#0a0608', fjGain: '#fff1e6', card: [1.05, 0.92, 0.88], night: 0, dawn: 1, church: 1, snow: 0.25 },
};
const c01 = (v) => Math.min(1, Math.max(0, v ?? 0)), mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hex = (a) => '#' + a.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
/** a mood with its keys, grade and card light following night and dawn: streetMood('streetNight', { dawn: k }) */
export function streetMood(name = 'streetEve', keys = {}) {
  const m = { ...STREET_MOODS[name], ...keys }, n = c01(m.night), d = c01(m.dawn);
  if (!keys.card) m.card = mix3(mix3([0.9, 0.9, 1.0], [0.7, 0.76, 1.02], n), [1.05, 0.92, 0.88], d);
  if (!keys.fjGain) m.fjGain = hex(mix3(mix3([244, 245, 255], [232, 237, 255], n), [255, 241, 230], d));
  return m;
}

export function bostonStreetSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  // ---- virtual light rig (after set-amiens.js): ambient + one sky key + lamps in stage space + depth haze
  function rig() {
    const V3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), L = [], u = { uAmb: { value: V3() }, uKey: { value: V3() }, uKd: { value: V3([0, 1, 0]) }, uL: { value: [] }, uC: { value: [] }, uFogC: { value: new THREE.Color() }, uFogR: { value: V3([20, 75, 0.7]) } };
    return { u, L,
      lamp(x, y, z, r, c, id) { L.push({ c, id, i: L.length }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(V3(c)); },
      set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l.id)); } };
  }
  function litMaterial(R) {
    const n = R.L.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, R.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vDep;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(instanceMatrix) * normal;').replace('#include <project_vertex>', '#include <project_vertex>\n vDep = -mvPosition.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vDep; uniform vec3 uAmb, uKey, uKd, uFogC, uFogR; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.8 + 0.34 * N.y + 0.14 * N.z) + uKey * max(0., dot(N, uKd));
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.3 + 0.7 * max(0., dot(N, d / r))); }
 diffuseColor.rgb = mix(diffuseColor.rgb * li, uFogC, uFogR.z * smoothstep(uFogR.x, uFogR.y, vDep));`);
    };
    m.customProgramCacheKey = () => `bstreet${n}`; return m;
  }
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry | [rx, ry, rz], mul). x z centre, y0 bottom above the ground. R null = self-lit */
  function kit(grp, R) {
    const A = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
    return { A, mesh: null,
      add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m]); },
      put(i, a, dx = 0, dy = 0, dz = 0) { const r = a[7]; e.set(...(Array.isArray(r) ? r : [0, r, 0])); this.mesh.setMatrixAt(i, M.compose(p.set(a[1] + dx, a[2] + dy, a[3] + dz), q.setFromEuler(e), s.set(a[4], a[5], a[6]))); },
      done(gain = 1) { this.mesh = new THREE.InstancedMesh(geo, R ? litMaterial(R) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false }), A.length);
        A.forEach((a, i) => { this.put(i, a); this.mesh.setColorAt(i, _c.set(a[0]).multiplyScalar(a[8])); }); this.mesh.frustumCulled = false; grp.add(this.mesh); return this; } };
  }
  /** wall frame: origin (ox, oz), turned ry (0 faces +z), mirror s. put(K, tone, u, y0, out, wu, h, wo, mul); put.at(u, out) -> [x, z] */
  function face(ox, oz, ry = 0, s = 1) {
    const c = Math.cos(ry), n = Math.sin(ry), at = (u, o) => [ox + s * u * c + o * n, oz - s * u * n + o * c];
    const put = (K, t, u, y0, o, wu, h, wo, m = 1) => { const [x, z] = at(u, o); K.add(t, x, y0, z, wu, h, wo, ry, m); }; put.at = at; put.ry = ry; return put;
  }
  /** coursed wall with holes [u0, u1, y0, y1] */
  function wall(K, put, u0, u1, y0, y1, { holes = [], pal, bw = 0.22, bh = 0.11, dep = 0.16, jit = 0.022, sd = 0, m = 1, mortar = null } = {}) {
    const n = Math.max(1, Math.round((y1 - y0) / bh)), b = (y1 - y0) / n;
    for (const H of holes) if (!H[4]) put(K, mortar ?? pal[0], (H[0] + H[1]) / 2, H[2] - 0.06, -dep - 0.005, H[1] - H[0] + 0.14, H[3] - H[2] + 0.12, 0.02, m * 0.9);   // closes the course steps round a hole (H[4] = really open)
    for (let r = 0; r < n; r++) {
      const y = y0 + r * b, yc = y + b / 2; let segs = [[u0, u1]];
      for (const H of holes) { if (!(yc > H[2] && yc < H[3])) continue; segs = segs.flatMap(([s, e]) => [[s, Math.min(e, H[0])], [Math.max(s, H[1]), e]].filter(([x, z]) => z - x > 0.012)); }
      for (const [s, e] of segs) {
        if (mortar) put(K, mortar, (s + e) / 2, y, -dep + 0.02, e - s, b, 0.02, m);
        for (let a = s - (r % 2) * bw * 0.5, i = 0; a < e - 0.012; a += bw, i++) { const s0 = Math.max(a, s), s1 = Math.min(a + bw, e); if (s1 - s0 < 0.015) continue; const q = hh(sd + r * 7.31 + i * 3.17);
          put(K, pick(pal, hh(sd * 1.7 + r * 3.9 + i * 11.3)), (s0 + s1) / 2, y, -dep / 2 + jit * (q - 0.5), s1 - s0 - 0.008, b - 0.008, dep, m * (0.93 + 0.14 * q)); }
      }
    }
  }
  const SNOW = ['#eef3fb', '#e6edf8', '#f6f9fd', '#e0e9f5'], SNOWP = ['#d6e0f2', '#ccd8ee', '#dbe4f4'], BRICK = ['#9a4f3c', '#8a4535', '#a85a43', '#7e3f31', '#94503f'], BRICK2 = ['#8a5a44', '#7c4f3d', '#96664e', '#70473a'], BRICK3 = ['#a4664a', '#955b43', '#b07253', '#86513d'];
  const STONE = ['#c9bfae', '#bdb3a2', '#d4cbbb', '#afa696'], WHITE = ['#f2efe6', '#e8e4da', '#faf8f1', '#dedbd2'], TRIM = ['#e7dcc2', '#dbd0b5'], WOOD = ['#6e4a32', '#5f3f2a', '#7a5439', '#523624'], IRON = ['#2c2c36', '#23232c', '#35353f'], SLATE = ['#4a5068', '#3f4560', '#565c74'], GREEN = ['#2f4a3c', '#284034', '#385545'], RED = ['#8c2f2a', '#7a2824', '#9d3a32'], GOLD = '#d9ad4c';
  const snowRun = (K, put, u0, u1, y, o, d, h = 0.07, sd = 0, st = 0.16) => { for (let a = u0, i = 0; a < u1 - 0.01; a += st, i++) { const w = Math.min(st, u1 - a); put(K, pick(SNOW, hh(i * 3.3 + sd)), a + w / 2, y, o + 0.018 * (hh(i * 5.1 + sd) - 0.5), w + 0.004, h * (0.65 + 0.7 * hh(i * 7.7 + sd)), d * (0.94 + 0.12 * hh(i * 2.3 + sd))); } };
  const icicles = (K, put, u0, u1, y, o, sd = 0, st = 0.11, len = 0.13) => { for (let a = u0, i = 0; a < u1; a += st * (0.6 + 0.8 * hh(i * 3.1 + sd)), i++) { const L = len * (0.25 + hh(i * 7.9 + sd)); put(K, '#cfe2f5', a, y - L * 0.6, o, 0.024, L * 0.6, 0.024); put(K, '#bcd5ee', a, y - L, o, 0.012, L * 0.42, 0.012); } };
  const flick = (t, s) => 0.93 + 0.07 * Math.sin(t * 7.1 + s * 2.1) * Math.sin(t * 3.3 + s);

  function makeBostonStreet(grp) {
    const T = tools(grp), R = rig(), S = STREET;
    const radial = T.canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.6], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const glows = [], keep = (m, o, id) => { grp.add(m); glows.push({ m, o, id }); return m; };
    const spr = (color, x, y, z, w, h, o, id) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color, opacity: o, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = 3; return keep(m, o, id); };
    const flat = (color, x, y, z, w, d, o, id, add = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial, color, opacity: o, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.set(x, G + y, z); m.renderOrder = add ? 2 : 1; return keep(m, o, id); };
    // ---- lamps of the light rig (all before any kit is built: the shader needs the count)
    const LAMPS = [[-2.1, 0.7, 'lamp'], [1.68, -0.55, 'lamp'], [-1.6, -9.0, 'lamp'], [1.9, -10.2, 'lamp'], [-1.9, 3.6, 'lamp']];
    for (const [x, z] of LAMPS) R.lamp(x, 1.75, z + 0.1, 3.3, [1.35, 0.7, 0.26], 'lamp');
    R.lamp(1.62, 1.0, -2.45, 3.0, [1.9, 0.95, 0.34], 'hall'); R.lamp(-1.5, 0.95, -3.55, 2.1, [1.25, 0.66, 0.24], 'office'); R.lamp(-1.68, 2.3, -3.6, 1.1, [1.0, 0.7, 0.4], 'office');
    R.lamp(-1.35, 1.1, -13.2, 2.4, [1.5, 0.85, 0.3], 'church'); R.lamp(1.35, 1.1, -13.2, 2.4, [1.5, 0.85, 0.3], 'church'); R.lamp(0, 3.0, -9.6, 7.0, [0.3, 0.33, 0.45], 'front'); R.lamp(-2.3, 1.2, 2.0, 2.4, [0.8, 0.4, 0.16], 'lit'); R.lamp(2.3, 1.2, 0.8, 2.4, [0.8, 0.4, 0.16], 'lit');

    const V = kit(grp, R), WA = kit(grp, null), WB = kit(grp, null), WH = kit(grp, null), WC = kit(grp, null), LF = kit(grp, null);   // lit blocks; evening windows; late windows; hall + office; church glass; lamp glass
    const PANE = ['#f2a04c', '#ea9240', '#f8ae5c', '#ffbe70'];
    /** a sash window in a wall: glazing into kit K, stone lintel and sill with snow, mullions, optional shutters */
    const win = (put, u0, u1, y0, y1, K, { sd = 0, shut = null, glow = 0 } = {}) => {
      const w = u1 - u0, h = y1 - y0, uc = (u0 + u1) / 2;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) put(K, pick(PANE, hh(i * 3 + j * 5 + sd)), u0 + (i + 0.5) * w / 3, y0 + j * h / 4, -0.11, w / 3, h / 4, 0.02, 1 - 0.3 * Math.hypot(i - 1, (j - 1.5) / 2) * 0.8);
      for (const k of [-1, 1]) put(V, WHITE[0], uc + k * (w / 2 - 0.012), y0, -0.07, 0.026, h, 0.04); put(V, WHITE[1], uc, y0, -0.085, 0.022, h, 0.025); for (const q of [0.33, 0.66]) put(V, WHITE[1], uc, y0 + h * q - 0.011, -0.085, w, 0.022, 0.025);
      put(V, STONE[2], uc, y1, 0.02, w + 0.12, 0.09, 0.09); put(V, STONE[0], uc, y0 - 0.06, 0.04, w + 0.12, 0.06, 0.13); snowRun(V, put, u0 - 0.06, u1 + 0.06, y0, 0.06, 0.09, 0.06, sd, 0.1); snowRun(V, put, u0 - 0.06, u1 + 0.06, y1 + 0.09, 0.03, 0.09, 0.045, sd + 3, 0.12);
      if (shut) for (const k of [-1, 1]) for (let i = 0; i < 6; i++) put(V, shut[i % 3], uc + k * (w / 2 + 0.085), y0 + i * h / 6, 0.035, 0.13, h / 6 - 0.012, 0.028);
      if (glow) { const [gx, gz] = put.at(uc, 0.07); spr('#ff9c44', gx, (y0 + y1) / 2, gz, w * 2.4, h * 1.9, glow, K === WA ? 'winA' : 'winB'); }
    };
    /** a row house u0..u0+W: brick front, door with steps, windows, cornice, snowy roof, chimney */
    const house = (put, u0, W, H, pal, sd) => {
      const u1 = u0 + W, du = u0 + (sd % 2 ? 0.45 : W - 0.45), dh = 1.3, others = [u0 + W * 0.2, u0 + W * 0.5, u0 + W * 0.8];
      const low = others.filter((u) => Math.abs(u - du) > 0.48), holes = [[du - 0.29, du + 0.29, 0, dh + 0.14], ...low.map((u) => [u - 0.2, u + 0.2, 0.55, 1.22]), ...others.map((u) => [u - 0.2, u + 0.2, 1.72, 2.42])];
      wall(V, put, u0, u1, 0.2, H, { holes, pal, sd, mortar: '#b9a797' }); wall(V, put, u0, u1, 0, 0.2, { pal: STONE, bw: 0.34, bh: 0.1, sd: sd + 1, dep: 0.2 });
      low.forEach((u, i) => { const lit = hh(sd + i * 3.1); win(put, u - 0.2, u + 0.2, 0.55, 1.22, lit < 0.7 ? WA : WB, { sd: sd + i, shut: sd % 3 === 0 ? GREEN : null, glow: 0.2 }); });
      others.forEach((u, i) => win(put, u - 0.2, u + 0.2, 1.72, 2.42, hh(sd * 2 + i * 5.3) < 0.55 ? WA : WB, { sd: sd + 7 + i, shut: sd % 3 === 1 ? GREEN : null, glow: i === sd % 3 ? 0.18 : 0 }));
      // door: panelled leaf, fanlight, stone frame and steps
      const DC = sd % 2 ? GREEN : RED; for (let i = 0; i < 4; i++) put(V, DC[i % 3], du - 0.18 + i * 0.12, 0.2, -0.1, 0.112, dh - 0.34, 0.04); for (const y of [0.34, 0.78]) for (const k of [-1, 1]) put(V, DC[2], du + k * 0.11, y, -0.072, 0.15, 0.3, 0.02, 1.2); put(V, GOLD, du + 0.17, 0.72, -0.05, 0.035, 0.035, 0.035);
      for (let i = 0; i < 4; i++) put(WB, PANE[i], du - 0.165 + i * 0.11, dh - 0.12, -0.1, 0.11, 0.14, 0.02, 0.85); put(V, WHITE[0], du, dh - 0.14, -0.07, 0.46, 0.03, 0.04);
      for (const k of [-1, 1]) put(V, STONE[2], du + k * 0.27, 0.2, 0.01, 0.09, dh - 0.08, 0.1); put(V, STONE[0], du, dh + 0.12, 0.04, 0.7, 0.1, 0.14); snowRun(V, put, du - 0.36, du + 0.36, dh + 0.22, 0.05, 0.14, 0.07, sd + 5, 0.12);
      for (let i = 0; i < 2; i++) { put(V, STONE[i], du, i * 0.1, 0.24 - i * 0.12, 0.66, 0.1, 0.16); snowRun(V, put, du - 0.33, du - 0.17, (i + 1) * 0.1, 0.24 - i * 0.12, 0.14, 0.05, sd + i); snowRun(V, put, du + 0.17, du + 0.33, (i + 1) * 0.1, 0.24 - i * 0.12, 0.14, 0.05, sd + i + 2); }
      // cornice, roof, chimney
      for (let a = u0, i = 0; a < u1 - 0.02; a += 0.14, i++) { put(V, TRIM[i % 2], a + 0.07, H, 0.02, 0.135, 0.08, 0.14); if (i % 2) put(V, TRIM[1], a + 0.07, H - 0.07, 0.01, 0.07, 0.07, 0.09); }
      snowRun(V, put, u0, u1, H + 0.08, 0.06, 0.2, 0.12, sd + 11); icicles(V, put, u0, u1, H, 0.1, sd);
      for (let r = 0; r < 4; r++) for (let a = u0, i = 0; a < u1 - 0.01; i++) { const w = Math.min(u1 - a, 0.2 + 0.12 * hh(i * 3 + r * 5 + sd)), sn = hh(i * 7 + r + sd) > 0.12; put(V, sn ? pick(SNOW, hh(i * 7 + r * 3 + sd)) : pick(SLATE, hh(i)), a + w / 2, H + 0.08 + r * 0.13, -0.1 - r * 0.19, w + 0.002, 0.14, 0.24); a += w; }
      const cu = u0 + (sd % 2 ? W - 0.3 : 0.3); for (let j = 0; j < 6; j++) put(V, pick(BRICK2, hh(j + sd)), cu, H + 0.3 + j * 0.11, -0.4, 0.3, 0.104, 0.26); put(V, STONE[1], cu, H + 0.96, -0.4, 0.36, 0.06, 0.32); put(V, SNOW[2], cu, H + 1.02, -0.4, 0.32, 0.08, 0.28);
      // the gable end that shows toward the lens or down the street
      for (const e of [u0 + 0.05, u1 - 0.05]) for (let y = 0; y < H; y += 0.22) for (let k = 0; k < 4; k++) put(V, pick(pal, hh(sd + y * 9 + k)), e, y, -0.2 - k * 0.22, 0.1, 0.214, 0.214, 0.82);
    };
    const PALS = [BRICK, BRICK2, BRICK3], L = face(-2.92, 6.6, Math.PI / 2), Rr = face(2.92, 6.6, -Math.PI / 2, -1);
    // left row: from the lens back to the office, then past the office up to the church square
    { let u = 0; [[2.3, 3.0, 1], [2.6, 2.75, 4], [2.4, 3.2, 2], [2.7, 2.9, 3]].forEach(([w, h, sd], i) => { house(L, u, w, h, PALS[i % 3], sd); u += w + 0.02; }); }
    { const f = face(-3.05, -6.1, Math.PI / 2); house(f, 0, 2.3, 2.8, BRICK3, 5); house(f, 2.32, 2.3, 3.1, BRICK, 6); }
    // right row: up to the hall, then past it
    { let u = 0; [[2.4, 2.8, 8], [2.5, 3.15, 9], [2.6, 2.9, 10]].forEach(([w, h, sd], i) => { house(Rr, u, w, h, PALS[(i + 1) % 3], sd); u += w + 0.02; }); }
    wall(V, Rr, 7.58, 8.8, 0, 2.6, { pal: BRICK2, sd: 11, mortar: '#b9a797' }); snowRun(V, Rr, 7.58, 8.8, 2.6, -0.06, 0.22, 0.12, 11);
    { const f = face(3.1, -4.6, -Math.PI / 2, -1); house(f, 0, 2.2, 2.85, BRICK2, 12); house(f, 2.22, 2.2, 3.1, BRICK3, 13); house(f, 4.44, 2.2, 2.8, BRICK, 14); }

    // ---- the hall entrance (right front): pale stone front, columns, pediment, three steps, a tall open door full of warm light
    const hf = face(S.door[0], S.door[2], S.doorYaw * Math.PI / 180), HS = ['#d9cdb4', '#cfc2a8', '#e3d8c0', '#c4b79d'], DH = 1.86, sill = 0.18;
    wall(V, hf, -0.82, 2.0, 0, 3.15, { pal: HS, bw: 0.34, bh: 0.17, sd: 30, mortar: '#8f8672', holes: [[-0.5, 0.5, 0, DH, true], [-0.36, 0.36, 2.3, 2.95], [0.95, 1.45, 0.7, 1.75], [0.95, 1.45, 2.3, 2.95]] });
    for (let y = 0; y < 3.15; y += 0.21) for (let k = 0; k < 8; k++) hf(V, pick(HS, hh(y * 7 + k)), -0.8, y, -0.22 - k * 0.22, 0.14, 0.205, 0.214, 0.85);   // flank seen down the street
    win(hf, -0.36, 0.36, 2.3, 2.95, WH, { sd: 31, glow: 0.3 }); win(hf, 0.95, 1.45, 0.7, 1.75, WH, { sd: 32, glow: 0.25 }); win(hf, 0.95, 1.45, 2.3, 2.95, WH, { sd: 33, glow: 0.2 });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) hf(WH, pick(['#f2a648', '#e99a3e', '#ffb65c'], hh(i * 3 + j * 5)), -0.5 + (i + 0.5) / 6, sill + j * (DH - sill) / 10, -0.5, 1 / 6 + 0.002, (DH - sill) / 10 + 0.002, 0.02, 1.08 - 0.45 * Math.hypot((i - 2.5) / 3.4, (j - 3.5) / 8));
    for (const e of [-1, 1]) for (let j = 0; j < 10; j++) hf(WH, '#b06a2e', e * 0.49, sill + j * 0.168, -0.28, 0.02, 0.166, 0.42, 0.85);
    hf(WH, '#c98a44', 0, sill - 0.02, -0.28, 1.0, 0.025, 0.44, 0.8); hf(WH, '#6e3f1e', 0, DH - 0.02, -0.28, 1.0, 0.03, 0.44);
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { hf(V, WOOD[(i + 1) % 3], k * (0.46 - 0.028 * i), sill + 0.02, -0.1 - i * 0.17, 0.05 + 0.02 * i, DH - sill - 0.08, 0.16, 1.15); hf(V, GOLD, k * 0.42, 0.95, -0.14, 0.03, 0.06, 0.04); }   // leaves folded back into the porch
    for (const k of [-1, 1]) { const u = k * 0.64; hf(V, STONE[3], u, 0, 0.12, 0.24, 0.3, 0.24); for (let j = 0; j < 9; j++) hf(V, WHITE[j % 3], u, 0.3 + j * 0.18, 0.12, 0.15, 0.176, 0.15); hf(V, WHITE[2], u, 1.92, 0.12, 0.23, 0.09, 0.23); }
    for (let i = 0; i < 12; i++) hf(V, TRIM[i % 2], -0.77 + i * 0.14, 2.01, 0.14, 0.136, 0.13, 0.28); for (let r = 0; r < 4; r++) { const q = 0.82 * (1 - r / 4.3); hf(V, TRIM[r % 2], 0, 2.14 + r * 0.055, 0.08, q * 2, 0.055, 0.14); for (const k of [-1, 1]) hf(V, SNOW[r], k * (q - 0.09), 2.19 + r * 0.055, 0.13, 0.22, 0.05, 0.24); }
    for (let i = 0; i < 3; i++) { const o = 0.52 - i * 0.17, y = i * 0.06; hf(V, STONE[i % 4], 0, y, o, 1.1 - i * 0.04, 0.062, 0.19, 1.05); for (const k of [-1, 1]) snowRun(V, hf, k * 0.54 - 0.09, k * 0.54 + 0.09, y + 0.062, o, 0.16, 0.05, i + k, 0.09); }
    for (let y = 3.15, r = 0; r < 3; r++, y += 0.1) { for (let i = 0; i < 16; i++) hf(V, TRIM[(i + r) % 2], -0.82 + (i + 0.5) * 2.82 / 16, y, 0.02 + 0.04 * r, 2.82 / 16 - 0.006, 0.096, 0.2); }
    snowRun(V, hf, -0.86, 2.04, 3.45, 0.1, 0.34, 0.14, 35); icicles(V, hf, -0.8, 2.0, 3.15, 0.16, 36);
    { const [gx, gz] = hf.at(0, 0.02), [fx, fz] = hf.at(0, 0.95); spr('#ffa046', gx, 1.0, gz, 1.8, 2.5, 0.36, 'hall'); flat('#ffa850', fx, 0.19, fz, 2.3, 1.9, 0.5, 'hall'); }
    for (const k of [-1, 1]) { const [x, z] = hf.at(k * 0.84, 0.16); V.add(IRON[0], x, 1.34, z, 0.04, 0.2, 0.04); V.add(IRON[1], x, 1.52, z, 0.13, 0.03, 0.13); LF.add('#ffd48a', x, 1.55, z, 0.08, 0.12, 0.08); V.add(IRON[0], x, 1.67, z, 0.14, 0.05, 0.14); spr('#ffa445', x, 1.6, z + 0.08, 0.7, 0.75, 0.55, 'hall'); }

    // ---- the telegraph office (left): a small plank shop standing out into the street, lit window, door, the sign, a lantern over it
    const of = face(S.office[0], S.office[2], 0.14), OFF = ['#7d8a80', '#727f76', '#87948a', '#69756e'];
    wall(V, of, -0.78, 0.78, 0, 2.3, { pal: OFF, bw: 0.6, bh: 0.11, sd: 40, mortar: '#48524c', holes: [[-0.7, -0.18, 0, 1.36], [-0.04, 0.68, 0.5, 1.38]] });
    for (const e of [-0.78, 0.78]) { for (let y = 0; y < 2.3; y += 0.11) for (let k = 0; k < 6; k++) of(V, pick(OFF, hh(y * 9 + k + e)), e, y, -0.2 - k * 0.28, 0.1, 0.105, 0.275, 0.86); of(V, WHITE[0], e, 0, 0.02, 0.09, 2.34, 0.1); }
    for (let i = 0; i < 4; i++) of(V, WOOD[i], -0.66 + i * 0.133, 0.06, -0.09, 0.127, 1.3, 0.04, 1.1); for (const y of [0.22, 0.74]) of(V, WOOD[3], -0.46, y, -0.06, 0.46, 0.06, 0.02); of(V, GOLD, -0.27, 0.68, -0.05, 0.035, 0.05, 0.035); for (const u of [-0.74, -0.18]) of(V, WHITE[0], u, 0, 0, 0.06, 1.42, 0.09); of(V, WHITE[1], -0.46, 1.36, 0, 0.62, 0.07, 0.11);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) of(WH, pick(PANE, hh(i * 3 + j * 5 + 9)), -0.04 + (i + 0.5) * 0.19, 0.5 + j * 0.22, -0.13, 0.19, 0.22, 0.02, 1.02 - 0.22 * Math.hypot((i - 1.5) / 2, (j - 1.5) / 2));
    for (const u of [-0.04, 0.15, 0.34, 0.53, 0.72]) of(V, WHITE[0], u, 0.5, -0.09, 0.024, 0.88, 0.04); for (const y of [0.5, 0.93, 1.36]) of(V, WHITE[0], 0.34, y, -0.09, 0.78, 0.026, 0.04);
    of(V, WOOD[2], 0.34, 0.5, -0.11, 0.5, 0.11, 0.03, 0.5); of(V, IRON[1], 0.2, 0.61, -0.11, 0.1, 0.05, 0.03); of(V, IRON[1], 0.45, 0.61, -0.11, 0.05, 0.12, 0.03);   // the desk and the key, dark against the lamp
    of(V, STONE[2], 0.34, 0.43, 0.05, 0.92, 0.07, 0.16); snowRun(V, of, -0.1, 0.8, 0.5, 0.07, 0.1, 0.07, 41, 0.11);
    for (let i = 0; i < 13; i++) of(V, TRIM[i % 2], -0.845 + (i + 0.5) * 0.13, 2.3, 0.04, 0.127, 0.09, 0.2);
    snowRun(V, of, -0.85, 0.85, 2.39, 0.06, 0.26, 0.13, 42); icicles(V, of, -0.82, 0.82, 2.31, 0.13, 43);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) of(V, pick(SNOW, hh(i * 3 + r * 7)), -0.78 + (i + 0.5) * 0.195, 2.4 + r * 0.1, -0.2 - r * 0.35, 0.197, 0.11, 0.4);
    { const [gx, gz] = of.at(0.34, 0.05), [fx, fz] = of.at(0.2, 0.55); spr('#ff9c44', gx, 0.94, gz, 1.5, 1.5, 0.3, 'office'); flat('#ffa850', fx, 0.19, fz, 1.4, 1.1, 0.35, 'office'); }
    const signM = new THREE.MeshBasicMaterial({ fog: false, map: T.canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#1d1a17'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b66a'; c.lineWidth = 12; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#fbefd0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 176px Georgia, "Times New Roman", serif'; const tw = c.measureText('TELEGRAPH').width, k = Math.min(1, (w - 84) / tw); c.save(); c.translate(w / 2, h / 2 + 8); c.scale(k, 1); c.fillText('TELEGRAPH', 0, 0); c.restore(); }) });
    signM.map.anisotropy = 8;
    { of(V, WOOD[3], 0, 1.74, 0.07, 1.64, 0.47, 0.08); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.425), signM), [x, z] = of.at(0, 0.115); m.position.set(x, G + 1.975, z); m.rotation.y = of.ry; grp.add(m); snowRun(V, of, -0.84, 0.84, 2.21, 0.09, 0.12, 0.06, 44, 0.12);
      of(V, IRON[0], 0, 2.25, 0.2, 0.03, 0.03, 0.2); of(LF, '#ffd48a', 0, 2.18, 0.29, 0.07, 0.07, 0.07); of(V, IRON[1], 0, 2.25, 0.29, 0.12, 0.035, 0.12); const [lx, lz] = of.at(0, 0.34); spr('#ffb058', lx, 2.19, lz, 0.55, 0.5, 0.45, 'office'); }

    // ---- telegraph pole and wires
    const wire = (a, b, sag = 0.12, n = 14) => { let p = a; for (let i = 1; i <= n; i++) { const k = i / n, q = a.map((v, j) => lerp(v, b[j], k) - (j === 1 ? sag * 4 * k * (1 - k) : 0)), d = q.map((v, j) => v - p[j]), len = Math.hypot(...d); V.add(IRON[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.006, (p[2] + q[2]) / 2, len + 0.004, 0.012, 0.012, [0, -Math.atan2(d[2], d[0]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]); p = q; } };
    { const px = -2.82, pz = -3.3; for (let j = 0; j < 18; j++) V.add(WOOD[j % 4], px, j * 0.21, pz, 0.12 - j * 0.0025, 0.212, 0.12 - j * 0.0025); for (const [y, w] of [[3.55, 0.7], [3.28, 0.56]]) { V.add(WOOD[3], px, y, pz, w, 0.06, 0.07); for (const k of [-0.45, -0.2, 0.2, 0.45]) V.add('#5f8f86', px + k * w, y + 0.06, pz, 0.04, 0.07, 0.04); } V.add(SNOW[0], px, 3.78, pz, 0.14, 0.07, 0.14); snowRun(V, face(px, pz), -0.35, 0.35, 3.61, 0, 0.07, 0.035, 45, 0.1);
      wire([px + 0.3, 3.66, pz], [-1.6, 2.55, -4.2], 0.08); wire([px - 0.3, 3.66, pz], [-2.9, 3.5, 4], 0.2); wire([px - 0.1, 3.4, pz], [-2.9, 3.3, -12], 0.25, 22); }

    // ---- the church: white clapboard meeting house in the axis, square tower, belfry, tall spire; arched windows with people inside
    const CF = -13.9, cf = face(0, CF), tf = face(0, CF + 0.5), CW = 2.15, EAVE = 2.55;
    const arch = (put, uc, w, y0, spring, { sd = 0, people = 0, seed = 0 } = {}) => {
      const r = w / 2, n = 12, top = spring + r, cell = (top - y0) / n;
      for (let j = 0; j < n; j++) { const yc = y0 + (j + 0.5) * cell, q = yc < spring ? r : Math.sqrt(Math.max(0, r * r - (yc - spring) ** 2)); if (q < 0.03) continue; for (let i = 0; i < 4; i++) put(WC, pick(['#ffc35c', '#ffbc54', '#ffc966', '#fdb64c'], hh(i * 3 + j * 5 + sd)), uc - q + (i + 0.5) * q / 2, y0 + j * cell, 0.012, q / 2 + 0.002, cell + 0.002, 0.02, 1.08 - 0.25 * Math.abs(i - 1.5) / 1.5 - 0.2 * Math.max(0, (j - 7) / 5)); }
      for (let i = 0; i < 11; i++) { const a = Math.PI * (i + 0.5) / 11; const [x, z] = put.at(uc + Math.cos(a) * (r + 0.04), 0.05); V.add(TRIM[i % 2], x, spring + Math.sin(a) * (r + 0.04) - 0.05, z, 0.11, 0.09, 0.09, [0, 0, a - Math.PI / 2]); }
      for (const k of [-1, 1]) put(V, TRIM[0], uc + k * (r + 0.04), y0, 0.05, 0.085, spring - y0, 0.09);
      put(V, WOOD[1], uc, y0, 0.052, 0.022, top - y0 - 0.01, 0.02); for (let y = y0 + (spring - y0) / 3; y < spring + 0.02; y += (spring - y0) / 3) put(V, WOOD[1], uc, y - 0.01, 0.052, w, 0.022, 0.02);
      put(V, TRIM[1], uc, y0 - 0.07, 0.07, w + 0.2, 0.07, 0.14); snowRun(V, put, uc - r - 0.1, uc + r + 0.1, y0, 0.09, 0.1, 0.06, sd + 2, 0.1); snowRun(V, put, uc - 0.12, uc + 0.12, top + 0.08, 0.05, 0.1, 0.055, sd + 4, 0.08);
      for (let i = 0; i < people; i++) sway.push({ put, u: uc - r + (i + 0.5) * w / people, y: y0 + 0.02, s: (i === 1 ? 1.45 : 1.05) + 0.3 * hh(seed + i * 3), ws: Math.min(1, w / people / 0.23), ph: hh(seed * 7 + i) * 6.28, bonnet: hh(seed + i) < 0.45, lift: people > 1 && i === 1 });
    };
    const sway = [];
    const boards = (put, u0, u1, y0, y1, holes, sd, m = 1) => wall(V, put, u0, u1, y0, y1, { pal: WHITE, bw: 0.7, bh: 0.115, dep: 0.14, jit: 0.02, sd, holes, mortar: '#b9b8b2', m });
    boards(cf, -CW, CW, 0.22, EAVE, [[-1.64, -0.96, 0.6, 2.2], [0.96, 1.64, 0.6, 2.2]], 50);
    for (const k of [-1, 1]) arch(cf, k * 1.3, 0.62, 0.62, 1.88, { sd: 51 + k, people: 3, seed: 52 + k });
    wall(V, cf, -CW - 0.05, CW + 0.05, 0, 0.22, { pal: STONE, bw: 0.36, bh: 0.11, sd: 53, dep: 0.2 });
    for (const k of [-1, 1]) for (let j = 0; j < 12; j++) cf(V, WHITE[2], k * CW, 0.22 + j * 0.195, 0.04, 0.16, 0.19, 0.13);
    // flanks, gable and roof of the body
    for (const k of [-1, 1]) for (let y = 0; y < EAVE; y += 0.15) for (let j = 0; j < 9; j++) V.add(pick(WHITE, hh(y * 7 + j + k)), k * CW, y, CF - 0.3 - j * 0.45, 0.14, 0.144, 0.444, 0, 0.8);
    for (let i = 0; i < 14; i++) V.add(TRIM[i % 2], -CW - 0.1 + (i + 0.5) * (2 * CW + 0.2) / 14, EAVE, CF + 0.04, (2 * CW + 0.2) / 14 - 0.006, 0.12, 0.2);
    for (let r = 0; r < 8; r++) { const q = CW * (1 - r / 8.6), y = EAVE + 0.12 + r * 0.14; boards(cf, -q, q, y, y + 0.14, [], 54 + r); for (const k of [-1, 1]) { V.add(TRIM[r % 2], k * (q + 0.02), y, CF + 0.06, 0.3, 0.09, 0.16); for (let j = 0; j < 8; j++) V.add(pick(SNOW, hh(r * 3 + j + k)), k * (q + 0.02), y + 0.085, CF - 0.05 - j * 0.5, 0.32, 0.075, 0.5, 0, 0.96); } }
    icicles(V, cf, -CW, -0.8, EAVE, 0.14, 55); icicles(V, cf, 0.8, CW, EAVE, 0.14, 56);
    // tower: door, window over it, cornice, clock-less face with a round light, belfry with its bell, spire and finial
    const TW = 0.7;
    boards(tf, -TW, TW, 0.22, 3.75, [[-0.44, 0.44, 0.22, 1.74], [-0.27, 0.27, 2.14, 3.2]], 60, 1.04);
    for (const k of [-1, 1]) { for (let y = 0.22; y < 3.75; y += 0.15) V.add(pick(WHITE, hh(y * 3 + k)), k * TW, y, CF + 0.23, 0.13, 0.144, 0.5, 0, 0.84); for (let j = 0; j < 18; j++) tf(V, WHITE[2], k * TW, 0.22 + j * 0.196, 0.04, 0.13, 0.19, 0.12); }
    wall(V, tf, -TW - 0.05, TW + 0.05, 0, 0.22, { pal: STONE, bw: 0.3, bh: 0.11, sd: 61, dep: 0.2 });
    for (let i = 0; i < 6; i++) tf(V, GREEN[i % 3], -0.35 + i * 0.14, 0.2, -0.05, 0.132, 1.2, 0.05, 1.25); tf(V, IRON[0], 0, 0.2, -0.015, 0.02, 1.2, 0.02); for (const k of [-1, 1]) tf(V, GOLD, k * 0.07, 0.75, 0.0, 0.04, 0.05, 0.03);
    for (let i = 0; i < 4; i++) tf(WC, '#ffc35c', -0.3 + i * 0.2, 1.42, 0.0, 0.2, 0.28, 0.02, 0.95); for (let i = 0; i < 3; i++) tf(V, TRIM[0], -0.2 + i * 0.2, 1.42, 0.04, 0.02, 0.28, 0.02); tf(V, TRIM[1], 0, 1.38, 0.02, 0.86, 0.05, 0.1);
    for (const k of [-1, 1]) tf(V, TRIM[0], k * 0.44, 0.2, 0.05, 0.1, 1.55, 0.12); tf(V, TRIM[1], 0, 1.72, 0.07, 1.08, 0.12, 0.18); snowRun(V, tf, -0.56, 0.56, 1.84, 0.1, 0.18, 0.08, 62, 0.11);
    for (let i = 0; i < 3; i++) { const o = 0.46 - i * 0.15; tf(V, STONE[i], 0, i * 0.066, o, 1.25 - i * 0.14, 0.068, 0.17); for (const k of [-1, 1]) snowRun(V, tf, k * (0.53 - i * 0.07) - 0.08, k * (0.53 - i * 0.07) + 0.08, (i + 1) * 0.066, o, 0.15, 0.045, i + k); }
    arch(tf, 0, 0.5, 2.16, 2.92, { sd: 63, people: 0 });
    const ring = (y, w, h, pal, sd, o = 0) => { for (let i = 0; i < 8; i++) { const a = -w / 2 + (i + 0.5) * w / 8; tf(V, pal[i % 2], a, y, o, w / 8 - 0.004, h, 0.16); for (const k of [-1, 1]) V.add(pal[(i + 1) % 2], k * (w / 2 - 0.07), y, CF + 0.5 + o + 0.08 - w / 8 * (i + 0.5), 0.14, h, w / 8 - 0.004, 0, 0.86); } };
    ring(3.75, 1.66, 0.15, TRIM, 64, 0.06); snowRun(V, tf, -0.85, 0.85, 3.9, 0.12, 0.18, 0.09, 65, 0.11); icicles(V, tf, -0.8, 0.8, 3.75, 0.14, 66, 0.12, 0.11);
    // belfry
    const bf = face(0, CF + 0.34);
    for (const k of [-1, 1]) { for (let j = 0; j < 6; j++) { bf(V, WHITE[j % 3], k * 0.44, 3.94 + j * 0.15, 0.04, 0.17, 0.146, 0.17); V.add(WHITE[(j + 1) % 3], k * 0.44, 3.94 + j * 0.15, CF - 0.4, 0.17, 0.146, 0.17, 0, 0.75); } }
    bf(V, '#2a2632', 0, 3.94, -0.3, 0.74, 0.9, 0.04); for (const [w, h, y] of [[0.34, 0.07, 4.2], [0.26, 0.12, 4.27], [0.2, 0.09, 4.39], [0.11, 0.06, 4.48]]) bf(V, '#b98e3e', 0, y, -0.06, w, h, w, 1.15); bf(V, WOOD[1], 0, 4.54, -0.06, 0.6, 0.07, 0.08); bf(V, IRON[0], 0, 4.14, -0.06, 0.06, 0.07, 0.06);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9; bf(V, TRIM[i % 2], Math.cos(a) * 0.33, 4.5 + Math.sin(a) * 0.27, 0.05, 0.15, 0.1, 0.12); }
    for (let i = 0; i < 8; i++) bf(V, WHITE[i % 3], -0.44 + i * 0.126, 3.94, 0.07, 0.04, 0.17, 0.05); bf(V, TRIM[0], 0, 4.11, 0.07, 1.0, 0.04, 0.07);
    for (const k of [-1, 1]) for (let j = 0; j < 2; j++) bf(V, WHITE[1], k * (0.34 - j * 0.07), 4.62 + j * 0.11, 0.04, 0.15, 0.12, 0.13);
    ring(4.84, 1.18, 0.14, TRIM, 67, -0.08); snowRun(V, bf, -0.6, 0.6, 4.98, 0.06, 0.16, 0.08, 68, 0.1);
    // the spire: shrinking courses of white shingle, a gilt ball and cross
    const SZ = CF + 0.02; for (let j = 0; j < 4; j++) V.add(WHITE[j % 3], 0, 4.98 + j * 0.09, SZ, 0.78 - j * 0.04, 0.088, 0.78 - j * 0.04);
    for (let j = 0; j < 17; j++) { const w = 0.6 * (1 - j / 18) + 0.05; V.add(pick(['#eef0f2', '#dfe3ea', '#f8f8f4'], hh(j * 3.3)), 0, 5.34 + j * 0.105, SZ, w, 0.108, w); if (j % 4 === 3) V.add(TRIM[1], 0, 5.34 + j * 0.105, SZ, w + 0.04, 0.025, w + 0.04); }
    V.add(GOLD, 0, 7.12, SZ, 0.13, 0.13, 0.13, 0, 1.2); V.add(GOLD, 0, 7.25, SZ, 0.055, 0.4, 0.055, 0, 1.3); V.add(GOLD, 0, 7.45, SZ, 0.24, 0.055, 0.055, 0, 1.3);
    flat('#ffb060', -1.3, 0.2, CF + 0.9, 2.2, 1.9, 0.45, 'church'); flat('#ffb060', 1.3, 0.2, CF + 0.9, 2.2, 1.9, 0.45, 'church');
    for (const k of [-1, 1]) spr('#ffae48', k * 1.3, 1.45, CF + 0.3, 1.5, 2.3, 0.3, 'church'); spr('#ffae48', 0, 2.65, CF + 0.8, 1.1, 1.6, 0.22, 'church');
    // the people inside: dark heads and shoulders in front of the glass
    const SW = kit(grp, null);
    for (const q of sway) { const parts = [[0.21, 0.14, 0, 0], [0.16, 0.04, 0.14, 0], [0.08, 0.025, 0.18, 0], [0.1, 0.025, 0.205, 0], [0.14, 0.075, 0.23, 0], [0.1, 0.03, 0.305, 0], ...(q.bonnet ? [[0.17, 0.035, 0.295, 0]] : []), ...(q.lift ? [[0.04, 0.17, 0.14, -0.12], [0.04, 0.17, 0.14, 0.12], [0.045, 0.045, 0.31, -0.135], [0.045, 0.045, 0.31, 0.135]] : [])];
      q.i0 = SW.A.length; parts.forEach(([w, h, y, du]) => q.put(SW, '#4a2620', q.u + du * q.s, q.y + y * q.s, 0.033 + 0.002 * (q.ph % 1), w * q.ws, h * q.s + 0.002, 0.012)); q.n = parts.length; q.ys = parts.map((p) => p[2] + p[1] / 2); }

    // ---- street lamps (gas): iron post, ladder bar, glass lantern with its flame, snow cap, pool on the snow
    for (const [x, z] of LAMPS) { V.add(IRON[2], x, 0, z, 0.2, 0.14, 0.2); V.add(IRON[0], x, 0.14, z, 0.13, 0.14, 0.13); for (let j = 0; j < 9; j++) V.add(IRON[j % 2], x, 0.28 + j * 0.15, z, 0.065, 0.152, 0.065); V.add(IRON[2], x, 1.4, z, 0.34, 0.035, 0.035); V.add(IRON[2], x, 1.62, z, 0.14, 0.035, 0.14);
      LF.add('#ffd184', x, 1.66, z, 0.15, 0.2, 0.15); for (const a of [-1, 1]) for (const b of [-1, 1]) V.add(IRON[0], x + a * 0.085, 1.65, z + b * 0.085, 0.022, 0.22, 0.022); V.add(IRON[0], x, 1.87, z, 0.24, 0.04, 0.24); V.add(IRON[1], x, 1.91, z, 0.15, 0.05, 0.15); V.add(SNOW[0], x, 1.955, z, 0.19, 0.055, 0.19); V.add(IRON[0], x, 2.01, z, 0.04, 0.06, 0.04);
      spr('#ffa445', x, 1.76, z + 0.12, 1.0, 1.05, 0.5, 'lamp'); spr('#ffd9a0', x, 1.76, z + 0.14, 0.32, 0.36, 0.6, 'lamp'); flat('#ffa850', x, 0.21, z + 0.2, 2.0, 2.0, 0.28, 'lamp'); }

    // ---- the parked sleigh (right of the street, past the hall)
    { const [sx, , sz] = S.sleigh, f = face(sx, sz, -0.95);
      for (const o of [-0.3, 0.3]) { for (let i = 0; i < 12; i++) f(V, IRON[2], -0.55 + i * 0.1, 0.1, o, 0.102, 0.035, 0.05, 1.3); for (let i = 1; i <= 6; i++) { const a = i / 6 * 2.4; const [x, z] = f.at(0.62 + Math.sin(a) * 0.17, o); V.add(IRON[2], x, 0.1 + (1 - Math.cos(a)) * 0.17, z, 0.09, 0.035, 0.05, [0, f.ry, a], 1.3); } for (const u of [-0.35, 0.3]) f(V, IRON[1], u, 0.135, o, 0.04, 0.17, 0.04);
          for (let i = 0; i < 9; i++) f(V, RED[i % 3], -0.42 + i * 0.1, 0.3, o * 0.9, 0.098, 0.2 + (i < 2 ? 0.26 - i * 0.08 : 0) + (i > 6 ? (i - 6) * 0.07 : 0), 0.045, 1.1); for (let i = 0; i < 9; i++) f(V, GOLD, -0.42 + i * 0.1, 0.5 + (i < 2 ? 0.26 - i * 0.08 : 0) + (i > 6 ? (i - 6) * 0.07 : 0), o * 0.9, 0.098, 0.025, 0.055); }
      for (let i = 0; i < 9; i++) f(V, WOOD[i % 4], -0.42 + i * 0.1, 0.28, 0, 0.098, 0.04, 0.56); for (let j = 0; j < 5; j++) { f(V, RED[(j + 1) % 3], -0.42, 0.32 + j * 0.07, -0.22 + 0 , 0.05, 0.068, 0.12); f(V, RED[j % 3], -0.42, 0.32 + j * 0.075, 0, 0.05, 0.073, 0.55); }
      f(V, '#3d2a4a', -0.2, 0.32, 0, 0.26, 0.12, 0.5); f(V, '#c9a268', -0.2, 0.44, 0.1, 0.22, 0.05, 0.22); for (let j = 0; j < 4; j++) f(V, RED[j % 3], 0.5, 0.32 + j * 0.08, 0, 0.05, 0.078, 0.56);
      snowRun(V, f, -0.12, 0.44, 0.32, 0, 0.5, 0.05, 70, 0.09); snowRun(V, f, -0.46, -0.38, 0.69, 0, 0.55, 0.05, 71, 0.09); flat('#0a0c1c', sx, 0.2, sz, 1.5, 1.0, 0.45, 'sh', false); }

    // ---- barrels, crates, a fire of small clutter at the walls
    const barrel = (x, z, s = 1) => { for (const [i, w] of [0.3, 0.35, 0.37, 0.35, 0.3].entries()) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; V.add(i === 1 || i === 3 ? IRON[2] : WOOD[k % 4], x + Math.sin(a) * w * 0.42 * s, i * 0.1 * s, z + Math.cos(a) * w * 0.42 * s, w * 0.36 * s, 0.098 * s, 0.05 * s, a); } V.add(SNOW[0], x, 0.48 * s, z, 0.3 * s, 0.07, 0.28 * s); V.add(SNOW[2], x, 0.54 * s, z, 0.18 * s, 0.05, 0.18 * s); };
    barrel(2.55, 0.1, 1.05); barrel(2.55, 0.55, 0.9); barrel(-2.55, -1.3, 1.0); barrel(2.3, -8.0, 0.9); barrel(-2.4, 2.4, 1.15);
    for (const [x, z, s] of [[-2.55, -0.7, 0.34], [-2.55, -0.32, 0.26], [2.45, 3.2, 0.4]]) { V.add(WOOD[1], x, 0.16, z, s, s, s, 0.2); for (const y of [0.16, 0.16 + s - 0.04]) V.add(WOOD[2], x, y, z, s + 0.02, 0.04, s + 0.02, 0.2); V.add(SNOW[0], x, 0.16 + s, z, s * 0.92, 0.07, s * 0.92, 0.2); }

    // ---- bare trees with snow on the boughs
    const tree = (x, z, h, sd) => { const BK = ['#4a3f44', '#40363c', '#54474a']; for (let j = 0; j < h / 0.18; j++) V.add(BK[j % 3], x + 0.02 * (hh(sd + j) - 0.5), j * 0.18, z, 0.17 - 0.1 * j * 0.18 / h, 0.183, 0.17 - 0.1 * j * 0.18 / h);
      const limb = (p, yaw, up, len, th, depth) => { const n = 4; let q = p; for (let i = 1; i <= n; i++) { const up2 = up + i * 0.09, d = [Math.cos(yaw) * Math.cos(up2) * len / n, Math.sin(up2) * len / n, -Math.sin(yaw) * Math.cos(up2) * len / n], r = q.map((v, k) => v + d[k]); V.add(BK[i % 3], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - th / 2, (q[2] + r[2]) / 2, len / n + th * 0.6, th, th, [0, yaw, up2]); V.add('#e6edf8', (q[0] + r[0]) / 2, (q[1] + r[1]) / 2 + th * 0.35, (q[2] + r[2]) / 2, len / n * 0.9, th * 0.5, th * 1.1, [0, yaw, up2]); if (depth && i % 2 === 0) limb(r, yaw + (i === 2 ? 1.2 : -1.3), up2 + 0.25, len * 0.55, th * 0.6, depth - 1); q = r; } };
      for (let k = 0; k < 5; k++) limb([x, h * (0.55 + 0.1 * k), z], sd + k * 2.4, 0.35 + 0.1 * k, h * (0.42 - 0.04 * k), 0.065 - 0.006 * k, 1); };
    tree(-2.35, -7.6, 2.6, 1.3); tree(2.55, -11.6, 2.9, 4.1); tree(-3.3, -13.2, 3.2, 2.2); tree(3.5, -14.6, 3.4, 5.7); tree(-4.6, -16, 3.0, 0.6); tree(5.2, -12.5, 2.8, 3.3);
    // ---- churchyard fence either side of the church steps
    for (const k of [-1, 1]) { for (let x = 0.95; x < 2.9; x += 0.14) { V.add(IRON[0], k * x, 0.1, -12.55, 0.028, 0.36, 0.028); V.add(SNOW[0], k * x, 0.46, -12.55, 0.05, 0.035, 0.05); } for (const y of [0.18, 0.38]) V.add(IRON[2], k * 1.92, y, -12.55, 1.95, 0.025, 0.03); }

    // ---- the city behind: snowy roofs, small lit windows, chimneys (kept low behind the steeple)
    for (let row = 0; row < 2; row++) for (let i = 0, x = -17; x < 17; i++) { const sd = row * 40 + i, w = 1.6 + 1.3 * hh(sd * 3.1), z = -20.5 - row * 6 - 2 * hh(sd * 2.2), h = 1.5 + row * 0.9 + 1.4 * hh(sd * 5.3), pal = PALS[sd % 3];
      for (let y = 0; y < h; y += 0.42) for (let a = 0; a < w - 0.05; a += 0.4) V.add(pick(pal, hh(sd + y * 9 + a * 5)), x + a + 0.2, y, z, 0.39, 0.41, 0.5, 0, 0.7);
      for (let r = 0; r < 4; r++) { const q = w * (1 - r / 4.5); V.add(pick(SNOW, hh(sd + r)), x + w / 2, h + r * 0.17, z, q + 0.12, 0.18, 0.7, 0, 0.9); }
      V.add(pick(BRICK2, hh(sd)), x + w * 0.2, h + 0.1, z, 0.22, 0.7, 0.3, 0, 0.7); V.add(SNOW[0], x + w * 0.2, h + 0.8, z, 0.26, 0.07, 0.34);
      for (let j = 0; j < 2; j++) if (hh(sd * 2.9 + j) < 0.6) (hh(sd + j * 7) < 0.5 ? WA : WB).add(pick(PANE, hh(sd + j)), x + w * (0.3 + 0.4 * j), h - 0.6, z + 0.27, 0.2, 0.3, 0.03, 0, 0.9);
      x += w + 0.12; }

    // ---- snow: trodden in the street, banks at the walls, footprints from the hall door along the line to the office
    const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 2.1 + z * 0.7) + 0.25 * Math.sin(z * 1.4 - x * 0.9 + 2);
    const ground = (x0, x1, z0, z1, s) => { for (let z = z0, r = 0; z < z1 - 0.001; z += s, r++) for (let x = x0 - s * hh(r * 3.3), i = 0; x < x1; i++) { const w = s * (0.75 + 0.6 * hh(i * 5.7 + r * 3.1)), j = hh(i * 2.3 + r * 9.7), xc = x + w / 2, zc = z + s / 2;
      const rut = zc > -11.5 ? Math.exp(-(((Math.abs(xc - 0.95 - 0.15 * Math.sin(zc * 0.5)) - 0.36) / 0.09) ** 2)) : 0, trod = clamp(1.3 - Math.abs(xc) / 1.6) * (zc > -11.5 ? 1 : 0.2), bank = 0.3 * Math.exp(-(((Math.abs(xc) - 2.75) / 0.3) ** 2)) * (0.5 + noise(xc * 2, zc * 2));
      const h = 0.19 + 0.006 * hh(j * 7) + 0.012 * noise(xc, zc) - 0.07 * rut - 0.014 * trod * j + bank, gray = trod * j > 0.72 || rut > 0.6;
      V.add(gray ? pick(SNOWP, hh(j * 37)) : pick(SNOW, hh(j * 53)), xc, -0.2, zc, w - 0.003, 0.2 + h - 0.18, s - 0.003, 0, 0.955 + 0.045 * hh(j * 31) - 0.1 * rut); x += w; } };
    ground(-3.4, 3.4, -13.9, 8.4, 0.19); V.add('#8794b4', 0, -0.4, -18, 60, 0.2, 60);
    for (const s of [-1, 1]) for (let z = -30; z < 8; z += 0.9) for (let x = 3.4; x < 18; x += 1.0) V.add(pick(SNOW, hh(x * 3.1 + z + s)), s * (x + 0.5), -0.3, z, 1.0, 0.33 + 0.08 * hh(x + z), 0.9, 0, 0.82);
    for (let z = -30; z < -13.9; z += 0.6) for (let x = -3.4; x < 3.4; x += 0.6) V.add(pick(SNOW, hh(x * 3.1 + z)), x + 0.3, -0.3, z + 0.3, 0.6, 0.31 + 0.04 * hh(x + z), 0.6, 0, 0.85);
    for (let i = 0; i < 1100; i++) { const x = -3 + 6 * hh(i * 1.37 + 3), z = -12 + 19.5 * hh(i * 2.91 + 7), q = 0.022 + 0.028 * hh(i * 4.3) ** 2; if (Math.abs(x - 0.95) < 0.5 || (Math.abs(x) < 0.45 && z < -5) || S.path.some((p) => Math.hypot(x - p[0], z - p[2]) < 0.34)) continue; V.add(pick(SNOW, hh(i * 5.1)), x, -0.004, z, q * 1.2, q * 0.85, q, hh(i * 6.7) * 3, 0.97); }   // loose lumps
    // heaps shovelled against walls and posts
    const heap = (x, z, r, h, sd) => { for (let i = 0; i < 60; i++) { const a = hh(i * 1.9 + sd) * 6.283, q = Math.sqrt(hh(i * 3.7 + sd)) * r, y = h * (1 - (q / r) ** 2) * (0.5 + 0.5 * hh(i * 5.3 + sd)), s = 0.1 + 0.09 * hh(i * 7.1 + sd); V.add(pick(SNOW, hh(i * 2.1 + sd)), x + Math.cos(a) * q, Math.max(0, y - s * 0.3), z + Math.sin(a) * q, s, s, s, hh(i) * 3); } };
    for (const [x, z, r, h, sd] of [[-2.5, 0.9, 0.55, 0.36, 1], [2.55, -0.55, 0.45, 0.3, 2], [-2.45, -5.9, 0.6, 0.4, 3], [2.55, -5.0, 0.55, 0.38, 4], [-2.55, -10.6, 0.7, 0.45, 5], [2.55, -9.6, 0.6, 0.4, 6], [-1.95, 3.55, 0.4, 0.3, 7], [2.3, 2.2, 0.5, 0.34, 8], [-2.75, -12.9, 0.55, 0.36, 9], [2.75, -12.9, 0.55, 0.36, 10]]) heap(x, z, r, h, sd);
    const steps = (pts, sd) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]], L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L2 / 0.19), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, e = i % 2 ? 0.065 : -0.065, j = hh(i * 3.1 + sd + k); V.add('#b7c6e4', lerp(a[0], b[0], u) + Math.cos(ry) * e + 0.04 * (j - 0.5), -0.005, lerp(a[1], b[1], u) - Math.sin(ry) * e, 0.06, 0.022, 0.1, ry + 0.3 * (j - 0.5), 0.92); } } };
    const P = S.path.map((p) => [p[0], p[2]]);
    for (const [x, z] of P) flat('#1a2044', x, 0.02, z + 0.02, 0.85, 0.5, 0.75, 'cast', false);
    steps([[1.6, -2.45], [1.1, -1.0], [0.65, 0.4], P[0]], 3); steps(P.map(([x, z]) => [x + 0.14, z]), 5); steps([[-0.1, 7], [-0.45, 3.5], P[1]], 9); steps([[0.5, -3.6], [0.2, -8], [0.05, -12.6]], 11); steps([[-1.2, -4.0], [-0.4, -7], [-0.5, -11]], 13);

    V.done(); const winA = WA.done(1.08), winB = WB.done(1.08), winH = WH.done(1.1), winC = WC.done(1.0), lampG = LF.done(1.25); SW.done();

    // ---- sky: gradient dome whose three colours and sun halo follow night and dawn; stars, moon, voxel clouds, the sun
    const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color('#ffc870') }, uDir: { value: new THREE.Vector3(0, 0.4, -1) }, uK: { value: 0 }, uG: { value: G } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 uTop, uMid, uHor, uSun, uDir; uniform float uK, uG; varying vec3 vP;
        void main(){ vec3 d = normalize(vP - vec3(0., 1., -5.)); float e = d.y; vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.24, e)); c = mix(c, uTop, smoothstep(0.2, 0.62, e));
          float a = max(0., dot(d, uDir)); c += uSun * uK * (0.08 * pow(a, 90.) + 0.12 * pow(a, 12.) + 0.12 * pow(a, 3.) * smoothstep(0.5, -0.05, e));
          gl_FragColor = vec4(c, 1.); }` }));
    sky.renderOrder = -10; sky.frustumCulled = false; grp.add(sky);
    const NS = 700, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { const az = (hh(i * 3.7) - 0.5) * 3.6, el = 0.09 + 1.2 * hh(i * 5.3) ** 1.4; sp.set([64 * Math.sin(az) * Math.cos(el), G + 64 * Math.sin(el), -64 * Math.cos(az) * Math.cos(el)], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const starM = new THREE.PointsMaterial({ color: '#eef2ff', size: 3.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }), stars = new THREE.Points(sg, starM); stars.frustumCulled = false; stars.renderOrder = -9; grp.add(stars);
    const moon = new THREE.Group(); grp.add(moon); const moonM = new THREE.MeshBasicMaterial({ color: '#f1efdc', fog: false, transparent: true }), moonD = new THREE.MeshBasicMaterial({ color: '#d5d6cc', fog: false, transparent: true });
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { if (Math.hypot(i, j) > 4.3) continue; const o = new THREE.Mesh(geo, hh(i * 7 + j * 13) < 0.22 ? moonD : moonM); o.scale.set(0.24, 0.24, 0.1); o.position.set(i * 0.24, j * 0.24, 0); moon.add(o); }
    const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color: '#9fb6ff', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); moonGlow.scale.set(8, 8, 1); moon.add(moonGlow);
    const sun = new THREE.Group(); grp.add(sun);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.35, 56), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c4').multiplyScalar(1.15), fog: false })); sun.add(disc);
    const halo = [[7.5, '#ffb050', 0.14], [17, '#ff8a48', 0.18]].map(([w, c, o]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color: c, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: o })); m.scale.set(w, w, 1); m.position.z = -0.1; m.userData.o = o; sun.add(m); return m; });
    const clouds = kit(grp, null), cloudBase = [];
    for (let k = 0; k < 16; k++) { const cx = -30 + 60 * hh(k * 4.1), cy = 6 + 20 * hh(k * 2.9), cz = -40 - 8 * hh(k * 6.1), n = 8 + Math.floor(10 * hh(k * 1.7));
      for (let i = 0; i < n; i++) { const e = Math.sin(Math.PI * (i + 0.5) / n), hgt = 0.3 + 0.9 * e * hh(k * 9 + i); clouds.add('#ffffff', cx + (i - n / 2) * 0.7, cy - hgt * 0.3, cz, 0.72, hgt, 0.3, 0, 0.85 + 0.15 * hh(i + k)); cloudBase.push(e); } }
    clouds.done(1); clouds.mesh.renderOrder = -8;

    // ---- falling snow (closed form of time)
    const fall = (() => { const n = 2600, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([hh(i * 1.31 + 5), hh(i * 2.17 + 9), hh(i * 3.71 + 2)], i * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
      const u = { uT: { value: 0 }, uA: { value: 1 }, uH: { value: 1920 }, uC: { value: new THREE.Color('#eef4ff') } };
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
        vertexShader: `uniform float uT, uH, uA; varying float vA; void main(){ vec3 s = position; float sp = .42 * (.7 + .6 * s.z), fl = mod(s.y * 7. - uT * sp, 7.);
          vec3 p = vec3(-4.5 + mod(s.x * 9. + .1 * uT + .14 * sin(uT * .8 + s.y * 40.), 9.), ${G.toFixed(2)} + fl, -13. + s.z * 20. + .1 * cos(uT * .6 + s.x * 40.));
          vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z; vA = smoothstep(1.3, 2.8, d) * (.55 + .4 * fract(s.x * 91.7)) * step(fract(s.y * 37.3 + s.x * 11.), uA);
          gl_PointSize = clamp(uH * .5 * projectionMatrix[1][1] * .045 * (.55 + .9 * fract(s.y * 53.1)) / max(d, .1), 1.5, 20.); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5 || vA < .01) discard; gl_FragColor = vec4(uC, vA * smoothstep(.5, .28, r)); }' }));
      const v2 = new THREE.Vector2(); m.onBeforeRender = (r) => { u.uH.value = r.getDrawingBufferSize(v2).y; }; m.frustumCulled = false; m.renderOrder = 4; grp.add(m);
      return (k, tt) => { m.visible = k > 0.01; u.uA.value = k; u.uT.value = tt + 40; }; })();

    // ---- per frame
    const C = (h) => new THREE.Color(h), tri = (out, e, n, d, nk, dk) => out.copy(C(e)).lerp(C(n), nk).lerp(C(d), dk), v3 = (e, n, d, nk, dk) => mix3(mix3(e, n, nk), d, dk);
    const M4 = new THREE.Matrix4(), dim = (mesh, k, off = [0.035, 0.05, 0.11]) => mesh.material.color.setRGB(lerp(off[0], 1.08, k), lerp(off[1], 1.08, k), lerp(off[2], 1.08, k));
    return { frame(k2, nn, M, t) {
      const n = clamp(M.night ?? 0), d = clamp(M.dawn ?? 0), ch = clamp(M.church ?? 0), tt = M.snowT ?? t;
      const early = ss(0, 0.55, d), late = ss(0.35, 1, d);
      // sky: evening -> night, then through a violet first light into pink and gold
      tri(skyU.uTop.value, '#233763', '#070b21', '#2c2f66', n, early).lerp(C('#5672b8'), late);
      tri(skyU.uMid.value, '#4d6196', '#111a40', '#76548a', n, early).lerp(C('#c8769a'), late);
      tri(skyU.uHor.value, '#d29088', '#27335f', '#e0807a', n, early).lerp(C('#ffa862'), late);
      // the sun: from below the church roof to just behind the belfry
      const el = lerp(3, 25, ss(0, 1, d)) * Math.PI / 180, SD = 24, sx = 0.0, sy = 1 + SD * Math.tan(el);
      sun.position.set(sx, G + sy, -5 - SD); sun.visible = d > 0.02; skyU.uDir.value.set(sx, G + sy - 1, -SD).normalize(); skyU.uK.value = ss(0.05, 0.8, d);
      for (const h of halo) h.material.opacity = h.userData.o * ss(0.05, 0.7, d); disc.material.color.set('#ff9e48').lerp(C('#ffd478'), d);
      starM.opacity = lerp(0.25, 1, n) * (1 - ss(0.0, 0.55, d)); stars.visible = starM.opacity > 0.01;
      const mk = lerp(0.55, 1, n) * (1 - ss(0.25, 0.75, d)); moon.visible = mk > 0.01; moon.position.set(-9.6 - 3 * d, G + lerp(17, 21, n) - 10 * d, -42); moonM.opacity = moonD.opacity = mk; moonGlow.material.opacity = 0.45 * mk;
      tri(clouds.mesh.material.color, '#6d6f9c', '#1a2248', '#8a5c86', n, early).lerp(C('#ffb29a'), late);
      cloudBase.forEach((e, i) => { clouds.put(i, clouds.A[i], 0.9 * n + 1.6 * d + 0.02 * tt, 0, 0); }); clouds.mesh.instanceMatrix.needsUpdate = true;
      // light on the blocks
      R.u.uAmb.value.set(...v3([0.15, 0.18, 0.3], [0.07, 0.095, 0.2], [0.21, 0.18, 0.29], n, d));
      R.u.uKey.value.set(...v3([0.16, 0.14, 0.17], [0.1, 0.13, 0.22], [0.72, 0.4, 0.17], n, ss(0.15, 1, d)));
      R.u.uKd.value.set(lerp(-0.35, 0.25, d), lerp(0.75, 0.62, d), lerp(0.55, -0.45, d)).normalize();
      R.u.uFogC.value.copy(skyU.uHor.value).lerp(skyU.uMid.value, 0.55);
      const lampK = 1 - ss(0.5, 0.95, d), lit = 1 - 0.6 * ss(0.4, 1, d);
      const w = (id) => (id === 'lamp' ? lampK * flick(tt, 2) : id === 'hall' ? flick(tt, 5) * lit : id === 'office' ? (1 - 0.35 * d) : id === 'church' ? ch * (1 - 0.35 * d) : id === 'front' ? lerp(0.35, 1.1, n) * (1 - 0.7 * d) : id === 'lit' ? (1 - 0.6 * n) * lampK : id === 'winA' ? (1 - ss(0.25, 0.8, n)) * (1 - d) : id === 'winB' ? lit * (1 - 0.3 * n) : 1);
      R.set(w); for (const g of glows) { g.m.material.opacity = g.id === 'cast' ? g.o * clamp(M.shadows ?? 0) : g.o * w(g.id) * (g.id === 'sh' ? 1 : lerp(0.75, 1, n) * (1 - 0.45 * d)); g.m.visible = g.m.material.opacity > 0.004; }
      dim(winA.mesh, (1 - ss(0.25, 0.8, n)) * (1 - d)); dim(winB.mesh, lerp(1, 0.7, n) * (1 - 0.55 * ss(0.4, 1, d))); dim(winH.mesh, lit); dim(winC.mesh, lerp(0.12, 1, ch), [0.02, 0.03, 0.08]);
      lampG.mesh.material.color.setRGB(lerp(0.12, 1.25, lampK), lerp(0.13, 1.25, lampK), lerp(0.2, 1.25, lampK));
      // the people sway together, as if singing
      SW.mesh.visible = ch > 0.05;
      for (const q of sway) { const a = Math.sin(tt * 2.1 + q.ph * 0.35); for (let i = 0; i < q.n; i++) { const A = SW.A[q.i0 + i], du = a * 0.075 * (0.3 + q.ys[i] * 2.2), dy = 0.008 * Math.sin(tt * 4.2 + q.ph); SW.put(q.i0 + i, A, du, dy, 0); } }
      SW.mesh.instanceMatrix.needsUpdate = true; void M4;
      fall(M.snow ?? 0.6, tt);
    } };
  }
  return { makeBostonStreet };
}
