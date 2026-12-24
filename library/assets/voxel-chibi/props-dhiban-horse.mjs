// @reel stone-broke-pieces
// props-dhiban-horse.mjs: the voxel Arabian of `stone-broke-pieces` (browser, engine3d; node can import it). Proof: reels/_sbp_horse.
//   const hs = horse(K, { light: W.cardLight });                       // in a perf's extras(S, W), K = kit(S, W)
//   hs.set({ pos, ry, f, gait: 'gallop', rider: true });               // every frame; pure
//   poses(f) -> { kid: { ...riderPose(state, cam(f)), expr } }         // the SAME state object as set()
//
// horse(K, { light, legColor }) -> { obj, set(state) }
// state: pos [x, G, z] = ground point under the middle of the body; ry rad (0 = nose at the az 0 camera, PI/2 = nose screen right); s scale;
//   f frame; gait 'stand' | 'rear' | 'gallop'; rear 0..1 (gait 'rear': hind hooves planted, body to 55 deg, forelegs paw, mane flies);
//   phase 0..1 gallop cycle (default f / GALLOP.T); head deg (+ = nose down); flare 0..1 extra mane / tail / nostrils; jaw 0..1;
//   rider true = draw the rider's two cloth legs and feet, reins run to the saddle (default false); dust false = no hoof puffs.
// GALLOP = { T frames per stride, speed m/frame }: move pos by speed * s per frame along [sin ry, cos ry] and the planted hooves do not slide.
// strideOffset(f) -> { phase, dist (m travelled at frame f), down: { LH, RH, LF, RF } }.  Touchdowns: phase 0 LH, 0.13 RH, 0.30 LF, 0.45 RF; 0.69..1 all airborne.
// dustAt(f, state) -> [{ pos, k 0..1, seed }] live hoof puffs (the horse draws them itself).
// seatPos(state) -> world point of the rider's hips.  riderPose(state, cam, { raise, size, arm }) -> { pos, y, yaw, lean, size, arms }.
// gripPos(state, cam, { raise, size, arm }) -> world point of the rider's fist (the raised one, or the near rein hand with raise: false).
//   arm { a, b, fwd, top } replaces the raised arm (rig arm angles; default up and back, clear of the face). Pass the same opts to riderPose and gripPos.
// Rider geometry is measured on `shepherd` (lineup rig); state.gait etc. must be the same values as given to set().
const G = -0.8, D2R = Math.PI / 180, TAU = Math.PI * 2;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))], mod = (x) => ((x % 1) + 1) % 1;

export const GALLOP = { T: 14, speed: 0.06, duty: 0.24 };
const L1 = 0.25, L2 = 0.25, ANKLE = 0.045;                       // leg segments, ankle height over the sole
const HIP = [-0.22, 0.52], SHO = [0.21, 0.52];                   // [z, y] of the leg joints in the body
const LEGS = [{ id: 'LH', hind: true, x: -0.082, at: 0.0 }, { id: 'RH', hind: true, x: 0.082, at: 0.13 }, { id: 'LF', hind: false, x: -0.075, at: 0.3 }, { id: 'RF', hind: false, x: 0.075, at: 0.45 }];
const SEAT = [-0.05, 0.715];                                     // [z, y] of the rider's hips in the body
const seatIn = (S) => [SEAT[0] - 0.05 * ss(0.2, 0.9, S.r), SEAT[1]];   // slides back a little in the rear, clear of the neck

export function strideOffset(f) { const phase = mod(f / GALLOP.T), down = {}; for (const l of LEGS) down[l.id] = mod(phase - l.at) < GALLOP.duty; return { phase, dist: GALLOP.speed * f, down }; }

const centre = (l) => (l.hind ? HIP[0] + 0.02 : SHO[0] + 0.01);  // middle of a gallop stance
const half = GALLOP.speed * GALLOP.duty * GALLOP.T / 2;

