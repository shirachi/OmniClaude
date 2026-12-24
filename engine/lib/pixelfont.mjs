// Pixel bitmap font for the pixel3d look (own design, CC0): 5×9 cells (caps 5×7 from text.mjs + lowercase with descenders).
// Text is drawn on the same grid as the 3D plates (grid = 1080 / buffer width: 4 → 270 px buffer, 3 → 360 px), with a 1-cell
// black outline, so captions and HUD read exactly like the references (sentence case, outlined, no plate).
import { clamp } from './math.mjs';

const G = {
  "A": '.###.#...##...#######...##...##...#..........', "B": '####.#...##...#####.#...##...#####...........', "C": '.###.#...##....#....#....#...#.###...........', "D": '####.#...##...##...##...##...#####...........',
  "E": '######....#....####.#....#....#####..........', "F": '######....#....####.#....#....#..............', "G": '.###.#...##....#.####...##...#.####..........', "H": '#...##...##...#######...##...##...#..........',
  "I": '.###...#....#....#....#....#...###...........', "J": '..###...#....#....#....##..#..##.............', "K": '#...##..#.#.#..##...#.#..#..#.#...#..........', "L": '#....#....#....#....#....#....#####..........',
  "M": '#...###.###.#.##.#.##...##...##...#..........', "N": '#...###..##.#.##..###...##...##...#..........', "O": '.###.#...##...##...##...##...#.###...........', "P": '####.#...##...#####.#....#....#..............',
  "Q": '.###.#...##...##...##.#.##..#..##.#..........', "R": '####.#...##...#####.#.#..#..#.#...#..........', "S": '.#####....#.....###.....#....#####...........', "T": '#####..#....#....#....#....#....#............',
  "U": '#...##...##...##...##...##...#.###...........', "V": '#...##...##...##...##...#.#.#...#............', "W": '#...##...##...##.#.##.#.##.#.#.#.#...........', "X": '#...##...#.#.#...#...#.#.#...##...#..........',
  "Y": '#...##...#.#.#...#....#....#....#............', "Z": '#####....#...#...#...#...#....#####..........', "0": '.###.#...##..###.#.###..##...#.###...........', "1": '..#...##....#....#....#....#...###...........',
  "2": '.###.#...#....#...#...#...#...#####..........', "3": '####.....#....#.###.....#....#####...........', "4": '...#...##..#.#.#..#.#####...#....#...........', "5": '######....####.....#....##...#.###...........',
  "6": '.###.#....#....####.#...##...#.###...........', "7": '#####....#...#...#...#....#....#.............', "8": '.###.#...##...#.###.#...##...#.###...........', "9": '.###.#...##...#.####....#....#.###...........',
  ".": '..........................##...##............', ",": '.....................##....#...#.............', "?": '.###.#...#....#...#...#.........#............', "!": '..#....#....#....#....#.........#............',
  ":": '......##...##.........##...##................', "-": '................###..........................', "(": '...#...#...#....#....#.....#.....#...........',
  ")": '.#.....#.....#....#....#...#...#.............', "/": '....#...#....#...#...#....#...#..............', "&": '.##..#..#.#.#...#...#.#.##..#..##.#..........', "a": '...........###.....#.#####...#.####..........',
  "b": '#....#....####.#...##...##...#####...........', "c": '...........#####....#....#.....####..........', "d": '....#....#.#####...##...##...#.####..........', "e": '...........###.#...#######.....####..........',
  "f": '..##..#...####..#....#....#....#.............', "g": '...........#####...##...##...#.####....#.###.', "h": '#....#....####.#...##...##...##...#..........', "i": '..#........##....#....#....#...###...........',
  "j": '...#........##....#....#....#....#.#..#..##..', "k": '#....#....#..#.#.#..##...#.#..#..#...........', "l": '.##....#....#....#....#....#...###...........', "m": '..........##.#.#.#.##.#.##.#.##.#.#..........',
  "n": '..........####.#...##...##...##...#..........', "o": '...........###.#...##...##...#.###...........', "p": '..........####.#...##...##...#####.#....#....', "q": '...........#####...##...##...#.####....#....#',
  "r": '..........#.##.##..##....#....#..............', "s": '...........#####.....###.....#####...........', "t": '.#....#...####..#....#....#..#..##...........', "u": '..........#...##...##...##..##.##.#..........',
  "v": '..........#...##...##...#.#.#...#............', "w": '..........#...##...##.#.##.#.#.#.#...........', "x": '..........#...#.#.#...#...#.#.#...#..........', "y": '..........#...##...##...##...#.####....#.###.',
  "z": '..........#####...#...#...#...#####..........', ";": '......##...##........##...##....#...#........', "%": '##...##..#...#...#...#...#..##...##..........', "$": '..#...#####.#...###...#.#####...#............',
  "+": '.......#....#..#####..#....#.................', "=": '..........#####.....#####....................', "#": '.#.#..#.#.#####.#.#.#####.#.#..#.#...........', "*": '.....#.#.#.###.#####.###.#.#.#...............',
  "<": '...#...#...#...#.....#.....#.....#...........', ">": '.#.....#.....#.....#...#...#...#.............', "_": '..............................#####..........', "@": '.###.#...##.####.#.##.####.....###...........',
  "\u2019": '..#....#...#.................................',
};
G["'"] = '..#....#...#'.padEnd(45, '.'); G['"'] = '.#.#..#.#'.padEnd(45, '.');
const CW = 6, LH = 11; // advance and line height in font pixels
const glyph = (ch) => G[ch] ?? G[ch.toUpperCase()] ?? (ch === ' ' ? null : G['?']);

