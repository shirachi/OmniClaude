// Shared performance for the voxel-chibi test film (5 s, 150 f): happy walk with a lit lantern -> the wind takes the flame -> sad.
// Pure function of the frame; imported by node (sprite bake) and by the browser (3D bubble character). No imports.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
export const N = 150, HIT = 70;
export function perf(f) {
  const walkAmt = 1 - ss(36, 50, f); let dist = 0; for (let i = 0; i < f; i++) dist += 0.03 * (1 - ss(36, 50, i));   // metres walked
  const phase = f / 9, take = f >= HIT ? Math.exp(-(f - HIT) / 5) : 0, sad = ss(90, 112, f), wind = ss(54, 66, f) * (1 - ss(80, 104, f));
  const expr = f < 62 ? 'happy' : f < HIT ? 'smile' : f < 90 ? 'surprised' : f < 122 ? 'sad' : 'sadClosed';
  const blinkAt = [30, 104, 116], blink = Math.max(0, ...blinkAt.map((b) => 1 - Math.abs(f - b - 2) / 3));
  return { f, dist, walkAmt, phase, bob: walkAmt * Math.abs(Math.sin(phase * Math.PI)), step: Math.sin(phase * Math.PI) * walkAmt, expr, blink: clamp(blink),
    look: f < HIT ? [0.6, -0.2] : f < 90 ? [0.8, -0.1] : [0.35, 0.8],
    raise: lerp(lerp(0.72, 1, ss(4, 44, f)) + (f < 60 ? 0.03 * Math.sin(f / 4.5) : 0) - 0.08 * take, 0.08, ss(94, 130, f)),
    lean: 3 * walkAmt - 9 * take + 8 * sad, tilt: -4 * (1 - sad) * (f < HIT ? 1 : 0) - 6 * take + 13 * sad, squash: 1 + 0.05 * take - 0.04 * sad,
    lit: f < HIT - 2 ? 1 : clamp(1 - (f - (HIT - 2)) / 3), flick: 0.85 + 0.15 * Math.sin(f * 1.9) * Math.sin(f * 0.7), wind, flutter: Math.sin(f * 1.3) * wind,
    smoke: f >= HIT ? clamp((f - HIT) / 60) : 0, tear: ss(124, 146, f), sad };
}
// camera for the test film (town coordinates, metres). The character stands at STAGE and walks along DIR.
export const STAGE = [22.3, -0.8, -5.9], DIR = [1, 0, 0];
export function cam(f) {
  const a = ss(0, 66, f), b = ss(94, 150, f), take = f >= HIT ? Math.exp(-(f - HIT) / 5) : 0, L3 = (p, q, r) => p.map((v, i) => lerp(lerp(v, q[i], a), r[i], b));
  return { pos: L3([27.3, -0.3, -8.9], [26.3, -0.1, -8.0], [26.6, 0.45, -8.6]), look: L3([23.2, -0.1, -5.9], [23.85, 0.1, -5.9], [23.8, -0.15, -5.9]), fov: lerp(lerp(42, 38, a), 40, b) - 1.6 * take, roll: (lerp(-2.2, 0.2, a) + 2 * b) * Math.PI / 180 };
}
export const CAPS = [[0, 'He kept'], [16, 'one small'], [32, 'light'], [46, 'alive.'], [70, 'Then'], [84, 'the wind'], [100, 'came.'], [128, '']];
