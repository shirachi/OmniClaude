// Honeycomb: filled hex cells with dusk-orange wax ramp (NOT gold; gold is reserved for the Designer). params: rings, r, fill 0..1 (cells fill outward), seed.
import { Raster, C, wrap } from './_px.mjs';
import { hexCorners, axialCells } from './hexlattice.mjs';
import { hash } from '../../../engine/lib/math.mjs';
export const preview = { params: { rings: 2, r: 6, fill: 1 }, size: 200 };
export const draw = wrap('honeycomb', (p, t, params, x, y) => {
  const { rings = 2, r = 6, fill = 1, seed = 'hc' } = { ...preview.params, ...params };
  const W = Math.ceil(r * Math.sqrt(3) * (rings * 2 + 1.5)), H = Math.ceil(r * (rings * 3 + 2.5)), ras = new Raster(W, H), cx = W / 2, cy = H / 2;
  const shown = fill * (rings + 1);
  for (const c of axialCells(rings)) {
    if (c.ring > shown) continue;
    const px = cx + r * Math.sqrt(3) * (c.q + c.r / 2), py = cy + r * 1.5 * c.r;
    const honey = hash(seed, c.q, c.r) < 0.55, k = hexCorners(px, py, r - 0.5);
    ras.fillPoly(k, honey ? C.d3 : C.d2);                       // wax wall tone vs honey fill
    ras.fillPoly(hexCorners(px, py, r - 2.5), honey ? C.d4 : C.d1);
    for (let i = 0; i < 6; i++) { const a = k[i], b = k[(i + 1) % 6]; ras.line(a[0], a[1], b[0], b[1], C.d0); }
    ras.set(px - 1, py - 1, C.w);                               // highlight pixel
  }
  ras.finish(p, Math.round(x - W / 2), Math.round(y - H / 2), { outline: C.n0, rim: C.d4 });
});
