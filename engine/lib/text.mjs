// Fonts, kinetic text, captions, layout logging (safe zones, overlaps, contrast).
import fs from 'node:fs';
import { GlobalFonts } from '@napi-rs/canvas';
import { ROOT, listFiles } from './paths.mjs';
import { drawPixelFont, spokenCount } from './pixelfont.mjs';
import { ease, outBackS, clamp, contrast, rgba } from './math.mjs';

let fontsLoaded = false;
export function loadFonts(extraDirs = []) {
  if (fontsLoaded) return;
  fontsLoaded = true;
  for (const dir of [`${ROOT}/library/fonts`, ...extraDirs]) {
    for (const f of listFiles(dir, /\.(ttf|otf|woff2?)$/i)) GlobalFonts.registerFromPath(f);
  }
}
const FALLBACKS = ['Bahnschrift', 'Segoe UI', 'Arial', 'Helvetica', 'DejaVu Sans', 'sans-serif'];
export function family(name) {
  if (name && GlobalFonts.has(name)) return name;
  return FALLBACKS.find((f) => GlobalFonts.has(f)) ?? 'sans-serif';
}

// Map a local-space rect through the current transform into design coordinates.
export function toDesignBox(ctx, x, y, w, h, scale) {
  const m = ctx.getTransform();
  const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [(m.a * px + m.c * py + m.e) / scale, (m.b * px + m.d * py + m.f) / scale]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 };
}

export function wrapWords(ctx, words, maxW, space) {
  const lines = [[]];
  let w = 0;
  for (const word of words) {
    const ww = ctx.measureText(word).width;
    if (lines[lines.length - 1].length && w + space + ww > maxW) { lines.push([]); w = 0; }
    const line = lines[lines.length - 1];
    w += (line.length ? space : 0) + ww;
    line.push({ word, w: ww });
  }
  return lines;
}

/**
 * Draw kinetic text at local frame f.
 * o: {text, x, y, size, font, weight, color, highlight:[], hlColor, align:'center', start, end, stagger, pop, maxWidth,
 *     plate:{color, alpha, pad, radius} | null, stroke:{color, width} | null, reveal:'pop'|'mask'|'none', lineHeight}
 * Returns {box, contrast, visible}.
 */
