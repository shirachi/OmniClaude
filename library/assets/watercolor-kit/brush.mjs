// watercolor-kit/brush: watercolor stroke engine for the OmniClaude canvas engine (@napi-rs/canvas, no DOM).
//
// Ported and adapted from Lemo-Opuscar, styles/watercolor/demo/engine.js
// (library/third_party/lemo-opuscar, commit 439b98a), https://github.com/lemomo-ai/lemo-opuscar
// Copyright (c) 2026 SecondFirst Pty Ltd, trading as LemoLab. Licensed under the MIT License:
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
// documentation files (the "Software"), to deal in the Software without restriction, including without limitation
// the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
// to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above
// copyright notice and this permission notice shall be included in all copies or substantial portions of the
// Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
// LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT
// SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
// OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
// DEALINGS IN THE SOFTWARE.
//
// From the source: mk, drawS, drawList, bbox, sprite, clump, edgeOf, qcurve, qctrl, polar, withSeed, monotone and
// the easing / noise / colour helpers. New here (written for OmniClaude): washPoly, paper, bloom, mist, hand,
// leader, drawSprite, face. Changes from the source: no DOM (createCanvas), no global ctx (ctx is the first
// argument everywhere), and no ambient random stream: outside withSeed() every builder seeds itself from its own
// arguments, so a frame's pixels never depend on render order.
//
// Usage: bible/style.json "lib": ["watercolor-kit/brush"] → api.assets.brush.
//   init : const tree = withSeed(11, () => buildStrokes()); const spr = sprite(tree);
//   frame: p < 1 ? drawList(ctx, tree, p) : drawSprite(ctx, spr, x, y, 0.006 * Math.sin(f * 0.04));
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

