// Shapes, path morphing, cached sprites, closed-form particles.
import { createCanvas } from '@napi-rs/canvas';
import { hash, clamp, lerp, lerpColor, rgba, hexToRgb } from './math.mjs';

// ---------- shapes ----------
export const shapes = {
  roundRect(ctx, x, y, w, h, r = 12) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); },
  circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); },
  polyline(ctx, pts, close = false) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
  },
  // Smooth closed/open curve through points (Catmull-Rom → bezier).
  smooth(ctx, pts, close = false, tension = 0.5) {
    const n = pts.length;
    if (n < 2) return;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    const P = (i) => pts[close ? (i + n) % n : clamp(i, 0, n - 1)];
    const last = close ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const k = tension / 3;
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
    }
    if (close) ctx.closePath();
  },
  bezier(ctx, p0, c0, c1, p1) { ctx.beginPath(); ctx.moveTo(...p0); ctx.bezierCurveTo(...c0, ...c1, ...p1); },
  circlePts(cx, cy, r, n = 64, rot = 0) { return Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); },
  polygonPts(cx, cy, r, sides, n = 64, rot = -Math.PI / 2) {
    const corners = Array.from({ length: sides }, (_, i) => { const a = rot + (i / sides) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    return resample([...corners, corners[0]], n + 1).slice(0, n);
  },
  starPts(cx, cy, r0, r1, spikes = 5, n = 64, rot = -Math.PI / 2) {
    const c = Array.from({ length: spikes * 2 }, (_, i) => { const a = rot + (i / (spikes * 2)) * Math.PI * 2, r = i % 2 ? r1 : r0; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    return resample([...c, c[0]], n + 1).slice(0, n);
  },
  resample: (pts, n) => resample(pts, n),
  // Path-point morph: resample both to n points, align start, lerp.
  morph(a, b, t, n = 96) {
    const A = resample(a, n), B = resample(b, n);
    return A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);
  },
  lerpColor,
};

export function resample(pts, n) {
  if (pts.length < 2) return Array.from({ length: n }, () => [...(pts[0] ?? [0, 0])]);
  const seg = [], tot = [0];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot.push(tot[i - 1] + d); }
  const L = tot[tot.length - 1] || 1, out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / (n - 1)) * L;
    while (j < seg.length - 1 && tot[j + 1] < d) j++;
    const t = seg[j] ? (d - tot[j]) / seg[j] : 0;
    out.push([lerp(pts[j][0], pts[j + 1][0], t), lerp(pts[j][1], pts[j + 1][1], t)]);
  }
  return out;
}

// ---------- sprites (cached by key; deterministic) ----------
const spriteCache = new Map();
export const sprites = {
  // Radial glow sprite: draw centered with 'lighter' for cheap bloom.
  glow(color = '#FFFFFF', radius = 64, falloff = 2) {
    const key = `glow|${color}|${Math.round(radius)}|${falloff}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const r = Math.max(2, Math.round(radius)), c = createCanvas(r * 2, r * 2), x = c.getContext('2d');
    const g = x.createRadialGradient(r, r, 0, r, r, r);
    for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(t, rgba(color, (1 - t) ** falloff)); }
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
    spriteCache.set(key, c);
    return c;
  },
  disc(color = '#FFFFFF', radius = 8) {
    const key = `disc|${color}|${Math.round(radius)}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const r = Math.max(1, Math.round(radius)), c = createCanvas(r * 2 + 2, r * 2 + 2), x = c.getContext('2d');
    x.fillStyle = color; x.beginPath(); x.arc(r + 1, r + 1, r, 0, Math.PI * 2); x.fill();
    spriteCache.set(key, c);
    return c;
  },
  // Generic cache for scene-authored static layers: sprites.cached(key, w, h, (ctx)=>{...}).
  cached(key, w, h, paint) {
    const k = `user|${key}|${w}|${h}`;
    if (spriteCache.has(k)) return spriteCache.get(k);
    const c = createCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
    paint(c.getContext('2d'), c);
    spriteCache.set(k, c);
    return c;
  },
  draw(ctx, sprite, x, y, scale = 1, alpha = 1, op = 'lighter') {
    ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op;
    const w = sprite.width * scale, h = sprite.height * scale;
    ctx.drawImage(sprite, x - w / 2, y - h / 2, w, h);
    ctx.restore();
  },
};

// ---------- particles (closed form) ----------
/**
 * emit(ctx, f, {id, count, spawn:[f0,f1], life, x, y, angle, spread, speed:[a,b], gravity, drag,
 *               size:[a,b], color, glow, shrink, fade, area:{w,h}})
 * Position = origin + v·(1−e^(−d·t))/d + ½·g·t², t in frames. No state.
 */
export function emit(ctx, f, o) {
  const n = Math.min(o.count ?? 100, 2000);
  const [f0, f1] = o.spawn ?? [0, 0];
  const life = o.life ?? 30, d = o.drag ?? 0.04, g = o.gravity ?? 0;
  const ang = o.angle ?? -Math.PI / 2, spread = o.spread ?? Math.PI * 2;
  const [s0, s1] = o.speed ?? [2, 8], [z0, z1] = o.size ?? [2, 6];
  const colors = Array.isArray(o.color) ? o.color : [o.color ?? '#FFFFFF'];
  ctx.save();
  if (o.glow) ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const h1 = hash(o.id, i, 'a'), h2 = hash(o.id, i, 'b'), h3 = hash(o.id, i, 'c'), h4 = hash(o.id, i, 'd');
    const sf = f0 + h1 * (f1 - f0), lf = life * (0.6 + 0.4 * h4);
    const t = f - sf;
    if (t < 0 || t > lf) continue;
    const a = ang + (h2 - 0.5) * spread, sp = lerp(s0, s1, h3);
    const k = d > 0 ? (1 - Math.exp(-d * t)) / d : t;
    const ox = (o.x ?? 540) + (o.area ? (hash(o.id, i, 'x') - 0.5) * o.area.w : 0);
    const oy = (o.y ?? 960) + (o.area ? (hash(o.id, i, 'y') - 0.5) * o.area.h : 0);
    const x = ox + Math.cos(a) * sp * k, y = oy + Math.sin(a) * sp * k + 0.5 * g * t * t;
    const u = t / lf;
    const r = lerp(z0, z1, hash(o.id, i, 'r')) * (o.shrink === false ? 1 : 1 - 0.7 * u);
    ctx.globalAlpha = (o.alpha ?? 1) * (o.fade === false ? 1 : Math.min(1, (1 - u) * 1.6, t / 3 + 0.2));
    const col = colors[Math.floor(hash(o.id, i, 'col') * colors.length)];
    if (o.glow) { const s = sprites.glow(col, 32); ctx.drawImage(s, x - r * 3, y - r * 3, r * 6, r * 6); }
    else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
export const particles = { emit };
export { hexToRgb };
