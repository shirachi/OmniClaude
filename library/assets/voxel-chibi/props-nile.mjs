// props-nile.mjs: the two Nile boats of rowed-wrong-way (2026-12-19), their riders, oars, the fast turn and the water effects.
// Node safe (no three import, no DOM): perf files import the pure helpers; the builders take a kit K = kit(S, W) from props.js.
// Boat and seat numbers are the contract in reels/rowed-wrong-way/perf/_layout.mjs (copied into SK / BG, so the prop outlives the reel). Proof: reels/_boats_nile_proof.
//
//   const boat = { x, z, heading, ...float(f, 1) };                       // heading: 90 = screen right, 0 = toward the lens, -90 = screen left
//   const st = strokeAt(f, 34);
//   poses:   const R = riders(boat, 'skiff', f, { cam: cam(f), stroke: st, oars: 1, grab: 0 });  return { ath: mix(R.ath, { expr, look }), ... }
//   extras:  const s = skiff(K), w = wake(K);  each frame: s.set({ ...boat, stroke: st, oars: 1, way: 1, f }); w.set({ f, at: boatAt });
// Give riders() and set() the same boat, stroke and oars, or the hands leave the handles. Pass `cam`, so the hands stay on the handles from high cameras too.
export const WATER = -0.8;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const frac = (v) => ((v % 1) + 1) % 1;

// ---- boat shapes (u forward, v to the boat's right, y above water)
const SK = { half: 1.15, beam: 0.39, gun: 0.27, floor: 0.03, seats: { sam: [0.56, 0], ath: [0, 0], shad: [-0.56, 0] }, lift: { sam: 0, ath: 0.05, shad: 0.05 }, chars: { sam: 'samaritan', ath: 'silas', shad: 'shadrach' } };
const BG = { half: 2.3, beam: 0.65, gun: 0.6, floor: 0.34, seats: { c1: [0.7, 0.2], c2: [0.12, -0.2], c3: [-0.46, 0.2], c4: [-1.04, -0.2] }, stand: { officer: [1.42, 0.3] } };
const skHalf = (u, y = 0.3) => SK.beam * Math.max(0.02, 1 - Math.abs(u / SK.half) ** 2.4) ** 0.75 * lerp(0.72, 1, clamp((y + 0.12) / 0.36)) + 0.015;
const skRail = (u) => { const s = Math.abs(u) / SK.half; return SK.gun + (u > 0 ? 0.2 : 0.27) * Math.max(0, (s - 0.5) / 0.5) ** 1.8; };
const bgHalf = (u, y = 0.5) => BG.beam * Math.max(0.02, 1 - Math.abs(u / BG.half) ** (u > 0 ? 2.9 : 3.4)) ** 0.62 * lerp(0.7, 1, clamp((y + 0.2) / 0.7)) + 0.02;
const bgRail = (u) => { const s = Math.abs(u) / BG.half; return BG.gun + (u > 0 ? 0.42 : 0.34) * Math.max(0, (s - 0.5) / 0.5) ** 2; };

// ---- oars. pivot p [u, v, y], in = pivot to grip, out = pivot to blade tip, amp = half sweep (deg), row = the seat that pulls it
const oarList = { skiff: [], barge: [] };
for (const s of [1, -1]) oarList.skiff.push({ p: [-0.46, s * 0.335, 0.312], in: 0.22, out: 1.0, side: s, row: 'shad', amp: 23, w: 0.03, lag: 0 });
{ // five a side: the crew's oars go through the upper ports, the others belong to rowers below deck (lower ports)
  const us = [0.86, 0.28, -0.3, -0.88, -1.46], man = { 1: { 0: 'c1', 2: 'c3' }, '-1': { 1: 'c2', 3: 'c4' } };
  for (const s of [1, -1]) us.forEach((u, i) => {
    const row = man[s][i];
    oarList.barge.push(row ? { p: [u, s * 0.625, 0.47], in: 0.5, out: 1.22, side: s, row, amp: 18, w: 0.036, lag: i * 0.012 } : { p: [u, s * (bgHalf(u, 0.2) - 0.02), 0.2], in: 0.22, out: 1.12, side: s, row: null, amp: 18, w: 0.036, lag: i * 0.012 });
  });
}
/** One stroke cycle. phase 0 = catch (blade drops in, hands at the chest), 0..0.45 = drive (hands push forward, blade sweeps aft), then the blade lifts and swings forward. */
export function strokeAt(f, period = 34) { const phase = frac(f / period); return { phase, period, n: Math.floor(f / period), ...strokeShape(phase) }; }
function strokeShape(p) {   // push -1 (hands at the chest, blade forward) .. 1 (hands out, blade aft); dip 1 in the water .. -1 lifted
  const D = 0.45, push = p < D ? -Math.cos(Math.PI * p / D) : Math.cos(Math.PI * (p - D) / (1 - D));
  return { push, dip: p < D ? 1 : 1 - 2 * Math.min(ss(D, D + 0.11, p), 1 - ss(0.9, 1, p)), drive: p < D ? Math.sin(Math.PI * p / D) : 0 };
}
const phaseOf = (s) => (s == null ? 0.2 : typeof s === 'number' ? frac(s) : s.phase);
/** pure state of one oar: unit direction toward the blade (u, v, y), slide along the shaft, blade and grip points. oars 1 = rowing, 0 = shipped (trailing along the hull, blade clear of the water) */
function oarState(o, stroke, oars = 1) {
  const q = strokeShape(frac(phaseOf(stroke) - o.lag)), k = ss(0, 1, clamp(oars)), tip = lerp(0.17, -0.055, (q.dip + 1) / 2);
  const th = lerp(Math.asin(clamp((o.p[2] - 0.13) / (o.out + 0.2))), Math.asin(clamp((o.p[2] - tip) / o.out, -1, 1)), k), ps = lerp(80, o.amp * q.push, k) * D2R, slide = lerp(o.in * 0.55, 0, k);
  const d = [-Math.sin(ps) * Math.cos(th), o.side * Math.cos(ps) * Math.cos(th), -Math.sin(th)];
  return { d, slide, q, blade: o.p.map((v, i) => v + d[i] * (o.out + slide)), grip: (e = 0) => o.p.map((v, i) => v - d[i] * (o.in + e - slide)) };
}

