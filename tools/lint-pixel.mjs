#!/usr/bin/env node
// node tools/lint-pixel.mjs <slug> — zero-token checks for pixel-art reels (Pixel Art Style Library). Exit 1 on failure.
// Skips reels whose style_family is not style-pixel-art. STRICT mode (bible/style.json has "pixel_style") turns the
// style-library rules into FAILs; legacy pixel reels without it get WARNs only.
// Checks: known pixel_style; buffer × scale = 1080×1920; palette size per style, valid and unique hex; per-shot px_scale
// integer and divides the frame; no blur-type post FX on pixel shots; character `pixel` blocks (height, head ratio,
// colors in the palette, figure spec builds to the same height); scenes don't re-enable smoothing; third-party
// sprites in assets/sprites/ carry a valid SOURCE.json (tools/asset-provenance.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { reelDir, readJSON, parseArgs, listFiles } from '../engine/lib/paths.mjs';
import { normalizeTimeline } from '../engine/lib/timeline.mjs';
import { checkTree } from './asset-provenance.mjs';

const slug = parseArgs(process.argv.slice(2))._[0];
if (!slug) { console.error('usage: node tools/lint-pixel.mjs <slug>'); process.exit(1); }
const dir = reelDir(slug), style = readJSON(`${dir}/bible/style.json`, {});
if (style.style_family !== 'style-pixel-art') { console.log(`SKIP lint-pixel ${slug}: style_family is ${style.style_family ?? 'unset'}`); process.exit(0); }

export const PIXEL_STYLES = {
  'cinematic-16bit': { colors: [32, 48], buffer: [270, 480] },
  isometric: { colors: [24, 32], buffer: [270, 480] },
  'atmospheric-dark': { colors: [8, 16], buffer: [180, 320] },
  'expressive-handcrafted': { colors: [16, 24], buffer: [180, 320] },
  'parallax-environments': { colors: [24, 40], buffer: [180, 320] },
  'hd-painterly': { colors: [48, 96], buffer: [360, 640] },
};
const BLUR_FX = ['bloom', 'grain', 'depth_blur', 'heat_haze', 'chromatic_edge'];
const strict = !!style.pixel_style;
const fails = [], warns = [], info = [];
const F = (r, m) => (strict ? fails : warns).push(`[${r}] ${m}`), HARD = (r, m) => fails.push(`[${r}] ${m}`), Wn = (r, m) => warns.push(`[${r}] ${m}`);
const HEX = /^#[0-9A-Fa-f]{6}$/;

// ---- style
const ps = PIXEL_STYLES[style.pixel_style];
if (!strict) Wn('style', 'no "pixel_style" in bible/style.json (legacy mode: library rules are warnings). Pick one of: ' + Object.keys(PIXEL_STYLES).join(', '));
else if (!ps) HARD('style', `unknown pixel_style "${style.pixel_style}" (have ${Object.keys(PIXEL_STYLES).join(', ')})`);
const scale = style.pixel_scale, lowres = style.lowres;
if (!Number.isInteger(scale) || !Array.isArray(lowres)) HARD('buffer', 'style.json needs integer "pixel_scale" and "lowres": [w, h]');
else if (lowres[0] * scale !== 1080 || lowres[1] * scale !== 1920) HARD('buffer', `lowres ${lowres.join('×')} × ${scale} = ${lowres[0] * scale}×${lowres[1] * scale}, must be 1080×1920`);
else if (ps && (lowres[0] !== ps.buffer[0])) Wn('buffer', `${style.pixel_style} default buffer is ${ps.buffer.join('×')}, reel uses ${lowres.join('×')} (fine if deliberate; note it in style.json)`);

// ---- engine depth: the default camera sway (0.003) and layer parallax shift pixel buffers by fractions of a pixel
const sway = style.depth?.sway ?? 0.003;
if (sway !== 0) F('depth', `style.json depth.sway is ${sway}: the engine sway moves the pixel buffer by sub-pixels (soft pixels, uncovered frame edge). Set "depth": {"sway": 0} and move the camera in whole low-res pixels`);
const lpar = style.depth?.parallax;
if (lpar && Object.values(lpar).some((v) => v !== 0 && v !== 1)) Wn('depth', 'non-0/1 layer parallax factors move pixel layers by sub-pixels; do parallax inside the buffer (pixel-kit/parallax.mjs)');

// ---- palette
const pal = style.pixel_palette ?? [];
if (!pal.length) F('palette', 'no "pixel_palette" list in style.json');
const bad = pal.filter((c) => !HEX.test(c)); if (bad.length) HARD('palette', `invalid hex: ${bad.slice(0, 5).join(', ')}`);
const up = pal.map((c) => c.toUpperCase()), dup = up.filter((c, i) => up.indexOf(c) !== i); if (dup.length) Wn('palette', `duplicate colors: ${[...new Set(dup)].join(', ')}`);
const [lo, hi] = ps?.colors ?? [8, 64];
if (pal.length && (pal.length < lo || pal.length > hi)) F('palette', `${pal.length} colors; ${style.pixel_style ?? 'pixel art'} uses ${lo}–${hi}`);
const palSet = new Set(up);
info.push(`palette ${pal.length} colors${style.palette_source ? ` (${style.palette_source})` : ''}`);

