import { prog, inOut, lerp } from './_util.mjs';
// kneel: both knees fold forward and the shins lie back on the ground; the body lowers and leans to the work. p.up = rise again.
// p.work: short bursts of turning (a wrench on a pipe) until p.until, again from p.resume.
// p.reach: the leading hand goes down and forward (water, a pipe). p.dur default 16.
export default function kneel(t, p) {
  let k = p.dur === 0 ? 1 : inOut(prog(t, p.dur ?? 16)); // dur 0 = already kneeling when the shot opens if (p.up) k = 1 - k;
  if (k <= 0) return { crouch: 0, legs: {}, lean: 0, arms: { R: 'down' }, look: [0, 0] };
  const leg = (kx, fx) => ({ knee: [lerp(0, kx, k), lerp(-40, -8, k)], foot: [lerp(0, fx, k), 0] });
  return { crouch: 60 * k, lean: (p.lean ?? 9) * k, legs: { L: leg(46, -44), R: leg(64, -20) },
    ...(p.reach ? { arms: { R: { a: lerp(0, p.reachA ?? 58, k) + (p.work && (t < (p.until ?? 1e9) || t > (p.resume ?? 1e9)) ? 5 * Math.sin(t / 2.6) * Math.max(0, Math.sin(t / 19)) : 0), b: -14 }, front: { R: true } }, look: [0.5, 0.7] } : {}) };
}