// ---- boat placement with roll (riders tip with the hull)
const floatUp = (b) => (b.bob ?? 0) + 0.22 * Math.abs(Math.sin((b.roll ?? 0) * D2R));   // a rolling hull rides up a little, so water never shows inside
/** boat-local point -> world, roll included (positive roll = the boat's right side goes down) */
export function onBoat(b, u, v = 0, y = 0) {
  const a = (b.heading ?? 90) * D2R, r = (b.roll ?? 0) * D2R, v2 = v * Math.cos(r) + y * Math.sin(r), y2 = y * Math.cos(r) - v * Math.sin(r), s = Math.sin(a), c = Math.cos(a);
  return [b.x + u * s - v2 * c, WATER + floatUp(b) + y2, b.z + u * c + v2 * s];
}

// ---- hands. Rig numbers in metres (rig_lineup, measured 2026-12-19): arm segment, shoulder half width, shoulder height, hip drop of sit: 1, robe hem
const RIG = { silas: [0.114, 0.098, 0.45, 0.094, 0.171], athanasius: [0.129, 0.121, 0.516, 0.111, 0.201], samaritan: [0.123, 0.103, 0.508, 0.119, 0.22], shadrach: [0.102, 0.088, 0.466, 0.101, 0.184], romansoldier: [0.164, 0.117, 0.605, 0.11, 0.198], martha: [0.142, 0.105, 0.536, 0.118, 0.216] };
const rigOf = (c) => RIG[String(c).split(':')[0]] ?? RIG.silas;
/** arm { a, b, fwd } that puts the hand of rig side sd (-1 = L, 1 = R) at T [x, y, z] in the figure's own space (x = rig right, y above its feet, z = forward) */
function reach(rig, sd, T, sit = 1) {
  const [L, SH, SY, drop] = rig, dx = T[0] - sd * SH, dy = SY - drop * sit - T[1], dz = T[2], r = Math.hypot(dx, dz), D = clamp(Math.hypot(r, dy), 0.06, 1.995 * L), th = Math.atan2(r, dy) / D2R, half = Math.acos(D / (2 * L)) / D2R, a1 = th - half;
  const a = a1 <= 44 ? a1 - 24 : a1 < 90 ? (a1 - 30.857) / 0.65714 : a1;   // undo the rig's armOut (24 deg at rest, 0 at level)
  return { a, b: 2 * half, fwd: Math.atan2(dz, sd * dx) / D2R / 90 };
}
/** world point -> the figure's own space as the camera-facing card shows it. Without cam: plain geometry (right at eye level, lens on +z). leanDeg = the pose's screen lean, undone here */
function toFigure(P0, heading, H, cam, leanDeg, rig) {
  const D = H.map((v, i) => v - P0[i]), br = cam ? Math.atan2(cam.pos[0] - P0[0], cam.pos[2] - P0[2]) : 0, n = [Math.sin(br), Math.cos(br)], r = [Math.cos(br), -Math.sin(br)], yaw = heading * D2R - br, depth = D[0] * n[0] + D[2] * n[1];
  let x = D[0] * r[0] + D[2] * r[1], y = D[1];
  if (cam) { const C = cam.pos, hc = (H[0] - C[0]) * n[0] + (H[2] - C[2]) * n[1], pc = (P0[0] - C[0]) * n[0] + (P0[2] - C[2]) * n[1], t = pc / hc, X = C.map((c, i) => c + t * (H[i] - c)); x = (X[0] - P0[0]) * r[0] + (X[2] - P0[2]) * r[1]; y = X[1] - P0[1]; }
  if (leanDeg) { const l = leanDeg * D2R, hy = rig[4], yy = y - hy, c = Math.cos(l), s = Math.sin(l); [x, y] = [x * c - yy * s, hy + yy * c + x * s]; }
  return [x * Math.cos(yaw) - depth * Math.sin(yaw), y, x * Math.sin(yaw) + depth * Math.cos(yaw)];
}
const mixArm = (p, q, k) => ({ a: lerp(p.a, q.a, k), b: lerp(p.b, q.b, k), fwd: lerp(p.fwd, q.fwd, k) }), mixArms = (A, B, k) => (k <= 0 ? A : k >= 1 ? B : { L: mixArm(A.L, B.L, k), R: mixArm(A.R, B.R, k) });
const rel = (heading, cam, p) => (heading - (cam ? Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]) / D2R : 0)) * D2R;   // angle between the heading and the lens
// seat spread: end-on, three people in a row hide each other, so they sit a little off the centre line. h = angle to the lens
const spread = { sam: (h) => -0.15 * Math.sin(2 * h) - 0.2 * Math.cos(h) ** 4, ath: (h) => 0.17 * Math.cos(h) ** 4, shad: (h) => 0.15 * Math.sin(2 * h) - 0.06 * Math.cos(h) ** 4 };
/** Every person of a boat: { id: { pos, heading, sit, y, lean, arms } }. Merge your own expr, look, tilt on top.
 *  kind 'skiff' (sam, ath, shad) | 'barge' (c1..c4, officer). o: cam (this frame's camera), stroke (strokeAt), oars 0..1, grab 0..1 or { id: 0..1 } (skiff: hands on the sides),
 *  chars { id: 'cast name' } when a seat has another actor (ath -> 'athanasius'), lean { id: deg } extra lean the arms must follow, spread: false = everyone on the centre line. */
