// Ornate stellar-dendrite snowflake, seeded + deterministic. params: seed, growth 0..1, R (max radius px), spin (rad about the view axis),
// tilt (rad, rotation about the x-axis: y-scale cos(tilt), faces darken when back-facing), t (frame, drives glint twinkle).
// growth order: hex plate -> arms (sectored plate segments) -> side branches -> end plates + sub-branches.
// Ice shading: i0 core lines, i1/i2 faces, i3/w highlights, 1-px rim light via Raster.finish (top-left).
import { hash } from '../../../engine/lib/math.mjs';
import { Raster, C, wrap } from './_px.mjs';

const cl = (v) => Math.max(0, Math.min(1, v));
const BK = { [C.w]: C.i2, [C.i3]: C.i1, [C.i2]: C.i0, [C.i1]: C.b0, [C.i0]: C.n3 }; // back-facing palette
const D = Math.PI / 180;
// Six seeded variants of one family (chunky solid arms, arrowhead tips, paired V branches ~58deg, hex/star hub, ring hole, bisector diamond plates).
// hub: r (arm-axis radius, R units), r2 (bisector radius), hole; br: [pos, len, branch-arrow?]; tip: [start, half-width]; pl: bisector plates [r0, r1, half-width]
const VAR = [
  { hub: [0.27, 0.21, 0.095], br: [[0.34, 0.30, 1], [0.52, 0.24, 1], [0.68, 0.16, 1]], tip: [0.76, 0.080], pl: [[0.18, 0.40, 0.062]], ang: 58 }, // 0 hero: richest
  { hub: [0.17, 0.17, 0], br: [[0.42, 0.26, 0], [0.60, 0.18, 0]], tip: [0.66, 0.115], pl: [[0.15, 0.46, 0.06], [0.50, 0.64, 0.05]], ang: 56 },
  { hub: [0.25, 0.19, 0.095], br: [[0.40, 0.28, 0], [0.58, 0.22, 0], [0.74, 0.14, 0]], tip: [0.84, 0.065], pl: [], ang: 60 },
  { hub: [0.34, 0.34, 0], br: [[0.52, 0.22, 1], [0.70, 0.14, 0]], tip: [0.72, 0.10], pl: [[0.22, 0.56, 0.075]], ang: 62 },
  { hub: [0.30, 0.22, 0.12], br: [[0.46, 0.26, 1], [0.66, 0.18, 0]], tip: [0.74, 0.085], pl: [[0.26, 0.48, 0.05]], ang: 55 },
  { hub: [0.20, 0.13, 0], br: [[0.50, 0.30, 1]], tip: [0.78, 0.07], pl: [], ang: 52 },
  { hub: [0.52, 0.46, 0.15], br: [[0.66, 0.16, 0]], tip: [0.74, 0.07], pl: [[0.2, 0.86, 0.085]], ang: 60 }, // 6 plate with ridges
  { hub: [0.16, 0.12, 0], br: [[0.22, 0.26, 0], [0.36, 0.26, 0], [0.50, 0.22, 0], [0.64, 0.18, 0], [0.78, 0.12, 0]], tip: [0.92, 0.04], pl: [], ang: 42 }, // 7 fernlike dendrite
  { hub: [0.46, 0.40, 0.12], br: [[0.62, 0.20, 0]], tip: [0.70, 0.14], pl: [[0.12, 0.6, 0.11], [0.62, 0.9, 0.06]], ang: 60 }, // 8 sectored plate
  { hub: [0.2, 0.2, 0], br: [], tip: [0.62, 0.30], pl: [], ang: 60, arms: [0, 3], sh: 0.13 }, // 9 capped column (side view)
  { hub: [0.2, 0.15, 0], br: [[0.30, 0.42, 0], [0.56, 0.30, 0]], tip: [0.80, 0.09], pl: [], ang: 50, bw: 0.07 }, // 10 broad-branch
];

