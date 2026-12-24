// Nautilus cutaway: logarithmic spiral r = 1.5*exp(b*theta), per-pixel shaded by (theta, position across the whorl).
// Cream/tan striped outer wall (brown tiger stripes), curved septa with siphuncle pores, pearly nacre in the open
// aperture chamber, lit top-left with a rim light. params: grow 0..1 (fraction of 2.6 turns), R = outer radius at grow 1, spin rad.
import { Raster, C, wrap } from './_px.mjs';
import { hash } from '../../../engine/lib/math.mjs';
export const preview = { params: { grow: 1, R: 17 }, size: 200 };
const TAU = Math.PI * 2, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ramp = (cols, v, x, y) => { v = Math.max(0, Math.min(0.999, v)) * (cols.length - 1); const i = Math.floor(v); return v - i > (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? cols[i + 1] : cols[i]; };
const BRO = [C.e0, C.e1, C.e2, C.k0], CRM = [C.e2, C.d3, C.d4, C.k3], CHM = [C.e2, C.d3, C.d4, C.k3], NAC = [C.b2, C.b3, C.i3, C.d4, C.w];
export const draw = wrap('spiralshell', (p, t, params, x, y) => {
  const { grow = 1, R = 17, spin = 0 } = { ...preview.params, ...params };
  const half = Math.ceil(R * 1.12) + 4, S = half * 2, ras = new Raster(S, S), cx = half, cy = half;
  const turns = 2.6, b = Math.log(R / 1.5) / (turns * TAU), th1 = grow * turns * TAU, DS = 0.5, qIn = Math.exp(-b * TAU);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = i - cx, dy = j - cy, rho = Math.hypot(dx, dy); if (rho < 1.2) continue;
    const st = Math.log(rho / 1.5) / b, ph = Math.atan2(dy, dx) - spin;
    let d = (ph - st) % TAU; if (d < 0) d += TAU;
    const th = st + d; if (th > th1 || th < -0.3) continue;
    const rOut = 1.5 * Math.exp(b * th), rIn = rOut * qIn, wd = rOut - rIn, w = (rho - rIn) / wd;
    const th1e = th1 - 0.32 * Math.sin(Math.PI * Math.max(0, Math.min(1, w))); if (th > th1e) continue; // curved aperture edge
    const lit = -(dx + dy) * 0.7071 / rho * 0.5 + 0.5, wallW = Math.max(0.13, 1.4 / wd);
    const sp = (th / 0.36 + 0.25 * Math.sin(th * 2.3 + w * 4)) % 1, stripe = (sp + 1) % 1 < 0.5;
    const arc = th1e - th; // distance back from the open mouth (rad)
    let col;
    if (w > 1 - wallW || w < wallW * 0.5) { // striped wall: outer face lit by radial normal
      const outer = w > 0.5, v = outer ? 0.2 + 0.75 * lit : 0.15 + 0.4 * lit;
      col = stripe ? ramp(BRO, v * 0.85, i, j) : ramp(CRM, v, i, j);
      if (outer && w > 1 - 1.2 / wd && arc > 0.05 && lit > 0.7) col = stripe ? C.e2 : C.k3; // glossy edge
    } else { // closed chambers with curved septa
      const tq = (th + 0.35 * (w - 0.5)) / DS, fr = tq - Math.floor(tq), dome = Math.sin(Math.PI * fr);
      if (arc >= 1.05 && rho > 7 && fr * DS * rho < 0.95) col = w > 0.2 && w < 0.3 ? C.d4 : C.e1; // septum (+ siphuncle pore)
      else {
        const v = 0.3 + 0.4 * dome + 0.3 * lit * dome - 0.3 * Math.pow(1 - w, 2) * 1.2;
        if (arc < 1.05) { const dk = 0.35 + 0.65 * w, ss = ((th / 0.36 + 0.5 * w + 0.25 * Math.sin(th * 2.3)) % 1 + 1) % 1 < 0.5; col = ss ? ramp(BRO, (0.25 + 0.55 * lit) * dk, i, j) : ramp(CHM, (0.3 + 0.6 * lit) * dk + 0.15, i, j); } // body chamber: stripes, darker inward
        else col = ramp(CHM, v, i, j);
      }
    }
    { const tt = t + spin * 24; { const m0 = arc * rho; if (m0 > 1.1 && m0 < 3.1 && Math.sin(ph * 4 + tt * 0.35) > 0.93) col = C.w; } // pearl-lip shimmer, travels around the mouth
      if (w > 0.8 && w < 1 && lit > 0.45 && Math.abs(th - ((tt * 0.045) % (th1 + 0.01))) < 0.1 && arc > 0.1) col = Math.abs(th - ((tt * 0.045) % (th1 + 0.01))) < 0.05 ? C.w : C.d4; } // glint travelling the spiral
    { const m = arc * rho; if (m < 1.1) col = C.w; else if (m < 2.1) col = ramp([C.d4, C.i3, C.w], 0.4 + 0.3 * Math.sin(w * 6), i, j); else if (m < 3.1 && w > 0.06 && w < 1 - wallW) col = C.d4; } // pearly lip, 3 px
    ras.set(i, j, col);
  }
  { const tt = t + spin * 24; for (let i = 0; i < 3; i++) { // 4-point twinkles on the outer wall, 8 f life
    const per = 30 + i * 9, ph = (((tt + hash('st', i) * per) % per) + per) % per; if (ph >= 8) continue;
    const th = th1 - 1.2 - hash('sq', i) * 4.5, ro = 1.5 * Math.exp(b * th) * (1 - 0.13), px = cx + ro * Math.cos(th + spin), py = cy + ro * Math.sin(th + spin), L = ph < 3 ? 1 : ph < 6 ? 2 : 1;
    ras.set(px, py, C.w); for (let m = 1; m <= L; m++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ras.set(px + dx * m, py + dy * m, m === 1 ? C.d4 : C.b3);
  } }
  ras.finish(p, Math.round(x - half), Math.round(y - half), { outline: C.n0, rim: C.w });
});
