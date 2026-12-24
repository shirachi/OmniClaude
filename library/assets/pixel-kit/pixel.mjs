// Pixel helpers: pure, no state beyond a canvas cache.
import { createCanvas } from '@napi-rs/canvas';
const cache = new Map();
export const snap = (v) => Math.round(v);
export const snapCam = (v, s = 6) => Math.round(v / s) * s;
export function pixelLayer(ctx, key, draw, o = {}) {
  const { scale = 6, w = 180, h = 320, x = 0, y = 0, alpha = 1 } = o;
  const k = key + w + 'x' + h;
  let c = cache.get(k);
  if (!c) { c = createCanvas(w, h); cache.set(k, c); }
  const p = c.getContext('2d');
  p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = 'source-over';
  p.clearRect(0, 0, w, h); p.imageSmoothingEnabled = false;
  draw(p, w, h);
  // Camera inside the low-res buffer: when drawn through api.layer (core sets ctx.__pxBase = transform before the camera),
  // the camera part C = base^-1 * current is re-expressed in buffer pixels and resampled nearest into a second w x h buffer,
  // then blitted grid-aligned. Rotation/zoom therefore re-pixelate on the 270x480 grid instead of tilting the big pixels.
  const B = ctx.__pxBase;
  if (B) {
    const M = ctx.getTransform(), C = mmul(minv(B), M);
    if (Math.abs(C.a - 1) > 1e-4 || Math.abs(C.b) > 1e-4 || Math.abs(C.c) > 1e-4 || Math.abs(C.d - 1) > 1e-4 || Math.abs(C.e) > 0.01 || Math.abs(C.f) > 0.01) {
      const S = { a: scale, b: 0, c: 0, d: scale, e: x, f: y }, L = mmul(mmul(minv(S), C), S);
      let c2 = cache.get(k + '#cam'); if (!c2) { c2 = createCanvas(w, h); cache.set(k + '#cam', c2); }
      const q = c2.getContext('2d');
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.imageSmoothingEnabled = false;
      q.setTransform(L.a, L.b, L.c, L.d, L.e, L.f); q.drawImage(c, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save(); ctx.setTransform(B); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= alpha;
      ctx.drawImage(c2, 0, 0, w, h, snap(x), snap(y), w * scale, h * scale);
      ctx.restore();
      return;
    }
  }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= alpha;
  ctx.drawImage(c, 0, 0, w, h, snap(x), snap(y), w * scale, h * scale);
  ctx.restore();
}
const mmul = (P, Q) => ({ a: P.a * Q.a + P.c * Q.b, b: P.b * Q.a + P.d * Q.b, c: P.a * Q.c + P.c * Q.d, d: P.b * Q.c + P.d * Q.d, e: P.a * Q.e + P.c * Q.f + P.e, f: P.b * Q.e + P.d * Q.f + P.f });
const minv = (m) => { const det = m.a * m.d - m.b * m.c; return { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det, e: (m.c * m.f - m.d * m.e) / det, f: (m.b * m.e - m.a * m.f) / det }; };
export const px = (p, x, y, c) => { p.fillStyle = c; p.fillRect(snap(x), snap(y), 1, 1); };
export const hline = (p, x, y, n, c) => { p.fillStyle = c; p.fillRect(snap(x), snap(y), n, 1); };
export const vline = (p, x, y, n, c) => { p.fillStyle = c; p.fillRect(snap(x), snap(y), 1, n); };
export function sprite(p, def, x, y, o = {}) {
  const { frame = 0, flip = false, scale = 1, flash = null, alpha = 1, palette = def.palette } = o;
  const n = def.frames.length;
  const fr = def.frames[((frame % n) + n) % n];
  const W = fr[0].length; x = snap(x); y = snap(y);
  p.save(); p.globalAlpha *= alpha;
  for (let j = 0; j < fr.length; j++) for (let i = 0; i < W; i++) {
    const ch = fr[j][flip ? W - 1 - i : i]; if (ch === '.' || ch === ' ') continue;
    const col = flash ?? palette[ch]; if (!col) continue;
    p.fillStyle = col; p.fillRect(x + i * scale, y + j * scale, scale, scale);
  }
  p.restore();
}
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function dither(p, x, y, w, h, color, level) {
  p.fillStyle = color;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (B4[(j & 3) * 4 + (i & 3)] < level * 16) p.fillRect(x + i, y + j, 1, 1);
}
export function glowDot(p, x, y, r, color, a = 0.5) {
  p.save(); p.globalCompositeOperation = 'lighter'; p.fillStyle = color;
  for (let k = r; k >= 1; k--) {
    p.globalAlpha = a * (1 - (k - 1) / r) * 0.5;
    for (let j = -k; j <= k; j++) { const d = k - Math.abs(j); p.fillRect(snap(x) - d, snap(y) + j, 2 * d + 1, 1); }
  }
  p.restore();
  p.fillStyle = '#fff'; p.fillRect(snap(x), snap(y), 1, 1);
}
export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'pv', (p) => {
    p.fillStyle = '#070B1E'; p.fillRect(0, 0, 40, 40);
    dither(p, 2, 2, 36, 12, '#3A4A7A', 0.5);
    dither(p, 2, 14, 36, 6, '#6E8FD8', 0.25);
    hline(p, 2, 28, 36, '#FFC531');
    glowDot(p, 20, 28, 6, '#FFC531', 1);
  }, { scale: 5, w: 40, h: 40 });
  ctx.restore();
}
