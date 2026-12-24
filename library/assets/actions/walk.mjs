import { prog, inOut, lerp } from './_util.mjs';
// walk: from where the character stands (or mark p.from) to mark p.to over p.dur frames. The step count comes from the distance and the figure scale,
// and the planted foot moves back exactly as fast as the body moves forward (no sliding). Half step out, half step in; arms counter-swing.
export default function walk(t, p, env) {
  const a = p.from ? env.mark(p.from) : env.start, b = env.mark(p.to), k = inOut(prog(t, p.dur ?? 60));
  const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), s = lerp(a.s ?? 1, b.s ?? 1, k), face = p.face ?? (Math.abs(b.x - a.x) > 8 ? (b.x > a.x ? 'right' : 'left') : env.pose.face);
  if (k >= 1 || k <= 0) return { x, y, s, face };
  const sc = env.scale * ((a.s ?? 1) + (b.s ?? 1)) / (2 * (env.start.s ?? 1)), D = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(D / (84 * sc))), A = D / (2 * n * sc);
  const u = k * n + 0.5, i = Math.floor(u), fr = u - i, up = Math.max(0, i === 0 ? Math.sin(2 * Math.PI * (fr - 0.5)) : i === n ? Math.sin(2 * Math.PI * fr) : Math.sin(Math.PI * fr));
  const st = i % 2 ? 'L' : 'R', sw = i % 2 ? 'R' : 'L', q = 18 * Math.cos(Math.PI * u), m = Math.min(1, 5 * k, 5 * (1 - k));
  return { x, y, s, face, bob: -3 * up, lean: 3 * m, look: [0.5, 0],
    legs: { [st]: { foot: [A - 2 * A * fr, 0] }, [sw]: { foot: [-A + 2 * A * fr, -14 * up] } },
    arms: { L: { a: -q, b: -10 * m }, R: { a: q, b: 10 * m } } };
}
