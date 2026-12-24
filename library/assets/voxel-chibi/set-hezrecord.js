// @reel win-no-ending
// set-hezrecord.js: the Assyrian king's record room at night (spot hezRecord, room hezRecord, 2026-12-19, win-no-ending). Proof: reels/_set_hezrecord_proof.
//   One long cutaway hall: on the left the record wall (squares of fired clay, every one framed and full of the king's wins, ONE bare), on the right the long table with a lapis cloth
//   in front of a dark red hanging. Torches on the frame bars, blue glazed band with gold rosettes at knee height, red runner on a stone floor. Props: props-hezrecord.mjs.
// HOW TO USE
//   export const SET = 'fjallbacka', SPOT = 'hezRecord', mood = (f) => recordMood({ A: f < 12 ? 0 : 1 });
//   import { RECORD, recordMood } from '../../../library/assets/voxel-chibi/set-hezrecord.js';     cam = () => RECORD.cams.hook    or orbit(RECORD.cams.hook.at, { ...RECORD.cams.hook, az: 8 })
//   mood keys (spread them on after moodMix, it drops them):
//     A      1 (default) = the finished picture sits in slot A; 0 = damp dark clay in its frame, waiting for the stamp (then slotPress() draws the picture and the dust)
//     blank  0..1 light on the bare square (default 0.6; 1 = the moment he looks at it)
//     glow   0..1 and glowX (stage x): a warm light that runs along the pictures (s03: glowX = the king's x)
//     torch  0..1 fire level (default 1)
//     open   [[col, row], ...] slots that show only their damp ground (a slotPress() draws the picture there)
//     fill   { t, c, r } the wins fill the wall: before t 0 every picture is flat and dim, then they spring out of the clay ring by ring round slot (c, r), about 26 f for the whole wall. Absent = finished wall
//   2026-12-20 (HOOK): the wall is calm on purpose. Every slot carries ONE flat picture from wallBoxes() (13 x 13 big cells: the king and one thing he took); the bare square has a heavy dark frame and is the
//   brightest calm thing in the room. artBoxes() (26 x 26, finer) is only for things seen close, such as the easel tablet.
//   Order of things on the wall (rows count up from the bare one): blank = slot(0, 0), A = slot(0, 1) right above it. Pictures stand out 0.05 at most from wallZ, torches 0.25 (they hang at y 1.5+).
// Numbers are tuned for the king of reels/win-no-ending/perf/_cast.mjs (size 1.2, crown top 1.27, half width 0.33). At cams.hook, king at RECORD.king, yaw 0, arm R { a: 118, b: 34 } the hand is
//   left of the bare square and clear of his hair; the stamp prop reaches slot A from there.
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake. Everything that moves is closed form in t.
/** a camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
export const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * Math.PI / 180), at[1] + h, at[2] + dist * Math.cos(az * Math.PI / 180)], look: [at[0], at[1] + lookH, at[2]] });
export const GROUND = -0.8;
const G = GROUND;
const SL = 0.52, PITCH = 0.585;
/** Stage-local chibi metres, camera az 0 looks at the record wall (-z). Wall face z wallZ. Picture slots are squares of side slotS: col 0 = x 0.42, col -1 one pitch to the left..., row 0 = centre y G + 0.80, row 1 above it.
 *  blank = slot(0, 0) is the bare square. A = slot(0, 1) is the picture he stamps on frame 0. king = his standing point for both. strut = where he walks in s03.
 *  Table: cities run from city0 to cityEnd, just short of Jerusalem; tableKing = beside the cage (s16, s17), loom = right behind Jerusalem (end of s05), flick = behind the first city.
 *  hover = seal point (stamp at:) where it hangs over the top edge of the bare square and leaves the square in view (s04, s20). latch = the ring on the cage door (aim RH.reach at it). tiny = standing point on clay Jerusalem's front wall, for an actor of size tinySize. */
export const RECORD = {
  wallZ: -1.0, slotS: SL, pitch: PITCH, cols: [-8, 1], rows: [0, 4],
  slot: (c, r) => [0.42 + c * PITCH, G + 0.8 + r * PITCH, -1.0], blank: [0.42, G + 0.8, -1.0], A: [0.42, G + 0.8 + PITCH, -1.0],
  king: [-0.27, G, -0.55], strut: [[-3.6, G, -0.45], [-1.2, G, -0.45]],
  hover: [0.4, G + 1.25, -1.0],
  table: { x: [2.7, 6.9], z: [-0.42, 0.42], top: G + 0.42 }, jerusalem: [6.0, G + 0.42, 0.02], city0: [2.95, G + 0.42, 0.06], cityEnd: [5.55, G + 0.42, 0.1], tableKing: [5.3, G, -0.72], loom: [6.02, G, -0.72], flick: [2.86, G, -0.72],
  cage: [6.0, G + 0.42, 0.02], latch: [5.67, G + 0.42 + 0.17, 0.26], easel: [6.47, G + 0.42, -0.12], tiny: [6.0, G + 0.42 + 0.14, 0.175], tinySize: 0.26, plate46: [5.5, G + 0.42, -0.28],
  cams: {
    hook: cam0([0.06, G, -0.5], 5, 3.4, 0.85, 0.66, 40), proud: cam0([-0.09, G, -0.55], -12, 2.75, 0.5, 0.8, 38), wall: cam0([-2.2, G, -0.6], 10, 6.4, 1.3, 1.1, 44), blank: cam0([0.02, G, -0.55], 12, 3.2, 0.62, 0.74, 40),
    domino0: cam0([3.14, G + 0.42, 0], 32, 2.35, 1.0, 0.24, 40), domino1: cam0([5.8, G + 0.42, 0], 0, 2.8, 0.75, 0.22, 40), cage: cam0([5.71, G + 0.42, -0.1], -3, 3.45, 0.62, 0.3, 40), door: cam0([5.86, G + 0.42, -0.1], 2, 3.95, 0.5, 0.26, 40),
  },
};
export const HEZRECORD_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'hezRecord' };
export const HEZRECORD_MOODS = {
  hezRecord: { gain: '#fff0dc', lift: '#080402', sat: 1.02, exposure: 1.0, vig: 0.28, hour: 23.5, fjGain: '#fff0dc', fjExposure: 1.12, card: [1.0, 0.93, 0.83], fog: '#1a0d08', key: 0, torch: 1, A: 1, blank: 0.6, glow: 0, glowX: 0 },
};
/** the room's mood with its keys set: recordMood({ A: 0, blank: 1 }) */
/** the plain clay ground of slot (c, r): 5 x 5 tiles [x, yBottom, zCentre, w, h, d, '#hex'] round [0, 0] */
export const slotGround = (cx, r, tones = [CLAY.g0, CLAY.g1, CLAY.g2]) => { const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, n = 5, u = SL / n, o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o.push([-SL / 2 + (i + 0.5) * u, -SL / 2 + j * u, -0.03, u, u, 0.06 + 0.004 * h(i * 3 + j * 7 + cx * 5 + r), tones[Math.floor(h(i * 1.9 + j * 3.7 + cx * 2.3 + r * 5.1) * 3) % 3]]); return o; };
export const recordMood = (o = {}) => ({ ...HEZRECORD_MOODS.hezRecord, ...o });