export function riders(b, kind = 'skiff', f = 0, o = {}) {
  const out = {}, h = b.heading ?? 90, S = kind === 'skiff' ? SK : BG, stroke = o.stroke ?? strokeAt(f), oars = o.oars ?? 1, q = strokeShape(phaseOf(stroke));
  for (const [id, [u, v0]] of Object.entries(S.seats)) {
    const ang = rel(h, o.cam, onBoat(b, u, v0)), lift = S.lift?.[id] ?? 0, v = o.spread === false ? v0 : kind === 'skiff' ? v0 + 0.145 * Math.tanh(spread[id](ang) / 0.145) : v0 * (1 - 0.7 * Math.abs(Math.sin(2 * ang))), pos = onBoat(b, u, v, S.floor + lift), rig = rigOf(o.chars?.[id] ?? S.chars?.[id] ?? 'romansoldier');
    const mine = oarList[kind].filter((x) => x.row === id), g = typeof o.grab === 'object' ? o.grab[id] ?? 0 : o.grab ?? 0;
    const lean = (mine.length ? (kind === 'skiff' ? 5 : 6) * (0.4 + q.push) * Math.sin(ang) * clamp(oars) * (1 - g) : 0) + (o.lean?.[id] ?? 0) - (b.roll ?? 0) * 0.5 * Math.cos(ang);
    const arm = (sd, H) => reach(rig, sd, toFigure(pos, h, H, o.cam, lean, rig)), both = (fn) => ({ L: arm(-1, fn(1)), R: arm(1, fn(-1)) });   // rig L = the boat's right side (v > 0)
    const gripW = (x, e) => onBoat(b, ...oarState(x, stroke, oars).grip(e));
    let arms = both((s) => onBoat(b, u + 0.1, v + s * 0.06, S.floor + lift + 0.2));   // hands in the lap
    if (mine.length === 2) arms = both((s) => gripW(mine.find((x) => x.side === s), 0));
    else if (mine.length) { const near = gripW(mine[0], -0.07), far = gripW(mine[0], 0.07), R = mine[0].side > 0; arms = { L: arm(-1, R ? near : far), R: arm(1, R ? far : near) }; }
    if (g > 0 && kind === 'skiff') arms = mixArms(arms, both((s) => onBoat(b, u + 0.05, s * (skHalf(u) + 0.01), skRail(u) + 0.02)), g);
    out[id] = { pos, heading: h, sit: 1, y: 0, lean, arms };
  }
  for (const [id, [u, v]] of Object.entries(S.stand ?? {})) {
    const pos = onBoat(b, u, v, S.floor), rig = RIG.romansoldier, lean = o.lean?.[id] ?? 0, side = Math.sign(v) || 1, rail = onBoat(b, u + 0.08, side * bgHalf(u), bgRail(u) + 0.03);
    const hand = reach(rig, side > 0 ? -1 : 1, toFigure(pos, h, rail, o.cam, lean, rig), 0), rest = { a: 10, b: 12, fwd: 0.1 };
    out[id] = { pos, heading: h, y: 0, lean, arms: side > 0 ? { L: hand, R: rest } : { L: rest, R: hand } };
  }
  return out;
}
/** One rower without a boat in hand: side 1 / -1 = a barge rower on that side (c1 / c2), side 0 = the skiff's two oars. Returns { sit, lean, arms }. */
export function rowerPose(phase, { side = 0, oars = 1, heading = 90, cam, char } = {}) {
  const id = side > 0 ? 'c1' : side < 0 ? 'c2' : 'shad', p = riders({ x: 0, z: 0, heading }, side ? 'barge' : 'skiff', 0, { stroke: phase, oars, cam, ...(char ? { chars: { [id]: char } } : {}) })[id];
  return { sit: 1, lean: p.lean, arms: p.arms };
}
/** hands on the skiff's sides for one seat, k 0..1 (the same as riders(..., { grab: k })) */
export const grab = (b, id, k = 1, o = {}) => { const { lean, arms } = riders(b, 'skiff', 0, { ...o, grab: k })[id]; return { lean, arms }; };
/** The officer leaning down over the rail toward screen side dir (1 right, -1 left), k 0..1 */
export function officerLean(b, k, { dir = 1, cam, deg = 30 } = {}) {
  const r = riders(b, 'barge', 0, { cam, lean: { officer: deg * k * dir } }).officer, arm = mixArm({ a: 14, b: 12, fwd: 0.2 }, { a: 34, b: 36, fwd: 0.9 }, k);
  return { ...r, heading: dir * 78, arms: { L: arm, R: arm }, headDy: 5 * k };
}

// ---- the fast turn
/** 180 degree turn from heading 90 (screen right) through 0 (bow at the lens) to -90 over 40 f; clamped outside 0..40, so it can be sampled anywhere.
 *  f 0-7 winds up (bow swings 9 deg the wrong way and dips), 7-30 whips round, 30-40 overshoots 7 deg and settles.
 *  Returns a boat state { x, z, heading, bob, roll } plus omega (deg per frame), spray 0..1, grab 0..1, oars 0..1. */
