// Palette tools for pixel styles: hue-shifted ramps, nearest-color lookup, palette lock (quantize) with optional
// ordered dithering, and loading the original OmniClaude palettes from library/styles/pixel/palettes.json.
// Pure and deterministic. Works on a low-res canvas context (e.g. inside pixelLayer's draw fn).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pixelLayer } from './pixel.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAL_FILE = path.resolve(HERE, '../../styles/pixel/palettes.json');

export const hex2rgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgb2hex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
// signed shortest hue distance a → b
const hueDelta = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;

/**
 * Hue-shifted ramp, dark → light. Shadows drift toward `cool` (default 250 = blue-violet),
 * highlights toward `warm` (default 55 = yellow) by up to `shift` degrees. Saturation peaks in the mid-tones.
 */
export function ramp(hue, steps = 5, o = {}) {
  const { s = 0.55, lo = 0.12, hi = 0.86, shift = 24, cool = 250, warm = 55, satCurve = 0.3 } = o;
  const out = [];
  for (let i = 0; i < steps; i++) {
    const t = steps === 1 ? 0.5 : i / (steps - 1);
    const target = t < 0.5 ? cool : warm, k = Math.abs(t - 0.5) * 2;
    const h = hue + Math.sign(hueDelta(hue, target)) * Math.min(Math.abs(hueDelta(hue, target)), shift) * k;
    const sat = Math.max(0, Math.min(1, s * (1 - satCurve + satCurve * Math.sin(Math.PI * t))));
    out.push(rgb2hex(hsl2rgb(h, sat, lo + (hi - lo) * t)));
  }
  return out;
}

let PALS = null;
/** Load a named OmniClaude palette: { name, colors:[hex], roles:{role:[hex...]}, style, note } */
export function loadPalette(name) {
  PALS ??= JSON.parse(fs.readFileSync(PAL_FILE, 'utf8'));
  const p = PALS.omni[name];
  if (!p) throw new Error(`palette not found: ${name} (have: ${Object.keys(PALS.omni).join(', ')})`);
  return { name, ...p };
}

/** Nearest palette color (squared RGB distance, weighted for perceived brightness). Returns [r,g,b]. */
export function nearest(rgbPal, r, g, b) {
  let best = rgbPal[0], bd = Infinity;
  for (const c of rgbPal) { const dr = r - c[0], dg = g - c[1], db = b - c[2]; const d = 0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db; if (d < bd) { bd = d; best = c; } }
  return best;
}

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/**
 * Palette lock: snap every opaque pixel of the region to the palette. `dither` 0–1 adds ordered (Bayer 4×4)
 * dithering between the two nearest colors (use 0 for clean clusters, 0.3–0.6 for skies and fog).
 * Alpha is kept binary (≥128 opaque) so edges stay crisp. Returns the number of pixels changed.
 */
export function quantize(p, colors, o = {}) {
  const { x = 0, y = 0, w = p.canvas.width, h = p.canvas.height, dither = 0 } = o;
  const pal = colors.map(hex2rgb), img = p.getImageData(x, y, w, h), d = img.data;
  let changed = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4; if (d[k + 3] < 128) { d[k + 3] = 0; continue; }
    let r = d[k], g = d[k + 1], b = d[k + 2];
    if (dither > 0) { const t = (B4[(j & 3) * 4 + (i & 3)] / 16 - 0.5) * 64 * dither; r += t; g += t; b += t; }
    const c = nearest(pal, r, g, b);
    if (c[0] !== d[k] || c[1] !== d[k + 1] || c[2] !== d[k + 2]) changed++;
    d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
  }
  p.putImageData(img, x, y);
  return changed;
}

/** Count colors outside the palette in a region (QA helper). */
export function offPalette(p, colors, o = {}) {
  const { x = 0, y = 0, w = p.canvas.width, h = p.canvas.height } = o;
  const set = new Set(colors.map((c) => c.toUpperCase())), d = p.getImageData(x, y, w, h).data;
  let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] >= 128 && !set.has(rgb2hex([d[k], d[k + 1], d[k + 2]]))) n++;
  return n;
}

export const preview = { params: { name: 'omni-dusk32' }, size: 200 };
export function draw(ctx, t, params = {}) {
  const pal = loadPalette(params.name ?? 'omni-dusk32'), n = pal.colors.length, cols = 8, rows = Math.ceil(n / cols);
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'palpv' + pal.name, (p) => { pal.colors.forEach((c, i) => { p.fillStyle = c; p.fillRect((i % cols) * 5, Math.floor(i / cols) * 5, 5, 5); }); }, { scale: 5, w: 40, h: rows * 5 });
  ctx.restore();
}
