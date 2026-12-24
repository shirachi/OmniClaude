import { drawHuman, hairCap } from './voxel.mjs';
const S = {
  seed: 9, skin: '#E8B084', hairCol: '#2A1A14', torso: '#F2E8D0', sleeve: '#F2E8D0', sleeveLen: 1, legs: '#2E3F6B', shoes: '#6B4A2B',
  dims: { legH: 150, torsoH: 150, headS: 240, torsoW: 124, armW: 38, upL: 80, foL: 70 }, sx: 0.62, sy: 0.62,
  torsoExtra(ctx, g, D) { // ONE clear black cross
    ctx.fillStyle = '#16120F'; ctx.fillRect(-11, -D.torsoH + 34, 22, 100); ctx.fillRect(-34, -D.torsoH + 62, 68, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-11, -D.torsoH + 34, 5, 100);
  },
  hairFront(ctx, g) { hairCap(ctx, g, '#2A1A14', { top: 40, fringe: 24, side: 30 }); },
};
export const preview = { params: { yaw: 0, expr: 'deadpan', offsetY: 220 }, size: 380 };
export const draw = (ctx, t, p) => drawHuman(ctx, t, p, S);
export const spec = S;
