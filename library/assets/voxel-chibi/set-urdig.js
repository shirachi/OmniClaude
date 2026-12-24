// @reel prize-third-place
// set-urdig.js: the ruined stepped ziggurat of Ur and the 1854 dig at its corner, hot clear day (spot urDig, room urDig). Proof: reels/_set_ptp_ur_proof.
//   Battered mud-brick terraces with flat buttresses, a long central stair, broken crowns, sand drifts, wide desert, sky dome. At the right front corner a ragged
//   foundation spur with a square trench dug in front of it (brick-lined, spoil banked round it), the niche in the spur, baskets, ladder, rope, canvas sunshade,
//   two camels resting on the left. Nothing modern, no text, no weapons.
// HOW TO USE (perf file)
//   export const SET = 'fjallbacka', SPOT = 'urDig', mood = () => urMood();
//   import { UR, urMood } from '../../../library/assets/voxel-chibi/set-urdig.js';
//   export const cam = () => UR.cams.wide;           or orbit(UR.cams.dig.at, { ...UR.cams.dig, az: 20 })
// MARKS (stage-local chibi metres, ground y -0.8, camera az 0 looks toward -z; trench floor = ground level)
//   UR.consul    where he digs, on the desert left of the trench, beside the corner.       yaw about 20 (turned to the trench)
//   UR.sand      where the sand flies (just in front of him, 0.25 up).
//   UR.trench    standing mark in the trench beside the niche.                             yaw -48 = three-quarter to the lens, turned to the hole
//   UR.niche     centre of the dark hole (0.5 wide, 0.32 high, 0.4 deep), front face toward +z.
//   UR.rest      where the BOTTOM of the cylinder rests on the niche floor (cylinder 0.34 long, lying along x, radius up to 0.09). The hole is left empty.
//   UR.draw      a point just in front of the hole, for hands / the cylinder when he has drawn it out.
// CAMS (UR.cams): wide (whole ziggurat, consul about a quarter of the frame height), dig (mid), niche (close: hole and the face of an actor at UR.trench), each
//   { at, az, dist, h, lookH, fov, roll, pos, look }. Proven for az -20..20 round dig. Props that must take the same light: litMaterial(THREE).
// This file imports nothing and touches no browser global at top level (acting.mjs and perf modules load it in node).
export const GROUND = -0.8;
const G = GROUND, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };
const cam0 = (at, az, dist, h, lookH, fov, roll = 0) => ({ at, az, dist, h, lookH, fov, roll, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });

// niche: centre x, centre height over the ground, z of the foundation face, half width, half height, depth
const N = { x: 1.34, y: 0.55, z: -0.72, hw: 0.25, hh: 0.16, d: 0.4 };
const TR = { x0: 0.74, x1: 2.5, z1: 0.62 };   // trench: inner side faces and front edge (the back is the niche face)
export const UR = {
  consul: [0.14, G, 0.3], sand: [0.45, G + 0.25, 0.42], trench: [1.9, G, -0.34],
  niche: [N.x, G + N.y, N.z], rest: [N.x, G + N.y - N.hh, N.z - 0.13], draw: [N.x + 0.08, G + N.y, N.z + 0.16],
  cams: {
    wide: cam0([0.12, G, 0.3], 1, 4.05, 1.3, 1.02, 50),
    dig: cam0([0.72, G, -0.25], 2, 5.1, 1.75, 0.58, 40),
    niche: cam0([1.63, G, -0.55], -7, 3.45, 1.12, 0.45, 35),
  },
};
export const UR_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'urDig' };
export const UR_MOODS = { urDay: { gain: '#fff8ea', lift: '#030200', sat: 1.1, exposure: 1.0, vig: 0.2, hour: 11.4, fjGain: '#fffdf6', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#e8dcc0' } };
export const urMood = (o = {}) => ({ ...UR_MOODS.urDay, ...o });

// ---- light: one sun (from front left, high), sky ambient, warm sand bounce. Shadows are baked per block (aS).
const unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
const SUN = unit([-0.7, 0.62, 0.36]), AMB = [0.23, 0.29, 0.44], SUNC = [1.36, 1.13, 0.79], BNC = [0.22, 0.14, 0.07];
const v3 = (a) => `vec3(${a.map((q) => q.toFixed(4)).join(',')})`;
export function litMaterial(THREE, { shadow = false, ...o } = {}) {
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, ...o }), inv = { value: new THREE.Matrix4() }; if (shadow) m.defines = { HAS_S: 1 };
  m.userData.uInv = inv;
  m.onBeforeCompile = (s) => {
    s.uniforms.uInv = inv;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSN; varying float vSh; uniform mat4 uInv;\n#ifdef HAS_S\nattribute float aS;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n mat4 sM = uInv * modelMatrix * instanceMatrix;\n#else\n mat4 sM = uInv * modelMatrix;\n#endif\n vSN = mat3(sM) * normal;\n#ifdef HAS_S\n vSh = aS;\n#else\n vSh = 1.;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSN; varying float vSh;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); diffuseColor.rgb *= ${v3(AMB)} * (0.84 + 0.26 * N.y + 0.08 * N.z) + ${v3(BNC)} * (0.6 - 0.4 * N.y) + ${v3(SUNC)} * max(0., dot(N, ${v3(SUN)})) * vSh;`);
  };
  m.customProgramCacheKey = () => `urd${shadow ? 's' : ''}`; return m;
}

