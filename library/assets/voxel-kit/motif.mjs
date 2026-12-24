import { glint, stepTrim, box } from './voxel.mjs';
// Signature motif: stepped gold square glint + stair-step trim. params {s, a}
export function draw(ctx, t, p = {}) {
  const s = p.s ?? 30;
  box(ctx, -120, -70, 240, 140, 100, '#D9B785', 0.3, { tex: 1, seed: 5 });
  stepTrim(ctx, -100, -40, 200, 36, '#B8884E');
  glint(ctx, 60 + Math.sin(t) * 2, -90, s, 0.7 + 0.3 * Math.sin(t * 3));
}
export const preview = { params: { s: 22 }, size: 420 };
