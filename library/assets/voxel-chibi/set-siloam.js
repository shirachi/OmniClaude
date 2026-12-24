// @reel fell-in-the-dark
// set-siloam.js: `siloamTunnel`, the one water tunnel of fell-in-the-dark (treatment.md Geometry A). Proof: reels/_fitd_tunnel_proof.
//
// HOW TO USE (perf file):
//   export const SET = 'fjallbacka', SPOT = 'siloamTunnel';
//   import { SILOAM, tunnelMood } from '../../../library/assets/voxel-chibi/set-siloam.js';
//   export const mood = (f) => tunnelMood({ candle: 1, candleAt: [x, h, z] });
//   export const cam = () => SILOAM.cams.sideCandle;          // or SILOAM.cam(pos, look, fov)  (heights over the floor)
//   actor: pos: [x, -0.8, z]  (pose y 0: the water at 0.2 cuts the card). z about -0.2..0.1.
// MOOD KEYS (all optional):
//   candle 0..1, candleAt [x, h, z]      warm light and its reflection (the flame itself is a prop). 0 = blue dark, still readable.
//   letters 0..1                         the whole inscription glows gold.
//   touch 0..1, touchRow 0..5            one line glows from its right end leftwards (SILOAM.linePoint(row, touch) = the fingertip).
//   near 0|1                             1 = near wall there (shots down the tunnel, az +-90); 0 = side-on, floor/water/roof run to the lens.
//   far 0..1                             the dot of daylight at the +x end.   day 0..1   the mouth at the -x end (default 1).
//   torch 0..1, torchAt [x, h, z]        phone light / explorers' lantern.
//   old 0|1                              700 BC: pale fresh pick marks, oil lamps in niches, no letters.
//   flood -9..9 | null                   water only at x < flood, foam and a raised crest at the front. null = water everywhere.
//   under 0|1, underZ                    half-under lens: a blue water "glass" at z underZ (0.22), surface only behind underBack (-0.22).
//   rings [[x, z, age_s, k], ...]        splash rings (up to 4). Standing actors get wading ripples by themselves.
//   roll 0..1                            one loose stone at SLIP rolls.   rim 0..1  crisp blue outline on every actor card (default 1).
// SIZES: chibi metres, floor y -0.8, heights over the floor. Camera az 0 looks toward -z. Keep cameras below the roof (1.12 for x < -1.6).
// LIGHT: props built with litMaterial(THREE, 'siloamTunnel') (set-siloam-core.js) take the same light as the rock.
// Imports only the core, touches no browser global at top level (node loads it for the bake).
import { G, WATER, ROCK, ROCKD, WET, clamp, lerp, ss, hash, pick, vn, registerLamps, rigOf, litMaterial, letterMarks, drawWorn, rowY, rowEnd, coreKit } from './set-siloam-core.js';

const ROOM = 'siloamTunnel', D2R = Math.PI / 180;
const WB = -0.55, WN = 0.55, X0 = -9, X1 = 9;
const PW = 0.95, PH = 0.6, PX = 0.55, PY = 0.92, PZ = -0.45, TURN = 18, TAN = Math.tan(TURN * D2R), COS = Math.cos(TURN * D2R), SIN = Math.sin(TURN * D2R);
/** roof underside (height over the floor) */
const roofH = (x) => (x < -1.6 ? 1.12 : x < -1.1 ? lerp(1.12, 1.75, (x + 1.6) / 0.5) : x < 1.6 ? 1.75 : x < 1.9 ? lerp(1.75, 1.45, (x - 1.6) / 0.3) : 1.45);
const NICHES = [-4.3, -2.5, -0.55, 1.75, 3.4, 5.2], NH = 0.72;

/** point on the letter panel, u 0..1 left to right, v 0..1 top to bottom, off = metres out of the plate. Returns [x, height, z]. */
const panelPoint = (u, v, off = 0) => { const a = (u - 0.5) * PW; return [PX + a * COS - off * SIN, PY + (0.5 - v) * PH, PZ + a * SIN + off * COS]; };
const ROW_END = rowEnd;
/** fingertip point for line `row` at reading progress p 0..1 (right to left) */
const linePoint = (row, p, off = 0.03) => panelPoint(lerp(0.96, ROW_END(row), clamp(p)), rowY(row), off);
const cam = (pos, look, fov, roll = 0) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll });
/** camera square on the letters: dist from the plate, the plate centre `lift` screen-fractions above the middle */
const square = (dist = 2.6, fov = 40, lift = 0.08, at = [0.5, 0.5]) => { const c = panelPoint(at[0], at[1]), H = 2 * dist * Math.tan(fov * D2R / 2), p = panelPoint(at[0], at[1], dist);
  return cam([p[0], c[1] - lift * H, p[2]], [c[0], c[1] - lift * H, c[2]], fov); };
const touchCam = (p = 0.5, row = 2, dist = 0.95, fov = 40) => { const a = linePoint(row, p, 0), h = a[1] - 0.04, q = [a[0] - dist * SIN, h, a[2] + dist * COS]; return cam(q, [a[0], h, a[2]], fov); };

export const SILOAM = {
  G, WATER, back: WB, near: WN, x: [X0, X1], roofH,
  panel: { x: PX, h: PY, z: PZ, w: PW, hgt: PH, turn: TURN }, panelPoint, linePoint, cam, square, touchCam,
  /** ground points [x, y, z] (y = floor) */
  marks: { slip: [-0.5, G, 0], surface: [-0.14, G, -0.12], mouth: [-7.6, G, 0], wade: [-2.6, G, 0], bay: [0.3, G, 0], beyond: [2.0, G, -0.14], far: [8.4, G, 0] },
  /** proven in reels/_fitd_tunnel_proof */
  cams: {
    hook: cam([-0.76, 0.74, 3.15], [-0.76, 0.6, 0], 44),          // side-on full figure at SLIP (near 0)
    sideCandle: cam([0.33, 0.8, 3.15], [0.33, 0.62, -0.2], 42), // side-on: boy at surface, letters on the right
    letters: square(),                                          // s12: square on the plate
    macroTouch: touchCam(0.5, 2, 1.3),                               // s11: fingertips on row 2
    down: cam([0.2, 0.98, 0.12], [9, -0.36, 0.02], 52),          // s06: behind him toward +x (near 1); boy at marks.beyond
    old: cam([2.7, 1.02, 0.06], [-2.0, 0.14, -0.02], 50),       // s19 / s20: toward -x (near 1), the wave comes at the lens
    waterline: cam([-0.5, 0.2, 1.15], [-0.5, 0.05, 0], 36),     // s08: half-under lens (under 1)
  },
};
export const SILOAM_TUNNEL_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-95, 95], room: ROOM };

