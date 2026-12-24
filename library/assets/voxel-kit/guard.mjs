import { drawHuman, box, poly } from './voxel.mjs';
const BR = '#A8812F';
const S = {
  seed: 7, skin: '#C98E5C', hairCol: '#2A1A14', torso: '#7A5A38', sleeve: null, legs: '#C98E5C', shoes: '#4A3220', straps: '#3A2818', legBand: BR,
  skirt: { col: '#6A4A2A', h: 100, trim: BR }, sx: 1.1, sy: 1.02, wrist: '#6A4A2A',
  torsoExtra(ctx, g, D) {
    const w = D.torsoW; box(ctx, -w / 2 + 8, -D.torsoH + 24, w - 16, 120, 88, BR, g.yaw, { tex: 1, seed: 9 });
    for (let i = 0; i < 3; i++) box(ctx, -w / 2 + 8, -D.torsoH + 54 + i * 34, w - 16, 5, 90, '#6A4E1C', g.yaw);
    box(ctx, -w / 2 - 2, -48, w + 4, 20, 90, '#3A2818', g.yaw);
  },
  hairFront(ctx, g) {
    const H = g.H, y = g.yaw;
    box(ctx, -H / 2 - 8, -H - 14, H + 16, 64, H, BR, y, { tex: 1, seed: 10 });
    for (const sx of [-1, 1]) box(ctx, sx < 0 ? -H / 2 - 10 : H / 2 - 12, -H + 40, 22, 96, 24, BR, y);
    box(ctx, -9 + g.dx, -H + 44, 18, 60, 22, BR, y);
    box(ctx, -14, -H - 42, 28, 32, H * 0.9, '#8C2A22', y);
  },
  spear(ctx) {
    ctx.save(); ctx.fillStyle = '#6A4A2A'; ctx.fillRect(-5, -420, 10, 700); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-5, -420, 3, 700);
    poly(ctx, [[-14, -420], [14, -420], [0, -500]], '#C8CDD2'); poly(ctx, [[0, -420], [14, -420], [0, -500]], '#8E949A'); ctx.fillStyle = '#6A4A2A'; ctx.fillRect(-9, -424, 18, 8); ctx.restore();
  },
};
export const preview = { params: { yaw: 0.3, expr: 'deadpan', offsetY: 310, pose: { armR: 0.15, elbowR: 0.1 } }, size: 800 };
export const draw = (ctx, t, p) => drawHuman(ctx, t, p, S);
export const spec = S;