// ---- the clay pictures: N x N cells painted as [tone, level], merged into boxes. Shared with props-hezrecord.mjs (slotPress, easelTablet)
export const ART_N = 26, ART_E = 0.24;                                             // ART_E = emissive share, so a pressed picture matches the wall
export const CLAY = { g0: '#6f3a24', g1: '#673521', g2: '#784129', sh: '#3a1c12', crown: '#c48c34', crown2: '#965f20', skin: '#c99468', ink: '#2c140c', beard: '#4a2617', beard2: '#683a24', robe: '#a0502f', robe2: '#c6944c', stone: '#b98a60', stone2: '#9c6c48', stone3: '#cca274', wood: '#8a5430', leaf: '#8f7a42', leaf2: '#6f5f34', gold: '#d2a044' };
export const ART_NAMES = ['tower', 'cart', 'palms', 'towers', 'bust', 'loot', 'city', 'gate'];
/** boxes [x, yBottom, zCentre, w, h, d, '#hex'] of one picture (index or name), centred on [0, 0], standing out of z 0 toward +z. side = edge length (m); cols [a, b) keeps only those columns */
export function artBoxes(art = 0, { side = SL, mirror = false, cols = [0, ART_N] } = {}) {
  const N = ART_N, u = side / N, C = CLAY, T = Array.from({ length: N }, () => Array(N).fill(null));
  const r = (x, y, w, h, t, l = 1) => { for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) if (i >= 0 && j >= 0 && i < N && j < N) T[j][i] = [t, l]; };
  /** the king: 14 x 24 cells at s 1, tall flat crown, square beard. arm 'up' | 'out' | 'hip' */
  const king = (x, y = 0, s = 1, arm = 'out') => { const q = (a, b, w, h, t, l) => r(x + a * s, y + b * s, w * s, h * s, t, l);
    q(4, 0, 2, 2, C.ink, 1); q(8, 0, 2, 2, C.ink, 1); q(3, 2, 8, 6, C.robe, 1); for (const b of [2, 4, 6]) q(3, b, 8, 1, C.robe2, 2);
    q(1, 4, 2, 4, C.skin, 1); if (arm === 'up') { q(11, 8, 2, 2, C.skin, 2); q(12, 9, 2, 5, C.skin, 2); } else if (arm === 'out') q(11, 7, 3, 2, C.skin, 2); else q(11, 4, 2, 4, C.skin, 1);
    q(2, 10, 2, 7, C.beard, 1); q(10, 10, 2, 7, C.beard, 1); q(4, 13, 6, 4, C.skin, 2); q(3, 8, 8, 5, C.beard, 2); for (const b of [9, 11]) q(3, b, 8, 1, C.beard2, 2);
    q(5, 14, 1, 2, C.ink, 2); q(8, 14, 1, 2, C.ink, 2); q(3, 17, 8, 1, C.crown, 2); q(4, 18, 6, 2, C.crown2, 2); q(5, 18, 1, 1, C.gold, 2); q(8, 19, 1, 1, C.gold, 2); q(3, 20, 8, 1, C.crown, 2); q(3, 21, 8, 2, C.gold, 2); for (const a of [4, 6, 9]) q(a, 21, 1, 1, C.crown2, 2); };
  /** a tower going over toward dir: every course shifted more than the one below */
  const fall = (x, dir, n = 11, w = 6, k = 0.75) => { r(x, 0, w, 2, C.stone2, 1); for (let j = 2; j < n; j++) r(x + dir * (j - 1) * k, j, w, 1, j % 3 ? C.stone : C.stone2, 2); const t = x + dir * (n - 1) * k; for (const a of [0, 2, 4]) r(t + a * w / 6, n, Math.max(1, w / 6), 1, C.stone3, 2); r(t + (dir > 0 ? w - 1 : -1), n - 4, 2, 2, C.stone3, 2); r(x + w / 2 + dir * 0.5, 4, 1, 2, C.ink, 2); };
  const palm = (x, h = 15) => { for (let j = 0; j < h; j++) r(x, j, 2, 1, j % 2 ? C.wood : C.stone2, 1); for (const [a, b, w] of [[-3, h + 1, 3], [2, h + 1, 3], [-3, h - 1, 2], [3, h - 1, 2], [-2, h + 3, 3], [1, h + 3, 3], [0, h, 2], [0, h + 4, 2]]) r(x + a, b, w, b === h ? 4 : 1.5, a % 2 ? C.leaf : C.leaf2, 2); r(x - 1, h - 2, 1, 2, C.gold, 2); r(x + 2, h - 2, 1, 2, C.gold, 2); };
  const wheel = (x, y) => { r(x + 1, y, 3, 5, C.wood, 2); r(x, y + 1, 5, 3, C.wood, 2); r(x + 1, y, 3, 1, C.stone3, 2); r(x + 1, y + 4, 3, 1, C.stone3, 2); r(x, y + 1, 1, 3, C.stone3, 2); r(x + 4, y + 1, 1, 3, C.stone3, 2); r(x + 2, y + 2, 1, 1, C.gold, 2); };
  const jar = (x, y, t = C.gold) => { r(x, y, 3, 3, t, 2); r(x + 1, y + 3, 1, 1, C.crown2, 2); r(x, y + 4, 3, 1, t, 2); };
  const A = ART_NAMES, name = A[typeof art === 'string' ? Math.max(0, A.indexOf(art)) : ((art % A.length) + A.length) % A.length];
  if (name === 'tower') { fall(14, 1, 12, 6, 0.62); king(0, 1, 1, 'out'); for (const [x, y] of [[22, 2], [24, 5], [23, 17], [20, 19], [24, 1]]) r(x, y, 2, 1, C.stone3, 1); r(14, 22, 10, 1, C.stone2, 1); }
  if (name === 'cart') { king(0, 1, 1, 'out'); r(13, 6, 12, 2, C.wood, 2); r(13, 8, 1, 2, C.wood, 2); r(25, 8, 1, 2, C.wood, 2); jar(14, 8); jar(18, 8, C.stone3); jar(22, 8); jar(16, 13, C.stone); jar(20, 13); wheel(14, 1); wheel(20, 1); }
  if (name === 'palms') { palm(2, 14); palm(22, 14); king(6, 1, 1, 'hip'); }
  if (name === 'towers') { fall(1, -1, 9, 5, 0.4); fall(20, 1, 9, 5, 0.4); for (const [x, y] of [[1, 14], [23, 15], [3, 17], [21, 18]]) r(x, y, 2, 1, C.stone3, 1); king(6, 1, 1, 'hip'); }
  if (name === 'bust') { king(-1, -18, 1.95, 'hip'); for (const y of [4, 12, 20]) { r(0, y, 2, 2, C.gold, 1); r(24, y, 2, 2, C.gold, 1); } }
  if (name === 'loot') { king(0, 1, 1, 'up'); for (let j = 0; j < 8; j++) r(13 + j * 0.7, 1 + j, 12 - j * 1.5, 1, j % 2 ? C.gold : C.crown, j % 2 ? 2 : 1); jar(14, 14, C.stone3); jar(21, 10, C.stone); r(20, 20, 4, 4, C.gold, 1); r(21, 21, 2, 2, C.crown2, 1); }
  if (name === 'city') { king(0, 1, 1, 'up'); r(12, 15, 12, 5, C.stone, 2); for (const a of [12, 16, 20, 23]) r(a, 20, 1.6, 2, C.stone3, 2); r(17, 15, 2, 3, C.ink, 2); r(14, 1, 11, 4, C.stone2, 1); for (const a of [14, 17, 20, 23]) r(a, 5, 2, 1, C.stone, 1); }
  if (name === 'gate') { king(0, 1, 1, 'out'); r(14, 1, 4, 11, C.stone, 2); r(22, 1, 4, 7, C.stone, 2); r(14, 12, 1, 1, C.stone3, 2); r(16, 12, 2, 1, C.stone3, 2); r(18, 1, 4, 2, C.stone2, 1); r(19, 3, 2, 1, C.stone3, 1); for (const j of [3, 6, 9]) r(14, j, 4, 1, C.stone2, 2); r(22, 4, 4, 1, C.stone2, 2); r(19, 17, 5, 5, C.gold, 1); r(20, 16, 3, 7, C.gold, 1); r(18, 18, 7, 3, C.gold, 1); }
  const out = [], zOf = [0.006, 0.026, 0.044], cell = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? null : T[j][i]), X = (i, w) => ((mirror ? N - i - w : i) + w / 2 - N / 2) * u;
  const push = (i, j, w, h, t, d) => { const a = Math.max(i, cols[0]), b = Math.min(i + w, cols[1]); if (b > a) out.push([X(a, b - a), (j - N / 2) * u, d / 2, (b - a) * u, h * u, d, t]); };
  const used = Array.from({ length: N }, () => Array(N).fill(false));              // widest run in a row first, then grown upward while it stays the same
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = T[j][i]; if (!c || used[j][i]) continue; let w = 1, h = 1; const same = (a, b) => cell(a, b) && !used[b][a] && cell(a, b)[0] === c[0] && cell(a, b)[1] === c[1]; while (same(i + w, j)) w++;
    const row = (b) => { for (let a = i; a < i + w; a++) if (!same(a, b)) return false; return true; }; while (j + h < N && row(j + h)) h++; for (let b = j; b < j + h; b++) for (let a = i; a < i + w; a++) used[b][a] = true; push(i, j, w, h, c[0], zOf[c[1]]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!T[j][i] && (cell(i, j + 1)?.[1] || cell(i + (mirror ? 1 : -1), j + 1)?.[1])) push(i, j, 1, 1, C.sh, 0.007);   // the shadow a raised edge drops on the clay under it
  return out;
}

