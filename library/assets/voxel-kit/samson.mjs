import { drawHuman, box, hairCap } from './voxel.mjs';
const HAIR = '#2A1B14';
const S = {
  seed: 2, skin: '#B9824F', hairCol: HAIR, torso: '#A8743F', sleeve: null, legs: '#B9824F', shoes: '#6B4A2B', straps: '#4A3020',
  skirt: { col: '#9A6736', h: 110, trim: '#5A3A22' }, sx: 1.22, sy: 1.06, hairDefault: 'long', wrist: '#3A3A40', browW: 44, browH: 14,
  torsoExtra(ctx, g, D) {
    const w = D.torsoW; box(ctx, -w / 2 - 2, -46, w + 4, 34, 88, '#5A3A22', g.yaw);
    box(ctx, -12, -44, 24, 28, 92, '#C9A24A', g.yaw);
    box(ctx, -w / 2, -D.torsoH, w, 20, 86, '#7A4E28', g.yaw);
    box(ctx, -w / 2 - 6, -D.torsoH - 2, 30, 26, 60, '#A8743F', g.yaw); box(ctx, w / 2 - 24, -D.torsoH - 2, 30, 26, 60, '#A8743F', g.yaw);
  },
  hairBack(ctx, g) {
    if (g.hair !== 'long') return; const H = g.H;
    box(ctx, -H / 2 - 12, -g.torsoH - H - 14, H + 24, H + 14 + g.torsoH * 0.78, 70, HAIR, g.yaw, { tex: 1, seed: 14 });
  },
  hairFront(ctx, g) {
    const h = g.hair, H = g.H;
    if (h === 'long') {
      hairCap(ctx, g, HAIR, { top: 50, fringe: 30, side: 60 });
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
        const w = 34 - i * 2, x = sx < 0 ? -H / 2 - 22 + (i % 2) * 6 : H / 2 - 12 - (i % 2) * 6;
        box(ctx, x, -H + 70 + i * 38, w, 42, 30, i % 2 ? '#3A271C' : HAIR, g.yaw, { tex: 1, seed: 40 + i + sx });
      }
    }
    else if (h === 'cropped') hairCap(ctx, g, HAIR, { top: 24, fringe: 10, side: 0 });
    else {
      hairCap(ctx, g, HAIR, { top: 44, fringe: 30, side: 70, uneven: true });
      const T = '#3A271C';
      for (const [x, y, w, hh, c] of [[-H / 2 + 6, -H + 52, 26, 30, HAIR], [-8, -H + 54, 30, 38, T], [28, -H + 52, 28, 26, HAIR], [-H / 2 - 14, -H + 96, 28, 62, T], [H / 2 - 12, -H + 96, 28, 54, HAIR], [-H / 2 - 6, -H + 150, 22, 30, HAIR], [H / 2 - 6, -H + 140, 22, 34, T]])
        box(ctx, x, y, w, hh, 24, c, g.yaw, { tex: 1, seed: 60 + (x | 0) });
      box(ctx, -H / 2 - 4, -g.torsoH - 30, H + 8, 40, 40, HAIR, g.yaw, { tex: 1, seed: 77 });
    }
  },
};
export const preview = { params: { yaw: 0.35, hair: 'long', expr: 'smile', offsetY: 310 }, size: 680 };
export const draw = (ctx, t, p) => drawHuman(ctx, t, p, S);
export const spec = S;
