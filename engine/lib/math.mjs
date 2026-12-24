// Easing, tweening, closed-form springs, seeded hash and value noise, colors.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

const c1 = 1.70158, c3 = c1 + 1;
export const ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inQuart: (t) => t ** 4,
  outQuart: (t) => 1 - (1 - t) ** 4,
  inOutQuart: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2),
  inExpo: (t) => (t <= 0 ? 0 : 2 ** (10 * t - 10)),
  outExpo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  inOutExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
  inSine: (t) => 1 - Math.cos((t * Math.PI) / 2),
  outSine: (t) => Math.sin((t * Math.PI) / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  inBack: (t) => c3 * t ** 3 - c1 * t * t,
  outBack: (t) => 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2,
  inOutBack: (t) => {
    const c2 = c1 * 1.525;
    return t < 0.5 ? ((2 * t) ** 2 * ((c2 + 1) * 2 * t - c2)) / 2 : ((2 * t - 2) ** 2 * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
  },
  outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  outBounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};
// outBack with custom overshoot s (s=1.70158 ≈ 10% overshoot).
export const outBackS = (s) => (t) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;

export function getEase(e) {
  if (typeof e === 'function') return e;
  if (!e) return ease.inOutCubic;
  if (ease[e]) return ease[e];
  const m = /^spring\(([\d.]+),\s*([\d.]+)\)$/.exec(e);
  if (m) { const k = +m[1], c = +m[2]; return (t) => spring(t * 30, { k, c }); }
  throw new Error(`unknown ease: ${e}`);
}

// Closed-form damped spring 0 → 1. t in frames; k stiffness (ω² in 1/s²), c damping ratio.
export function spring(t, { k = 170, c = 0.5 } = {}) {
  if (t <= 0) return 0;
  const s = t / 30, w = Math.sqrt(k), z = c;
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s));
  }
  return 1 - Math.exp(-w * s) * (1 + w * s);
}

// Hex color helpers (linear-light lerp).
export function hexToRgb(h) {
  if (Array.isArray(h)) return h;
  let s = String(h).replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const toLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const toSrgb = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function lerpColor(a, b, t) {
  const A = hexToRgb(a).map(toLin), B = hexToRgb(b).map(toLin);
  return rgbToHex(A.map((v, i) => toSrgb(lerp(v, B[i], t))));
}
export const rgba = (hex, a = 1) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; };
export const luminance = (hex) => { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Tween bound to a frame. from/to: number, array of numbers, or hex color.
export function tweenAt(f, from, to, f0, f1, e) {
  const t = f1 === f0 ? (f >= f1 ? 1 : 0) : clamp((f - f0) / (f1 - f0));
  const k = getEase(e)(t);
  if (typeof from === 'string' && from.startsWith('#')) return lerpColor(from, to, clamp(k));
  if (Array.isArray(from)) return from.map((v, i) => lerp(v, to[i], k));
  return lerp(from, to, k);
}

// Seeded hash → [0,1). Deterministic over any mix of strings and numbers.
export function hash(...parts) {
  let h = 2166136261 >>> 0;
  for (const p of parts) {
    const s = String(p);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 2246822507);
  }
  h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const ih = (i, s) => hash(s, i);
const ih2 = (i, j, s) => hash(s, i, j);
export function noise1(x, seed = 0) {
  const i = Math.floor(x), t = smooth(x - i);
  return lerp(ih(i, seed), ih(i + 1, seed), t) * 2 - 1;
}
export function noise2(x, y, seed = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(ih2(i, j, seed), ih2(i + 1, j, seed), u), lerp(ih2(i, j + 1, seed), ih2(i + 1, j + 1, seed), u), v) * 2 - 1;
}
// Seeded PRNG (mulberry32) for building static caches deterministically.
export function rng(seed) {
  let a = Math.floor(hash(seed) * 4294967296) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
