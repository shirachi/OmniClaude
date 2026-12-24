import { drawHuman, box, poly, hairCap } from './voxel.mjs';
const HAIR = '#6B4528', RED = '#B3261E';
const S = {
  seed: 1, skin: '#DDA070', hairCol: HAIR, torso: '#F4F0E6', sleeve: '#F4F0E6', sleeveLen: 2, legs: '#EDE8DC', shoes: '#9A7550',
  skirt: { col: '#F4F0E6', h: 150 }, sx: 1, sy: 1,
  torsoExtra(ctx, g, D) {
    const w = D.torsoW, H = D.torsoH;
    poly(ctx, [[-w / 2 + 4, -H], [-w / 2 + 44, -H], [w / 2, -46], [w / 2, -6]], RED);
    poly(ctx, [[-w / 2 + 4, -H], [-w / 2 + 44, -H], [-w / 2 + 40, -H + 10], [-w / 2 + 4, -H + 8]], 'rgba(0,0,0,0.18)');
    box(ctx, w / 2 - 40, -46, 32, 190, 10, RED, g.yaw);
  },
  headPre(ctx, g) { const H = g.H; box(ctx, -H / 2 - 2, -H * 0.3, H + 4, H * 0.3 + 12, H * 0.96, HAIR, g.yaw, { tex: 1, seed: 4 }); },
  headPost(ctx, g) { const H = g.H; box(ctx, -34 + g.dx, -H * 0.27, 68, 12, 30, '#5A3820', g.yaw); },
  hairFront(ctx, g) { hairCap(ctx, g, HAIR, { top: 50, fringe: 28, side: 36 }); },
};
export const preview = { params: { yaw: 0.35, expr: 'smile', offsetY: 310 }, size: 640 };
export const draw = (ctx, t, p) => drawHuman(ctx, t, p, S);
export const spec = S;