/** ankle target [z, y] (ground = 0) of one leg at gallop phase p */
function gallopFoot(l, p) {
  const q = mod(p - l.at), d = GALLOP.duty, c = centre(l);
  if (q < d) return { z: c + half - (q / d) * 2 * half, y: ANKLE, air: 0 };
  const u = (q - d) / (1 - d), u2 = u * u, u3 = u2 * u, m = -GALLOP.speed * (1 - d) * GALLOP.T;   // Hermite: leaves and meets the ground at ground speed
  const z = (2 * u3 - 3 * u2 + 1) * -half + (u3 - 2 * u2 + u) * m + (-2 * u3 + 3 * u2) * half + (u3 - u2) * m;
  const reach = (l.hind ? 0.055 : 0.12) * Math.sin(Math.PI * ss(0.4, 1, u)) ** 2 - (l.hind ? 0.07 : 0.02) * Math.sin(Math.PI * ss(0, 0.5, u)) ** 2;   // fores reach out, hinds kick back
  return { z: c + z + reach, y: ANKLE + (l.hind ? 0.13 : 0.19) * Math.sin(Math.PI * u ** 0.85), air: Math.sin(Math.PI * u) };
}

/** everything the pose needs, in the horse's own space (z forward, y up from ground). Pure. */
function solve(o = {}) {
  const f = o.f ?? 0, gait = o.gait ?? 'stand', r = gait === 'rear' ? clamp(o.rear ?? 1) : 0, gal = gait === 'gallop', p = gal ? mod(o.phase ?? f / GALLOP.T) : 0, br = Math.sin(f * 0.085);
  let pitch = 0, pivot = [0, 0.55], off = [0, 0.003 * br];
  if (gal) { pitch = 7 * D2R * Math.cos(TAU * (p - 0.12)); off = [0, 0.032 * Math.cos(TAU * (p - 0.85)) - 0.012]; }
  else if (gait === 'rear') { const antic = Math.sin(Math.PI * clamp(r * 2.2)); pivot = HIP; pitch = 55 * D2R * ss(0.06, 1, r); off = [0.02 * r, -0.06 * ss(0, 0.5, r) - 0.035 * antic + 0.003 * br + 0.012 * r * Math.sin(f * 0.3)]; }
  const c = Math.cos(pitch), s = Math.sin(pitch), at = (z, y) => [pivot[0] + off[0] + (z - pivot[0]) * c - (y - pivot[1]) * s, pivot[1] + off[1] + (z - pivot[0]) * s + (y - pivot[1]) * c];
  const legs = LEGS.map((l, i) => {
    const J = at(...(l.hind ? HIP : SHO)); let T = { z: (l.hind ? HIP[0] - 0.005 : SHO[0] + 0.015) + (l.x > 0 ? 0.012 : -0.012), y: ANKLE, air: 0 };
    if (gal) T = gallopFoot(l, p);
    else if (gait === 'rear') {
      if (!l.hind) {   
        const ph = f * 0.55 + (i === 2 ? 0 : Math.PI), k = ss(0.08, 0.55, r), pz = J[0] + 0.2 + 0.075 * Math.sin(ph), py = J[1] - 0.23 + 0.085 * Math.cos(ph) + (i === 2 ? 0.03 : -0.02); T = { z: lerp(T.z, pz, k), y: lerp(T.y, py, k) + 0.05 * Math.sin(Math.PI * k), air: k }; }
    }
    const dz = T.z - J[0], dy = T.y - J[1], raw = Math.hypot(dz, dy), d = clamp(raw, 0.08, L1 + L2 - 1e-4), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const phi = Math.atan2(dz, -dy), p1 = phi + (l.hind ? -a : a), K = [J[0] + L1 * Math.sin(p1), J[1] - L1 * Math.cos(p1)], A = [J[0] + (dz / raw) * d, J[1] + (dy / raw) * d], p2 = Math.atan2(A[0] - K[0], -(A[1] - K[1]));
    return { J, p1, p2, air: T.air, over: raw - (L1 + L2), ankle: A };
  });
  return { f, gait, gal, r, p, br, pitch, pivot, off, at, legs };
}
export const _solve = solve;   // for checks

const yawOf = (o) => o.ry ?? 0;
function toWorld(o, z, y, x = 0) { const s = o.s ?? 1, ry = yawOf(o), pos = o.pos ?? [0, G, 0]; return [pos[0] + s * (z * Math.sin(ry) + x * Math.cos(ry)), pos[1] + s * y, pos[2] + s * (z * Math.cos(ry) - x * Math.sin(ry))]; }

