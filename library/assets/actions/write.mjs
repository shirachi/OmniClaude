import { prog, inOut } from './_util.mjs';
// write: the writing hand is up at the surface in front; small strokes while writing. p.high = on a wall or fridge door at head height.
export default function write(t, p) {
  const k = inOut(prog(t, p.in ?? 10)), w = p.dur && t > p.dur ? 0 : Math.sin(t / 2.3) * 3;
  return { arms: { R: { a: (p.high ? 104 : 72) * k + w, b: p.high ? -8 : 40 }, ...(p.high ? {} : { L: { a: -20, b: -85 } }), front: { R: true, L: !p.high } }, look: [0.7, p.high ? -0.15 : 0.5], lean: p.high ? 2 : 5 };
}
