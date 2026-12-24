// Isometric (2:1 dimetric) helpers for the low-res pixel buffer: grid → screen projection, pixel-clean blocks
// with 3 shaded faces, depth sorting. Light from the top-left: top lightest, left mid, right darkest.
import { pixelLayer } from './pixel.mjs';

/** Grid (gx, gy, gz) → buffer pixel of the tile's top-center. tw×th tile (2:1), hz px per height level. */
export function iso(gx, gy, gz = 0, o = {}) {
  const { tw = 32, th = 16, hz = 16, ox = 0, oy = 0 } = o;
  return [Math.round(ox + (gx - gy) * (tw / 2)), Math.round(oy + (gx + gy) * (th / 2) - gz * hz)];
}

// one 2:1 diamond row-by-row (exact pixels, no anti-aliasing): top vertex at (cx, y)
function diamond(p, cx, y, tw, th, color) {
  p.fillStyle = color;
  const half = th / 2;
  for (let r = 0; r < th; r++) {
    const k = r < half ? r + 1 : th - r; // 1..half..1
    const w = k * (tw / th) * 2;          // 2:1 → 4 px wider per row for a 32×16 tile (2 px each side)
    p.fillRect(cx - w / 2, y + r, w, 1);
  }
}

/**
 * Draw a block whose top face sits at grid (gx, gy) at height gz (levels) and is `h` levels tall.
 * faces: { top, left, right, edge? } colors (edge = 1-px highlight on the top-front edges). Pass h=0 for a flat floor tile.
 */
export function tile(p, gx, gy, gz, faces, o = {}) {
  const { tw = 32, th = 16, hz = 16, h = 1 } = o;
  const [cx, ty] = iso(gx, gy, gz, o);
  const H = h * hz;
  if (H > 0) {
    // left face: parallelogram from the left vertex down to the bottom vertex, extruded H px
    p.fillStyle = faces.left;
    for (let i = 0; i < tw / 2; i++) { const y0 = ty + th / 2 + Math.floor(i / 2); p.fillRect(cx - tw / 2 + i, y0, 1, H); }
    p.fillStyle = faces.right;
    for (let i = 0; i < tw / 2; i++) { const y0 = ty + th - 1 - Math.floor(i / 2); p.fillRect(cx + i, y0, 1, H); }
  }
  diamond(p, cx, ty, tw, th, faces.top);
  if (faces.edge) {
    p.fillStyle = faces.edge;
    for (let i = 0; i < tw / 2; i++) { p.fillRect(cx - tw / 2 + i, ty + th / 2 + Math.floor(i / 2), 1, 1); p.fillRect(cx + i, ty + th - 1 - Math.floor(i / 2), 1, 1); }
  }
  return [cx, ty];
}

/** Sort drawables back-to-front: by gx+gy, then gz, then gx. Each item needs {gx, gy, gz?}. */
export const depthSort = (items) => [...items].sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy) || (a.gz ?? 0) - (b.gz ?? 0) || a.gx - b.gx);

/** 2:1 pixel line (2 across, 1 down) from (x, y), n steps; dir: 'se' | 'sw' | 'ne' | 'nw'. */
export function isoLine(p, x, y, n, color, dir = 'se') {
  const sx = dir.includes('e') ? 1 : -1, sy = dir.startsWith('s') ? 1 : -1;
  p.fillStyle = color;
  for (let i = 0; i < n; i++) p.fillRect(x + sx * 2 * i + (sx < 0 ? -1 : 0), y + sy * i, 2, 1);
}

/** Dithered shadow diamond under an object (offset one tile down-right by default). */
export function isoShadow(p, gx, gy, color, o = {}) {
  const { tw = 32, th = 16, level = 0.5 } = o;
  const [cx, ty] = iso(gx + 0.5, gy + 0.5, 0, o);
  p.fillStyle = color;
  const half = th / 2;
  for (let r = 0; r < th; r++) { const k = r < half ? r + 1 : th - r, w = k * (tw / th) * 2; for (let i = 0; i < w; i++) if (((i + r) & 1) === 0 || level > 0.75) p.fillRect(cx - w / 2 + i, ty + r, 1, 1); }
}

export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'isopv', (p) => {
    p.fillStyle = '#141A2E'; p.fillRect(0, 0, 80, 80);
    const o = { ox: 40, oy: 20 };
    const items = [];
    for (let gx = 0; gx < 3; gx++) for (let gy = 0; gy < 3; gy++) items.push({ gx, gy, gz: 0, h: 0, f: { top: (gx + gy) & 1 ? '#5E9E4A' : '#6FB257', left: '#3E6E33', right: '#2C5026' } });
    items.push({ gx: 1, gy: 1, gz: 1, h: 1, f: { top: '#E9DCC0', left: '#B89F7E', right: '#7E6A55', edge: '#FFF6E0' } });
    for (const it of depthSort(items)) tile(p, it.gx, it.gy, it.gz, it.f, { ...o, h: it.h });
  }, { scale: 2.5, w: 80, h: 80 });
  ctx.restore();
}
