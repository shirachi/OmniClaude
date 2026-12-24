// @reel gate-never-there
// voxel-chibi camel (browser, engine3d), 2026-12-22. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { camel } from '../../../library/assets/voxel-chibi/props-camel.mjs';
//   export async function extras(S, W) { const K = kit(S, W), c = camel(K, { light: W.cardLight }); return (f) => { c.set({ pos: [0.6, -0.8, -0.4], ry: -1.2, f, neck: 0 }); }; }
// Contract as props-tyre.mjs: camel(K, options) -> { obj, set({...}), nose(), head() }. Every set() is a pure function of what you pass: call it every frame. Loads in node.
// Sizes are chibi metres (a lineup figure is about 0.96): head top 1.31, hump 0.97, 1.34 long nose to tail, 0.45 wide. Nose toward +z (ry turns it; ry = 0 faces an az 0 camera).
// Nose tip standing, neck 0: y 1.04, z +0.87 from pos. Kneel 1 + neck -25: everything under 0.72. Halter tassels, blanket and contact shadow are part of the prop.
//   set({ pos, ry, s, show,
//     f                frame: breath, auto blink, ear flick, tail and tassel sway
//     walk             metres travelled (stride phase, camel pace: one side together, 0.56 m per cycle); 0 / unset = standing, ramps in over the first 0.15 m. Move pos yourself
//     kneel 0..1       front knees fold first (0-0.55), then the back (0.45-1); belly on the ground at 1
//     neck deg         + raises the neck and nose (20 = looking up a tall thing), - lowers it (-25 = head down; -45 = sniffing low)
//     reach 0..1       nose forward
//     squash 0..1      nose pressed flat against something: muzzle shortens, cheeks bulge, eyes squeeze
//     turn deg         head left / right (+ = toward +x at ry 0), tilt deg head roll
//     look [x, y]      -1..1 eyes (+x = +x of the world at ry 0, +y up)
//     blink 0..1       default automatic;  lids 0..1 (default 0.16 = gentle and a bit dreamy, 0 wide awake, 1 shut)
//     brow -1..1       + raised (hopeful / surprised), - low and puzzled inner ends
//     chew 0..1        jaw goes round;  ears -1..1 (-1 back, 0 easy, 1 pricked);  tail 0..1 swish (default 0.3) })
//   nose() / head() = stage-local point of the nose tip / head centre after the last set.
const G = -0.8, D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];

