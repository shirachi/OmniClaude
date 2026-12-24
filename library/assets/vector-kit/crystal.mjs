// Hexagon crystal motif. Pure: draw(ctx, t, {r, glow, accent, mid, rot}) centered at origin.
export const preview = { size: 260, params: { r: 110, glow: 0.6 } };
export function hexPts(r, rot = 0) {
  return Array.from({ length: 6 }, (_, i) => { const a = rot - Math.PI / 2 + (i / 6) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
}
export function draw(ctx, t, p = {}) {
  const r = p.r ?? 120, rot = p.rot ?? 0, accent = p.accent ?? '#39E6C8', mid = p.mid ?? '#1E2A4A', glow = p.glow ?? 0.5;
  const pts = hexPts(r, rot);
  // body
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#2B3E6B'); g.addColorStop(1, mid);
  ctx.fillStyle = g;
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  // facets
  ctx.strokeStyle = 'rgba(159,247,232,0.35)'; ctx.lineWidth = 3;
  for (const [x, y] of pts) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke(); }
  ctx.strokeStyle = accent; ctx.lineWidth = 6;
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
  // core
  const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.5);
  cg.addColorStop(0, `rgba(230,255,250,${0.9 * glow})`); cg.addColorStop(1, 'rgba(57,230,200,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
}