const BASE = { gain: '#ffffff', lift: '#02040b', sat: 1.08, exposure: 1.0, vig: 0.26, hour: 23.5, fjGain: '#f4f7ff', fjExposure: 1.0, fog: '#060a16', card: [0.42, 0.52, 0.9] };
/** the light of the tunnel for one moment. See MOOD KEYS above. */
export const tunnelMood = (o = {}) => {
  const c = clamp(o.candle ?? 0), l = clamp(o.letters ?? 0), t = clamp(o.torch ?? 0), old = o.old ? 1 : 0, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  let card = mix([0.42, 0.52, 0.9], [1.0, 0.82, 0.62], c); card = mix(card, [1.0, 0.82, 0.55], 0.55 * l * (1 - 0.4 * c)); card = mix(card, [0.95, 0.96, 1.0], 0.75 * t); card = mix(card, [1.0, 0.8, 0.58], 0.75 * old);
  return { ...BASE, candle: c, candleAt: o.candleAt ?? [0.1, 0.8, 0.15], letters: l, touch: o.touch ?? 0, touchRow: o.touchRow ?? 2, near: o.near ?? 0, far: o.far ?? 1, day: o.day ?? 1, torch: t, torchAt: o.torchAt ?? [0, 0.8, 0.2],
    old, flood: o.flood ?? null, under: o.under ?? 0, underZ: o.underZ ?? 0.22, underBack: o.underBack ?? -0.22, rings: o.rings ?? [], roll: o.roll ?? 0, rim: o.rim ?? 1, card, ...(o.card ? { card: o.card } : {}) };
};
export const SILOAM_MOODS = { siloamDark: tunnelMood(), siloamCandle: tunnelMood({ candle: 1 }), siloamLetters: tunnelMood({ letters: 1 }), siloamOld: tunnelMood({ old: 1, near: 1 }), siloamToday: tunnelMood({ torch: 1, near: 1 }) };

// lamps: [x, height, z, radius, colour, id]; positions of the moving ones are set every frame
const LAMPS = { [ROOM]: [[0, 0.8, 0.15, 2.3, [2.2, 1.14, 0.37], 'candle'], [0, 0.9, 0.5, 4.6, [0.42, 0.2, 0.06], 'fill'],
  [-1.7, 1.0, 0.35, 2.3, [0.1, 0.24, 0.72], 'blueL'], [1.5, 1.25, 0.4, 2.3, [0.08, 0.22, 0.68], 'blueR'], [3.8, 1.1, 0, 2.6, [0.06, 0.16, 0.5], 'blueF'],
  [0.2, 1.3, 0.35, 1.7, [0.35, 0.55, 1.0], 'plate'], [0.5, 0.9, 0.0, 1.5, [1.5, 0.92, 0.26], 'gold'], [0, 0.8, 0.2, 2.8, [1.5, 1.55, 1.65], 'torch'], [-8.5, 0.9, 0, 4.2, [1.7, 1.75, 1.8], 'day'],
  ...NICHES.map((x, i) => [x, NH + 0.08, WB + 0.22, 1.7, [2.1, 1.1, 0.36], `niche${i}`])] };
registerLamps(LAMPS);

const NOISE = `float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }`;