export function seatPos(o = {}) { const S = solve(o); return toWorld(o, ...S.at(...seatIn(S))); }

// shepherd card, metres at size 1 (lineup rig: 1.45 / 1009 m per unit)
const U2M = 1.45 / 1009, HEM = 143 * U2M, SHOULDER = (348 - 143) * U2M, SHX = 78 * U2M, ARM = 83 * U2M;
const RAISE = { a: 114, b: 10, fwd: -1, top: true }, REIN = { a: 30, b: 36, fwd: 1 };
function rider(o, cam, { raise = true, size = o.s ?? 1, arm = null } = {}) {
  const S = solve(o), hip = toWorld(o, ...S.at(...seatIn(S))), ry = yawOf(o);
  const az = cam ? Math.atan2(cam.pos[0] - hip[0], cam.pos[2] - hip[2]) : 0, right = [Math.cos(az), -Math.sin(az)], side = Math.sin(ry) * right[0] + Math.cos(ry) * right[1], dir = side >= -0.02 ? 1 : -1;
  const world = S.gal ? 13 + 5 * Math.sin(TAU * (S.p - 0.3)) : S.gait === 'rear' ? -7 * ss(0, 0.8, S.r) : 2 + 0.8 * S.br;
  const lean = dir * world * Math.min(1, Math.abs(side) * 1.2), near = dir > 0 ? 'L' : 'R', far = dir > 0 ? 'R' : 'L';
  const up = arm ? { top: true, ...arm } : { ...RAISE, a: RAISE.a + (S.gal ? 8 * Math.sin(TAU * (S.p - 0.45)) : S.gait === 'rear' ? 6 * Math.sin(S.f * 0.33) : 2 * S.br) };
  const arms = { [near]: raise ? up : { ...REIN }, [far]: { ...REIN } };
  return { S, hip, az, right, dir, lean, near, arms, size };
}
export function riderPose(o = {}, cam = null, opts = {}) {
  const q = rider(o, cam, opts);
  return { pos: [q.hip[0], G, q.hip[2]], y: q.hip[1] - HEM * q.size - G, yaw: 90 * q.dir, lean: q.lean, size: q.size, arms: q.arms };
}
export function gripPos(o = {}, cam = null, opts = {}) {
  const q = rider(o, cam, opts), a = q.arms[q.near], a1 = a.a * D2R, a2 = (a.a + a.b) * D2R, k = Math.sin((a.fwd ?? 0) * Math.PI / 2);   // yaw 90: screen x = forward, the near shoulder is at x 0
  const x = ARM * k * (Math.sin(a1) + Math.sin(a2)) * q.dir, y = SHOULDER - ARM * (Math.cos(a1) + Math.cos(a2)), l = q.lean * D2R, X = (x * Math.cos(l) + y * Math.sin(l)) * q.size, Y = (-x * Math.sin(l) + y * Math.cos(l)) * q.size;
  const out = 0.02 * q.size;   // just in front of the card
  return [q.hip[0] + q.right[0] * X + Math.sin(q.az) * out, q.hip[1] + Y, q.hip[2] + q.right[1] * X + Math.cos(q.az) * out];
}

export function dustAt(f, o = {}) {
  if ((o.gait ?? 'gallop') !== 'gallop') return [];
  const T = GALLOP.T, ft = o.phase == null ? f : o.phase * T, s = o.s ?? 1, out = [], LIFE = 11;
  for (let i = 0; i < LEGS.length; i++) { const l = LEGS[i], first = l.at * T; let n = Math.floor((ft - first) / T);
    for (let j = 0; j < 2; j++, n--) { const age = ft - (first + n * T); if (age < 0 || age > LIFE) continue; const k = age / LIFE, z = centre(l) + half - GALLOP.speed * age - 0.05 * ss(0, 1, k); out.push({ pos: toWorld(o, z, 0.02 + 0.09 * k, l.x * (1 + 0.8 * k)), k, seed: i * 17 + ((n % 7) + 7) % 7, s }); } }
  return out;
}

