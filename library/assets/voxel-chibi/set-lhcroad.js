// @reel letter-he-carried
// set-lhcroad.js: a dusty gravel road in the dry hills of Asia Minor with a fork (ROOMS.lhcRoad). Proof: reels/_lhc_road_proof.
//   The road comes straight from the lens to the fork at the origin. LEFT goes down to a green easy valley (river, trees, warm light). RIGHT climbs, stony and bare,
//   to a walled house with one dark door on a hill, a snow-capped mountain behind. Nothing modern, no lettering, no crosses.
//
// HOW TO USE (perf file):  export const SET = 'fjallbacka', SPOT = 'lhcRoad';
//   import { LHC_ROAD, lhcRoadY, lhcRoadMood } from '../../../library/assets/voxel-chibi/set-lhcroad.js';
//   export const mood = () => lhcRoadMood('lhcRoadDay');        lhcRoadDay | lhcRoadDusk | lhcRoadNight
//   export const cam = () => LHC_ROAD.cams.fork;                fork | vista | face | night
//   Walking on a branch past the fork: pos [x, lhcRoadY(x, z), z] along LHC_ROAD.left / right / rightClimb.
// SIZES: chibi metres, ground y -0.8, a figure is about 1.0 m (lead 1.2). Camera az 0 looks toward -z. Flat clear ground |x| < 1.6, z -1.4..3.
// Mood keys beyond the standard ones (numbers 0..1, closed form in M): dusk, night. Light: every block is lit in stage space in its own shader (no scene lights).
// This file imports nothing and touches no browser global at top level (perf modules and acting.mjs load it in node).
export const GROUND = -0.8;
const G0 = GROUND;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };

// ---------------------------------------------------------------- road centre lines [x, z]
const MAIN = [[-2.2, 19], [-0.7, 15.5], [1.3, 11.6], [0.9, 8.6], [0, 6.4], [0, 0]];
const LEFT = [[0, 0], [-1.1, -1.2], [-2.7, -2.9], [-3.4, -3.6], [-3.5, -5.2], [-2.3, -7.2], [-1.45, -9.2], [-2.3, -11.2], [-3.5, -13.2], [-2.7, -16], [-4.0, -19.5], [-2.8, -24], [-4.5, -30]];
const RIGHT = [[0, 0], [1.0, -1.2], [2.0, -2.6], [2.6, -3.8], [2.7, -5.6], [1.8, -7.4], [1.8, -9.2], [3.2, -10.8], [3.4, -12.4], [1.9, -13.9], [1.9, -15.2], [3.2, -16.3], [3.05, -17.9]];
const segD = (x, z, P) => { let best = 1e9, at = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d < best) { best = d; at = i + u; } } return [best, at]; };

// ---------------------------------------------------------------- the land (height over the ground)
const HOUSE = { x: 3.15, z: -19.6, h: 3.1 };
const xAt = (P, z) => { for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1]; if (z <= az && z >= bz) return ax + (bx - ax) * (az - z) / (az - bz || 1); } return P[P.length - 1][0]; };
/** 0..1: the rocky nose between the two branches, just past the fork */
const wedge = (x, z) => { if (z > -1.5 || z < -8) return 0; const a = xAt(LEFT, z) + 0.5, b = xAt(RIGHT, z) - 0.48; return ss(0, 0.45, Math.min(x - a, b - x)) * ss(1.5, 2.6, -z) * (1 - ss(5.5, 8, -z)); };
function land(x, z) {
  if (z >= -1.4) return Math.abs(x) <= 2.15 || (z < 6.4 && Math.abs(x) < 2.6) ? 0 : clamp((Math.abs(x) - 2.15) / 3) * (0.55 * vn(x * 0.45, z * 0.45, 3) + 0.04 * Math.max(0, Math.abs(x) - 5));
  const d = -z - 1.4, s = ss(-1.2, 1.4, x + 0.12 * Math.max(0, -z - 6));                                   // s 0 = the valley side, 1 = the climbing side
  const low = -Math.min(1.25, 0.11 * Math.max(0, -z - 3)) + 0.05 * (vn(x * 0.7, z * 0.7, 5) - 0.5) * ss(-3, -6, z) + ss(-21, -34, z) * (1.4 + 3.0 * vn(x * 0.11 + 3, z * 0.09, 8)) + ss(-6, -14, x) * ss(-3, -12, z) * 2.2 * vn(x * 0.16, z * 0.16, 9);
  const rr = Math.hypot((x - HOUSE.x) * 0.9, (z - HOUSE.z) * 0.72), hill = HOUSE.h * ss(10.5, 2.6, rr);
  const [rd] = segD(x, z, RIGHT), rough = 0.4 * (vn(x * 1.1, z * 1.1, 11) - 0.45) * ss(0.55, 1.4, rd) * ss(2.4, 4.2, rr) * ss(1.6, 3.6, d);
  let high = Math.max(0.105 * Math.max(0, d - 0.2), hill) + rough + ss(6.5, 16, x) * 1.6 * vn(x * 0.19, z * 0.19, 13) * ss(1.5, 8, d);
  high = lerp(high, 0.3 + 1.2 * vn(x * 0.13, z * 0.13, 17), ss(-26, -36, z));
  return lerp(low, high, s) * ss(0, 1.4, d) + 0.3 * wedge(x, z) * (0.75 + 0.5 * vn(x * 2.2, z * 2.2, 19));
}
/** world y of the ground at stage (x, z): put actors on the branches with pos [x, lhcRoadY(x, z), z] */
export const lhcRoadY = (x, z) => G0 + land(x, z);

const camOf = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
const onRoad = (P) => P.map(([x, z]) => [x, G0 + land(x, z), z]);

/** Stage-local marks. fork = the origin; sign = the empty place for the sign post; walkIn = the straight approach; left / right = the spec branch points;
 *  leftWalk / rightClimb = the same branches carried on (into the valley / up to the door); house = foot of the dark door. */
