import { box, contactShadow, shade } from './voxel.mjs';
const FUR = '#D49A4A', MANE = '#8A5224', MANE2 = '#6E3F1C', MUZ = '#EBC98F', INK = '#1B1215';
// Lion faces +x (right). params: pose 'stand'|'leap'|'pinned', yaw (-1..1, small), flip, expr 'neutral'|'angry'|'strain'.
export function draw(ctx, t, p = {}) {
  const pose = p.pose ?? 'stand', yaw = (p.yaw ?? 0.25) * 0.6, expr = p.expr ?? (pose === 'stand' ? 'neutral' : 'angry');
  const sw = Math.sin(t * 2.4), tw = Math.sin(t * 3.1);
  ctx.save(); ctx.translate(p.x ?? 0, (p.y ?? 0) + (p.offsetY ?? 0)); const sc = p.scale ?? 1; ctx.scale(sc * (p.flip ? -1 : 1), sc);
  if (p.shadow !== false && pose !== 'leap') contactShadow(ctx, 220);
  const lift = pose === 'leap' ? -(p.lift ?? 120) : 0;
  ctx.translate(0, lift);
  let by = -260, bh = 130, rot = 0, headY = -290, headX = 150, legs;
  if (pose === 'stand') legs = [[-150, 0, 0], [-100, 0, 0], [60, 0, 0], [106, 0, 0]];
  if (pose === 'leap') { rot = -0.38; legs = [[-150, 0, -0.9], [-100, 0, -0.5], [60, 0, 1.0], [106, 0, 0.7]]; by = -250; }
  if (pose === 'pinned') { by = -118; bh = 96; headY = -150; headX = 150; legs = [[-150, 0, 1.2], [-100, 0, -1.1], [70, 0, 1.2], [110, 0, -1.1]]; }
  const d = 110;
  // tail
  ctx.save(); ctx.translate(-170, by + 30); ctx.rotate(pose === 'pinned' ? 0.1 : -0.7 + tw * 0.12);
  box(ctx, -150, -10, 150, 20, 24, FUR, yaw); box(ctx, -190, -16, 44, 32, 30, MANE2, yaw); ctx.restore();
  ctx.save(); ctx.translate(-20, by + bh / 2); ctx.rotate(rot); ctx.translate(20, -(by + bh / 2));
  // far legs first
  const leg = (lx, ly, ang, far) => {
    ctx.save(); ctx.translate(lx, by + bh - 14); ctx.rotate(ang);
    const L = pose === 'pinned' ? 90 : -(by + bh - 14) + (pose === 'leap' ? 0 : 0);
    box(ctx, -22, 0, 44, (pose === 'pinned' ? 90 : 150) + (pose === 'leap' ? 0 : 0), 40, far ? shade(FUR, 0.86) : FUR, yaw, { tex: 1, seed: 50 + lx });
    box(ctx, -26, (pose === 'pinned' ? 90 : 150) - 2, 52, 26, 52, MUZ, yaw);
    ctx.restore();
  };
  leg(legs[1][0], 0, legs[1][2], true); leg(legs[3][0], 0, legs[3][2], true);
  box(ctx, -170, by, 290, bh, d, FUR, yaw, { tex: 1, seed: 60 });
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-170, by + bh - 40, 290, 40); // pale belly
  leg(legs[0][0], 0, legs[0][2], false); leg(legs[2][0], 0, legs[2][2], false);
  ctx.restore();
  // head & mane (follow body rot loosely)
  ctx.save(); ctx.translate(0, pose === 'leap' ? -50 : 0); ctx.translate(Math.sin(t * 1.5) * 1, Math.sin(t * 2) * 2);
  box(ctx, headX - 120, headY - 50, 205, 205, 90, MANE, yaw, { tex: 1, seed: 70 });
  for (let i = 0; i < 4; i++) { box(ctx, headX - 130 + i * 52, headY - 66 - (i % 2) * 8, 54, 30, 80, i % 2 ? MANE2 : MANE, yaw); box(ctx, headX - 132, headY - 20 + i * 48, 26, 42, 80, i % 2 ? MANE : MANE2, yaw); }
  box(ctx, headX - 55, headY - 20, 130, 110, 100, FUR, yaw, { tex: 1, seed: 71 });
  box(ctx, headX - 45, headY - 40, 28, 28, 28, FUR, yaw); box(ctx, headX + 25, headY - 40, 28, 28, 28, FUR, yaw);
  box(ctx, headX + 55, headY + 30, 62, 56, 60, MUZ, yaw, { seed: 72 });
  box(ctx, headX + 96, headY + 28, 24, 20, 24, INK, yaw);
  ctx.fillStyle = INK; const op = expr === 'strain' ? 18 : expr === 'angry' ? 10 : 0; ctx.fillRect(headX + 66, headY + 72, 46, 6 + op * 0.5);
  if (op) { ctx.fillStyle = '#fff'; ctx.fillRect(headX + 72, headY + 66, 8, 8); ctx.fillRect(headX + 98, headY + 66, 8, 8); }
  const ex = headX + 26, ey = headY + 12;
  ctx.fillStyle = INK; ctx.fillRect(ex, ey, 20, 22); ctx.fillStyle = '#fff'; ctx.fillRect(ex + 10, ey + 3, 6, 6);
  ctx.save(); ctx.translate(ex + 10, ey - 8); ctx.rotate(expr === 'neutral' ? 0 : 0.35); ctx.fillStyle = MANE2; ctx.fillRect(-18, -5, 38, 10); ctx.restore();
  ctx.restore(); ctx.restore();
}
export const preview = { params: { pose: 'stand', offsetY: 270 }, size: 560 };