// ---------- random, easing, noise ----------
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fnv = (str, h = 2166136261) => { for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
let RNG = null; // only set inside withSeed()
const rnd = (a = 0, b = 1) => a + (b - a) * RNG();
const pick = (a) => a[Math.floor(RNG() * a.length)];
/** Run fn with a fixed random stream. seed: number or string (e.g. a character or prop id). */
export function withSeed(seed, fn) { const keep = RNG; RNG = mulberry(typeof seed === 'string' ? fnv(seed) : seed); try { return fn(); } finally { RNG = keep; } }
// seed derived from a builder's own arguments (used when no withSeed is active)
function autoSeed(pts, n, tag) { let h = fnv(String(tag)); const m = (v) => { h = Math.imul(h ^ (Math.round(v * 8) | 0), 16777619); }; for (const p of pts) { m(p[0]); m(p[1]); } m(n); return h >>> 0; }

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eio = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const ei = (t) => Math.pow(clamp(t), 2.2);
export const easings = { ss, eio, eo, ei, seg, clamp, lerp };
export const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const vnoise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
export const fbm = (x) => vnoise(x) * .55 + vnoise(x * 2.1 + 17) * .3 + vnoise(x * 4.3 + 41) * .15;

/** Monotone cubic keyframe track (Fritsch–Carlson): monotone([[t,v],…]) → t => v. */
export function monotone(keys) {
  const n = keys.length, xs = keys.map((k) => k[0]), ys = keys.map((k) => k[1]);
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}

// ---------- colour ----------
export const PAPER = '#f1e9da', INK = '#2b2520', INK2 = '#3d3129';
const _rgb = {};
const hex2rgb = (h) => _rgb[h] || (_rgb[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const mixc = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const rgba = (h, a) => { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a).toFixed(3)})`; };

// ---------- centre lines ----------
export function qcurve(x0, y0, x1, y1, bend = 0, n = 12) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  return qctrl(x0, y0, mx - dy / L * bend, my + dx / L * bend, x1, y1, n);
}
export function qctrl(x0, y0, cx, cy, x1, y1, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]); }
  return out;
}
export const polar = (x, y, a, len, bend = 0, n = 8) => qcurve(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, bend, n);

// ---------- brush strokes ----------
/**
 * One stroke: centre line + width profile + dry-brush bristle tracks (flying white).
 * o.prof 'brush' | 'leaf' | 'even' | 'tip' | 'trunk' · o.nb bristle tracks · o.a opacity · o.rib body opacity factor · o.rough width noise.
 * Consumes the withSeed() stream; outside withSeed it seeds itself from (pts, w, col).
 */
export function mk(pts, w, col, o = {}) {
  if (!RNG) return withSeed(autoSeed(pts, w, col), () => mk(pts, w, col, o));
  const n = pts.length, ws = [], nx = [], ny = [];
  const seed = rnd(0, 1000), rough = o.rough ?? .22, prof = o.prof || 'brush';
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1); let f;
    if (prof === 'leaf') f = Math.pow(Math.sin(Math.PI * (s * .94 + .03)), .7);
    else if (prof === 'even') f = Math.min(1, s / .06 + .35) * Math.min(1, (1 - s) / .08 + .4);
    else if (prof === 'tip') f = Math.pow(1 - s * .92, .85) * Math.min(1, s / .05 + .6);
    else if (prof === 'trunk') f = (1 - s * .62) * (1 + Math.max(0, .06 - s) * 9);
    else f = Math.min(1, s / .1 + .3) * Math.pow(1 - s * .85, .6);
    ws.push(Math.max(.5, w * f * (1 + rough * (vnoise(seed + i * .9) * 2 - 1))));
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    nx.push(-dy / L); ny.push(dx / L);
  }
  const nb = o.nb ?? (w >= 6 ? Math.min(9, Math.max(3, Math.round(w / 3.2))) : 0);
  let br = null;
  if (nb > 0) {
    br = [];
    for (let j = 0; j < nb; j++) {
      const dash = []; for (let k = 0; k < 6; k++) dash.push(k % 2 ? rnd(1, w * .5 + 3) : rnd(18, 90));
      br.push({ off: rnd(-.46, .46), bw: Math.max(.7, w / nb * rnd(.6, 1.3)), a: rnd(.3, .85), end: rnd(.72, 1), dash });
    }
  }
  return { pts, ws, nx, ny, col, a: o.a ?? .92, rib: o.rib ?? (nb ? .62 : .92), br };
}

/** Paint stroke s up to fraction p of its length (a moving brush tip). col overrides the colour, am multiplies alpha. Leaves lineCap/lineJoin 'round'. */
export function drawS(c, s, p = 1, col = null, am = 1) {
  if (p <= 0) return;
  const P = s.pts, n = P.length, m = (n - 1) * clamp(p), k = Math.floor(m), f = m - k, cc = col || s.col;
  const cnt = f > .001 && k < n - 1 ? k + 2 : k + 1;
  const X = (i) => i <= k ? P[i][0] : lerp(P[k][0], P[k + 1][0], f), Y = (i) => i <= k ? P[i][1] : lerp(P[k][1], P[k + 1][1], f);
  c.beginPath();
  for (let i = 0; i < cnt; i++) { const j = Math.min(i, n - 1), hw = s.ws[j] / 2 * (p < 1 && i === cnt - 1 ? .5 : 1); const x = X(i) + s.nx[j] * hw, y = Y(i) + s.ny[j] * hw; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  for (let i = cnt - 1; i >= 0; i--) { const j = Math.min(i, n - 1), hw = s.ws[j] / 2 * (p < 1 && i === cnt - 1 ? .5 : 1); c.lineTo(X(i) - s.nx[j] * hw, Y(i) - s.ny[j] * hw); }
  c.closePath(); c.fillStyle = rgba(cc, s.a * s.rib * am); c.fill();
  if (s.br) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const b of s.br) {
      const e = Math.min(m, (n - 1) * b.end), kk = Math.floor(e); if (kk < 1) continue;
      c.beginPath();
      for (let i = 0; i <= kk; i++) { const hw = s.ws[i] * b.off, x = P[i][0] + s.nx[i] * hw, y = P[i][1] + s.ny[i] * hw; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.setLineDash(b.dash); c.lineWidth = b.bw; c.strokeStyle = rgba(cc, s.a * b.a * am); c.stroke();
    }
    c.setLineDash([]);
  }
}

/** Paint a list of strokes in order ("painting in"): p ∈ [0,1] for the whole list, each stroke takes a slice. */
export function drawList(c, L, p = 1, col = null, am = 1) {
  const N = L.length; if (!N || p <= 0) return;
  c.save();
  if (p >= 1) for (const s of L) drawS(c, s, 1, col, am);
  else {
    const dur = Math.min(.5, Math.max(.12, 4 / N));
    for (let j = 0; j < N; j++) { const t0 = j / N * (1 - dur); if (p <= t0) break; drawS(c, L[j], (p - t0) / dur, col, am); }
  }
  c.restore();
}

export function bbox(L, pad = 6) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of L) for (let i = 0; i < s.pts.length; i++) { const [x, y] = s.pts[i], w = s.ws[i]; x0 = Math.min(x0, x - w); y0 = Math.min(y0, y - w); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + w); }
  return [Math.floor(x0 - pad), Math.floor(y0 - pad), Math.ceil(x1 + pad), Math.ceil(y1 + pad)];
}
/**
 * Rasterise a finished stroke list once → {cv, x0, y0, x1, y1, w, h}; draw with drawSprite (or drawImage(cv, x0, y0, w, h)).
 * col repaints every stroke in one colour (burnt / wet / aged versions). o.scale supersamples for pushes into detail.
 */
export function sprite(L, col = null, o = {}) {
  const k = o.scale ?? 1, [x0, y0, x1, y1] = bbox(L, o.pad ?? 6), w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
  const cv = createCanvas(Math.ceil(w * k), Math.ceil(h * k)), c = cv.getContext('2d');
  c.scale(k, k); c.translate(-x0, -y0);
  for (const s of L) drawS(c, s, 1, col);
  return { cv, x0, y0, x1, y1, w, h };
}
/** Draw a sprite with its local origin at (x, y). sk = sway skew about the origin (≈0.006 trees, 0.01–0.03 grass), a = alpha. */
export function drawSprite(c, spr, x = 0, y = 0, sk = 0, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y);
  if (sk) c.transform(1, 0, sk, 1, 0, 0);
  c.drawImage(spr.cv, spr.x0, spr.y0, spr.w, spr.h);
  c.restore();
}

/** Leaf clump: push n leaf dabs in an ellipse into S. o: sx, sy, dir ± spread, l0–l1, w0–w1, a0–a1. */
export function clump(S, cx, cy, r, n, cols, o = {}) {
  if (!RNG) return withSeed(autoSeed([[cx, cy]], r * 31 + n, cols.join('')), () => clump(S, cx, cy, r, n, cols, o));
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), rr = r * Math.sqrt(rnd());
    const x = cx + Math.cos(a) * rr * (o.sx ?? 1.25), y = cy + Math.sin(a) * rr * (o.sy ?? .8);
    const d = o.dir !== undefined ? o.dir + rnd(-(o.spread ?? .6), o.spread ?? .6) : rnd(0, Math.PI * 2);
    const len = rnd(o.l0 ?? 10, o.l1 ?? 22), w = rnd(o.w0 ?? 6, o.w1 ?? 12);
    S.push(mk(qcurve(x, y, x + Math.cos(d) * len, y + Math.sin(d) * len, rnd(-3, 3), 5), w, pick(cols), { prof: 'leaf', nb: w > 9 ? 3 : 0, a: rnd(o.a0 ?? .72, o.a1 ?? .95), rough: .3 }));
  }
}
/** Ink line along one side of a stroke (the light / shadow edge of a trunk or limb). side: -1 | 1. */
export function edgeOf(s, side, w, col, a = .85) {
  const pts = s.pts.map((p, i) => [p[0] + s.nx[i] * s.ws[i] * .47 * side, p[1] + s.ny[i] * s.ws[i] * .47 * side]);
  return mk(pts, w, col, { prof: 'even', nb: 0, a, rough: .35 });
}

// ---------- washes ----------
/**
 * Wash: the same polygon in `passes` jittered passes at alpha/passes each, with a thin pooled edge per pass.
 * o.seed (default: from the points) · o.smooth (curve through the vertices) · o.edge pooled-edge strength (0.5)
 * o.p paint-in progress 0–1 (a left-to-right brush sweep with a dry comb edge).
 */
export function washPoly(c, pts, fill, alpha = .5, passes = 3, jitter = 5, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || pts.length < 3) return;
  const r = mulberry(o.seed ?? autoSeed(pts, passes, fill)), edge = o.edge ?? .5, n = pts.length;
  c.save();
  if (p < 1) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const lead = Math.min(140, (x1 - x0) * .18), xe = x0 - jitter + (x1 - x0 + 2 * jitter + lead) * eio(p) - lead, row = 7;
    c.beginPath(); c.moveTo(x0 - jitter - 2, y0 - jitter - 2);
    for (let y = y0 - jitter - 2, i = 0; y < y1 + jitter + 2; y += row, i++) { const x = xe + lead * (.25 * fbm(i * .11 + 3) + .75 * Math.pow(hash(i * 1.37 + 5), 3)); c.lineTo(x, y); c.lineTo(x, y + row); }
    c.lineTo(x0 - jitter - 2, y1 + jitter + 2); c.closePath(); c.clip();
  }
  c.lineJoin = 'round';
  for (let k = 0; k < passes; k++) {
    const J = pts.map(([x, y]) => [x + (r() * 2 - 1) * jitter, y + (r() * 2 - 1) * jitter]);
    c.beginPath();
    if (o.smooth) {
      const mid = (i) => [(J[i][0] + J[(i + 1) % n][0]) / 2, (J[i][1] + J[(i + 1) % n][1]) / 2];
      c.moveTo(...mid(n - 1));
      for (let i = 0; i < n; i++) { const m = mid(i); c.quadraticCurveTo(J[i][0], J[i][1], m[0], m[1]); }
    } else { c.moveTo(J[0][0], J[0][1]); for (let i = 1; i < n; i++) c.lineTo(J[i][0], J[i][1]); }
    c.closePath();
    c.fillStyle = rgba(fill, alpha / passes); c.fill();
    if (edge > 0) { c.lineWidth = 1.6 + r() * 1.2; c.strokeStyle = rgba(fill, alpha / passes * edge); c.stroke(); }
  }
  c.restore();
}

// ---------- paper ----------
const _paper = new Map();
function buildPaper(w, h, col, seed) {
  const cv = createCanvas(w, h), c = cv.getContext('2d'), r = mulberry(seed), m = Math.min(w, h);
  c.fillStyle = col; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { // tonal mottling: large soft patches, a touch warmer or lighter
    const x = r() * w, y = r() * h, R = m * (.22 + r() * .4), g = c.createRadialGradient(x, y, 0, x, y, R), warm = r() < .55;
    g.addColorStop(0, warm ? 'rgba(196,172,128,.055)' : 'rgba(255,251,240,.07)'); g.addColorStop(1, warm ? 'rgba(196,172,128,0)' : 'rgba(255,251,240,0)');
    c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
  const fibres = (count, style, lw, l0, l1) => { // short curved fibres, batched per ink
    c.strokeStyle = style; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < count; i++) {
      const x = r() * w, y = r() * h, a = r() * Math.PI * 2, L = l0 + r() * (l1 - l0), b = (r() - .5) * L * .7;
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
      c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 - Math.sin(a) * b, (y + ey) / 2 + Math.cos(a) * b, ex, ey);
    }
    c.stroke();
  };
  const area = w * h;
  fibres(Math.round(area / 900), 'rgba(255,250,236,.20)', .9, 6, 30);
  fibres(Math.round(area / 1300), 'rgba(104,84,58,.10)', .7, 5, 26);
  fibres(Math.round(area / 5200), 'rgba(255,250,236,.16)', 1.4, 14, 46);
  fibres(Math.round(area / 9000), 'rgba(88,70,48,.06)', .6, 40, 150);
  for (let k = 0; k < 2; k++) { // tooth: fine grain specks, light then dark
    c.fillStyle = k ? 'rgba(84,66,44,.05)' : 'rgba(255,252,242,.10)';
    for (let i = 0, N = Math.round(area / 260); i < N; i++) c.fillRect(r() * w, r() * h, .8 + r() * 1.4, .8 + r() * 1.2);
  }
  const g = c.createRadialGradient(w / 2, h / 2, m * .45, w / 2, h / 2, Math.hypot(w, h) * .56); // the sheet's own edge tone
  g.addColorStop(0, 'rgba(150,122,84,0)'); g.addColorStop(1, 'rgba(150,122,84,.075)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}
/** Warm fibrous sheet, built once per (w, h, color, seed) and cached. Draws at (o.x, o.y) when ctx is given; returns the canvas. */
export function paper(ctx, w, h, o = {}) {
  const col = o.color ?? PAPER, seed = o.seed ?? 20261127, key = `${w}x${h}|${col}|${seed}`;
  let cv = _paper.get(key);
  if (!cv) { cv = buildPaper(w, h, col, seed); _paper.set(key, cv); }
  if (ctx) ctx.drawImage(cv, o.x ?? 0, o.y ?? 0, w, h);
  return cv;
}

// ---------- wet effects ----------
/**
 * Wet-on-wet drop: lands as a small saturated dot, spreads fast then slows, thins as it spreads, and its rim pools
 * darker as it dries. p ∈ [0,1] is the whole life; closed-form in (p, seed). r = final radius.
 * o.a peak opacity (0.9) · o.lobes backrun fingers (6) · o.splash satellite droplets (4)
 */
export function bloom(c, x, y, r, col, p, seed = 1, o = {}) {
  p = clamp(p); if (p <= 0) return;
  const h = (k) => hash(seed * 7.13 + k), TAU = Math.PI * 2;
  const R = r * (.16 + .84 * eo(p)), wet = 1 - ss(seg(p, .55, 1)), pool = ss(seg(p, .3, 1));
  const aC = (o.a ?? .9) * lerp(1, .74, eo(p)), nl = o.lobes ?? 6, dark = mixc(col, INK, .28);
  const lobes = [];
  for (let i = 0; i < nl; i++) lobes.push({ th: h(i) * TAU, amp: .1 + .2 * h(i + 20), wd: .16 + .2 * h(i + 40), g: ss(seg(p, .1 + .35 * h(i + 60), .6 + .4 * h(i + 60))) });
  const rad = (th, ph) => {
    let k = 1 + .09 * (fbm(th * 1.9 + ph + seed) - .5) * 2 + .035 * (vnoise(th * 9 + ph * 3 + seed) - .5) * 2;
    for (const l of lobes) { let d = Math.abs(th - l.th) % TAU; if (d > Math.PI) d = TAU - d; k += l.amp * l.g * Math.exp(-(d * d) / (l.wd * l.wd)); }
    return R * k;
  };
  const path = (ph, s = 1) => { c.beginPath(); for (let i = 0; i < 80; i++) { const th = i / 80 * TAU, q = rad(th, ph) * s; i ? c.lineTo(x + Math.cos(th) * q, y + Math.sin(th) * q) : c.moveTo(x + Math.cos(th) * q, y + Math.sin(th) * q); } c.closePath(); };
  c.save(); c.lineJoin = 'round';
  if (wet > 0) { path(0, 1.1); c.fillStyle = rgba(col, .1 * wet * aC); c.fill(); path(4, 1.05); c.fillStyle = rgba(col, .12 * wet * aC); c.fill(); } // feathered wet front
  for (let k = 0; k < 2; k++) { // two body passes with a different edge each: they stack like a glaze
    const g = c.createRadialGradient(x, y, 0, x, y, R * 1.25);
    g.addColorStop(0, rgba(col, aC * .62 * lerp(1, .8, pool))); g.addColorStop(.55, rgba(col, aC * .62 * lerp(.95, .72, pool)));
    g.addColorStop(.85, rgba(col, aC * .62 * lerp(.8, 1, pool))); g.addColorStop(1, rgba(col, aC * .62));
    path(k * 2.3); c.fillStyle = g; c.fill();
    if (pool > 0) { c.save(); c.clip(); c.lineWidth = R * (.11 - .03 * k); c.strokeStyle = rgba(dark, .3 * pool * aC); c.stroke(); c.lineWidth = R * .03; c.strokeStyle = rgba(dark, .34 * pool * aC); c.stroke(); c.restore(); } // pooled rim (inside only)
  }
  if (pool > 0) { // granulation: pigment settling into the paper's tooth
    c.fillStyle = rgba(dark, .16 * pool);
    for (let i = 0; i < 46; i++) { const th = h(i + 100) * TAU, q = Math.sqrt(h(i + 200)) * .86 * rad(th, 0); c.fillRect(x + Math.cos(th) * q, y + Math.sin(th) * q, 1.2 + 2 * h(i + 300), 1.2 + 1.6 * h(i + 400)); }
  }
  const ns = o.splash ?? 4, land = ss(seg(p, .03, .16)); // satellite droplets thrown on landing
  for (let i = 0; i < ns && land > 0; i++) { const th = h(i + 500) * TAU, q = r * (1.08 + .4 * h(i + 520)); c.beginPath(); c.arc(x + Math.cos(th) * q, y + Math.sin(th) * q, r * (.025 + .04 * h(i + 540)) * land, 0, TAU); c.fillStyle = rgba(col, .7 * land * (o.a ?? .9)); c.fill(); }
  c.restore();
}

const _blob = new Map();
function blob(col) {
  let cv = _blob.get(col);
  if (!cv) {
    cv = createCanvas(128, 128); const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, rgba(col, 1)); g.addColorStop(.45, rgba(col, .62)); g.addColorStop(.8, rgba(col, .14)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); _blob.set(col, cv);
  }
  return cv;
}
/**
 * Paper-coloured mist band inside the rect (x, y, w, h): the style's eraser and its depth separator. p ∈ [0,1] density.
 * o.col (paper) · o.seed · o.t drift phase (pass seconds or f/fps for slow idle drift) · o.n blobs · o.core band solidity (0.8)
 */
export function mist(c, x, y, w, h, p, o = {}) {
  p = clamp(p); if (p <= 0) return;
  const col = o.col ?? PAPER, seed = o.seed ?? 1, t = o.t ?? 0, n = o.n ?? Math.max(6, Math.ceil(w / 110)), spr = blob(col);
  c.save();
  const g = c.createLinearGradient(0, y, 0, y + h), core = (o.core ?? .8) * p;
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(.35, rgba(col, core * .8)); g.addColorStop(.55, rgba(col, core)); g.addColorStop(.75, rgba(col, core * .8)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) {
    const hx = hash(seed * 3.7 + i), hy = hash(seed * 5.1 + i + 50), hr = hash(seed * 9.3 + i + 90);
    const rx = h * (1.1 + 1.5 * hr), ry = h * (.34 + .3 * hy);
    const bx = x + w * ((i + hx) / n) + Math.sin(t * .35 + hx * 6.28) * w * .025, by = y + h * (.5 + (hy - .5) * .5) + Math.sin(t * .27 + hr * 6.28) * h * .05;
    c.globalAlpha = p * (.35 + .4 * hr);
    c.drawImage(spr, bx - rx, by - ry, rx * 2, ry * 2);
  }
  c.restore();
}

// ---------- annotation layer ----------
const FACES = {
  hand: ['Caveat', 'Ink Free', 'Segoe Print', 'Bradley Hand ITC', 'Comic Sans MS'],
  serif: ['Cormorant Garamond', 'Palatino Linotype', 'Book Antiqua', 'Georgia', 'Cambria', 'Times New Roman'],
  mono: ['IBM Plex Mono', 'Consolas', 'Courier New'],
};
/** First registered face of a kind ('hand' | 'serif' | 'mono'), or a generic family. */
export const face = (kind = 'hand') => FACES[kind].find((f) => GlobalFonts.has(f)) ?? (kind === 'mono' ? 'monospace' : kind === 'serif' ? 'serif' : 'sans-serif');

/**
 * Hand-written note revealed left to right, letter by letter (the letter being written is clipped at the pen).
 * (x, y) = baseline start of the first line; '\n' breaks lines. o: size (44), font, weight, col, a (0.86), align, lineHeight, seed.
 * Returns {box, tip:[x,y]} in local coords (box for api layout logging, tip for a pen or leader start).
 */
export function hand(c, text, x, y, p = 1, o = {}) {
  const size = o.size ?? 44, col = o.col ?? INK, lines = String(text).split('\n'), lh = size * (o.lineHeight ?? 1.22), seed = o.seed ?? fnv(String(text)) % 997;
  c.save();
  c.font = `${o.weight ?? 400} ${size}px "${o.font ?? face('hand')}"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const widths = lines.map((l) => c.measureText(l).width), bw = Math.max(...widths);
  const total = lines.reduce((s, l) => s + l.length, 0) || 1, q = ss(clamp(p)) * .15 * total + clamp(p) * .85 * total; // eased ends, steady middle
  const lx = (li) => o.align === 'center' ? x - widths[li] / 2 : o.align === 'right' ? x - widths[li] : x;
  let done = 0, tip = [lx(0), y];
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li], ly = y + li * lh;
    for (let i = 0; i < line.length; i++, done++) {
      const k = q - done; if (k <= 0) break;
      const ch = line[i]; if (ch === ' ') continue;
      const cx = lx(li) + c.measureText(line.slice(0, i)).width, cw = c.measureText(ch).width;
      const jy = (hash(seed + done * 1.7) - .5) * size * .05, rot = (hash(seed + done * 3.1 + 9) - .5) * .045;
      c.save(); c.translate(cx, ly + jy); c.rotate(rot);
      if (k < 1) { c.beginPath(); c.rect(-size * .3, -size * 1.3, (cw + size * .3) * k + size * .3 * k, size * 1.9); c.clip(); }
      c.fillStyle = rgba(col, (o.a ?? .86) * (.88 + .12 * hash(seed + done * 5.3)));
      c.fillText(ch, 0, 0); c.restore();
      tip = [cx + cw * Math.min(1, k), ly];
    }
  }
  c.restore();
  const bx = o.align === 'center' ? x - bw / 2 : o.align === 'right' ? x - bw : x;
  return { box: { x: bx, y: y - size, w: bw, h: lh * (lines.length - 1) + size * 1.3 }, tip };
}

