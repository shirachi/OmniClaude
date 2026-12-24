// Post FX library. Each fx(ctx, f, params, env) works on a full-frame canvas in device pixels.
// env: {W, H, scale, style, key:{dir,color}, seed}. All deterministic per frame.
import { createCanvas } from '@napi-rs/canvas';
import { rng, hash, noise1, rgba, clamp, hexToRgb } from './math.mjs';
import { sprites } from './draw.mjs';

const bufs = new Map();
function buf(name, w, h) {
  const k = `${name}|${w}|${h}`;
  let c = bufs.get(k);
  if (!c) { c = createCanvas(Math.max(1, w), Math.max(1, h)); bufs.set(k, c); }
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  return [c, x];
}

// Blur a canvas into a downscaled buffer. Cheap: downsample + filter blur.
export function blurred(src, W, H, factor = 4, radius = 6, name = 'blur') {
  const w = Math.ceil(W / factor), h = Math.ceil(H / factor);
  const [c, x] = buf(name, w, h);
  x.clearRect(0, 0, w, h);
  x.filter = `blur(${radius}px)`;
  x.drawImage(src, 0, 0, w, h);
  x.filter = 'none';
  return c;
}

export const fx = {
  // Thresholded bloom at quarter res, two blur radii, additive.
  bloom(ctx, f, p, env) {
    const s = p.strength ?? p.v ?? 0.35, thr = p.threshold ?? 0.62;
    const { W, H } = env, w = Math.ceil(W / 4), h = Math.ceil(H / 4);
    const [q, qx] = buf('bloomq', w, h);
    qx.drawImage(ctx.canvas, 0, 0, w, h);
    const img = qx.getImageData(0, 0, w, h), d = img.data;
    const knee = 1 / Math.max(0.01, 1 - thr);
    for (let i = 0; i < d.length; i += 4) {
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      const k = l <= thr ? 0 : Math.min(1, (l - thr) * knee);
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
    }
    qx.putImageData(img, 0, 0);
    const b1 = blurred(q, w, h, 1, 4 * env.scale + 2, 'bloom1');
    const b2 = blurred(q, w, h, 2, 6 * env.scale + 2, 'bloom2');
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(s * 1.2, 0, 1); ctx.drawImage(b1, 0, 0, W, H);
    ctx.globalAlpha = clamp(s * 0.9, 0, 1); ctx.drawImage(b2, 0, 0, W, H);
    ctx.restore();
  },
  vignette(ctx, f, p, env) {
    const s = p.strength ?? p.v ?? 0.2, { W, H } = env;
    const key = `vig|${W}|${H}|${s}|${p.color ?? '#000'}`;
    const spr = sprites.cached(key, W, H, (x) => {
      const g = x.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.48, Math.hypot(W, H) * 0.58);
      g.addColorStop(0, rgba(p.color ?? '#000000', 0)); g.addColorStop(1, rgba(p.color ?? '#000000', clamp(s * 2.6)));
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    ctx.drawImage(spr, 0, 0);
  },
  // Film grain: 8 pre-baked tiles, picked and offset by hash(frame).
  grain(ctx, f, p, env) {
    const a = p.amount ?? p.v ?? 0.025, T = 256;
    const tiles = grainTiles(T);
    const tile = tiles[Math.floor(hash('grain', f, env.seed) * tiles.length)];
    const ox = Math.floor(hash('gx', f) * T), oy = Math.floor(hash('gy', f) * T);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = clamp(a * 12);
    const sz = Math.max(1, env.scale) * T;
    for (let y = -oy; y < env.H; y += sz) for (let x = -ox; x < env.W; x += sz) ctx.drawImage(tile, x, y, sz, sz);
    ctx.restore();
  },
  light_rays(ctx, f, p, env) {
    const s = p.strength ?? p.v ?? 0.25, { W, H } = env;
    const dir = p.dir ?? env.key?.dir ?? [-0.5, -0.8], col = p.color ?? env.key?.color ?? '#FFE6B0';
    const ox = W / 2 - dir[0] * W * 0.9, oy = H / 2 - dir[1] * H * 0.75;
    const base = Math.atan2(dir[1], dir[0]) + Math.PI;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const n = p.count ?? 7;
    for (let i = 0; i < n; i++) {
      const a = base + Math.PI + (i / (n - 1) - 0.5) * 0.9 + noise1(f / 90 + i * 3.1, 7) * 0.05;
      const len = Math.hypot(W, H) * 1.2, wdt = 0.035 + 0.04 * hash('ray', i);
      const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len);
      const al = s * (0.35 + 0.4 * (0.5 + 0.5 * noise1(f / 45 + i, 11)));
      g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a - wdt) * len, oy + Math.sin(a - wdt) * len);
      ctx.lineTo(ox + Math.cos(a + wdt) * len, oy + Math.sin(a + wdt) * len); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
  fog_layers(ctx, f, p, env) {
    const s = p.density ?? p.v ?? 0.3, { W, H } = env, col = p.color ?? env.style?.depth?.fog ?? '#8FA3C0';
    const layers = p.layers ?? 3;
    ctx.save();
    for (let i = 0; i < layers; i++) {
      const y = H * (0.55 + 0.15 * i) + noise1(f / 120 + i * 5, 3) * H * 0.02;
      const g = ctx.createLinearGradient(0, y - H * 0.25, 0, y + H * 0.2);
      g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.6, rgba(col, s * (0.35 + 0.15 * i))); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.fillRect(0, y - H * 0.25, W, H * 0.45);
    }
    ctx.restore();
  },
  // Screen-space key wash from the light direction (rim feel on the lit side).
  rim_light(ctx, f, p, env) {
    const s = p.strength ?? p.v ?? 0.25, { W, H } = env;
    const dir = p.dir ?? env.key?.dir ?? [-0.5, -0.8], col = p.color ?? env.key?.color ?? '#FFB347';
    const x0 = W / 2 + dir[0] * W * 0.6, y0 = H / 2 + dir[1] * H * 0.6;
    const g = ctx.createRadialGradient(x0, y0, 0, x0, y0, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, rgba(col, s)); g.addColorStop(1, rgba(col, 0));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
  // Radial R/B channel offset, strongest at the edges.
  chromatic_edge(ctx, f, p, env) {
    const amt = (p.px ?? p.v ?? 3) * env.scale, { W, H } = env;
    if (amt < 0.5) return;
    const img = ctx.getImageData(0, 0, W, H), src = new Uint8ClampedArray(img.data), d = img.data;
    const cx = W / 2, cy = H / 2, inv = 1 / Math.hypot(cx, cy);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) * inv;
        if (r < 0.45) continue;
        const k = ((r - 0.45) / 0.55) * amt * inv;
        const ox = Math.round(dx * k * 1.0), oy = Math.round(dy * k * 1.0);
        const i = (y * W + x) * 4;
        const xr = Math.min(W - 1, Math.max(0, x + ox)), yr = Math.min(H - 1, Math.max(0, y + oy));
        const xb = Math.min(W - 1, Math.max(0, x - ox)), yb = Math.min(H - 1, Math.max(0, y - oy));
        d[i] = src[(yr * W + xr) * 4]; d[i + 2] = src[(yb * W + xb) * 4 + 2];
      }
    }
    ctx.putImageData(img, 0, 0);
  },
  // Horizontal sine displacement in strips.
  heat_haze(ctx, f, p, env) {
    const amp = (p.px ?? p.v ?? 3) * env.scale, { W, H } = env, strip = Math.max(2, Math.round(6 * env.scale));
    const [c, x] = buf('haze', W, H);
    x.drawImage(ctx.canvas, 0, 0);
    const y0 = Math.floor(H * (p.from ?? 0)), y1 = Math.ceil(H * (p.to ?? 1));
    for (let y = y0; y < y1; y += strip) {
      const off = Math.sin(y / (40 * env.scale) + f * 0.35) * amp * (0.6 + 0.4 * noise1(y / 200 + f / 20, 5));
      ctx.drawImage(c, 0, y, W, strip, off, y, W, strip);
    }
  },
  // Tilt-shift: blur top and bottom bands.
  depth_blur(ctx, f, p, env) {
    const r = (p.radius ?? p.v ?? 6), { W, H } = env;
    const b = blurred(ctx.canvas, W, H, 2, r * env.scale, 'dblur');
    const focus = p.focus ?? 0.5, band = p.band ?? 0.25;
    const [m, mx] = buf('dmask', W, H);
    mx.clearRect(0, 0, W, H);
    mx.drawImage(b, 0, 0, W, H);
    mx.globalCompositeOperation = 'destination-in';
    const g = mx.createLinearGradient(0, 0, 0, H);
    const a = clamp(focus - band), z = clamp(focus + band);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(a, 'rgba(0,0,0,0)'); g.addColorStop(z, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    mx.fillStyle = g; mx.fillRect(0, 0, W, H);
    ctx.drawImage(m, 0, 0);
  },
  // Accent glow at a point (design coords).
  glow_sprite(ctx, f, p, env) {
    const s = env.scale, col = p.color ?? env.style?.palette?.glow ?? env.style?.palette?.accent ?? '#FFC531';
    const spr = sprites.glow(col, 128);
    const r = (p.radius ?? 300) * s * (1 + 0.04 * noise1(f / 30, 9));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p.strength ?? p.v ?? 0.5;
    ctx.drawImage(spr, (p.x ?? 540) * s - r, (p.y ?? 960) * s - r, r * 2, r * 2);
    ctx.restore();
  },
};