export function spinState(f, { x = 0, z = 0, slide = 0.3 } = {}) {
  const H = (g) => {
    const t = clamp(g, 0, 40); if (t < 7) return 90 + 9 * ss(0, 7, t);
    if (t < 30) { const k = (t - 7) / 23; return lerp(99, -97, k < 0.5 ? 0.5 * (2 * k) ** 1.9 : 1 - 0.5 * (2 - 2 * k) ** 1.9); }
    return -90 - 7 * (1 - ss(30, 40, t));
  };
  const omega = H(f + 0.5) - H(f - 0.5), w = clamp(Math.abs(omega) / 12), t = clamp(f, 0, 40), late = t > 29 ? 1 - ss(29, 40, t) : 0;
  return { x: x + slide * Math.sin(Math.PI * ss(0, 40, t)), z: z + 0.16 * Math.sin(Math.PI * ss(6, 34, t)), heading: H(f),
    bob: -0.02 * Math.sin(Math.PI * clamp(t / 9)) + 0.03 * Math.sin(Math.PI * ss(7, 32, t)), roll: (omega < 0 ? 7 : -7) * w * (1 - late) + 3 * Math.sin((t - 29) * 0.8) * late,
    omega, spray: w, grab: Math.min(ss(2, 8, t), 1 - ss(33, 40, t)), oars: 1 - 0.9 * Math.min(ss(1, 8, t), 1 - ss(34, 40, t)) };
}

// ================================================================ builders (browser)
/** voxel kit (from set-dock.js): add(tone, x, y0, z, w, h, d), one InstancedMesh per tone */
function vox(T, grp, { E0 = 0.34 } = {}) {
  const geo = new T.BoxGeometry(1, 1, 1), by = new Map(), M4 = new T.Matrix4();
  return {
    add(t, x, y0, z, w, h, d) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
    done() {
      for (const [t, L] of by) {
        const n = L.length / 6, im = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: t, emissive: new T.Color(t), emissiveIntensity: E0, fog: false }), n);
        for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
        im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; grp.add(im);
      }
      by.clear();
    },
  };
}
/** moving unlit specks: begin(), put(x, y, z, sx, sy, sz, yaw), end() each frame */
function specks(T, parent, n, color) {
  const m = new T.MeshBasicMaterial({ color, fog: false }), im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, n), o = new T.Object3D(), base = new T.Color(color); im.frustumCulled = false; parent.add(im); let i = 0;
  return {
    tint(c) { m.color.copy(base).multiply(new T.Color(c)); }, begin() { i = 0; },
    put(x, y, z, sx, sy, sz, yaw = 0) { if (i >= n || sx <= 0.002) return; o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, yaw, 0); o.updateMatrix(); im.setMatrixAt(i++, o.matrix); },
    end() { im.count = i; im.visible = i > 0; im.instanceMatrix.needsUpdate = true; },
  };
}
/** a broken ring of dashes on the water, thinner as it grows (k 0..1) */
function ring(P, x, z, r, k, seed = 0, n = 12, w = 0.03) {
  for (let j = 0; j < n; j++) { if (hash(j * 3.7 + seed) < 0.18 + 0.4 * k) continue; const a = (j + 0.3 * hash(seed + j)) / n * TAU; P.put(x + r * Math.cos(a), 0.008, z + r * Math.sin(a), w * (1 - k), 0.01, (TAU * r / n) * 0.72 * (1 - 0.4 * k), -a); }
}
const REED = ['#d2ae62', '#c49f55', '#dcbb72', '#b8934c', '#cfa95c'], REEDG = ['#a9a055', '#b5a85e'], PLK = ['#9a6f47', '#8d6440', '#a87c52', '#80593a'], PLKD = ['#5d4230', '#694b36', '#533a2a'], CORD = ['#8c3b2c', '#7d3427'], TAR = ['#3d2f29', '#463630', '#352823'];
const RED = ['#a3402f', '#963a2b', '#ad4935'], OCH = ['#c8963f', '#bd8b38', '#d3a24a'], LINEN = ['#efe3c8', '#e4d6b6', '#f5ebd4', '#d9c9a5'], GOLD = ['#f0c255', '#e2b045'], FOAM = '#f4fbf6', FOAM2 = '#cfe6e4';

