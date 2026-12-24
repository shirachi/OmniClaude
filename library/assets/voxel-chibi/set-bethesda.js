// @reel pool-five-porches
// set-bethesda.js: the living Pool of Bethesda (John 5:2), two basins split by a middle porch, five colonnaded porches, Jerusalem around it. ROOMS.bethesdaPool in set-fjallbacka.js.
// Ground plan: set-bethesda-plan.js (PLAN, TOP). Proof: reels/pool-five-porches/_proof/pool.
// PERF: export const SET = 'fjallbacka', SPOT = 'bethesdaPool';   export const mood = () => bethMood('bethDayPool', { stir: 0.6, stirAt: [0, 1.4] });   export const cam = () => CAM.hook();
//   mood keys: stir 0..1 rings from stirAt [x, z] and light on the columns, lit 0..1 the water glows, south 0 hides the south porch. key (1 day, .5 gold, 0 dusk) survives moodMix;
//   moodMix drops stir / stirAt / lit / south: spread them on afterwards. Water moves with t (closed form).
// This file must import nothing but the plan and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
import { PLAN, TOP, G } from './set-bethesda-plan.js';
export { PLAN, TOP, G };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const BETHESDA_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'bethesdaPool' };
export const BETHESDA_MOODS = {
  bethDayPool:  { gain: '#fff7e8', lift: '#020200', sat: 1.14, exposure: 1.02, vig: 0.17, hour: 11.4, fjGain: '#fffbf2', fjExposure: 0.98, card: [1.0, 0.97, 0.91], fog: '#f1e2c2', key: 1 },
  bethGoldPool: { gain: '#fff2dc', lift: '#030100', sat: 1.14, exposure: 1.02, vig: 0.22, hour: 16.6, fjGain: '#fff6e6', fjExposure: 1.0, card: [1.0, 0.9, 0.75], fog: '#f4cf98', key: 0.5 },
  bethDuskPool: { gain: '#f0eaff', lift: '#05040c', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 19.8, fjGain: '#f4f0ff', fjExposure: 1.06, card: [0.74, 0.68, 0.9], fog: '#8c74a8', key: 0 },
};
/** a mood plus the set's own keys */
export const bethMood = (name = 'bethDayPool', o = {}) => ({ ...BETHESDA_MOODS[name], ...o });

const D2R = Math.PI / 180;
const shot = (pos, look, fov) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll: 0 });
const spotPt = (at) => (typeof at === 'string' ? PLAN[at] : at);
/** orbit a mark; the lens is pulled in (never below 2.0) so that it stays over pool 1 and out of the waiting rows */
const orbit = (at, az, dist, h, lookH, fov) => {
  const P = spotPt(at), s = Math.sin(az * D2R);
  let d = dist; if (P[0] + d * s > 1.4) d = Math.max(2.0, (1.4 - P[0]) / s); if (P[0] + d * s < -1.4) d = Math.max(2.0, (-1.4 - P[0]) / s);
  return { pos: [P[0] + d * s, P[1] + h, P[2] + d * Math.cos(az * D2R)], look: [P[0], P[1] + lookH, P[2]], fov, roll: 0 };
};
const HOOK = () => shot([0.35, 0.55, 2.7], [0.13, 0.15, 0], 59);
export const CAM = {
  hook: HOOK,
  mid: (at = 'man', az = 0) => { const c = orbit(at, az, 2.8, 0.95, at === 'jesus' ? 0.5 : 0.24, 45); if (at === 'man') c.look[0] += 0.17; return c; },
  close: (at = 'man', az = 0) => orbit(at, az, 2.1, 0.66, at === 'jesus' ? 0.66 : 0.22, 34),
  wide: () => shot([0.12, 1.7, 6.9], [0, 0.45, 0.3], 66),
  back: () => shot([0.1, 1.1, -1.76], [0.05, -0.24, 1.25], 68),
  top: () => ({ ...TOP, pos: [...TOP.pos], look: [...TOP.look] }),
  /** k 0 = top .. 1 = hook, one arc that stays clear of every roof */
  crane: (k) => {
    const u = ss(0, 1, clamp(k)), a = TOP, b = HOOK(), C = [1.0, 11, 8.2], L = [1.4, G + 0.2, 3.2];
    const bz = (p, q, r) => p.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * q[i] + u * u * r[i]);
    return { pos: bz(a.pos, C, b.pos), look: bz(a.look, L, b.look), fov: lerp(a.fov, b.fov, u), roll: 0 };
  },
};

