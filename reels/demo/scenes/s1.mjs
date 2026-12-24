import { night } from './_night.mjs';

export function render(ctx, f, api) {
  const p = api.palette;
  if (f === api.at('e1')) api.hit('e1');
  if (f === api.at('e2')) api.hit('e2');
  api.layer('bg', (c) => night(c, f, api));
  api.layer('mid', (c) => {
    const pop = api.tween(0, 1, 8, 22, 'outBack'), swell = api.tween(0, 70, 48, 60, 'inCubic');
    const r = Math.max(0, 90 * pop + 8 * Math.sin(f / 5) * pop + swell);
    api.sprites.draw(c, api.sprites.glow(p.accent, 128), 540, 800, (r / 90) * 3.2, 0.8);
    c.fillStyle = p.glow; api.shapes.circle(c, 540, 800, r); c.fill();
  });
}
