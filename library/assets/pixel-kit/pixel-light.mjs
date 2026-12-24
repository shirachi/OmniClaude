// Pixel lighting drawn in the palette (no blur): dithered light pools, palette-step darkening, 1-px rim light on
// sprites, seeded flicker. All work on the low-res buffer context.
import { createCanvas } from '@napi-rs/canvas';
import { pixelLayer, dither } from './pixel.mjs';
import { hash } from '../../../engine/lib/math.mjs';

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * Light pool: concentric rings from the brightest color outward, each ring dithered into the next (Bayer 4×4),
 * so light falls off in visible steps like hand-placed pixel light. colors: [core, …, outer] (bright → dim).
 * r = outer radius in px; squash < 1 flattens it into a floor ellipse.
 */
export function lightPool(p, x, y, r, colors, o = {}) {
  const { squash = 1, edge = 0.35, alpha = 1 } = o;
  const n = colors.length; x = Math.round(x); y = Math.round(y);
  p.save(); p.globalAlpha *= alpha;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = Math.hypot(i, j / squash) / r; if (d > 1) continue;
    const t = d * n, ring = Math.floor(t), frac = t - ring;
    const th = B4[((j + 64) & 3) * 4 + ((i + 64) & 3)] / 16;
    const idx = frac > 1 - edge && th < (frac - (1 - edge)) / edge ? ring + 1 : ring;
    if (idx >= n) continue;
    p.fillStyle = colors[idx]; p.fillRect(x + i, y + j, 1, 1);
  }
  p.restore();
}

/** Darken the whole buffer (or a rect) with a dithered overlay of `color` at level 0–1 (palette-friendly night). */
export function darken(p, color, level, o = {}) {
  const { x = 0, y = 0, w = p.canvas.width, h = p.canvas.height } = o;
  if (level >= 1) { p.fillStyle = color; p.fillRect(x, y, w, h); return; }
  dither(p, x, y, w, h, color, level);
}

/**
 * Rim light: for every opaque pixel in the rect whose neighbor toward the light is transparent (or `bg`),
 * paint it `color`. dir = [dx, dy] pointing TOWARD the light, e.g. [-1, 0] for a light on the left.
 * Only for layers with a transparent background; on a painted buffer use withRim().
 */
export function rim(p, color, o = {}) {
  const { x = 0, y = 0, w = p.canvas.width, h = p.canvas.height, dir = [-1, -1], bg = null, width = 1 } = o;
  const img = p.getImageData(x, y, w, h), d = img.data, src = new Uint8ClampedArray(d);
  const bgc = bg ? [parseInt(bg.slice(1, 3), 16), parseInt(bg.slice(3, 5), 16), parseInt(bg.slice(5, 7), 16)] : null;
  const empty = (i, j) => {
    if (i < 0 || j < 0 || i >= w || j >= h) return true;
    const k = (j * w + i) * 4; if (src[k + 3] < 128) return true;
    return bgc ? src[k] === bgc[0] && src[k + 1] === bgc[1] && src[k + 2] === bgc[2] : false;
  };
  const c = [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (empty(i, j)) continue;
    let lit = false; for (let s = 1; s <= width && !lit; s++) lit = empty(i + dir[0] * s, j) && dir[0] !== 0 || empty(i, j + dir[1] * s) && dir[1] !== 0;
    if (!lit) continue;
    const k = (j * w + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
  }
  p.putImageData(img, x, y);
}

/**
 * Rim-lit sprite: draws `drawFn(t)` into a transparent scratch buffer the size of p, rims it there (so the
 * background never counts as the sprite), then composites it onto p. Use this for characters on painted backgrounds.
 */
const scratch = new Map();
export function withRim(p, drawFn, color, o = {}) {
  const w = p.canvas.width, h = p.canvas.height, k = `${w}x${h}`;
  let c = scratch.get(k); if (!c) { c = createCanvas(w, h); scratch.set(k, c); }
  const t = c.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, w, h); t.imageSmoothingEnabled = false;
  drawFn(t);
  rim(t, color, { dir: [-1, -1], ...o, bg: null });
  p.save(); p.imageSmoothingEnabled = false; p.drawImage(c, 0, 0); p.restore();
}

/** Seeded flicker 0..1 for frame f: mostly steady with irregular dips (never a sine). Hold each value `hold` frames. */
export function flicker(f, seed = 'flame', o = {}) {
  const { hold = 3, depth = 0.35, dips = 0.18 } = o;
  const k = Math.floor(f / hold), a = hash(seed, k), b = hash(seed, k, 7);
  return 1 - (a < dips ? depth * (0.5 + b * 0.5) : b * depth * 0.25);
}

/** Pick a ramp step from a light level 0..1 (for palette-swap lighting of whole sprites). */
export const rampStep = (rampColors, level) => rampColors[Math.max(0, Math.min(rampColors.length - 1, Math.round(level * (rampColors.length - 1))))];

export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'lightpv', (p) => {
    p.fillStyle = '#08080D'; p.fillRect(0, 0, 50, 50);
    lightPool(p, 25, 30, 22, ['#F4F0CD', '#F6A655', '#AF3528', '#29344F'], { squash: 0.6 });
    p.fillStyle = '#121423'; p.fillRect(22, 20, 6, 14); p.fillRect(23, 16, 4, 4);
    rim(p, '#F6A655', { x: 18, y: 12, w: 14, h: 24, dir: [0, 1], bg: '#08080D' });
  }, { scale: 4, w: 50, h: 50 });
  ctx.restore();
}
