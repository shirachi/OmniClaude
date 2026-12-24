import { prog, inOut } from './_util.mjs';
// turn_to_face: p.to = 'camera' | 'left' | 'right' | mark name | [x,y]. Eyes lead, the body follows at the midpoint.
export default function turn(t, p, env) {
  const k = prog(t, p.dur ?? 14);
  if (p.to === 'camera') return { look: [-0.45 * inOut(k), 0.05], tilt: -2 * inOut(k), lean: 0 };
  const want = p.to === 'left' || p.to === 'right' ? p.to : (env.target(p.to)[0] > env.pose.x ? 'right' : 'left');
  if (want === env.pose.face) return { look: [0.65 * inOut(k), p.lookY ?? 0] };
  if (k >= 1) return { face: want, sx: 1, look: [0.65, p.lookY ?? 0] };
  // an animated turn, never a mirror pop: the eyes go first, the weight dips and leans into the turn, the body narrows through the profile
  // (pose.sx, two in-betweens each side of the swap), widens on the new side and settles.
  const u = Math.max(0, Math.min(1, (k - 0.2) / 0.6)), c = Math.cos(Math.PI * u), w = Math.sin(Math.PI * k), flipped = c < 0, base = env.pose;
  return { face: flipped ? want : env.pose.face, sx: Math.max(0.38, Math.abs(c)) * (1 + 0.03 * Math.sin(Math.PI * Math.max(0, (k - 0.8) / 0.2))),
    look: flipped ? [0.65 * inOut(Math.min(1, (k - 0.5) / 0.3)), (p.lookY ?? 0) * inOut(k)] : [-0.9 * inOut(Math.min(1, k / 0.25)), 0],
    tilt: (base.tilt ?? 0) * (1 - w) + (flipped ? 3 : -4) * w, bob: (base.bob ?? 0) + 4 * w, lean: (base.lean ?? 0) + (flipped ? 2.5 : -2.5) * w };
}