// ---- voxel geometry (as props-bethlehem.mjs) -----------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.88], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.88], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.8]];
/** boxes [x, y0, z, w, h, d, '#colour', [rx, ry, rz]?] (x z centre, y0 bottom), light baked per face */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), q4 = new T.Quaternion(), e4 = new T.Euler(), p3 = new T.Vector3(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col, rot], bi) => { c.set(col ?? '#ffffff'); if (rot) q4.setFromEuler(e4.set(...rot)); FACES.forEach(([n, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { p3.set((a - 0.5) * (w + 2 * grow), (b - 0.5) * (h + 2 * grow), (e - 0.5) * (d + 2 * grow)); if (rot) p3.applyQuaternion(q4); P.push(x + p3.x, y + h / 2 + p3.y, z + p3.z); N.push(...n); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
const INK = '#1c100a';
function maker(K, light, outline = 0.008) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }); if (light) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.8);
  const part = (par, list, { skip = null, line = true } = {}) => { const m = new T.Mesh(boxGeo(T, list, { skip }), mat); m.castShadow = true; par.add(m); if (line) par.add(new T.Mesh(boxGeo(T, list, { grow: outline, skip }), ink)); return m; };
  const vox = (par, u, n, o, fn, line) => { const v = voxels(u, n, o, fn); return part(par, v.L, { skip: v.skip, line }); };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  return { T, part, vox, grp };
}
const radialTex = (T, stops) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };

const COAT = ['#a9512a', '#9e4a25', '#b35a2f', '#a34e28'], DARK = ['#3a1c10', '#2d150c', '#472314'], CREAM = ['#f6e3c4', '#efd8b4'], ROPE = ['#d9b878', '#c29d5e'];

