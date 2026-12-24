import { prog, outBack, inOut } from './_util.mjs';
// point_at_card: the leading arm extends straight from the real shoulder anchor toward p.target (mark name or [x,y]); eyes go to the card, a slight lean follows.
// p.until = local frame at which the arm comes back down (12 f).
export default function point(t, p, env) {
  const down = p.until != null ? 1 - inOut(prog(t - p.until, 12)) : 1, k = Math.min(1.04, outBack(prog(t, p.dur ?? 12))) * down, [tx, ty] = env.target(p.target ?? 'card_R'), dir = env.pose.face === 'left' ? -1 : 1;
  const b = env.rig.body, S = b.shoulders.R, sx = env.pose.x + dir * (S[0] - b.size[0] / 2) * env.scale, sy = env.pose.y - (b.hem + b.legLen - S[1]) * env.scale, a = (Math.atan2(dir * (tx - sx), ty - sy) * 180) / Math.PI;
  if (down <= 0) return {};
  return { arms: { R: { a: a * k, b: 3 * k }, front: { R: true } }, look: [0.8 * down, Math.max(-0.6, Math.min(0.4, (ty - sy) / 500)) * down], lean: 3 * k };
}