// ---- timeline shots
let tl = null;
try { tl = normalizeTimeline(readJSON(`${dir}/timeline.json`)); } catch { Wn('timeline', 'timeline.json missing or unreadable (palette/buffer checks only)'); }
if (tl) for (const s of tl.shots) {
  const k = s.px_scale ?? scale;
  if (!Number.isInteger(k) || k < 1) HARD('px_scale', `${s.id}: px_scale ${k} must be a positive integer`);
  else if (1080 % k) F('px_scale', `${s.id}: px_scale ${k} does not divide 1080 (buffer width ${(1080 / k).toFixed(2)})`);
  else if (1920 % k) info.push(`${s.id}: px_scale ${k} → buffer height ${(1920 / k).toFixed(1)} (rounded up)`);
}

// ---- lookdev
const lookdev = readJSON(`${dir}/lookdev.json`, null);
if (lookdev) for (const [id, sh] of Object.entries(lookdev.shots ?? {})) {
  const used = (sh.stack ?? []).map((e) => String(e).split(':')[0]).filter((n) => BLUR_FX.includes(n));
  if (used.length) F('fx', `${id}: ${used.join(', ')} smear pixels — draw light in the palette (pixel-light.mjs)`);
  for (const e of sh.stack ?? []) { const [n, v] = String(e).split(':'); if (n === 'vignette' && Number(v) > 0.2) Wn('fx', `${id}: vignette ${v} > 0.2`); }
}

// ---- characters
const chars = readJSON(`${dir}/bible/characters.json`, {}).characters ?? [];
let withPixel = 0;
for (const c of chars) {
  const px = c.pixel; if (!px) continue; withPixel++;
  if (!Number.isInteger(px.h) || px.h < 8) HARD('character', `${c.id}: pixel.h must be an integer ≥ 8`);
  if (px.head_ratio != null && (px.head_ratio < 0.12 || px.head_ratio > 0.55)) Wn('character', `${c.id}: head_ratio ${px.head_ratio} outside 0.12–0.55`);
  for (const [role, hex] of Object.entries(px.palette ?? {})) {
    if (!HEX.test(hex)) HARD('character', `${c.id}: palette ${role} "${hex}" is not #RRGGBB`);
    else if (palSet.size && !palSet.has(hex.toUpperCase())) F('character', `${c.id}: palette ${role} ${hex} not in pixel_palette`);
  }
  if (px.figure) {
    try {
      const { makeFigure } = await import('../library/assets/pixel-kit/figure.mjs');
      const fig = makeFigure({ ...px.figure, h: px.figure.h ?? px.h, headRatio: px.figure.headRatio ?? px.head_ratio });
      if (fig.h !== px.h) HARD('character', `${c.id}: figure height ${fig.h} ≠ pixel.h ${px.h}`);
      info.push(`${c.id}: figure ${fig.h}px, head ${fig.headH}px, grid ${fig.w}×${fig.gridH}`);
    } catch (e) { HARD('character', `${c.id}: pixel.figure does not build (${e.message})`); }
  }
  if (!px.views?.length) Wn('character', `${c.id}: list the drawn views in pixel.views (front, side, back, 3/4)`);
}
if (chars.length && !withPixel) F('character', 'no character has a "pixel" block (model sheet: h, head_ratio, palette, outline, views)');

// ---- scenes
for (const f of listFiles(`${dir}/scenes`)) {
  const src = fs.readFileSync(f, 'utf8'), n = path.basename(f);
  if (/imageSmoothingEnabled\s*=\s*true/.test(src)) F('scene', `${n}: re-enables image smoothing (blurs pixels)`);
  if (/filter\s*=\s*['"`]blur/.test(src)) F('scene', `${n}: canvas blur filter on a pixel layer`);
}

// ---- third-party sprites
const spr = `${dir}/assets/sprites`;
if (fs.existsSync(spr)) {
  const r = checkTree(spr);
  r.fails.forEach((m) => HARD('provenance', m)); r.warns.forEach((m) => Wn('provenance', m));
  info.push(`third-party sprites: ${r.count} asset(s)`);
}

for (const m of info) console.log('INFO ' + m);
for (const m of warns) console.log('WARN ' + m);
for (const m of fails) console.log('FAIL ' + m);
console.log(`${fails.length ? 'FAIL' : 'PASS'} lint-pixel ${slug} (${strict ? 'strict: ' + style.pixel_style : 'legacy'}): ${fails.length} fail, ${warns.length} warn`);
process.exit(fails.length ? 1 : 0);
