import { box, shade, rnd, glint, stepTrim, poly } from './voxel.mjs';
const SAND = '#D9B785', CEDAR = '#8A4B2A';
// pillar: origin at base center. crack 0..1. h total height.
export function pillar(ctx, t, p = {}) {
  const h = p.h ?? 900, cr = p.crack ?? 0, yaw = p.yaw ?? 0.28, w = p.w ?? 150;
  ctx.save(); ctx.translate(p.x ?? 0, (p.y ?? 0) + (p.offsetY ?? 0));
  const lean = p.lean ?? 0; ctx.rotate(lean);
  box(ctx, -w * 0.78, -46, w * 1.56, 46, w * 1.5, SAND, yaw, { tex: 1, seed: 80 });
  box(ctx, -w / 2, -h + 56, w, h - 102, w, SAND, yaw, { tex: 1, seed: 81 });
  const n = Math.floor((h - 102) / 96);
  for (let i = 1; i <= n; i++) { const y = -46 - i * 96; ctx.fillStyle = 'rgba(80,50,20,0.28)'; ctx.fillRect(-w / 2, y, w, 4); const o = rnd(i + 90) * w * 0.4; ctx.fillRect(-w / 2 + o, y - 96, 4, 96); }
  stepTrim(ctx, -w / 2 + 6, -h + 74, w - 12, 24, '#B8884E');
  box(ctx, -w * 0.78, -h, w * 1.56, 56, w * 1.5, '#E4C592', yaw, { tex: 1, seed: 82 });
  glint(ctx, w * 0.22, -h + 130 + Math.sin(t) * 0, 9, 0.5 + 0.4 * Math.sin(t * 2));
  if (cr > 0) { // cracks grow from mid height outward; deterministic path
    ctx.save(); ctx.lineJoin = 'miter'; ctx.strokeStyle = '#2E1A10'; ctx.lineWidth = 4 + cr * 5;
    const L = cr * (h - 140);
    for (let b = 0; b < 1 + Math.floor(cr * 3); b++) {
      let x = -w / 2 + 20 + b * 40, y = -h * 0.55 - b * 40; ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < L / 28; s++) { x += (rnd(b * 99 + s) - 0.5) * 40; x = Math.max(-w / 2 + 6, Math.min(w / 2 - 6, x)); y += (b % 2 ? 28 : -28); ctx.lineTo(x, y); }
      ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.strokeStyle = '#2E1A10'; ctx.lineWidth = 4 + cr * 5;
    }
    if (cr > 0.6) for (let i = 0; i < 6; i++) { ctx.fillStyle = '#4A2E1A'; ctx.fillRect(-w / 2 + rnd(i + 5) * (w - 20), -h * 0.55 + (rnd(i + 8) - 0.5) * 300, 14, 14); }
    ctx.restore();
  }
  ctx.restore();
}
// chain between p0 and p1 (design coords). tension 0 = deep sag, 1 = taut. Links alternate flat/edge.
export function chain(ctx, p0, p1, tension = 0, t = 0, o = {}) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy), sag = (1 - Math.min(1, Math.max(0, tension))) * len * 0.32 + 0.002 * len * Math.sin(t * 40) * tension;
  const n = Math.max(4, Math.round(len / 26)), lw = o.link ?? 20;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = p0[0] + dx * u, y = p0[1] + dy * u + Math.sin(u * Math.PI) * sag;
    const u2 = Math.min(1, u + 0.01), ang = Math.atan2((p0[1] + dy * u2 + Math.sin(u2 * Math.PI) * sag) - y, dx * 0.01 + 0.0001);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (i % 2) { ctx.fillStyle = '#5E646C'; ctx.fillRect(-lw * 0.4, -lw * 0.2, lw * 0.8, lw * 0.4); ctx.fillStyle = '#9AA0A8'; ctx.fillRect(-lw * 0.4, -lw * 0.2, lw * 0.8, 3); }
    else { ctx.fillStyle = '#7A8088'; ctx.fillRect(-lw * 0.5, -lw * 0.5, lw, lw); ctx.fillStyle = '#2A2A30'; ctx.fillRect(-lw * 0.28, -lw * 0.28, lw * 0.56, lw * 0.56); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-lw * 0.5, -lw * 0.5, lw, 3); }
    ctx.restore();
  }
}
export function coin(ctx, t, p = {}) {
  const s = p.s ?? 40, tw = Math.abs(Math.cos(t * (p.spin ?? 0)));
  ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0); ctx.scale(Math.max(0.12, tw), 1);
  ctx.fillStyle = '#B9BEC4'; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = '#E8ECF0'; ctx.fillRect(-s / 2, -s / 2, s, s * 0.14); ctx.fillRect(-s / 2, -s / 2, s * 0.14, s);
  ctx.fillStyle = '#8A9096'; ctx.fillRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56); ctx.fillStyle = '#C8CDD2'; ctx.fillRect(-s * 0.18, -s * 0.18, s * 0.36, s * 0.36);
  ctx.restore(); if (p.glint) glint(ctx, (p.x ?? 0) + s * 0.4, (p.y ?? 0) - s * 0.4, s * 0.22, 0.6 + 0.4 * Math.sin(t * 5));
}
export function pouch(ctx, t, p = {}) {
  const s = p.s ?? 90; ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0);
  box(ctx, -s / 2, -s * 0.7, s, s * 0.7, s * 0.6, '#7A4A2A', p.yaw ?? 0.3, { tex: 1, seed: 90 });
  box(ctx, -s * 0.34, -s * 0.9, s * 0.68, s * 0.24, s * 0.4, '#8A5A34', p.yaw ?? 0.3);
  ctx.fillStyle = '#C4A04C'; ctx.fillRect(-s * 0.34, -s * 0.72, s * 0.68, s * 0.07); ctx.restore();
}
export function blade(ctx, t, p = {}) {
  const s = p.s ?? 100; ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0); ctx.rotate(p.rot ?? 0);
  box(ctx, -s * 0.06, -s * 0.9, s * 0.12, s * 0.9, 8, '#C8CDD2', 0.3); poly(ctx, [[-s * 0.06, -s * 0.9], [s * 0.06, -s * 0.9], [0, -s * 1.1]], '#E8ECF0');
  box(ctx, -s * 0.18, 0, s * 0.36, s * 0.08, 12, '#A8812F', 0.3); box(ctx, -s * 0.06, s * 0.08, s * 0.12, s * 0.3, 12, '#5A3A22', 0.3); ctx.restore();
}
// candle: length 0..1 (1 = full, 140 px). Flame flicker deterministic in t.
export function candle(ctx, t, length = 1, p = {}) {
  const L = Math.max(10, 140 * length); ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0);
  box(ctx, -34, -10, 68, 10, 40, '#7A4E28', 0.3);
  box(ctx, -16, -10 - L, 32, L, 28, '#F2E6C8', 0.3);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-16, -10 - L, 8, L);
  ctx.fillStyle = '#2A1A10'; ctx.fillRect(-2, -L - 22, 4, 12);
  flame(ctx, 0, -L - 22, 1, t); ctx.restore();
}
export function flame(ctx, x, y, s, t) {
  const f = 1 + Math.sin(t * 17) * 0.06 + Math.sin(t * 29) * 0.04, sw = Math.sin(t * 9) * 3 * s;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, -18 * s, 0, 0, -18 * s, 70 * s); g.addColorStop(0, 'rgba(255,190,90,0.45)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(-70 * s, -90 * s, 140 * s, 140 * s);
  ctx.fillStyle = '#F5B325'; ctx.fillRect(-9 * s + sw * 0.5, -14 * s * f - 14 * s, 18 * s, 28 * s * f); ctx.fillRect(-5 * s + sw, -42 * s * f, 10 * s, 14 * s * f);
  ctx.fillStyle = '#FFF2C0'; ctx.fillRect(-4 * s, -18 * s, 8 * s, 18 * s); ctx.restore();
}
export function torch(ctx, t, p = {}) {
  ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0);
  box(ctx, -12, -150, 24, 150, 24, '#6B3F22', 0.3, { tex: 1, seed: 91 }); box(ctx, -22, -176, 44, 32, 34, '#3A3A40', 0.3);
  flame(ctx, 0, -176, 2.2, t); ctx.restore();
}
export function banner(ctx, t, p = {}) {
  const w = p.w ?? 120, h = p.h ?? 300, col = p.col ?? '#6E2A4A'; ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0);
  box(ctx, -w / 2 - 12, 0, w + 24, 14, 24, CEDAR, 0.3);
  const sw = Math.sin(t * 1.6) * 5, n = 6;
  for (let i = 0; i < n; i++) { ctx.fillStyle = shade(col, 0.92 + (i % 2) * 0.1); ctx.fillRect(-w / 2 + sw * (i / n), 14 + i * (h / n), w, h / n + 1); }
  poly(ctx, [[-w / 2 + sw, 14 + h], [w / 2 + sw, 14 + h], [w / 2 + sw, 14 + h + 30], [sw, 14 + h + 12], [-w / 2 + sw, 14 + h + 30]], shade(col, 0.88));
  stepTrim(ctx, -w / 2 + 10 + sw * 0.5, 60, w - 20, 24, '#D6A83A'); glint(ctx, sw, 150, 12, 0.9); ctx.restore();
}
export function block(ctx, t, p = {}) { // stone chunk (debris)
  const s = p.s ?? 70; ctx.save(); ctx.translate(p.x ?? 0, p.y ?? 0); ctx.rotate(p.rot ?? 0);
  box(ctx, -s / 2, -s / 2, s, s * 0.8, s * 0.8, p.col ?? SAND, p.yaw ?? 0.4, { tex: 1, seed: p.seed ?? 92 }); ctx.restore();
}
export function draw(ctx, t, p = {}) {
  const k = p.kind ?? 'set';
  if (k === 'pillar') return pillar(ctx, t, p);
  if (k === 'coin') return coin(ctx, t, p);
  if (k === 'pouch') return pouch(ctx, t, p);
  if (k === 'blade') return blade(ctx, t, p);
  if (k === 'candle') return candle(ctx, t, p.length ?? 1, p);
  if (k === 'torch') return torch(ctx, t, p);
  if (k === 'banner') return banner(ctx, t, p);
  if (k === 'block') return block(ctx, t, p);
  if (k === 'chain') return chain(ctx, p.p0 ?? [-100, 0], p.p1 ?? [100, 0], p.tension ?? 0.3, t);
  ctx.save(); ctx.translate(0, p.offsetY ?? 0); // 'set' showcase
  pillar(ctx, t, { h: 260, w: 46, x: -150, crack: 0.5 }); candle(ctx, t, 0.7, { x: -80, y: 0 }); torch(ctx, t, { x: -20, y: 0 });
  pouch(ctx, t, { x: 40, y: 0 }); coin(ctx, t, { x: 100, y: -22, glint: 1 }); blade(ctx, t, { x: 150, y: -10, rot: 0.3, s: 70 });
  chain(ctx, [-150, -250], [150, -250], 0.2, t, { link: 14 }); block(ctx, t, { x: 100, y: -90, s: 50 }); ctx.restore();
}
export const preview = { params: { kind: 'set', offsetY: 130 }, size: 380 };
