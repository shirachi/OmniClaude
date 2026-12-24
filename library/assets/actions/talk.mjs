import { hash, clamp, inOut } from './_util.mjs';
// talk: mouth cycle while this character speaks on screen (p.dur frames). p.gesture: the leading hand lifts in front of the chest as the line starts,
// holds while it is spoken and settles as it ends (one cause: the line). No gesture = mouth only.
export default function talk(t, p, env) {
  if (p.dur != null && t >= p.dur) return {};
  const syl = Math.floor(t / 5), a = hash(env.seed, syl), gate = hash(env.seed, 900 + Math.floor(t / 38)) > 0.16 ? 1 : 0; // short pauses between phrases
  const open = gate * clamp(0.25 + 0.75 * a) * Math.abs(Math.sin(((t % 5) / 5) * Math.PI));
  if (!p.gesture) return { talk: open };
  const k = inOut(clamp(t / 10)) * inOut(clamp(((p.dur ?? 1e9) - t) / 12));
  return { talk: open, arms: { R: { a: 32 * k, b: 96 * k }, front: { R: true } } };
}