function boatBase(K, kind) {
  const T = K.T, root = new T.Group(), hull = new T.Group(), water = new T.Group(), sk = kind === 'skiff'; K.stage.add(root); root.add(hull, water);
  const V = vox(T, hull), add = (t, u, v, y, du, dv, h) => V.add(t, -v, y, u, dv, h, du);   // group axes: local x = -v, z = u
  const shade = new T.Mesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0f2420', transparent: true, opacity: 0.3, depthWrite: false, fog: false })); shade.renderOrder = 2; shade.position.y = 0.005; water.add(shade);
  const oars = oarList[kind].map((o) => {
    const g = new T.Group(), s = new T.Group(), O = vox(T, s), a = -(o.in + (sk ? 0.05 : 0.12)), n = 10, L = o.out - 0.3 - a, bw = sk ? 0.12 : 0.15; g.rotation.order = 'YXZ'; hull.add(g); g.add(s); g.position.set(-o.p[1], o.p[2], o.p[0]);
    for (let i = 0; i < n; i++) O.add(i < 2 && o.row ? PLKD[1] : pick(PLK, hash(i * 3 + o.p[0] * 9)), 0, -o.w / 2, a + (i + 0.5) * L / n, o.w, o.w, L / n + 0.002);
    for (let i = 0; i < 4; i++) for (const q of [-1, 0, 1]) { if (i === 3 && q) continue; O.add(!sk && i === 1 ? RED[q + 1] : pick(sk ? REED : PLK, hash(i + q * 5 + 3)), 0, q * bw / 3 - bw / 6, o.out - 0.3 + (i + 0.5) * 0.085, 0.022, bw / 3 + 0.002, 0.087); }
    O.done(); return { o, g, s };
  });
  const foam = specks(T, water, 460, FOAM), drops = specks(T, water, 120, FOAM2), S = sk ? SK : BG, half = sk ? skHalf : bgHalf;
  return { T, root, hull, V, add, set({ x = 0, z = 0, heading = 90, bob = 0, roll = 0, stroke = 0.2, oars: ok = 1, f = 0, way = 0.6, tint = '#ffffff', show = true } = {}) {
    root.visible = show; root.position.set(x, WATER, z); root.rotation.y = heading * D2R; hull.position.y = floatUp({ bob, roll }); hull.rotation.z = roll * D2R; shade.scale.set(S.beam * 1.35, 1, S.half);
    foam.tint(tint); drops.tint(tint); foam.begin(); drops.begin();
    for (let i = 0, n = sk ? 26 : 46; i < n; i++) for (const s of [-1, 1]) { const u = lerp(-0.93, 0.93, i / (n - 1)) * S.half, r = hash(i * 5.1 + s + Math.floor(f / 5 + hash(i) * 7) * 1.7); if (r > 0.35) foam.put(-s * (half(u, 0) + 0.018), 0.008, u, 0.022 + 0.02 * r, 0.012, 0.05 + 0.05 * r); }   // waterline
    if (way > 0) for (let i = 0; i < 30; i++) { const age = frac(f * 0.045 * (0.6 + way) + hash(i * 7.3)), s = i % 2 ? 1 : -1, u = S.half * (0.93 - age * 0.9), y = 0.11 * way * Math.sin(Math.PI * clamp(age * 2.4)) * hash(i * 3); foam.put(-s * (half(u, 0) + 0.03 + (sk ? 0.14 : 0.22) * age * way), 0.01 + y, u, 0.045 * way * (1 - age), 0.03 * (1 - age) + 0.008, 0.11 * (1 - age), s * 0.35); }   // bow wave, peeling off both sides
    for (const { o, g, s } of oars) {
      const st = oarState(o, stroke, ok), d = st.d, b = st.blade, p = frac(phaseOf(stroke) - o.lag), p2 = frac(p - 0.45), sd = o.p[0] * 13 + o.side, lo = sk ? 1 : 1.25; g.rotation.set(-Math.asin(d[2]), Math.atan2(-d[1], d[0]), 0); s.position.z = st.slide;
      if (ok < 0.5) continue;
      const C = oarState(o, o.lag, 1).blade, E = oarState(o, 0.449 + o.lag, 1).blade;   // where the blade goes in, where it comes out: a small ring at each
      ring(foam, -C[1], C[0] - way * 0.5 * p, (0.05 + 0.2 * p) * lo, p, sd); ring(foam, -E[1], E[0] - way * 0.5 * p2, (0.05 + 0.22 * p2) * lo, p2, sd + 4);
      if (p < 0.18) for (let j = 0; j < 6; j++) foam.put(-b[1] + (hash(j + sd) - 0.5) * (0.1 + p), Math.max(0.01, 0.02 + 1.6 * p * hash(j * 3 + sd) - 7 * p * p), b[0] + 0.05 + (hash(j * 7 + sd) - 0.5) * 0.16, 0.034, 0.034, 0.034);   // catch splash
      else if (p > 0.5) for (let j = 0; j < 4; j++) { const t0 = 0.54 + j * 0.085, t = p - t0; if (t < 0 || t > 0.16) continue; const B = oarState(o, t0 + o.lag, 1).blade; drops.put(-B[1] + (hash(j) - 0.5) * 0.03, Math.max(0, B[2] - 0.05 - 7 * t * t), B[0], 0.018, 0.032, 0.018); }   // drips while it swings back
    }
    foam.end(); drops.end(); return this;
  } };
}