/** the pictures on the wall: 13 x 13 big cells, the king (always the same, always the biggest) and ONE thing beside him. Boxes as artBoxes(). fresh = just pressed, a little lighter */
export const WALL_ART = ['tower', 'wheel', 'palm', 'gate', 'jar', 'keep'];
const WT = { g: ['#4f2a1b', '#4b2819', '#522c1d'], robe: '#7d4529', beard: '#42200f', skin: '#8f5c3a', crown: '#946026', ink: '#331708', thing: '#774227' }, WF = { g: ['#5a3020', '#562d1d', '#5e3322'], robe: '#a3592f', beard: '#4a2412', skin: '#b87a4c', crown: '#c08430', ink: '#331708', thing: '#b07a4c' };
export const wallGround = (fresh = false) => { const u = SL / 2, t = (fresh ? WF : WT).g; return [[-u / 2, -u, -0.03, u, u, 0.06, t[0]], [u / 2, -u, -0.03, u, u, 0.06, t[1]], [-u / 2, 0, -0.03, u, u, 0.06, t[2]], [u / 2, 0, -0.03, u, u, 0.06, t[0]]]; };
export function wallBoxes(art = 0, { fresh = false, side = SL } = {}) {
  const C = fresh ? WF : WT, n = 13, u = side / n, o = [], r = (x, y, w, h, t, d = 0.026) => o.push([(x + w / 2 - n / 2) * u, (y - n / 2) * u, d / 2, w * u, h * u, d, C[t]]), A = WALL_ART, name = typeof art === 'string' ? art : A[((art % A.length) + A.length) % A.length];
  r(1, 0.5, 5, 3.5, 'robe'); r(1, 4, 5, 3, 'beard', 0.034); r(1, 7, 5, 2, 'skin'); r(2, 7.5, 0.8, 1, 'ink', 0.029); r(4.2, 7.5, 0.8, 1, 'ink', 0.029); r(1, 9, 5, 3, 'crown', 0.034);
  if (name === 'tower') { r(7.2, 0.5, 3, 2.2, 'thing'); r(7.9, 2.7, 3, 2.2, 'thing'); r(8.8, 4.9, 3, 2.2, 'thing'); r(8.8, 7.1, 0.9, 0.9, 'thing'); r(10.9, 7.1, 0.9, 0.9, 'thing'); }
  if (name === 'wheel') { r(8, 0.5, 3, 1, 'thing'); r(8, 4.5, 3, 1, 'thing'); r(7, 1.5, 1, 3, 'thing'); r(11, 1.5, 1, 3, 'thing'); r(9, 2.5, 1, 1, 'thing'); }
  if (name === 'palm') { r(9, 0.5, 1, 5.5, 'thing'); r(7.5, 6, 4, 1, 'thing'); r(8.5, 7, 2, 1, 'thing'); r(7, 5, 1, 1, 'thing'); r(11, 5, 1, 1, 'thing'); }
  if (name === 'gate') { r(7.2, 0.5, 1.2, 5, 'thing'); r(10.6, 0.5, 1.2, 5, 'thing'); r(7.2, 5.5, 4.6, 1.2, 'thing'); }
  if (name === 'jar') { r(8, 0.5, 3, 1, 'thing'); r(7.3, 1.5, 4.4, 2.5, 'thing'); r(8, 4, 3, 1, 'thing'); r(8.6, 5, 1.8, 1, 'thing'); }
  if (name === 'keep') { r(7.2, 0.5, 4.6, 4, 'thing'); for (const x of [7.2, 9, 10.8]) r(x, 4.5, 1, 1.2, 'thing'); }
  return o;
}