export function flakeRaster(params = {}) {
  const { seed = 'flake', growth = 1, R = 17, spin = 0, tilt = 0, t = 0 } = params;
  const g = cl(growth), size = R * 2 + 5, cx = R + 2, cy = R + 2, raster = new Raster(size, size);
  const cs = Math.cos(tilt), back = cs < 0, ys = (back ? -1 : 1) * Math.max(0.18, Math.abs(cs));
  const col = (c) => (back ? BK[c] || c : c);
  const sp = Math.cos(spin), ss = Math.sin(spin);
  const V = VAR[seed === 'hero' ? 0 : Number.isInteger(params.variant) ? params.variant % VAR.length : Math.floor(hash('fv' + seed, 1) * VAR.length) % VAR.length];
  const lv = R >= 40 ? 3 : R >= 22 ? 2 : 1, th = R >= 40 ? 3 : 2, hw = th / 2 - 0.1; // stroke thickness in low-res px (screen-space, survives tilt)
  const m = new Raster(size, size); // mask: 1 body, 2 plate
  let arm = 0;
  const T = (x, y) => { const a = arm * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), X = x * c - y * s, Y = x * s + y * c; return [cx + X * sp - Y * ss, cy + (X * ss + Y * sp) * ys]; };
  // strip: from local a along unit dir d, length L; stops [t, halfwidth px]; widths are measured on screen so tilt never thins strokes
  const strip = (a, d, L, stops, code = 1) => {
    if (L <= 0.2) return;
    const P0 = T(a[0], a[1]), P1 = T(a[0] + d[0] * L, a[1] + d[1] * L);
    let dx = P1[0] - P0[0], dy = P1[1] - P0[1]; const l = Math.hypot(dx, dy);
    if (l < 0.6) { dx = 0; dy = 0.6; } // collapsed edge-on: keep a fat blob
    const nl = Math.hypot(dx, dy), nx = -dy / nl, ny = dx / nl;
    const Lf = stops.map(([u, w]) => [P0[0] + dx * u + nx * w, P0[1] + dy * u + ny * w]), Rt = stops.map(([u, w]) => [P0[0] + dx * u - nx * w, P0[1] + dy * u - ny * w]);
    m.fillPoly(Lf.concat(Rt.reverse()), code);
    if (code === 1) m.set(P0[0], P0[1], 1);
  };
  const gP = cl(g / 0.22), gA = cl((g - 0.12) / 0.4), La = gA * R;
  const jit = (i, n) => 0.92 + 0.16 * hash('fl' + seed, i, n);
  const u3 = gA > 0.999 ? cl((g - 0.5) / 0.2) : 0;
  const ang = (V.ang + 4 * (hash('fl' + seed, 9) - 0.5)) * D, ca = Math.cos(ang), sa = Math.sin(ang);
  const hs = Math.max(hw, (V.sh || 0) * R), nb = lv === 1 ? 1 : lv === 2 ? Math.min(2, V.br.length) : V.br.length;
  for (const aa of V.arms || [0, 1, 2, 3, 4, 5]) {
    arm = aa;
    // bisector diamond plates (under everything), one per arm at +30deg
    if (lv >= 3 && gA > 0.5) V.pl.forEach(([r0, r1, w], i) => {
      const u = cl((g - 0.45 - i * 0.05) / 0.2); if (u <= 0) return;
      const L = (r1 - r0) * R * u; strip([Math.cos(30 * D) * r0 * R, Math.sin(30 * D) * r0 * R], [Math.cos(30 * D), Math.sin(30 * D)], L, [[0, 0], [0.5, w * R], [1, 0]], 2);
    });
    // paired V side-branches
    for (let i = 0; i < nb; i++) {
      const [s, len, arrow] = V.br[i], u = cl((g - 0.34 - i * 0.07) / 0.25); if (u <= 0 || s * R > La) continue;
      const bw = Math.max(0.65, hw - 0.25, (V.bw || 0) * R), L = len * R * jit(i, 1) * u, o = [s * R, 0];
      for (const sg of [1, -1]) {
        const d = [ca, sg * sa];
        if (arrow && lv >= 2 && u > 0.6) strip(o, d, L, [[0, bw], [0.62, bw], [0.8, bw + 1.3], [1, 0]]);
        else strip(o, d, L, [[0, bw], [0.85, bw], [1, 0.3]]);
      }
    }
    // arm shaft + arrowhead/diamond tip
    const ts = V.tip[0] * R, tw = Math.max(hs + 1.2, V.tip[1] * R);
    strip([0, 0], [1, 0], Math.min(La, ts), [[0, hs + 0.4], [0.3, hs], [1, hs]]);
    if (u3 > 0) strip([ts, 0], [1, 0], (R - ts) * u3 + 0.5, [[0, hw], [0.4, tw], [1, 0]]);
    else if (La > ts) strip([ts, 0], [1, 0], La - ts, [[0, hw], [1, hw * 0.5]]);
  }
  // hub: notched hex/star plate with optional ring hole (cut-out shows the night through it)
  arm = 0;
  const hr = V.hub[0] * R * (0.15 + 0.85 * gP) * (gP > 0 ? 1 : 0);
  if (hr > 0.5) {
    const hr2 = V.hub[1] * R * (0.15 + 0.85 * gP), pts = [];
    for (let i = 0; i < 12; i++) { const a = i * 30 * D, r = i % 2 ? hr2 : hr; pts.push(T(Math.cos(a) * r, Math.sin(a) * r)); }
    m.fillPoly(pts, 1); m.set(cx, cy, 1);
    const hole = V.hub[2] * R * gP;
    if (hole >= 2.2 && lv >= 2) for (let j = -Math.ceil(hole); j <= Math.ceil(hole); j++) for (let i = -Math.ceil(hole); i <= Math.ceil(hole); i++) {
      const px = Math.round(cx + i), py = Math.round(cy + j); if (i * i + (j / ys) * (j / ys) <= hole * hole) m.a[py * size + px] = null;
    }
  }
  // ice slab: extrude the silhouette 1px (face-on drop edge) up to 2-3px (edge-on), toward screen-down/right
  const ef = 1 - Math.abs(cs), dep = th, nd = 1 + ef * (dep - 1), sl = new Raster(size, size);
  for (let st = 1; st <= Math.ceil(nd); st++) {
    const sc = Math.min(st, nd), ox = Math.round(sc * (1 - ef)), oy = Math.max(1, Math.round(sc));
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (m.a[j * size + i] && !m.get(i + ox, j + oy)) sl.set(i + ox, j + oy, 1);
  }
  // depth pass: lit top-left edge, shaded bottom-right edge, body i2, plates i1
  const has = (x, y) => !!m.get(x, y);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = m.a[j * size + i]; if (!k) continue;
    const litE = !has(i, j - 1) || !has(i - 1, j), shE = !has(i, j + 1) || !has(i + 1, j);
    const c = litE ? (k === 2 ? C.i2 : C.i3) : shE ? (k === 2 ? C.i0 : C.i1) : (k === 2 ? C.i1 : C.i2);
    raster.set(i, j, col(c));
  }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (sl.a[j * size + i] && !raster.a[j * size + i]) raster.set(i, j, col(!sl.get(i, j + 1) && !m.get(i, j + 1) ? C.i0 : C.i1));
  // glints: a fixed spark on the lit hub edge + twinkling crosses on 3 seeded arm spots (4-frame blink)
  if (g > 0.85 && R >= 20) { arm = 0; const q = T(-0.12 * R, -0.12 * R); raster.set(q[0], q[1], col(C.w)); }
  if (g > 0.85) for (let i = 0; i < 3; i++) {
    const ph = (((t + hash('gl' + seed, i) * 70) % 70) + 70) % 70; if (ph > 4) continue;
    arm = Math.floor(hash('ga' + seed, i) * 6); const q = T(R * (0.42 + 0.2 * i), 0), r = ph < 2 ? 1 : 2;
    raster.set(q[0], q[1], col(C.w)); if (ph < 4) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) raster.set(q[0] + dx * r, q[1] + dy * r, col(C.i3));
  }
  // shine: specular glints sweeping along arms as they spin (palette whites/pale blue) + plus-shaped tip twinkles (8 f pop/fade)
  if (g > 0.85 && R >= 9) {
    const on = (x, y) => !!raster.get(Math.round(x), Math.round(y)), sw = Math.min(R >= 40 ? 3 : 2, 6);
    for (let i = 0; i < sw; i++) {
      arm = Math.floor(hash('sa' + seed, i) * 6); const u = (((t * (0.022 + 0.006 * i) + hash('sb' + seed, i)) % 1) + 1) % 1, a = (0.16 + 0.68 * u) * R;
      const q = T(a, 0), q2 = T(a - 1.6, 0), q3 = T(a - 3.2, 0), k = Math.sin(Math.PI * u);
      if (k < 0.15 || !on(q[0], q[1])) continue;
      raster.set(q[0], q[1], col(C.w)); if (on(q2[0], q2[1])) raster.set(q2[0], q2[1], col(C.i3)); if (k > 0.5 && on(q3[0], q3[1])) raster.set(q3[0], q3[1], col(C.i2));
    }
    if (R >= 14) for (let i = 0; i < 3; i++) { // tip twinkle: 3x3 cross growing to 5x5, C.w full for 6 f, then fading 8 f
      const per = 34 + i * 7, ph = (((t + hash('tw' + seed, i) * per) % per) + per) % per; if (ph >= 14) continue;
      arm = Math.floor(hash('tt' + seed, i) * 6); const q = T(R * (0.86 - 0.08 * (i & 1)), 0), rr = ph < 2 ? 1 : ph < 11 ? 2 : 1, c = ph < 6 ? C.w : ph < 8 ? C.i3 : ph < 11 ? C.i2 : C.i1;
      raster.set(q[0], q[1], col(ph < 12 ? C.w : C.i3)); for (let m = 1; m <= rr; m++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) raster.set(q[0] + dx * m, q[1] + dy * m, col(c));
    }
  }
  return { raster, size, back };
}

export const preview = { params: { seed: 'a', growth: 1, R: 17 }, size: 200 };
export const draw = wrap('snowflake', (p, t, params, x, y) => {
  const spin = params.spin ?? (params.autoSpin ? t * 0.4 : 0);
  const { raster, size, back } = flakeRaster({ ...preview.params, ...params, spin });
  raster.finish(p, Math.round(x - size / 2), Math.round(y - size / 2), { outline: C.n0, rim: back ? C.i1 : params.rim ?? C.w });
});
export const unique = (i) => 'flake' + i; // "no two alike": seed per flake
export const _hash = hash;