/** Reed-and-plank Nile skiff (2.3 m, 3 seats). skiff(K).set({ x, z, heading, bob, roll, stroke, oars 0..1, way 0..1 (bow wave), f, tint (foam colour for dusk), show }) */
export function skiff(K) {
  const B = boatBase(K, 'skiff'), { add, V } = B, NS = 46, NL = 5, du = 2 * SK.half / NS;
  for (let i = 0; i < NS; i++) {
    const u = (i + 0.5) * du - SK.half, R = skRail(u), h = (R + 0.13) / NL, b = skHalf(u, 0.3), tie = i % 7 === 3, fl = Math.max(0.02, b * 0.94);
    for (let l = 0; l < NL; l++) { const y = -0.13 + l * h, t = l < 1 ? pick(PLKD, hash(i + l)) : l === NL - 1 ? pick(REED, hash(i * 2.1)) : pick(PLK, hash(Math.floor(i / 8 + l * 0.43) * 5.3 + l * 2.9) * 0.7 + 0.3 * hash(i * 3.1 + l)); for (const s of [-1, 1]) add(t, u, s * skHalf(u, y + h / 2), y, du + 0.003, 0.05, h + 0.003); }
    for (const s of [-1, 1]) add(tie ? CORD[i % 2] : pick(REED, hash(i * 1.7 + s)), u, s * (b + 0.004), R - 0.02, du + 0.003, tie ? 0.084 : 0.072, tie ? 0.062 : 0.05);   // reed gunwale, corded
    add(pick(PLK, hash(Math.floor(i / 11) * 3 + 1) * 0.6 + 0.4 * hash(i)), u, 0, -0.02, du + 0.002, fl * 1.2, 0.05); for (const s of [-1, 1]) add(pick(PLKD, hash(i * 2 + s)), u, s * fl * 0.78, 0, du + 0.002, fl * 0.42, 0.065);   // floor, turned up at the sides
    if (b < 0.13) for (let l = 0; l < NL; l++) add(pick(l < 1 ? PLKD : PLK, hash(i + l * 3)), u, 0, -0.13 + l * h, du + 0.002, b * 1.6, h + 0.003);   // solid stem and stern
    if (Math.abs(u) > 0.84) add(pick(REED, hash(i * 4.1)), u, 0, R - 0.05, du + 0.002, b * 1.9, 0.045);   // reed decks at the ends
  }
  // upswept reed ends: bundles bound with cord, a tuft at the tip
  for (const [s, top] of [[1, 0.5], [-1, 0.72]]) for (let i = 0; i < 9; i++) { const k = i / 8, u = s * (SK.half - 0.05 + 0.1 * Math.sin(k * 2.2) - (s < 0 ? 0.1 * k * k : 0.02 * k)), w = lerp(0.12, 0.075, k) + (i === 8 ? 0.035 : 0); for (const q of [-1, 0, 1]) add(i % 3 === 1 ? CORD[0] : i === 8 ? pick(REEDG, hash(q + 3)) : pick(REED, hash(i * 3 + q)), u, q * w / 3, lerp(0.2, top, k), 0.085, w / 3 + 0.002, 0.07); }
  // seats (solid, so the legs sit inside them), ribs, a coil of rope, a water jar
  for (const [id, [u]] of Object.entries(SK.seats)) { const top = SK.floor + 0.08 + SK.lift[id], w = skHalf(u, 0.12) * 1.8; for (let j = 0; j < 9; j++) { const v = (j - 4) * w / 9; add(pick(PLK, hash(j + u * 7)), u, v, 0.02, 0.15, w / 9 + 0.001, top - 0.045); add(pick(REED, hash(j * 3 + u)), u, v, top - 0.026, 0.2, w / 9 - 0.003, 0.028); } }
  for (const { p } of oarList.skiff) for (const q of [-1, 1]) add(PLKD[2], p[0] + q * 0.045, p[1] * 1.02, 0.27, 0.028, 0.034, 0.1);   // thole pins
  for (const u of [-0.83, -0.28, 0.28, 0.83]) for (const s of [-1, 1]) add(PLKD[0], u, s * (skHalf(u, 0.15) - 0.03), 0.02, 0.04, 0.035, 0.2);
  for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; add(LINEN[3], 0.29 + 0.07 * Math.cos(a), -0.2 + 0.07 * Math.sin(a), 0.05, 0.035, 0.035, 0.035); }
  for (const [y, w, h] of [[0.05, 0.1, 0.03], [0.08, 0.14, 0.06], [0.14, 0.1, 0.03], [0.17, 0.06, 0.03]]) add(pick(['#b5613c', '#a85634'], hash(y * 50)), -0.27, 0.21, y, w, w, h);
  V.done(); return { obj: B.root, hull: B.hull, set: B.set };
}

