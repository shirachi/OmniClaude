// @reel stone-broke-pieces
// set-dhiban.js: the bare hilltop at Dhiban with the black stone's footing. Proof: reels/_sbp_hill. The stone itself is a prop.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'dhibanHill';
//   import { DHIBAN, CAM, hillMood, sideCam } from '../../../library/assets/voxel-chibi/set-dhiban.js';
//   export const mood = () => hillMood('dhibanNight')          dhibanNight | dhibanDusk | dhibanFire | dhibanDawn | moabGold ('night', 'fire', ... also work)
//     hillMood('dhibanFire', { fire: k })      fire 0..1 = orange light of a ring round the stone (the flames are a prop); card light follows.
//     hillMood('moabGold', { ancient: 1 })     ancient 1 = ruins gone, ridge and slopes green, tufts and flowers.
//     hillMood(name, { lantern: { at: [x, h, z], k } })   warm moving light pool; h = metres OVER THE SAND (not world y).
//   Weights dusk / dawn / gold (0..1) are plain numbers, so spreads and lerps between moods are safe.
// SIZES: chibi metres, ground y -0.8. Camera az 0 looks toward -z. Stage x -4..4, z -2..3 is flat and clear; side track x -6..6 at z 1.
//   DHIBAN.stone  = world point of the stone's foot (on the footing slab, top G+0.012).   DHIBAN.ridgeY(x) = world y of the crest at DHIBAN.ridgeZ.
//   DHIBAN.ridge  = world points [x, y, z] along the crest from left to right (the rider's path, z a little in front of the crest top).
//   DHIBAN.moon   = world centre of the moon.
// This file imports nothing and touches no browser global at top level.
export const GROUND = -0.8;
const G = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };
const unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };

const RIDGE_Z = -13, MOON_AZ = 6 * Math.PI / 180, MOON_EL = 6.7 * Math.PI / 180, MOON_D = 80;
const ridgeH = (x) => 1.42 + 0.3 * Math.sin(x * 0.42 + 0.9) + 0.16 * Math.sin(x * 1.07 + 2.0) + 0.05 * Math.sin(x * 2.6) - 0.5 * ss(7, 16, Math.abs(x));
export const DHIBAN = {
  stone: [0, G, 0], ridgeZ: RIDGE_Z, ridgeY: (x) => G + ridgeH(x),
  ridge: Array.from({ length: 41 }, (_, i) => { const x = -8 + i * 0.4; return [x, G + ridgeH(x), RIDGE_Z + 0.2]; }),
  moon: [MOON_D * Math.sin(MOON_AZ), G + 0.5 + MOON_D * Math.tan(MOON_EL), -MOON_D * Math.cos(MOON_AZ)],
};
export const DHIBAN_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'dhibanHill' };

const camL = (pos, look, fov, roll = 0) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll });
/** the side-on gallop camera at track position x (actors run at z 1) */
export const sideCam = (x = 0) => camL([x, 0.8, 5.8], [x, 0.29, 1], 42);
/** Cameras proven in reels/_sbp_hill. All look square at -z. Every one keeps the feet at z 0 above y 1120. */
export const CAM = {
  hook: camL([0.4, 0.3, 3.8], [0.4, 0.27, 0], 45),
  side: sideCam(0),
  vista: { ...camL([0.62, 0.72, 5.0], [0.62, 0.34, 0], 44), path: DHIBAN.ridge },
  mid: camL([0.12, 0.62, 4.2], [0.12, 0.26, 0], 40),
  close: camL([0.4, 0.66, 3.1], [0.34, 0.38, 0], 36),
  crowd: camL([0.0, 1.0, 5.6], [0.0, 0.26, 0], 44),
};

