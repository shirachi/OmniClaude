// Sunflower phyllotaxis: Vogel spiral, seed n at angle n*137.508 deg, radius c*sqrt(n). params: seeds, grow 0..1 (seeds appear in order), petals 0..1.
// Petals use dusk orange (gold reserved). Seeds: earthy ramp.
import { Raster, C, wrap } from './_px.mjs';
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export function seedPos(n, c = 1.15) { const a = n * GOLDEN, r = c * Math.sqrt(n); return [r * Math.cos(a), r * Math.sin(a)]; }
export const preview = { params: { seeds: 160, grow: 1, petals: 1, R: 17 }, size: 200 };
export const draw = wrap('sunflower', (p, t, params, x, y) => {
  const { seeds = 160, grow = 1, petals = 1, R = 17, spin = 0 } = { ...preview.params, ...params };
  const S = R * 2 + 6, ras = new Raster(S, S), cx = S / 2, cy = S / 2, c = (R - 3) / Math.sqrt(seeds);
  const np = 18, pr = R + 1;
  if (petals > 0) for (let i = 0; i < np; i++) {
    const a = spin + (i / np) * Math.PI * 2, l = pr * petals;
    ras.line(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6), cx + Math.cos(a) * l, cy + Math.sin(a) * l, i % 2 ? C.d2 : C.d3);
    ras.set(cx + Math.cos(a) * l, cy + Math.sin(a) * l, C.d4);
  }
  ras.disc(cx, cy, R - 5, C.e0);
  const n = Math.floor(seeds * grow);
  for (let i = 1; i <= n; i++) {
    const [sx, sy] = seedPos(i, c), a = i * GOLDEN;
    ras.set(cx + sx * Math.cos(spin) - sy * Math.sin(spin), cy + sx * Math.sin(spin) + sy * Math.cos(spin), i % 13 === 0 ? C.e2 : i % 3 === 0 ? C.e1 : C.e2 );
    if (a < 0) ras.set(cx, cy, C.e1);
  }
  ras.finish(p, Math.round(x - S / 2), Math.round(y - S / 2), { outline: C.n0, rim: C.d4 });
});
