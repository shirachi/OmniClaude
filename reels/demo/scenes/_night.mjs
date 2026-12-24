export function night(ctx, f, api) {
  const { W, H, palette: p } = api;
  const g = ctx.createLinearGradient(0, -200, 0, H + 200);
  g.addColorStop(0, p.bg); g.addColorStop(1, p.bg2);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 70; i++) {
    const x = api.hash('star-x', i) * (W + 200) - 100, y = api.hash('star-y', i) * H;
    ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(f / 12 + i));
    ctx.fillStyle = p.text; api.shapes.circle(ctx, x, y, 2 + 3 * api.hash('star-r', i)); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
