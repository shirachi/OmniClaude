// Long-form scene-art cards (docs/longform.md §3, §4). Pure functions of local frame f, drawn in 1920x1080 design px.
//   drawWordCard(ctx, f, {x, y, w, h, script, lang:'he'|'gr', translit, gloss, start})  original script large, then transliteration, then gloss
//   drawChapterTitle(ctx, f, {number, script, lang, translit, headline, start, dur})      2 s chapter opener
// Fonts: installed Windows fonts only (no downloads). Times New Roman carries Hebrew + Greek; checked in a rendered image.
// Hebrew is set right-to-left: the string stays in logical order and ctx.direction = 'rtl' lets the shaper lay it out.
// Unlike api.text, these are scene art: they do not enter the layout log, so keep them inside the safe area and above y 860.
import { GlobalFonts } from '@napi-rs/canvas';

const SCRIPT_FONTS = ['Times New Roman', 'Cambria', 'Segoe UI', 'Arial'];
const LATIN_FONTS = ['Georgia', 'Cambria', 'Times New Roman', 'Segoe UI'];
const pick = (list) => list.find((n) => GlobalFonts.has(n)) ?? 'serif';
export const scriptFont = () => pick(SCRIPT_FONTS);
export const latinFont = () => pick(LATIN_FONTS);
const clamp = (v) => Math.max(0, Math.min(1, v));
const outBack = (t, s = 1.6) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
const isRTL = (lang) => lang === 'he' || lang === 'ar';
export const PAL = { paper: '#F5EEDC', ink: '#23201B', accent: '#A8321E', soft: '#6B6254', shade: 'rgba(20,14,6,0.28)' };

// Fit one line of text to maxW by shrinking the size (never grows).
function fit(ctx, text, size, maxW, font, style = '') {
  ctx.font = `${style} ${size}px "${font}"`.trim();
  const w = ctx.measureText(text).width;
  return w > maxW ? Math.floor(size * (maxW / w)) : size;
}

export function drawWordCard(ctx, f, o) {
  const pal = { ...PAL, ...(o.palette ?? {}) };
  const w = o.w ?? 640, h = o.h ?? 430, x = o.x ?? 1440, y = o.y ?? 400, start = o.start ?? 0;
  const t = clamp((f - start) / 10), exitK = o.end != null ? clamp((o.end - f) / 6) : 1;
  if (t <= 0 || exitK <= 0) return null;
  const sc = outBack(t) * (0.94 + 0.06 * exitK), drift = Math.sin(f / 47 + (o.seed ?? 0)) * 3; // idle breathing
  const rtl = isRTL(o.lang), sf = scriptFont(), lf = latinFont();
  ctx.save();
  ctx.translate(x, y + drift); ctx.scale(sc, sc);
  ctx.globalAlpha = clamp(t * 2.5) * exitK;
  ctx.shadowColor = pal.shade; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = pal.paper; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = pal.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 18); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const inner = w - 90;
  // 1. original script, large
  ctx.direction = rtl ? 'rtl' : 'ltr';
  const sSize = fit(ctx, o.script, o.size ?? 170, inner, sf), sp = clamp((f - start - 2) / 8);
  ctx.save(); ctx.globalAlpha *= clamp(sp * 2.5); ctx.translate(0, (1 - outCubic(sp)) * 14);
  ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.font = `${sSize}px "${sf}"`; ctx.fillStyle = pal.ink;
  ctx.fillText(o.script, 0, -h * 0.06);
  ctx.restore();
  // 2. transliteration
  ctx.direction = 'ltr';
  const tp = clamp((f - start - 9) / 8);
  ctx.save(); ctx.globalAlpha *= clamp(tp * 2.5); ctx.translate(0, (1 - outCubic(tp)) * 10);
  const tSize = fit(ctx, o.translit ?? '', 52, inner, lf, 'italic'); ctx.font = `italic ${tSize}px "${lf}"`; ctx.fillStyle = pal.accent;
  ctx.fillText(o.translit ?? '', 0, h * 0.2);
  ctx.restore();
  // 3. English gloss last
  const gp = clamp((f - start - 16) / 8);
  ctx.save(); ctx.globalAlpha *= clamp(gp * 2.5); ctx.translate(0, (1 - outCubic(gp)) * 10);
  const gText = o.gloss ? `“${o.gloss}”` : '', gSize = fit(ctx, gText, 42, inner, lf);
  ctx.font = `${gSize}px "${lf}"`; ctx.fillStyle = pal.ink; ctx.fillText(gText, 0, h * 0.34);
  ctx.restore();
  ctx.restore();
  return { x: x - w / 2, y: y - h / 2, w, h };
}

export function drawChapterTitle(ctx, f, o) {
  const pal = { ...PAL, ...(o.palette ?? {}) }, W = o.W ?? 1920, H = o.H ?? 1080, start = o.start ?? 0, dur = o.dur ?? 60;
  const t = f - start;
  if (t < 0 || t >= dur) return false;
  const a = Math.min(clamp(t / 8), clamp((dur - t) / 8));
  const rtl = isRTL(o.lang), sf = scriptFont(), lf = latinFont();
  ctx.save();
  ctx.globalAlpha = a; ctx.fillStyle = o.bg ?? '#1B1A17'; ctx.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.direction = 'ltr'; ctx.font = `600 44px "${lf}"`; ctx.fillStyle = pal.accent;
  const rise = (1 - outCubic(clamp(t / 14))) * 20;
  ctx.fillText(String(o.number ?? '').toUpperCase().split('').join(' '), W / 2, H * 0.30 + rise);
  const sp = clamp((t - 4) / 12), ss = outBack(sp, 1.3);
  ctx.save(); ctx.globalAlpha *= clamp(sp * 2.5); ctx.translate(W / 2, H * 0.56); ctx.scale(ss, ss);
  ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.font = `${fit(ctx, o.script, 280, W * 0.6, sf)}px "${sf}"`; ctx.fillStyle = pal.paper;
  ctx.fillText(o.script, 0, 0); ctx.restore();
  const tp = clamp((t - 12) / 10);
  ctx.save(); ctx.globalAlpha *= clamp(tp * 2.5); ctx.direction = 'ltr'; ctx.font = `italic 60px "${lf}"`; ctx.fillStyle = pal.paper;
  ctx.fillText(o.translit ?? '', W / 2, H * 0.56 + 110 + (1 - outCubic(tp)) * 10);
  if (o.headline) { ctx.font = `34px "${lf}"`; ctx.fillStyle = '#BDB39D'; ctx.fillText(o.headline, W / 2, H * 0.56 + 175); }
  ctx.restore(); ctx.restore();
  return true;
}
