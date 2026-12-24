// Shared low-res raster helpers for assets/own: sprites are drawn into an integer grid (Raster), then
// finished with a 1-px dark outline + top-left rim light and blitted into the buffer. Pure, no state.
import { pixelLayer } from '../pixel-kit/pixel.mjs';
export const C = {
  n0: '#0D0A1F', n1: '#140F2E', n2: '#1D1642', n3: '#2A1F55', n4: '#3D2F7D',
  b0: '#1F3A9E', b1: '#3B6CFF', b2: '#6A95FF', b3: '#A9C4FF',
  i0: '#1D6A96', i1: '#3FB0D8', i2: '#7FE3FF', i3: '#C4F4FF', w: '#FFFFFF',
  d0: '#5A1F5E', d1: '#C2417F', d2: '#E86A4A', d3: '#F3B86A', d4: '#FDE6B0',
  k0: '#8A5A14', k1: '#D9942A', k2: '#FFC94A', k3: '#FFE9A0',
  g0: '#5B5878', g1: '#8E8AA8', g2: '#C9C6DC',
  l0: '#1F5A3A', l1: '#3D9A5A', l2: '#8FD68A',
  e0: '#3A2418', e1: '#6B4426', e2: '#A8703A',
};
export class Raster {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.a[y * this.w + x]; }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  disc(cx, cy, r, c) { cx = Math.round(cx); cy = Math.round(cy); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) this.set(cx + i, cy + j, c); }
  fillPoly(pts, c) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) this.set(x, y, c);
    }
  }
  /** outline: dark colour around the silhouette (4-neighbour); rim: colour for filled pixels with an empty top or left neighbour. */
  finish(p, ox, oy, { outline = C.n0, rim = null } = {}) {
    const { w, h } = this;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = this.a[j * w + i];
      if (c) { p.fillStyle = (rim && (!this.get(i, j - 1) || !this.get(i - 1, j))) ? rim : c; p.fillRect(ox + i, oy + j, 1, 1); }
      else if (outline && (this.get(i + 1, j) || this.get(i - 1, j) || this.get(i, j + 1) || this.get(i, j - 1))) { p.fillStyle = outline; p.fillRect(ox + i, oy + j, 1, 1); }
    }
  }
}
/** Assets accept {lowres:true,x,y} (ctx is the low-res buffer, centre at x,y); otherwise draw a centred preview via pixelLayer. */
export function wrap(name, fn) {
  return (ctx, t, params = {}) => {
    if (params.lowres) { fn(ctx, t, params, params.x ?? 0, params.y ?? 0); return; }
    ctx.save(); ctx.translate(-100, -100);
    pixelLayer(ctx, 'own-' + name, (p) => { p.fillStyle = C.n1; p.fillRect(0, 0, 40, 40); fn(p, t, params, 20, 20); }, { scale: 5, w: 40, h: 40 });
    ctx.restore();
  };
}
