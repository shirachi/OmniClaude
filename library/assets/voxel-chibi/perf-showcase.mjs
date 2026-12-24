// 20 s Scholar showcase (600 f): joy -> three jumps -> shock -> anger -> sadness -> ballerina spin (3 turns) -> dizzy -> playful bow-out.
// Pure function of the frame, no imports: read by node (scholar-bake.mjs, rig3) and by the browser scene (jump height, camera).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
export const N = 600, STAGE = [23.0, -0.8, -5.9];
export const SEG = [[0, 'joy'], [78, 'jumps'], [192, 'shock'], [252, 'angry'], [330, 'sad'], [408, 'hopeful'], [438, 'spin'], [536, 'dizzy'], [572, 'playful']];
export const LABELS = [[0, 'joy'], [78, 'jumping'], [192, 'shock'], [252, 'anger'], [330, 'sadness'], [408, ''], [446, 'ballerina spin'], [536, 'dizzy'], [572, 'playful']];
const JUMPS = [84, 120, 156], SPIN0 = 448, SPIN1 = 530;
function jump(f) {
  for (const j of JUMPS) { const t = f - j; if (t < 0 || t >= 36) continue;
    if (t < 8) { const k = ss(0, 8, t); return { y: 0, sq: 1 - 0.15 * k, air: 0, arm: -0.1 * k }; }
    if (t < 28) { const u = (t - 8) / 20; return { y: 0.6 * 4 * u * (1 - u), sq: 1 + 0.11 * (2 * u - 1) ** 2, air: 1, arm: Math.sin(Math.PI * u) ** 0.4 }; }
    const k = (t - 28) / 8; return { y: 0, sq: 1 - 0.17 * (1 - k) ** 2, air: 0, arm: 0 }; }
  return { y: 0, sq: 1, air: 0, arm: 0 };
}
const hop = (f, f0, len, h) => { const u = (f - f0) / len; return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; };
const spinU = (f) => { const u = clamp((f - SPIN0) / (SPIN1 - SPIN0)); return 0.55 * u * u * (3 - 2 * u) + 0.45 * u; };
// numeric body values per segment (blended over 7 f at each change)
function seg(name, f) {
  const z = { lean: 0, tilt: 0, sq: 1, crouch: 0, rise: 0, aL: 10, bL: 6, fL: 0, aR: 10, bR: 6, fR: 0, liftL: 0, liftR: 0, outR: 0, flare: 0, sway: 0, headDy: 0 };
  if (name === 'joy') return { ...z, aL: 104, bL: 52 + 24 * Math.sin(f * 0.5), tilt: 5 * Math.sin(f * 0.25), sq: 1 + 0.025 * Math.sin(f * 0.5), aR: 16 };
  if (name === 'jumps') { const j = jump(f), up = lerp(14, 122, clamp(j.arm)) - 30 * Math.min(0, j.arm), bn = lerp(-14, 34, clamp(j.arm)); return { ...z, sq: j.sq, aL: up, aR: up, bL: bn, bR: bn, liftL: 26 * j.air, liftR: 34 * j.air, flare: 0.1 * j.air, headDy: -6 * j.air, tilt: 3 * Math.sin(f * 0.17) }; }
  if (name === 'shock') { const k = Math.exp(-(f - 192) / 14); return { ...z, lean: -9 - 4 * k, tilt: -6, sq: 1 + 0.05 * k, aL: 104, bL: -40, aR: 104, bR: -40, headDy: 2 * Math.sin(f * 2.1), sway: 3 * Math.sin(f * 2.4) }; }
  if (name === 'angry') { const st = Math.max(hop(f, 270, 9, 1), hop(f, 290, 9, 1)), land = Math.max(f >= 279 ? Math.exp(-(f - 279) / 3) : 0, f >= 299 ? Math.exp(-(f - 299) / 3) : 0);
    return { ...z, lean: 7, tilt: 3 * Math.sin(f * 0.9), aL: 44, bL: -104, aR: 44, bR: -104, liftR: 30 * st, sq: 1 - 0.06 * land, headDy: 2 * Math.sin(f * 1.7) }; }
  if (name === 'sad') { const w = ss(388, 396, f) * (1 - ss(402, 408, f)), sn = Math.max(hop(f, 356, 10, 1), hop(f, 376, 10, 1)); return { ...z, lean: 9, tilt: 13, sq: 0.965 - 0.02 * sn, aL: lerp(4, 62, w), bL: lerp(2, 142, w), fL: 0.5 * w, aR: 4, bR: 2, headDy: 6 - 5 * sn }; }
  if (name === 'hopeful') return { ...z, tilt: -4, aL: 22, aR: 22, sq: 1 + 0.02 * ss(408, 430, f) };
  if (name === 'spin') { const up = ss(442, 452, f) * (1 - ss(526, 536, f)), pl = ss(438, 444, f) * (1 - ss(444, 450, f)), w = (spinU(f + 0.5) - spinU(f - 0.5)) * 1080;
    return { ...z, sq: 1 - 0.1 * pl + 0.04 * up, rise: 28 * up, aL: lerp(22, 116, up), bL: lerp(6, 34, up), aR: lerp(22, 116, up), bR: lerp(6, 34, up), liftR: 44 * up, outR: -16 * up, flare: 0.3 * clamp(w / 17), tilt: -3 * up, headDy: -4 * up }; }
  if (name === 'dizzy') { const k = Math.exp(-(f - 536) / 26), wob = Math.sin((f - 536) * 0.42); return { ...z, lean: 11 * wob * k, tilt: -9 * wob * k, aL: 70 + 26 * wob, bL: -10, aR: 70 - 26 * wob, bR: -10, sway: 14 * wob * k, sq: 0.98 }; }
  const k = ss(574, 584, f); return { ...z, aR: lerp(20, 118, k), bR: lerp(6, 44, k), aL: 44, bL: -104, tilt: 7, lean: -3, sq: 1 + 0.03 * Math.sin(f * 0.4) };   // playful
}
const segAt = (f) => { let i = 0; while (i + 1 < SEG.length && SEG[i + 1][0] <= f) i++; return i; };
export function yawAt(f) {
  let y = 40; y = lerp(y, 0, ss(78, 88, f)); y = lerp(y, -40, ss(192, 197, f)); y = lerp(y, 35, ss(252, 263, f));
  y += 1080 * spinU(f); y = lerp(y, 1080, ss(574, 583, f)); return y;
}
export function pose(f) {
  const i = segAt(f), [f0, name] = SEG[i], cur = seg(name, f), k = i ? ss(f0, f0 + 7, f) : 1, prev = k < 1 ? seg(SEG[i - 1][1], f) : cur, v = {}; for (const key in cur) v[key] = lerp(prev[key], cur[key], k);
  const j = jump(f), blinkAt = [30, 62, 228, 300, 420, 592], blink = clamp(Math.max(0, ...blinkAt.map((b) => 1 - Math.abs(f - b - 2) / 3)));
  let expr = { joy: 'joy', shock: 'shock', angry: 'angry', hopeful: 'hopeful', spin: 'bliss', dizzy: 'dizzy', playful: 'playful' }[name];
  if (name === 'jumps') expr = j.air ? 'cheer' : { eyes: 'squint', brows: 'hopeful', mouth: 'grin', browLift: -6 };
  if (name === 'sad') expr = f < 388 ? 'sad' : 'sadShut';
  if (name === 'spin' && f < 444) expr = 'hopeful';
  if (name === 'shock' && f > 236) expr = { eyes: 'wide', brows: 'worried', mouth: 'awe', browLift: -20 };
  if (name === 'angry' && f > 306) expr = { eyes: 'angry', brows: 'stern', mouth: 'pout', browLift: 6 };
  const fx = [], add = (n, a, b) => { if (f >= a && f < b) fx.push({ name: n, t: (f - a) / (b - a) }); };
  add('heart', 12, 52); add('heart', 40, 78); add('gloom', 196, 250); add('sweat', 200, 240); add('steam', 258, 284); add('steam', 284, 310); add('steam', 306, 330); if (f >= 338 && f < 392) fx.push({ name: 'tears', t: (f - 338) / 30 });
  add('sweat', 540, 570); add('note', 578, 600); add('heart', 584, 606);
  const y = j.y + hop(f, 192, 11, 0.16) + hop(f, 576, 12, 0.22);
  return { f, seg: name, y, yaw: yawAt(f), expr, blink, look: name === 'shock' ? [-0.8, 0] : name === 'sad' ? [0.2, 0.9] : name === 'hopeful' ? [0.3, -0.7] : [0, 0], spinEyes: f * 0.5,
    lean: v.lean, tilt: v.tilt, sq: v.sq, crouch: v.crouch, rise: v.rise, flare: v.flare, sway: v.sway, headDy: v.headDy,
    arms: { L: { a: v.aL, b: v.bL, fwd: v.fL, front: v.fL > 0.2 ? true : undefined }, R: { a: v.aR, b: v.bR, fwd: v.fR } }, legs: { L: { lift: v.liftL }, R: { lift: v.liftR, out: v.outR } }, fx };
}
// three calm camera set-ups, each change eased over >= 1.5 s (town metres, relative to STAGE)
export function cam(f) {
  const a = ss(196, 252, f), b = ss(398, 452, f), d = f / N, at = (p) => p.map((v, i) => v + STAGE[i]);
  const C1 = [[2.65 - 0.25 * d, 0.95, -2.4], [0, 1.08, 0], 42], C2 = [[2.05, 1.12, -2.0], [0, 1.02, 0], 38], C3 = [[2.7 - 0.45 * ss(452, 600, f), 0.72, -2.75], [0, 0.88, 0], 42];
  const mix = (i) => (Array.isArray(C1[i]) ? C1[i].map((v, n) => lerp(lerp(v, C2[i][n], a), C3[i][n], b)) : lerp(lerp(C1[i], C2[i], a), C3[i], b));
  return { pos: at(mix(0)), look: at(mix(1)), fov: mix(2), roll: 0 };
}