export function drawKinetic(ctx, f, o) {
  const size = o.size ?? 72, start = o.start ?? 0, stagger = o.stagger ?? 3, pop = o.pop ?? 7;
  const words = String(o.text).split(/[^\S ]+/).filter(Boolean);   // a no-break space keeps words together (verse references)
  const hl = new Set((o.highlight ?? []).map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')));
  ctx.save();
  ctx.font = `${o.weight ?? 800} ${size}px "${family(o.font)}"`;
  ctx.textBaseline = 'alphabetic';
  const space = Math.max(ctx.measureText(' ').width, size * (o.minSpace ?? 0.3)); // serif fonts have narrow spaces: keep words apart
  const lines = wrapWords(ctx, words, o.maxWidth ?? 900, space);
  const lh = size * (o.lineHeight ?? 1.15);
  const widths = lines.map((l) => l.reduce((s, w) => s + w.w, 0) + space * (l.length - 1));
  const blockW = Math.max(...widths), blockH = lh * lines.length;
  const align = o.align ?? 'center';
  const bx = align === 'center' ? o.x - blockW / 2 : align === 'right' ? o.x - blockW : o.x;
  const by = o.anchor === 'top' ? o.y - lh / 2 : o.y - blockH / 2; // anchor 'top': o.y is the centre of the FIRST line, extra lines grow downward
  // Exit: shrink+fade over the last 5 frames before end.
  const exitK = o.end != null ? clamp((o.end - f) / 5) : 1;
  const first = clamp((f - start) / pop);
  const pad = o.plate?.pad ?? 0.28 * size;
  let visible = first > 0 && exitK > 0;
  if (o.plate && visible) {
    // plate exits on the same scale curve as the words so text never overruns the plate
    const k = ease.outBack(first) * ((o.reveal ?? 'pop') === 'pop' ? 0.85 + 0.15 * exitK : 1);
    ctx.save();
    ctx.globalAlpha = (o.plate.alpha ?? 0.88) * clamp(first * 2) * exitK;
    ctx.fillStyle = o.plate.color ?? '#000000';
    if (o.plate.follow && (o.reveal ?? 'pop') === 'mask') {
      // plate.follow (opt-in, mask reveal only): the plate opens left-to-right and line by line just ahead of the
      // word wipe, so it is never a wide empty box waiting for its words.
      // Each started word extends the plate over its own wipe edge (one frame ahead), so the plate leads the text by
      // at most the plate pad and never jumps (Director L3 D09: the faster curve led by up to a word).
      let L = Infinity, Rt = -Infinity, bot = by, j0 = 0;
      lines.forEach((line, li) => {
        const lx = align === 'center' ? o.x - widths[li] / 2 : align === 'right' ? o.x - widths[li] : o.x;
        let wx = lx;
        line.forEach(({ w }, wi) => {
          // tracks the word's own mask wipe one frame ahead (plate pad = the only lead, under one letter width)
          const t0 = start + (j0 + wi) * stagger, u = clamp((f - t0 + 1) / pop);
          if (u > 0) { L = Math.min(L, lx); Rt = Math.max(Rt, Math.min(wx + w + (wi < line.length - 1 ? space * 0.5 : 0), wx - 4 + (w + 8) * ease.outCubic(u))); bot = by + lh * (li + 1); }
          wx += w + space;
        });
        j0 += line.length;
      });
      if (L < Infinity) {
        Rt = Math.max(Rt, L + size * 0.5);
        ctx.beginPath();
        ctx.roundRect(L - pad, by - pad * 0.7, Rt - L + pad * 2, bot - by + pad * 1.4, o.plate.radius ?? size * 0.3);
        ctx.fill();
      }
    } else {
    const cx = bx + blockW / 2, cy = by + blockH / 2;
    ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
    ctx.beginPath();
    ctx.roundRect(bx - pad, by - pad * 0.7, blockW + pad * 2, blockH + pad * 1.4, o.plate.radius ?? size * 0.3);
    ctx.fill();
    }
    ctx.restore();
  }
  const back = outBackS(o.overshoot ?? 1.7);
  let idx = 0;
  lines.forEach((line, li) => {
    let x = align === 'center' ? o.x - widths[li] / 2 : align === 'right' ? o.x - widths[li] : o.x;
    const baseY = by + lh * (li + 0.78);
    for (const { word, w } of line) {
      const t0 = start + idx * stagger;
      const t = clamp((f - t0) / pop);
      if (t > 0 && exitK > 0) {
        const isHl = hl.has(word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
        const reveal = o.reveal ?? 'pop';
        const sc = reveal === 'pop' ? back(t) * (0.85 + 0.15 * exitK) : 1;
        ctx.save();
        ctx.globalAlpha = clamp(t * 2.5) * exitK;
        ctx.translate(x + w / 2, baseY - size * 0.35);
        ctx.scale(sc, sc);
        if (reveal === 'mask') { ctx.beginPath(); ctx.rect(-w / 2 - 4, -size, (w + 8) * ease.outCubic(t), size * 2); ctx.clip(); }
        const yOff = reveal === 'pop' ? (1 - ease.outCubic(t)) * size * 0.25 : 0;
        // highlight swap: word starts in base color and flips to the accent shortly after landing
        const swap = isHl && f >= t0 + Math.round(pop * 0.6);
        if (o.stroke) {
          ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke.width ?? size * 0.12; ctx.strokeStyle = o.stroke.color ?? '#000';
          // optional soft drop shadow under the outline (caption.shadow: {color, blur, dy}); never on the fill, so the face stays crisp
          if (o.shadow) { ctx.save(); ctx.shadowColor = o.shadow.color ?? 'rgba(0,0,0,0.55)'; ctx.shadowBlur = o.shadow.blur ?? size * 0.12; ctx.shadowOffsetY = o.shadow.dy ?? size * 0.07; ctx.strokeText(word, -w / 2, size * 0.35 + yOff); ctx.restore(); }
          else ctx.strokeText(word, -w / 2, size * 0.35 + yOff);
        }
        ctx.fillStyle = swap ? (o.hlColor ?? '#FFC531') : (o.color ?? '#FFFFFF');
        ctx.fillText(word, -w / 2, size * 0.35 + yOff);
        ctx.restore();
      }
      x += w + space;
      idx++;
    }
  });
  const box = { x: bx - (o.plate ? pad : 0), y: by - (o.plate ? pad * 0.7 : 0), w: blockW + (o.plate ? pad * 2 : 0), h: blockH + (o.plate ? pad * 1.4 : 0) };
  ctx.restore();
  const backing = o.plate?.color ?? o.stroke?.color ?? o.bg ?? '#000000';
  const minC = Math.min(contrast(o.color ?? '#FFFFFF', backing), hl.size ? contrast(o.hlColor ?? '#FFC531', backing) : 99);
  return { box, contrast: minC, visible, baseline: by + lh * (lines.length - 0.22) }; // baseline of the last line (the Thai line is placed from it)
}

// Layout log: per-frame boxes → violations, overlaps, min contrast. Kept compact.
export class LayoutLog {
  constructor(safe, W = 1080, H = 1920, longform = false) {
    this.safe = { ...(longform ? { left: 96, right: 96, top: 54, bottom: 54 } : { left: 60, right: 60, top: 250, bottom: 340 }), ...(safe || {}) };
    this.W = W; this.H = H;
    this.frames = 0; this.boxes = 0; this.violations = []; this.overlaps = []; this.lowContrast = []; this.minContrast = 99;
    this.cur = [];
  }
  begin(F) { this.F = F; this.cur = []; this.frames++; }
  add(box, meta) {
    if (!meta.visible) return;
    this.boxes++;
    const s = this.safe, sides = [];
    if (box.x < s.left - 0.5) sides.push('left');
    if (box.x + box.w > this.W - s.right + 0.5) sides.push('right');
    if (box.y < s.top - 0.5) sides.push('top');
    if (box.y + box.h > this.H - s.bottom + 0.5) sides.push('bottom');
    if (sides.length && !meta.allowOutside) this.violations.push({ frame: this.F, text: meta.text?.slice(0, 40), sides, box: roundBox(box) });
    if (meta.contrast != null) {
      this.minContrast = Math.min(this.minContrast, meta.contrast);
      if (meta.contrast < 7) this.lowContrast.push({ frame: this.F, text: meta.text?.slice(0, 40), contrast: +meta.contrast.toFixed(2) });
    }
    for (const o of this.cur) {
      if (box.x < o.box.x + o.box.w && box.x + box.w > o.box.x && box.y < o.box.y + o.box.h && box.y + box.h > o.box.y)
        this.overlaps.push({ frame: this.F, a: o.text?.slice(0, 30), b: meta.text?.slice(0, 30) });
    }
    this.cur.push({ box, text: meta.text });
  }
  toJSON() {
    const cap = (a) => a.slice(0, 50);
    return { frames: this.frames, boxes: this.boxes, safe: this.safe, violations: cap(this.violations), violation_count: this.violations.length,
      overlaps: cap(this.overlaps), overlap_count: this.overlaps.length, low_contrast: cap(this.lowContrast), low_contrast_count: this.lowContrast.length,
      min_contrast: this.minContrast === 99 ? null : +this.minContrast.toFixed(2) };
  }
  static merge(parts, safe, tl) {
    const L = new LayoutLog(safe, ...(tl?.format ? [tl.format.w, tl.format.h, tl.profile === 'longform'] : []));
    for (const p of parts) {
      L.frames += p.frames; L.boxes += p.boxes;
      L.violations.push(...p.violations); L.overlaps.push(...p.overlaps); L.lowContrast.push(...p.low_contrast);
      L._vc = (L._vc ?? 0) + p.violation_count; L._oc = (L._oc ?? 0) + p.overlap_count; L._lc = (L._lc ?? 0) + p.low_contrast_count;
      if (p.min_contrast != null) L.minContrast = Math.min(L.minContrast, p.min_contrast);
    }
    const j = L.toJSON();
    j.violation_count = L._vc ?? 0; j.overlap_count = L._oc ?? 0; j.low_contrast_count = L._lc ?? 0;
    return j;
  }
}
const roundBox = (b) => ({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) });

// ---------- built-in 5x7 pixel font (no font file needed) ----------
const G = {
  A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.###.#...##....#....#....#...#.###.', D: '####.#...##...##...##...##...#####.',
  E: '######....#....####.#....#....#####', F: '######....#....####.#....#....#....', G: '.###.#...##....#.####...##...#.####', H: '#...##...##...#######...##...##...#',
  I: '.###...#....#....#....#....#...###.', J: '..###...#....#....#....##..#..##...', K: '#...##..#.#.#..##...#.#..#..#.#...#', L: '#....#....#....#....#....#....#####',
  M: '#...###.###.#.##.#.##...##...##...#', N: '#...###..##.#.##..###...##...##...#', O: '.###.#...##...##...##...##...#.###.', P: '####.#...##...#####.#....#....#....',
  Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#', S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..',
  U: '#...##...##...##...##...##...#.###.', V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.##.#.#.#.#.', X: '#...##...#.#.#...#...#.#.#...##...#',
  Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
  0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####', 3: '####.....#....#.###.....#....#####.',
  4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.', 6: '.###.#....#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...',
  8: '.###.#...##...#.###.#...##...#.###.', 9: '.###.#...##...#.####....#....#.###.',
  '~': '...........#...#.#.#...#...........', '°': '.##..#..#.#..#..##.................', '+': '.......#....#..#####..#....#.......', "'": '..#....#...#.......................', // added for snowflake-designer captions
  '.': '..........................##...##..', ',': '.....................##....#...#...', '?': '.###.#...#....#...#...#.........#..', '!': '..#....#....#....#....#.........#..',
  "'": '..#....#...#.......................', ':': '......##...##.........##...##......', '-': '................###................', '"': '.#.#..#.#..........................',
  '(': '...#...#...#....#....#.....#.....#.', ')': '.#.....#.....#....#....#...#...#...', '/': '....#...#....#...#...#....#...#....', '&': '.##..#..#.#.#...#...#.#.##..#..##.#',
};
const glyph = (ch) => G[ch.toUpperCase()] ?? (ch === ' ' ? null : G['?']);
/** Pixel caption: typewriter reveal in a thin bordered box. o: {text, x, y, size, color, hlColor, highlight, start, end, cps, box:{fill, alpha, border, width}, maxWidth} */
export function drawPixelText(ctx, f, o) {
  const p = Math.max(2, Math.round((o.size ?? 56) / 7)), adv = 6 * p, sp = 4 * p, lh = 11 * p;
  const words = String(o.text).toUpperCase().split(/\s+/).filter(Boolean);
  const hl = new Set((o.highlight ?? []).map((w) => w.toUpperCase().replace(/[^A-Z0-9]/g, '')));
  const wW = (w) => w.length * adv - p;
  const lines = [[]]; let cur = 0;
  for (const w of words) { const ww = wW(w); if (lines[lines.length - 1].length && cur + sp + ww > (o.maxWidth ?? 900)) { lines.push([]); cur = 0; } cur += (lines[lines.length - 1].length ? sp : 0) + ww; lines[lines.length - 1].push(w); }
  const widths = lines.map((l) => l.reduce((s, w) => s + wW(w), 0) + sp * (l.length - 1));
  const bw = Math.max(...widths), bh = lh * lines.length - 4 * p, pad = 3 * p;
  const bx = Math.round(o.x - bw / 2), by = Math.round(o.y - bh / 2);
  const t = f - (o.start ?? 0), shown = Math.floor((t + 1) * (o.cps ?? 1.4)), exitK = o.end != null ? clamp((o.end - f) / 4) : 1;
  const visible = t >= 0 && exitK > 0;
  const box = { x: bx - pad, y: by - pad, w: bw + 2 * pad, h: bh + 2 * pad };
  if (!visible) return { box, contrast: 99, visible };
  // the box grows line by line as the typewriter reaches each line (no empty full-size box while typing)
  let acc = 0, linesShown = 1;
  lines.forEach((l, i) => { const len = l.join(' ').length + 1; if (shown > acc && i + 1 > linesShown) linesShown = i + 1; acc += len; });
  const drawBox = { ...box, h: linesShown >= lines.length ? box.h : lh * linesShown - 4 * p + 2 * pad };
  ctx.save(); ctx.globalAlpha = exitK;
  const b = o.box ?? {};
  ctx.fillStyle = rgba(b.fill ?? '#0A1030', b.alpha ?? 0.82); ctx.fillRect(drawBox.x, drawBox.y, drawBox.w, drawBox.h);
  const bwid = b.width ?? Math.max(2, Math.round(p / 3));
  ctx.strokeStyle = b.border ?? '#6E8FD8'; ctx.lineWidth = bwid; ctx.strokeRect(drawBox.x + bwid / 2, drawBox.y + bwid / 2, drawBox.w - bwid, drawBox.h - bwid);
  let n = 0;
  lines.forEach((line, li) => {
    let x = Math.round(o.x - widths[li] / 2); const y = by + li * lh;
    for (const w of line) {
      const isHl = hl.has(w.replace(/[^A-Z0-9]/g, ''));
      ctx.fillStyle = isHl ? (o.hlColor ?? '#FFC531') : (o.color ?? '#FFFFFF');
      for (const ch of w) {
        if (n++ >= shown) break;
        const g = glyph(ch);
        if (g) for (let k = 0; k < 35; k++) if (g[k] === '#') ctx.fillRect(x + (k % 5) * p, y + Math.floor(k / 5) * p, p, p);
        x += adv;
      }
      n++; x += sp - p; // word gap (wW already excludes the trailing letter gap)
    }
  });
  ctx.restore();
  const minC = Math.min(contrast(o.color ?? '#FFFFFF', b.fill ?? '#0A1030'), hl.size ? contrast(o.hlColor ?? '#FFC531', b.fill ?? '#0A1030') : 99);
  return { box, contrast: minC, visible };
}

// Paper caption (caption.kind "paper", skill style-watercolor): serif italic ink at 78 % sitting on the sheet over a
// paper-coloured halo. No box, no stroke, no glow; ≤2 balanced lines; soft fade in/out, no pop.
// o: {text, x, y, size, font, weight, color, paper, alpha, highlight:[], hlColor, start, end, maxWidth, fade}
const SERIFS = ['Cormorant Garamond', 'Palatino Linotype', 'Book Antiqua', 'Georgia', 'Cambria', 'Times New Roman'];
const serifFamily = (name) => (name && GlobalFonts.has(name) ? name : SERIFS.find((f) => GlobalFonts.has(f)) ?? 'serif');
const hexMix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export function drawPaperCaption(ctx, f, o) {
  const size = o.size ?? 64, ink = o.color ?? '#2b2520', pap = o.paper ?? '#f1e9da', inkA = o.alpha ?? 0.78, fade = o.fade ?? 6;
  const words = String(o.text).split(/\s+/).filter(Boolean), norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const hl = new Set((o.highlight ?? []).map(norm)), hlColor = o.hlColor ?? ink;
  ctx.save();
  ctx.font = `italic ${o.weight ?? 500} ${size}px "${serifFamily(o.font)}"`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const space = Math.max(ctx.measureText(' ').width, size * 0.26), ws = words.map((w) => ctx.measureText(w).width);
  const lineW = (a, b) => ws.slice(a, b).reduce((s, w) => s + w, 0) + space * Math.max(0, b - a - 1);
  let cut = words.length; // one line if it fits, else the two-line break with the most even widths
  if (lineW(0, words.length) > (o.maxWidth ?? 900)) { let best = Infinity; for (let i = 1; i < words.length; i++) { const d = Math.abs(lineW(0, i) - lineW(i, words.length)); if (d < best) { best = d; cut = i; } } }
  const lines = cut < words.length ? [[0, cut], [cut, words.length]] : [[0, cut]];
  const lh = size * 1.22, blockW = Math.max(...lines.map(([a, b]) => lineW(a, b))), blockH = lh * lines.length, by = o.y - blockH / 2;
  const a = Math.min(ease.inOutSine(clamp((f - (o.start ?? 0) + 1) / fade)), o.end != null ? ease.inOutSine(clamp((o.end - f) / fade)) : 1);
  if (a > 0) {
    const each = (fn) => lines.forEach(([i0, i1], li) => { let x = o.x - lineW(i0, i1) / 2; const y = by + lh * (li + 0.76); for (let i = i0; i < i1; i++) { fn(words[i], x, y); x += ws[i] + space; } });
    ctx.lineJoin = 'round'; ctx.strokeStyle = pap; // halo: stacked round strokes, wide and faint to narrow and dense (no blur)
    for (const [w, al] of [[0.62, 0.16], [0.42, 0.26], [0.26, 0.42], [0.13, 0.7]]) { ctx.globalAlpha = a * al; ctx.lineWidth = size * w; each((word, x, y) => ctx.strokeText(word, x, y)); }
    ctx.globalAlpha = a * inkA;
    each((word, x, y) => { ctx.fillStyle = hl.has(norm(word)) ? hlColor : ink; ctx.fillText(word, x, y); });
  }
  ctx.restore();
  const minC = Math.min(contrast(hexMix(pap, ink, inkA), pap), hl.size ? contrast(hexMix(pap, hlColor, inkA), pap) : 99);
  return { box: { x: o.x - blockW / 2, y: by, w: blockW, h: blockH }, contrast: minC, visible: a > 0 };
}

// Width of one caption line exactly as drawKinetic lays it out (word widths plus the renderer's minimum word space).
// Tools that must keep a caption on one line (tools/captions-words.mjs) call this, so tool and renderer cannot disagree.
// Call loadFonts() first.
export function measureCaptionLine(ctx, text, { size, font, weight = 800, minSpace } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px "${family(font)}"`;
  const words = String(text).split(/[^\S ]+/).filter(Boolean), space = Math.max(ctx.measureText(' ').width, size * (minSpace ?? 0.3));   // a no-break space keeps words on one line (verse references)
  const w = words.reduce((s, x) => s + ctx.measureText(x).width, 0) + space * Math.max(0, words.length - 1);
  ctx.restore();
  return w;
}

// ---------- Thai caption line (voxel-chibi, caption.thai in style.json) ----------
// Outfit has no Thai glyphs, so Thai uses an installed Thai-capable face: the preset's font, else the first of these that exists.
// Thai has no spaces between words, so it is drawn as one string (never through drawKinetic's whitespace split) and wrapped,
// only when a caption is allowed more than one line, at Intl.Segmenter word boundaries.
const THAI_FALLBACKS = ['Leelawadee UI', 'Tahoma', 'Noto Sans Thai', 'Sarabun', 'Arial Unicode MS'];
export const thaiFamily = (name) => (name && GlobalFonts.has(name) ? name : THAI_FALLBACKS.find((f) => GlobalFonts.has(f)) ?? family(name));
const thSegmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
function thaiWrap(ctx, text, maxW, maxLines) {
  if (maxLines <= 1) return [text];
  const parts = thSegmenter ? [...thSegmenter.segment(text)].map((s) => s.segment) : [...text];
  const lines = [''];
  for (const p of parts) {
    const cur = lines[lines.length - 1];
    if (cur && lines.length < maxLines && ctx.measureText((cur + p).trimEnd()).width > maxW) lines.push(p.trimStart());
    else lines[lines.length - 1] = cur + p;
  }
  return lines.map((l) => l.trim()).filter(Boolean);
}
/**
 * o: {text, x, baseline (y of the first line's baseline), size, font, weight, color, stroke:{color,width}|null, shadow:{color,blur,dy}|null,
 *     start, end, pop, maxWidth, maxLines, lineHeight}. Appears with the English caption, fades and shrinks out over its last 5 frames.
 * Returns {box, contrast, visible}; the box feeds the layout log, so a Thai line wider than the safe margins is reported.
 */
export function drawThaiLine(ctx, f, o) {
  const size = o.size ?? 52, start = o.start ?? 0, pop = o.pop ?? 1;
  ctx.save();
  ctx.font = `${o.weight ?? 700} ${size}px "${thaiFamily(o.font)}"`;
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const ref = ctx.measureText('ก้ำ'), asc = ref.fontBoundingBoxAscent ?? size, desc = ref.fontBoundingBoxDescent ?? size * 0.25;
  const lh = (asc + desc) * (o.lineHeight ?? 1.05);
  const lines = thaiWrap(ctx, String(o.text).trim(), o.maxWidth ?? 960, o.maxLines ?? 1);
  const widths = lines.map((l) => ctx.measureText(l).width), blockW = Math.max(...widths), blockH = lh * lines.length, top = o.baseline - asc - (lh - asc - desc) / 2;
  const exitK = o.end != null ? clamp((o.end - f) / 5) : 1, t = clamp((f - start) / pop), visible = t > 0 && exitK > 0;
  if (visible) {
    const cx = o.x, cy = top + blockH / 2, sc = 0.85 + 0.15 * exitK;
    ctx.globalAlpha = clamp(t * 2.5) * exitK;
    ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    lines.forEach((line, i) => {
      const x = o.x - widths[i] / 2, y = o.baseline + lh * i;
      if (o.stroke) {
        ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke.width ?? size * 0.2; ctx.strokeStyle = o.stroke.color ?? '#000';
        if (o.shadow) { ctx.save(); ctx.shadowColor = o.shadow.color ?? 'rgba(0,0,0,0.6)'; ctx.shadowBlur = o.shadow.blur ?? size * 0.12; ctx.shadowOffsetY = o.shadow.dy ?? size * 0.07; ctx.strokeText(line, x, y); ctx.restore(); }
        else ctx.strokeText(line, x, y);
      }
      ctx.fillStyle = o.color ?? '#FFFFFF';
      ctx.fillText(line, x, y);
    });
  }
  ctx.restore();
  return { box: { x: o.x - blockW / 2, y: top, w: blockW, h: blockH }, contrast: contrast(o.color ?? '#FFFFFF', o.stroke?.color ?? '#000000'), visible };
}

// Timeline captions in screen space, styled from style.json caption block.
export function drawCaptions(ctx, F, tl, style, log, scale) {
  const cap = style.caption ?? {};
  const pal = style.palette ?? {};
  if (tl.profile === 'longform') return drawSubtitles(ctx, F, tl, style, log, scale);
  const lastCap = tl.captions.reduce((m, c) => (m && m.start > c.start ? m : c), null); // the final caption in time
  for (const c of tl.captions) {
    if (F < c.start || F >= c.end) continue;
    if (cap.kind === 'pixel3d') { // pixel3d refs: sentence case, outlined, no plate, spoken words white / upcoming dim (karaoke)
      const r = drawPixelFont(ctx, { text: c.text, x: 540, y: c.y ?? cap.y ?? 1340, grid: cap.grid ?? style.pixel_grid ?? 4, size: c.size ?? cap.size ?? 2,
        color: cap.color ?? '#FFFFFF', dim: cap.karaoke === false ? null : (cap.dim ?? '#8C8C8C'), spoken: cap.karaoke === false ? Infinity : spokenCount(c, F),
        words: { ...(cap.words ?? {}), ...Object.fromEntries((c.highlight ?? []).map((w) => [w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), c.hlColor ?? cap.highlight ?? '#F2CF5B'])) },
        outline: '#000000', maxWidth: cap.max_width ?? 920 });
      log?.add(toDesignBox(ctx, r.box.x, r.box.y, r.box.w, r.box.h, scale), { text: c.text, contrast: 21, visible: true });
      continue;
    }
    if (cap.kind === 'paper') {
      const r = drawPaperCaption(ctx, F, { text: c.text, highlight: c.highlight, start: c.start, end: c.end, x: 540, y: c.y ?? cap.y ?? 1920 - (style.safe?.bottom ?? 340) - 150,
        size: c.size ?? cap.size ?? 64, font: cap.font ?? style.type?.caption?.family, weight: cap.weight, color: cap.color ?? pal.ink, paper: cap.halo ?? pal.paper,
        alpha: cap.ink_alpha, hlColor: c.hlColor ?? cap.highlight, maxWidth: cap.max_width ?? 1080 - 2 * ((style.safe?.left ?? 60) + 40), fade: cap.fade });
      log?.add(toDesignBox(ctx, r.box.x, r.box.y, r.box.w, r.box.h, scale), { text: c.text, contrast: r.contrast, visible: r.visible });
      continue;
    }
    if (cap.kind === 'pixel') {
      const r = drawPixelText(ctx, F, { text: c.text, highlight: c.highlight, start: c.start, end: c.end, x: 540, y: c.y ?? cap.y ?? 360,
        size: c.size ?? cap.size ?? 56, color: cap.color ?? pal.text, hlColor: c.hlColor ?? cap.highlight ?? pal.accent, cps: c.cps ?? cap.cps ?? 1.4,
        box: { fill: cap.box_fill ?? pal.bg, alpha: cap.box_alpha ?? 0.82, border: cap.box_border ?? '#6E8FD8' }, maxWidth: cap.max_width ?? 900 });
      log?.add(toDesignBox(ctx, r.box.x, r.box.y, r.box.w, r.box.h, scale), { text: c.text, contrast: r.contrast, visible: r.visible });
      continue;
    }
    // caption.single_line (voxel-chibi preset): an English caption is never wrapped, so it can never show on two lines; a caption
    // too wide for the safe margins shows up as a layout violation instead. Only the title caption (`title`) and the LAST caption
    // (`endcard`, or `multiline` on the final caption) may use more lines; they wrap at caption.multiline_max_width. `multiline`
    // on any other caption is ignored.
    const multi = !!(c.title || c.endcard || (c.multiline && c === lastCap)), wrapW = cap.single_line ? (multi ? cap.multiline_max_width ?? cap.max_width : 1e6) : cap.max_width;
    let y0 = c.y ?? cap.y ?? 1920 - (style.safe?.bottom ?? 340) - 150;
    if (multi && cap.single_line && c.th && cap.thai) { // a tall title / verse block (English + Thai) is lifted just enough to stay inside the bottom safe margin
      const T = cap.thai, es = c.size ?? cap.size ?? 76, ts = T.size ?? 52, tFont = `${T.weight ?? 700} ${ts}px "${thaiFamily(T.font)}"`;
      ctx.save();
      ctx.font = `${cap.weight ?? 800} ${es}px "${family(cap.font ?? style.type?.display?.family)}"`;
      const sp = Math.max(ctx.measureText(' ').width, es * (cap.min_space ?? 0.3)), nE = wrapWords(ctx, String(c.text).split(/[^\S ]+/).filter(Boolean), wrapW ?? 900, sp).length, lhE = es * 1.15;
      const lowE = ctx.measureText('gjpqy,;').actualBoundingBoxDescent + (cap.stroke ?? 0) / 2;
      ctx.font = tFont;
      const rf = ctx.measureText('ก้ำ'), lhT = ((rf.fontBoundingBoxAscent ?? ts) + (rf.fontBoundingBoxDescent ?? ts * 0.25)) * (T.line_height ?? 1.05);
      const nT = thaiWrap(ctx, String(c.th).trim(), wrapW ?? 900, 3).length, hiT = ctx.measureText('ป่ฟ้ที่ก็นั้ผู้').actualBoundingBoxAscent + (T.stroke ?? 0) / 2;
      const loT = ctx.measureText('ญฐฎฏฤฦ').actualBoundingBoxDescent + (T.stroke ?? 0) / 2;
      ctx.restore();
      const bottom = y0 - lhE / 2 + lhE * (nE - 0.22) + lowE + (T.gap ?? 5) + hiT + lhT * (nT - 1) + loT, limit = 1920 - (style.safe?.bottom ?? 340);
      if (bottom > limit) y0 -= bottom - limit;
    }
    const r = drawKinetic(ctx, F, {
      text: c.text, highlight: c.highlight, start: c.instant ? c.start - 1 : c.start, end: c.end,
      x: 540, y: y0,
      size: c.size ?? cap.size ?? 76, font: cap.font ?? style.type?.display?.family, weight: cap.weight ?? 800,
      color: cap.color ?? pal.text ?? '#FFFFFF', hlColor: cap.highlight ?? pal.accent ?? '#FFC531',
      plate: (c.plate ?? cap.plate) === false ? null : { color: c.plate_color ?? cap.plate_color ?? pal.bg ?? '#0B0F1A', alpha: c.plate_alpha ?? cap.plate_alpha ?? 0.9, follow: cap.plate_follow === true },   // c.plate: per-caption override (2026-12-13: titles get a solid board under a plate-less caption preset)
      stroke: cap.stroke ? { color: cap.stroke_color ?? '#000', width: cap.stroke } : null, minSpace: cap.min_space, shadow: cap.shadow ? (cap.shadow === true ? {} : cap.shadow) : null,
      maxWidth: wrapW ?? 1080 - 2 * ((style.safe?.left ?? 60) + 40), reveal: c.reveal ?? cap.reveal ?? 'pop',
      stagger: c.instant ? 0 : c.stagger ?? cap.stagger, pop: c.instant ? 1 : c.pop ?? cap.pop, anchor: cap.single_line ? 'top' : undefined,
    });
    log?.add(toDesignBox(ctx, r.box.x, r.box.y, r.box.w, r.box.h, scale), { text: c.text, contrast: r.contrast, visible: r.visible });
    // Thai line (caption.thai + `th` on the caption): under the English, same outline and shadow, no highlight. Elevation (user,
    // 2026-12-02): the highest point of the Thai line (its tallest stacked mark, outline included) sits T.gap px (15) below the
    // lowest point of the English line (its lowest descender, outline included). Both are font-wide reference extents, not this
    // caption's own letters, so every one-line Thai caption sits at the same height.
    if (c.th && cap.thai) {
      const T = cap.thai, stroke = T.stroke ? { color: T.stroke_color ?? cap.stroke_color ?? '#000', width: T.stroke } : null;
      ctx.save();
      ctx.font = `${cap.weight ?? 800} ${c.size ?? cap.size ?? 76}px "${family(cap.font ?? style.type?.display?.family)}"`;
      const engLow = r.baseline + ctx.measureText('gjpqy,;').actualBoundingBoxDescent + (cap.stroke ?? 0) / 2;
      ctx.font = `${T.weight ?? 700} ${T.size ?? 52}px "${thaiFamily(T.font)}"`;
      const thHigh = ctx.measureText('ป่ฟ้ที่ก็นั้ผู้').actualBoundingBoxAscent + (T.stroke ?? 0) / 2;
      ctx.restore();
      const rt = drawThaiLine(ctx, F, { text: c.th, x: 540, baseline: engLow + (T.gap ?? 5) + thHigh, size: T.size ?? 52, font: T.font, weight: T.weight ?? 700,
        color: T.color ?? cap.color ?? '#FFFFFF', stroke, shadow: T.shadow ? (T.shadow === true ? {} : T.shadow) : null, lineHeight: T.line_height,
        start: c.instant ? c.start - 1 : c.start, end: c.end, pop: c.instant ? 1 : c.pop ?? cap.pop ?? 7,
        maxWidth: multi ? cap.multiline_max_width ?? cap.max_width ?? 960 : 1e6, maxLines: multi ? 3 : 1 });
      log?.add(toDesignBox(ctx, rt.box.x, rt.box.y, rt.box.w, rt.box.h, scale), { text: c.th, contrast: rt.contrast, visible: rt.visible });
    }
  }
}

// Corner reference labels (timeline.labels = [{start, end, text, x?, y?}]): a short screen-space tag such as a Bible
// reference, top-left by default, always on its own solid board (text-contrast rule 2026-12-05). Fades in and out over 8 f.
export function drawLabels(ctx, F, tl, style, log, scale) {
  const L = style.label ?? {}, cap = style.caption ?? {};
  for (const l of tl.labels ?? []) {
    if (F < l.start || F >= l.end) continue;
    const fade = L.fade ?? 8, a = clamp(Math.min((F - l.start + 1) / fade, (l.end - F) / fade));
    const size = l.size ?? L.size ?? 44, padX = L.pad_x ?? 24, padY = L.pad_y ?? 14, x = l.x ?? L.x ?? 60, y = l.y ?? L.y ?? 250;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `${L.weight ?? 700} ${size}px "${family(L.font ?? cap.font ?? 'Outfit')}"`;
    const m = ctx.measureText(l.text), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const w = m.width + padX * 2, h = asc + desc + padY * 2, r = L.radius ?? 14;
    ctx.fillStyle = rgba(L.board ?? '#0B0F1A', L.board_alpha ?? 0.88);
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    if (L.edge) { ctx.lineWidth = 3; ctx.strokeStyle = L.edge; ctx.stroke(); }
    ctx.fillStyle = L.color ?? '#FFFFFF'; ctx.textBaseline = 'alphabetic'; ctx.fillText(l.text, x + padX, y + padY + asc);
    ctx.restore();
    log?.add(toDesignBox(ctx, x, y, w, h, scale), { text: l.text, contrast: contrast(L.color ?? '#FFFFFF', L.board ?? '#0B0F1A'), visible: a > 0.5 });
  }
}

export { rgba };
export const fontFileExists = (p) => fs.existsSync(p);

// Longform subtitles (profile "longform"): one spoken phrase per caption, lower-third plate centred on the frame,
// plate bottom edge at y 1010 (cap.bottom), ≤2 lines, plate ≤1400 wide, size 46, cream plate 0.9, one highlight colour.
// Fade in 4 f / out 4 f, no per-word pop. Coordinates are design px (the caller has applied the scale).
export function drawSubtitles(ctx, F, tl, style, log, scale) {
  const cap = style.caption ?? {};
  const DW = tl.format?.w ?? 1920, size = cap.size ?? 46, padX = size * 0.6, padY = size * 0.4;
  const maxPlate = cap.max_width ?? 1400, bottom = cap.bottom ?? 1010;
  const color = cap.color ?? '#23201B', hlColor = cap.highlight ?? '#8C2414', plate = cap.plate_color ?? '#F5EEDC';
  for (const c of tl.captions) {
    if (F < c.start || F >= c.end) continue;
    const a = Math.min(clamp((F - c.start + 1) / 4), clamp((c.end - F) / 4));
    if (a <= 0) continue;
    ctx.save();
    ctx.font = `${cap.weight ?? 600} ${size}px "${family(cap.font ?? style.type?.body?.family)}"`;
    ctx.textBaseline = 'alphabetic';
    const words = String(c.text).split(/\s+/).filter(Boolean), space = ctx.measureText(' ').width;
    const hl = new Set((c.highlight ?? []).map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')));
    const lines = wrapWords(ctx, words, maxPlate - 2 * padX, space);
    const widths = lines.map((l) => l.reduce((s, w) => s + w.w, 0) + space * (l.length - 1));
    const lh = size * 1.25, bw = Math.max(...widths), bh = lh * lines.length;
    const px = DW / 2 - bw / 2 - padX, pw = bw + 2 * padX, ph = bh + 2 * padY, py = bottom - ph;
    ctx.globalAlpha = a * (cap.plate_alpha ?? 0.9);
    ctx.fillStyle = plate; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, size * 0.35); ctx.fill();
    ctx.globalAlpha = a;
    lines.forEach((line, li) => {
      let x = DW / 2 - widths[li] / 2; const y = py + padY + lh * li + size * 1.0;
      for (const { word, w } of line) {
        ctx.fillStyle = hl.has(word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) ? hlColor : color;
        ctx.fillText(word, x, y); x += w + space;
      }
    });
    log?.add(toDesignBox(ctx, px, py, pw, ph, scale), { text: c.text, contrast: Math.min(contrast(color, plate), hl.size ? contrast(hlColor, plate) : 99), visible: true });
    ctx.restore();
  }
}