let gt = null;
function grainTiles(T) {
  if (gt) return gt;
  gt = [];
  for (let k = 0; k < 8; k++) {
    const c = createCanvas(T, T), x = c.getContext('2d'), img = x.createImageData(T, T), r = rng(`grain${k}`);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0); gt.push(c);
  }
  return gt;
}

// Parse lookdev stack entries: "bloom:0.35" | "fog_layers:{\"density\":0.3}" | {fx:"bloom", strength:0.3}.
export function parseStackEntry(e) {
  if (typeof e === 'object') { const { fx: name, ...rest } = e; return { name, params: rest }; }
  const i = e.indexOf(':');
  if (i < 0) return { name: e, params: {} };
  const name = e.slice(0, i), raw = e.slice(i + 1).trim();
  if (raw.startsWith('{')) return { name, params: JSON.parse(raw) };
  return { name, params: { v: parseFloat(raw) } };
}

// Apply a stack. Custom effects: name resolved from reel fx/*.mjs (export function apply(ctx, f, params, env)).
export function applyStack(ctx, f, stack = [], env, custom = {}) {
  for (const e of stack) {
    const { name, params } = parseStackEntry(e);
    const fn = fx[name] ?? custom[name]?.apply;
    if (!fn) throw new Error(`unknown fx "${name}" (not in engine library or fx/*.mjs)`);
    fn(ctx, f, params, env);
  }
}