export function hezrecordSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v)), pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  /** block kit (set-council.js): boxes batched into one InstancedMesh per tone. add(x, yBottom, z, w, h, d, hex, ry), heights above ground */
  function blockKit(grp, E0) {
    const by = new Map();
    const add = (x, y, z, w, h, d, c, ry = 0) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x, y, z, w, h, d, ry]); };
    const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.3, bh = 0.2, t = 0.2, jit = 0.025, seed = 0 } = {}) => { let r = 0;
      for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = (r % 2) * bw / 2, hgt = Math.min(bh, y1 - y);
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { const s0 = Math.max(a, a0), s1 = Math.min(a + bw, a1); if (s1 - s0 < 0.02) continue;
          const ac = (s0 + s1) / 2, dp = jit * 2 * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5), c = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
          if (n === 'z') add(ac, y, p + dp / 2, s1 - s0, hgt, t + Math.abs(dp), c); else add(p + dp / 2, y, ac, t + Math.abs(dp), hgt, s1 - s0, c); } } };
    const floor = (x0, x1, z0, z1, tones, { bs = 0.45, y = 0, hj = 0.01, seed = 0, gap = 0.014 } = {}) => { let r = 0;
      for (let z = z0; z < z1 - 1e-6; z += bs, r++) { const off = (r % 2) * bs * 0.6, d = Math.min(bs, z1 - z);
        for (let x = x0 - off; x < x1 - 1e-6; x += bs * 1.2) { const s0 = Math.max(x, x0), s1 = Math.min(x + bs * 1.2, x1); if (s1 - s0 < 0.03) continue;
          add((s0 + s1) / 2, y - 0.1, z + d / 2, s1 - s0 - gap, 0.1 + hj * (hh(x * 5.1 + r * 3.3 + seed) - 1), d - gap, pick(tones, hh(x * 2.3 + r * 7.1 + seed))); } } };
    const done = () => { const geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
      for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0 });
        const im = new THREE.InstancedMesh(geo, m, L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        L.forEach(([x, y, z, w, h, d, ry], i) => im.setMatrixAt(i, M.compose(p.set(x, G + y + h / 2, z), q.setFromAxisAngle(UP, ry), s.set(w, h, d)))); im.instanceMatrix.needsUpdate = true; grp.add(im); } };
    return { add, wall, floor, done };
  }

  function makeHezRecord(grp) {
    const { canvasTex, lam, light } = tools(grp), R = RECORD, WZ = R.wallZ, K = blockKit(grp, ART_E), X0 = -5.1, X1 = 8.5, F = 8, H = 4.3, Y0 = 0.8, P = PITCH, HS = SL / 2, XM = (X0 + X1) / 2;
    const STONE = ['#7a5038', '#6e4630', '#865a40', '#633e2a'], FRAME = ['#8a5434', '#855032', '#8f5837', '#804c2f'], BAR = '#6b3c25', BLUE = ['#234f8c', '#1d4379', '#2b5c9e', '#1a3b6c'], GOLD = '#e0a63c', CREAM = '#a98e60', FLOOR = ['#8a6248', '#7d573f', '#966c50', '#714d37'], RED = ['#8e2a20', '#7e231b', '#9a3226'], WINE = ['#6a1e1a', '#5c1916', '#782521'], DARK = ['#4a2a1a', '#3f2315', '#553220'], WOOD = ['#6b4126', '#5d371f', '#794b2d'], IRON = '#2a1d18';
    const geo = new THREE.BoxGeometry(1, 1, 1), add = (o, rn = 2) => { o.renderOrder = rn; grp.add(o); return o; };
    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const edgeT = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.6, 0.35], [1, 1]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = (map, color, opacity, additive = true) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const plane = (m, w, h, x, y, z, rx = 0, rn = 1) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.x = rx; o.position.set(x, G + y, z); return add(o, rn); };
    const shadeM = soft(edgeT, '#0c0503', 0.7, false), blobM = soft(gradT, '#0c0503', 0.8, false), blob = (x, z, w, d, y = 0.014) => plane(blobM, w, d, x, y, z, -Math.PI / 2);
    const lathe = (prof, color, x, y, z, s = 1) => { const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * s, h * s)), 14), lam(color)); m.position.set(x, G + y, z); m.castShadow = m.receiveShadow = true; grp.add(m); };
    const JAR = [[0, 0], [0.05, 0], [0.09, 0.05], [0.11, 0.14], [0.1, 0.22], [0.06, 0.28], [0.045, 0.31], [0.055, 0.34], [0.05, 0.345]];

    // ---- shell: floor, runner, side walls, ceiling
    K.add(XM, -0.5, 3.4, X1 - X0 + 1, 0.385, 9.6, '#3d2617'); K.floor(X0, X1, WZ - 0.1, F, FLOOR, { bs: 0.44, seed: 3 });
    const z0 = -0.34, cs = 0.062; for (let j = 0; j < 19; j++) for (let i = 0; i < 108; i++) { const e = Math.min(j, 18 - j), d = Math.abs((i % 12) - 6) + Math.abs(j - 9), col = e === 0 ? (i % 2 ? '#b08a58' : WINE[1]) : e === 1 ? WINE[0] : e === 2 ? '#b5822e' : e === 3 ? BLUE[3] : d < 1 ? '#b5822e' : d === 2 ? BLUE[1] : WINE[(i * 3 + j * 5) % 3]; K.add(-5 + i * cs, 0, z0 + j * cs, cs - 0.002, 0.012 + 0.003 * hh(i * 3.1 + j), cs - 0.002, col); }
    for (let j = 0; j < 17; j++) for (let i = 0; i < 82; i++) { const e = Math.min(j, 16 - j, i, 81 - i), d = Math.abs((i % 12) - 6) + Math.abs(j - 8), col = e === 0 ? ((i + j) % 2 ? '#b08a58' : WINE[1]) : e === 1 ? WINE[0] : e === 2 ? '#b5822e' : e === 3 ? BLUE[3] : d < 1 ? '#b5822e' : d === 2 ? BLUE[1] : WINE[(i * 3 + j * 5) % 3]; K.add(2.3 + i * cs, 0, 0.72 + j * cs, cs - 0.002, 0.012 + 0.003 * hh(i * 3.1 + j), cs - 0.002, col); }   // rug in front of the table
    for (const [x, s] of [[X0 - 0.1, 1], [X1 + 0.1, -1]]) { K.wall('x', x, WZ, F, 0, 0.5, DARK, { seed: 4 }); K.wall('x', x, WZ, F, 0.5, H, STONE, { bw: 0.34, bh: 0.2, seed: 8 }); for (let z = WZ + 0.06; z < F; z += 0.12) K.add(x + s * 0.11, 0.5, z, 0.04, 0.14, 0.116, BLUE[Math.floor(hh(z * 9) * 4)]); }
    K.add(XM, H, 3.2, X1 - X0 + 0.6, 0.1, 9.4, DARK[1]); for (let z = -0.4; z < F; z += 0.7) K.add(XM, H - 0.18, z, X1 - X0, 0.18, 0.17, pick(WOOD, hh(z * 3)));

    // ---- back wall: footing, glazed band with rosettes, the grid of frames, cornice
    K.add(XM, -0.5, WZ - 0.2, X1 - X0 + 0.4, H + 0.5, 0.2, DARK[1]); K.wall('z', WZ - 0.06, X0, X1, 0, 0.24, DARK, { bw: 0.36, bh: 0.12, t: 0.16, seed: 2 });
    const band = (y, n) => { const t = 0.22 / 6; K.add(XM, y - 0.03, WZ - 0.02, X1 - X0, 0.03, 0.13, GOLD); K.add(XM, y + n * t, WZ - 0.02, X1 - X0, 0.028, 0.13, GOLD);
      for (let i = 0, x = X0 + t / 2; x < X1; x += t, i++) for (let j = 0; j < n; j++) { const a = (i % 13) - 2.5, b = j - (n - 1) / 2, d = Math.hypot(a, b), ro = d > 2.95 ? null : d < 1 ? GOLD : CREAM; K.add(x, y + j * t, WZ - 0.03, t - 0.003, t - 0.003, 0.1 + (ro ? 0.022 : 0.012 * hh(i * 3.3 + j * 7)), ro ?? pick(BLUE, hh(i * 1.7 + j * 5.1))); } };
    band(0.265, 6); const top = Y0 + 4 * P + HS + 0.035; band(top + 0.04, 7); K.wall('z', WZ - 0.06, X0, X1, top + 0.36, H, STONE, { bw: 0.34, bh: 0.16, seed: 6 });
    for (let x = X0 + 0.2, i = 0; x < X1; x += 0.36, i++) for (const [w, h] of [[0.28, 0.07], [0.18, 0.14], [0.08, 0.21]]) K.add(x, top + 0.36, WZ + 0.03 - w * 0.05, w, h, 0.06, i % 2 ? GOLD : FRAME[1]);   // stepped crenels
    const gA = new THREE.Group(); grp.add(gA); const KA = blockKit(gA, ART_E), WL = [], skip = (cx, r) => cx === 2 || (cx >= 8 && cx <= 10 && r < 3);   // col 2 = pilaster, cols 8..10 rows 0..2 = the hanging
    for (let cx = -8; cx <= 12; cx++) for (let r = 0; r <= 4; r++) { if (skip(cx, r)) continue; const x = 0.42 + cx * P, y = Y0 + r * P, isA = cx === 0 && r === 1;
      // frame: four plain bars in one tone, a dull stud on the corner: an even grid
      for (const s of [-1, 1]) { K.add(x + s * (HS + 0.016), y - HS - 0.032, WZ - 0.02, 0.031, SL + 0.064, 0.13, BAR); K.add(x, y + s * (HS + 0.016) - 0.016, WZ - 0.02, SL, 0.031, 0.126, BAR); }
      if (!(cx === -1 && r === 0) && !(cx === 0 && r === 0)) K.add(x + HS + 0.0325, y + HS + 0.0325 - 0.018, WZ + 0.02, 0.036, 0.036, 0.066, '#8f6228');
      if (cx === 0 && r === 0) continue;
      for (const [tx, ty, tz, w, h, d, t] of wallGround(isA)) (isA ? KA : K).add(x + tx, y + ty, WZ + tz, w, h, d, t); if (isA) for (const [tx, ty, tz, w, h, d] of wallGround()) K.add(x + tx, y + ty, WZ + tz - 0.006, w, h, d, '#3c1f14');   // damp clay under picture A
      for (const q of wallBoxes(isA ? 0 : 1 + ((((cx * 2 + r * 3) % 5) + 5) % 5), { fresh: isA })) WL.push([cx, r, x, y, ...q]); }
    // all wall pictures in one instanced mesh, so a slot can be empty, dim or spring out (moods open and fill)
    const wm = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: new THREE.Color('#ffffff'), emissiveIntensity: ART_E }); wm.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };
    const WM = new THREE.InstancedMesh(geo, wm, WL.length), wc = WL.map((q) => new THREE.Color(q[10])); WM.castShadow = WM.receiveShadow = true; WM.frustumCulled = false; grp.add(WM); let wKey = null;
    const setWall = (aOn, open, fill) => { const key = JSON.stringify([aOn, open ?? 0, fill ?? 0]); if (key === wKey) return; wKey = key; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
      WL.forEach(([cx, r, x, y, bx, by, , w, h, d], i) => { let k = 1, b = 1; if ((cx === 0 && r === 1 && !aOn) || open?.some(([a, e]) => a === cx && e === r)) k = 0;
        else if (fill) { const u = fill.t - Math.hypot(cx - fill.c, r - fill.r) * 4, e = clamp01(u / 7) - 1, bk = 1 + 2.9 * e * e * e + 1.9 * e * e; k = 0.12 + 0.88 * (u > 0 ? bk : 0); b = 0.42 + 0.58 * clamp01(u / 4) + (u > 0 ? 0.9 * Math.exp(-u / 6) : 0); }
        const g = k > 0 ? 0.86 + 0.14 * k : 0.0001; WM.setMatrixAt(i, M.compose(p.set(x + bx * g, G + y + (by + h / 2) * g, WZ + 0.002 + d * k / 2), q, s.set(w * g, h * g, Math.max(0.0001, d * k)))); WM.setColorAt(i, c.copy(wc[i]).multiplyScalar(b)); });
      WM.instanceMatrix.needsUpdate = true; WM.instanceColor.needsUpdate = true; };
    setWall(true);
    // the bare square: one clean pale slab with its own light, in a heavy dark frame, and the wall falls into shadow round it
    const bm = new THREE.MeshLambertMaterial({ color: '#e6c69a', emissive: new THREE.Color('#e6c69a'), emissiveIntensity: 0.4 }), bq = new THREE.Mesh(geo, bm); bq.scale.set(SL, SL, 0.06); bq.position.set(R.blank[0], R.blank[1], WZ - 0.026); bq.receiveShadow = true; grp.add(bq);
    { const i = HS - 0.004, o = HS + 0.085, m = (i + o) / 2, t = o - i, z = WZ + 0.01, D = 0.15; for (const s of [-1, 1]) { K.add(R.blank[0] + s * m, Y0 - o, z, t, 2 * o, D, '#34150c'); K.add(R.blank[0], Y0 + s * m - t / 2, z, 2 * i, t, D, '#34150c'); K.add(R.blank[0] + s * (o + 0.007), Y0 - o - 0.014, z, 0.014, 2 * o + 0.028, D + 0.012, '#a8742c'); K.add(R.blank[0], Y0 + s * (o + 0.007) - 0.007, z, 2 * o, 0.014, D + 0.012, '#a8742c'); } }
    const moatT = canvasTex(256, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.max(Math.abs(i - w / 2 + 0.5), Math.abs(j - h / 2 + 0.5)) / (w / 2), a = d < 0.34 ? 0 : Math.max(0, 1 - Math.hypot(Math.max(0, Math.abs(i - w / 2) / (w / 2) - 0.36), Math.max(0, Math.abs(j - h / 2) / (h / 2) - 0.36)) / 0.6); im.data.set([255, 255, 255, Math.round(255 * a * a)], (j * w + i) * 4); } c.putImageData(im, 0, 0); });
    plane(soft(moatT, '#0c0503', 0.42, false), 1.7, 1.7, R.blank[0], Y0, WZ + 0.05);
    const bGlow = plane(soft(gradT, '#ffd9a0', 0.3), SL - 0.01, SL - 0.01, R.blank[0], Y0, WZ + 0.012);
    // pilaster between the two halves, and the dark red hanging behind the table king
    { const x = 0.42 + 2 * P; for (let y = 0.52, i = 0; y < top; y += 0.1, i++) for (let k = -2; k <= 2; k++) K.add(x + k * 0.1, y, WZ - 0.02, 0.098, 0.098, 0.14 + 0.01 * hh(i * 3 + k), Math.abs(k) === 2 ? FRAME[i % 4] : (i + k + 20) % 6 === 0 ? GOLD : pick(BLUE, hh(i * 2.1 + k * 3.3))); }
    { const a = 0.42 + 8 * P - HS - 0.03, b = 0.42 + 10 * P + HS + 0.03, yb = 0.5, yt = Y0 + 2 * P + HS + 0.03, n = 22, w = (b - a) / n, m = 7, hj = (yt - yb) / m; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * w, d = 0.05 + 0.03 * Math.sin(i * 1.5); for (let j = 0; j < m; j++) K.add(x, yb + j * hj, WZ - 0.02 + d / 2, w, hj, d + 0.04, WINE[(i + (hh(i * 3 + j) < 0.25 ? 1 : 0)) % 3]); for (const [y, h, t] of [[yb, 0.03, GOLD], [yb + 0.05, 0.04, BLUE[2]], [yb + 0.11, 0.015, GOLD], [yt - 0.1, 0.02, GOLD]]) K.add(x, y, WZ - 0.018 + d / 2, w, h, d + 0.05, t); if (i % 2) K.add(x, yb - 0.05, WZ + d / 2, 0.025, 0.05, 0.03, GOLD); } K.add((a + b) / 2, yt - 0.02, WZ + 0.08, b - a + 0.1, 0.05, 0.05, WOOD[1]); }

    // ---- the long table: plank top, lapis cloth with gold edges, turned legs, two small jars at the ends
    { const [a, b] = R.table.x, [zA, zB] = R.table.z, T = 0.42, w = (b - a) / 12; for (let i = 0; i < 12; i++) K.add(a + (i + 0.5) * w, T - 0.065, 0, w - 0.004, 0.05, zB - zA, WOOD[i % 3]); K.add((a + b) / 2, T - 0.13, zB - 0.06, b - a - 0.06, 0.07, 0.03, WOOD[1]);
      for (const x of [a + 0.1, (a + b) / 2, b - 0.1]) for (const z of [zA + 0.08, zB - 0.08]) { K.add(x, 0, z, 0.11, 0.05, 0.11, GOLD); K.add(x, 0.05, z, 0.075, 0.24, 0.075, WOOD[0]); K.add(x, 0.29, z, 0.11, 0.07, 0.11, WOOD[2]); } blob((a + b) / 2, 0.05, b - a + 0.9, 1.5);
      const nx = 72, nz = 15, qx = (b - a) / nx, qz = (zB - zA) / nz; for (let i = 0; i < nx; i++) { const x = a + (i + 0.5) * qx; for (let j = 0; j < nz; j++) { const e = Math.min(j, nz - 1 - j), ee = Math.min(e, i, nx - 1 - i); K.add(x, T - 0.0115, zA + (j + 0.5) * qz, qx, 0.0115, qz, ee === 0 ? GOLD : ee === 1 ? RED[i % 3] : (i % 10) === 5 && e === 2 ? GOLD : BLUE[1 + 2 * ((i + j) % 2)]); }
        const dr = 0.13 + 0.025 * (i % 2); K.add(x, T - dr, zB + 0.006, qx, dr, 0.014, i % 6 === 3 ? GOLD : BLUE[i % 2 ? 1 : 3]); K.add(x, T - dr - 0.018, zB + 0.006, qx * 0.9, 0.02, 0.018, GOLD); } }
    for (const [x, z, s, t] of [[6.8, 0.3, 0.4, '#b8623a']]) lathe(JAR, t, x, 0.42, z, s);
    // ---- floor things: tubs of wet clay, stacks of finished tablets, jars
    const tub = (x, z) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.add(x + 0.15 * Math.sin(a), 0, z + 0.15 * Math.cos(a), 0.12, 0.2, 0.035, WOOD[i % 3], a); K.add(x + 0.156 * Math.sin(a), 0.12, z + 0.156 * Math.cos(a), 0.125, 0.025, 0.035, IRON, a); } K.add(x, 0.04, z, 0.24, 0.12, 0.24, '#5f3220'); for (let i = 0; i < 9; i++) K.add(x + 0.16 * (hh(i * 3) - 0.5), 0.14, z + 0.16 * (hh(i * 5) - 0.5), 0.08, 0.04 + 0.05 * hh(i * 7), 0.08, ['#6e3a25', '#7c432b'][i % 2], i); blob(x, z, 0.6, 0.6); };
    const pile = (x, z, n, ry) => { for (let j = 0; j < n; j++) K.add(x + 0.02 * (hh(j * 3 + x) - 0.5), j * 0.045, z, 0.27, 0.042, 0.22, pick([FRAME[0], FRAME[2], CLAY.g2], hh(j * 5 + x)), ry + 0.15 * (hh(j * 7) - 0.5)); blob(x, z, 0.55, 0.5); };
    tub(0.78, -0.68); pile(-0.95, -0.76, 6, 0.1); pile(-2.7, -0.78, 4, -0.1); pile(1.25, -0.72, 8, 0.1); tub(-4.2, -0.7); pile(2.35, -0.74, 6, 0.1); pile(3.15, 0.72, 3, 0.2); tub(4.05, 0.74); pile(4.75, 0.7, 4, -0.15); pile(5.45, 0.74, 3, 0.1); tub(6.15, 0.74); pile(-1.05, 1.75, 3, 0.35); pile(-1.42, 1.5, 5, -0.2); pile(6.75, 0.7, 5, 0.2);
    for (const [x, z, s, t] of [[-4.75, -0.65, 1.5, '#8e4526'], [1.7, -0.66, 1.3, '#9a4e2c'], [7.6, -0.5, 1.7, '#9a4e2c'], [8.0, 0.1, 1.2, '#8e4526'], [-4.8, 0.6, 1.1, '#9a4e2c'], [-3.0, 1.65, 1.05, '#9a4e2c'], [-2.72, 1.9, 0.75, '#b0623a']]) { lathe(JAR, t, x, 0, z, s); blob(x, z, 0.5 * s, 0.5 * s); }

    // ---- fire: voxel flames in bronze cups on the frame bars (set-council.js flames)
    const FM = ['#ffe08a', '#ffb02c', '#ff7d14', '#e24a10'].map((q) => new THREE.MeshBasicMaterial({ color: q, fog: false })), fires = [];
    const FL = [[0, 0.11, 2, 0, 0, 0.08], [0.05, 0.16, 2, 0, 0, 0.1], [0.13, 0.17, 2, 0.006, 0, 0.1], [0.21, 0.135, 2, -0.004, 0, 0.09], [0.28, 0.1, 2, 0.006, 0, 0.08], [0.34, 0.068, 3, 0.012, 0, 0.08], [0.4, 0.038, 3, 0.014, 0, 0.075], [0.04, 0.1, 1, 0, 0.045, 0.1], [0.1, 0.085, 0, 0.004, 0.055, 0.1], [0.17, 0.062, 1, -0.004, 0.052, 0.1], [0.11, 0.05, 3, 0.088, 0, 0.11], [0.17, 0.045, 3, -0.086, 0.01, 0.12]];   // [height, width, tone, dx, dz, tall]
    const sprM = (q, o) => new THREE.SpriteMaterial({ map: gradT, color: q, opacity: o, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    for (const x of [-3.9675, -2.2125, -0.4575, 1.59, 3.6375, 4.8075, 7.1475]) { const y = 1.5, z = WZ + 0.17, s = 0.8; K.add(x, y - 0.2, WZ + 0.06, 0.07, 0.22, 0.06, IRON); K.add(x, y - 0.12, WZ + 0.11, 0.03, 0.03, 0.12, IRON); for (let j = 0; j < 4; j++) K.add(x, y - 0.26 + j * 0.07, z, 0.04 + 0.006 * j, 0.072, 0.04 + 0.006 * j, WOOD[j % 3]); K.add(x, y, z, 0.12, 0.05, 0.12, GOLD); K.add(x, y + 0.04, z, 0.09, 0.02, 0.09, IRON);
      const sp = add(new THREE.Sprite(sprM('#ffa552', 0.5)), 3); sp.position.set(x, G + y + 0.2, z - 0.02); fires.push({ x, y: y + 0.05, z, s, cubes: FL.map(([, , q]) => { const m = new THREE.Mesh(geo, FM[q]); grp.add(m); return m; }), sp, halo: plane(soft(gradT, '#ff8a3c', 0.4), 2.0, 2.2, x, y + 0.25, WZ + 0.07) }); }
    // contact shade, falloff toward the lens, the running light, dust in the air
    plane(shadeM, X1 - X0, 0.7, XM, 0.02, WZ + 0.38, -Math.PI / 2).scale.y = -1; plane(shadeM, X1 - X0, 1.3, XM, H - 0.65, WZ + 0.09).scale.y = -1; plane(soft(edgeT, '#0c0503', 0.6, false), X1 - X0, 2.4, XM, 0.021, 1.9, -Math.PI / 2);
    const run = plane(soft(gradT, '#ffb45c', 0), 2.2, 3.4, 0, 1.9, WZ + 0.08, 0, 2);
    const NM = 70, motes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffc888', transparent: true, opacity: 0.45, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NM); motes.frustumCulled = false; add(motes, 3);
    K.done(); KA.done();

    const L = { l: light('#ffa860', -3.3, 2.1, 0.5), m: light('#ffac66', -1.3, 2.1, 0.5), a: light('#ffc084', 0.5, 1.5, 0.35), t0: light('#ffb470', 4.3, 1.9, 0.6), t1: light('#ffb470', 6.1, 1.9, 0.7), f0: light('#ffd2a0', -1.2, 1.6, 4.4), f1: light('#ffd2a0', 5.2, 1.6, 4.0) };
    const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    return { frame(k2, n, M, t = 0) {
      const tl = clamp01(M.torch ?? 1), lv = 0.15 + 0.85 * tl, bl = clamp01(M.blank ?? 0.6), gl = clamp01(M.glow ?? 0); gA.visible = (M.A ?? 1) > 0.5; setWall(gA.visible, M.open, M.fill);
      bm.emissiveIntensity = 0.3 + 0.28 * bl; bGlow.material.opacity = 0.34 * bl; run.position.x = M.glowX ?? 0; run.material.opacity = 0.4 * gl; run.visible = gl > 0.01;
      fires.forEach(({ x, y, z, s, cubes, sp, halo }, i) => { const sc = s * (0.5 + 0.5 * tl), fl = 0.9 + 0.1 * Math.sin(t * 9.3 + i * 2.1) * Math.sin(t * 5.7 + i);
        cubes.forEach((m, j) => { const [u, w0, , ux, uz, h0] = FL[j], w = w0 * sc, ox = Math.sin(t * 6.1 + i * 1.7 - u * 14) * u * 0.16, oz = Math.sin(t * 4.9 + i * 2.9 - u * 11) * u * 0.12, g = 1 + 0.12 * Math.sin(t * 8.7 + i * 1.9); m.scale.set(w, h0 * 1.12 * sc * g, w); m.position.set(x + (ox + ux) * sc, G + y + u * sc * g * 0.95, z + (oz + uz) * sc); });
        sp.scale.setScalar(1.1 * s * (0.7 + 0.3 * tl) * fl); sp.material.opacity = 0.4 * lv * fl; halo.material.opacity = 0.36 * lv * fl; });
      const f1 = 0.96 + 0.04 * Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1), f2 = 0.96 + 0.04 * Math.sin(t * 6.3 + 2) * Math.sin(t * 4.1);
      L.l.intensity = 3.2 * k2 * lv * f1; L.m.intensity = 3.0 * k2 * lv * f2; L.a.intensity = 1.8 * k2 * lv * f1; L.t0.intensity = 2.8 * k2 * lv * f2; L.t1.intensity = 2.8 * k2 * lv * f1; L.f0.intensity = L.f1.intensity = 5 * k2 * (0.4 + 0.6 * tl);
      for (let i = 0; i < NM; i++) { v1.set(X0 + (X1 - X0) * hh(i * 3.9) + 0.08 * Math.sin(t * 0.5 + i), G + 0.2 + 2.6 * hh(i * 5.3) + 0.08 * Math.sin(t * 0.37 + i * 2.3), -0.92 + 0.28 * hh(i * 7.7) + 0.05 * Math.sin(t * 0.43 + i)); motes.setMatrixAt(i, M4.compose(v1, q0, v2.setScalar(0.004 + 0.005 * hh(i)))); } motes.instanceMatrix.needsUpdate = true;
    } };
  }
  return { makeHezRecord };
}