const base = { gain: '#eef0ff', lift: '#04050e', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#f2f2ff', fjExposure: 1.0, card: [0.86, 0.9, 1.04], fog: '#141c38', dusk: 0, dawn: 0, gold: 0, fire: 0, ancient: 0 };
export const DHIBAN_MOODS = {
  dhibanNight: base,
  dhibanDusk: { ...base, gain: '#ffe8dc', lift: '#060308', sat: 1.1, vig: 0.26, fjGain: '#fff0e8', card: [1.0, 0.83, 0.77], fog: '#8a5a78', dusk: 1 },
  dhibanFire: { ...base, gain: '#fff2e8', lift: '#050308', vig: 0.34, fjGain: '#fff4ec', card: [1.0, 0.76, 0.58], fog: '#141830', fire: 1 },
  dhibanDawn: { ...base, gain: '#eef2f8', lift: '#04060a', sat: 0.9, vig: 0.26, fjGain: '#f4f6fc', card: [0.86, 0.9, 0.98], fog: '#7a8698', dawn: 1 },
  moabGold: { ...base, gain: '#fff6e2', lift: '#030200', sat: 1.12, vig: 0.2, hour: 16.5, fjGain: '#fffaf0', card: [1.0, 0.95, 0.85], fog: '#e8cc98', gold: 1 },
};
export const hillMood = (name = 'dhibanNight', o = {}) => {
  const M = { ...(DHIBAN_MOODS[{ night: 'dhibanNight', dusk: 'dhibanDusk', fire: 'dhibanFire', dawn: 'dhibanDawn', gold: 'moabGold' }[name] ?? name] ?? base), ...o };
  if (name.endsWith('ire') && !o.card) M.card = base.card.map((v, i) => lerp(v, DHIBAN_MOODS.dhibanFire.card[i], clamp(M.fire)));
  return M;
};

// ---- light rig: every block is lit in stage space. lamps: [x, height, z, radius, [r, g, b]]
const FIRE_C = [1.5, 0.62, 0.17], LAMPS = [
  [-0.85, 0.22, 0.15, 2.3, FIRE_C], [0.85, 0.22, 0.15, 2.3, FIRE_C], [0, 0.22, -0.8, 2.3, FIRE_C], [0, 0.22, 0.85, 2.3, FIRE_C],
  [0, 1.3, -0.4, 10, [0.85, 0.34, 0.09]],
  [0, 0.4, 0, 2.4, [2.6, 1.2, 0.3]],   // the lantern
];
const U = { uAmb: { value: [0.3, 0.3, 0.3] }, uBnc: { value: [0, 0, 0] }, uSun: { value: [0, 0, 0] }, uMd: { value: unit([0.55, 0.65, 0.2]) }, uInv: { value: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] },
  uL: { value: LAMPS.flatMap(([x, y, z, r]) => [x, G + y, z, r]) }, uC: { value: LAMPS.flatMap(() => [0, 0, 0]) } };
function litMaterial(THREE) {
  const n = LAMPS.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform mat4 uInv; attribute float aS;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n mat4 sM = uInv * modelMatrix * instanceMatrix; vSP = (sM * vec4(position, 1.)).xyz; vSN = mat3(sM) * normal; vSh = aS;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform vec3 uAmb, uBnc, uSun, uMd; uniform vec4 uL[${n}]; uniform vec3 uC[${n}];`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.8 + 0.3 * N.y + 0.1 * N.z) * (0.78 + 0.22 * vSh) + uBnc * (0.5 - 0.5 * N.y) + uSun * max(0., dot(N, uMd)) * vSh;
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.28 + 0.72 * max(0., dot(N, d / max(r, 1e-3)))); }
 diffuseColor.rgb *= li;`);
  };
  m.customProgramCacheKey = () => `dhib${n}`; return m;
}