/** Long Roman river boat (4.6 m): tall bow post, dull red stripe, furled square sail, 5 oars a side (2 pulled by the crew on deck, 3 from below deck). Same set() as skiff. */
export function barge(K) {
  const B = boatBase(K, 'barge'), { add, V, T } = B, NS = 64, NL = 9, du = 2 * BG.half / NS;
  for (let i = 0; i < NS; i++) {
    const u = (i + 0.5) * du - BG.half, R = bgRail(u), h = (R + 0.2) / NL, b = bgHalf(u, 0.4), y0 = Math.abs(u) > 1.86 ? R - 0.09 : BG.floor - 0.05;
    for (let l = 0; l < NL; l++) { const y = -0.2 + l * h, j = hash(i * 3.1 + l * 7.7), wale = l === 5 || l === 8, t = l < 3 ? pick(TAR, j) : l === 6 ? pick(RED, j) : l === 8 ? pick(OCH, j) : wale ? pick(PLKD, j) : pick(PLK, hash(Math.floor(i / 9 + l * 0.41) * 5.3 + l * 2.9) * 0.7 + 0.3 * j); for (const s of [-1, 1]) add(t, u, s * (bgHalf(u, y + h / 2) + (wale ? 0.02 : 0)), y, du + 0.003, wale ? 0.085 : 0.06, h + 0.003); }
    if (b < 0.3) for (let l = 0; l < NL; l++) add(pick(l < 3 ? TAR : PLKD, hash(i + l * 3)), u, 0, -0.2 + l * h, du + 0.002, bgHalf(u, -0.2 + l * h) * 1.8, l === NL - 1 ? h * 0.4 : h + 0.003);   // solid stem and stern
    for (const s of [-1, 1]) add(pick(PLKD, hash(i + s * 9)), u, s * (bgHalf(u, 0.6) + 0.005), R - 0.012, du + 0.002, 0.115, 0.035);   // rail
    for (let j = 0; j < 7; j++) add(pick(PLK, hash(Math.floor(i / 12 + j * 0.6) * 7 + j) * 0.75 + 0.25 * hash(i * j)), u, (j - 3) * b * 2 / 7, y0, du + 0.001, b * 2 / 7 - 0.004, 0.05);   // deck
  }
  for (const { p, side } of oarList.barge) { const v = side * (bgHalf(p[0], p[2]) + 0.034); add(GOLD[1], p[0], v, p[2] - 0.065, 0.15, 0.03, 0.13); add('#231a17', p[0], v + side * 0.008, p[2] - 0.045, 0.105, 0.03, 0.09); }   // oar ports
  for (const [u] of Object.values(BG.seats)) for (let j = 0; j < 11; j++) { const w = bgHalf(u, 0.45) * 1.84 / 11, v = (j - 5) * w; add(PLKD[j % 3], u, v, BG.floor, 0.17, w, 0.05); add(pick(LINEN, hash(j * 3 + u) * 0.9), u, v, BG.floor + 0.05, 0.22, w - 0.006, 0.034); }   // rowing benches, pale, so they read against the deck
  // tall bow post with a scroll, curled stern
  const post = (pts, w0, w1, tone) => pts.forEach(([u, y], i) => { const w = lerp(w0, w1, i / (pts.length - 1)); add(tone(i), u, 0, y, w * 1.15, w, 0.09); });
  post(Array.from({ length: 20 }, (_, i) => [BG.half - 0.1 + 0.26 * Math.sin(i / 19 * 2.5), lerp(0.1, 1.56, i / 19)]), 0.2, 0.12, (i) => (i % 6 === 4 ? OCH[0] : i > 13 ? RED[i % 3] : pick(PLKD, hash(i)))); for (const [u, y, w] of [[2.28, 1.64, 0.2], [2.2, 1.7, 0.16], [2.13, 1.63, 0.12]]) add(GOLD[0], u, 0, y, w, 0.13, 0.1);
  const st = Array.from({ length: 18 }, (_, i) => { const k = i / 17; return [-BG.half + 0.08 - 0.2 * Math.sin(k * 1.9) + 0.68 * Math.max(0, k - 0.55) ** 1.2, lerp(0.2, 1.32, k)]; }); post(st, 0.18, 0.1, (i) => (i % 6 === 4 ? OCH[0] : pick(PLKD, hash(i * 2)))); add(GOLD[0], st[17][0] + 0.07, 0, 1.36, 0.16, 0.12, 0.09);
  // steering oar, jars on the stern deck
  for (let i = 0; i < 9; i++) add(pick(PLK, hash(i * 5)), -1.95 - i * 0.045, 0.6, 0.95 - i * 0.12, 0.05, 0.045, 0.125); add(PLKD[0], -2.36, 0.6, -0.16, 0.16, 0.04, 0.34);
  for (const [u, v, c] of [[-1.72, -0.22, '#b5613c'], [-1.86, 0.1, '#a85634'], [-1.64, 0.26, '#bd6b44']]) for (const [y, w, h] of [[0, 0.11, 0.04], [0.04, 0.17, 0.11], [0.15, 0.12, 0.04], [0.19, 0.07, 0.05]]) add(c, u, v, BG.floor + y, w, w, h);
  // mast behind the crew, braced yard with the square sail furled on it, stays and shrouds
  const MU = -1.4; for (let i = 0; i < 18; i++) add(pick(i % 6 === 5 ? LINEN : PLK, hash(i * 1.9)), MU, 0, 0.34 + i * 0.118, 0.085 - 0.0015 * i, 0.085 - 0.0015 * i, 0.12); add(GOLD[0], MU, 0, 2.46, 0.07, 0.07, 0.07);
  const yard = new T.Group(), Y = vox(T, yard), N = 22; yard.position.set(0, 2.12, MU + 0.06); yard.rotation.y = 0.75; B.hull.add(yard);
  for (let i = 0; i < N; i++) {
    const x = (i - (N - 1) / 2) * 0.085, e = Math.abs(x) / 0.95, tie = i % 4 === 1, r = 0.15 * (1 - 0.45 * e * e) * (tie ? 0.78 : 0.94 + 0.12 * hash(i)); Y.add(pick(PLKD, hash(i)), x, 0.06, 0, 0.087, 0.05, 0.05);
    if (e < 0.93) { Y.add(tie ? CORD[0] : pick(LINEN, hash(i * 2.3)), x, 0.06 - r, 0.01, 0.087, r, r * 1.05); Y.add(tie ? CORD[1] : pick(LINEN, hash(i * 4.3) * 0.9), x, 0.045 - r * 0.8, 0.02 + r * 0.45, 0.087, r * 0.62, r * 0.4); }
  }
  Y.done();
  const line = (a, b, n) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; add(LINEN[3], lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.abs(b[0] - a[0]) / n + 0.012, 0.014, Math.abs(b[2] - a[2]) / n + 0.014); } };
  line([MU, 0, 2.4], [2.2, 0, 1.5], 60); line([MU, 0, 2.4], [-2.2, 0, 1.2], 24); for (const s of [-1, 1]) line([MU, 0, 2.3], [MU - 0.2, s * 0.6, 0.62], 26);
  V.done(); return { obj: B.root, hull: B.hull, set: B.set };
}