// Event accents (lookdev.event_fx): returns {shake:[dx,dy], flashes:[{alpha,color}]} at global frame F.
export function eventAccents(F, events, eventFx = {}, palette = {}) {
  let dx = 0, dy = 0;
  const flashes = [], bound = [];
  for (const ev of events) {
    const cfg = eventFx[ev.kind];
    if (!cfg) continue;
    const age = F - ev.frame;
    if (age === 0) bound.push(ev.id);
    const I = ev.intensity ?? 1;
    if (cfg.shake) {
      const n = cfg.shake.frames ?? 10, px = (cfg.shake.px ?? 4) * I;
      if (age >= 0 && age < n) {
        const damp = Math.exp((-age / n) * 4);
        dx += Math.sin(age * 2.1 + hash(ev.id) * 6) * px * damp;
        dy += Math.cos(age * 2.7 + hash(ev.id, 1) * 6) * px * damp;
      }
    }
    if (cfg.bloom_spike) {
      const n = cfg.bloom_spike.frames ?? 3, a = (cfg.bloom_spike.alpha ?? 0.6) * I;
      if (age >= 0 && age < n) flashes.push({ alpha: a * (1 - age / n), color: cfg.bloom_spike.color ?? palette.glow ?? '#FFFFFF' });
    }
  }
  return { shake: [dx, dy], flashes, bound };
}
export { hexToRgb };