const _lead = new Map();
/**
 * Pen leader line from the note (x0, y0) to the subject (x1, y1), drawn to fraction p, with a small dot landing at the subject.
 * bend = sideways offset of the curve. o: w (2.4), col, a (0.8), dot (true), dotR (4).
 */
export function leader(c, x0, y0, x1, y1, p = 1, bend = 0, o = {}) {
  if (p <= 0) return;
  const col = o.col ?? INK2, a = o.a ?? .8, key = [x0, y0, x1, y1, bend, o.w ?? 2.4, col, a].join(',');
  let s = _lead.get(key);
  if (!s) {
    if (_lead.size > 256) _lead.clear();
    s = withSeed(autoSeed([[x0, y0], [x1, y1]], bend, 'leader'), () => mk(qcurve(x0, y0, x1, y1, bend, 16), o.w ?? 2.4, col, { prof: 'even', nb: 0, a, rough: .3 }));
    _lead.set(key, s);
  }
  c.save();
  drawS(c, s, eio(seg(p, 0, .9)));
  const d = o.dot === false ? 0 : ss(seg(p, .8, 1));
  if (d > 0) { c.beginPath(); c.arc(x1, y1, (o.dotR ?? 4) * d, 0, Math.PI * 2); c.fillStyle = rgba(col, a * d); c.fill(); }
  c.restore();
}

// ---------- style-frame cell ----------
let _sprig = null;
export function draw(ctx, t = 0, params = {}) {
  const p = params.p ?? 1;
  if (!_sprig) _sprig = withSeed(5, () => {
    const S = [], stem = mk(qctrl(120, 250, 100, 170, 128, 70, 14), 9, '#6b5a45', { prof: 'tip' });
    S.push(stem, edgeOf(stem, 1, 1.6, INK2, .7));
    for (let i = 0; i < 5; i++) clump(S, 118 + (i % 2 ? 26 : -24), 210 - i * 30, 16, 9, ['#7d9a5b', '#5f8054', '#a3b56e'], { dir: i % 2 ? -.5 : Math.PI + .5, spread: .5 });
    return S;
  });
  washPoly(ctx, [[10, 236], [70, 222], [150, 228], [230, 240], [230, 276], [10, 276]], '#b9b38a', .5, 3, 4, { smooth: true });
  drawList(ctx, _sprig, p);
  bloom(ctx, 186, 120, 26, '#c8372d', p, 3);
}
export function preview(ctx) { paper(ctx, 240, 280); draw(ctx, 0, {}); }