export function siloamSets({ THREE, tools, hh }) {
  void hh; const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();

  function makeSiloamTunnel(grp) {
    const room = ROOM, { canvasTex } = tools(grp), R = rigOf(room), { rockRows, putZ, radialT } = coreKit(THREE);
    const U = { uRim: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uDepth: { value: 1 }, uPick: { value: 0 }, uCaust: { value: 0 }, uTime: { value: 0 } };

    // ---- rock material: the core light + stone grain, block edges, a blue catch on every top edge, a wet line at the water, fall-off into the dark
    function rockMat() {
      const m = litMaterial(THREE, room, { shadow: true }), base = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        base(s); Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP, vLS, vLN;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n vLP = position; vLN = normal;\n#ifdef USE_INSTANCING\n vLS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));\n#else\n vLS = vec3(1.);\n#endif');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLP, vLS, vLN; uniform float uRim, uDepth, uPick, uCaust, uTime; uniform vec3 uTint; uniform mat4 uInv;\n${NOISE}`)
          .replace(/(diffuseColor\.rgb \*= li \* mix\([^;]*;)/, `$1
 { vec3 an = abs(vLN); vec3 ed = (0.5 - abs(vLP)) * vLS;
   float e = an.x > 0.5 ? min(ed.y, ed.z) : an.y > 0.5 ? min(ed.x, ed.z) : min(ed.x, ed.y);
   vec2 q = an.x > 0.5 ? vSP.zy : an.y > 0.5 ? vSP.xz : vSP.xy;
   float g = ns(q * 34.) * 0.6 + ns(q * 90.) * 0.4, blot = ns(q * 7.3);
   diffuseColor.rgb *= uTint * (0.66 + 0.68 * g) * (0.82 + 0.36 * blot) * mix(0.55, 1., smoothstep(0.0, 0.012, e));
   float top = an.y > 0.5 ? (vLN.y < 0. ? 1. - smoothstep(0.004, 0.017, ed.z) : 0.) : step(0., vLP.y) * (1. - smoothstep(0.003, 0.012, ed.y));
   float brk = smoothstep(0.28, 0.75, ns(q * 11. + 3.));
   vec3 blue = vec3(0.035, 0.12, 0.42);
   diffuseColor.rgb += blue * uRim * top * brk;
   diffuseColor.rgb += blue * uRim * 0.06 * smoothstep(0.62, 0.95, g);
   float hgt = vSP.y - (${(G + WATER).toFixed(3)});
   diffuseColor.rgb += vec3(0.05, 0.2, 0.52) * uRim * (1. - smoothstep(0.004, 0.02, abs(hgt - 0.016 - 0.008 * ns(vec2(vSP.x * 14., 1.))))) * (an.y > 0.5 ? 0. : 0.8);
   diffuseColor.rgb *= mix(1., 0.6, (1. - smoothstep(0.02, 0.16, hgt)));
   if (uPick > 0.5 && an.y < 0.5) { vec2 rq = mat2(0.5, -0.87, 0.87, 0.5) * q; float pa = smoothstep(0.4, 0.62, ns(q * 3.4 + 9.)), st = ns(vec2(rq.x * 24., rq.y * 85.));
     diffuseColor.rgb *= 1. + pa * (1.25 * smoothstep(0.66, 0.74, st) - 0.45 * smoothstep(0.35, 0.25, st)); }
   if (uCaust > 0.5 && hgt < 0.) { vec2 cw = vSP.xz * 19. + 1.4 * vec2(ns(vSP.xz * 6. + uTime * 0.5), ns(vSP.xz * 7. - uTime * 0.4));
     diffuseColor.rgb = diffuseColor.rgb * vec3(0.8, 0.95, 1.2) + vec3(0.02, 0.09, 0.2) * (1. - smoothstep(0.008, 0.055, abs(ns(cw) - 0.5))) * step(0.5, an.y); }
   vec3 cs = (uInv * vec4(cameraPosition, 1.)).xyz;
   diffuseColor.rgb *= mix(1., 0.16, uDepth * smoothstep(2.4, 6.5, abs(vSP.x - cs.x)));
 }`);
      };
      m.customProgramCacheKey = () => 'siloTunRock'; return m;
    }
    const mat = rockMat();
    function kit(par) {
      const A = [];
      return { add(t, x, y0, z, w, h, d, ry = 0, m = 1, s = 1) { w += 0.0047; h += 0.0036; A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, s]); },
        done() {
          const g2 = geo.clone(), S = new Float32Array(A.length), im = new THREE.InstancedMesh(g2, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s3 = new THREE.Vector3();
          A.forEach(([t, x, y, z, w, h, d, ry, m, s], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); S[i] = s; });
          g2.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 1)); im.frustumCulled = false; par.add(im); return im;
        } };
    }
    const nearG = new THREE.Group(), modG = new THREE.Group(), oldG = new THREE.Group(); grp.add(nearG, modG, oldG);
    const backing = (par, w, h, x, y, z, col = '#0b1430') => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshBasicMaterial({ color: col, fog: false })); m.position.set(x, G + y, z); par.add(m); };
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), new THREE.MeshBasicMaterial({ color: '#03060f', side: THREE.BackSide, fog: false })); sphere.position.y = G; grp.add(sphere);

    const toneW = (u, y, j) => (y < 0.34 ? pick(WET, j) : vn(u * 1.5, y * 3.1, 7) > 0.64 ? pick(ROCKD, j) : pick(ROCK, j));
    const rough = (sd) => (u, y) => 0.15 * (vn(u * 2.1, y * 2.4, sd) - 0.5) + 0.09 * (vn(u * 5.3, y * 5.9, sd + 1) - 0.5) + 0.07 * ss(roofH(u) - 0.3, roofH(u) + 0.1, y);
    const shade = (f) => (u, y, o) => clamp(1 - 3.2 * ((f(u - 0.16, y) + f(u + 0.16, y) + f(u, y + 0.13) + f(u, y - 0.13)) / 4 - o), 0.62, 1.22);
    const course = (K, u0, u1, y1, bw, bh, sd, f, put) => rockRows(K, { u0, u1, y0: -0.12, y1, bw, bh, sd, surf: f, put, tone: toneW, shade: shade(f), dmin: 0.24, dmax: 0.6 });

    // ---- back wall, with the plate cut into it
    const zp = (u) => PZ + (u - PX) * TAN, V = kit(grp), br = rough(11);
    const inPanel = (u, y, mx, my) => Math.abs(u - PX) < PW * COS / 2 + mx && Math.abs(y - PY) < PH / 2 + my;
    const fBack = (u, y) => { const d = Math.max(Math.abs(u - PX) - (PW * COS / 2 + 0.07), Math.abs(y - PY) - (PH / 2 + 0.07), 0), k = ss(0.02, 0.36, d);
      if (inPanel(u, y, 0.07, 0.055)) return zp(u) - 0.16 - WB;
      return lerp(Math.max(zp(clamp(u, PX - 0.5, PX + 0.5)) - 0.015 - WB, -0.06) + 0.3 * br(u, y), br(u, y), k); };
    course(V, X0, -3.4, 2.0, 0.24, 0.17, 1, br, putZ(WB)); course(V, -3.4, 3.8, 2.5, 0.125, 0.1, 2, fBack, putZ(WB)); course(V, 3.8, X1, 2.0, 0.24, 0.17, 3, br, putZ(WB));
    backing(grp, 18.2, 3.2, 0, 1.3, -0.98);
    // ---- near wall (shots down the tunnel)
    const N = kit(nearG), nr = rough(31), putN = (K, t, u, y, o, w, h, d, m, s) => K.add(t, u, y, WN - o + d / 2, w, h, d, 0, m, s);
    course(N, X0, -3.4, 2.0, 0.24, 0.17, 4, nr, putN); course(N, -3.4, 4.2, 2.0, 0.13, 0.11, 5, nr, putN); course(N, 4.2, X1, 2.0, 0.24, 0.17, 6, nr, putN);
    backing(nearG, 18.2, 3.2, 0, 1.3, 0.98); N.done();
    // ---- roof: stepped blocks; over the tunnel finer, toward the lens coarser
    const roofBand = (x0, x1, z0, z1, sx, sz, sd) => { for (let x = x0; x < x1 - 1e-3; x += sx) for (let z = z0; z < z1 - 1e-3; z += sz) {
      const cx = x + sx / 2, j = hash(x * 3.1 + z * 7.7 + sd), lump = 0.13 * (vn(cx * 2.3, z * 2.6, sd) - 0.35) + 0.04 * (j - 0.5), y = roofH(cx) + Math.max(-0.005, lump);
      V.add(toneW(cx, 1.2, j), cx, y, z + sz / 2, sx - 0.004, 0.42, sz - 0.004, 0, 0.85 + 0.3 * hash(j * 91)); } };
    roofBand(-3.4, 3.8, WB - 0.1, 1.45, 0.125, 0.125, 61); roofBand(X0, -3.4, WB - 0.1, 1.45, 0.25, 0.25, 62); roofBand(3.8, X1, WB - 0.1, 1.45, 0.25, 0.25, 63); roofBand(X0, X1, 1.45, 4.7, 0.36, 0.36, 64);
    { for (const [x0, x1, y] of [[X0, -1.6, 1.58], [-1.6, 2.0, 2.2], [2.0, X1, 1.92]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 5.8), new THREE.MeshBasicMaterial({ color: '#0b1430', fog: false })); m.position.set((x0 + x1) / 2, G + y, 1.85); grp.add(m); } }
    // ---- floor: wet rock, rubble at SLIP
    for (let x = X0; x < X1; x += 0.18) for (let z = WB - 0.1; z < 1.3; z += 0.18) { const j = hash(x * 4.7 + z * 9.1); V.add(pick(WET, j), x + 0.09, -0.3, z + 0.09, 0.176, 0.3 + 0.02 * (j - 0.5), 0.176, 0, 0.8 + 0.4 * hash(j * 57)); }
    for (let x = X0; x < X1; x += 0.45) for (let z = 1.34; z < 5.5; z += 0.45) { const j = hash(x * 4.7 + z * 9.1); V.add(pick(WET, j), x + 0.22, -0.3, z + 0.22, 0.445, 0.3, 0.445, 0, 0.8 + 0.3 * j); }
    const pebbleG = new THREE.DodecahedronGeometry(0.5, 0), pebbles = [], peb = (t, x, z, w, h, d, a, m) => pebbles.push([t, x, z, w, h, d, a, m]);
    for (let i = 0; i < 90; i++) { const x = -0.5 + (hash(i * 1.3) - 0.5) * 0.7, z = (hash(i * 2.9) - 0.5) * 0.85, k = 0.03 + 0.07 * hash(i * 5.3) ** 2 * (1 - Math.min(0.8, Math.abs(x + 0.5) * 2)); peb(pick(ROCK, hash(i * 7.1)), x, z, k * 1.45, k, k * 1.2, hash(i * 3.3) * 3, 1.05); }
    for (let i = 0; i < 260; i++) { const x = -5 + 10 * hash(i * 2.3 + 4), z = WB + 0.05 + 1.0 * hash(i * 6.7), k = 0.025 + 0.05 * hash(i * 8.9) ** 3; peb(pick(ROCKD, hash(i * 4.1)), x, z, k * 1.5, k * 0.9, k * 1.2, hash(i) * 3, 0.95); }
    for (let i = 0; i < 420; i++) { const x = -1.5 + 2.0 * hash(i * 3.7 + 2), z = 0.12 + 0.95 * hash(i * 5.1 + 8), k = 0.014 + 0.036 * hash(i * 2.2) ** 2; peb(pick(hash(i) > 0.5 ? ROCK : ROCKD, hash(i * 9.3)), x, z, k * 1.45, k * 0.85, k * 1.15, hash(i * 1.1) * 3, 1.1); }
    { const im = new THREE.InstancedMesh(pebbleG, litMaterial(THREE, room), pebbles.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s3 = new THREE.Vector3();
      pebbles.forEach(([t, x, z, w, h, d, a, m], i) => { im.setMatrixAt(i, M.compose(p.set(x, G + h * 0.3, z), q.setFromAxisAngle(up, a), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); }); im.frustumCulled = false; grp.add(im); }
    V.done();
    const stone = new THREE.Group(); grp.add(stone);
    { const big = new THREE.Mesh(pebbleG, litMaterial(THREE, room, { color: '#fff2cc' })); big.scale.set(0.135, 0.105, 0.11); stone.add(big);
      const chip = new THREE.Mesh(pebbleG, litMaterial(THREE, room, { color: '#e6d0a2' })); chip.scale.set(0.065, 0.045, 0.055); chip.position.set(0.085, -0.028, 0.03); chip.rotation.y = 1.3; stone.add(chip); }

    // ---- the letter plate
    const marks = letterMarks(), panel = new THREE.Group(); panel.position.set(PX, G + PY, PZ); panel.rotation.y = -TURN * D2R; modG.add(panel);
    const TW = 2560, TH = Math.round(TW * PH / PW), plateT = canvasTex(TW, TH, (c, w, h) => {
      c.fillStyle = '#cdb78d'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const x = hash(i * 1.7) * w, y = hash(i * 3.9) * h, r = 12 + 90 * hash(i * 5.3) ** 2; c.fillStyle = hash(i * 7.1) > 0.5 ? 'rgba(240,222,184,0.16)' : 'rgba(120,98,66,0.14)'; c.beginPath(); c.ellipse(x, y, r, r * 0.6, hash(i) * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 5200; i++) { const s = 2 + 6 * hash(i * 9.7) ** 3; c.fillStyle = hash(i * 4.3) > 0.55 ? 'rgba(84,66,42,0.35)' : 'rgba(250,236,204,0.32)'; c.fillRect(hash(i * 2.1) * w, hash(i * 6.7) * h, s, s * 0.7); }
      drawWorn(c, w, h); c.lineCap = c.lineJoin = 'round'; const lw = 0.0056 * w, go = (col, l, dx, dy) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); for (const m of marks) { c.moveTo(m.x0 * w + dx, m.y0 * h + dy); c.lineTo(m.x1 * w + dx, m.y1 * h + dy); } c.stroke(); };
      go('#7c6342', lw * 1.45, -lw * 0.14, -lw * 0.2); go('#fff1cc', lw * 1.15, lw * 0.26, lw * 0.38); go('#2a1c0f', lw, 0, 0); go('#150d06', lw * 0.46, -lw * 0.1, -lw * 0.18);
    });
    plateT.anisotropy = 8;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), litMaterial(THREE, room, { map: plateT })); panel.add(plate);
    // the chiselled cut round the plate
    { const K = kit(panel); const edge = (x0, y0, x1, y1, i) => K.add(pick(ROCKD, hash(i * 3.7)), (x0 + x1) / 2, y0 - G, -0.035 + 0.012 * hash(i * 9.1), x1 - x0 - 0.004, y1 - y0, 0.09, 0, 0.9 + 0.25 * hash(i));
      let i = 0; for (const [a, b] of [[PH / 2, PH / 2 + 0.05], [-PH / 2 - 0.05, -PH / 2]]) for (let x = -PW / 2 - 0.05; x < PW / 2 + 0.049;) { const w = Math.min(0.07 + 0.09 * hash(i * 5.3), PW / 2 + 0.05 - x); edge(x, a, x + w, b, ++i); x += w; }
      for (const [a, b] of [[-PW / 2 - 0.05, -PW / 2], [PW / 2, PW / 2 + 0.05]]) for (let y = -PH / 2; y < PH / 2 - 0.001;) { const h = Math.min(0.06 + 0.08 * hash(i * 7.3), PH / 2 - y); edge(a, y, b, y + h, ++i); y += h; }
      K.done(); }
    // light in the grooves: one quad per stroke, a sharp core and a soft halo, plus a faint blue lip for the dark
    const capT = (soft) => canvasTex(128, 32, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / (w - 1), v = y / (h - 1) - 0.5, du = Math.max(0, 0.12 - u, u - 0.88) / 0.12, d = Math.hypot(du, v * 2), a = soft ? Math.max(0, 1 - d) ** 2 : clamp((1 - d) * 3.2), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a; } c.putImageData(im, 0, 0); });
    const addMat = (map, hex = '#ffffff', o = 1) => new THREE.MeshBasicMaterial({ map, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
    const strokes = (map, wid, z, dy, ro) => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), addMat(map), marks.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), k = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3(), s = new THREE.Vector3();
      marks.forEach((m, i) => { const ax = (m.x0 - 0.5) * PW, ay = (0.5 - m.y0) * PH, bx = (m.x1 - 0.5) * PW, by = (0.5 - m.y1) * PH, L = Math.hypot(bx - ax, by - ay); im.setMatrixAt(i, M.compose(p.set((ax + bx) / 2, (ay + by) / 2 + dy, z), q.setFromAxisAngle(k, Math.atan2(by - ay, bx - ax)), s.set(L + wid, wid, 1))); im.setColorAt(i, _c.setRGB(0, 0, 0)); });
      im.frustumCulled = false; im.renderOrder = ro; panel.add(im); return im; };
    const sharpT = capT(false), softT = capT(true), lip = strokes(softT, 0.0045, 0.0012, -0.003, 4), core = strokes(sharpT, 0.0048, 0.0022, 0, 5), halo = strokes(softT, 0.026, 0.004, 0, 6);
    const rt = radialT(canvasTex), goldHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), addMat(rt, '#ffb13c', 0)); goldHalo.position.z = 0.03; goldHalo.renderOrder = 7; panel.add(goldHalo);

    // ---- 700 BC: rough rock where the plate will be, pale pick marks, niches with oil lamps
    { const K = kit(oldG), f = (u, y) => zp(u) - 0.02 - WB + 0.4 * br(u, y); rockRows(K, { u0: PX - 0.56, u1: PX + 0.56, y0: PY - 0.4, y1: PY + 0.4, bw: 0.125, bh: 0.1, sd: 77, surf: f, put: putZ(WB), tone: toneW, shade: shade(f), dmin: 0.24, dmax: 0.5 }); K.done(); }
    const glow = (par, x, y, z, s, hex, o) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, color: hex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); sp.position.set(x, G + y, z); sp.renderOrder = 8; par.add(sp); return sp; };
    const basic = (par, col, x, y, z, w, h, d) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, fog: false })); m.scale.set(w, h, d); m.position.set(x, G + y, z); par.add(m); return m; };
    const lamps = NICHES.map((x) => { const z = WB + 0.14;
      basic(oldG, '#241509', x, NH + 0.1, WB + 0.045, 0.17, 0.22, 0.04); basic(oldG, '#8a6b48', x, NH - 0.05, z - 0.03, 0.2, 0.045, 0.17); basic(oldG, '#6c4f34', x, NH - 0.095, z - 0.06, 0.13, 0.05, 0.11);
      basic(oldG, '#c07a45', x, NH - 0.002, z, 0.11, 0.05, 0.08); basic(oldG, '#a2633a', x + 0.07, NH + 0.006, z, 0.045, 0.028, 0.035);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.1, 10), new THREE.MeshBasicMaterial({ color: '#ff8c18', fog: false })); fl.position.set(x + 0.08, G + NH + 0.065, z); oldG.add(fl);
      return { fl, g: glow(oldG, x + 0.08, NH + 0.08, z + 0.08, 0.78, '#ff9c2c', 0.8) }; });
    // ---- the two ends: day at the mouth (-x), one tiny dot of day far away (+x)
    const mouthT = canvasTex(256, 384, (c, w, h) => { const arch = (k) => { c.beginPath(); c.moveTo(w * (0.5 - 0.36 * k), h); c.lineTo(w * (0.5 - 0.36 * k), h * 0.42); c.ellipse(w / 2, h * 0.42, w * 0.36 * k, h * 0.24 * k, 0, Math.PI, 2 * Math.PI); c.lineTo(w * (0.5 + 0.36 * k), h); c.closePath(); };
      c.fillStyle = '#0b1430'; c.fillRect(0, 0, w, h); for (const [k, col] of [[1.12, '#24406e'], [1.05, '#5d86b8'], [0.97, '#a9d2f4'], [0.84, '#dcefff'], [0.6, '#fbfdff']]) { c.fillStyle = col; arch(k); c.fill(); } });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: mouthT, fog: false })); m.position.set(X0 + 0.02, G + 0.7, 0); grp.add(m); }
    backing(grp, 0.06, 2.6, X0 - 0.06, 1.0, 0, '#0b1430');
    const dayGlow = glow(grp, X0 + 0.5, 0.7, 0, 1.5, '#bfe0ff', 0.4);
    for (const [z, w] of [[0, 1.4], [3, 4.6]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, w), new THREE.MeshBasicMaterial({ color: '#040814', fog: false })); m.position.set(X1 + 0.06, G + 1.0, z); grp.add(m); }
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.034, 20).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); dot.position.set(X1 - 0.05, G + 0.76, 0); grp.add(dot);
    const dotGlow = glow(grp, X1 - 0.15, 0.76, 0, 0.34, '#cfe6ff', 0.85);

    // ---- water
    const wu = { uInv: R.u.uInv, uT: { value: 0 }, uCandle: { value: new THREE.Vector3() }, uCandleK: { value: 0 }, uGoldK: { value: 0 }, uTorch: { value: new THREE.Vector3() }, uTorchK: { value: 0 }, uOldK: { value: 0 }, uFlood: { value: 99 }, uBack: { value: 9 },
      uNear: { value: 0 }, uWade: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uRing: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uNiche: { value: NICHES.slice() } };
    const waterM = new THREE.ShaderMaterial({ uniforms: wu, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vP; uniform mat4 uInv; uniform float uFlood, uT;
        void main(){ vec3 p = (uInv * modelMatrix * vec4(position, 1.)).xyz; float d = uFlood - p.x;
          vec3 q = position; if (uFlood < 20.) q.y += 0.085 * exp(-pow((d - 0.09) / 0.09, 2.)) * (0.75 + 0.25 * sin(p.z * 23. + uT * 11.));
          vP = (uInv * modelMatrix * vec4(q, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
      fragmentShader: `varying vec3 vP; uniform mat4 uInv; uniform float uT, uCandleK, uGoldK, uTorchK, uOldK, uFlood, uBack, uNear; uniform vec3 uCandle, uTorch; uniform vec4 uWade[6], uRing[4]; uniform float uNiche[6];
        ${NOISE}
        float wh(vec2 p){ return ns(vec2(p.x * 4.2 - uT * 0.55, p.y * 6.5)) * 0.62 + ns(vec2(p.x * 11. - uT * 1.1, p.y * 15. + 3.)) * 0.38; }
        void main(){
          if (vP.x > uFlood || vP.z > uBack) discard;
          vec2 p = vP.xz; float e = 0.02;
          float h0 = wh(p), hx = wh(p + vec2(e, 0.)) - h0, hz = wh(p + vec2(0., e)) - h0;
          vec2 slope = vec2(hx, hz) * 1.15; float ringL = 0.;
          for (int i = 0; i < 6; i++) { if (uWade[i].w <= 0.) continue; vec2 d = p - uWade[i].xy; float r = length(d), a = exp(-max(0., r - 0.14) * 6.) * uWade[i].w * smoothstep(0.1, 0.15, r);
            float s = sin(r * 48. - uT * 6.5); slope += (d / max(r, 1e-3)) * s * a * 0.5; ringL += smoothstep(0.86, 1., s) * a; ringL += (1. - smoothstep(0.004, 0.02, abs(r - 0.165 - 0.012 * sin(uT * 3.)))) * uWade[i].w * 0.8; }
          for (int i = 0; i < 4; i++) { if (uRing[i].w <= 0.) continue; vec2 d = p - uRing[i].xy; float r = length(d), R = 0.06 + uRing[i].z * 0.55, f = exp(-uRing[i].z * 1.1) * uRing[i].w;
            for (int k = 0; k < 2; k++) { float q = (r - R + float(k) * 0.13) / 0.022; ringL += exp(-q * q) * f * (k == 0 ? 1.4 : 0.7); slope += (d / max(r, 1e-3)) * q * exp(-q * q) * f * 0.5; } }
          vec3 n = normalize(vec3(-slope.x, 0.42, -slope.y));
          vec3 cam = (uInv * vec4(cameraPosition, 1.)).xyz, v = normalize(vP - cam), rf = reflect(v, n);
          vec3 col = vec3(0.004, 0.014, 0.045) + vec3(0.004, 0.022, 0.06) * h0;
          float f = pow(1. - clamp(-v.y, 0., 1.), 3.); col += vec3(0.01, 0.04, 0.12) * f;
          /* a moving web of light on the swell */
          vec2 wp = vec2(p.x * 3.4 - uT * 0.5, p.y * 6.2) + 1.3 * vec2(ns(p * 2.3 + uT * 0.21), ns(p * 2.9 - uT * 0.17));
          float web = 1. - smoothstep(0.015, 0.11, abs(ns(wp) - 0.5)); col += vec3(0.012, 0.085, 0.22) * web * (0.35 + 0.9 * ns(p * 1.7 + 4.));
          col *= 0.8 + 0.4 * ns(vec2(p.x * 1.1 - uT * 0.18, p.y * 3.3));
          /* flowing glints */
          float st = ns(vec2(p.x * 2.6 - uT * 0.45, p.y * 21.)), st2 = ns(vec2(p.x * 6. - uT * 0.9, p.y * 40. + 7.));
          col += vec3(0.05, 0.22, 0.55) * smoothstep(0.7, 0.92, st) * smoothstep(0.35, 0.8, st2);
          col += vec3(0.35, 0.62, 1.0) * smoothstep(0.82, 0.96, st2) * smoothstep(0.55, 0.85, st) * 0.55;
          /* the wet rock mirrored along the walls */
          float wall = 1. - smoothstep(-0.55, -0.3, p.y + 0.03 * sin(p.x * 9. + uT * 2.)); if (uNear > 0.5) wall = max(wall, smoothstep(0.3, 0.55, p.y + 0.03 * sin(p.x * 11. - uT * 2.)));
          col += vec3(0.02, 0.07, 0.18) * wall * (0.4 + 1.2 * ns(vec2(p.x * 13. - uT * 0.3, p.y * 30.)));
          col += vec3(0.1, 0.35, 0.8) * smoothstep(0.75, 1., wall) * smoothstep(0.45, 0.8, ns(vec2(p.x * 8. - uT, 2.))) * 0.5;
          /* lights in the water */
          vec3 lc = uCandle - vP; float dc = length(lc); col += vec3(2.4, 1.15, 0.3) * uCandleK * (pow(max(0., dot(rf, lc / dc)), 46.) * 0.5 + 0.035 * exp(-dc * dc * 2.) * (0.4 + 1.6 * h0));
          vec3 lt = uTorch - vP; float dt2 = length(lt); col += vec3(1.3, 1.4, 1.6) * uTorchK * (pow(max(0., dot(rf, lt / dt2)), 60.) * 0.35 + 0.03 * exp(-dt2 * dt2) * (0.4 + 1.6 * h0));
          vec3 lg = vec3(${PX}, ${(G + PY).toFixed(3)}, ${PZ}) - vP; float dg = length(lg); col += vec3(2.0, 1.2, 0.25) * uGoldK * (pow(max(0., dot(rf, lg / dg)), 14.) * 0.55 + 0.03 * exp(-dg * dg * 1.5) * (0.4 + 1.6 * h0));
          if (uOldK > 0.5) for (int i = 0; i < 6; i++) { vec3 l = vec3(uNiche[i], ${(G + NH).toFixed(3)}, ${(WB + 0.12).toFixed(3)}) - vP; float d = length(l); col += vec3(1.2, 0.62, 0.18) * (pow(max(0., dot(rf, l / d)), 36.) * 0.5 + 0.04 * exp(-d * d * 3.)); }
          col += vec3(0.28, 0.55, 1.0) * ringL * 0.55 + vec3(1.0, 0.62, 0.2) * ringL * uCandleK * 0.4 * exp(-dc);
          if (uFlood < 20.) { float d = uFlood - vP.x; float fm = smoothstep(0.42, 0.02, d) * smoothstep(0.35, 0.7, ns(vec2((p.x - uFlood) * 26., p.y * 24. + uT * 3.)) + 0.4 * smoothstep(0.12, 0., d)); col = mix(col, vec3(0.62, 0.78, 0.92), clamp(fm, 0., 1.)); }
          if (uBack < 5.) col += vec3(0.1, 0.3, 0.6) * smoothstep(0.05, 0., uBack - vP.z);
          col *= mix(1., 0.35, smoothstep(2.5, 6.5, abs(vP.x - cam.x)));
          gl_FragColor = vec4(col, 1.);
        }` });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 6.2, 900, 8).rotateX(-Math.PI / 2), waterM); water.position.set(0, G + WATER, WB - 0.12 + 3.1); water.frustumCulled = false; grp.add(water);
    // standing actors: wading ripples under them and a crisp blue rim round their cards (read at draw time, after shot2d has placed them)
    const rimK = { value: 1 }, rims = new Map(), v3 = new THREE.Vector3(), inv = new THREE.Matrix4();
    const cards = () => (grp.parent?.children ?? []).filter((g) => g !== grp && g.isGroup && g.children[0]?.isMesh && g.children[0].customDepthMaterial && g.children[0].material.alphaTest === 0.5);
    water.onBeforeRender = () => { let n = 0; for (const g of cards()) { if (n >= 6) break; if (!g.visible) continue; const y = g.position.y - G; if (y < -0.45 || y > WATER) continue; wu.uWade.value[n++].set(g.position.x, g.position.z, 0, 1); } for (; n < 6; n++) wu.uWade.value[n].w = 0; waterM.uniformsNeedUpdate = true; };
    function addRim(g) {
      const card = g.children[0], m = new THREE.ShaderMaterial({ uniforms: { map: { value: card.material.map }, k: rimK }, side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform sampler2D map; uniform float k; varying vec2 vUv;
          void main(){ if (k <= 0.001 || texture2D(map, vUv).a > 0.5) discard; float a = 0.;
            for (int i = 0; i < 12; i++) { float q = float(i) * 0.5236; a = max(a, texture2D(map, vUv + vec2(cos(q) * 0.0056, sin(q) * 0.0046)).a); }
            if (a <= 0.5) discard; gl_FragColor = vec4(vec3(0.09, 0.33, 0.95) * k, 1.); }` });
      const rim = new THREE.Mesh(card.geometry, m); rim.position.z = -0.003; rim.frustumCulled = false;
      rim.onBeforeRender = () => { m.uniforms.map.value = card.material.map; m.uniformsNeedUpdate = true; };
      g.add(rim); rims.set(g, rim);
    }
    // ---- foam at the flood front, and the half-under glass
    const NF = 240, foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 1), new THREE.MeshBasicMaterial({ color: '#dcefff', fog: false }), NF), M4 = new THREE.Matrix4(); foam.frustumCulled = false; grp.add(foam);
    const glassG = new THREE.Group(); grp.add(glassG);
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(7, WATER + 0.9), new THREE.ShaderMaterial({ uniforms: { uT: wu.uT }, transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec3 vP; uniform float uT; ${NOISE}
          void main(){ float top = ${((WATER + 0.9) / 2).toFixed(3)} - vP.y + 0.006 * sin(vP.x * 26. + uT * 3.) + 0.004 * sin(vP.x * 57. - uT * 5.); if (top < 0.) discard;
            float line = 1. - smoothstep(0.004, 0.011, top), ca = smoothstep(0.62, 0.9, ns(vec2(vP.x * 16. + sin(vP.y * 30. + uT), vP.y * 9. - uT * 0.4)));
            vec3 c = mix(vec3(0.02, 0.1, 0.3), vec3(0.55, 0.85, 1.), line) + vec3(0.1, 0.3, 0.55) * ca * exp(-top * 7.);
            gl_FragColor = vec4(c, max(0.42 + 0.22 * smoothstep(0., 0.35, top) + 0.12 * ca, line * 0.95)); }` }));
      g.position.set(-0.5, G + (WATER - 0.9) / 2, 0); g.renderOrder = 9; glassG.add(g); }
    const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.65, depthWrite: false, fog: false }), 46); bub.frustumCulled = false; bub.renderOrder = 10; glassG.add(bub);

    const flick = (t, s) => 0.94 + 0.06 * Math.sin(t * 8.1 + s * 2.1) * Math.sin(t * 4.7 + s) + 0.035 * Math.sin(t * 15 + s);
    return { frame(k2, n2, M, t) {
      const c = clamp(M.candle ?? 0), cAt = M.candleAt ?? [0.1, 0.8, 0.15], L = clamp(M.letters ?? 0), tc = clamp(M.touch ?? 0), row = M.touchRow ?? 2, old = !!M.old, tor = clamp(M.torch ?? 0), tAt = M.torchAt ?? [0, 0.8, 0.2], near = !!M.near, u = R.u, fl = flick(t, 2);
      nearG.visible = near; U.uPick.value = old ? 1 : 0; modG.visible = !old; oldG.visible = old;
      const gold = old ? 0 : Math.max(L, 0.55 * (tc > 0 ? ss(0, 0.15, tc) : 0)), gp = L >= tc ? [PX - 0.05, PY, PZ + 0.3] : linePoint(row, tc, 0.22);
      const lv = { candle: c * fl, fill: c * fl, blueL: 1, blueR: 1, blueF: 1, plate: old ? 0 : (1 - 0.55 * c) * (1 - 0.6 * L), gold, torch: tor, day: M.day ?? 1 };
      const fx = clamp(cAt[0], -6, 6), foc = near || Math.abs(fx) > 1.4 ? fx : 0;
      u.uL.value = R.lamps.flatMap(([x, y, z, r, , id]) => { let p = [x, y, z];
        if (id === 'candle') p = cAt; else if (id === 'fill') p = [cAt[0], cAt[1] + 0.1, cAt[2] + 0.35]; else if (id === 'gold') p = gp; else if (id === 'torch') p = tAt; else if (id.startsWith('blue')) p = [x + foc, y, z];
        return [p[0], G + p[1], p[2], r]; });
      u.uC.value = R.lamps.flatMap(([, , , , col, id], i) => { const k = id.startsWith('niche') ? (old ? flick(t, i) : 0) : lv[id] ?? 0; return col.map((v) => v * k); });
      u.uAmb.value = old ? [0.1, 0.085, 0.11] : [0.05 + 0.03 * c + 0.03 * tor, 0.09 + 0.02 * c + 0.04 * tor, 0.21 + 0.02 * tor]; u.uBnc.value = [0.03 * c, 0.018 * c, 0.008 * c]; u.uSun.value = [0, 0, 0]; u.uBc.value = [0, 0, 0]; u.uMatch.value = 1;
      U.uRim.value = old ? 0.55 : 1; U.uTint.value.set(old ? 1.22 : 1, old ? 1.17 : 1, old ? 1.05 : 1); U.uDepth.value = near ? 1 : 0;
      grp.updateWorldMatrix(true, false); u.uInv.value = inv.copy(grp.matrixWorld).invert().toArray(); wu.uInv.value = u.uInv.value;
      // letters
      const marksLit = marks.map((m, i) => { const p = (0.96 - (m.x0 + m.x1) / 2) / (0.96 - ROW_END(m.row)), line = m.row === row && tc > 0 ? ss(p - 0.03, p + 0.03, tc) : 0; return Math.max(L * (0.88 + 0.12 * Math.sin(t * 2.2 + i * 0.7)), line); });
      marksLit.forEach((k, i) => { core.setColorAt(i, _c.setRGB(1.15 * k, 0.5 * k, 0.02 * k)); halo.setColorAt(i, _c.setRGB(0.12 * k, 0.05 * k, 0.003 * k)); const d = (1 - k) * (1 - 0.75 * c); lip.setColorAt(i, _c.setRGB(0.05 * d, 0.16 * d, 0.42 * d)); });
      core.instanceColor.needsUpdate = halo.instanceColor.needsUpdate = lip.instanceColor.needsUpdate = true;
      goldHalo.material.opacity = 0.13 * L;
      // ends, niches
      dot.visible = dotGlow.visible = (M.far ?? 1) > 0.01; dot.material.color.setScalar(M.far ?? 1); dotGlow.material.opacity = 0.85 * (M.far ?? 1); dayGlow.material.opacity = 0.4 * (M.day ?? 1);
      lamps.forEach(({ fl: f, g }, i) => { const k = flick(t, i); f.scale.set(1, k + 0.3 * (k - 0.95), 1); g.material.opacity = 0.8 * k; });
      // water
      const under = !!M.under, flood = M.flood == null ? 99 : M.flood;
      wu.uT.value = t; wu.uCandle.value.set(cAt[0], G + cAt[1], cAt[2]); wu.uCandleK.value = c * fl; wu.uGoldK.value = gold; wu.uTorch.value.set(tAt[0], G + tAt[1], tAt[2]); wu.uTorchK.value = tor; wu.uOldK.value = old ? 1 : 0; wu.uFlood.value = flood; wu.uBack.value = under ? (M.underBack ?? -0.22) : 9; wu.uNear.value = near ? 1 : 0;
      for (let i = 0; i < 4; i++) { const r = (M.rings ?? [])[i]; wu.uRing.value[i].set(r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0, r ? r[3] ?? 1 : 0); }
      U.uCaust.value = under ? 1 : 0; U.uTime.value = t;
      glassG.visible = under; glassG.position.z = M.underZ ?? 0.22;
      for (let i = 0; i < 46; i++) { const v = (hash(i * 1.7) + t * (0.12 + 0.25 * hash(i * 2.9))) % 1, x = -0.95 + 0.9 * hash(i * 4.3) + 0.012 * Math.sin(t * 4 + i), s = 0.0025 + 0.006 * hash(i * 3.3) ** 2; M4.makeScale(s, s, s); M4.setPosition(x, G - 0.02 + (WATER + 0.005) * v, -0.004 - 0.05 * hash(i)); bub.setMatrixAt(i, M4); } bub.instanceMatrix.needsUpdate = true;
      // loose stone
      const q = clamp(M.roll ?? 0); stone.position.set(-0.56 - 0.17 * q, G + 0.075 - 0.035 * q, 0.17 + 0.03 * q); stone.rotation.z = q * 3.6;
      // foam crest
      foam.visible = flood < 20;
      if (foam.visible) { for (let i = 0; i < NF; i++) { const ph = (hash(i * 3.1) + t * (1.4 + hash(i * 1.7))) % 1, z = WB + 1.1 * hash(i * 5.9), s = (0.012 + 0.036 * hash(i * 7.3) ** 2) * (1 - 0.6 * ph), x = flood - 0.06 - 0.26 * hash(i * 2.3) * ph + 0.07 * hash(i * 9.1); M4.makeScale(s, s, s); M4.setPosition(x, G + WATER + 0.02 + 0.13 * Math.sin(Math.PI * ph) * hash(i * 4.4), z); foam.setMatrixAt(i, M4); } foam.instanceMatrix.needsUpdate = true; }
      // cards (they join the stage after the room is built)
      rimK.value = M.rim ?? 1; for (const g of cards()) if (!rims.has(g)) addRim(g);
    } };
  }
  return { makeSiloamTunnel };
}