export function bethesdaSets({ THREE, tools, hh }) {
  const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const geo = new THREE.BoxGeometry(1, 1, 1);
  // one set of uniforms for every block material: porch shade and the light that dances on the stone
  const U = { uT: { value: 0 }, uStir: { value: 0 }, uAt: { value: new THREE.Vector2(0, 2) }, uG: { value: G }, uSouth: { value: 1 } };
  const patch = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLp = (instanceMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vLp; uniform float uT, uStir, uG, uSouth; uniform vec2 uAt;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float y = vLp.y - uG; float inbox = step(-3.32, vLp.x) * step(vLp.x, 7.92) * step(-1.92, vLp.z) * step(vLp.z, 8.52);
        float d = max(smoothstep(-0.68, -1.15, vLp.z), max(smoothstep(-2.08, -2.6, vLp.x), smoothstep(6.68, 7.2, vLp.x)));
        d = max(d, uSouth * smoothstep(7.28, 7.75, vLp.z)); d = max(d, 0.6 * smoothstep(1.98, 2.18, vLp.x) * smoothstep(2.62, 2.42, vLp.x));
        float shade = 1.0 - 0.36 * d * inbox * step(y, 1.66) * step(-0.05, y);
        diffuseColor.rgb *= shade; totalEmissiveRadiance *= shade * shade;
        if (uStir > 0.001 && inbox > 0.5 && y > -0.02 && y < 1.75) {
          float a = vLp.x * 7.0 + vLp.z * 5.0, b = y * 11.0; float c = sin(a + 1.6 * sin(b * 0.8 + uT * 2.1) + uT * 1.7) * sin(a * 0.63 - b + 1.3 * sin(a * 0.4 - uT * 1.9) - uT * 2.6);
          float near = exp(-0.22 * distance(vLp.xz, uAt));
          totalEmissiveRadiance += vec3(0.58, 0.48, 0.24) * pow(abs(c), 3.0) * uStir * near * (1.0 - smoothstep(0.9, 1.75, y));
        }
      }`);
  };
  /** voxel kit: add(tone, x, y0, z, w, h, d), x z centre, y0 = bottom over the ground. One InstancedMesh per tone. */
  function kit(grp, { E0 = 0.3, basic = false, cast = true, receive = true } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4();
    return {
      add(t, x, y0, z, w, h, d, ry = 0) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d, ry); },
      done() {
        for (const [t, L] of by) {
          const m = basic ? new THREE.MeshBasicMaterial({ color: t, fog: false }) : new THREE.MeshLambertMaterial({ color: t, emissive: new THREE.Color(t), emissiveIntensity: E0, fog: false });
          if (!basic) { m.onBeforeCompile = patch; m.customProgramCacheKey = () => 'bethesda-block'; }
          const n = L.length / 7, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { const j = i * 7; M4.makeRotationY(L[j + 6]); M4.scale({ x: L[j + 3], y: L[j + 4], z: L[j + 5] }); M4.setPosition(L[j], G + L[j + 1], L[j + 2]); im.setMatrixAt(i, M4); }
          im.castShadow = cast && !basic; im.receiveShadow = receive && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, a: new THREE.Color(t) });
        }
        by.clear();
      },
      look(tint, e = 1) { for (const { m, a } of ms) { m.color.copy(a).multiply(tint); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } },
    };
  }

  function makeBethesdaPool(grp) {
    const { canvasTex, light } = tools(grp), P = PLAN, B = P.box;
    const south = new THREE.Group(); grp.add(south);
    const V = kit(grp, { E0: 0.3 }), S = kit(south, { E0: 0.3 }), R = kit(grp, { E0: 0.34 }), RS = kit(south, { E0: 0.34 }), C = kit(grp, { E0: 0.24, cast: false }), F = kit(grp, { E0: 0.44, cast: false, receive: false });
    const HONEY = ['#e2bd82', '#d9b276', '#e8c58c', '#cfa86e', '#dcb87f'], COL = ['#efd29c', '#e7c88f', '#f3d9a8', '#e0c087'], TRIM = ['#f6e2b6', '#efd8a8', '#f9e8c2'];
    const PAVE = ['#d4ae77', '#c9a26c', '#ddb983', '#bf9a66', '#d0a971'], WALL = ['#a87a4e', '#9b6f46', '#b48456', '#8f6640'], DARK = ['#5a3f28', '#664a30', '#503722'];
    const TERRA = ['#c4552c', '#b84b26', '#cf6134', '#ad4522'], IMBREX = ['#dc7240', '#d4683a', '#e37c49'], RIDGE = ['#e88a55', '#de7e4a'];
    const WOOD = ['#8a5e38', '#7a5030', '#9a6c42'], CLAY = ['#b0683e', '#bd7548', '#a45d36'], CLAY2 = ['#c99160', '#bd8450', '#d49c6c'];
    const MAT = ['#c2a165', '#b39256', '#ceb074'], CLOTH = ['#a5452f', '#e9d7ae', '#b9772e', '#e2cb9a', '#7b4a4a', '#d9bd85'], LEAF = ['#66713a', '#77813f', '#586330', '#8a8f4c'];

    // ---------------- paving of the box (not over the basins), a dressed rim round each basin, basin walls and floor
    const pools = [P.pool1, P.pool2], inPool = (x, z, m = 0) => pools.some((p) => x > p.x0 - m && x < p.x1 + m && z > p.z0 - m && z < p.z1 + m);
    const cuts = (a0, a1, edges) => { const L = [a0, ...edges.filter((e) => e > a0 + 0.01 && e < a1 - 0.01), a1].sort((p, q) => p - q), out = []; for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.round((L[i + 1] - L[i]) / 0.32)), w = (L[i + 1] - L[i]) / n; for (let k = 0; k < n; k++) out.push([L[i] + (k + 0.5) * w, w]); } return out; };
    for (const [z, d] of cuts(B.z0, B.z1, [P.pool1.z0, P.pool1.z1])) for (const [x, w] of cuts(B.x0, B.x1, [-1.5, 1.5, 3.1, 6.1])) {
      if (inPool(x, z)) continue; const worn = hh(x * 3.7 + z * 11.3);
      V.add(pick(PAVE, hh(x * 7.1 + z * 2.9)), x, -0.3, z, w - 0.012, 0.3 - 0.014 * worn, d - 0.012);
    }
    V.add('#8a683f', (B.x0 - 1.5) / 2, -0.4, (B.z0 + B.z1) / 2, -1.5 - B.x0, 0.2, B.z1 - B.z0); V.add('#8a683f', 2.3, -0.4, (B.z0 + B.z1) / 2, 1.6, 0.2, B.z1 - B.z0); V.add('#8a683f', 7.0, -0.4, (B.z0 + B.z1) / 2, 1.8, 0.2, B.z1 - B.z0);
    V.add('#8a683f', 2.3, -0.4, -0.8, 7.6, 0.2, 2.2); V.add('#8a683f', 2.3, -0.4, 7.6, 7.6, 0.2, 1.8);
    for (const p of pools) {
      for (let y = -1.1, r = 0; r < 4; r++, y += 0.27) {
        for (let x = p.x0 + 0.2; x < p.x1; x += 0.4) for (const [z, s] of [[p.z0, -1], [p.z1, 1]]) V.add(pick(WALL, hh(x * 5 + r * 3 + z)), x, y, z + s * 0.06, 0.39, 0.262, 0.14);
        for (let z = p.z0 + 0.2; z < p.z1; z += 0.4) for (const [x, s] of [[p.x0, -1], [p.x1, 1]]) V.add(pick(WALL, hh(z * 5 + r * 3 + x)), x + s * 0.06, y, z, 0.14, 0.262, 0.39);
      }
      for (let x = p.x0 - 0.13; x < p.x1 + 0.1; x += (p.x1 - p.x0 + 0.26) / 9) for (const z of [p.z0 - 0.065, p.z1 + 0.065]) V.add(pick(TRIM, hh(x * 9 + z)), x + (p.x1 - p.x0 + 0.26) / 18, -0.05, z, (p.x1 - p.x0 + 0.26) / 9 - 0.015, 0.09, 0.15);
      for (let z = p.z0; z < p.z1 - 0.1; z += 0.4) for (const x of [p.x0 - 0.065, p.x1 + 0.065]) V.add(pick(TRIM, hh(z * 9 + x)), x, -0.05, z + 0.2, 0.15, 0.09, 0.385);
    }
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) V.add(pick(TRIM, hh(i * 7 + k)), -1.5 + 0.08 + 0.17 * i, -0.6, 3.7 + 0.175 + k * 0.35, 0.168, 0.575 - 0.062 * i, 0.34);   // steps down into pool 1
    for (let i = 0; i < 260; i++) { const x = B.x0 + 0.1 + (B.x1 - B.x0 - 0.2) * hh(i * 1.7), z = B.z0 + 0.2 + (B.z1 - B.z0 - 0.4) * hh(i * 2.9); if (inPool(x, z, 0.2)) continue; const s = 0.015 + 0.03 * hh(i * 5.1); V.add(pick([...PAVE, ...WALL], hh(i * 3.3)), x, -0.008, z, s * 1.6, 0.018, s); }

    // ---------------- columns
    const column = (K, x, z) => {
      const j = hh(x * 5.3 + z * 1.7);
      K.add(pick(TRIM, j), x, 0, z, 0.3, 0.07, 0.3); K.add(pick(COL, j + 0.3), x, 0.07, z, 0.25, 0.06, 0.25);
      for (let i = 0; i < 6; i++) { const t = pick(COL, hh(x * 3 + z * 7 + i * 1.9)), y = 0.13 + i * 0.235, w = 0.19 - 0.004 * i; K.add(t, x, y, z, w, 0.229, w * 0.66); K.add(t, x, y, z, w * 0.66, 0.228, w); K.add(WALL[2], x, y + 0.229, z, w * 0.6, 0.008, w * 0.6); }
      K.add(pick(TRIM, j + 0.5), x, 1.54, z, 0.22, 0.05, 0.22); K.add(pick(TRIM, j), x, 1.59, z, 0.29, 0.06, 0.29);
      for (const s of [-1, 1]) K.add(TRIM[1], x + s * 0.12, 1.53, z, 0.06, 0.07, 0.24);
    };
    const ZS = [0.5, 1.6, 2.7, 3.8, 4.9, 6.0];
    for (const x of [-2.0, 1.95, 2.65, 6.6]) for (const z of [-0.6, ...ZS, 7.2]) column(z > 7 ? S : V, x, z);
    for (const x of [-0.9, 1.15, 3.7, 4.65, 5.6]) column(V, x, -0.6);
    for (const x of [-1.0, 0.0, 1.0, 3.65, 4.65, 5.65]) column(S, x, 7.2);
    // architraves over every column row
    const arch = (K, x0, z0, x1, z1) => { const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = alongX ? x1 - x0 : z1 - z0, n = Math.round(L / 0.55), w = L / n;
      for (let i = 0; i < n; i++) { const c = (alongX ? x0 : z0) + (i + 0.5) * w, x = alongX ? c : x0, z = alongX ? z0 : c; K.add(pick(HONEY, hh(c * 3.1 + x0 + z0)), x, 1.65, z, alongX ? w - 0.01 : 0.24, 0.085, alongX ? 0.24 : w - 0.01); K.add(TRIM[0], x, 1.735, z, alongX ? w - 0.01 : 0.29, 0.035, alongX ? 0.29 : w - 0.01); } };
    arch(V, -2.0, -0.6, 1.95, -0.6); arch(V, 2.65, -0.6, 6.6, -0.6); arch(S, -2.0, 7.2, 1.95, 7.2); arch(S, 2.65, 7.2, 6.6, 7.2);
    for (const x of [-2.0, 1.95, 2.65, 6.6]) { arch(V, x, -0.6, x, 7.2); arch(S, x, 7.2, x, 8.45); arch(V, x, -1.85, x, -0.6); }

    // ---------------- back walls with arched niches
    const jar = (K, x, y, z, s, T) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.072, 0.045], [0.042, 0.06], [0.062, 0.025]].reduce((yy, [r, h], i) => {
      K.add(T[i % T.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(T[(i + 1) % T.length], x, yy, z, r * 1.4 * s, h * s - 0.001, r * 2 * s); return yy + h * s; }, y);
    const wall = (K, axis, at, a0, a1, face, niches) => {
      const put = (t, a, y, w, h, off, th) => (axis === 'x' ? K.add(t, a, y, at + face * off, w, h, th) : K.add(t, at + face * off, y, a, th, h, w));
      for (let y = 0, r = 0; r < 10; r++, y += 0.18) for (let a = a0 - (r % 2) * 0.2; a < a1; a += 0.4) {
        const s0 = Math.max(a, a0), s1 = Math.min(a + 0.4, a1); if (s1 - s0 < 0.02) continue;
        let parts = [[s0, s1]];
        for (const c of niches) { const yc = y + 0.09, hw = yc < 0.36 ? 0 : yc < 1.08 ? 0.36 : Math.sqrt(Math.max(0, 0.13 - (yc - 1.08) ** 2)); if (!hw) continue; parts = parts.flatMap(([p, q]) => [[p, Math.min(q, c - hw)], [Math.max(p, c + hw), q]].filter(([m, n]) => n - m > 0.015)); }
        for (const [p, q] of parts) { put(pick(WALL, hh(p * 3.7 + r * 5.9 + at)), (p + q) / 2, y, q - p - 0.012, 0.172, 0.012 * hh(p + r), 0.18); put(WALL[3], (p + q) / 2, y, q - p, 0.18, -0.02, 0.12); }
      }
      for (const c of niches) {
        put(DARK[0], c, 0.34, 0.74, 1.12, -0.07, 0.05); put(HONEY[3], c, 0.33, 0.8, 0.055, 0.03, 0.24);
        for (let i = 0; i <= 10; i++) { const q = Math.PI * i / 10; put(TRIM[i % 3], c + Math.cos(q) * 0.41, 1.04 + Math.sin(q) * 0.41, 0.11, 0.09, 0.03, 0.2); }
        for (const d of [-0.41, 0.41]) for (let y = 0.39; y < 1.02; y += 0.22) put(HONEY[(y * 10) % 3 | 0], c + d, y, 0.1, 0.21, 0.03, 0.2);
      }
      const n = Math.round((a1 - a0) / 0.44); for (let i = 0; i < n; i++) put(pick(TRIM, hh(i + at)), a0 + (i + 0.5) * (a1 - a0) / n, 1.8, (a1 - a0) / n - 0.01, 0.09, 0.02, 0.24);
    };
    wall(V, 'x', -1.81, -3.3, 7.9, 1, [-2.45, 0.1, 3.95, 5.6]); wall(S, 'x', 8.41, -3.3, 7.9, -1, [-2.45, -0.5, 0.95, 3.95, 5.6]);
    wall(V, 'z', -3.21, -1.72, 8.32, 1, [-0.05, 2.15, 4.35, 6.55]); wall(V, 'z', 7.81, -1.72, 8.32, -1, [-0.05, 2.15, 4.35, 6.55]);
    for (const [x, z] of [[0.32, -1.82], [-2.5, -1.82], [3.95, -1.82]]) jar(V, x, 0.385, z, 0.85, CLAY);
    for (const [x, z] of [[-3.2, -0.05], [-3.2, 4.3], [-3.2, 4.45], [7.8, 2.15]]) jar(V, x, 0.385, z, 0.9, CLAY2);

    // ---------------- terracotta roofs: one tile field, each cell belongs to one porch only
    const roofs = [['west', -3.3, -1.85, -1.9, 8.5, 'z'], ['east', 6.45, 7.9, -1.9, 8.5, 'z'], ['north', -3.3, 7.9, -1.9, -0.45, 'x'], ['south', -3.3, 7.9, 7.05, 8.5, 'x'], ['middle', 1.7, 2.9, -1.9, 8.5, 'z']];
    const owner = (x, z) => { if (x < -1.85) return 'west'; if (x > 6.45) return 'east'; if (z < -0.45) return x > 1.7 && x < 2.9 ? 'middle' : 'north'; if (z > 7.05) return x > 1.7 && x < 2.9 ? 'middle' : 'south'; return x > 1.7 && x < 2.9 ? 'middle' : null; };
    for (const [name, x0, x1, z0, z1, axis] of roofs) {
      const alongX = axis === 'x', a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1, c0 = alongX ? z0 : x0, c1 = alongX ? z1 : x1, K = name === 'south' ? RS : R;
      const na = Math.round((a1 - a0) / 0.17), nc = Math.max(6, Math.round((c1 - c0) / 0.18)), wa = (a1 - a0) / na, wc = (c1 - c0) / nc, cm = (c0 + c1) / 2, half = (c1 - c0) / 2;
      const hy = (c) => 1.81 + 0.34 * (1 - Math.abs(c - cm) / half);
      const put = (t, a, c, y, sa, h, sc) => (alongX ? K.add(t, a, y, c, sa, h, sc) : K.add(t, c, y, a, sc, h, sa));
      for (let i = 0; i < na; i++) {
        const a = a0 + (i + 0.5) * wa, im = i % 2;
        for (let j = 0; j < nc; j++) {
          const c = c0 + (j + 0.5) * wc; if (owner(alongX ? a : c, alongX ? c : a) !== name) continue;
          const y = hy(c); put(pick(im ? IMBREX : TERRA, hh(a * 7.3 + c * 3.1)), a, c, y - 0.075, wa * (im ? 0.62 : 1.04), 0.075 + (im ? 0.04 : 0) - 0.012 * (j % 2), wc * 1.02);
          if (im) put(pick(TERRA, hh(a + c)), a, c, y - 0.08, wa * 1.1, 0.06, wc);
        }
        if (owner(alongX ? a : cm, alongX ? cm : a) === name) put(RIDGE[i % 2], a, cm, hy(cm) - 0.01, wa - 0.012, 0.075 + 0.012 * (i % 2), 0.13);
        for (const c of [c0 + 0.005, c1 - 0.005]) if (owner(alongX ? a : c + (c < cm ? 0.04 : -0.04), alongX ? c + (c < cm ? 0.04 : -0.04) : a) === name) put(pick(TRIM, hh(a + c)), a, c, 1.755, wa - 0.008, 0.07, 0.1);
        if (i % 4 === 1 && owner(alongX ? a : cm, alongX ? cm : a) === name) { put(WOOD[1], a, cm, 1.74, 0.07, 0.08, c1 - c0 - 0.1); }
      }
      for (const [a, s] of [[a0 + 0.05, 1], [a1 - 0.05, -1]]) for (let j = 0; j < nc; j++) { const c = c0 + (j + 0.5) * wc; if (owner(alongX ? a + 0.02 * s : c, alongX ? c : a + 0.02 * s) !== name) continue; put(pick(HONEY, hh(c * 5 + a)), a, c, 1.78, 0.1, hy(c) - 1.84, wc - 0.008); put(TRIM[0], a, c, hy(c) - 0.02, 0.14, 0.07, wc); }
    }

    // ---------------- cloth awnings that stir in the air (west, east, south)
    const sways = [];
    const drape = (parent, x, z0, z1, A, Bt, sd) => {
      const g = new THREE.Group(); g.position.set(x, G + 1.66, 0); parent.add(g); const K = kit(g, { E0: 0.3 }), n = 8, w = (z1 - z0) / n;
      for (let i = 0; i < n; i++) { const drop = 0.34 + 0.09 * Math.sin(Math.PI * (i + 0.5) / n) + 0.02 * (i % 2), t = i % 3 === 1 ? Bt : A; K.add(t, 0.012 * Math.sin(i * 2.2), -drop - G, z0 + (i + 0.5) * w, 0.03, drop, w + 0.004); K.add(Bt, 0.012 * Math.sin(i * 2.2), -drop - 0.04 - G, z0 + (i + 0.5) * w, 0.032, 0.04, w * 0.6); }
      K.done(); sways.push([g, sd, K]);
    };
    drape(grp, -1.99, 0.66, 1.44, CLOTH[0], CLOTH[1], 1); drape(grp, -1.99, 3.96, 4.74, CLOTH[2], CLOTH[3], 2); drape(grp, 6.59, 1.76, 2.54, CLOTH[4], CLOTH[5], 3); drape(grp, 2.66, 3.96, 4.74, CLOTH[2], CLOTH[1], 4); drape(grp, 1.94, 4.0, 4.7, CLOTH[0], CLOTH[5], 5);

    // ---------------- clutter: mats (laid and rolled), crutches, jars, baskets, bowls, bundles, plants
    const laid = (K, x, z, w, d, sd) => { const n = Math.round(Math.max(w, d) / 0.09); for (let i = 0; i < n; i++) { const t = i % 4 === 1 ? '#8e6b3c' : pick(MAT, hh(sd + i)); if (w > d) K.add(t, x - w / 2 + (i + 0.5) * w / n, 0, z, w / n - 0.006, 0.028, d); else K.add(t, x, 0, z - d / 2 + (i + 0.5) * d / n, w, 0.028, d / n - 0.006); } };
    const roll = (K, x, y, z, len, alongX, sd) => { for (const [a, b] of [[0.13, 0.09], [0.09, 0.13]]) K.add(pick(MAT, hh(sd)), x, y + (0.13 - b) / 2, z, alongX ? len : a, b, alongX ? a : len); for (const s of [-0.3, 0.3]) K.add('#7a4a30', x + (alongX ? s * len : 0), y - 0.004, z + (alongX ? 0 : s * len), alongX ? 0.035 : 0.14, 0.14, alongX ? 0.14 : 0.035); };
    const folded = (K, x, z, sd) => { for (let i = 0; i < 3; i++) K.add(pick(CLOTH, hh(sd + i * 3)), x + 0.01 * i, i * 0.045, z - 0.008 * i, 0.3 - 0.03 * i, 0.043, 0.22 - 0.02 * i); };
    const crutch = (K, x, z, dx, dz) => { for (let i = 0; i < 8; i++) K.add(WOOD[i % 3], x + dx * i / 8, i * 0.092, z + dz * i / 8, 0.034, 0.096, 0.034); K.add(WOOD[1], x + dx, 0.73, z + dz, Math.abs(dz) > Math.abs(dx) ? 0.17 : 0.05, 0.045, Math.abs(dz) > Math.abs(dx) ? 0.05 : 0.17); K.add(WOOD[2], x + dx * 0.55, 0.4, z + dz * 0.55, 0.08, 0.035, 0.08); };
    const basket = (K, x, z, r, sd) => { for (let l = 0; l < 3; l++) { const q = r * (1 + 0.1 * l); K.add(MAT[l % 2], x, l * 0.055, z, q * 2, 0.053, q * 1.5); K.add(MAT[(l + 1) % 2], x, l * 0.055, z, q * 1.5, 0.052, q * 2); } for (let i = 0; i < 9; i++) K.add(pick(['#d8a94a', '#9a5a34', '#7a7e3a'], hh(sd + i)), x + (hh(sd + i * 3) - 0.5) * r * 1.6, 0.15, z + (hh(sd + i * 7) - 0.5) * r * 1.6, 0.055, 0.05, 0.055); };
    const plant = (K, x, z, s, sd) => { jar(K, x, 0, z, s * 1.2, CLAY2); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 0.16 * s * Math.sqrt((i % 11 + 0.5) / 11), y = 0.38 * s + 0.26 * s * hh(sd + i); K.add(pick(LEAF, hh(sd + i * 3)), x + Math.sin(a) * q, y, z + Math.cos(a) * q, 0.07 * s, 0.055 * s, 0.07 * s); } };
    const bowl = (K, x, z) => { K.add(CLAY[0], x, 0, z, 0.13, 0.04, 0.1); K.add(CLAY[1], x, 0, z, 0.1, 0.039, 0.13); K.add(DARK[1], x, 0.035, z, 0.07, 0.012, 0.07); };
    // north porch: the central bay stays clear for the lens and the man
    folded(V, -1.45, -1.3, 2); jar(V, -1.62, 0, -0.92, 1.5, CLAY); jar(V, -1.34, 0, -1.02, 1.1, CLAY2); crutch(V, -0.9 - 0.2, -0.5, 0.18, -0.07); roll(V, -1.45, 0, -0.62, 0.42, true, 3); basket(V, 1.55, -1.0, 0.13, 4); laid(V, -2.5, -1.15, 0.5, 0.9, 5);
    jar(V, 1.42, 0, -0.55, 0.95, CLAY2); bowl(V, 0.98, -0.52); folded(V, 1.6, -1.45, 6); plant(V, 3.45, -0.95, 1.1, 7); laid(V, 4.2, -1.15, 0.9, 0.5, 8); laid(V, 5.15, -1.15, 0.45, 0.9, 9); jar(V, 6.2, 0, -1.3, 1.4, CLAY); crutch(V, 5.75, -0.55, -0.12, -0.04);
    bowl(V, -0.42, -0.72); folded(V, 0.46, -1.08, 61); jar(V, -0.62, 0, -1.3, 0.7, CLAY2); jar(V, 0.44, 0, -0.85, 0.65, CLAY2);
    for (let i = 0; i < 70; i++) { const s = 0.012 + 0.02 * hh(i * 8.3); V.add(pick(['#d8b45e', '#8a6a42', '#b39256'], hh(i * 2.2)), -1.3 + 2.8 * hh(i * 4.7), 0, -1.6 + 1.9 * hh(i * 9.9), i % 2 ? s * 3 : s * 0.6, 0.006, i % 2 ? s * 0.6 : s * 3, hh(i) * 3); }
    // west porch and ledge, behind the waiting people
    for (const [z, sd] of [[0.15, 11], [1.45, 12], [2.45, 13], [3.55, 14], [5.45, 15]]) laid(V, -2.5 - 0.1 * hh(sd), z, 0.8, 0.45, sd);
    jar(V, -2.22, 0, 0.55, 1.35, CLAY); jar(V, -2.28, 0, 0.85, 1.0, CLAY2); basket(V, -2.25, 1.95, 0.13, 16); crutch(V, -1.82, 2.66, -0.16, 0.03); jar(V, -2.75, 0, 3.05, 1.6, CLAY2); folded(V, -2.6, 4.45, 17); plant(V, -2.45, 6.55, 1.3, 18); bowl(V, -1.68, 1.5); bowl(V, -1.66, 3.5); roll(V, -1.68, 0, 5.35, 0.45, false, 19); jar(V, -1.7, 0, 5.85, 1.1, CLAY); folded(V, -1.7, 6.3, 20); plant(V, -2.55, -0.05, 1.0, 21);
    // middle porch
    for (const [z, sd] of [[1.35, 31], [2.4, 32], [4.35, 33], [6.45, 34]]) laid(V, 2.3, z, 0.42, 0.8, sd);
    jar(V, 2.22, 0, 0.1, 1.15, CLAY2); basket(V, 2.3, 3.35, 0.11, 35); crutch(V, 1.73, 4.86, 0.16, 0.03); roll(V, 1.68, 0, 5.4, 0.42, false, 36); folded(V, 2.35, 5.4, 37); jar(V, 1.72, 0, 6.4, 1.2, CLAY); bowl(V, 1.66, 2.45); bowl(V, 2.95, 3.1);
    // east and south
    for (const [z, sd] of [[0.4, 41], [1.9, 42], [3.3, 43], [5.0, 44]]) laid(V, 7.2, z, 0.8, 0.45, sd);
    jar(V, 6.85, 0, 1.0, 1.5, CLAY); jar(V, 6.9, 0, 4.1, 1.2, CLAY2); folded(V, 6.35, 2.2, 45); crutch(V, 6.36, 3.78, 0.16, 0.02); plant(V, 7.35, 6.1, 1.3, 46); basket(V, 6.35, 5.5, 0.14, 47); roll(V, 3.35, 0, 2.2, 0.42, false, 48); folded(V, 3.35, 4.2, 49);
    for (const [x, sd] of [[-2.6, 51], [-0.55, 52], [0.6, 53], [4.1, 54], [5.2, 55]]) laid(S, x, 7.85, 0.5, 0.75, sd);
    jar(S, -1.5, 0, 7.6, 1.4, CLAY); jar(S, 1.45, 0, 7.55, 1.2, CLAY2); basket(S, 0.05, 6.88, 0.11, 56); folded(S, -1.3, 6.88, 57); plant(S, 6.2, 7.9, 1.3, 58); crutch(S, 3.3, 7.12, 0.16, 0.03);
    // ---------------- Jerusalem around it: street, packed flat roofs (muted so the box reads), the Temple, hills
    const CITY = ['#b7a184', '#a99479', '#c0ab8d', '#9d8a72', '#b09a80'], CITYR = ['#a89680', '#b4a18a', '#9a8974', '#beac93'], HOLE = '#54432f', STREET = ['#8d7558', '#836c51', '#957d5f'];
    const rise = (z) => Math.max(0, -z - 11) * 0.13;
    C.add(STREET[1], 2.3, -1.7, 4.0, 46, 0.2, 50);   // underlay: no hole to the world between the street tiles and the box
    for (let x = -18; x < 22; x += 0.8) for (let z = -18; z < 26; z += 0.8) { const cx = x + 0.4, cz = z + 0.4; if (cx > B.x0 - 0.4 && cx < B.x1 + 0.4 && cz > B.z0 - 0.4 && cz < B.z1 + 0.4) continue; C.add(pick(STREET, hh(x * 3 + z * 5)), cx, -0.5, cz, 0.79, 0.47 + rise(cz), 0.79); }
    V.add(HONEY[3], 2.3, -0.3, B.z0 - 0.2, B.x1 - B.x0 + 0.8, 0.27, 0.4); V.add(HONEY[3], 2.3, -0.3, B.z1 + 0.2, B.x1 - B.x0 + 0.8, 0.27, 0.4); V.add(HONEY[1], B.x0 - 0.2, -0.3, 3.3, 0.4, 0.27, B.z1 - B.z0); V.add(HONEY[1], B.x1 + 0.2, -0.3, 3.3, 0.4, 0.27, B.z1 - B.z0);
    const house = (x, z, w, d, h, y, sd) => {
      const t = pick(CITY, hh(sd)), rt = pick(CITYR, hh(sd + 1));
      C.add(t, x, y - 0.3, z, w, h + 0.3, d); C.add(rt, x, y + h, z, w - 0.16, 0.03, d - 0.16);
      for (const s of [-1, 1]) { C.add(t, x, y + h, z + s * (d / 2 - 0.06), w, 0.12, 0.12); C.add(t, x + s * (w / 2 - 0.06), y + h, z, 0.12, 0.118, d - 0.24); }
      const r = hh(sd + 2);
      if (r < 0.22) { const q = Math.min(w, d) * 0.3; for (let i = 0; i < 4; i++) { const u = q * Math.cos(i * 0.36) * 2; C.add(CITYR[(i % 2) + 1], x, y + h + 0.03 + i * q * 0.24, z, u, q * 0.25, u * 0.72); C.add(CITYR[2], x, y + h + 0.03 + i * q * 0.24, z, u * 0.72, q * 0.245, u); } }
      else if (r < 0.55) C.add(pick(CITY, hh(sd + 3)), x - w * 0.18, y + h, z - d * 0.15, w * 0.45, 0.55, d * 0.45);
      else if (r < 0.75) { for (let i = 0; i < 5; i++) C.add(i % 2 ? '#c9b894' : '#96604a', x - w * 0.22 + i * w * 0.11, y + h + 0.3, z + d * 0.1, w * 0.11, 0.035, d * 0.4); for (const s of [-0.25, 0.3]) C.add(WOOD[1], x + s * w, y + h, z + d * 0.28, 0.05, 0.3, 0.05); }
      else jar(C, x + w * 0.2, y + h + 0.02, z, 1.6, CLAY);
      for (let i = 0; i < 2; i++) { if (hh(sd + 4 + i) < 0.8) C.add(HOLE, x - w * 0.22 + i * w * 0.44, y + h * 0.42, z + d / 2, 0.18, 0.3, 0.04); if (hh(sd + 7 + i) < 0.6) C.add(HOLE, x + (i ? 1 : -1) * w / 2, y + h * 0.42, z - d * 0.2 + i * d * 0.3, 0.04, 0.3, 0.18); }
    };
    for (let i = 0, x = -28; x < 32; x += 2.15, i++) for (let j = 0, z = -26; z < 34; z += 2.15, j++) {
      const sd = i * 31.7 + j * 7.3, cx = x + 0.5 * (hh(sd + 11) - 0.5), cz = z + 0.5 * (hh(sd + 12) - 0.5), w = 1.5 + 0.62 * hh(sd + 13), d = 1.5 + 0.62 * hh(sd + 14);
      if (cx + w / 2 > B.x0 - 1.0 && cx - w / 2 < B.x1 + 1.0 && cz + d / 2 > B.z0 - 1.1 && cz - d / 2 < B.z1 + 1.0) continue;
      if (cx > -5 && cx < 8 && cz < -19) continue;                                                           // the Temple mount
      const low = cz > 8 ? 0.75 : 1; house(cx, cz, w, d, (0.8 + 1.25 * hh(sd + 15)) * low, rise(cz), sd);
    }
    const temple = (X, Y, Z) => {
      const W = ['#f3e8d0', '#ebdec2', '#f8f0dc'], GOLD = ['#e0a52e', '#efbb46', '#c98f22'];
      for (let i = 0; i < 12; i++) C.add(pick(CITY, hh(i * 3)), X - 6.05 + i * 1.1, -0.3, Z + 2.4, 1.09, Y + 0.3, 1.6);
      F.add(W[1], X, Y, Z - 0.6, 12.4, 0.7, 6); F.add(W[0], X, Y + 0.7, Z - 1.6, 5.2, 4.4, 3.4); F.add(W[2], X, Y + 5.1, Z - 1.6, 5.6, 0.25, 3.8);
      F.add(GOLD[1], X, Y + 5.35, Z - 1.6, 5.8, 0.16, 4.0); for (let i = 0; i < 11; i++) F.add(GOLD[i % 3], X - 2.6 + i * 0.52, Y + 5.5, Z + 0.3, 0.16, 0.38, 0.16);
      F.add('#5b3a52', X, Y + 0.7, Z + 0.12, 1.3, 3.0, 0.08); F.add(GOLD[0], X, Y + 3.7, Z + 0.16, 1.8, 0.24, 0.12); for (const s of [-1, 1]) F.add(GOLD[0], X + s * 0.78, Y + 0.7, Z + 0.16, 0.2, 3.0, 0.14);
      for (const cx of [-2.25, -1.35, 1.35, 2.25]) { F.add(W[2], X + cx, Y + 0.7, Z + 0.35, 0.34, 3.7, 0.34); F.add(GOLD[1], X + cx, Y + 4.4, Z + 0.35, 0.5, 0.2, 0.5); }
      F.add(W[0], X, Y + 4.6, Z + 0.25, 5.3, 0.4, 0.7); F.add(GOLD[2], X, Y + 4.78, Z + 0.62, 5.3, 0.1, 0.02);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { F.add(W[i % 3], X + s * (3.1 + i * 0.6), Y + 0.7, Z + 1.2, 0.22, 1.7, 0.22); F.add(W[1], X + s * (3.1 + i * 0.6), Y + 2.4, Z + 0.9, 0.61, 0.24, 1.1); F.add(TERRA[i % 4], X + s * (3.1 + i * 0.6), Y + 2.64, Z + 0.9, 0.61, 0.14, 1.2); }
    };
    temple(0.6, 2.2, -25);
    const ground = new THREE.Mesh(new THREE.RingGeometry(17, 84, 64, 1), new THREE.MeshLambertMaterial({ color: '#8f7a5c', emissive: new THREE.Color('#8f7a5c'), emissiveIntensity: 0.25, fog: false }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(2.3, G - 0.04, 3.3); grp.add(ground);
    const HILLS = [['#a99a72', '#b5a67c', '#9c9068'], ['#b4ada0', '#beb6a8', '#aaa398']];
    for (const [r, extra, tn] of [[52, 0, 0], [66, 3, 1]]) for (let a = 0; a < Math.PI * 2; a += 2.6 / r) {
      const north = Math.max(0, Math.cos(a)), h = 1.6 + extra + 2.6 * north + 1.3 * Math.sin(a * 5 + r) + 0.6 * Math.sin(a * 17), x = 2.3 + Math.sin(a) * r, z = 3.3 - Math.cos(a) * r;
      C.add(pick(HILLS[tn], hh(a * 77 + r)), x, -1, z, 3.2, Math.max(1, Math.round(h * 2) / 2) + 1, 3.2, -a);
      if (!tn && hh(a * 31) < 0.35) C.add('#6f7446', x - Math.sin(a) * 1.7, -1 + Math.max(1, h) * 0.8, z + Math.cos(a) * 1.7, 0.9, 1.1, 0.9);
    }
    for (let i = 0; i < 46; i++) { const a = hh(i * 3.3) * 6.283, r = 17 + 20 * hh(i * 5.7), x = 2.3 + Math.sin(a) * r, z = 3.3 + Math.cos(a) * r; if (z < -18 && x > -6 && x < 8) continue; const h = 2.6 + 1.2 * hh(i); C.add(WOOD[1], x, rise(z), z, 0.2, 0.6, 0.2); for (let k = 0; k < 6; k++) C.add(pick(['#4f6134', '#5d7040', '#455630'], hh(i + k)), x, rise(z) + 0.4 + k * h / 7, z, 0.75 - 0.1 * k, h / 6.5, 0.75 - 0.1 * k); }

    // ---------------- sky: three gradient domes faded by the hour, a few flat clouds
    const dome = (st, rad, order) => {
      const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.set(2.3, G, 3.3); m.renderOrder = order; grp.add(m); return m;
    };
    dome([[0, '#171446'], [0.26, '#2c2466'], [0.37, '#54408c'], [0.44, '#8a5c9a'], [0.478, '#c97b86'], [0.497, '#e79a70'], [0.512, '#5c4a62'], [1, '#2e2640']], 86, -6);
    const domeG = dome([[0, '#3f6cae'], [0.26, '#6a92c6'], [0.37, '#a9b6cc'], [0.44, '#e8c7a4'], [0.48, '#fbd08c'], [0.498, '#ffe2a6'], [0.512, '#b89868'], [1, '#7a6448']], 85.6, -5);
    const domeD = dome([[0, '#1f62bc'], [0.25, '#3d85d4'], [0.37, '#68aae4'], [0.44, '#a4d0ec'], [0.48, '#dae9e6'], [0.498, '#f4ead0'], [0.512, '#c4ac80'], [1, '#8f7a58']], 85.2, -4);
    const CL = kit(grp, { basic: true });
    for (const [ad, y, s] of [[-48, 17, 1.1], [-21, 25, 0.9], [-7, 14, 0.7], [15, 21, 1.0], [39, 15, 1.2], [70, 24, 1.1], [120, 18, 1.2], [180, 20, 1.3], [-120, 22, 1.2], [-78, 15, 0.9]]) {
      const a = ad * D2R, x0 = 2.3 + Math.sin(a) * 74, z0 = 3.3 - Math.cos(a) * 74;
      for (let j = 0; j < 8; j++) { const u = (j - 3.5) / 4, e = 1 - u * u, x = x0 + u * 5 * s * Math.cos(a), z = z0 + u * 5 * s * Math.sin(a), w = (1.7 + 1.5 * hh(ad + j)) * s; CL.add('#fbf6ea', x, y, z, w, (0.4 + 0.7 * e) * s, 1.3 * s); CL.add('#e6e2e4', x, y - 0.22 * s, z, w * 0.9, 0.24 * s, 1.1 * s); if (hh(j * 3 + ad) < e) CL.add('#ffffff', x + 0.3 * s, y + (0.35 + 0.6 * e) * s, z, w * 0.6, 0.45 * s, 1.1 * s); }
    }

    // ---------------- water: closed-form ripples, fake reflections of the colonnades, rings from stirAt
    const WU = { uT: U.uT, uStir: U.uStir, uAt: U.uAt, uCam: { value: new THREE.Vector3() }, uLit: { value: 0 }, uSouth: U.uSouth,
      uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uStone: { value: new THREE.Color() }, uPorch: { value: new THREE.Color() }, uRoof: { value: new THREE.Color() }, uSkyLo: { value: new THREE.Color() }, uSkyHi: { value: new THREE.Color() }, uGlint: { value: new THREE.Color() } };
    const wmat = new THREE.ShaderMaterial({ uniforms: WU, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vec4 w = vec4(position, 1.0); vec4 l = modelMatrix * w; vP = position; gl_Position = projectionMatrix * viewMatrix * l; }',
      fragmentShader: `varying vec3 vP; uniform vec3 uCam, uDeep, uShallow, uStone, uPorch, uRoof, uSkyLo, uSkyHi, uGlint; uniform float uT, uStir, uLit, uSouth; uniform vec2 uAt;
        void main(){
          vec2 p = vP.xz; float t = uT;
          vec2 g = vec2(0.0);
          g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 5.3 + t * 1.25) * 0.020;
          g += vec2(-0.5, 0.87) * cos(dot(p, vec2(-0.5, 0.87)) * 9.1 - t * 1.7) * 0.015;
          g += vec2(0.15, -0.99) * cos(dot(p, vec2(0.15, -0.99)) * 15.0 + t * 2.3 + sin(p.x * 3.0)) * 0.010;
          vec2 q = p - uAt; float r = length(q) + 1e-3; float env = uStir * exp(-0.45 * r);
          float ring = sin(r * 17.0 - t * 7.5);
          g += q / r * cos(r * 17.0 - t * 7.5) * 0.11 * env;
          vec3 V = normalize(vP - uCam); vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); vec3 R = reflect(V, N); R.y = max(R.y, 0.02);
          bool one = p.x < 2.3;
          float xa = one ? -2.0 : 2.65, xb = one ? 1.95 : 6.6;
          float tx = abs(R.x) < 1e-4 ? 1e4 : ((R.x < 0.0 ? xa : xb) - p.x) / R.x;
          float tz = abs(R.z) < 1e-4 ? 1e4 : ((R.z < 0.0 ? -0.6 : mix(40.0, 7.2, uSouth)) - p.y) / R.z;
          float d = min(tx, tz); float h = R.y * d - 0.14;
          float along = tx < tz ? p.y + R.z * d : p.x + R.x * d;
          float col = smoothstep(0.17, 0.10, abs(fract((along - 0.5) / 1.1 + 0.5) - 0.5) * 1.1);
          vec3 refl = mix(uPorch, uStone, col * 0.6 * (0.75 + 0.25 * sin(vP.z * 21.0 + vP.x * 3.0 - t * 2.0)));
          refl = mix(refl, uDeep, smoothstep(0.7, 1.7, h));   // only the feet of the colonnades show: no hard roof or sky shapes on the water
          float fres = 0.12 + 0.55 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 3.0);
          float edge = min(min(p.x - (one ? -1.5 : 3.1), (one ? 1.5 : 6.1) - p.x), min(p.y - 0.3, 6.7 - p.y));
          vec3 base = mix(uShallow, uDeep, smoothstep(0.0, 0.75, edge));
          float ca = sin(p.x * 6.1 + sin(p.y * 4.0 + t * 0.9) * 1.4 + t * 0.7) * sin(p.y * 5.3 + sin(p.x * 3.7 - t * 0.8) * 1.6 - t * 0.6);
          base += uShallow * pow(abs(ca), 6.0) * 0.38;
          vec3 c = mix(base, refl, fres);
          float s1 = sin(p.x * 23.0 + 2.0 * sin(p.y * 7.0 + t) + t * 1.9), s2 = sin(p.y * 31.0 - 1.7 * sin(p.x * 9.0 - t * 1.3) - t * 2.4);
          c += uGlint * pow(max(0.0, s1 * s2), 22.0) * smoothstep(-0.2, 0.9, sin(p.x * 2.3 + t * 0.6) * sin(p.y * 1.9 - t * 0.5)) * (0.6 + 1.0 * uLit);
          float line = sin(p.y * 13.0 + 2.6 * sin(p.x * 4.1 + t * 0.8) + 1.3 * sin(p.x * 9.7 - t * 1.4) + t * 1.1);
          c += uGlint * smoothstep(0.95, 1.0, line) * smoothstep(0.0, 1.0, sin(p.x * 3.1 + sin(p.y * 1.7) * 2.0 + t * 0.7)) * 0.055 * (1.0 + uLit);
          c += uGlint * smoothstep(0.7, 1.0, ring) * env * 0.34;
          c = mix(c, c * 1.18 + uShallow * 0.12, uLit);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    for (const p of pools) {
      const w = p.x1 - p.x0, d = p.z1 - p.z0, pg = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((p.x0 + p.x1) / 2, P.waterY, (p.z0 + p.z1) / 2);
      const m = new THREE.Mesh(pg, wmat); m.frustumCulled = false; grp.add(m);
      m.onBeforeRender = (rn, sc, cam) => { WU.uCam.value.setFromMatrixPosition(cam.matrixWorld); m.worldToLocal(WU.uCam.value); };
    }

    // ---------------- lamps, glows, motes, birds
    const rt = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [q, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(q, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const glow = (parent, hex, x, y, z, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: o })); m.position.set(x, G + y, z); m.scale.set(s, s, 1); parent.add(m); return m; };
    const flameM = new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false }), lamps = [[-0.66, 0, -0.4, 1.3], [-0.17, 0.385, -1.79, 4.1]].map(([x, y, z, ph]) => {
      V.add(CLAY[1], x, y, z, 0.15, 0.05, 0.11); V.add(CLAY[0], x, y, z, 0.11, 0.049, 0.15); V.add(CLAY2[0], x, y + 0.05, z, 0.09, 0.02, 0.09); V.add(CLAY[2], x + 0.09, y + 0.015, z, 0.06, 0.035, 0.045);
      const f = new THREE.Mesh(geo, flameM); f.position.set(x + 0.09, G + y + 0.085, z); grp.add(f);
      return { f, ph, g: glow(grp, '#ff9a34', x + 0.09, y + 0.11, z + 0.09, 0.6, 0), h: glow(grp, '#ff7a1c', x + 0.09, y + 0.1, z + 0.14, 1.2, 0), l: light('#ff9c40', x + 0.09, y + 0.22, z + 0.14) };
    });
    const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffd58a', fog: false, opacity: 0 })); sun.scale.set(3, 1, 3); grp.add(sun);   // lies flat on the water: a standing sprite was cut by the surface and left a seam
    const MM = new THREE.MeshBasicMaterial({ color: '#ffedc8', transparent: true, opacity: 0.3, fog: false }), motes = new THREE.InstancedMesh(geo, MM, 44), M4 = new THREE.Matrix4(); motes.frustumCulled = false; grp.add(motes);
    const birdM = new THREE.MeshBasicMaterial({ color: '#6a5a52', fog: false }), birds = [[-4, 7.5, -13, 0.4], [-2.8, 8.3, -14, 1.9], [5, 7, -12, 3.3]].map(([x, y, z, ph]) => {
      const g = new THREE.Group(), w = [-1, 1].map((q) => { const o = new THREE.Group(), b = new THREE.Mesh(geo, birdM); b.scale.set(0.42, 0.04, 0.13); b.position.x = q * 0.23; o.add(b); g.add(o); return o; });
      const b = new THREE.Mesh(geo, birdM); b.scale.set(0.1, 0.09, 0.3); g.add(b); grp.add(g); return { g, w, x, y, z, ph }; });

    for (const K of [V, S, R, RS, C, F, CL]) K.done();
    const key = light('#ffe9c4', -3.5, 5.5, 4.5), fill = light('#cfe0f4', 3.5, 3.2, 5.0), rim = light('#ffcf8a', 1.0, 3.5, -3.6);
    const ONE = new THREE.Color(1, 1, 1), GOLDT = new THREE.Color(1.04, 0.9, 0.72), DUSKT = new THREE.Color(0.42, 0.43, 0.82), tint = new THREE.Color(), city = new THREE.Color();
    const tri = (k, a, b, c) => (k >= 0.5 ? b.clone().lerp(c, (k - 0.5) * 2) : a.clone().lerp(b, k * 2));
    const col = (h) => new THREE.Color(h);
    const W3 = { uDeep: ['#142a52', '#0a5f66', '#046a74'], uShallow: ['#2a5a80', '#1a9a90', '#12a7a4'], uStone: ['#4a3a62', '#c48a4e', '#d2ad76'], uPorch: ['#140f26', '#3a2416', '#3c2a1c'], uRoof: ['#41244a', '#a8461e', '#b4502a'], uSkyLo: ['#d58a86', '#f6c688', '#c6e0ec'], uSkyHi: ['#3a2c78', '#7ca0d0', '#4a90da'], uGlint: ['#b9a2ff', '#ffd98e', '#eafff6'] };
    const WC = Object.fromEntries(Object.entries(W3).map(([n, v]) => [n, v.map(col)]));
    return { frame(k2, n, M, t) {
      t += M.dt ?? 0;   // dt [s]: shifts the water clock, so a last shot can land on the first shot's frame 0
      const k = clamp(M.key ?? 1), dusk = clamp(1 - k * 2), st = clamp(M.stir ?? 0), lit = clamp(M.lit ?? 0), so = (M.south ?? 1) > 0.5;
      south.visible = so;
      U.uT.value = t; U.uStir.value = st; U.uSouth.value = so ? 1 : 0; const at = M.stirAt ?? [0, 2.0]; U.uAt.value.set(at[0], at[1]); WU.uLit.value = lit;
      tint.copy(tri(k, DUSKT, GOLDT, ONE));
      for (const K of [V, S]) K.look(tint, 1 - 0.3 * dusk); for (const K of [R, RS]) K.look(tint, 1 - 0.2 * dusk);
      city.copy(tint).multiplyScalar(1 - 0.12 * dusk); C.look(city, 1 - 0.3 * dusk); F.look(tri(k, col('#8a70a8'), col('#ffd8a0'), ONE), 1); CL.look(tri(k, col('#8c66a0'), col('#ffdcae'), ONE));
      for (const [, , K] of sways) K.look(tint, 1);
      ground.material.color.set('#8f7a5c').multiply(city); ground.material.emissive.copy(ground.material.color);
      domeD.material.opacity = clamp((k - 0.5) * 2); domeG.material.opacity = clamp(k * 2);
      for (const nm of Object.keys(WC)) WU[nm].value.copy(tri(k, ...WC[nm]));
      key.intensity = tri(k, col('#000000').setScalar(0), col('#000000').setScalar(1), col('#000000').setScalar(0.75)).r * 20 * k2 + 7 * k2 * dusk;
      key.color.set(k < 0.25 ? '#8c8cff' : k < 0.75 ? '#ffc472' : '#ffe9c4'); fill.intensity = lerp(8, 8, k) * k2; fill.color.set(k < 0.25 ? '#8a7cf0' : '#cfe0f4'); rim.intensity = lerp(3, 9, k) * k2;
      for (const L of lamps) { const fl = 1 + 0.12 * Math.sin(t * 11 + L.ph) + 0.08 * Math.sin(t * 17.3 + L.ph * 2), on = dusk;
        L.f.visible = on > 0.05; L.f.scale.set(0.03, 0.075 * fl * (0.4 + 0.6 * on), 0.03); L.g.material.opacity = 0.85 * on * fl; L.h.material.opacity = 0.13 * on * fl; L.l.intensity = 2.2 * on * fl * k2; L.l.distance = 3.5 * Math.sqrt(k2); }
      sun.position.set(at[0], P.waterY + 0.004, at[1]); sun.material.opacity = 0.14 * lit * (1 + 0.06 * Math.sin(t * 1.3));
      for (const [g, sd] of sways) g.rotation.z = 0.035 * Math.sin(t * 1.1 + sd) + 0.015 * Math.sin(t * 2.6 + sd * 2);
      MM.opacity = lerp(0.14, 0.3, k);
      for (let i = 0; i < 44; i++) { const s = 0.003 + 0.004 * hh(i * 3.1), x = ((hh(i * 1.7) * 4 + t * (0.04 + 0.05 * hh(i))) % 4) - 2, y = 0.15 + 1.5 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.8 + i), z = -0.4 + 2.0 * hh(i * 4.3); M4.makeScale(s, s, s); M4.setPosition(x, G + y, z); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true;
      for (const b of birds) { const a = t * 0.3 + b.ph; b.g.position.set(b.x + 2 * Math.sin(a), G + b.y + 0.3 * Math.sin(t * 0.5 + b.ph), b.z + Math.cos(a)); b.g.rotation.y = a + Math.PI / 2; const f = 0.45 * Math.sin(t * 8 + b.ph * 3); b.w[0].rotation.z = -f - 0.12; b.w[1].rotation.z = f + 0.12; }
    } };
  }
  return { makeBethesdaPool };
}
