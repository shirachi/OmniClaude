// Parallax layers for the low-res pixel buffer. Each layer strip is drawn once into a cached canvas, then blitted
// at a whole-pixel offset (Math.round(cam × speed)) and wrapped, so scrolling never shimmers.
import { createCanvas } from '@napi-rs/canvas';
import { pixelLayer } from './pixel.mjs';

const strips = new Map();
/** Get (and build once) a layer strip canvas. layer: { key, w, h, draw(p, w, h) } */
export function strip(layer) {
  const k = `${layer.key}|${layer.w}x${layer.h}`;
  let c = strips.get(k);
  if (!c) { c = createCanvas(layer.w, layer.h); const p = c.getContext('2d'); p.imageSmoothingEnabled = false; layer.draw(p, layer.w, layer.h); strips.set(k, c); }
  return c;
}

/**
 * Draw layers back-to-front into the buffer context p (bw × bh).
 * layer: { key, w, h, draw, speed = 1, speedY = speed, y = 0 (buffer y of the strip top), wrap = true, alpha = 1 }
 * cam: { x, y } in low-res pixels. Returns the per-layer integer offsets (handy for locking feet to ground).
 */
export function parallax(p, layers, cam = { x: 0, y: 0 }) {
  const bw = p.canvas.width, offs = [];
  for (const L of layers) {
    const c = strip(L), sp = L.speed ?? 1, spy = L.speedY ?? sp;
    const ox = Math.round((cam.x ?? 0) * sp), oy = Math.round((cam.y ?? 0) * spy);
    const y = Math.round((L.y ?? 0) - oy);
    p.save(); p.globalAlpha = L.alpha ?? 1; p.imageSmoothingEnabled = false;
    if (L.wrap === false) p.drawImage(c, -ox, y);
    else { let x = -(((ox % L.w) + L.w) % L.w); for (; x < bw; x += L.w) p.drawImage(c, x, y); }
    p.restore();
    offs.push({ key: L.key, ox, oy });
  }
  return offs;
}

/** Make a strip seamless check: returns true when the first and last columns match (for QA of loop seams). */
export function seamless(layer) {
  const c = strip(layer), p = c.getContext('2d');
  const a = p.getImageData(0, 0, 1, layer.h).data, b = p.getImageData(layer.w - 1, 0, 1, layer.h).data;
  let diff = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) diff++;
  return diff <= layer.h * 0.15;
}

/** Ground lock: stride per walk cycle → camera px per frame so feet don't slide. */
export const strideSpeed = (stridePx, framesPerCycle) => stridePx / framesPerCycle;

export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  const ridge = (seed, base, amp) => (p, w, h) => { for (let x = 0; x < w; x++) { const y = Math.round(base + Math.sin((x / w) * Math.PI * 2 * 2 + seed) * amp + Math.sin((x / w) * Math.PI * 2 * 5 + seed * 2) * amp * 0.4); p.fillRect(x, y, 1, h - y); } };
  const L = [
    { key: 'pv-far', w: 80, h: 80, speed: 0.2, draw: (p, w, h) => { p.fillStyle = '#9FB4D6'; ridge(1, 40, 6)(p, w, h); } },
    { key: 'pv-mid', w: 80, h: 80, speed: 0.5, draw: (p, w, h) => { p.fillStyle = '#4E7A8C'; ridge(3, 52, 5)(p, w, h); } },
    { key: 'pv-fg', w: 80, h: 80, speed: 1.2, draw: (p, w, h) => { p.fillStyle = '#1B2238'; ridge(5, 66, 4)(p, w, h); } },
  ];
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'plxpv', (p) => { p.fillStyle = '#E7D6B8'; p.fillRect(0, 0, 80, 80); parallax(p, L, { x: (t ?? 0) * 20, y: 0 }); }, { scale: 2.5, w: 80, h: 80 });
  ctx.restore();
}
