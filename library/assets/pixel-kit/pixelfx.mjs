// pixelfx bridge: play any of the 244 patch-gg/pixelfx effects (MIT, library/assets/third_party/pixelfx)
// inside a pixelLayer low-res buffer, deterministically by frame number.
//
//   import { loadFx, fxDraw, fxInfo } from '../../../library/assets/pixel-kit/pixelfx.mjs';
//   const FX = await loadFx(['holy/sunburst', 'impacts/hit-flash']);        // top-level await, once per scene
//   pixelLayer(ctx, 'fx', (p, w, h) => {
//     fxDraw(p, FX['holy/sunburst'], f - 120, { x: 135, y: 200, palette: PAL.holy });  // local frame (f - start)
//   }, { w: 270, h: 480, scale: 4 });
//
// Color pixels are drawn source-over, the light buffer is added with 'lighter' (true additive glow).
// Pure effects (draw(p,t,o)) are random-access; simulated ones (create(o)) are re-stepped from t=0 when the
// requested frame goes backwards, so any frame order renders the same pixels.
import { createCanvas, ImageData } from '@napi-rs/canvas';
import * as core from '../third_party/pixelfx/src/core/index.js';

const FPS = 30;
const SIM_HZ = 120;
export const PAL = core.PAL;
export const pixelfx = core;

export async function loadFx(ids) {
  const out = {};
  for (const id of ids) {
    const url = new URL(`../third_party/pixelfx/src/fx/${id}.js`, import.meta.url);
    const mod = await import(url.href);
    out[id] = Object.assign(Object.create(null), mod, { __id: id });
  }
  return out;
}

export function fxInfo(mod) {
  const m = mod.meta ?? {};
  const frames = Math.round((m.duration ?? 1) * FPS);
  return { name: m.name, size: m.size, origin: m.origin, duration: m.duration, frames, loop: !!m.loop,
    simulated: !!mod.create, actor: !!m.actor, act: mod.act ? core.actTiming(mod) : null, options: m.options };
}

const frames = new Map();    // w x h -> { frame, color canvas, light canvas }
const sims = new Map();      // key -> { fx, f }

function bufs(w, h) {
  const k = w + 'x' + h;
  let b = frames.get(k);
  if (!b) {
    b = { frame: core.createFrame(w, h), cc: createCanvas(w, h), lc: createCanvas(w, h),
      rgba: new Uint8ClampedArray(w * h * 4) };
    frames.set(k, b);
  }
  return b;
}

function instance(mod, opts, f, key) {
  const D = mod.meta?.duration ?? 1;
  const t = f / FPS;
  if (!mod.create) {
    // pure: rebuild cheaply and jump straight to t
    const fx = core.createFx(mod, opts);
    fx.update(mod.meta?.loop ? t % D : Math.min(t, D));
    return fx;
  }
  // a small pool per key, so the same effect playing twice at staggered starts (two explosions with equal options)
  // reuses the instance nearest below the requested frame instead of re-stepping from 0 every frame
  const k = key ?? (mod.__id + JSON.stringify(opts));
  let pool = sims.get(k);
  if (!pool) sims.set(k, (pool = []));
  let s = null;
  for (const c of pool) if (c.f <= f && (!s || c.f > s.f)) s = c;
  if (!s) { s = { fx: core.createFx(mod, opts), f: 0 }; pool.push(s); if (pool.length > 8) pool.shift(); }
  while (s.f < f) { s.fx.update(1 / FPS); s.f++; }   // createFx sub-steps at >=120 Hz internally
  return s.fx;
}

/**
 * Draw effect `mod` at local frame `f` (0 = first frame) into the low-res 2D context `p`.
 * o: { x, y (buffer px), flip, angle, seed, palette, light, layer: 'back'|'front'|undefined, alpha, key, hold }
 * Returns false (draws nothing) before frame 0 or after a one-shot ends, unless o.hold keeps the last frame.
 */
export function fxDraw(p, mod, f, o = {}) {
  f = Math.floor(f);
  if (f < 0) return false;
  const D = mod.meta?.duration ?? 1, last = Math.round(D * FPS);
  if (!mod.meta?.loop && f >= last) { if (!o.hold) return false; f = last - 1; }
  const { layer, alpha = 1, key, hold, ...raw } = o;
  const opts = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined));
  const w = p.canvas.width, h = p.canvas.height;
  const b = bufs(w, h);
  core.clearFrame(b.frame);
  instance(mod, opts, f, key).draw(b.frame, layer);
  blit(p, b, alpha);
  return true;
}

function blit(p, b, alpha) {
  const { frame, rgba } = b, n = frame.w * frame.h, C = frame.color, L = frame.light;
  let anyLight = false;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const c = C[i];
    rgba[j] = c & 255; rgba[j + 1] = (c >>> 8) & 255; rgba[j + 2] = (c >>> 16) & 255; rgba[j + 3] = c >>> 24;
    if (L[i] & 0xffffff) anyLight = true;
  }
  b.cc.getContext('2d').putImageData(new ImageData(rgba, frame.w, frame.h), 0, 0);
  p.save();
  p.setTransform(1, 0, 0, 1, 0, 0);
  p.imageSmoothingEnabled = false;
  p.globalAlpha = alpha;
  p.drawImage(b.cc, 0, 0);
  if (anyLight) {
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const l = L[i];
      rgba[j] = l & 255; rgba[j + 1] = (l >>> 8) & 255; rgba[j + 2] = (l >>> 16) & 255; rgba[j + 3] = 255;
    }
    b.lc.getContext('2d').putImageData(new ImageData(rgba, frame.w, frame.h), 0, 0);
    p.globalCompositeOperation = 'lighter';
    p.drawImage(b.lc, 0, 0);
  }
  p.restore();
}