// ---- the big shapes [x0, x1, y0, y1, z0, z1] (heights over the ground): used to build and to cast the sun shadow
const ZX = 0.05;
const TIERS = [
  { x0: ZX - 2.45, x1: ZX + 2.45, y0: 0, y1: 1.95, zf: -6.5, zb: -10.3, batter: 0.13, sd: 1 },
  { x0: ZX - 1.72, x1: ZX + 1.72, y0: 1.92, y1: 3.3, zf: -7.25, zb: -9.9, batter: 0.13, sd: 2 },
  { x0: ZX - 1.05, x1: ZX + 0.95, y0: 3.27, y1: 4.2, zf: -7.9, zb: -9.5, batter: 0.13, sd: 3 },
];
const STAIR = { hw: 0.5, z0: -3.8, z1: -6.6, h: 1.95, steps: 18 };
const SPUR = { x0: 0.56, x1: 2.92, zb: -1.62, h: 1.34 };
const topL = (x) => SPUR.h - 0.36 * ss(1.0, 0.62, x) - 0.2 * ss(2.4, 2.9, x) + 0.11 * (Math.round(3 * vn(x * 3.1, 0.5, 61)) - 1.5) * (x < 1.0 || x > 1.8 ? 1 : 0.35);   // ragged crown of the spur
const BOXES = (() => {
  const B = [];
  for (const T of TIERS) B.push([T.x0 + 0.12, T.x1 - 0.12, T.y0, T.y1 - 0.1, T.zb, T.zf - 0.1]);
  for (let i = 0; i < STAIR.steps; i += 2) { const dz = (STAIR.z0 - STAIR.z1) / STAIR.steps; B.push([ZX - STAIR.hw - 0.2, ZX + STAIR.hw + 0.2, 0, STAIR.h * (i + 1) / STAIR.steps, STAIR.z1, STAIR.z0 - i * dz]); }
  B.push([SPUR.x0 + 0.1, SPUR.x1 - 0.1, 0, SPUR.h - 0.28, SPUR.zb, N.z - 0.04]);
  B.push([TR.x0 - 0.13, TR.x0 - 0.01, 0, 0.3, N.z, TR.z1], [TR.x1 + 0.01, TR.x1 + 0.13, 0, 0.46, N.z, TR.z1]);
  return B;
})();
const CANVAS = { x: -1.62, z: -3.7, hx: 0.66, hz: 0.55, y: 1.36 };
/** 0.1 in shadow .. 1 in sun, for a point (x, height, z) */
const sunAt = (x, y, z) => {
  const D = SUN, o = [x + D[0] * 0.03, y + D[1] * 0.03, z + D[2] * 0.03];
  for (const b of BOXES) { let t0 = 0, t1 = 40; for (let a = 0; a < 3 && t0 <= t1; a++) { const p = (b[a * 2] - o[a]) / D[a], q = (b[a * 2 + 1] - o[a]) / D[a]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 <= t1) return 0.1; }
  const C = CANVAS, t = (C.y - y) / D[1]; if (t > 0.02 && Math.abs(x + D[0] * t - C.x) < C.hx && Math.abs(z + D[2] * t - C.z) < C.hz) return 0.22;
  return 1;
};

