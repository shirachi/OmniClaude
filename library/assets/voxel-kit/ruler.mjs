import { drawHuman, box, hairCap, stepTrim, glint } from './voxel.mjs';
const GOLD = '#D6A83A';
const V = [
  { robe: '#2B2F6B', skin: '#D9A070', hair: '#1E1A24', hat: 'cap', beard: false },
  { robe: '#4B2A6B', skin: '#C58A5A', hair: '#2A2A2E', hat: 'turban', beard: true },
  { robe: '#23406B', skin: '#E0AA7C', hair: '#3A2A22', hat: 'tall', beard: 'must' },
];
const spec = (v) => {
  const c = V[v % 3];
  return {
    seed: 4 + v, skin: c.skin, hairCol: c.hair, torso: c.robe, sleeve: c.robe, sleeveLen: 2, legs: c.robe, shoes: '#3A2A2A', cuff: GOLD,
    skirt: { col: c.robe, h: 170, trim: GOLD }, sx: 1.04 + v * 0.03, sy: 0.98 + v * 0.02, dims: { torsoW: 146 },
    torsoExtra(ctx, g, D) { const w = D.torsoW; box(ctx, -w / 2, -D.torsoH, w, 40, 86, GOLD, g.yaw); box(ctx, -w / 2 - 2, -56, w + 4, 20, 88, GOLD, g.yaw); glint(ctx, 0, -D.torsoH + 70, 10, 0.9); },
    headPre(ctx, g) { const H = g.H; if (c.beard === true) box(ctx, -H / 2 - 2, -H * 0.3, H + 4, H * 0.3 + 14, H * 0.96, c.hair, g.yaw, { tex: 1, seed: 6 }); },
    headPost(ctx, g) { const H = g.H; if (c.beard === 'must') box(ctx, -36 + g.dx, -H * 0.27, 72, 12, 28, c.hair, g.yaw); if (c.beard === true) box(ctx, -34 + g.dx, -H * 0.27, 68, 12, 30, '#4A4A52', g.yaw); },
    hairFront(ctx, g) {
      const H = g.H;
      if (c.hat === 'cap') { hairCap(ctx, g, c.hair, { top: 30, fringe: 14, side: 30 }); box(ctx, -H / 2 - 8, -H - 22, H + 16, 40, H, '#3A2A6B', g.yaw, { tex: 1, seed: 8 }); box(ctx, -H / 2 - 8, -H + 12, H + 16, 12, H, GOLD, g.yaw); }
      if (c.hat === 'turban') { hairCap(ctx, g, c.hair, { top: 10, fringe: 0, side: 30 }); box(ctx, -H / 2 - 12, -H - 56, H + 24, 76, H + 8, '#7A5AA0', g.yaw, { tex: 1, seed: 8 }); box(ctx, -H / 2 - 12, -H + 8, H + 24, 14, H + 8, GOLD, g.yaw); glint(ctx, 0, -H + 15, 7, 0.9); }
      if (c.hat === 'tall') { hairCap(ctx, g, c.hair, { top: 20, fringe: 12, side: 30 }); box(ctx, -H / 2 + 6, -H - 90, H - 12, 100, H * 0.8, '#1F3358', g.yaw, { tex: 1, seed: 8 }); box(ctx, -H / 2 + 4, -H - 18, H - 8, 16, H * 0.8, GOLD, g.yaw); stepTrim(ctx, -H / 2 + 10, -H - 80, H - 20, 18, GOLD); }
    },
  };
};
export const specs = [0, 1, 2].map(spec);
export const preview = { params: { yaw: 0.3, variant: 1, expr: 'deadpan', offsetY: 310 }, size: 740 };
export const draw = (ctx, t, p = {}) => drawHuman(ctx, t, p, specs[(p.variant ?? 0) % 3]);