export const LHC_ROAD = {
  fork: [0, G0, 0], sign: [-0.12, G0, -1.15], walkIn: [[0, G0, 6], [0, G0, 0.4]],
  left: [[0, G0, 0], [-1.1, G0, -1.2], [-3.4, G0 + land(-3.4, -3.6), -3.6]], right: [[0, G0, 0], [1.0, G0 + land(1, -1.2), -1.2], [2.6, G0 + land(2.6, -3.8), -3.8]],
  leftWalk: onRoad(LEFT), rightClimb: onRoad(RIGHT), house: [3.05, G0 + HOUSE.h, -18.3], clear: { x: 1.6, z0: -1.4, z1: 3 },
  cams: {
    fork: camOf([0, G0, 0], 0, 3.8, 0.95, 0.75, 44), vista: camOf([0, G0, 0], -8, 11, 3.0, 0.5, 50),
    face: camOf([0, G0, 0], 0, 2.0, 0.92, 0.84, 40), night: camOf([0, G0, 0], -20, 4, 1.05, 0.82, 46),
  },
};
export const LHC_ROAD_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-60, 60], room: 'lhcRoad' };
const BASE = { gain: '#fff6e6', lift: '#020200', sat: 1.12, exposure: 1.0, vig: 0.18, hour: 10.5, fjGain: '#fffdfa', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#dfe6dc', key: 1, dusk: 0, night: 0 };
export const LHC_ROAD_MOODS = {
  lhcRoadDay: { ...BASE },
  lhcRoadDusk: { ...BASE, gain: '#ffe8ca', lift: '#060300', vig: 0.24, fjGain: '#fff4e8', card: [1.0, 0.86, 0.69], fog: '#f0b98a', key: 0, dusk: 1 },
  lhcRoadNight: { ...BASE, gain: '#dfe6ff', lift: '#02040a', sat: 1.08, vig: 0.28, hour: 23.5, fjGain: '#eef2ff', card: [0.66, 0.74, 0.98], fog: '#1c2a55', key: 0, night: 1 },
};
export const lhcRoadMood = (name = 'lhcRoadDay', keys = {}) => ({ ...LHC_ROAD_MOODS[name], ...keys });

export function lhcRoadSets({ THREE, tools }) {
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();

  function makeLhcRoad(grp) {
    const { canvasTex } = tools(grp), G = G0;
    // ---------------------------------------------------------------- light: sky/ground ambient, one key, two local lamps, a light aerial perspective
    const U = { uAmbT: { value: new THREE.Vector3() }, uAmbB: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() }, uSd: { value: new THREE.Vector3(0, 1, 0) }, uHaze: { value: new THREE.Color() }, uHK: { value: 0.5 },
      uL: { value: [new THREE.Vector4(-2.8, G + 0.6, -10.5, 8), new THREE.Vector4(HOUSE.x - 0.75, G + HOUSE.h + 1.0, -17.75, 4.2)] }, uC: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
    const lit = () => {
      const m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(instanceMatrix) * normal;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform vec3 uAmbT, uAmbB, uSun, uSd, uHaze; uniform float uHK; uniform vec4 uL[2]; uniform vec3 uC[2];')
          .replace('#include <color_fragment>', `#include <color_fragment>
 vec3 N = normalize(vSN); vec3 li = mix(uAmbB, uAmbT, N.y * 0.5 + 0.5) + uSun * max(0., dot(N, uSd));
 for (int i = 0; i < 2; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.45 + 0.55 * max(0., dot(N, d / max(r, 1e-3)))); }
 diffuseColor.rgb = mix(diffuseColor.rgb * li, uHaze, uHK * smoothstep(11., 75., length(vSP.xz - vec2(0., 3.))));`);
      };
      m.customProgramCacheKey = () => 'lhcroad'; return m;
    };
    const litM = lit();
    /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom over the ground, m brightness */
    function kit(mat = litM) {
      const A = [];
      return { add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m]); },
        done() {
          const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), im = new THREE.InstancedMesh(geo, mat, A.length);
          A.forEach(([t, x, y, z, w, h, d, ry, m], i) => { im.setMatrixAt(i, M4.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); });
          im.frustumCulled = false; grp.add(im); return im;
        } };
    }
    const T = kit(), V = kit();

    // ---------------------------------------------------------------- palettes
    const DUST = ['#e6d0a4', '#ddc596', '#ecd9b0', '#d6bd8e', '#e2ca9c'], RUT = ['#c4a574', '#b99a6a', '#cdae7e'], PEB = ['#cfc3aa', '#b9ad95', '#ded3ba', '#a3977f', '#efe5cc', '#978467'];
    const DRY = ['#a9874a', '#9a7b42', '#b59454', '#8f7440', '#bc9e60'], EARTH = ['#8f6840', '#825c39', '#9c7448', '#765434'], STONY = ['#97866a', '#887860', '#a69578', '#7b6c56'];
    const GRASS = ['#7fae47', '#6c9c3c', '#90bc52', '#5f8c36', '#9cc45e'], LUSH = ['#5f9a3e', '#4f8a34', '#72aa48', '#86b852'];
    const STONE = ['#c9bda2', '#bbae94', '#d6cab0', '#aa9e85', '#c2b398'], STONED = ['#948872', '#877b66', '#a09379'], ROCK = ['#b4a48a', '#a2937b', '#c3b49a', '#8f826c', '#cdbfa4'];
    const BARK = ['#6f5a42', '#604c38', '#7d674c'], LEAF = ['#5f9440', '#72a848', '#4c7c34', '#88ba50'], CYP = ['#3d6236', '#48703c', '#33542e'], OLIVE = ['#8a9a68', '#9aaa78', '#76875a'];

    // ---------------------------------------------------------------- ground
    const roadAt = (x, z) => {
      const [dm] = segD(x, z, MAIN), [dl, il] = segD(x, z, LEFT), [dr, ir] = segD(x, z, RIGHT), wob = 0.07 * (vn(x * 3.1, z * 3.1, 31) - 0.5);
      return Math.min(dm - 0.65, dl - (0.52 - 0.012 * il), dr - (0.5 - 0.008 * ir)) + wob;
    };
    const side = (x, z) => ss(-1.2, 1.4, x + 0.12 * Math.max(0, -z - 6));                       // 0 green, 1 bare
    const ground = (x, z, j) => {
      const e = roadAt(x, z), q = vn(x * 1.7, z * 1.7, 21) + 0.3 * (j - 0.5), p = vn(x * 0.55, z * 0.55, 23) + 0.16 * (j - 0.5);
      if (e < 0) {
        const rut = Math.abs(Math.abs(x) - 0.34) < 0.07 && z > 0.25 && z < 6.4;
        return rut && j < 0.82 ? pick(RUT, hash(j * 7)) : pick(DUST, z > -1 && Math.abs(x) < 1 ? 0.6 * hash(j * 13) + 0.4 * q : hash(j * 13));
      }
      const s = side(x, z) + 0.42 * (vn(x * 1.3, z * 1.3, 25) - 0.5), green = z < -1.15 && s < 0.45;
      if (wedge(x, z) > 0.05 && e > 0.1) return j < 0.3 ? pick(STONY, hash(j * 11)) : j < 0.62 && x < -0.2 ? pick(GRASS, hash(j * 9)) : pick(EARTH, hash(j * 5));
      if (e < 0.14 && j < 0.6) return pick(green ? ['#c4b478', '#b6aa68'] : ['#d0b688', '#c2a878'], hash(j * 3));
      if (green) return z < -5 || p > 0.55 ? pick(LUSH, hash(j * 5)) : pick(GRASS, hash(j * 9));
      if (x < -0.9 && z >= -1.15 && p > 0.5) return pick(GRASS, hash(j * 9));
      return q > 0.66 ? pick(STONY, hash(j * 11)) : p > 0.56 ? pick(EARTH, hash(j * 5)) : pick(DRY, 0.7 * vn(x * 2.4, z * 2.4, 27) + 0.3 * j);
    };
    const column = (x, z, s, q, sd) => {
      const flat = z > -1.4 && z < 6.4 && Math.abs(x) < 2.1, j = hash(x * 4.7 + z * 9.1 + sd), raw = land(x, z), y = flat ? 0 : Math.round(raw / q) * q;
      T.add(ground(x, z, j), x, y - 0.22, z, s * 1.006, 0.22 + 0.016 * (hash(j * 77) - 0.5), s * 1.006, 0, 0.93 + 0.14 * hash(j * 31));
      V.add(pick(side(x, z) > 0.5 || z > -1.4 ? EARTH : ['#8a7648', '#7c6a40'], hash(j * 9)), x, -2.8, z, s * 1.006, y + 2.8 - 0.21, s * 1.006, 0, 0.84);
    };
    for (let i = 0; i < 52; i++) for (let k = 0; k < 90; k++) column(-3.12 + 0.12 * i + 0.06, -4.8 + 0.12 * k + 0.06, 0.12, 0.04, 0);
    for (let x = -13.8 + 0.15; x < 13.8; x += 0.3) for (let z = -26.4 + 0.15; z < 18; z += 0.3) if (!(x > -3.12 && x < 3.12 && z > -4.8 && z < 6)) column(x, z, 0.3, 0.09, 1);
    for (let x = -42 + 0.6; x < 42; x += 1.2) for (let z = -60 + 0.6; z < 18; z += 1.2) if (!(x > -13.8 && x < 13.8 && z > -26.4)) column(x, z, 1.2, 0.3, 2);

    // kerb stones along the road edges: two pale lines split into a Y at the fork
    const KERB = ['#8f8064', '#a39274', '#7d6f57', '#b4a486'];
    [[MAIN, () => 0.65, 0], [LEFT, (i) => 0.52 - 0.012 * i, 1], [RIGHT, (i) => 0.5 - 0.008 * i, 2]].forEach(([P, hw, id]) => {
      for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
        for (let a = 0.05, k = 0; a < L; k++) { const j = hash(id * 101 + i * 17 + k * 3.7), w = 0.11 + 0.1 * j; a += w;
          for (const q of [-1, 1]) { const u = (a - w / 2) / L, x = lerp(ax, bx, u) + q * nx * (hw(i + u) + 0.03), z = lerp(az, bz, u) + q * nz * (hw(i + u) + 0.03);
            if (z < -9 || z > 8 || roadAt(x, z) < -0.05) continue;
            V.add(pick(KERB, hash(j * 9 + q)), x, land(x, z) - 0.02, z, w - 0.015, 0.05 + 0.04 * hash(j * 5 + q), 0.09 + 0.04 * j, -Math.atan2(bz - az, bx - ax) + 0.2 * (j - 0.5)); } } }
    });

    // gravel: pebbles on the road and the verges (low: nothing over 2.5 cm in the walking lane)
    for (let i = 0; i < 3400; i++) {
      const x = (hash(i * 1.31) - 0.5) * 5.2, z = -4.5 + 10.8 * hash(i * 2.71), e = roadAt(x, z), s = 0.012 + 0.028 * hash(i * 5.3) ** 2;
      if (e > 0.1 && hash(i * 3.97) > 0.35) continue; if (e < -0.2 && hash(i * 4.13) > 0.3) continue;
      V.add(pick(e < 0 ? DUST : PEB, hash(i * 7.1)), x, land(x, z) - s * 0.3, z, s * 1.3, s * 0.65, s, i);
    }
    for (let i = 0; i < 26; i++) { const x = (hash(i * 8.9) - 0.5) * 1.15, z = -0.4 + 6.4 * hash(i * 6.3), s = 0.05 + 0.05 * hash(i * 4.3); V.add(pick(RUT, hash(i * 6.1)), x, -0.016, z, s * 1.3, 0.023, s, i * 2.3); }
    // dry grass tufts and small flowers
    const tuft = (x, z, h, n, sd, C) => { for (let i = 0; i < n; i++) { const a = hash(sd + i * 2.3) * 6.283, r = 0.05 * Math.sqrt(hash(sd + i * 5.7)), L = h * (0.55 + 0.6 * hash(sd + i * 1.9)), bx = x + r * Math.cos(a), bz = z + r * Math.sin(a), y = land(x, z) - 0.02, c = pick(C, hash(sd + i)); T.add(c, bx, y, bz, 0.012, L * 0.62, 0.012, a, 0.82); T.add(c, bx + 0.4 * r * Math.cos(a), y + L * 0.56, bz + 0.4 * r * Math.sin(a), 0.008, L * 0.44, 0.008, a, 1.1); } };
    const STRAW = ['#d8bc70', '#c4a85e', '#e4cc86', '#aa9250'];
    for (let i = 0; i < 1500; i++) {
      const x = -5.5 + 11 * hash(i * 1.7 + 1), z = -9 + 16 * hash(i * 2.9 + 2), e = roadAt(x, z); if (e < 0.08) continue;
      const clear = Math.abs(x) < 1.6 && z > -1.4 && z < 3, green = z < -1.3 && side(x, z) < 0.45;
      tuft(x, z, clear ? 0.045 + 0.04 * hash(i) : 0.08 + 0.11 * hash(i * 4.3) ** 2, clear ? 6 : 9, i * 13, green ? GRASS : STRAW);
    }
    for (let i = 0; i < 700; i++) { const x = -6.5 + 6 * hash(i * 6.1), z = -15 + 13.4 * hash(i * 8.3); if (roadAt(x, z) < 0.05 || side(x, z) > 0.3 || vn(x * 1.3, z * 1.3, 17) < 0.5) continue; const y = land(x, z), h = 0.05 + 0.05 * hash(i); T.add(GRASS[1], x, y, z, 0.012, h, 0.012); T.add(pick(['#f6f0da', '#f4cc4a', '#e88a6a', '#f6f0da', '#b07ad0'], hash(i * 2.2)), x, y + h, z, 0.05, 0.032, 0.05, i, 1.1); }

    // thistles: grey-green stalks with purple heads, on the verges and the stony side
    const thistle = (x, z, s, sd) => {
      const y = land(x, z) - 0.02;
      for (let k = 0; k < 5; k++) {
        const a = sd + k * 2.4, r = k ? 0.09 * s * (0.5 + hash(sd + k)) : 0, H = s * (k ? 0.2 + 0.18 * hash(sd + k * 3) : 0.46), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        V.add('#8c9a72', px, y, pz, 0.016 * s, H, 0.016 * s);
        for (let l = 1; l <= 3; l++) for (const q of [-1, 1]) V.add(pick(['#9aaa80', '#7e8c64'], hash(sd + l + k)), px + q * 0.035 * s * Math.cos(a + l), y + H * l / 4, pz + q * 0.035 * s * Math.sin(a + l), 0.07 * s, 0.014 * s, 0.022 * s, -a - l);
        V.add('#6f7c50', px, y + H, pz, 0.052 * s, 0.045 * s, 0.052 * s); V.add(pick(['#9a5cb4', '#b072c8', '#86489e'], hash(sd + k * 7)), px, y + H + 0.04 * s, pz, 0.044 * s, 0.04 * s, 0.044 * s); V.add('#cc98de', px, y + H + 0.078 * s, pz, 0.022 * s, 0.022 * s, 0.022 * s);
      }
    };
    for (const [x, z, s] of [[-1.72, 0.55, 1], [1.7, -0.45, 1.15], [1.75, 2.2, 0.9], [-1.68, 3.3, 0.9], [-1.8, -1.55, 0.8], [1.75, -1.7, 1], [0.62, -1.95, 0.7], [2.0, -2.0, 0.9], [3.4, -3.0, 1.2], [1.5, -3.6, 0.9], [1.35, 4.2, 0.8], [-1.2, 6.2, 0.9], [2.1, 7.4, 1.1], [3.9, -6.4, 1.3], [1.0, -6.4, 1]]) thistle(x, z, s, x * 7.1 + z * 3.3);

    // rocks and boulders
    const rock = (cx, cz, r, hh, g, sd, C = ROCK, sink = 0.04) => {
      const y0 = land(cx, cz) - sink, nx = Math.ceil(r / g), ny = Math.max(1, Math.round(hh / g));
      for (let iy = 0; iy < ny; iy++) { const k = Math.sqrt(1 - ((iy + 0.2) / (ny + 0.3)) ** 2); for (let ix = -nx; ix <= nx; ix++) for (let iz = -nx; iz <= nx; iz++) {
        const e = Math.hypot(ix * g / (r * k), iz * g / (r * 0.8 * k)); if (e > 1 + 0.3 * (hash(sd + ix * 7 + iz * 3 + iy) - 0.5)) continue; const j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
        V.add(pick(C, j), cx + ix * g, y0 + iy * hh / ny, cz + iz * g, g * 1.01, hh / ny + 0.04 * (j - 0.4), g * 1.01, 0, 0.86 + 0.2 * (iy + 1) / ny); } }
    };
    for (const [x, z, r, h, g] of [[2.25, 0.9, 0.3, 0.26, 0.08], [-2.3, 1.9, 0.24, 0.2, 0.07], [2.3, -0.9, 0.34, 0.34, 0.08], [0.05, -2.7, 0.36, 0.34, 0.07], [-0.55, -3.1, 0.24, 0.2, 0.07], [0.3, -3.5, 0.42, 0.55, 0.09], [3.55, -2.2, 0.5, 0.62, 0.11], [0.2, -4.8, 0.45, 0.45, 0.1], [3.8, -4.6, 0.55, 0.7, 0.13], [1.35, -6.0, 0.45, 0.45, 0.11], [3.3, -7.6, 0.65, 0.8, 0.14], [0.9, -8.4, 0.4, 0.4, 0.12], [4.9, -8.8, 0.8, 1.0, 0.18], [1.05, -10.6, 0.55, 0.55, 0.14], [5.3, -12.8, 0.7, 0.8, 0.17], [1.2, -13.0, 0.5, 0.5, 0.14], [-2.5, 4.4, 0.4, 0.4, 0.1], [2.6, 5.4, 0.45, 0.5, 0.11], [2.6, 11.0, 0.5, 0.5, 0.14]]) rock(x, z, r, h, g, x * 31 + z * 7);
    for (let i = 0; i < 260; i++) { const x = 0.5 + 9 * hash(i * 2.3), z = -2.4 - 20 * hash(i * 4.1), r = 0.08 + 0.3 * hash(i * 6.7) ** 2; if (roadAt(x, z) < r + 0.05 || side(x, z) < 0.6 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3.2) continue; rock(x, z, r, r * (0.7 + 0.5 * hash(i)), Math.max(0.07, r * 0.45), i * 11); }
    for (let i = 0; i < 90; i++) { const x = 1.2 + 9 * hash(i * 3.3 + 2), z = -3 - 18 * hash(i * 5.9 + 1); if (roadAt(x, z) < 0.25 || side(x, z) < 0.6 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3) continue; const y = land(x, z); for (let k = 0; k < 7; k++) { const a = k * 0.9 + i, L = 0.1 + 0.2 * hash(i + k); V.add(pick(['#7c6448', '#8e7656', '#6a563e'], hash(k + i)), x + Math.cos(a) * L * 0.3, y + L * 0.5, z + Math.sin(a) * L * 0.3, L * 0.7, 0.022, 0.022, -a); V.add('#6a563e', x + Math.cos(a) * L * 0.12, y, z + Math.sin(a) * L * 0.12, 0.02, L * 0.6, 0.02); } }

    // dry-stone walls: flat stones in courses with capstones, following a polyline
    const wall = (P, H, sd, z0 = -1e9, z1 = 1e9) => {
      for (let s = 0; s < P.length - 1; s++) {
        const [ax, az] = P[s], [bx, bz] = P[s + 1], L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), rows = Math.round(H / 0.11);
        for (let r = 0; r < rows; r++) for (let a = 0.08 * hash(sd + r * 3.3 + s), i = 0; a < L; i++) {
          const w = 0.13 + 0.15 * hash(sd + s * 17 + r * 7.1 + i * 2.3), u = Math.min(1, (a + w / 2) / L); a += w;
          const x = lerp(ax, bx, u), z = lerp(az, bz, u), j = hash(sd + s * 5 + r * 11.3 + i * 5.7);
          if (z < z0 || z > z1 || (r === rows - 1 && j > 0.82) || roadAt(x, z) < 0.12) continue;
          V.add(j < 0.22 ? pick(STONED, j * 4) : pick(STONE, hash(sd + i * 3.1 + r)), x, land(x, z) + r * 0.108 - 0.03, z, w - 0.012, 0.104 + 0.022 * j, r === rows - 1 ? 0.27 : 0.21 + 0.05 * j, ry + 0.12 * (j - 0.5));
        }
      }
    };
    wall([[-1.95, -1.3], [-1.95, 2.6], [-1.85, 5.6], [-1.35, 7.4], [-0.5, 9], [-0.2, 11], [-2.4, 15], [-3.6, 17]], 0.46, 1);
    wall([[1.95, -1.3], [1.95, 2.0]], 0.46, 2); wall([[1.95, 3.0], [1.95, 5.8], [2.4, 8.6], [2.8, 12], [0.8, 15.8]], 0.46, 3);                    // a field gap on the right
    wall([[-1.95, -1.3], [-3.0, -2.2], [-4.3, -3.4], [-4.6, -5.6], [-3.6, -7.4]], 0.34, 4); wall([[1.95, -1.3], [2.8, -2.5], [3.3, -3.9], [3.5, -5.6]], 0.44, 5);
    wall([[0.1, -2.15], [0.25, -2.45]], 0.24, 6); wall([[-5.5, -1.0], [-9, -2.0]], 0.4, 7); wall([[2.4, 2.4], [6, 1.6], [9, 2.2]], 0.4, 8); wall([[-2.4, 1.2], [-6, 2.2], [-10, 1.4]], 0.4, 9);
    // milestones: round stone pillars with a cap, no lettering
    const milestone = (x, z, s, lean = 0) => { const y = land(x, z) - 0.04; V.add(STONED[0], x, y, z, 0.3 * s, 0.09 * s, 0.3 * s, 0.2); for (let k = 0; k < 6; k++) for (const ry of [lean, lean + 0.785]) V.add(pick(STONE, hash(k + x)), x + lean * 0.02 * k, y + (0.08 + k * 0.085) * s, z, (0.17 - 0.004 * k) * s, 0.088 * s, (0.17 - 0.004 * k) * s, ry, 1.04); V.add('#e2d8c0', x + lean * 0.12, y + 0.59 * s, z, 0.13 * s, 0.05 * s, 0.13 * s, 0.39); V.add('#8a7e68', x + lean * 0.06, y + 0.36 * s, z + 0.082 * s, 0.09 * s, 0.014 * s, 0.01); };
    milestone(1.72, 0.25, 1, 0.08); milestone(-0.22, -2.0, 0.85, -0.1); milestone(-1.72, 4.6, 1); milestone(3.3, -6.6, 1.1, 0.15);

    // ---------------------------------------------------------------- the easy valley: trees, river, a flock-free meadow
    const blob = (x, y, z, rx, ry, C, g, sd) => { const n = Math.ceil(rx / g), m = Math.ceil(ry / g); for (let ix = -n; ix <= n; ix++) for (let iy = -m; iy <= m; iy++) for (let iz = -n; iz <= n; iz++) { const e = Math.hypot(ix * g / rx, iy * g / ry, iz * g / rx), j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3); if (e > 1 || e < 0.55 || j < 0.14) continue; const up = clamp((iy / m + 1) / 2), q = g * (0.9 + 0.35 * j); V.add(pick(C, j), x + ix * g + 0.04 * (j - 0.5), y + iy * g - q / 2, z + iz * g, q, q, q, 0, 0.74 + 0.5 * up); } };
    const tree = (x, z, s, sd, C = LEAF) => { const y = land(x, z) - 0.06; for (let k = 0; k < 6; k++) V.add(pick(BARK, hash(sd + k)), x + 0.04 * Math.sin(k + sd) * s, y + k * 0.14 * s, z, (0.16 - 0.012 * k) * s, 0.145 * s, (0.16 - 0.012 * k) * s); for (const [bx, by, bz, r] of [[0, 1.14, 0, 0.52], [-0.34, 0.94, 0.1, 0.34], [0.36, 0.98, -0.06, 0.34]]) blob(x + bx * s, y + by * s, z + bz * s, r * s, r * 0.82 * s, C, Math.max(0.11, 0.14 * s), sd + bx * 9); };
    const cypress = (x, z, h, sd) => { const y = land(x, z) - 0.06, g = Math.max(0.09, h * 0.07), n = Math.round(h / g); V.add(BARK[1], x, y, z, g * 0.9, g * 2, g * 0.9); for (let k = 1; k < n; k++) { const u = k / n, r = h * 0.13 * Math.sin(Math.PI * Math.min(0.96, 0.18 + 0.82 * u)) + 0.02; for (let i = 0; i < 9; i++) { const a = i * 0.698 + k * 0.35, q = i === 8 ? 0 : r * 0.72; V.add(pick(CYP, hash(sd + k * 9 + i)), x + Math.cos(a) * q, y + k * g, z + Math.sin(a) * q, Math.min(r * 1.1, g * 1.7), g * 1.15, Math.min(r * 1.1, g * 1.7), a, 0.85 + 0.35 * u + 0.15 * Math.max(0, -Math.cos(a))); } } };
    for (const [x, z, s, C] of [[-3.7, -1.9, 0.8, OLIVE], [-5.2, -4.4, 1.15, LEAF], [-4.8, -8.6, 1.3, LEAF], [-0.75, -13.4, 1.15, LEAF], [-5.6, -13.0, 1.5, LEAF], [-6.8, -8, 1.2, OLIVE], [-1.0, -18, 1.4, LEAF], [-6.2, -20, 1.7, LEAF], [-0.4, -21.5, 1.5, LEAF], [-8.5, -15, 1.6, LEAF], [-7, -2.5, 1.0, OLIVE], [-9.5, -6, 1.3, LEAF], [-5.4, 3.0, 1.0, OLIVE], [-6.5, 8, 1.1, OLIVE], [-4.6, 12, 1.0, OLIVE]]) tree(x, z, s, x * 3.1 + z, C);
    for (let i = 0; i < 46; i++) { const x = -1 - 15 * hash(i * 2.9), z = -9 - 17 * hash(i * 4.7); if (roadAt(x, z) < 0.9 || (z < -8.2 && z > -11.8) || side(x, z) > 0.2) continue; tree(x, z, 0.6 + 0.6 * hash(i), i * 7, hash(i * 3) < 0.3 ? OLIVE : LEAF); }
    for (const [x, z, h] of [[-4.4, -6.2, 2.1], [-5.0, -6.8, 1.6], [-0.55, -10.9, 1.5], [-4.3, -12.4, 2.6], [-4.9, -12.9, 2.0], [-1.2, -15.4, 2.4], [-0.6, -16.0, 1.8], [-4.4, -23, 2.8]]) cypress(x, z, h, x * 7 + z);
    for (const [x, z, h] of [[-3.5, 1.2, 1.5], [3.9, -1.0, 1.3], [-3.2, 9.5, 1.7]]) cypress(x, z, h, x * 5 + z);
    // the river across the valley floor, with banks, reeds and glints
    const riverZ = (x) => -10.1 + 0.55 * Math.sin(x * 0.55 + 0.8) + 0.3 * Math.sin(x * 1.3), RY = land(-3, -10) + 0.06;
    const water = kit();
    for (let x = -16; x < -0.2; x += 0.22) for (let dz = -1.0; dz <= 1.0; dz += 0.2) {
      const cx = x + 0.11, z = riverZ(cx) + dz, j = hash(cx * 3.1 + z * 7.7), bridge = roadAt(cx, z) < 0;
      if (bridge) { if (Math.abs(((z * 5) % 1 + 1) % 1) > 0.1) T.add(pick(['#a08262', '#8f7254', '#b09070'], j), cx, RY + 0.06, z, 0.23, 0.05, 0.19); continue; }   // a plank ford where the road crosses
      if (side(cx, z) > 0.55) continue;
      water.add(Math.abs(dz) > 0.78 ? '#a6dcd8' : pick(['#3f9ec0', '#4aaccb', '#3790b4', '#55b8d0'], j), cx, RY - 0.3 + 0.012 * (j - 0.5), z, 0.226, 0.34, 0.206);
    }
    water.done();
    for (let i = 0; i < 260; i++) { const x = -12 + 11.6 * hash(i * 1.9), s = i % 2 ? 1 : -1, z = riverZ(x) + s * (1.08 + 0.3 * hash(i * 3)); if (side(x, z) > 0.4 || roadAt(x, z) < 0.15) continue; if (i % 3) rock(x, z, 0.06 + 0.07 * hash(i), 0.07, 0.06, i * 5, STONE, 0.02); else tuft(x, z, 0.28, 8, i * 9, ['#8ab04a', '#a4be5a', '#6f9a3c']); }
    const NG = 90, glintM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true }), glints = new THREE.InstancedMesh(geo, glintM, NG); glints.frustumCulled = false; grp.add(glints);
    const GL = Array.from({ length: NG }, (_, i) => { const x = -8 + 7.4 * hash(i * 1.7), z = riverZ(x) + 1.3 * (hash(i * 3.3) - 0.5); return { x, z, w: 0.07 + 0.13 * hash(i * 5.1), sp: 1.2 + 1.8 * hash(i * 6.3), ph: hash(i * 8.9) * 6.283, on: roadAt(x, z) > 0.05 && side(x, z) < 0.5 }; });
    // far green ridges to the left, bare brown ridges far right
    for (let i = 0; i < 230; i++) { const x = -34 + 33 * hash(i * 2.2), z = -25 - 24 * hash(i * 3.4); blob(x, land(x, z) + 0.35, z, 0.55 + 0.6 * hash(i), 0.55 + 0.5 * hash(i * 5), ['#4f8248', '#5c9250', '#426e40'], 0.42, i * 13); }
    for (let i = 0; i < 60; i++) { const x = 8 + 24 * hash(i * 2.7), z = -24 - 22 * hash(i * 3.9); rock(x, z, 0.5 + 0.9 * hash(i), 0.5 + 0.6 * hash(i * 5), 0.4, i * 17, ['#9a8a74', '#8a7c68', '#a89880'], 0.1); }

    // ---------------------------------------------------------------- the walled house on its hill: a high front wall with ONE dark door, the house behind
    const HX = HOUSE.x - 0.1, WH = 1.85, HF = -18.35, HY = HOUSE.h - 0.12, WALL = ['#ead8b4', '#e2ceaa', '#f2e2c0', '#d8c29c'], ROOF = ['#c4653e', '#b45834', '#d47648'];
    const DW = 0.46, DH = 1.3;
    const course = (x0, x1, y0, y1, z, d, C, bw, bh, sd) => { for (let r = 0, y = y0; y < y1 - 0.02; y += bh, r++) for (let x = x0 - (r % 2) * bw / 2; x < x1 - 0.02; x += bw) { const a = Math.max(x0, x), b = Math.min(x1, x + bw), j = hash(sd + r * 7 + x * 3.3); if (b - a > 0.04) V.add(pick(C, j), (a + b) / 2, y, z + 0.03 * (j - 0.5), b - a - 0.012, Math.min(bh, y1 - y) - 0.006, d); } };
    course(HX - WH, HX - DW, HY, HY + 1.5, HF, 0.3, WALL, 0.36, 0.19, 1); course(HX + DW, HX + WH, HY, HY + 1.5, HF, 0.3, WALL, 0.36, 0.19, 2); course(HX - DW, HX + DW, HY + DH + 0.16, HY + 1.5, HF, 0.3, WALL, 0.3, 0.19, 3);
    for (let x = -WH; x <= WH - 0.05; x += 0.3) V.add(pick(STONE, hash(x * 9)), HX + x + 0.08, HY + 1.5, HF, 0.3, 0.09, 0.4, 0, 1.05);
    for (const q of [-1, 1]) { V.add('#c9bda2', HX + q * (DW + 0.02), HY, HF + 0.14, 0.14, DH + 0.06, 0.14); for (let z = HF - 0.4; z > HF - 2.6; z -= 0.34) course(HX + q * WH - 0.15, HX + q * WH + 0.15, HY, HY + 1.4, z, 0.34, WALL, 0.3, 0.2, q * 11 + z); }
    V.add('#d6cab0', HX, HY + DH + 0.04, HF + 0.14, DW * 2 + 0.3, 0.17, 0.16); V.add('#d6cab0', HX, HY - 0.02, HF + 0.3, DW * 2 + 0.3, 0.12, 0.34);
    V.add('#1c120c', HX, HY, HF - 0.02, DW * 2 - 0.02, DH + 0.06, 0.22, 0, 0.7); for (let x = -DW + 0.1; x < DW; x += 0.18) V.add('#2c1c12', HX + x, HY + 0.1, HF + 0.1, 0.15, DH - 0.14, 0.02, 0, 0.8); V.add('#8a7a50', HX + 0.14, HY + 0.62, HF + 0.12, 0.07, 0.07, 0.03);
    // the house: two storeys behind the wall, tiled roof edge, a small tower room
    course(HX - 1.45, HX + 1.0, HY, HY + 2.45, HF - 1.3, 0.3, WALL, 0.42, 0.24, 5); course(HX + 1.0, HX + 1.75, HY, HY + 3.05, HF - 1.55, 0.3, ['#dcc6a0', '#d2bc96', '#e6d2ac'], 0.36, 0.24, 6);
    for (let k = 0; k < 3; k++) { for (let x = -1.55 + 0.06 * k; x < 1.05 - 0.06 * k; x += 0.2) V.add(pick(ROOF, hash(x * 7 + k)), HX + x + 0.1, HY + 2.45 + k * 0.1, HF - 1.14 - k * 0.16, 0.19, 0.11, 0.3); for (let x = 0.9 + 0.08 * k; x < 1.82 - 0.08 * k; x += 0.2) V.add(pick(ROOF, hash(x * 9 + k)), HX + x + 0.08, HY + 3.05 + k * 0.1, HF - 1.42 - k * 0.12, 0.19, 0.11, 0.3); }
    for (const x of [-0.95, -0.35]) V.add('#3a2618', HX + x, HY + 1.9, HF - 1.13, 0.15, 0.26, 0.05);
    // a small bronze lamp on a bracket beside the door (lit at dusk and night)
    V.add('#4a3420', HX - DW - 0.28, HY + 1.0, HF + 0.22, 0.05, 0.05, 0.2); V.add('#6a4a28', HX - DW - 0.28, HY + 0.82, HF + 0.3, 0.13, 0.05, 0.13);
    const flameM = new THREE.MeshBasicMaterial({ color: '#6a4a28', fog: false }), flame = new THREE.Mesh(geo, flameM); flame.position.set(HX - DW - 0.28, G + HY + 0.94, HF + 0.3); flame.scale.set(0.09, 0.14, 0.09); grp.add(flame);
    const flameGlow = () => spr('#ff9a30', HX - DW - 0.28, HY + 0.94, HF + 0.45, 1.5, 1.5, 0, 4);
    const winM = new THREE.MeshBasicMaterial({ color: '#3a2618', fog: false }), win = new THREE.Mesh(geo, winM); win.position.set(HX + 1.37, G + HY + 2.6, HF - 1.37); win.scale.set(0.17, 0.27, 0.04); grp.add(win);
    cypress(HX - 2.35, HF - 0.5, 3.0, 71); cypress(HX + 2.4, HF - 1.0, 2.5, 83); cypress(HX - 2.2, HF - 1.8, 2.2, 97);

    // ---------------------------------------------------------------- snow mountain behind, with a lower neighbour
    const peak = (cx, cz, R, H, sd, snow) => { const s = 0.9; for (let x = -R; x < R; x += s) for (let z = -R * 0.45; z < R * 0.45; z += s) {
      const r = Math.hypot(x, z * 1.8), ridge = 0.78 + 0.34 * vn(Math.atan2(z * 1.8, x) * 4.2, r * 0.18, sd) + 0.14 * (vn(x * 0.7, z * 0.7, sd + 3) - 0.5), h = Math.round(H * Math.max(0, 1 - r / R) ** 1.12 * ridge / 0.3) * 0.3; if (h <= 0.3) continue;
      const j = hash(x * 3.1 + z * 7.3 + sd), line = H * (0.46 + 0.22 * vn(x * 0.8, z * 0.8, sd + 9)), top = snow && h > line;
      V.add(pick(['#5e6288', '#50547a', '#6c7096', '#474b70'], j), cx + x, -1, cz + z, s * 1.01, (top ? line : h) + 1, s * 1.01, 0, 0.9 + 0.2 * j);
      if (top) V.add(pick(['#f4f7ff', '#e6ecfa', '#fbfdff'], j), cx + x, line, cz + z, s * 1.01, h - line, s * 1.01); } };
    peak(7.5, -55, 15, 16.5, 41, true); peak(-13, -60, 13, 8.5, 57, true); peak(24, -57, 13, 9, 63, true);
    T.done(); V.done();

    // ---------------------------------------------------------------- soft contact shadows (they lean away from the key) and a real shadow catcher for the cards
    const rt = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 0.95], [0.45, 0.6], [0.75, 0.22], [1, 0]]) g.addColorStop(p, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const blobM = new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, fog: false }), blobs = [];
    for (const [x, z, r, len] of [[1.95, 2.4, 0.2, 1], [1.72, 0.25, 0.2, 1], [-0.22, -2.0, 0.18, 1], [2.25, 0.9, 0.36, 0.6], [2.3, -0.9, 0.4, 0.6], [0.2, -2.75, 0.36, 0.6], [0.55, -3.6, 0.4, 0.6], [-1.72, 4.6, 0.2, 1], [-3.5, 1.2, 0.4, 1.4], [3.9, -1.0, 0.4, 1.4], [-3.7, -1.9, 0.7, 1], [-5.2, -4.4, 0.9, 1], [-1.95, 0.4, 0.2, 0.3], [-1.95, -0.6, 0.2, 0.3], [-1.95, 1.4, 0.2, 0.3], [1.95, -0.3, 0.2, 0.3], [1.95, 1.2, 0.2, 0.3]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM); m.position.set(x, G + land(x, z) + 0.022, z); m.renderOrder = 1; grp.add(m); blobs.push([m, x, z, r, len]); }
    const catcherM = new THREE.ShadowMaterial({ opacity: 0.22, depthWrite: false, fog: false }), catcher = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 7).rotateX(-Math.PI / 2), catcherM); catcher.position.set(0, G + 0.018, 2); catcher.receiveShadow = true; catcher.renderOrder = 1; grp.add(catcher);

    // ---------------------------------------------------------------- sky: gradient dome, stars, sun / moon, clouds, horizon light
    const sc = () => new THREE.Color(), SU = { c0: { value: sc() }, c1: { value: sc() }, c2: { value: sc() }, c3: { value: sc() }, uS: { value: new THREE.Vector3(0, 0, -1) }, uSC: { value: sc() } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(92, 48, 32), new THREE.ShaderMaterial({ uniforms: SU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 c0, c1, c2, c3, uS, uSC; varying vec3 vD;
void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = mix(c0, c1, smoothstep(0.0, 0.085, h)); c = mix(c, c2, smoothstep(0.085, 0.22, h)); c = mix(c, c3, smoothstep(0.22, 0.6, h));
 float a = max(0., dot(d, uS)); c += uSC * (pow(a, 40.) * 0.55 + pow(a, 6.) * 0.18);
 gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` }));
    sky.position.y = G; sky.renderOrder = -12; grp.add(sky);
    const starM = new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, map: canvasTex(4096, 2048, (c, w, h) => {
      for (let i = 0; i < 5200; i++) { const y = hash(i * 5.13) * h * 0.488, b = hash(i * 3.7), s = b > 0.965 ? 5 : b > 0.85 ? 4 : b > 0.55 ? 3 : 2; c.fillStyle = `rgba(${b > 0.8 ? '255,238,208' : '212,224,255'},${(0.3 + 0.7 * b) * (1 - 0.8 * ss(0.42, 0.49, y / h))})`; c.fillRect(Math.floor(hash(i * 7.77) * w), Math.floor(y), s, s); }
    }) });
    const starDome = new THREE.Mesh(new THREE.SphereGeometry(88, 48, 32), starM); starDome.position.y = G; starDome.renderOrder = -11; grp.add(starDome);
    const spr = (color, x, y, z, w, h, o, ro = -9, add = true) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, color, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(w, h, 1); m.renderOrder = ro; grp.add(m); return m; };
    const moonM = new THREE.MeshBasicMaterial({ color: '#f4f6ff', fog: false, transparent: true }), moon = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), moonM); moon.position.set(22, G + 19, -62); grp.add(moon);
    const craters = [[-0.4, 0.3, 0.28], [0.35, -0.15, 0.36], [-0.15, -0.55, 0.18]].map(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: '#c8d0ea', fog: false, transparent: true })); m.position.set(22 + x, G + 19 + y, -61.95); grp.add(m); return m; });
    const moonGlow = spr('#8fa8ee', 22, 19, -61.5, 11, 11, 0);
    const clouds = [], cloudMats = [new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })];
    [[-10, 15.5, -66, 1.1], [4, 21, -68, 0.9], [19, 17, -64, 1.0], [-24, 12, -62, 0.8], [30, 23, -60, 1.1], [-2, 11.5, -70, 0.55], [-17, 26, -58, 1.0]].forEach(([x, y, z, s], i) => {
      const g = new THREE.Group(); g.position.set(x, G + y, z);
      for (let k = 0; k < 9; k++) { const w = s * (2.6 - 0.34 * Math.abs(k - 4) + hash(i * 9 + k)), h = s * (0.55 + 0.8 * hash(i * 7 + k * 3) * (1 - Math.abs(k - 4) / 5)); const top = new THREE.Mesh(geo, cloudMats[0]), bot = new THREE.Mesh(geo, cloudMats[1]); top.scale.set(w, h, 0.4); top.position.set((k - 4) * s * 0.95, h / 2, 0.3 * hash(k + i)); bot.scale.set(w * 1.04, s * 0.3, 0.45); bot.position.set((k - 4) * s * 0.95, -s * 0.14, 0.3 * hash(k + i)); g.add(top, bot); }
      grp.add(g); clouds.push([g, x, i]); });
    const lampGlow = flameGlow(), valleyGlow = spr('#ffd27a', -4.6, 1.0, -17, 9, 4.2, 0.3, 4), valleyGlow2 = spr('#ffe6a8', -2.6, 0.2, -10.6, 4.2, 1.8, 0.2, 4);
    const horizon = spr('#ffd9a0', -8, 3, -70, 55, 14, 0.3, -10);
    const doorGlow = spr('#ff9a40', HX + 1.37, HY + 2.6, HF - 1.2, 1.6, 1.6, 0, 4);
    const NF = 34, flies = Array.from({ length: NF }, (_, i) => { const x = -5.5 + 5.2 * hash(i * 2.1), z = -12.5 + 10 * hash(i * 4.3), y = land(x, z) + 0.18 + 0.75 * hash(i * 6.5); return { m: spr('#e8ff90', x, y, z, 0.12, 0.12, 0, 5), x, y, z, i }; });
    const motes = Array.from({ length: 26 }, (_, i) => { const x = (hash(i * 3.1) - 0.5) * 3.4, z = -2.8 + 4 * hash(i * 5.3), y = 0.08 + 1.1 * hash(i * 7.7) ** 1.6; return { m: spr('#ffe2a8', x, y, z, 0.035, 0.035, 0, 5), x, y, z, i }; });

    // ---------------------------------------------------------------- per frame: everything is a pure function of (M, t)
    const V3 = (a) => new THREE.Vector3(...a), mix3 = (A, B, C, d, n) => A.map((v, i) => lerp(lerp(v, B[i], d), C[i], n));
    const hexMix = (t, A, B, C, d, n) => t.set(A).lerp(_c.set(B), d).lerp(_c.set(C), n);
    return { frame(k2, nEnv, M, t) {
      const d = clamp(M.dusk ?? 0), n = clamp(M.night ?? 0), day = (1 - d) * (1 - n);
      U.uAmbT.value.copy(V3(mix3([0.53, 0.58, 0.72], [0.36, 0.34, 0.56], [0.16, 0.23, 0.48], d, n)));
      U.uAmbB.value.copy(V3(mix3([0.42, 0.34, 0.26], [0.27, 0.21, 0.28], [0.06, 0.08, 0.2], d, n)));
      U.uSun.value.copy(V3(mix3([0.8, 0.69, 0.48], [1.0, 0.58, 0.25], [0.26, 0.37, 0.66], d, n)));
      U.uSd.value.copy(V3(mix3([-0.42, 0.74, 0.52], [-0.62, 0.4, 0.66], [0.35, 0.72, 0.5], d, n))).normalize();
      hexMix(U.uHaze.value, '#b4cdda', '#d99a80', '#1d2c58', d, n); U.uHK.value = lerp(lerp(0.4, 0.45, d), 0.46, n);
      U.uC.value[0].set(0.3 * day + 0.45 * d + 0.03 * n, 0.24 * day + 0.24 * d + 0.07 * n, 0.08 * day + 0.06 * d + 0.12 * n);
      const fl = 0.9 + 0.06 * Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1) + 0.04 * Math.sin(t * 17.3);
      U.uC.value[1].set((2.0 * n + 0.4 * d) * fl, (1.0 * n + 0.18 * d) * fl, (0.28 * n + 0.04 * d) * fl);
      flameM.color.set('#6a4a28').lerp(_c.set('#ffd070'), Math.max(n, d)); lampGlow.material.opacity = (0.75 * n + 0.35 * d) * fl;
      winM.color.set('#3a2618').lerp(_c.set('#ffb050'), Math.max(n, d * 0.6)); doorGlow.material.opacity = (0.5 * n + 0.18 * d) * fl;
      hexMix(SU.c0.value, '#f3e6c8', '#ffb46c', '#3a4f8c', d, n); hexMix(SU.c1.value, '#cfe4ec', '#f08c70', '#2a3f7e', d, n); hexMix(SU.c2.value, '#8ec6ea', '#9c6a94', '#142258', d, n); hexMix(SU.c3.value, '#4f97d8', '#3c4a86', '#060b26', d, n);
      SU.uS.value.copy(V3(mix3([-0.55, 0.45, -0.7], [-0.36, 0.07, -0.93], [0.21, 0.23, -0.95], d, n))).normalize(); hexMix(SU.uSC.value, '#fff0c8', '#ffb050', '#3a50a0', d, n);
      starM.opacity = n * (0.92 + 0.08 * Math.sin(t * 2.3)); starDome.visible = n > 0.01;
      moon.visible = n > 0.01; moonM.opacity = n; moonGlow.material.opacity = 0.34 * n; for (const c of craters) { c.visible = n > 0.01; c.material.opacity = n; }
      hexMix(cloudMats[0].color, '#fbf8f0', '#ffb890', '#2c3a6c', d, n); hexMix(cloudMats[1].color, '#d4e0ea', '#b0688c', '#1c2752', d, n);
      for (const [g, x, i] of clouds) g.position.x = x + 0.12 * t * (1 + 0.3 * (i % 3));
      hexMix(horizon.material.color, '#ffe4b0', '#ff8a40', '#3c58b0', d, n); horizon.material.opacity = 0.16 * day + 0.42 * d + 0.18 * n;
      valleyGlow.material.opacity = 0.26 * day + 0.34 * d + 0.05 * n; valleyGlow2.material.opacity = 0.14 * day + 0.2 * d + 0.08 * n;
      hexMix(glintM.color, '#ffffff', '#ffd090', '#c4d8ff', d, n);
      const M4 = new THREE.Matrix4();
      GL.forEach((g, i) => { const k = g.on ? Math.max(0, Math.sin(t * g.sp + g.ph)) ** 3 : 0; glints.setMatrixAt(i, M4.makeScale(g.w * k + 1e-5, 0.01 * k + 1e-5, 0.022 * k + 1e-5).setPosition(g.x + 0.05 * Math.sin(t * 0.6 + i), G + RY + 0.048, g.z)); }); glints.instanceMatrix.needsUpdate = true;
      for (const f of flies) { f.m.position.set(f.x + 0.14 * Math.sin(t * 0.7 + f.i), G + f.y + 0.09 * Math.sin(t * 1.1 + f.i * 2), f.z + 0.12 * Math.cos(t * 0.5 + f.i * 3)); f.m.material.opacity = n * Math.max(0, Math.sin(t * (1.2 + 0.07 * f.i) + f.i * 2.2)); f.m.visible = n > 0.01; }
      for (const f of motes) { const u = (f.x + 0.09 * t + 1.7) % 3.4 - 1.7; f.m.position.set(u, G + f.y + 0.03 * Math.sin(t * 1.3 + f.i), f.z); f.m.material.opacity = (0.3 * day + 0.45 * d) * (1 - ss(1.3, 1.7, Math.abs(u))); }
      const sd = U.uSd.value, stretch = 0.55 * Math.min(2.6, Math.hypot(sd.x, sd.z) / Math.max(0.2, sd.y)), ang = Math.atan2(sd.z, -sd.x), ax = Math.cos(ang), az = -Math.sin(ang);
      for (const [m, x, z, r, len] of blobs) { const off = r * stretch * len; m.position.x = x + ax * off; m.position.z = z + az * off; m.scale.set(r * 2 + off * 2, 1, r * 2); m.rotation.y = ang; }
      blobM.opacity = 0.34 * day + 0.42 * d + 0.3 * n; catcherM.opacity = 0.22 * day + 0.26 * d + 0.18 * n;
    } };
  }
  return { makeLhcRoad };
}