export function urSets({ THREE, tools, hh }) {
  void hh; const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  function makeUrDig(grp) {
    const { canvasTex } = tools(grp), lit = litMaterial(THREE, { shadow: true }), flat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    const L = [], S = [];   // lit blocks / self-lit (clouds, far haze, niche dark)
    /** block: x z centre, y bottom over the ground, m brightness, s sun 0..1 (null = ray test), ry, rz */
    const add = (t, x, y, z, w, h, d, { m = 1, s = null, ry = 0, rz = 0, rx = 0 } = {}) => L.push([t, x, G + y + h / 2, z, w, h, d, ry, m, s ?? sunAt(x, y + h * 0.55, z + d * 0.5), rz, rx]);
    const self = (t, x, y, z, w, h, d, m = 1, ry = 0) => S.push([t, x, G + y + h / 2, z, w, h, d, ry, m, 1, 0, 0]);
    const HAZE = new THREE.Color('#e9e2cc'), hz = (tone, k) => `#${_c.set(tone).lerp(HAZE, k).getHexString()}`;
    // ---- sky
    const sky = new THREE.Mesh(new THREE.SphereGeometry(85, 48, 32), new THREE.MeshBasicMaterial({ fog: false, side: THREE.BackSide, transparent: true, depthWrite: false, map: canvasTex(2048, 1024, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#2b6fc2'], [0.26, '#4d8fd4'], [0.38, '#80b4e4'], [0.45, '#b4d3e8'], [0.49, '#e4e3d2'], [0.52, '#dcc99c'], [1, '#b89c6c']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
    }) })); sky.position.y = G; sky.renderOrder = -10; grp.add(sky);
    for (const [ad, y, s] of [[-24, 21, 1.2], [20, 27, 1.5], [44, 15, 1.0], [-50, 30, 1.3], [3, 36, 1.0]]) { const a = ad * Math.PI / 180, ox = Math.sin(a) * 66, oz = -Math.cos(a) * 66; for (let j = 0; j < 9; j++) { const u = (j - 4) / 4.5, e = 1 - u * u, w = (1.8 + 1.8 * hash(ad + j * 1.7)) * s, x = ox + u * 6 * s * Math.cos(a), z = oz + u * 6 * s * Math.sin(a); self('#dce7ee', x, y - 0.18 * s, z, w * 0.94, 0.2 * s, 1); self('#f8f8f2', x, y, z, w, (0.2 + 0.35 * e) * s, 1.2); if (hash(ad + j * 2.9) < 0.3 + 0.4 * e) self('#ffffff', x + 0.3, y + (0.2 + 0.35 * e) * s, z, w * 0.55, 0.3 * e * s, 1); } }

    // ---- mud brick. Sun-dried (warm buff) and baked (redder) courses
    const MUD = ['#bd8652', '#b07a47', '#c8935d', '#a57041', '#b9814c'], BAKED = ['#a65f3a', '#995533', '#b16b43', '#8e4e30', '#aa663f'], PALE = ['#d6ab75', '#cb9e69', '#ddb582'], JOINT = '#6e4d31';
    const tone = (x, y, sd) => { const j = hash(x * 13.7 + y * 91.3 + sd), band = Math.floor(y / 0.42 + 0.25 * vn(x * 0.7, y, sd)); if (vn(x * 1.6, y * 2.2, sd + 5) > 0.86) return pick(PALE, j); const p = band % 4 === 0 ? BAKED : MUD; return pick([p[0], p[0], p[2], p[4]], j); };
    /** courses of bricks on a wall. put(u, y, out, w, h, depth) places one; face(u, y) = how far it stands out; keep(u, y) false = hole */
    function wall(u0, u1, y0, y1, bw, bh, sd, put, { keep, top, face } = {}) {
      const n = Math.max(1, Math.round((y1 - y0) / bh)), b = (y1 - y0) / n;
      for (let r = 0; r < n; r++) { const y = y0 + r * b; let u = u0, i = 0; const off = (r % 2) * bw * 0.5;
        while (u < u1 - 0.005) { let w = i === 0 && off ? off : bw * (0.86 + 0.28 * hash(sd + r * 3.1 + i * 7.7)); if (u1 - u - w < bw * 0.35) w = u1 - u; const c = u + w / 2, j = hash(sd * 1.7 + r * 5.9 + i * 11.3);
          u += w; i++; if (top && y + b * 0.5 > top(c)) continue; if (keep && !keep(c, y + b / 2)) continue;
          put(c, y, (face ? face(c, y) : 0) + 0.022 * (j - 0.5), w - 0.006, b - 0.006, tone(c, y, sd), 0.9 + 0.18 * hash(j * 57)); } }
    }
    // ---- the ziggurat: three battered terraces with flat buttresses, weep holes and broken crowns
    for (const T of TIERS) {
      const H = T.y1 - T.y0, big = T.y0 === 0, bw = 0.21, bh = 0.105, PW = 0.56;
      const inset = (y) => T.batter * (y - T.y0) / H * 1.6;
      const butt = (u) => { const q = ((u - T.x0 + 0.06) % PW + PW) % PW; return q < 0.32 ? 0.14 : 0; };
      const crown = (u) => T.y1 - (big ? 0.21 : 0.3) * ss(0.7, 0.84, vn(u * 1.1, 2.3, T.sd * 7)) - (T.sd === 3 ? 0.32 * ss(T.x1 - 0.7, T.x1, u) : 0);
      // eroded bite out of the face
      const bite = (u, y) => (vn(u * 1.3, y * 1.7, T.sd + 20) > 0.8 ? -0.08 : 0) + (y < T.y0 + 0.3 && vn(u * 3, y * 4, T.sd + 30) > 0.62 ? -0.06 : 0);
      wall(T.x0, T.x1, T.y0, T.y1, bw, bh, T.sd, (u, y, o, w, h, t, m) => { const x = ZX + (u - ZX) * (1 - 2 * inset(y) / (T.x1 - T.x0)), z = T.zf - inset(y) + o; add(t, x, y, z - 0.13, w, h, 0.26, { m: m * (butt(u) ? 1.08 : 0.76) * (0.82 + 0.18 * ss(T.y0, T.y0 + 0.5, y)) * [0.93, 1.04, 1.12][T.sd - 1] }); },
        { top: crown, face: (u, y) => (y < crown(u) - 0.3 ? butt(u) : 0) + bite(u, y), keep: (u, y) => !(big && Math.abs(y - 1.42) < 0.05 && !butt(u) && Math.floor((u - T.x0) / PW) % 2 === 0 && Math.abs(((u - T.x0) % PW) - 0.43) < 0.11) });
      for (const [x, f] of [[T.x0, -1], [T.x1, 1]]) wall(T.zb, T.zf - 0.2, T.y0, T.y1, 0.3, 0.13, T.sd + 3 + f, (u, y, o, w, h, t, m) => add(t, x + f * (o - inset(y) - 0.13), y, u, 0.26, h, w, { m: m * 0.92 }), { top: (u) => crown(x + u * 0.37) });
      // core (seen through broken bricks) and the terrace floor
      add(JOINT, (T.x0 + T.x1) / 2, T.y0, (T.zf + T.zb) / 2 - 0.17, T.x1 - T.x0 - 0.6, H - 0.2, T.zf - T.zb - 0.4, { s: 0.3 });
      for (let x = T.x0 + 0.1; x < T.x1 - 0.1; x += 0.24) for (let z = T.zf - 0.2 - T.batter * 1.6; z > T.zf - 1.1; z -= 0.24) add(pick(PALE.concat(MUD), hash(x * 7 + z * 3 + T.sd)), x + 0.02, Math.min(crown(x), T.y1) - 0.17 + 0.05 * hash(x * 3 + z), z, 0.25, 0.14, 0.25, { m: 1.06 });
      for (let x = T.x0 + 0.1; x < T.x1 - 0.05; x += 0.2) if (hash(x * 8.3 + T.sd) > 0.05) { const y = crown(x), X = ZX + (x - ZX) * (1 - 2 * inset(y) / (T.x1 - T.x0)); add(pick(PALE, hash(x * 5 + T.sd)), X, y - 0.06, T.zf - inset(y) - 0.04, 0.197, 0.1, 0.34, { m: 1.12 }); add('#6e4229', X, y - 0.15, T.zf - inset(y) - 0.1, 0.2, 0.09, 0.28, { m: 0.9 }); }
      // fallen heaps on the terrace edge
      for (let i = 0; i < (big ? 22 : 12); i++) { const x = T.x0 + 0.2 + (T.x1 - T.x0 - 0.4) * hash(i * 3.3 + T.sd), z = T.zf - 0.25 - 0.45 * hash(i * 5.1 + T.sd); if (Math.abs(x - ZX) < 0.6 && big) continue; add(pick(MUD, hash(i)), x, crown(x) - 0.08, z, 0.08 + 0.1 * hash(i * 7), 0.06 + 0.07 * hash(i * 9), 0.1, { ry: hash(i * 2) * 3 }); }
    }
    // ragged teeth of the top storey
    for (const [x, w, h] of [[-0.85, 0.5, 0.42], [-0.45, 0.32, 0.66], [-0.12, 0.26, 0.3], [0.55, 0.3, 0.2]]) for (let y = 0; y < h; y += 0.105) for (let u = 0; u < w * (1 - 0.6 * y / h); u += 0.17) add(tone(x + u, y, 9), ZX + x * 0.85 + u, 4.05 + y, -8.2, 0.165, 0.1, 0.34, { m: 0.95 + 0.1 * hash(u * 9 + y) });
    // ---- the long central stair with its two cheek walls
    { const n = STAIR.steps, dz = (STAIR.z0 - STAIR.z1) / n, sh = STAIR.h / n;
      for (let i = 0; i < n; i++) { const z = STAIR.z0 - (i + 0.5) * dz, y = (i + 1) * sh, worn = 0.02 * (vn(i * 0.7, 0.2, 71) - 0.5);
        for (let x = -STAIR.hw, k = 0; x < STAIR.hw - 0.01; k++) { const w = Math.min(0.2, STAIR.hw - x), j = hash(i * 7 + k * 3); add(pick(PALE, j), ZX + x + w / 2, y - 0.2 + worn - (j > 0.9 ? 0.035 : 0), z, w - 0.005, 0.2, dz + 0.005, { m: 0.92 + 0.14 * hash(j * 31) }); x += w; }
        add('#8d6238', ZX, y - sh, z + dz / 2 - 0.012, STAIR.hw * 2, sh * 0.55, 0.032);
        add(JOINT, ZX, 0, z, STAIR.hw * 2, Math.max(0.01, y - 0.2), dz, { s: 0.2 });
        for (const f of [-1, 1]) { const top = y + 0.16, x = ZX + f * (STAIR.hw + 0.12); for (let q = 0; q < top - 0.01; q += 0.105) add(tone(z, q, 40 + f), x + 0.012 * (hash(i + q * 7) - 0.5), q, z, 0.24, Math.min(0.1, top - q), dz - 0.004, { m: 0.86 + 0.16 * hash(i * 3 + q * 11) }); add(pick(PALE, hash(i * 2 + f)), x, top, z, 0.28, 0.05, dz + 0.01, { m: 1.02 }); } } }

    // ---- the foundation spur at the corner: brick face with the niche in it
    const zF = N.z, inNiche = (u, y) => Math.abs(u - N.x) < N.hw && Math.abs(y - N.y) < N.hh;
    { const y0 = N.y - N.hh, y1 = N.y + N.hh, bh = (y1 - y0) / 3;
      const put = (u, y, o, w, h, t, m) => add(t, u, y, zF + o - 0.11, w, h, 0.22, { m: m * (0.8 + 0.2 * ss(0, 0.35, y)) });
      const near = (u) => Math.abs(u - N.x) < 0.5;
      // below and above the hole, then left and right of it, so the hole edges are exact
      wall(SPUR.x0, SPUR.x1, 0, y0, 0.2, y0 / 4, 51, put, { face: (u) => (near(u) ? 0 : 0.03 * (vn(u * 4, 1, 52) - 0.5) * 2) });
      wall(SPUR.x0, N.x - N.hw, y0, y1, 0.2, bh, 52, put); wall(N.x + N.hw, SPUR.x1, y0, y1, 0.2, bh, 53, put);
      wall(SPUR.x0, SPUR.x1, y1, y1 + 0.085, 0.2, 0.085, 57, put, { keep: (u) => Math.abs(u - N.x) > 0.4 }); wall(N.x - 0.5, N.x - 0.335, y1, y1 + 0.085, 0.17, 0.085, 58, put); wall(N.x + 0.335, N.x + 0.5, y1, y1 + 0.085, 0.17, 0.085, 59, put);
      wall(SPUR.x0, SPUR.x1, y1 + 0.085, SPUR.h + 0.3, 0.2, 0.108, 54, put, { top: topL, face: (u, y) => (vn(u * 2.6, y * 4, 55) > 0.72 && !near(u) ? -0.07 : 0) });
      // lintel and sill: one long pale brick each, a little proud, so the square hole reads
      add('#e6c590', N.x, y1, zF - 0.09, N.hw * 2 + 0.17, 0.082, 0.22); add('#d9b47e', N.x - 0.17, y0 - 0.052, zF - 0.095, 0.26, 0.05, 0.23); add('#d2aa74', N.x + 0.13, y0 - 0.052, zF - 0.095, 0.33, 0.05, 0.228);
      // inside: dark reveals, floor a touch warmer, black back
      const D = N.d;
      self('#1a0f08', N.x, y0 - 0.02, zF - D - 0.04, N.hw * 2 + 0.06, N.hh * 2 + 0.04, 0.05);
      self('#8a623c', N.x, y0 - 0.04, zF - 0.075, N.hw * 2, 0.04, 0.13); self('#57391f', N.x, y0 - 0.04, zF - 0.27, N.hw * 2, 0.04, 0.26);
      for (const f of [-1, 1]) { self('#6b482b', N.x + f * (N.hw + 0.02), y0, zF - 0.14, 0.045, N.hh * 2, 0.16); self('#38230f', N.x + f * (N.hw + 0.02), y0, zF - 0.32, 0.046, N.hh * 2, 0.22); }
      self('#24150a', N.x, y1, zF - 0.21, N.hw * 2, 0.04, 0.32);
      // the brick he has just taken out, lying by the foot of the wall
      add('#cf9f69', N.x - 0.33, 0.003, zF + 0.17, 0.24, 0.1, 0.13, { ry: 0.45, s: 1 }); add('#b88a58', N.x - 0.4, 0.004, zF + 0.36, 0.08, 0.05, 0.07, { ry: 1.2, s: 1 });
      // body behind the face, its sides and ragged top
      add(JOINT, (SPUR.x0 + N.x - N.hw - 0.05) / 2, 0, (zF + SPUR.zb) / 2 - 0.12, N.x - N.hw - 0.05 - SPUR.x0 - 0.06, SPUR.h - 0.42, zF - SPUR.zb - 0.24, { s: 0.25 });
      add(JOINT, (N.x + N.hw + 0.05 + SPUR.x1) / 2, 0, (zF + SPUR.zb) / 2 - 0.12, SPUR.x1 - N.x - N.hw - 0.11, SPUR.h - 0.42, zF - SPUR.zb - 0.24, { s: 0.25 });
      add(JOINT, N.x, N.y + N.hh + 0.04, (zF + SPUR.zb) / 2 - 0.12, N.hw * 2 + 0.2, 0.3, zF - SPUR.zb - 0.24, { s: 0.25 });
      for (const [x, f] of [[SPUR.x0, -1], [SPUR.x1, 1]]) wall(SPUR.zb, zF - 0.16, 0, SPUR.h, 0.22, 0.108, 56 + f, (u, y, o, w, h, t, m) => add(t, x + f * (o - 0.11), y, u, 0.22, h, w, { m }), { top: (u) => topL(x) - 0.12 * Math.max(0, zF - u - 0.3) });
      for (let x = SPUR.x0 + 0.08; x < SPUR.x1 - 0.04; x += 0.16) for (let z = zF - 0.16; z > SPUR.zb; z -= 0.17) { const j = hash(x * 9.1 + z * 4.7); add(pick(PALE.concat(MUD), j), x, topL(x) - 0.17 + 0.1 * vn(x * 4, z * 4, 58) - 0.05, z, 0.165, 0.12, 0.17, { ry: (j - 0.5) * 0.25 }); }
      // a few loose bricks and a sand cap on the crown
      for (let i = 0; i < 26; i++) { const x = SPUR.x0 + 0.1 + (SPUR.x1 - SPUR.x0 - 0.2) * hash(i * 4.1), z = zF - 0.05 - 0.6 * hash(i * 6.7); add(pick(MUD, hash(i * 3)), x, topL(x) - 0.045, z, 0.07 + 0.1 * hash(i), 0.05 + 0.05 * hash(i * 2), 0.09, { ry: hash(i * 8) * 3 }); }
    }
    // ---- the trench: brick-lined sides, a low front kerb, trodden floor
    for (const [x, f, h, sd] of [[TR.x0, -1, 0.36, 81], [TR.x1, 1, 0.52, 83]]) wall(zF, TR.z1 + 0.04, 0, h, 0.2, 0.085, sd, (u, y, o, w, hgt, t, m) => add(t, x + f * (0.065 + o * 0.4), y, u, 0.13, hgt, w, { m: m * (0.78 + 0.45 * y) }), { top: (u) => h - 0.17 * ss(-0.1, 0.6, u) + 0.05 * (vn(u * 5, 1, sd) - 0.5) });
    wall(TR.x0, TR.x1, 0, 0.13, 0.2, 0.065, 85, (u, y, o, w, h, t, m) => add(t, u, y - 0.01, TR.z1 + 0.06 + o, w, h, 0.12, { m }), { keep: (u) => hash(u * 17) > 0.12 });
    // ---- ground: sand, banked round the trench and drifted against the brick
    const SAND = ['#e4c696', '#ddbd8c', '#ead0a4', '#d5b382', '#e1c291'];
    const bank = (x, z) => {
      let h = 0; const inX = x > TR.x0 - 0.14 && x < TR.x1 + 0.14;
      if (z > zF - 0.1 && z < TR.z1 + 0.5 && !inX) { const d = x < TR.x0 ? TR.x0 - 0.14 - x : x - TR.x1 - 0.14, H = x < TR.x0 ? 0.19 : 0.36; h = H * ss(0.3, 0, d) * ss(TR.z1 + 0.45, TR.z1 - 0.45, z) * (0.6 + 0.8 * vn(x * 5, z * 5, 91)); }
      const dz = z - TIERS[0].zf, ex = Math.max(0, Math.abs(x - ZX) - 2.85);
      if (z < -3 && Math.abs(x - ZX) > STAIR.hw + 0.24) h = Math.max(h, 0.55 * ss(1.5, 0, dz) * ss(0.9, 0, ex) * (0.35 + 1.1 * vn(x * 1.3, z, 92)));
      const sx = Math.max(SPUR.x0 - x, x - SPUR.x1, 0), sz = Math.max(SPUR.zb - z, z - zF, 0);
      if (sx > 0.07 || sz > 0.07 || z < SPUR.zb) h = Math.max(h, 0.3 * ss(0.8, 0, Math.hypot(sx, sz)) * (0.4 + vn(x * 2, z * 2, 93)));
      return h;
    };
    const dune = (x, z) => 0.012 * Math.sin(z * 8 + 1.7 * Math.sin(x * 1.2) + x * 0.9) + 0.45 * ss(4, 11, Math.abs(x - ZX)) * vn(x * 0.35, z * 0.35, 94) + 0.6 * ss(5, 14, z) * vn(x * 0.3, z * 0.3, 95);
    const tile = (x, z, s) => { const inT = x > TR.x0 - 0.06 && x < TR.x1 + 0.06 && z > zF - 0.1 && z < TR.z1, j = hash(x * 4.7 + z * 9.1), w = Math.sin(z * 8 + 1.7 * Math.sin(x * 1.2) + x * 0.9);
      const top = inT ? 0.004 * (j - 0.5) : bank(x, z) + (Math.hypot(x - 0.2, z - 0.3) < 1 ? 0 : dune(x, z)) + 0.008 * (j - 0.5);
      add(inT ? pick(['#a97c4e', '#9f7346', '#b38656'], j) : pick(SAND, vn(x * 1.2, z * 1.2, 96) * 0.6 + 0.4 * j), x, -0.45, z, s, 0.45 + top, s, { m: (inT ? 0.9 : (0.93 + 0.055 * w) * (1 - 0.13 * ss(0.5, 0.75, vn(x * 1.1 + 4, z * 2.3, 97)))) * (0.97 + 0.06 * hash(j * 31)), s: Math.max(0.25, sunAt(x, Math.max(0, top) + 0.02, z - s * 0.4)) }); };
    for (let x = -3.0; x < 4.0; x += 0.1) for (let z = -2.4; z < 2.2; z += 0.1) tile(x + 0.05, z + 0.05, 0.101);
    for (let x = -6.6; x < 7.4; x += 0.2) for (let z = -7; z < 8; z += 0.2) if (!(x > -3.01 && x < 3.99 && z > -2.41 && z < 2.19)) tile(x + 0.1, z + 0.1, 0.201);
    for (let x = -18; x < 18; x += 0.6) for (let z = -18; z < 14; z += 0.6) if (!(x > -6.7 && x < 7.3 && z > -7.1 && z < 7.9)) tile(x + 0.3, z + 0.3, 0.602);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(86, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e0bc84', fog: false })); disc.position.y = G - 0.3; grp.add(disc);
    // ripples, pebbles, potsherds, fallen bricks
    const clear = (x, z) => Math.hypot(x - UR.consul[0], z - UR.consul[2]) < 0.34 || (x > TR.x0 - 0.1 && x < TR.x1 + 0.1 && z > zF && z < TR.z1 + 0.1);
    for (let i = 0; i < 1500; i++) { const x = -5 + 10 * hash(i * 1.31), z = -6 + 11 * hash(i * 2.71), s = 0.012 + 0.04 * hash(i * 5.3) ** 3; if (clear(x, z)) continue; add(pick(['#cda877', '#b79266', '#e6cfa4', '#a5805a', '#b9704a'], hash(i * 7.1)), x, bank(x, z) - 0.004, z, s * 1.3, s * 0.75, s, { ry: i }); }
    for (const [x, z, n, r, sd] of [[-2.2, -5.6, 60, 0.9, 1], [2.3, -5.7, 60, 0.8, 2], [-0.85, -5.0, 24, 0.4, 3], [1.1, -4.2, 20, 0.4, 4], [3.2, -1.7, 34, 0.5, 5], [-3.0, -2.2, 16, 0.4, 6], [0.3, -1.6, 18, 0.35, 7], [-1.9, 0.9, 9, 0.35, 8], [2.9, 1.3, 12, 0.35, 9]])
      for (let i = 0; i < n; i++) { const a = hash(i * 2.3 + sd) * 6.283, q = r * hash(i * 4.9 + sd), X = x + Math.sin(a) * q * 1.4, Z = z + Math.cos(a) * q, big = hash(i * 6.1 + sd); add(pick(MUD.concat(BAKED), hash(i * 3.1 + sd)), X, bank(X, Z) - 0.01 + 0.16 * (1 - q / r) * hash(i + sd), Z, 0.07 + 0.14 * big, 0.04 + 0.07 * big, 0.07 + 0.07 * big, { ry: a * 3, rz: (hash(i * 8 + sd) - 0.5) * 0.5 }); }
    for (let i = 0; i < 90; i++) { const x = TR.x0 + 0.06 + (TR.x1 - TR.x0 - 0.12) * hash(i * 2.9), front = i % 3 === 0, z = front ? TR.z1 - 0.05 - 0.2 * hash(i * 7.3) : zF + 0.05 + 0.25 * hash(i * 4.1) ** 2, q = 0.015 + 0.05 * hash(i * 5.7) ** 2; if (Math.hypot(x - UR.trench[0], z - UR.trench[2]) < 0.2) continue; add(pick(MUD.concat(PALE), hash(i)), x, 0, z, q * 1.4, q * 0.8, q, { ry: i, rz: (hash(i * 3) - 0.5) * 0.4 }); }
    // foreground: fallen bricks near the lens
    for (const [x, z, sd] of [[-0.62, 2.15, 1], [1.02, 2.3, 2], [-0.85, 1.45, 3], [1.85, 1.35, 4], [3.1, 1.9, 5]]) for (let i = 0; i < 9; i++) { const a = hash(i * 2.3 + sd) * 6.283, q = 0.26 * hash(i * 4.9 + sd), big = i < 3; add(pick(MUD.concat(BAKED), hash(i * 3.1 + sd)), x + Math.sin(a) * q, i === 2 ? 0.07 : -0.008, z + Math.cos(a) * q * 0.7, big ? 0.21 : 0.07, big ? 0.095 : 0.045, big ? 0.11 : 0.06, { ry: a * 2, rz: i === 2 ? 0.25 : 0, s: 1 }); }
    // dry tufts
    for (const [x, z, n] of [[-1.25, 0.75, 26], [3.05, 0.5, 30], [-2.7, -1.0, 34], [3.5, -3.6, 40], [-3.6, -5.6, 40], [1.35, 2.05, 26], [-0.4, 2.55, 22], [2.0, 2.0, 20], [-0.75, 2.3, 18]]) for (let i = 0; i < n; i++) { const a = i * 2.4 + x, lean = 0.2 + 0.7 * hash(i * 1.9 + x), L2 = 0.09 + 0.17 * hash(i * 3.3 + z), bx = x + 0.07 * Math.sin(a), bz = z + 0.07 * Math.cos(a); add(pick(['#a89a5a', '#bcae6c', '#8f8a50', '#c9b77a'], hash(i + z)), bx + Math.sin(a) * L2 * lean * 0.5, bank(x, z) - 0.02, bz + Math.cos(a) * L2 * lean * 0.5, 0.014, L2, 0.014, { rz: -Math.sin(a) * lean * 0.7, rx: Math.cos(a) * lean * 0.7 }); }

    // ---- camp things
    const WOOD = ['#8a5a32', '#7b4f2b', '#98653a'], REED = ['#b88a48', '#a77a3c', '#c79a56', '#96692f'], ROPE = ['#d8c090', '#c9b07c'];
    /** woven basket: rings of small blocks; full = sand heaped in it */
    const basket = (x, z, r, h, sd, full = 1, y = null) => { const y0 = y ?? bank(x, z), n = Math.round(r * 90), rows = Math.round(h / 0.035);
      for (let k = 0; k < rows; k++) { const q = r * (0.76 + 0.24 * k / (rows - 1)); for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * 6.283; add(pick(REED, hash(sd + i * 3.1 + k * 7)), x + Math.sin(a) * q, y0 + k * 0.035, z + Math.cos(a) * q, 6.4 * q / n, 0.033, 0.028, { ry: a, m: k === rows - 1 ? 1.15 : 0.94 + 0.14 * ((i + k) % 2), s: sunAt(x, y0 + h, z + r) }); } }
      if (full) for (let k = 0; k < 3; k++) { const q = r * (0.85 - 0.25 * k); add(pick(SAND, hash(sd + k)), x, y0 + h - 0.05 + k * 0.03, z, q * 1.5, 0.033, q * 1.5, { ry: 0.6 * k + sd }); add(pick(SAND, hash(sd + k + 3)), x, y0 + h - 0.052 + k * 0.03, z, q * 1.5, 0.033, q * 1.5, { ry: 0.6 * k + sd + 0.785 }); }
      else add('#5a3c1e', x, y0 + h * 0.45, z, r * 1.4, 0.02, r * 1.4, { s: 0.3 });
    };
    basket(0.58, 0.82, 0.15, 0.2, 1); basket(2.72, 0.5, 0.16, 0.22, 2); basket(-1.12, -0.2, 0.14, 0.19, 3); basket(-1.42, 0.12, 0.13, 0.17, 4, 0); basket(0.92, -0.45, 0.11, 0.14, 5, 0, 0);
    basket(-0.56, 1.62, 0.13, 0.17, 7); for (let i = 0; i < 16; i++) add(WOOD[0], 0.42 + i * 0.026, bank(0.6, 1.8) + 0.004, 1.92 - i * 0.017, 0.045, 0.03, 0.032, { ry: 0.58, s: 1 }); add('#6b645c', 0.89, 0.006, 1.62, 0.13, 0.026, 0.15, { ry: 0.58, s: 1 }); add(WOOD[2], 0.39, 0.012, 1.94, 0.035, 0.035, 0.11, { ry: 0.58, s: 1 });
    // pottery jar by the sunshade
    for (const [y, r] of [[0, 0.09], [0.05, 0.13], [0.1, 0.15], [0.15, 0.155], [0.2, 0.14], [0.25, 0.105], [0.3, 0.065], [0.35, 0.082]]) for (let i = 0; i < 4; i++) add(pick(BAKED, hash(y * 31)), -1.85, y, -0.55, r * 2, 0.052 - 0.001 * i, r * 0.83, { ry: i * 0.785 });
    // rope coil on the left kerb side, and a rope hung over the spur
    for (let k = 0; k < 3; k++) { const r = 0.15 - 0.02 * k; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + k; add(ROPE[(i + k) % 2], 0.48 + Math.sin(a) * r, bank(0.48, -0.42) + k * 0.026, -0.42 + Math.cos(a) * r * 0.9, 0.036, 0.028, 0.03, { ry: a }); } }
    for (let i = 0; i < 34; i++) { const y = topL(2.66) - 0.03 - i * 0.028; add(ROPE[i % 2], 2.66 + 0.012 * Math.sin(i * 0.4), y, zF + 0.055 + 0.01 * Math.sin(i * 0.23), 0.026, 0.03, 0.026); }
    // wooden ladder leaning out of the trench
    { const a = [2.29, 0.0, -0.34], b = [2.29, 1.42, -0.69], n = 24, rx = Math.atan2(b[2] - a[2], b[1] - a[1]); for (const dx of [-0.13, 0.13]) for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; add(WOOD[0], a[0] + dx, lerp(a[1], b[1], k) - 0.031, lerp(a[2], b[2], k), 0.042, 0.064, 0.042, { rx, s: 1 }); }
      for (let i = 1; i < 8; i++) { const k = i / 8; add(WOOD[1 + (i % 2)], a[0], lerp(a[1], b[1], k) - 0.015, lerp(a[2], b[2], k) + 0.012, 0.29, 0.032, 0.045, { s: 1 }); } }
    // a spade stuck in the spoil heap, a short brush and a mallet by the niche
    for (let i = 0; i < 12; i++) add(WOOD[0], 2.78 + i * 0.012, 0.16 + i * 0.045, 0.08, 0.035, 0.05, 0.035, { rz: -0.26 }); add('#5c5650', 2.76, 0.07, 0.08, 0.13, 0.14, 0.03, { rz: -0.26 }); add(WOOD[2], 2.93, 0.7, 0.08, 0.11, 0.035, 0.035, { rz: -0.26 });
    add(WOOD[2], 0.98, 0.012, -0.3, 0.17, 0.028, 0.04, { ry: 0.7, s: 1 }); add('#d9c28c', 1.06, 0.004, -0.37, 0.06, 0.045, 0.06, { ry: 0.7, s: 1 });
    // ---- canvas sunshade on four poles, with a mat, a low chest and a water skin under it
    { const C = CANVAS; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = C.x + sx * (C.hx - 0.05), z = C.z + sz * (C.hz - 0.05), top = C.y + (sz > 0 ? -0.08 : 0.08); add(WOOD[1], x, 0, z, 0.05, top + 0.08, 0.05, { s: 1 }); for (let i = 1; i < 9; i++) add(ROPE[0], x + sx * i * 0.035, top * (1 - i / 9), z + sz * i * 0.02, 0.01, 0.17, 0.01, { rz: sx * 0.2, s: 1 }); }
      const nx = 14, nz = 8; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / nz * 2 - 1, y = C.y - 0.08 * v - 0.1 * (1 - u * u) * (1 - 0.3 * v * v); add(i % 4 === 1 ? '#a8492f' : i % 4 === 3 ? '#d9c49a' : '#efe2c0', C.x + u * C.hx, y, C.z + v * C.hz, 2 * C.hx / nx + 0.004, 0.028, 2 * C.hz / nz + 0.004, { s: 1, m: 0.95 + 0.07 * hash(i * 3 + j * 11) }); }
      for (let i = 0; i < nx * 2; i++) { const u = (i + 0.5) / nx - 1; add(i % 2 ? '#efe2c0' : '#a8492f', C.x + u * C.hx, C.y - 0.17 - 0.1 * (1 - u * u) * 0.7 - 0.03 * (i % 2), C.z + C.hz, C.hx / nx, 0.09 + 0.03 * (i % 2), 0.014, { s: 1 }); }
      for (let i = 0; i < 9; i++) add(i % 3 === 0 ? '#8f3b2a' : '#c9a66a', C.x - 0.4 + i * 0.1, 0.004, C.z + 0.05, 0.1, 0.014, 0.7);
      add('#6e4526', C.x - 0.15, 0.015, C.z - 0.2, 0.4, 0.2, 0.24); add('#86552e', C.x - 0.15, 0.215, C.z - 0.2, 0.43, 0.04, 0.27); for (const d of [-0.14, 0.14]) add('#b08a3c', C.x - 0.15 + d, 0.02, C.z - 0.075, 0.035, 0.22, 0.012);
      add('#e2cfa0', C.x - 0.2, 0.256, C.z - 0.2, 0.2, 0.025, 0.14, { ry: 0.2 }); add('#7a4a2a', C.x + 0.28, 0.015, C.z, 0.17, 0.14, 0.12, { ry: -0.4 }); add('#63391f', C.x + 0.28, 0.15, C.z, 0.07, 0.07, 0.06, { ry: -0.4 }); }
    // ---- two camels resting (folded legs, head up), facing each other a little
    const camel = (cx, cz, yaw, k, saddle) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = (t, x, y, z, w, h, d, m = 1) => add(t, cx + k * (x * c + z * s), k * y, cz + k * (-x * s + z * c), k * w, k * h, k * d, { ry: yaw, m, s: 1 });
      const F = '#95643a', F2 = '#83552f', F3 = '#a87647', DK = '#3f2a18';
      P(F, 0, 0.1, 0, 0.82, 0.3, 0.38); P(F3, 0, 0.38, 0, 0.7, 0.08, 0.3); P(F, -0.06, 0.45, 0, 0.36, 0.13, 0.27); P(F2, -0.08, 0.57, 0, 0.2, 0.09, 0.19);
      for (const z of [-0.2, 0.2]) { P(F2, 0.34, 0, z, 0.38, 0.11, 0.1); P(DK, 0.55, 0, z, 0.07, 0.08, 0.11); P(F2, -0.34, 0, z, 0.3, 0.2, 0.11); P(F2, -0.1, 0, z, 0.3, 0.09, 0.09); }
      P(F, 0.46, 0.18, 0, 0.18, 0.2, 0.2); P(F, 0.56, 0.3, 0, 0.14, 0.26, 0.15); P(F3, 0.6, 0.52, 0, 0.13, 0.24, 0.13); P(F, 0.68, 0.72, 0, 0.26, 0.15, 0.17); P(F3, 0.84, 0.72, 0, 0.1, 0.1, 0.13);
      for (const z of [-0.07, 0.07]) { P(F2, 0.6, 0.86, z, 0.04, 0.07, 0.035); P(DK, 0.73, 0.8, z * 1.28, 0.035, 0.035, 0.012); } P(DK, 0.893, 0.75, 0, 0.012, 0.03, 0.1);
      P(F2, -0.44, 0.14, 0, 0.05, 0.22, 0.05); P(DK, -0.45, 0.08, 0, 0.06, 0.08, 0.06);
      if (saddle) { P('#9c3f2c', -0.06, 0.465, 0, 0.42, 0.04, 0.405); P('#9c3f2c', -0.06, 0.26, 0.2, 0.42, 0.22, 0.012); P('#e0b45a', -0.06, 0.25, 0.202, 0.42, 0.035, 0.016); P('#2f5c6e', -0.06, 0.34, 0.204, 0.42, 0.03, 0.016); P('#6e4526', -0.06, 0.62, 0, 0.24, 0.07, 0.22); for (const x of [-0.17, 0.05]) P('#8a5a32', x, 0.66, 0, 0.04, 0.1, 0.05); } };
    camel(-0.98, -2.35, -0.12, 0.98, 1); camel(-1.9, -3.95, -0.45, 0.95, 0);
    // ---- far desert: old mounds (tells), dune ridges, a few date palms
    for (const [z, base, amp, sd, bw, k] of [[-19, 0.25, 1.1, 1, 0.55, 0.18], [-30, 0.8, 2.0, 4, 0.9, 0.36], [-48, 1.8, 3.2, 9, 1.6, 0.56]]) for (let x = -50; x < 50; x += bw) { const h = base + amp * vn(x * 0.13 + sd, 0.5, sd) ** 2 * 1.8, n = Math.max(1, Math.round(h / (bw * 0.45))); for (let i = 0; i < n; i++) self(hz(pick(['#d2a96f', '#c79e66', '#dbb47c'], hash(x * 3.1 + i * 7 + sd)), k), x, -0.3 + i * (h + 0.3) / n, z - i * 0.2 * bw, bw, (h + 0.3) / n + 0.01, 1.6, 0.94 + 0.1 * i / n); }
    for (const [x, z, h] of [[-8.5, -14, 2.1], [-7.4, -15.2, 1.6], [8.2, -13, 2.3], [9.4, -15, 1.7], [-11, -10, 1.8]]) { for (let y = 0, i = 0; y < h; y += 0.16, i++) self(hz(i % 2 ? '#8a6a44' : '#76593a', 0.15), x + 0.18 * (y / h) ** 2, y - 0.2, z, 0.17, 0.165, 0.17); for (let f = 0; f < 8; f++) { const a = f * 0.785; for (let i = 1; i < 7; i++) self(hz(f % 2 ? '#5f7a38' : '#6e8a42', 0.15), x + 0.18 + Math.sin(a) * i * 0.14, h - 0.2 + 0.11 * i - 0.028 * i * i, z + Math.cos(a) * i * 0.14, 0.27, 0.11, 0.27, 1 - 0.03 * i, a); } }

    // ---- meshes
    const inst = (A, mat, shadow) => { const g = geo.clone(), Sh = new Float32Array(A.length), im = new THREE.InstancedMesh(g, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s3 = new THREE.Vector3();
      A.forEach(([t, x, y, z, w, h, d, ry, m, s, rz, rx], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); Sh[i] = s; });
      if (shadow) g.setAttribute('aS', new THREE.InstancedBufferAttribute(Sh, 1)); im.frustumCulled = false; grp.add(im); return im; };
    inst(L, lit, true); inst(S, flat, false);
    // motivated light: soft heat glow in the sky toward the sun, and drifting dust low over the desert behind the actors
    const soft = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.45], [0.65, 0.1], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#fff0c8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.position.set(-24, G + 26, -60); glow.scale.set(44, 44, 1); glow.renderOrder = -8; grp.add(glow);
    const dust = [[-2.6, 0.45, -4.6, 3.6, 0.9], [2.9, 0.5, -5.0, 3.8, 1.0], [-4.5, 0.7, -10.6, 8, 1.6], [4.5, 0.6, -11, 8, 1.5], [0, 0.9, -16, 22, 2.6]].map(([x, y, z, w, h], i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#f4dcae', transparent: true, opacity: i < 2 ? 0.17 : 0.3, depthWrite: false, fog: false })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.userData = { x }; grp.add(m); return m; });
    const inv = new THREE.Matrix4();
    return { frame(k2, n, M, t) { grp.updateWorldMatrix(true, false); lit.userData.uInv.value.copy(inv.copy(grp.matrixWorld).invert()); dust.forEach((d, i) => { d.position.x = d.userData.x + 0.18 * Math.sin(t * 0.21 + i * 2.3); }); } };
  }
  return { makeUrDig };
}
