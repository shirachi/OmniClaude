import { night } from './_night.mjs';

export function render(ctx, f, api) {
  const p = api.palette;
  if (f === api.at('e5')) api.hit('e5');
  api.layer('bg', (c) => night(c, f + 60, api));
  api.layer('mid', (c) => {
    const t = api.tween(0, 1, 18, 36, 'inOutCubic'), turn = f / 60;
    const circle = api.shapes.circlePts(540, 800, 210), star = api.shapes.starPts(540, 800, 330, 150, 5, 64, -Math.PI / 2 + turn * 0.3);
    api.sprites.draw(c, api.sprites.glow(p.accent, 128), 540, 800, 5 + t, 0.7);
    c.fillStyle = p.accent; api.shapes.polyline(c, api.shapes.morph(circle, star, t), true); c.fill();
  });
  api.layer('fg', (c) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + f / 40, r = api.tween(200, 440, 22, 50, 'outCubic');
      c.globalAlpha = api.tween(0, 0.9, 20, 34, 'outCubic'); c.fillStyle = p.glow;
      api.shapes.circle(c, 540 + Math.cos(a) * r, 800 + Math.sin(a) * r, 9); c.fill();
    }
    c.globalAlpha = 1;
  });
}
