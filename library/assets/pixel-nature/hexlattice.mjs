// Hexagonal ice lattice (outline hexes + vertex dots). params: rings (cell rings around centre), r (cell radius px),
// reveal 0..1 (cells light up from the centre outward), pulse (0..1 flash on the newest ring).
import { Raster, C, wrap } from './_px.mjs';
export function hexCorners(cx, cy, r, rot = Math.PI / 6) { return [0, 1, 2, 3, 4, 5].map((i) => [cx + r * Math.cos(rot + (i * Math.PI) / 3), cy + r * Math.sin(rot + (i * Math.PI) / 3)]); }
export function axialCells(rings) { const out = []; for (let q = -rings; q <= rings; q++) for (let s = -rings; s <= rings; s++) { const rr = -q - s; if (Math.abs(rr) <= rings) out.push({ q, r: rr, ring: Math.max(Math.abs(q), Math.abs(rr), Math.abs(s)) }); } return out; }
export const preview = { params: { rings: 2, r: 5, reveal: 1 }, size: 200 };
export const draw = wrap('hexlattice', (p, t, params, x, y) => {
  const { rings = 2, r = 5, reveal = 1, pulse = 0 } = { ...preview.params, ...params };
  const W = Math.ceil(r * Math.sqrt(3) * (rings * 2 + 1.5)), H = Math.ceil(r * (rings * 3 + 2.5)), ras = new Raster(W, H), cx = W / 2, cy = H / 2;
  const maxRing = rings + 1, shown = reveal * maxRing;
  for (const c of axialCells(rings)) {
    if (c.ring > shown) continue;
    const px = cx + r * Math.sqrt(3) * (c.q + c.r / 2), py = cy + r * 1.5 * c.r, newest = c.ring > shown - 1;
    const col = newest ? (pulse > 0.5 ? C.w : C.i3) : c.ring === 0 ? C.i3 : C.i2;
    const k = hexCorners(px, py, r);
    for (let i = 0; i < 6; i++) { const a = k[i], b = k[(i + 1) % 6]; ras.line(a[0], a[1], b[0], b[1], col); }
    for (const v of k) ras.set(v[0], v[1], C.w);
    if (c.ring === 0) ras.disc(px, py, 1, C.i1);
  }
  ras.finish(p, Math.round(x - W / 2), Math.round(y - H / 2), { outline: C.n0, rim: null });
});
