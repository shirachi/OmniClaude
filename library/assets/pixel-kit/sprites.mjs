// One PERSON as string-matrix sprites, built deterministically from part specs.
import { sprite } from './pixel.mjs';
const PAL = { o: '#070B1E', s: '#F2C4A0', S: '#D99A78', h: '#7A4A1E', g: '#C9CEDB', e: '#070B1E', c: '#6E8FD8', C: '#4A66B0', p: '#3A4A7A', b: '#C9821F', B: '#7A4A1E', k: '#9DB8F2', w: '#FFFFFF' };
function build(spec, f, extra = {}) {
  const { hw, hh, bw, bh, lh, hair, shirt = 'c', stoop = 0, arms = 1 } = spec;
  const W = hw + 10, cx = Math.floor(W / 2), H = hh + bh + lh + 3;
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const bob = (f % 2 === 1 && spec.bob !== 0) ? 1 : 0;
  const top = 2 + bob;
  const hx = cx - (hw >> 1) + stoop;
  rect(hx, top, hw, hh, 's');
  rect(hx, top, hw, Math.max(1, Math.round(hh * 0.35)), hair);
  const ey = top + hh - Math.max(2, Math.round(hh * 0.4));
  set(hx + 1, ey, 'e'); set(hx + hw - 2, ey, 'e');
  const by = top + hh, bx = cx - (bw >> 1) + (stoop ? 1 : 0);
  rect(bx, by, bw, bh, shirt);
  const al = Math.max(2, bh - 1);
  if (arms && extra.gesture == null) {
    const sw = [0, 1, 0, -1][f % 4] * (spec.swing ?? 1);
    rect(bx - 1, by + (sw > 0 ? 1 : 0), 1, al, shirt); rect(bx + bw, by + (sw < 0 ? 1 : 0), 1, al, shirt);
    set(bx - 1, by + al + (sw > 0 ? 1 : 0), 's'); set(bx + bw, by + al + (sw < 0 ? 1 : 0), 's');
  }
  const ly = by + bh, lw = Math.max(1, bw >> 1);
  const ph = f % 4; const lA = ph === 1 ? 1 : 0, rA = ph === 3 ? 1 : 0;
  rect(bx, ly, lw, lh - lA, 'p'); rect(bx + bw - lw, ly, lw, lh - rA, 'p');
  if (extra.backpack) rect(bx - 2, by, 2, Math.max(3, bh - 1), 'b');
  if (extra.briefcase) { rect(bx + bw, by + bh - 1, 4, 3, 'b'); set(bx + bw + 1, by + bh - 2, 'B'); set(bx + bw + 2, by + bh - 2, 'B'); }
  if (extra.cane) { const kx = bx + bw + 2; for (let y = by + 3; y < H - 2; y++) set(kx, y, 'B'); set(kx - 1, by + 3, 'B'); set(bx + bw, by + 2, shirt); set(bx + bw + 1, by + 3, 's'); }
  if (extra.gesture != null) { // palms-up mitten hands bobbing alternately
    const up = [[1, 0], [0, 0], [0, 1], [0, 0]][extra.gesture];
    const ay = (u) => by + 3 - (u ? 2 : 0);
    const yl = ay(up[0]), yr = ay(up[1]);
    rect(bx - 2, yl + 1, 2, 1, shirt); rect(bx - 4, yl, 2, 2, 's'); set(bx - 4, yl - 1, 's'); set(bx - 3, yl - 1, 'S');
    rect(bx + bw, yr + 1, 2, 1, shirt); rect(bx + bw + 2, yr, 2, 2, 's'); set(bx + bw + 3, yr - 1, 's'); set(bx + bw + 2, yr - 1, 'S');
  }
  const filled = (X, Y) => X >= 0 && X < W && Y >= 0 && Y < H && g[Y][X] !== '.';
  const o = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!filled(x, y) && (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1))) o[y][x] = 'o';
  return o.map((r) => r.join(''));
}
function make(spec, nf, extra) {
  const frames = []; for (let f = 0; f < nf; f++) frames.push(build(spec, f, typeof extra === 'function' ? extra(f) : extra));
  return { frames, palette: { ...PAL }, w: frames[0][0].length, h: frames[0].length };
}
export const PEOPLE = {
  baby: make({ hw: 5, hh: 4, bw: 3, bh: 1, lh: 1, hair: 'h', arms: 0 }, 2, {}),
  toddler: make({ hw: 6, hh: 5, bw: 3, bh: 2, lh: 2, hair: 'h' }, 4, {}),
  kid10: make({ hw: 7, hh: 7, bw: 4, bh: 4, lh: 3, hair: 'h' }, 4, {}),
  teen: make({ hw: 6, hh: 6, bw: 5, bh: 6, lh: 5, hair: 'h' }, 4, {}),
  adultBackpack: make({ hw: 6, hh: 5, bw: 6, bh: 8, lh: 7, hair: 'h', shirt: 'C' }, 4, { backpack: 1 }),
  adultBriefcase: make({ hw: 6, hh: 5, bw: 6, bh: 8, lh: 7, hair: 'h', shirt: 'p' }, 4, { briefcase: 1 }),
  elder: make({ hw: 6, hh: 5, bw: 5, bh: 7, lh: 6, hair: 'g', shirt: 'k', stoop: 1, swing: 0 }, 2, { cane: 1 }),
};
export const SIX_SEVEN = make({ hw: 7, hh: 7, bw: 4, bh: 4, lh: 3, hair: 'h', bob: 0 }, 4, (f) => ({ gesture: f }));
export const walkFrame = (def, f) => Math.floor(f / 3) % def.frames.length;
const MAP = { adult_backpack: 'adultBackpack', adult_briefcase: 'adultBriefcase' };
export function drawPerson(p, name, x, feetY, f = 0, o = {}) {
  const n = MAP[name] ?? name; const d = n === 'six_seven' ? SIX_SEVEN : PEOPLE[n]; if (!d) return;
  sprite(p, d, x - (d.w >> 1), feetY - d.h + 1, { frame: n === 'six_seven' ? Math.floor(f / 6) : walkFrame(d, f), ...o });
}
export const expressions = ['baby', 'toddler', 'kid10', 'six_seven', 'teen', 'adult_backpack', 'adult_briefcase', 'elder'].map((name) => ({ name }));
export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  const n = MAP[params.expression] ?? params.expression ?? 'adultBackpack';
  const d = n === 'six_seven' ? SIX_SEVEN : PEOPLE[n]; if (!d) return;
  const s = 6;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.translate(-Math.round(d.w * s / 2), -Math.round(d.h * s / 2) - 20); ctx.scale(s, s);
  sprite(ctx, d, 0, 0, { frame: Math.floor((params.f ?? t * 30) / 6) });
  ctx.restore();
}