// ---- voxel geometry (as props-tyre.mjs) ---------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.88], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.88], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.07], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.68], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.82]];
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], N = [], C = [], I = [], c = new T.Color(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col], bi) => { c.set(col ?? '#ffffff'); FACES.forEach(([n, q, k], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { P.push(x - w / 2 - grow + a * (w + 2 * grow), y - grow + b * (h + 2 * grow), z - d / 2 - grow + e * (d + 2 * grow)); N.push(...n); C.push(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** rounded voxel block: size [w, h, d] built of u-metre voxels, centred on c, superellipsoid of power p; col(x, y, z = voxel centre relative to c, i) -> colour */
function blob(u, [w, h, d], c, p, col) {
  const n = [w, h, d].map((v) => Math.max(1, Math.round(v / u))), [ux, uy, uz] = [w / n[0], h / n[1], d / n[2]];
  const inside = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < n[0] && j < n[1] && k < n[2] && Math.abs((i + 0.5) / n[0] * 2 - 1) ** p + Math.abs((j + 0.5) / n[1] * 2 - 1) ** p + Math.abs((k + 0.5) / n[2] * 2 - 1) ** p <= 1.12;
  const L = [], H = [];
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) { if (!inside(i, j, k)) continue; const hid = FACES.map(([f]) => inside(i + f[0], j + f[1], k + f[2])); if (hid.every(Boolean)) continue;
    const x = -w / 2 + (i + 0.5) * ux, y = -h / 2 + j * uy, z = -d / 2 + (k + 0.5) * uz; L.push([c[0] + x, c[1] + y, c[2] + z, ux, uy, uz, col(x, y + uy / 2, z, hash(i * 7.3 + j * 13.7 + k * 3.1))]); H.push(hid); }
  return { L, skip: (b, f) => H[b][f] };
}

const COAT = ['#dca765', '#d7a05e', '#e0ad6b', '#d9a462'], DARK = ['#9c6636', '#8f5c30', '#a66f3c'], CREAM = ['#f5deb2', '#efd5a5', '#f8e5c0'];
const RED = '#c8352c', RED2 = '#a82a24', BLUE = '#2b5fb4', BLUE2 = '#3f78cc', GOLD = '#f2c14e', BLACK = '#1d100b', LIP = '#d99a7e';

export function camel(K, { light = null, seed = 5, outline = 0.009 } = {}) {
  const T = K.T, g = new T.Group(), root = new T.Group(); K.stage.add(g); g.add(root);
  const mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); if (light) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.82);
  const inkAt = (d) => { const m = new T.MeshBasicMaterial({ color: BLACK, side: T.BackSide, fog: false });   // outline hull, pushed d metres away from the lens in depth only, so nearer parts of the camel hide its inner edges
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 farP = projectionMatrix * vec4(mvPosition.xyz * (1.0 + ${d.toFixed(3)} / length(mvPosition.xyz)), 1.0); gl_Position.z = farP.z / farP.w * gl_Position.w;`); }; m.customProgramCacheKey = () => 'camel-ink' + d; return m; };
  const INK = { near: inkAt(0.004), lip: inkAt(0.025), head: inkAt(0.05), limb: inkAt(0.07), body: inkAt(0.11) };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  const part = (par, list, { ink = INK.near, line = true, skip = null, o = outline } = {}) => { const m = new T.Mesh(boxGeo(T, list, { skip }), mat); m.castShadow = true; par.add(m); if (line && o) par.add(new T.Mesh(boxGeo(T, list, { grow: o, skip }), ink)); return m; };
  const flat = (par, list) => part(par, list, { line: false });
  const vox = (par, b, ink, o) => part(par, b.L, { ink, skip: b.skip, o });

  // ---- body, hump, saddle blanket (the blanket is painted on the voxels so it wraps the hump) ----
  const body = grp(root), saddle = (x, y, z) => Math.abs(z + 0.02) < 0.15 && y > -0.015;   // y from the body centre
  const skin = (x, y, z, r) => { if (saddle(x, y, z)) { const e = Math.abs(z + 0.02); return e > 0.122 || y < 0.015 ? GOLD : e > 0.092 ? BLUE : e < 0.03 ? BLUE2 : r < 0.3 ? RED2 : RED; } return y < -0.1 ? pick(CREAM, r) : pick(COAT, r); };
  vox(body, blob(0.028, [0.36, 0.34, 0.74], [0, 0, 0], 3, skin), INK.body);
  vox(body, blob(0.028, [0.28, 0.24, 0.4], [0, 0.19, -0.02], 2.1, (x, y, z, r) => skin(x, y + 0.19, z, r)), INK.body);
  flat(body, [[0, 0.296, -0.02, 0.07, 0.02, 0.09, GOLD]]);
  for (const s of [-1, 1]) for (const z of [0.22, -0.24]) vox(body, blob(0.028, [0.13, 0.2, 0.19], [s * 0.13, -0.07, z], 2.4, (x, y, zz, r) => pick(COAT, r)), INK.body);
  const tassel = (par, x, y, z, len, col, col2) => { const t = grp(par, x, y, z); part(t, [[0, -len, 0, 0.008, len, 0.008, GOLD]], { o: 0.004 }); part(t, [[0, -len - 0.014, 0, 0.026, 0.02, 0.026, col2], [0, -len - 0.05, 0, 0.034, 0.038, 0.034, col]], { o: 0.005 }); return t; };
  const bodyTassels = [-1, 1].flatMap((s) => [-0.13, -0.075, -0.02, 0.035, 0.09].map((z, i) => tassel(body, s * 0.19, 0.012, z, 0.035, i % 2 ? BLUE : RED, i % 2 ? RED : BLUE)));
  // tail: a thin two-part rope with a dark tuft
  const tail = grp(body, 0, 0.07, -0.365), tail2 = grp(tail, 0, -0.15, 0);
  part(tail, [[0, -0.16, 0, 0.042, 0.17, 0.042, COAT[1]]], { ink: INK.limb }); part(tail2, [[0, -0.12, 0, 0.03, 0.13, 0.03, COAT[0]]], { ink: INK.limb });
  part(tail2, [[0, -0.19, 0, 0.066, 0.075, 0.056, DARK[0]], [0, -0.225, 0.005, 0.042, 0.04, 0.038, DARK[1]], [0.022, -0.2, 0.008, 0.028, 0.05, 0.028, DARK[2]]], { ink: INK.limb });

  // ---- legs: two stretched shafts per leg, a knobbly knee and a broad two-toed pad ----
  const shaft = (par, w, col) => { const s = grp(par), m = grp(s); part(m, [[0, -1, 0, w, 1, w * 1.05, col]], { ink: INK.limb }); return { s, m }; };
  const bone = (b, [y0, z0], [y1, z1], x) => { const dy = y0 - y1, dz = z1 - z0, len = Math.hypot(dy, dz); b.s.position.set(x, y0, z0); b.s.rotation.x = -Math.atan2(dz, dy); b.m.scale.y = Math.max(0.01, len); };
  const LEGS = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([s, front]) => {
    const up = shaft(root, 0.09, COAT[front > 0 ? 0 : 1]), lo = shaft(root, 0.062, COAT[3]), knee = grp(root), foot = grp(root);
    vox(knee, blob(0.022, [0.098, 0.09, 0.105], [0, 0, 0], 2.3, (x, y, z, r) => (z > 0.02 ? pick(DARK, r) : pick(COAT, r))), INK.limb, 0.008);
    part(foot, [[0, 0, 0.014, 0.112, 0.036, 0.128, DARK[0]], [0, 0.036, 0.006, 0.088, 0.024, 0.096, COAT[1]]], { ink: INK.limb }); flat(foot, [[0, 0.002, 0.0785, 0.007, 0.034, 0.003, BLACK]]);
    return { s, front, up, lo, knee, foot };
  });

  // ---- neck: overlapping blocks along a swan curve ----
  const NN = 13, neck = Array.from({ length: NN }, (_, i) => { const u = i / (NN - 1), w = lerp(0.205, 0.13, Math.pow(u, 0.7)), d = lerp(0.2, 0.125, Math.pow(u, 0.7)), h = 0.075, c = w * 0.17, o = grp(root);
    const col = pick(COAT, hash(i + 2)); part(o, [[0, -h / 2, 0, w, h, d - 2 * c, col], [0, -h / 2 + 0.001, 0, w - 2 * c, h - 0.002, d, col], [0, -h / 2 + 0.003, d / 2 - 0.012, w * 0.42, h - 0.006, 0.03, pick(CREAM, hash(i))]], { ink: INK.body }); return o; });
  const mane = Array.from({ length: 6 }, (_, i) => { const o = grp(root); part(o, [[0, -0.022, 0, 0.042, 0.044 - 0.002 * i, 0.036, DARK[i % 3]]], { ink: INK.body }); return o; });
  const collar = grp(root); // a red and blue band with a little bell where the neck meets the head
  flat(collar, [[0, -0.022, 0, 0.158, 0.028, 0.152, RED], [0, -0.01, 0, 0.162, 0.008, 0.156, BLUE]]); const bell = grp(collar, 0, -0.024, 0.082); part(bell, [[0, -0.03, 0, 0.034, 0.03, 0.026, GOLD], [0, -0.04, 0, 0.044, 0.012, 0.032, GOLD]], { o: 0.005 });

  // ---- head (origin = top of the neck) ----
  const head = grp(root), skull = grp(head), FZ = 0.114;
  vox(skull, blob(0.022, [0.31, 0.264, 0.21], [0, 0.037, 0.012], 3.2, (x, y, z, r) => (y > 0.107 && z < 0.03 ? pick(DARK, r * 0.6 + 0.2) : pick(COAT, r))), INK.head);
  flat(skull, [[0, 0.03, FZ - 0.004, 0.05, 0.09, 0.008, CREAM[0]]]);
  // forelock
  part(skull, [[0, 0.162, 0.035, 0.08, 0.035, 0.07, DARK[0]], [-0.028, 0.184, 0.045, 0.036, 0.036, 0.036, DARK[1]], [0.022, 0.188, 0.02, 0.038, 0.046, 0.038, DARK[2]], [0.005, 0.192, 0.06, 0.028, 0.028, 0.028, DARK[0]]], { ink: INK.head });
  // muzzle (scaled by squash), with its noseband
  const muz = grp(head, 0, -0.068, 0.085), MZ = 0.15;
  vox(muz, blob(0.02, [0.2, 0.12, 0.17], [0, 0, 0.068], 3.2, (x, y, z, r) => (y > 0.03 && z < 0.02 ? pick(COAT, r) : pick(CREAM, r))), INK.head);
  for (const s of [-1, 1]) flat(muz, [[s * 0.034, 0.012, MZ + 0.003, 0.016, 0.018, 0.006, '#a06a52'], [s * 0.043, 0.026, MZ + 0.0025, 0.009, 0.009, 0.006, '#a06a52']]);
  flat(muz, [[0, -0.048, MZ + 0.004, 0.008, 0.028, 0.008, '#8a5642'], [0, -0.054, MZ + 0.003, 0.054, 0.008, 0.008, '#8a5642']]);
  for (const s of [-1, 1]) flat(muz, [[s * 0.033, -0.05, MZ + 0.0032, 0.014, 0.008, 0.008, '#8a5642'], [s * 0.044, -0.044, MZ + 0.0034, 0.012, 0.009, 0.008, '#8a5642'], [s * 0.052, -0.036, MZ + 0.0036, 0.009, 0.01, 0.008, '#8a5642'], [s * 0.066, -0.028, MZ - 0.002, 0.026, 0.018, 0.004, '#f0a58c']]);
  const band = [[0, 0.054, 0.082, 0.206, 0.014, 0.03, RED], [-0.099, -0.066, 0.082, 0.015, 0.128, 0.03, RED], [0.099, -0.066, 0.082, 0.015, 0.128, 0.03, RED], [0, -0.068, 0.082, 0.194, 0.01, 0.028, RED2]];
  part(muz, band, { ink: INK.head, o: 0.005 }); flat(muz, [[0, 0.0692, 0.082, 0.208, 0.003, 0.01, BLUE2], [-0.108, -0.066, 0.082, 0.003, 0.134, 0.01, BLUE2], [0.108, -0.066, 0.082, 0.003, 0.134, 0.01, BLUE2]]);
  for (const x of [-0.05, 0, 0.05]) flat(muz, [[x, 0.068, 0.09, 0.02, 0.006, 0.018, x ? BLUE : GOLD]]);
  // lower lip: soft, pink-tan, hanging a little
  const jaw = grp(head, 0, -0.128, 0.105);
  vox(jaw, blob(0.017, [0.165, 0.052, 0.12], [0, -0.022, 0.035], 3, (x, y, z, r) => (y < -0.008 && z < 0.01 ? pick(COAT, r) : pick(CREAM, r))), INK.head);
  const lip = grp(jaw, 0, -0.028, 0.092); vox(lip, blob(0.0125, [0.128, 0.05, 0.05], [0, -0.012, 0], 2.6, () => LIP), INK.lip, 0.007); flat(lip, [[0.022, -0.012, 0.0262, 0.03, 0.007, 0.003, '#eebba4']]);
  flat(jaw, [[0, 0.002, 0.04, 0.14, 0.008, 0.108, '#7a3d30']]);
  // cheeks that bulge when the nose is pressed
  const cheeks = [-1, 1].map((s) => { const c = grp(head, s * 0.11, -0.072, 0.11); vox(c, blob(0.02, [0.12, 0.125, 0.11], [0, -0.004, 0], 2.2, (x, y, z, r) => pick(CREAM, r)), INK.head); flat(c, [[s * 0.008, -0.022, 0.0565, 0.042, 0.03, 0.004, '#ee9a80']]); return { s, c }; });
  // eyes: big, wet, warm; heavy lids with long lashes
  const EW = 0.086, EH = 0.094, EY = 0.07;
  const oval = (w, h, z, col) => [[0, -h / 2, z, w * 0.64, h, 0.003, col], [0, -h * 0.41, z - 0.0002, w * 0.86, h * 0.82, 0.003, col], [0, -h * 0.3, z - 0.0004, w, h * 0.6, 0.003, col]];
  const eyes = [-1, 1].map((s) => {
    const e = grp(head, s * 0.087, EY, FZ);
    part(e, oval(EW, EH, 0.001, '#fff6e6'), { o: 0.007, ink: INK.near });
    const iris = grp(e); flat(iris, oval(0.066, 0.078, 0.0048, '#3b1f12')); flat(iris, oval(0.04, 0.05, 0.0066, '#140904'));
    flat(iris, [[-0.012, 0.001, 0.0088, 0.024, 0.026, 0.002, '#ffffff'], [0.015, -0.027, 0.0088, 0.012, 0.012, 0.002, '#ffffff']]);
    const lid = grp(e, 0, EH / 2 + 0.005, 0.01), skinL = grp(lid); flat(skinL, [[0, -1, 0, EW * 0.9, 1, 0.01, '#d49c5c']]);
    const edge = grp(lid, 0, 0, 0.006); flat(edge, [[0, -0.005, 0, EW * 0.86, 0.01, 0.006, BLACK], [s * EW * 0.45, -0.012, 0, 0.012, 0.012, 0.006, BLACK]]);
    for (let i = 0; i < 3; i++) { const l = grp(edge, s * (0.018 + 0.012 * i), -0.002 - 0.004 * i, 0.004 + 0.0004 * i); l.rotation.z = -s * (0.5 + 0.34 * i); flat(l, [[0, -0.002, 0, 0.0075, 0.028 + 0.004 * i, 0.004, BLACK]]); }
    const br = grp(head, s * 0.09, 0.14, FZ + 0.004); flat(br, [[0, -0.006, 0.002, 0.036, 0.011, 0.008, '#8f5c30'], [-0.025, -0.01, 0.0015, 0.02, 0.01, 0.008, '#8f5c30'], [0.025, -0.01, 0.0015, 0.02, 0.01, 0.008, '#8f5c30']]);
    return { s, e, iris, lid, skinL, edge, br };
  });
  // small round ears
  const ears = [-1, 1].map((s) => { const e = grp(head, s * 0.138, 0.14, -0.028); vox(e, blob(0.014, [0.084, 0.098, 0.042], [s * 0.018, 0.038, 0], 2.2, (x, y, z, r) => pick(COAT, r)), INK.head, 0.007); flat(e, [[s * 0.018, 0.016, 0.0215, 0.038, 0.048, 0.004, '#e9a790'], [s * 0.018, 0.028, 0.021, 0.022, 0.048, 0.004, '#e9a790']]); return { s, e }; });
  // halter: cheek straps, brow band with diamonds, hanging tassels
  for (const s of [-1, 1]) { part(head, [[s * 0.156, -0.062, 0.096, 0.012, 0.03, 0.07, RED], [s * 0.156, -0.044, 0.04, 0.012, 0.03, 0.07, RED], [s * 0.156, -0.02, -0.016, 0.012, 0.03, 0.07, RED], [s * 0.132, -0.064, 0.122, 0.05, 0.028, 0.016, RED], [s * 0.156, -0.03, 0.078, 0.012, 0.18, 0.024, RED]], { ink: INK.head, o: 0.004 }); flat(head, [[s * 0.163, -0.052, 0.078, 0.003, 0.03, 0.03, GOLD]]); }
  part(head, [[0, 0.153, 0.098, 0.23, 0.018, 0.016, RED]], { o: 0.004 }); flat(head, [[0, 0.15, 0.108, 0.026, 0.024, 0.004, GOLD], [-0.064, 0.155, 0.108, 0.022, 0.013, 0.004, BLUE2], [0.064, 0.155, 0.108, 0.022, 0.013, 0.004, BLUE2]]);
  const headTassels = [-1, 1].flatMap((s) => [tassel(head, s * 0.172, -0.062, 0.078, 0.05, s > 0 ? BLUE : RED, s > 0 ? RED : BLUE), tassel(head, s * 0.17, -0.04, 0.036, 0.085, s > 0 ? RED : BLUE, s > 0 ? BLUE : RED)]);

  // contact shadow (needs a canvas: browser only)
  if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]) gr.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(0.66, 1.28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), color: '#3a2410', transparent: true, depthWrite: false, opacity: 0.62, fog: false })); m.position.y = 0.014; m.renderOrder = 2; g.add(m); }

  const blinkAt = (f) => { let t = 26 + 40 * hash(seed), i = 1; while (t <= f + 8) { const d = f - t; if (d >= -1 && d <= 9) return clamp(1.25 - Math.abs(d - 4) / 3.6); t += 66 + 70 * hash(seed + i * 3.7); i++; } return 0; };
  const tmp = new T.Vector3(), local = (o, x, y, z) => { g.updateMatrixWorld(true); o.localToWorld(tmp.set(x, y, z)); K.stage.worldToLocal(tmp); return tmp.toArray(); };

  const api = { obj: g,
    nose() { return local(muz, 0, 0, MZ + 0.006); },
    head() { return local(head, 0, 0.02, 0.02); },
    set(o = {}) {
      const { pos, s = 1, ry = 0, show = true, f = 0, walk = 0, kneel = 0, neck: nk = 0, reach = 0, squash = 0, turn = 0, tilt = 0, look = [0, 0], lids = 0.16, brow = 0, chew = 0, ears: ear = 0, tail: tw = 0.3 } = o;
      g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(0, ry, 0); g.scale.setScalar(Math.max(0.001, s)); if (!show) return api;
      const q = clamp(kneel), qf = ss(0, 0.55, q), qr = ss(0.45, 1, q), sq = clamp(squash), rc = clamp(reach);
      const amp = ss(0, 0.15, Math.abs(walk)) * (1 - q), ph = walk / 0.56 * Math.PI * 2;
      // body: front and back heights drop one after the other
      const DROP = 0.47, br = Math.sin(f * 0.085), yF = -DROP * qf, yR = -DROP * qr, bob = amp * 0.014 * Math.abs(Math.cos(ph)), by = 0.65 + (yF + yR) / 2 + bob;
      body.position.set(amp * 0.012 * Math.sin(ph), by, 0); body.rotation.set(0, 0, amp * 0.035 * Math.sin(ph)); body.scale.set(1 + 0.012 * br, 1 + 0.008 * br, 1);
      body.rotation.x = Math.atan2(yR - yF, 0.5);   // + = chest down
      const onBody = (y, z) => { const a = body.rotation.x; return [by + y * Math.cos(a) - z * Math.sin(a), z * Math.cos(a) + y * Math.sin(a)]; };
      // legs
      for (const L of LEGS) {
        const z0 = L.front > 0 ? 0.235 : -0.245, k = L.front > 0 ? qf : qr, p = ph + (L.s > 0 ? 0 : Math.PI) + (L.front > 0 ? 0.45 : 0), x = L.s * (0.11 + 0.08 * k);
        const hip = onBody(-0.09, z0), swing = 0.125 * amp * Math.sin(p), lift = 0.075 * amp * Math.max(0, Math.cos(p));
        const stand = L.front > 0 ? { foot: [lift, z0 + 0.01 + swing], knee: [0.29 + lift * 0.6, z0 + 0.018 + swing * 0.5 + lift * 0.55] } : { foot: [lift, z0 - 0.02 + swing], knee: [0.3 + lift * 0.5, z0 - 0.055 + swing * 0.5 - lift * 0.15] };
        const down = L.front > 0 ? { foot: [0.012, z0 - 0.15], knee: [0.05, z0 + 0.17] } : { foot: [0.012, z0 + 0.2], knee: [0.05, z0 - 0.11] };
        const m = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], knee = m(stand.knee, down.knee), foot = m(stand.foot, down.foot);
        bone(L.up, hip, knee, x); bone(L.lo, knee, [foot[0] + 0.04, foot[1]], x); L.knee.position.set(x, Math.max(0.047, knee[0]), knee[1]); L.foot.position.set(x + L.s * 0.012 * k, foot[0], foot[1]);
      }
      // neck curve and head
      const [bY, bZ] = onBody(0.015, 0.29), nod = amp * 0.018 * Math.sin(ph * 2) + 0.005 * br, ang = (55 + nk - 18 * q) * D2R, len = 0.53;
      const hZ = bZ + len * Math.cos(ang) + 0.15 * rc, hY = Math.max(0.2, bY + len * Math.sin(ang) - 0.1 * rc + nod), dY = hY - bY, dZ = hZ - bZ, side = Math.sin(turn * D2R);
      const P = [[0, bY - 0.03, bZ - 0.04], [0, bY - 0.1 + dY * 0.06, bZ + 0.17 + dZ * 0.12], [side * 0.01, hY - dY * 0.52, hZ - 0.04 - dZ * 0.14], [side * 0.012, hY - 0.015, hZ - 0.035]];
      const bez = (u, i) => { const v = 1 - u; return v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i]; };
      const at = (b, u) => { const y = bez(u, 1), z = bez(u, 2), e = 0.02, u0 = Math.max(0, u - e), u1 = Math.min(1, u + e); b.position.set(bez(u, 0), y, z); b.rotation.set(Math.atan2(bez(u1, 2) - bez(u0, 2), bez(u1, 1) - bez(u0, 1)), 0, 0); };
      neck.forEach((b, i) => at(b, i / (NN - 1)));
      mane.forEach((b, i) => { const u = 0.2 + 0.62 * i / 5; at(b, u); const a = b.rotation.x, r = lerp(0.2, 0.125, Math.pow(u, 0.7)) / 2 + 0.006; b.position.y += r * Math.sin(a); b.position.z -= r * Math.cos(a); });
      at(collar, 0.8);
      head.position.set(side * 0.02, hY, hZ); head.rotation.set((-nk * 0.55 - 9 * rc) * D2R, turn * D2R, tilt * D2R, 'YXZ');
      // face
      skull.scale.set(1 + 0.08 * sq, 1 - 0.02 * sq, 1 - 0.04 * sq);
      muz.scale.set(1 + 0.34 * sq, 1 + 0.16 * sq, 1 - 0.56 * sq); muz.position.z = 0.085 - 0.004 * sq;
      for (const c of cheeks) { const k = ss(0, 0.8, sq); c.c.visible = sq > 0.04; c.c.scale.set(0.45 + 0.65 * k, 0.45 + 0.6 * k, 0.45 + 0.4 * k); c.c.position.set(c.s * (0.075 + 0.055 * k), -0.072 - 0.004 * k, 0.1); }
      const ch = clamp(chew), w = f * 0.42;
      jaw.position.set(ch * 0.022 * Math.sin(w), -0.128 - ch * 0.012 * (0.5 - 0.5 * Math.cos(w * 2)) - 0.012 * sq, 0.105 - 0.05 * sq); jaw.rotation.set(0.07 + ch * 0.1 * (0.5 - 0.5 * Math.cos(w * 2)), ch * 0.1 * Math.sin(w), ch * 0.06 * Math.sin(w)); jaw.scale.set(1 + 0.2 * sq, 1, 1 - 0.4 * sq);
      lip.rotation.x = 0.16 + 0.05 * Math.sin(f * 0.07) + 0.3 * amp * Math.max(0, Math.sin(ph * 2)) * 0.5; lip.position.y = -0.028 - 0.004 * br * (1 - ch);
      muz.rotation.z = ch * 0.05 * Math.sin(w - 0.7);
      const bl = clamp(o.blink ?? blinkAt(f)), cover = clamp(lerp(clamp(lids + 0.3 * sq), 1, bl));
      for (const e of eyes) {
        const h = Math.max(0.008, cover * (EH + 0.006)); e.skinL.scale.y = h; e.edge.position.y = -h; e.edge.rotation.z = -e.s * (0.08 + 0.1 * brow) * (1 - bl);
        e.iris.position.set(0.011 * clamp(look[0], -1, 1), 0.011 * clamp(look[1], -1, 1) - 0.004, 0); e.iris.visible = cover < 0.9;
        e.br.position.y = 0.14 + 0.01 * brow; e.br.rotation.z = -e.s * (0.2 + 0.36 * brow);
      }
      ears.forEach((e, i) => { const fl = Math.max(0, Math.sin(f * 0.043 + i * 2.1 + seed)) ** 18; e.e.rotation.set(-0.5 * Math.max(0, -ear) + 0.3 * fl, -e.s * 0.15, -e.s * (0.42 - 0.34 * ear + 0.25 * fl)); });
      // swaying things
      const sw = 0.09 * Math.sin(f * 0.11) + amp * 0.3 * Math.sin(ph * 2 - 0.8);
      headTassels.forEach((t, i) => { t.rotation.set(-head.rotation.x + 0.5 * sw, 0, -tilt * D2R + 0.5 * sw * (i % 2 ? 1 : -1) + (i < 2 ? -0.1 : 0.1)); });
      bodyTassels.forEach((t, i) => { t.rotation.set(-body.rotation.x + 0.6 * sw, 0, (i < 5 ? -1 : 1) * (0.06 + 0.85 * ss(0.55, 1, q)) + 0.2 * Math.sin(f * 0.1 + i)); });
      bell.rotation.x = 0.6 * sw - collar.rotation.x * 0.7;
      const wag = Math.sin(f * 0.14 + seed);
      tail.rotation.set(0.2 + 0.1 * amp + 0.6 * q, 0, tw * 0.6 * wag); tail2.rotation.set(-0.12 + 0.3 * q, 0, tw * 0.7 * Math.sin(f * 0.14 + seed - 0.9));
      return api;
    } };
  return api.set({ pos: [0, G, 0] });
}