/** Lay out words into lines that fit maxCells (font pixels). Returns [{words:[{w, i}], cells}] */
function layout(words, maxCells) {
  // balanced wrap (references never leave an orphan word): keep the greedy line count, narrow the width while it holds
  const n = greedy(words, maxCells).length;
  let lo = 1, hi = maxCells;
  while (lo < hi) { const m = (lo + hi) >> 1; if (greedy(words, m).length <= n) hi = m; else lo = m + 1; }
  return greedy(words, hi);
}
function greedy(words, maxCells) {
  const lines = [{ words: [], cells: 0 }];
  words.forEach((w, i) => {
    const L = lines[lines.length - 1], ww = w.length * CW - 1, add = (L.words.length ? CW : 0) + ww;
    if (L.words.length && L.cells + add > maxCells) lines.push({ words: [{ w, i }], cells: ww });
    else { L.words.push({ w, i }); L.cells += add; }
  });
  return lines;
}

/**
 * o: {text, x (centre, design px), y (centre of block), grid (design px per font px; default 4), size (font-px multiplier, 1|2|3),
 *     color '#fff', dim (color for words not yet spoken, null = off), spoken (count of words already spoken; Infinity = all),
 *     words: {lowercased word: color} keyword colours, outline '#000' | null, shadow (extra cell offset down-right), maxWidth (design px), alpha}
 * returns {box:{x,y,w,h}}
 */
export function drawPixelFont(ctx, o) {
  const g = (o.grid ?? 4) * (o.size ?? 1);
  const words = String(o.text).split(/\s+/).filter(Boolean);
  const lines = layout(words, Math.floor((o.maxWidth ?? 900) / g));
  const bw = Math.max(...lines.map((l) => l.cells)) * g, bh = (lines.length * LH - 2) * g;
  const gx = o.grid ?? 4, snap = (v) => Math.round(v / gx) * gx; // stay on the plate grid
  const x0 = snap(o.x - bw / 2), y0 = snap(o.y - bh / 2);
  const kw = o.words ?? {}, spoken = o.spoken ?? Infinity;
  const cells = []; // [x, y, color]
  lines.forEach((L, li) => {
    let x = snap(o.x - (L.cells * g) / 2); const y = y0 + li * LH * g;
    for (const { w, i } of L.words) {
      const key = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      const col = i >= spoken && o.dim ? o.dim : (kw[key] ?? o.color ?? '#FFFFFF');
      for (const ch of w) {
        const gl = glyph(ch);
        if (gl) for (let k = 0; k < 45; k++) if (gl[k] === '#') cells.push([x + (k % 5) * g, y + Math.floor(k / 5) * g, col]);
        x += CW * g;
      }
      x += CW * g; // word gap = one cell
    }
  });
  ctx.save(); ctx.globalAlpha = o.alpha ?? 1;
  if (o.outline !== null) {
    ctx.fillStyle = o.outline ?? '#000000';
    const off = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    if (o.shadow) off.push([2, 2], [1, 2], [2, 1]);
    for (const [cx, cy] of cells) for (const [dx, dy] of off) ctx.fillRect(cx + dx * gx, cy + dy * gx, g, g);
  }
  for (const [cx, cy, col] of cells) { ctx.fillStyle = col; ctx.fillRect(cx, cy, g, g); }
  ctx.restore();
  return { box: { x: x0 - gx, y: y0 - gx, w: bw + 2 * gx, h: bh + 2 * gx } };
}

/** words spoken by frame F for a caption {start, end, text, words?:[frame per word]} — even split when no word timings */
export function spokenCount(c, F) {
  const n = String(c.text).split(/\s+/).filter(Boolean).length;
  if (Array.isArray(c.words) && c.words.length === n) return c.words.filter((wf) => F >= wf).length;
  const span = Math.max(1, (c.end - c.start) * 0.85);
  return Math.min(n, Math.floor(((F - c.start) / span) * n) + 1);
}

/** "{n}" counter: values [[frame, value], ...] linear between keys (ease: 'step' holds), commas for thousands */
export function counterValue(h, F) {
  const v = h.values ?? [[h.from ?? 0, 0]];
  if (F <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (F < v[i][0]) {
    if (h.ease === 'step') return v[i - 1][1];
    const k = (F - v[i - 1][0]) / (v[i][0] - v[i - 1][0]); return v[i - 1][1] + (v[i][1] - v[i - 1][1]) * k;
  }
  return v[v.length - 1][1];
}
const fmt = (n, h) => { const r = Math.round(n); return h.commas === false ? String(r) : r.toLocaleString('en-US'); };

/**
 * Persistent HUD (pixel3d refs: "YEAR 2026", "AGE 24 / AWAKE 960 h", "WINS 1,304 / LOSSES 0").
 * tl.hud: [{text:'YEAR {n}', y, size, color, words:{}, from, to, values:[[f,v]...], ease:'linear'|'step', pop:true, commas}]
 * pop: the line grows one size step (stays on the grid) for 4 frames when the displayed value changes.
 */
export function drawHud(ctx, F, tl, style) {
  const cap = style.caption ?? {}, grid = cap.grid ?? style.pixel_grid ?? 4;
  for (const h of tl.hud ?? []) {
    if (F < (h.from ?? 0) || F >= (h.to ?? Infinity)) continue;
    const val = counterValue(h, F), prev = counterValue(h, F - 4);
    const changed = h.pop && Math.round(val) !== Math.round(prev);
    const text = String(h.text).replace('{n}', fmt(val, h));
    drawPixelFont(ctx, { text, x: h.x ?? 540, y: h.y ?? 160, grid, size: (h.size ?? 2) + (changed ? 1 : 0), color: h.color ?? cap.hud_color ?? '#F2CF5B',
      words: h.words, outline: '#000000', shadow: h.shadow ?? true, maxWidth: 1000 });
  }
}