export function horse(K, { light = null, legColor = '#e9a84c', seed = 5 } = {}) {
  const { T, part, vox, grp } = maker(K, light), g = new T.Group(), root = new T.Group(); K.stage.add(g); g.add(root);
  const j = (x, y, z) => hash(x * 7.3 + y * 13.7 + z * 3.1 + seed), coat = (x, y, z) => pick(COAT, j(x, y, z));

  // ---- body: round rump, tucked waist, deep chest, a dip for the seat
  const body = grp(root), bin = grp(body), U = 0.03, NX = 8, NZ = 22, Z0 = -0.33;
  const prof = (z) => { const u = (z + 0.5) / NZ; return { w: u < 0.1 ? 3 : u > 0.93 ? 3 : u > 0.36 && u < 0.62 ? 3.6 : 4, top: 9 - (u < 0.09 ? 1 : 0) - (u > 0.3 && u < 0.62 ? 0.6 : 0) - (u > 0.93 ? 1 : 0), bot: u < 0.09 ? 3 : u < 0.28 ? 1 : u < 0.4 ? 1.4 : u < 0.68 ? 1.6 : u < 0.93 ? 0 : 2 }; };
  vox(bin, U, [NX, 9, NZ], [-NX * U / 2, 0.45, Z0], (x, y, z) => { const P = prof(z), dx = Math.abs(x + 0.5 - NX / 2); if (dx > P.w || y + 0.5 < P.bot || y + 0.5 > P.top) return null; if (dx > P.w - 1 && (y + 1.5 > P.top || y - 0.5 < P.bot)) return null; return coat(x, y, z); });
  // woven saddle cloth: stripes across the back, hanging flaps, tassels
  const CL = ['#b23a30', '#f0dcb0', '#2f4a72', '#d8942e', '#b23a30', '#f0dcb0', '#b23a30', '#2f4a72'], cloth = [], tas = [];
  CL.forEach((c, i) => { const z = -0.165 + i * 0.03; cloth.push([0, 0.708, z, 0.2, 0.02, 0.0302, c]); for (const sx of [-1, 1]) cloth.push([sx * 0.119, 0.575, z, 0.016, 0.142, 0.0302, c], [sx * 0.104, 0.69, z, 0.026, 0.032, 0.0302, c]); });
  part(bin, cloth); for (const sx of [-1, 1]) { for (const c of [-0.165, 0.045]) tas.push([sx * 0.122, 0.53, c, 0.016, 0.045, 0.016, '#d8942e']); for (let i = 0; i < 8; i++) tas.push([sx * 0.129, 0.6, -0.165 + i * 0.03, 0.006, 0.016, 0.016, i % 2 ? '#f6e8c4' : '#2f4a72']); } part(bin, tas, { line: false });
  part(bin, [[0, 0.7, 0.115, 0.215, 0.022, 0.024, ROPE[0]], [-0.108, 0.53, 0.115, 0.016, 0.18, 0.022, ROPE[1]], [0.108, 0.53, 0.115, 0.016, 0.18, 0.022, ROPE[1]]], { line: false });

  // ---- tail: three jointed locks
  const tail = [grp(bin, 0, 0.69, Z0 + 0.02)], TL = [0.1, 0.13, 0.13], TW = [0.06, 0.095, 0.075];
  for (let i = 0; i < 3; i++) { const h = TL[i], w = TW[i]; part(tail[i], [[0, -h - 0.012, -0.01, w, h + 0.014, w * 0.95, DARK[i % 3]], [w * 0.2, -h - 0.03, -0.01 - w * 0.55, w * 0.5, h * 0.85, w * 0.6, DARK[(i + 1) % 3]], [-w * 0.2, -h * 0.8, -0.01 + w * 0.5, w * 0.5, h * 0.75, w * 0.55, DARK[(i + 2) % 3]]]); if (i < 2) tail.push(grp(tail[i], 0, -h, 0)); }

  // ---- neck (along +y, crest at -z), mane locks
  const neck = grp(bin, 0, 0.63, 0.25), NL = 0.34;
  vox(neck, U, [4, 13, 7], [-0.06, -0.06, -0.105], (x, y, z) => { const t = clamp((y - 1) / 11), z0 = lerp(0, 1.3, t), z1 = lerp(7, 4.8, t); if (z + 0.5 < z0 || z + 0.5 > z1 || (y === 0 && (z === 0 || z === 6))) return null; if ((x === 0 || x === 3) && (z + 0.5 > z1 - 1 || (t > 0.55 && z + 0.5 < z0 + 1))) return null; return coat(x, y + 9, z); });
  const mane = Array.from({ length: 7 }, (_, i) => { const t = i / 6, m = grp(neck, 0, 0.04 + t * (NL - 0.035), lerp(-0.1, -0.064, t)); part(m, [[0, -0.085, -0.004, 0.06, 0.1, 0.035, DARK[i % 3]], [(i % 2 ? 1 : -1) * 0.048, -0.075 + 0.012 * (i % 3), 0.02, 0.025, 0.085, 0.045, DARK[(i + 1) % 3]]]); return m; });

  // ---- head: origin at the poll, +z along the face
  const head = grp(neck, 0, NL, 0);
  vox(head, U, [6, 6, 5], [-0.09, -0.09, -0.055], (x, y, z) => { const e = (x === 0 || x === 5) + (y === 0 || y === 5) + (z === 0 || z === 4); return e >= 2 ? null : x >= 2 && x <= 3 && z === 4 && y >= 1 && y <= 4 ? pick(CREAM, j(x, y, z)) : coat(x, y + 20, z); });
  part(head, [[0, -0.075, 0.12, 0.114, 0.1, 0.055, COAT[0]]]);                                                         // face
  part(head, [[0, -0.082, 0.183, 0.124, 0.09, 0.074, '#6e3a26'], [0, 0.006, 0.18, 0.086, 0.016, 0.058, COAT[1]]]);    // muzzle
  part(head, [[0, 0.02, 0.118, 0.04, 0.008, 0.06, CREAM[0]], [0, 0.021, 0.168, 0.026, 0.006, 0.05, CREAM[1]]], { line: false });
  const nostrils = [-1, 1].map((sx) => { const n = grp(head, sx * 0.048, -0.028, 0.217); part(n, [[0, -0.014, 0, 0.022, 0.028, 0.012, '#2a120c'], [sx * 0.017, -0.012, -0.022, 0.006, 0.026, 0.024, '#2a120c']], { line: false }); return n; });
  const jaw = grp(head, 0, -0.08, 0.05); part(jaw, [[0, -0.03, 0.04, 0.09, 0.03, 0.08, COAT[1]], [0, -0.022, 0.12, 0.082, 0.022, 0.085, '#5e3120']]);
  const eyes = [-1, 1].map((sx) => { const e = grp(head, sx * 0.093, 0.0, 0.045), open = grp(e), lid = grp(e); part(open, [[0, -0.032, 0, 0.012, 0.064, 0.052, '#170b07'], [0, -0.038, 0, 0.011, 0.076, 0.036, '#170b07']], { line: false }); part(open, [[sx * 0.0065, 0.006, 0.009, 0.002, 0.021, 0.019, '#ffffff'], [sx * 0.0065, -0.022, -0.012, 0.002, 0.01, 0.01, '#f0dccd']], { line: false }); part(lid, [[0, -0.008, 0, 0.012, 0.009, 0.056, '#170b07']], { line: false }); part(head, [[sx * 0.092, 0.037, 0.045, 0.012, 0.013, 0.05, DARK[2]]], { line: false }); return { open, lid }; });
  const ears = [-1, 1].map((sx) => { const e = grp(head, sx * 0.055, 0.08, -0.025); part(e, [[0, -0.012, 0, 0.05, 0.055, 0.038, COAT[0]], [-sx * 0.003, 0.043, 0, 0.036, 0.035, 0.03, COAT[2]], [-sx * 0.01, 0.076, 0, 0.02, 0.028, 0.022, DARK[2]]]); part(e, [[0, 0.0, 0.0205, 0.022, 0.062, 0.004, '#e2a184']], { line: false }); return e; });
  const fore = grp(head, 0, 0.085, 0.02); part(fore, [[0, -0.012, 0.015, 0.075, 0.032, 0.07, DARK[0]], [-0.02, -0.035, 0.066, 0.035, 0.045, 0.03, DARK[1]], [0.025, -0.02, 0.06, 0.03, 0.035, 0.03, DARK[2]]]);
  // rope bridle: noseband, cheek pieces, brow band
  const br = []; br.push([0, 0.022, 0.155, 0.104, 0.012, 0.018, ROPE[0]], [0, -0.088, 0.155, 0.128, 0.012, 0.018, ROPE[1]], [0, 0.093, 0.035, 0.15, 0.012, 0.018, ROPE[0]]);
  for (const sx of [-1, 1]) br.push([sx * 0.063, -0.085, 0.155, 0.01, 0.115, 0.018, ROPE[0]], [sx * 0.097, -0.012, 0.102, 0.01, 0.015, 0.1, ROPE[1], [0.3, sx * -0.3, 0]], [sx * 0.096, -0.005, 0.0, 0.01, 0.095, 0.016, ROPE[0]], [sx * 0.064, -0.05, 0.155, 0.014, 0.028, 0.028, '#e8c35a']);
  part(head, br, { line: false });

  // ---- legs: two segments + a hoof that stays flat on the ground
  const legs = LEGS.map((l) => {
    const up = grp(root), low = grp(up, 0, -L1, 0), hoof = grp(low, 0, -L2, 0), sock = l.id === 'RH';
    if (l.hind) part(up, [[0, -0.1, -0.005, 0.085, 0.13, 0.13, COAT[0]], [0, -0.18, -0.004, 0.072, 0.1, 0.092, COAT[1]], [0, -L1 - 0.012, 0, 0.058, 0.1, 0.066, COAT[3]]]);
    else part(up, [[0, -0.12, 0, 0.074, 0.14, 0.1, COAT[0]], [0, -L1 - 0.012, 0, 0.056, 0.15, 0.064, COAT[1]]]);
    part(low, [[0, -0.045, 0, 0.056, 0.06, 0.062, COAT[2]], [0, -L2, 0, 0.042, L2 - 0.035, 0.048, sock ? CREAM[0] : '#7c3a1c']]);
    part(hoof, [[0, -0.012, 0.004, 0.052, 0.03, 0.058, sock ? CREAM[1] : DARK[0]], [0, -ANKLE, 0.012, 0.066, 0.036, 0.078, '#2b1c17']]);
    return { up, low, hoof };
  });

  // ---- the rider's cloth legs (both sides; the far one hides behind the body), reins
  const limb = (par, len, w, col) => { const q = grp(par); part(q, [[0, -len - w * 0.3, 0, w, len + w * 0.6, w, col]]); return q; };
  const rleg = [-1, 1].map((sx) => { const q = grp(bin), A = [sx * 0.085, 0.726, -0.06], Kn = [sx * 0.152, 0.668, 0.075], An = [sx * 0.158, 0.52, 0.05];
    const th = limb(q, Math.hypot(Kn[0] - A[0], Kn[1] - A[1], Kn[2] - A[2]), 0.056, legColor); th.position.set(...A); th.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), new T.Vector3(Kn[0] - A[0], Kn[1] - A[1], Kn[2] - A[2]).normalize());
    const sh = grp(q, ...Kn), L = 0.15; limb(sh, L, 0.028, '#241108'); part(sh, [[0, -L - 0.022, 0.018, 0.038, 0.03, 0.066, '#1b0d07']]); part(sh, [[0, -0.02, 0, 0.056, 0.035, 0.056, '#f3dcae']], { line: false }); return { q, sh, sx }; });
  const reins = [-1, 1].map(() => Array.from({ length: 7 }, () => { const q = grp(root); part(q, [[0, -0.5, 0, 0.009, 1, 0.009, ROPE[1]]], { line: false }); return q; }));

  // ---- ground shadow and dust
  const shTex = radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), shadow = new T.Mesh(new T.PlaneGeometry(0.55, 1.05).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: shTex, color: '#1a0f08', transparent: true, depthWrite: false, opacity: 0.65, fog: false })); shadow.position.y = 0.03; shadow.renderOrder = 2; g.add(shadow);
  const dustGrp = new T.Group(); K.stage.add(dustGrp); const puffGeo = new T.IcosahedronGeometry(1, 1);
  const puffs = Array.from({ length: 10 }, () => { const q = new T.Group(), mat = new T.MeshBasicMaterial({ color: '#d9b98c', transparent: true, depthWrite: false, fog: false }); if (light) mat.color.multiply(light); for (let i = 0; i < 4; i++) { const m = new T.Mesh(puffGeo, mat); m.position.set((hash(i * 3) - 0.5) * 0.11, hash(i * 7) * 0.05, (hash(i * 11) - 0.5) * 0.11); m.scale.setScalar(0.03 + 0.022 * hash(i * 5)); q.add(m); } dustGrp.add(q); return { q, mat }; });

  const va = new T.Vector3(), vb = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  const blinkAt = (f) => { let t = 25 + 40 * hash(seed), i = 1; while (t <= f + 6) { const d = f - t; if (d >= -1 && d <= 6) return d >= 0 && d <= 4; t += 66 + 70 * hash(seed + i * 3.7); i++; } return false; };

  return { obj: g, set(o = {}) {
    const show = o.show ?? true; g.visible = dustGrp.visible = show; if (!show) return this;
    const S = solve(o), { f, gal, r, p, pitch, pivot, off } = S, sc = o.s ?? 1, rear = S.gait === 'rear', fl = clamp(o.flare ?? 0), run = gal ? 1 : 0;
    g.position.set(...(o.pos ?? [0, G, 0])); g.rotation.set(0, yawOf(o), 0); g.scale.setScalar(sc);
    body.position.set(0, pivot[1] + off[1], pivot[0] + off[0]); body.rotation.x = -pitch; bin.position.set(0, -pivot[1], -pivot[0]); bin.scale.x = 1 + 0.012 * S.br;
    S.legs.forEach((q, i) => { const n = legs[i], sq = 0.94; n.up.position.set(LEGS[i].x, q.J[1], q.J[0]); n.up.rotation.x = -q.p1; n.low.rotation.x = -(q.p2 - q.p1); n.hoof.rotation.x = q.p2 * (1 - 0.3 * q.air) * (q.air > 0.001 ? sq : 1); });
    // neck: angle from upright toward the nose, in the body; head: nose-down angle in the world
    const stretch = Math.cos(TAU * (p - 0.3)), flick = Math.sin(f * 0.047 + seed);
    const na = (gal ? 52 + 13 * stretch : rear ? lerp(34, 63, r) : 34 + 2.2 * Math.sin(f * 0.085 - 0.7)) * D2R + (rear ? pitch : 0) + (gal ? pitch * 0.5 : 0);
    const hd = (gal ? 24 - 10 * stretch : rear ? lerp(40, 46, r) + 4 * r * Math.sin(f * 0.3 + 1) : 40 + 2 * Math.sin(f * 0.085 - 1.4) + 3 * flick ** 3) + (o.head ?? 0);
    neck.rotation.x = na; head.rotation.x = hd * D2R + pitch - na;
    const wild = clamp(Math.max(run, ss(0.15, 0.8, r), fl));
    mane.forEach((m, i) => { m.rotation.x = lerp(0.12 + 0.05 * Math.sin(f * 0.07 - i * 0.5), 0.95 + 0.28 * Math.sin((gal ? p * TAU : f * 0.6) - i * 0.85) + 0.35 * fl, wild) - (rear ? 0.6 * pitch : 0); m.rotation.z = 0.16 * wild * Math.sin(f * 0.5 - i * 1.3); m.scale.y = 1 + 0.25 * wild; });
    fore.rotation.x = -0.9 * wild - 0.12 * Math.sin(f * 0.55) * wild;
    const wave = (i) => Math.sin((gal ? p * TAU : f * (rear ? 0.4 : 0.06)) - i * 1.1);
    const ta = [0, 1, 2].map((i) => (gal ? [62, 90, 118][i] * D2R + 0.24 * wave(i) : rear ? lerp([32, 14, 4][i], [48, 26, 6][i], r) * D2R + 0.12 * r * wave(i) : [32, 12, 2][i] * D2R + 0.03 * wave(i)) + fl * 0.25);
    tail[0].rotation.x = ta[0] + pitch; tail[1].rotation.x = ta[1] - ta[0]; tail[2].rotation.x = ta[2] - ta[1]; tail[0].rotation.z = 0.16 * Math.sin(f * 0.055 + seed) * (1 - wild);
    const snort = Math.max(fl, rear ? ss(0.3, 0.9, r) : 0, gal ? 0.4 : 0);
    jaw.rotation.x = 0.5 * clamp(o.jaw ?? (rear ? 0.75 * ss(0.4, 1, r) * (0.75 + 0.25 * Math.sin(f * 0.45)) : gal ? 0.18 : 0)); nostrils.forEach((n) => n.scale.set(1 + 0.5 * snort, 1 + 0.45 * snort, 1));
    ears.forEach((e, i) => { const sx = i ? 1 : -1, tw = Math.max(0, Math.sin(f * 0.043 + i * 1.9 + seed)) ** 16; e.rotation.set(-0.5 * run - 0.25 * wild + 0.1 * tw, 0, -sx * (0.1 + 0.3 * tw)); });
    const shut = blinkAt(f); for (const e of eyes) { e.open.visible = !shut; e.lid.visible = shut; }
    // rider legs and reins
    const on = !!o.rider; for (const l of rleg) { l.q.visible = on; l.sh.rotation.set(pitch * 0.75 - 0.08 * run * stretch, 0, l.sx * 0.03); }
    g.updateMatrixWorld(true);
    for (let k = 0; k < 2; k++) { const sx = k ? 1 : -1, a = root.worldToLocal(head.localToWorld(va.set(sx * 0.07, -0.05, 0.155))).clone(), b = root.worldToLocal(bin.localToWorld(vb.set(sx * (on ? 0.09 : 0.075), on ? 0.765 : 0.73, on ? 0.085 : 0.17))).clone();
      let prev = a; reins[k].forEach((q, i) => { const u = (i + 1) / 7, pt = a.clone().lerp(b, u); pt.y -= (0.075 - 0.045 * run - 0.05 * r) * Math.sin(Math.PI * u); pt.x += sx * 0.045 * Math.sin(Math.PI * u); const d = pt.clone().sub(prev); q.position.copy(prev).addScaledVector(d, 0.5); q.scale.set(1, d.length() + 0.004, 1); q.quaternion.setFromUnitVectors(Y, d.normalize()); prev = pt; }); }
    const lift = gal ? clamp(off[1] / 0.03) : 0; shadow.position.z = rear ? -0.12 * r : 0; shadow.scale.set(1, 1, 1 - 0.32 * r); shadow.material.opacity = 0.65 - 0.18 * lift;
    const D = gal && (o.dust ?? true) ? dustAt(f, o) : [];
    puffs.forEach((q, i) => { const d = D[i]; q.q.visible = !!d; if (!d) return; q.q.position.set(...d.pos); q.q.rotation.y = d.seed * 2.4; q.q.scale.setScalar(sc * (0.45 + 1.0 * ss(0, 0.6, d.k))); q.mat.opacity = 0.75 * (1 - ss(0.3, 1, d.k)); });
    return this; } };
}
