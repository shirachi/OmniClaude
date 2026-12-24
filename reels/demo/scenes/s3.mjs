const ridge = (api, x, base, amp, len, seed) => base + api.noise1(x / len, seed) * amp;

export function render(ctx, f, api) {
  const { W, H, palette: p } = api, rise = api.tween(140, 0, 0, 45, 'outCubic');
  if (f === api.at('e7')) api.hit('e7');
  if (f === 0) api.hit('e6');
  const hill = (c, color, base, amp, len, seed) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(-200, H + 300);
    for (let x = -200; x <= W + 200; x += 20) c.lineTo(x, ridge(api, x, base, amp, len, seed));
    c.lineTo(W + 200, H + 300); c.closePath(); c.fill();
  };
  api.layer('bg', (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.sky); g.addColorStop(1, p.far);
    c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
    api.sprites.draw(c, api.sprites.glow(p.glow, 128), 540, 800 + rise, 6, 0.7);
    c.fillStyle = p.glow; api.shapes.circle(c, 540, 800 + rise, 230); c.fill();
  });
  api.layer('mid', (c) => { hill(c, p.far, 1080, 110, 460, 3); hill(c, p.mid, 1190, 90, 380, 5); });
  api.layer('fg', (c) => {
    hill(c, p.near, 1310, 60, 560, 7);
    const y = ridge(api, 620, 1310, 60, 560, 7), look = api.tween(0, -14, 18, 30, 'outBack'), breathe = Math.sin(f / 9) * 3;
    c.fillStyle = p.bg; api.shapes.roundRect(c, 580, y - 150 + breathe, 80, 165 - breathe, 40); c.fill();
    c.fillStyle = p.glow; api.shapes.circle(c, 620, y - 185 + breathe, 50); c.fill();
    c.fillStyle = p.bg; api.shapes.circle(c, 600, y - 185 + breathe + look, 6); c.fill(); api.shapes.circle(c, 626, y - 185 + breathe + look, 6); c.fill();
    c.fillStyle = p.accent; c.fillRect(580, y - 128 + breathe, 80, 16);
  });
}
