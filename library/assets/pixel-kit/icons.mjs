import { sprite } from './pixel.mjs';
const P = { o: '#070B1E', g: '#4DD6C1', G: '#2E9C8C', w: '#FFFFFF', k: '#BFD4FF', K: '#6E8FD8', y: '#FFC531', Y: '#C9821F', r: '#E8553F', d: '#3A4A7A', b: '#9DB8F2', n: '#FF9F43' };
const def = (rows) => ({ frames: [rows], palette: P, w: rows[0].length, h: rows.length });
export const ICONS = {
  bill: def(['oooooooooo', 'ogggggggGo', 'ogGoggGggo', 'ogoggGoggo', 'ogGoggGggo', 'ogggggggGo', 'oooooooooo']),
  clock: def(['..oooooo..', '.okkkkkko.', 'okkkwkkkko', 'okkkwkkkko', 'okkkwwwkko', 'okkkkkkkko', 'okkkkkkkko', '.okkkkkko.', '..oooooo..']),
  phone: def(['.oooooo.', 'okkkkkko', 'odbbbbdo', 'odbbbbdo', 'odbbbbdo', 'odbbbbdo', 'odbbbbdo', 'odbbbbdo', 'okkkkkko', '.oookoo.']),
  calendar: def(['oooooooooo', 'orrrrrrrro', 'okkkkkkkko', 'okddkddkko', 'okkkkkkkko', 'okddkddkko', 'okkkkkkkko', 'oooooooooo']),
  cross: def(['...oo...', '..oyyo..', '..oyyo..', 'ooyyyyoo', 'oyyyyyyo', 'ooyyyyoo', '..oyyo..', '..oyyo..', '..oyyo..', '..oyyo..', '...oo...']),
  raindrop: def(['...o...', '..obo..', '..obo..', '.obbbo.', 'obwbbbo', 'obwbbbo', '.obbbo.', '..ooo..']),
  star: def(['.....oo.....', '.....yy.....', '....yyyy....', 'oyyyyywyyyyyo', '.oyyyyyyyyyo.', '..oyyyyyyyo..', '..oyyyooyyyo.', '.oyyo....oyyo', '..oo......oo.']),
  bow: def(['.oo....oo.', 'orroo.oorro', 'orrrroorrro', 'orrrrrrrro', '.orrroorro.', '...orro....', '..orrrro...', '.orro.orro.', '.oo....oo.']),
};
export function scaleIcon(tilt = 0) { // -1 left side down .. 1 right side down
  const W = 17, H = 15, g = Array.from({ length: H }, () => Array(W).fill('.'));
  const t = Math.round(tilt * 3);
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  for (let y = 3; y < 13; y++) set(8, y, 'k');
  for (let x = 5; x <= 11; x++) set(x, 13, 'K');
  set(8, 2, 'y');
  const yl = 3 + t, yr = 3 - t;
  for (let x = 1; x <= 15; x++) set(x, Math.round(3 + (x - 8) / 7 * -t), 'k');
  for (const [x0, y0] of [[1, yl], [15, yr]]) {
    for (let j = 1; j < 5; j++) set(x0, y0 + j, 'd');
    for (let i = -2; i <= 2; i++) set(x0 + i, y0 + 5, 'y');
  }
  return def(g.map((r) => r.join('')));
}
export const names = Object.keys(ICONS);
export function drawIcon(p, name, x, y, o = {}) { const d = name === 'scale' ? scaleIcon(o.tilt ?? 0) : ICONS[name]; if (d) sprite(p, d, x - (d.w >> 1), y - (d.h >> 1), o); }
export const preview = { params: {}, size: 200 };
export function draw(ctx, t) {
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(-100, -90);
  names.forEach((n, i) => { ctx.save(); ctx.translate(6 + (i % 4) * 48, 6 + Math.floor(i / 4) * 56); ctx.scale(4, 4); sprite(ctx, ICONS[n], 0, 0); ctx.restore(); });
  ctx.save(); ctx.translate(70, 125); ctx.scale(3, 3); sprite(ctx, scaleIcon(Math.sin(t * 3)), 0, 0); ctx.restore();
  ctx.restore();
}