// ---- water effects: world space, pure functions of f. `at` = f => boat state (called for past frames too: it must accept f < 0)
const worldFx = (K, n, color = FOAM) => { const g = new K.T.Group(); g.position.y = WATER; K.stage.add(g); return specks(K.T, g, n, color); };
const endOf = (b, u) => { const p = onBoat({ ...b, roll: 0, bob: 0 }, u); return [p[0], p[2]]; };
/** Ring of foam and flying drops thrown by a spinning boat. set({ f, at, amt, half, tint }): strength follows how fast the bow really swings, so a steady boat makes none */
export function sprayRing(K) {
  const W = worldFx(K, 900), D = worldFx(K, 420, FOAM2);
  return { set({ f, at, amt = 1, half = SK.half, tint = '#ffffff' }) {
    W.tint(tint); D.tint(tint); W.begin(); D.begin();
    for (let j = 0; j < 22; j++) {
      const t = Math.floor(f) - j, age = f - t, k = age / 22, b = at(t), c = at(t - 1), w = clamp(Math.abs(b.heading - c.heading) / 9) * amt; if (w < 0.06 || k > 1) continue;
      for (const e of [1, -1]) {
        const p = endOf(b, e * half * 0.97), q = endOf(c, e * half * 0.97), vx = p[0] - q[0], vz = p[1] - q[1], vl = Math.hypot(vx, vz) || 1, ox = (p[0] - b.x) / half, oz = (p[1] - b.z) / half, yaw = Math.atan2(vx, vz);
        for (let i = 0; i < 4; i++) { const s = t * 7 + i * 3 + e, r = 0.02 + 0.016 * age + 0.1 * hash(s); W.put(p[0] - vx * (i / 4) + ox * r, 0.01, p[1] - vz * (i / 4) + oz * r, (0.05 + 0.05 * hash(s + 1)) * w * (1 - k), 0.014, (vl / 4 + 0.05) * (1 - k * 0.7), yaw + (i - 1.5) * 0.06); }   // the ring on the water
        for (let i = 0; i < 5; i++) { const s = t * 13 + i * 5 + e * 2, T1 = age / 30, y = 0.05 + (1 + 1.1 * hash(s)) * Math.sqrt(w) * T1 - 6.1 * T1 * T1; if (y < 0) continue; const out = (0.35 + 1.1 * hash(s + 2)) * w, fw = 1.6 * hash(s + 3) * w, z = (0.028 + 0.035 * hash(s + 4)) * (1 - 0.5 * k); (i % 2 ? W : D).put(p[0] + (ox * out + vx / vl * fw) * T1, y, p[1] + (oz * out + vz / vl * fw) * T1, z, z, z, s); }   // drops
      }
    }
    W.end(); D.end(); return this;
  } };
}
/** V-shaped wake with a churned middle. set({ f, at, amt, kind 'skiff' | 'barge', len frames, tint }) */
export function wake(K) {
  const W = worldFx(K, 420);
  return { set({ f, at, amt = 1, kind = 'skiff', len = 46, tint = '#ffffff' }) {
    const big = kind === 'barge' ? 1.6 : 1, half = kind === 'barge' ? BG.half : SK.half; W.tint(tint); W.begin();
    for (let j = 0; j < len; j += 2) {
      const t = 2 * Math.floor(f / 2) - j, age = f - t, b = at(t), c = at(t - 1), w = clamp(Math.hypot(b.x - c.x, b.z - c.z) / 0.03) * amt, k = age / len; if (w < 0.05 || k > 1) continue;
      const p = endOf(b, -half * 0.9), a = b.heading * D2R, rx = -Math.cos(a), rz = Math.sin(a);
      for (const s of [-1, 1]) { const o = (0.1 + 0.014 * age) * big * s; W.put(p[0] + rx * o, 0.009, p[1] + rz * o, 0.05 * big * w * (1 - k), 0.012, 0.15 * (1 - 0.5 * k), a + s * 0.38); W.put(p[0] + rx * o * 0.55, 0.009, p[1] + rz * o * 0.55, 0.03 * big * w * (1 - k), 0.01, 0.09 * (1 - 0.5 * k), a + s * 0.2); }
      for (let i = 0; i < 2; i++) { const r = hash(t * 3.3 + i), o = (r - 0.5) * 0.2 * big; W.put(p[0] + rx * o, 0.01, p[1] + rz * o, 0.06 * big * w * (1 - k) ** 2 * r, 0.014, 0.07 * (1 - k), a + r); }
    }
    W.end(); return this;
  } };
}
/** Foam pushed up by a moving bow, for a close shot (the boats' own set() already draws a small one through `way`). set({ f, boat, kind, amt, tint }) */
export function bowFoam(K) {
  const W = worldFx(K, 120);
  return { set({ f, boat, kind = 'skiff', amt = 1, tint = '#ffffff' }) {
    const half = kind === 'barge' ? BG.half : SK.half, big = kind === 'barge' ? 1.5 : 1, flat = { ...boat, bob: 0, roll: 0 }; W.tint(tint); W.begin();
    for (let i = 0; i < 60; i++) { const age = frac(f * 0.05 + hash(i * 3.1)), s = i % 2 ? 1 : -1, p = onBoat(flat, half * 0.96 - 0.5 * big * age, s * (0.03 + 0.34 * age * (0.5 + hash(i))) * big), z = (0.03 + 0.04 * hash(i * 7)) * (1 - age) * amt * big; W.put(p[0], Math.max(0.01, 0.16 * hash(i * 5) * Math.sin(Math.PI * Math.min(1, age * 1.6)) * amt * big), p[2], z, z * 0.7, z * 1.3, boat.heading * D2R + s * 0.4); }
    W.end(); return this;
  } };
}
/** Rings spreading from a point (a still boat, the frog, a hand in the water). set({ f, x, z, r, n, period, start (first frame), once, tint }) */
export function ripples(K) {
  const W = worldFx(K, 260, FOAM2);
  return { set({ f, x = 0, z = 0, r = 0.8, r0 = 0.06, n = 3, period = 60, start = -6000, once = false, tint = '#ffffff' }) {
    W.tint(tint); W.begin(); for (let i = 0; i < n; i++) { const t = (f - start) / period - i / n; if (t < 0 || (once && t > 1)) continue; const k = frac(t); ring(W, x, z, lerp(r0, r, 1 - (1 - k) ** 1.6), k, i * 5, Math.round(12 + 16 * r), 0.032); }
    W.end(); return this;
  } };
}