export function dhibanSets({ THREE, tools, hh }) {
  void hh; const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  function makeDhibanHill(grp) {
    const { canvasTex } = tools(grp), inv = new THREE.Matrix4(), OCC = [], SUN = unit([0.5, 0.6, -0.25]);
    const sunAt = (x, y, z) => { for (let t = 0.06; t < 1.6; t += 0.07) { const X = x + SUN[0] * t, Y = y + SUN[1] * t, Z = z + SUN[2] * t; for (const o of OCC) if (Math.abs(X - o[0]) < o[3] && Math.abs(Y - o[1]) < o[4] && Math.abs(Z - o[2]) < o[5]) return 0.15; } return 1; };
    /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m, s): x z centre, y0 bottom over the ground, m brightness, s sun 0..1 */
    function kit({ flat = false } = {}) {
      const A = [];
      return { A, mesh: null, add(t, x, y0, z, w, h, d, ry = 0, m = 1, s = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, s]); },
        done() {
          const g2 = geo.clone(), S = new Float32Array(A.length), mat = flat ? new THREE.MeshBasicMaterial({ fog: false }) : litMaterial(THREE), im = new THREE.InstancedMesh(g2, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s3 = new THREE.Vector3();
          A.forEach(([t, x, y, z, w, h, d, ry, m, s], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); S[i] = s; });
          g2.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 1)); im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
        } };
    }
    const STAGE = kit(), RUIN = kit(), TAN = kit(), GRN = kit(), TUFT = kit();

    // ---- sky domes: night (stars) under dusk, dawn, gold
    const dome = (st, r, o, draw) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: canvasTex(draw ? 4096 : 8, draw ? 2048 : 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of st) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); draw?.(c, w, h); }), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = o; grp.add(m); return m; };
    dome([[0, '#060c28'], [0.28, '#0e1844'], [0.42, '#1c2e66'], [0.475, '#31488a'], [0.505, '#4a63a4'], [0.54, '#22305c'], [1, '#141c38']], 92, -13, (c, w, h) => {
      for (let i = 0; i < 4200; i++) { const y = hash(i * 5.13) * h * 0.488, b = hash(i * 3.7), s = b > 0.965 ? 6 : b > 0.7 ? 3 : 2; c.fillStyle = `rgba(${b > 0.85 ? '255,240,210' : '215,226,255'},${0.25 + 0.7 * b})`; const x = Math.floor(hash(i * 7.77) * w); c.fillRect(x, Math.floor(y), s, s); if (b > 0.988) { c.fillRect(x - s, Math.floor(y) + 2, s * 3, 2); c.fillRect(x + 2, Math.floor(y) - s, 2, s * 3); } } });
    const DOMES = {
      dusk: dome([[0, '#231f56'], [0.26, '#43336f'], [0.4, '#7a4a86'], [0.458, '#c06478'], [0.483, '#ee8a5c'], [0.5, '#ffb468'], [0.53, '#a05e62'], [1, '#4a3048']], 91.5, -12),
      dawn: dome([[0, '#27354f'], [0.3, '#455670'], [0.43, '#6e8096'], [0.48, '#9aa6b0'], [0.502, '#bcb8b4'], [0.53, '#7a828e'], [1, '#4a5058']], 91, -11),
      gold: dome([[0, '#3a74bc'], [0.26, '#649cd0'], [0.4, '#a6c4d4'], [0.466, '#e8d6a8'], [0.5, '#ffdc94'], [0.53, '#d0a868'], [1, '#8a7040']], 90.5, -10),
    };
    // ---- the moon: a disc of blocks, plus its halo
    const MOONR = 5.9, moonK = kit({ flat: true }), MC = 0.42, MN = Math.ceil(MOONR / MC);
    for (let i = -MN; i <= MN; i++) for (let j = -MN; j <= MN; j++) { const x = i * MC, y = j * MC, r = Math.hypot(x, y); if (r > MOONR) continue; const sea = vn(x * 0.34 + 7, y * 0.34, 3) * 0.75 + 0.25 * vn(x * 0.9, y * 0.9, 4), crater = [[-1.8, 2.2, 1.1], [2.4, -1.4, 0.9], [0.4, -3.6, 0.7], [-3.2, -0.6, 0.6]].some(([cx, cy, cr]) => Math.abs(Math.hypot(x - cx, y - cy) - cr) < 0.24);
      moonK.A.push([pick(['#959fbc', '#adb6d0', '#cad0e0', '#dce0eb', '#e2e6ee'], sea * 1.7 - 0.34), DHIBAN.moon[0] + x, DHIBAN.moon[1] + y, DHIBAN.moon[2] + 0.3 * hash(i * 7 + j * 13), MC, MC, 0.3, 0, (crater ? 1.07 : 1) * (0.975 + 0.05 * hash(i * 3 + j * 11)) * (1 - 0.14 * ss(0.78, 1, r / MOONR)), 1]); }
    moonK.done(); const moon = moonK.mesh; moon.material.transparent = true; moon.renderOrder = -7;
    const radial = canvasTex(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.6], [0.5, 0.22], [0.75, 0.07], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color: '#8ea6e8', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.position.set(DHIBAN.moon[0], DHIBAN.moon[1], DHIBAN.moon[2] - 1); halo.scale.setScalar(MOONR * 4.6); halo.renderOrder = -8; grp.add(halo);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial, color: '#ff8218', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 })); pool.renderOrder = 2; grp.add(pool);
    // flat evening / day clouds
    const CL = kit({ flat: true }); for (const [ad, y, s] of [[-24, 13, 1.3], [-6, 21, 1.5], [23, 17, 1.7], [-40, 24, 1.8], [33, 9, 1.0], [-14, 8, 0.8]]) { const a = ad * Math.PI / 180, ox = Math.sin(a) * 70, oz = -Math.cos(a) * 70; for (let j = 0; j < 9; j++) { const u = (j - 4) / 4.5, e = 1 - u * u, w = (1.5 + 1.6 * hash(ad + j * 1.7)) * s, x = ox + u * 5.5 * s * Math.cos(a), z = oz + u * 5.5 * s * Math.sin(a); CL.add('#d8d8d8', x, y - 0.18 * s, z, w * 0.95, 0.22 * s, s); CL.add('#ffffff', x, y, z, w, (0.3 + 0.45 * e) * s, 1.2 * s); if (hash(ad + j * 2.9) < 0.3 + 0.5 * e) CL.add('#f4f4f4', x, y + (0.3 + 0.45 * e) * s, z, w * 0.6, 0.3 * e * s, s); } }
    CL.done(); CL.mesh.material.transparent = true; CL.mesh.renderOrder = -6;

    // ---- far hills: three flat-coloured layers, dipping where the moon sits
    const FAR = [[-24, 0.55, 3.4, 2.0, 1], [-35, 0.85, 4.1, 2.5, 5], [-52, 1.3, 5.0, 3.0, 9]].map(([z, bw, hi, lo, sd]) => {
      const K = kit({ flat: true }), d = -z + 4;
      for (let x = -52; x < 52; x += bw) { const az = Math.atan2(x, d), near = Math.exp(-(((az - MOON_AZ) / 0.12) ** 2)), el = lerp(lo - 0.9, hi, clamp(0.75 * vn(x / (bw * 9), 0.5, sd) + 0.4 * vn(x / (bw * 3), 1.5, sd) - 0.05)) * (1 - 0.4 * near), h = 0.6 + d * Math.tan(el * Math.PI / 180), cell = bw * 0.55, n = Math.max(1, Math.round(h / cell));
        K.add('#ffffff', x, -4, z - 0.4, bw * 1.01, 4, 1, 0, 0.88);
        for (let i = 0; i < n; i++) K.add('#ffffff', x, i * h / n, z - 0.12 * bw * i / n + 0.25 * vn(x * 0.9 / bw, i * 0.6, sd), bw * 1.01, h / n * 1.01, 1, 0, (0.84 + 0.22 * ss(0.3, 1, i / n)) * (0.95 + 0.1 * hash(x * 3.1 + i * 7 + sd)) * (i === n - 1 ? 1.14 : 1)); }
      return K.done().mesh;
    });

    // ---- the ruins (kit RUIN): low broken limestone walls, a fallen column, a stump, tumbled blocks
    const LIME = ['#a0937a', '#91846c', '#ab9e84', '#867a64', '#988c74'];
    const occ = (x, h, z, hw, hh2, hd) => OCC.push([x, G + h, z, hw, hh2, hd]);
    const wall = (x0, z0, x1, z1, hmax, sd) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), bw = 0.24, bh = 0.125, n = Math.round(L / bw);
      for (let r = 0; r * bh < hmax; r++) for (let i = -(r % 2); i < n; i++) { const a = Math.max(0, i + (r % 2) * 0.5), e = Math.min(n, i + 1 + (r % 2) * 0.5); if (e - a < 0.3) continue; const u = (a + e) / 2 / n, top = hmax * clamp(0.25 + 1.3 * vn(u * L * 1.5, 0.5, sd) - 0.25 * vn(u * L * 4, 2.5, sd)) * (0.55 + 0.45 * ss(0, 0.2, u) * ss(1, 0.8, u)) + bh * 0.6; if (r * bh > top) continue;
          const j = hash(sd + r * 7.3 + i * 3.1), x = lerp(x0, x1, u) + 0.02 * (j - 0.5), z = lerp(z0, z1, u) + 0.03 * (hash(j * 9) - 0.5);
          RUIN.add(pick(LIME, j), x, r * bh, z, (e - a) * bw - 0.012, bh - 0.008, 0.24 + 0.04 * hash(j * 31), ry + 0.05 * (hash(j * 17) - 0.5), 0.9 + 0.18 * hash(j * 91)); }
      for (let i = 0; i <= n; i++) { const u = i / n; occ(lerp(x0, x1, u), 0.12, lerp(z0, z1, u), 0.13, 0.16, 0.13); }
      for (let i = 0; i < n * 2; i++) { const u = hash(sd + i * 2.3), s = 0.05 + 0.11 * hash(sd + i * 4.1) ** 2; RUIN.add(pick(LIME, hash(i + sd)), lerp(x0, x1, u) + 0.3 * (hash(i * 6.7 + sd) - 0.5), 0, lerp(z0, z1, u) + 0.15 + 0.35 * hash(i * 8.9 + sd), s * 1.4, s * 0.8, s, 3 * hash(i * 1.9 + sd), 0.88); } };
    wall(-4.6, -3.3, -2.0, -3.7, 0.78, 3); wall(-2.0, -3.7, -1.9, -5.0, 0.55, 11); wall(1.6, -4.6, 3.9, -4.2, 0.62, 5); wall(3.9, -4.2, 4.3, -2.7, 0.5, 13); wall(-0.9, -6.6, 1.4, -6.8, 0.42, 7);
    wall(-7.2, -2.6, -5.2, -3.6, 0.6, 17); wall(5.4, -3.4, 7.6, -2.4, 0.7, 19); wall(-5.4, -6.2, -3.4, -6.6, 0.5, 23); wall(5.0, -6.5, 6.8, -6.0, 0.45, 29);
    // fallen column: drums of stacked slabs, lying almost along x
    const drum = (cx, cz, len, r, ry, sd) => { const n = 7, dh = 2 * r / n; for (let i = 0; i < n; i++) { const y = -r + (i + 0.5) * dh, d = 2 * Math.sqrt(Math.max(0.002, r * r - y * y)); RUIN.add(pick(LIME, hash(sd + i)), cx, i * dh - 0.02, cz, len - 0.07 - 0.004 * i, dh * 1.01, d, ry, (0.62 + 0.52 * ss(0, 0.85, (i + 0.5) / n)) * (0.98 + 0.05 * hash(sd + i * 3))); } occ(cx, r, cz, len / 2, r, r); };
    drum(1.05, -2.7, 0.52, 0.17, 0.06, 41); drum(1.64, -2.74, 0.52, 0.168, 0.1, 43); drum(2.3, -2.86, 0.6, 0.165, 0.2, 47); drum(3.02, -3.12, 0.3, 0.16, 0.55, 53);
    const stump = (x, z, r, h, sd) => { for (let k = 0, y = 0; y < h; k++, y += 0.12) for (let i = 0; i < 4; i++) RUIN.add(pick(LIME, hash(sd + k)), x, y, z, 2 * r * (1 - 0.003 * i) * (k ? 1 : 1.3), 0.116 - 0.0008 * i, 0.83 * r * (k ? 1 : 1.3), i * Math.PI / 4 + 0.1, 0.95 + 0.1 * hash(sd + k * 3)); occ(x, h / 2, z, r, h / 2, r); };
    stump(-1.35, -2.75, 0.16, 0.6, 61); stump(-3.2, -2.6, 0.17, 0.32, 63); stump(4.7, -3.0, 0.16, 0.85, 67);

    // ---- rocks and thorn bushes (they stay in both ages)
    const ROCK = ['#a38f70', '#94815f', '#b09c7c', '#887658', '#9c8a6c'];
    const boulder = (cx, cz, rx, ry, g, sd) => { const ny = Math.max(1, Math.round(ry / g)); for (let iy = 0; iy < ny; iy++) { const q = (iy + 0.4) / ny, s = Math.sqrt(1 - (q * 0.8) ** 2), n = Math.ceil(rx / g); for (let ix = -n; ix <= n; ix++) for (let iz = -n; iz <= n; iz++) { const e = Math.hypot(ix * g / (rx * s), iz * g / (rx * 0.75 * s)); if (e > 1 + 0.2 * (hash(sd + ix * 7 + iz * 3 + iy) - 0.5) || (iy < ny - 1 && e < 0.4)) continue; const j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
          STAGE.add(pick(ROCK, j), cx + ix * g, iy * ry / ny - (iy ? 0 : 0.05), cz + iz * g, g - 0.002, ry / ny + (iy ? 0.012 * j : 0.05), g - 0.002, 0, lerp(0.8, 1.08, q) * (0.93 + 0.14 * j)); } } occ(cx, ry / 2, cz, rx * 0.8, ry / 2, rx * 0.6); };
    for (const [x, z, rx, ry, g] of [[-2.7, -2.5, 0.3, 0.24, 0.075], [2.9, -2.4, 0.24, 0.18, 0.065], [-4.6, -1.6, 0.45, 0.4, 0.1], [4.7, -1.2, 0.4, 0.32, 0.09], [-1.75, -2.45, 0.14, 0.1, 0.05], [-6.4, -0.8, 0.6, 0.5, 0.13], [6.5, -0.4, 0.55, 0.45, 0.12], [-4.4, 2.6, 0.24, 0.12, 0.06], [4.5, 2.3, 0.26, 0.13, 0.065],
      [-1.35, 3.35, 0.2, 0.13, 0.05], [1.75, 3.25, 0.17, 0.11, 0.045], [-2.6, 3.9, 0.35, 0.22, 0.07], [3.0, 4.1, 0.3, 0.2, 0.065], [-6.9, 3.4, 0.4, 0.3, 0.1], [6.6, 3.7, 0.4, 0.26, 0.09], [-0.45, -8.2, 0.6, 0.45, 0.13], [3.8, -8.8, 0.8, 0.5, 0.16], [-6.2, -9, 0.9, 0.6, 0.18]]) boulder(x, z, rx, ry, g, x * 7.7 + z);
    const bush = (x, z, h, n, sd) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, lean = 0.3 + 0.9 * hash(sd + i * 1.9), L = h * (0.6 + 0.5 * hash(sd + i * 3.3)), m = Math.round(L / 0.028); let X = x, Y = 0, Z = z; for (let k = 0; k < m; k++) { const b = a + 0.9 * Math.sin(k * 0.55 + i), q = lean * (0.3 + 0.7 * k / m); X += Math.sin(b) * 0.028 * q; Z += Math.cos(b) * 0.028 * q; Y += 0.028 * Math.max(0.25, 1 - 0.55 * q); const w = lerp(0.028, 0.012, k / m); STAGE.add(pick(['#7a5e40', '#8c704c', '#685034'], hash(i + k * 0.1)), X, Y, Z, w, 0.03, w);
          if (k > 2 && hash(sd + i * 7 + k) < 0.34) STAGE.add(pick(['#c0ae84', '#a89870', '#8a8a60'], hash(k + i)), X + 0.022 * Math.sin(k * 2.1), Y + 0.008, Z + 0.022 * Math.cos(k * 2.1), 0.03, 0.01, 0.01, k, 1.05); } } };
    for (const [x, z, h, n] of [[-2.35, -2.9, 0.55, 26], [2.35, -2.35, 0.34, 18], [-4.3, -2.3, 0.5, 24], [4.4, -2.2, 0.55, 26], [0.35, -3.9, 0.32, 16], [-5.2, -0.4, 0.45, 20], [5.3, 0.2, 0.45, 20], [-6.0, -4.6, 0.6, 24], [6.0, -4.8, 0.6, 24], [-3.3, 3.55, 0.3, 16], [3.4, 3.6, 0.28, 14], [-5.0, 3.2, 0.2, 14], [5.1, 3.3, 0.2, 14], [-3.2, -8.4, 0.6, 20], [2.4, -8.0, 0.55, 20]]) bush(x, z, h, n, x * 3.3 + z * 1.7 + 20);

    // ---- the footing stone: flat, pale, dressed
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) STAGE.add(pick(['#c3b798', '#b9ad90', '#cbc0a2'], hash(i * 3 + k * 7)), -0.36 + i * 0.24, -0.06, -0.12 + k * 0.24, 0.234, 0.072 - 0.002 * hash(i + k * 5), 0.234);
    // ---- sand: flat where people walk, wind ripples in tone, pebbles; finer near the stone
    const SAND = ['#c69a64', '#c29660', '#ca9e68', '#be925e', '#c49862'], ripple = (x, z) => Math.sin(z * 11 + 4.2 * x + 2.2 * Math.sin(x * 1.3 + z * 0.7) + 1.5 * vn(x * 1.7, z * 1.7, 35));
    const patch = (x, z) => ss(0.56, 0.72, vn(x * 1.25 + 9, z * 1.6 + 4, 36));   // bare rock showing through the sand
    const tile = (K, pal, x, z, s, top) => { const j = hash(x * 4.7 + z * 9.1); const r = ripple(x, z), q = pal === SAND ? patch(x, z) : 0; K.add(q > 0.5 ? pick(['#b28e62', '#aa875c', '#b99668'], j) : pick(pal, vn(x * 1.4, z * 1.4, 33) * 0.7 + 0.3 * j), x, -0.45, z, s, 0.45 + top + 0.0022 * r * (1 - q), s, 0, (0.955 + 0.13 * r * r * r * (1 - q) + 0.02 * (hash(j * 31) - 0.5)) * (0.93 + 0.14 * vn(x * 0.6, z * 0.6, 34)), sunAt(x, G + 0.02, z)); };
    const jit = (x, z) => 0.006 * (hash(x * 8.3 + z * 3.9) - 0.5);
    for (let i = 0; i < 64; i++) for (let k = 0; k < 90; k++) tile(STAGE, SAND, -2.4 + i * 0.075 + 0.0375, -1.2 + k * 0.075 + 0.0375, 0.0755, jit(i * 0.3, k * 0.3) * 0.18);
    for (let x = -7.5; x < 7.5; x += 0.15) for (let z = -3; z < 5.1; z += 0.15) if (!(x > -2.41 && x < 2.39 && z > -1.21 && z < 5.54)) tile(STAGE, SAND, x + 0.075, z + 0.075, 0.151, jit(x, z) * 0.35);
    for (let x = -4; x < 4; x += 0.2) for (let z = 5.55; z < 8.2; z += 0.2) tile(STAGE, SAND, x + 0.1, z + 0.1, 0.201, jit(x, z) * 0.35);
    const PEB = ['#d2bf98', '#b8a27c', '#e0cfac', '#a08a66', '#94805e'];
    for (let i = 0; i < 2600; i++) { const x = -7 + 14 * hash(i * 1.31), z = -2.8 + 8.4 * hash(i * 2.71), s = 0.012 + 0.04 * hash(i * 5.3) ** 3; if (hash(i * 3.97) > 0.25 + 0.55 * vn(x * 1.1, z * 1.1, 41) + 0.3 * ss(3, 5, z) || (Math.abs(x) < 0.55 && Math.abs(z) < 0.3)) continue; STAGE.add(pick(PEB, hash(i * 7.1)), x, -0.004, z, s * 1.35, s * 0.7, s, 3 * hash(i), 0.92); }
    // small stone litter in clusters, to break up the near foreground
    for (let c = 0; c < 46; c++) { const cx = -5.5 + 11 * hash(c * 3.17 + 2), cz = 2.6 + 2.6 * hash(c * 5.71 + 1); for (let i = 0; i < 6; i++) { const s = 0.02 + 0.055 * hash(c * 11 + i) ** 2; STAGE.add(pick(ROCK, hash(c + i * 3.3)), cx + 0.3 * (hash(c * 2 + i * 1.7) - 0.5), -0.005, cz + 0.2 * (hash(c * 4 + i * 2.9) - 0.5), s * 1.3, s * 0.65, s, 3 * hash(i + c), 0.86); } }
    // dry grass tufts and half-buried flat slabs, low enough to walk over
    for (let i = 0; i < 150; i++) { const x = -6.5 + 13 * hash(i * 4.57 + 3), z = -2.2 + 7.4 * hash(i * 2.93 + 8); if ((Math.abs(x) < 0.7 && z > -0.5 && z < 0.7) || patch(x, z) > 0.5) continue; for (let k = 0; k < 7; k++) STAGE.add(pick(['#a89460', '#8c7a4c', '#bca874'], hash(i + k * 3.7)), x + 0.07 * (hash(i * 7 + k) - 0.5), -0.004, z + 0.05 * (hash(i * 9 + k) - 0.5), 0.009, 0.02 + 0.05 * hash(i * 11 + k), 0.009, k, 1); }
    for (let i = 0; i < 70; i++) { const x = -6 + 12 * hash(i * 6.11 + 5), z = 0.9 + 4.4 * hash(i * 3.33 + 2), w = 0.07 + 0.16 * hash(i * 1.7); STAGE.add(pick(ROCK, hash(i * 5.9)), x, -0.01, z, w, 0.02 + 0.006 * hash(i), w * 0.6, 3 * hash(i * 2.2), 1.02); }
    // ---- hilltop beyond the stage, the dip, the ridge: once barren, once green
    const outer = (K, pal, ridgePal) => {
      for (let x = -18; x < 18; x += 0.4) for (let z = -10.6; z < 9; z += 0.4) { const X = x + 0.2, Z = z + 0.2; if (Math.abs(X) < 7.5 && Z > -3 && Z < 5.1) continue; if (Math.abs(X) < 4 && Z >= 5.1 && Z < 8) continue; const drop = -0.5 * ss(-7, -10, Z) - 0.3 * ss(9, 16, Math.abs(X)); tile(K, pal, X, Z, 0.401, drop + 0.05 * (vn(X * 0.9, Z * 0.9, 51) - 0.5) + (Math.abs(X) > 7.4 || Z < -3 ? 0.02 : 0)); }
      for (let x = -26; x < 26; x += 0.22) { const h = ridgeH(x); K.add(pal[1], x, -4, RIDGE_Z - 0.5, 0.221, 4 + h - 0.45, 1, 0, 0.8);
        for (const [dz, k, th] of [[0, 1, 0.45], [0.55, 0.68, 0.34], [1.15, 0.42, 0.3], [1.8, 0.18, 0.3], [2.5, -0.02, 0.3]]) { const top = dz ? h * k + 0.14 * (vn(x * 1.7, dz * 3, 55) - 0.5) : h, j = hash(x * 3.7 + dz * 11);
          K.add(ridgePal[(Math.floor(dz * 1.8 + 0.8 * vn(x * 0.5, dz, 57))) % ridgePal.length], x, top - th, RIDGE_Z + dz, 0.221, th, 0.62, 0, (dz ? 0.9 + 0.05 * j : 1.1 + 0.05 * j)); K.add(ridgePal[1], x, -1.2, RIDGE_Z + dz - 0.05, 0.221, top - th + 1.2, 0.55, 0, 0.8 + 0.05 * hash(j * 7)); } }
      for (let i = 0; i < 220; i++) { const x = -12 + 24 * hash(i * 1.93 + 4), dz = hash(i * 4.1) * 2.6, h = ridgeH(x) * clamp(1 - dz * 0.4), s = 0.07 + 0.17 * hash(i * 6.3) ** 3; if (dz < 0.3) continue; K.add(pick(ridgePal, hash(i * 2.2)), x, h - 0.05, RIDGE_Z + dz + 0.2, s * 1.4, s * 0.7, s, 3 * hash(i), 1.04); }
    };
    outer(TAN, SAND, ['#b08a5e', '#a07a52', '#bc9668', '#8e6e4a']); outer(GRN, ['#8a9a46', '#7c8c3c', '#9aa650', '#b09c5a', '#728436'], ['#7e9440', '#6c8236', '#94a44a', '#a89c54']);
    // grass tufts and flowers for the green age
    for (let i = 0; i < 1500; i++) { const x = -8 + 16 * hash(i * 2.17), z = -6.5 + 11.5 * hash(i * 3.41); if ((Math.abs(x) < 0.6 && Math.abs(z) < 0.35) || vn(x * 0.9, z * 0.9, 61) < 0.42) continue; const gy = z < -3 || Math.abs(x) > 7.5 ? 0.02 : 0;
      for (let k = 0; k < 4; k++) TUFT.add(pick(['#88a040', '#a4b452', '#6e8a32', '#bcb860'], hash(i + k * 5.1)), x + 0.04 * (hash(i * 7 + k) - 0.5), gy - 0.005, z + 0.04 * (hash(i * 9 + k) - 0.5), 0.012, 0.025 + 0.05 * hash(i * 11 + k), 0.012, k, 1.05);
      if (hash(i * 13.7) < 0.09) TUFT.add(pick(['#d8503c', '#f0c848', '#e8d8c0'], hash(i * 15.1)), x, gy + 0.06, z, 0.028, 0.022, 0.028, i, 1.05); }
    STAGE.done(); RUIN.done(); TAN.done(); GRN.done(); TUFT.done();
    const slab = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ fog: false })); slab.position.set(0, G - 3.2, 0); grp.add(slab);

    // ---- light of the hour. per state: amb, sun, bounce, sun direction, three far-hill colours, valley
    const S = {
      night: { amb: [0.085, 0.22, 0.7], sun: [0.18, 0.42, 1.0], b: [0.01, 0.02, 0.04], md: [0.55, 0.65, 0.2], far: ['#141e42', '#1f2c56', '#2e3f6e'], far2: ['#14263a', '#1f344e', '#2e4a68'] },
      dusk: { amb: [0.36, 0.24, 0.58], sun: [0.86, 0.42, 0.24], b: [0.06, 0.03, 0.05], md: [-0.7, 0.38, 0.42], far: ['#4a2e54', '#73426a', '#a85e72'], far2: ['#3e3c48', '#625062', '#a05e70'] },
      fire: { amb: [0.12, 0.17, 0.38], sun: [0.14, 0.2, 0.4], b: [0.03, 0.01, 0.0], md: [0.55, 0.65, 0.2], far: ['#0e1430', '#171f42', '#232e58'], far2: ['#0e1430', '#171f42', '#232e58'] },
      dawn: { amb: [0.33, 0.51, 0.82], sun: [0.18, 0.22, 0.3], b: [0.03, 0.04, 0.06], md: [-0.5, 0.6, 0.45], far: ['#4c586c', '#69768a', '#8a95a4'], far2: ['#4c5c5c', '#697a7c', '#8a979c'] },
      gold: { amb: [0.34, 0.35, 0.42], sun: [0.98, 0.76, 0.44], b: [0.13, 0.09, 0.03], md: [-0.55, 0.6, 0.5], far: ['#a8845c', '#c0a078', '#d4bc94'], far2: ['#6a7c38', '#8c9854', '#b4b478'] },
    };
    const cA = new THREE.Color(), cB = new THREE.Color();
    const flick = (t, s) => 0.92 + 0.08 * Math.sin(t * 9.1 + s * 2.1) * Math.sin(t * 5.3 + s) + 0.05 * Math.sin(t * 17 + s * 3);
    return { frame(k2, n, M, t = 0) {
      const gold = clamp(M.gold ?? 0), dawn = clamp(M.dawn ?? 0), dusk = clamp(M.dusk ?? 0), fire = clamp(M.fire ?? 0), anc = (M.ancient ?? 0) > 0.5;
      const mixS = (get) => { let v = get(S.night); for (const [k, w] of [['fire', fire], ['dusk', dusk], ['dawn', dawn], ['gold', gold]]) if (w > 0) { const u = get(S[k]); v = v.map((q, i) => lerp(q, u[i], w)); } return v; };
      U.uAmb.value = mixS((s) => s.amb); U.uSun.value = mixS((s) => s.sun); U.uBnc.value = mixS((s) => s.b); U.uMd.value = unit(mixS((s) => s.md));
      const L = M.lantern, lk = L ? Math.max(0, L.k ?? 1) * flick(t, 9) : 0;
      U.uL.value = LAMPS.flatMap(([x, y, z, r], i) => (i === 5 && L?.at ? [L.at[0], G + L.at[1], L.at[2], r] : [x, G + y, z, r]));
      U.uC.value = LAMPS.flatMap(([, , , , c], i) => c.map((v) => v * (i === 5 ? lk : fire * flick(t, i))));
      pool.visible = lk > 0 && !!L?.at; if (pool.visible) { pool.position.set(L.at[0], G + 0.035, L.at[2]); pool.material.opacity = Math.min(0.34, 0.2 * lk); }
      grp.updateWorldMatrix(true, false); U.uInv.value = inv.copy(grp.matrixWorld).invert().toArray();
      for (const [k, w] of [['dusk', dusk], ['dawn', dawn], ['gold', gold]]) { DOMES[k].visible = w > 0.001; DOMES[k].material.opacity = w; }
      // moon: bright at night, pale and dry at dusk (no glare), nearly gone at dawn, none by day
      const moonA = clamp((1 - 0.45 * dusk) * (1 - 0.78 * dawn) * (1 - gold)), night = clamp(1 - dusk - dawn - gold);
      moon.visible = moonA > 0.01; moon.material.opacity = moonA; moon.material.color.setRGB(1, lerp(1, 0.78, dusk), lerp(1, 0.7, dusk));
      halo.visible = night > 0.01; halo.material.opacity = 0.42 * night * (1 - 0.4 * fire) * (1 + 0.03 * Math.sin(t * 0.9));
      CL.mesh.visible = dusk + gold + dawn > 0.01; CL.mesh.material.opacity = clamp(dusk * 0.85 + gold * 0.9 + dawn * 0.5); CL.mesh.material.color.set('#8a8f9c').lerp(cA.set('#b4607a'), dusk).lerp(cA.set('#fff2d8'), gold);
      FAR.forEach((m, i) => { const col = (s) => (anc ? s.far2 : s.far)[i]; m.material.color.set(col(S.night)); for (const [k, w] of [['fire', fire], ['dusk', dusk], ['dawn', dawn], ['gold', gold]]) if (w > 0) m.material.color.lerp(cA.set(col(S[k])), w); });
      slab.material.color.copy(cB.copy(FAR[0].material.color)).multiplyScalar(0.8);
      RUIN.mesh.visible = !anc; TAN.mesh.visible = !anc; GRN.mesh.visible = anc; TUFT.mesh.visible = anc;
    } };
  }
  return { makeDhibanHill };
}
