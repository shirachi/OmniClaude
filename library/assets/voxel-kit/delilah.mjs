import { drawHuman, box, hairCap, stepTrim } from './voxel.mjs';
const HAIR = '#3A2218', PLUM = '#6E2A4A', GOLD = '#C4A04C';
const S = {
  seed: 3, skin: '#E6B088', hairCol: HAIR, brow: '#2B1810', browH: 8, browW: 34, mouthCol: '#9A3A45', torso: PLUM, sleeve: '#7A3254', sleeveLen: 2, legs: PLUM, shoes: '#4A2A28', cuff: GOLD,
  skirt: { col: PLUM, h: 170, trim: GOLD }, sx: 0.94, sy: 1, dims: { torsoW: 132 },
  torsoExtra(ctx, g, D) {
    const w = D.torsoW; box(ctx, -w / 2, -D.torsoH, w, 22, 86, GOLD, g.yaw);
    box(ctx, -w / 2 - 2, -52, w + 4, 18, 88, GOLD, g.yaw); stepTrim(ctx, -w / 2 + 6, -110, w - 12, 18, 'rgba(196,160,76,0.8)');
  },
  hairBack(ctx, g) { const H = g.H; box(ctx, -H / 2 - 10, -g.torsoH - H - 12, H + 20, H + 10 + g.torsoH * 0.34, 64, HAIR, g.yaw, { tex: 1, seed: 15 }); },
  hairFront(ctx, g) {
    const H = g.H; hairCap(ctx, g, HAIR, { top: 46, fringe: 24, side: 40 });
    for (let k = 0; k < 5; k++) box(ctx, -H / 2 - 24 + (k % 2) * 5, -10 + k * 24, 30, 28, 28, k % 2 ? '#4A2C20' : HAIR, g.yaw, { tex: 1, seed: 16 + k });
    box(ctx, -H / 2 - 28, 112, 38, 12, 30, GOLD, g.yaw);
  },
};
export const preview = { params: { yaw: 0.3, expr: 'smitten', offsetY: 310 }, size: 640 };
export const draw = (ctx, t, p) => drawHuman(ctx, t, p, S);
export const spec = S;
