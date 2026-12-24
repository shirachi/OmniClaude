#!/usr/bin/env node
// node tools/captions-words.mjs <slug> [--dry] [--words 3-6 (default) | --single] [--no-highlight] [--max-chars 10] [--quote-hold]
// Word captions for voxel-chibi story shorts (timeline.continuity "story_short"): 1-3 words on screen at a time, changed on the
// voice, one fixed position. Measured target (7 reference shorts, docs/research/voxel-chibi-story-playbook.md):
//   about 1.3 words per caption, about 2.9 caption changes per second, a caption holds a median of 10 frames.
// Input, first that exists:
//   audio/vo_map.json + audio/vo_words.json + audio/vo_lines.json   (after VO: real word times from py/vo_verify.py)
//   script.json beats with { say: "text", t: [t0, t1] } or { caption, t }   (before VO: words spread by letter count)
// Grouping: a short word (<= 3 letters) joins the next word when the pair is <= max-chars and there is no punctuation between
// them; otherwise one word per caption. A quoted line of <= 3 words stays up whole (--quote-hold, default on).
// Writes timeline.captions (each with instant: true so it pops with no stagger) and prints the measured rate.
// One-line English (2026-12-02, preset phrase-yellow caption.single_line): each phrase is fitted to the measured pixel width
// (caption.size / font / max_width, via engine/lib/text.mjs measureCaptionLine, the renderer's own rule), so a phrase can be
// shorter than 3 words but never wraps. The renderer never wraps it either.
// Thai (OFF by default since 2026-12-13, user: "no more thai captions"; --thai turns it on for one reel): each English caption gets a Thai line from audio/captions_th.json,
//   { "<exact English caption text>": "<Thai>" | { "th": "<Thai>", "src": "provided" | "translated" } }
// keyed by the English text, so re-runs and re-chunking never misalign it. A caption with no Thai, or a Thai line wider than the
// safe width, is listed and the run stops (exit 2) with nothing written; the missing English is saved to audio/captions_th.todo.json
// for the Director to fill (provided Thai split by meaning per caption, otherwise translated; mark src).
// Captions already in timeline.captions with `multiline`, `endcard`, `title` or `keep` (title, end card, Bible verse) are kept.
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { reelDir, readJSON, parseArgs } from '../engine/lib/paths.mjs';
import { loadFonts, measureCaptionLine, thaiFamily } from '../engine/lib/text.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/captions-words.mjs <slug> [--dry] [--max-chars 10]'); process.exit(1); }
const dir = reelDir(slug), tl = readJSON(`${dir}/timeline.json`), fps = tl.fps ?? 30, MAXC = Number(a['max-chars'] ?? 10);
const clean = (s) => String(s).replace(/…/g, '...').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
const cap = readJSON(`${dir}/bible/style.json`, {}).caption ?? {};
loadFonts();
const mctx = createCanvas(10, 10).getContext('2d');
// Stroke sits outside the text box, so its width is taken off the allowed width.
const FIT = cap.single_line ? (cap.max_width ?? 960) - (cap.stroke ?? 0) : Infinity;
const widthOf = (ws) => cap.single_line ? measureCaptionLine(mctx, ws.map((x) => x.w).join(' '), { size: cap.size ?? 58, font: cap.font, weight: cap.weight ?? 800, minSpace: cap.min_space }) : 0;
// 1. words with times (seconds)
const W = [];
const map = readJSON(`${dir}/audio/vo_map.json`, null), vw = readJSON(`${dir}/audio/vo_words.json`, null), vl = readJSON(`${dir}/audio/vo_lines.json`, null);
const spread = (text, t0, t1, quote) => { const ws = clean(text).split(/\s+/).filter(Boolean), tot = ws.join(' ').length || 1; let acc = 0; ws.forEach((w) => { const s = t0 + ((t1 - t0) * acc) / tot; acc += w.length + 1; W.push({ w, s, e: t0 + ((t1 - t0) * Math.min(tot, acc)) / tot, quote }); }); };
if (map && vl) {
  const lines = Object.fromEntries(vl.map((l) => [l.id, l]));
  for (const p0 of map.placed ?? map.lines ?? map) { const p = { ...p0, start: p0.start ?? p0.start_s, end: p0.end ?? p0.end_s }; const text = clean(lines[p.id]?.text ?? ''), ws = text.split(/\s+/).filter(Boolean), ww = vw?.[p.id]?.words;
    if (ww?.length === ws.length) ws.forEach((w, i) => W.push({ w, s: p.start + ww[i].s, e: p.start + (ww[i].e ?? ww[i + 1]?.s ?? p.end - p.start), quote: !!lines[p.id]?.quote, line: p.id })); else { const n0 = W.length; spread(text, p.start, p.end, !!lines[p.id]?.quote); for (let i = n0; i < W.length; i++) W[i].line = p.id; } }
} else {
  const script = readJSON(`${dir}/script.json`, null); if (!script) { console.error('captions-words: need audio/vo_map.json + vo_lines.json, or script.json'); process.exit(1); }
  for (const b of script.beats) { const text = b.say ?? b.caption; if (text && b.t) spread(text, b.t[0], b.t[1], !!b.quote); }
}
// vo_lines `caption_map` {"spoken word": "shown word" | ""}: display spelling for a line (e.g. "First" -> "1", "ten," -> "10:13", "thirteen," -> "");
// an empty value drops the word and gives its time to the previous word. Timing stays on the spoken words.
if (vl) { const cm = Object.fromEntries(vl.filter((l) => l.caption_map).map((l) => [l.id, l.caption_map]));
  for (let i = 0; i < W.length; i++) { const m = cm[W[i].line]; if (!m || !(W[i].w in m)) continue; const to = m[W[i].w];
    if (to) W[i].w = to; else { if (i > 0 && W[i - 1].line === W[i].line) W[i - 1].e = W[i].e; W.splice(i, 1); i--; } } }
if (!W.length) { console.error('captions-words: no words found'); process.exit(1); }
// 2. group
const punct = (w) => /[.,!?;:]$/.test(w), groups = [];
// --words 3-6: phrase captions (user preference 2026-11-30: 3-6 words on screen, not one at a time). Each VO line is split into
// chunks of MIN..MAX words by a small DP that prefers breaks after punctuation and avoids ending a chunk on a weak word.
// Default since the 2026-11-30 final (preset library/styles/captions/phrase-yellow.json); --single restores the 1-3 word mode.
const PHR = a.single ? null : String(a.words ?? '3-6').split('-').map(Number);
if (PHR) {
  const [MN, MX] = [PHR[0] || 3, PHR[1] || PHR[0] || 6], weak = /^(a|an|the|and|to|of|his|her|my|your|in|on|is|it's|so|but|then|with|no)$/i;
  const byLine = []; for (const w of W) { const L = byLine[byLine.length - 1]; if (L && L.id === w.line) L.ws.push(w); else byLine.push({ id: w.line, ws: [w] }); }
  for (const { ws } of byLine) {
    const n = ws.length; if (n <= MX && !(widthOf(ws) > FIT)) { groups.push(ws); continue; }
    const best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(-1); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let len = 1; len <= MX && len <= j; len++) {   // a sentence end inside a chunk costs 6 ("pond. Then he", prisoner-ran-back 2026-12-01); a lone word costs 2 more
      if (len > 1 && widthOf(ws.slice(j - len, j)) > FIT) continue;   // one-line English: a phrase wider than the caption width is not allowed
      const i = j - len, last = ws[j - 1].w, c = (len < MN ? 3 : 0) + (len === 1 ? 2 : 0) + (ws.slice(i, j - 1).some((x) => /[.!?]$/.test(x.w)) ? 6 : 0) + (j < n && !punct(last) ? 1 : 0) + (j < n && weak.test(last.replace(/[^\p{L}']/gu, '')) ? 2 : 0) + Math.abs(len - 4.5) * 0.1;
      if (best[i] + c < best[j]) { best[j] = best[i] + c; from[j] = i; }
    }
    const cuts = []; for (let j = n; j > 0; j = from[j]) cuts.unshift([from[j], j]);
    for (const [i, j] of cuts) groups.push(ws.slice(i, j));
  }
}
for (let i = 0; !PHR && i < W.length; i++) {
  const g = [W[i]];
  if (W[i].quote && a['quote-hold'] !== false) { let j = i; while (j + 1 < W.length && W[j + 1].quote && !/[.!?]$/.test(W[j].w) && g.length < 3) g.push(W[++j]); if (g.length > 1 && g.map((x) => x.w).join(' ').length <= MAXC + 8) { groups.push(g); i = j; continue; } g.length = 1; }
  const nx = W[i + 1];
  if (nx && !punct(W[i].w) && nx.s - W[i].e < 0.2 && W[i].w.replace(/[^\p{L}\p{N}']/gu, '').length <= 3 && `${W[i].w} ${nx.w}`.length <= MAXC) { g.push(nx); i++; const n2 = W[i + 1]; if (n2 && !punct(nx.w) && n2.s - nx.e < 0.2 && nx.w.length <= 2 && `${g.map((x) => x.w).join(' ')} ${n2.w}`.length <= MAXC) { g.push(n2); i++; } }
  groups.push(g);
}
// 3. captions: each holds until the next one starts (no gap inside a sentence), or 10 f after its last word at a pause
const caps = groups.map((g, k) => { const s = Math.round(g[0].s * fps), nx = groups[k + 1], e0 = Math.round(g[g.length - 1].e * fps); return { start: s, end: nx && nx[0].s - g[g.length - 1].e < 0.45 ? Math.round(nx[0].s * fps) : e0 + 10, text: g.map((x) => x.w).join(' '), instant: true }; })
  .map((c) => ({ ...c, end: Math.min(tl.frames ?? 1e9, Math.max(c.end, c.start + 3)) }));
for (let i = 1; i < caps.length; i++) if (caps[i].start < caps[i - 1].end) caps[i - 1].end = caps[i].start;
// one yellow key word per caption (user-approved style): a word from audio/vo_plan.json "highlight" if the caption has one,
// else its longest non-filler word. --no-highlight leaves captions plain; hand edits after this run stay yours.
const HL = new Set((readJSON(`${dir}/audio/vo_plan.json`, {}).highlight ?? []).map((w) => String(w).toUpperCase()));
const FILL = /^(a|an|the|and|to|of|his|her|my|your|in|on|is|it's|so|but|then|with|no|this|that|for|was|were|just|she|he|they|you|i|i'd|we|our|their|its|at|all|now|here's|says|got|did|have|has|had|would|could|what|when|where|how's)$/i;
const bare = (w) => w.replace(/[^\p{L}\p{N}']/gu, '');
if (a.highlight !== false && !a['no-highlight']) for (const c of caps) {
  const ws = c.text.split(/\s+/).map(bare).filter(Boolean), hit = ws.find((w) => HL.has(w.toUpperCase())) ?? [...ws].filter((w) => !FILL.test(w)).sort((x, y) => y.length - x.length)[0];
  if (hit) c.highlight = [hit];
}
const dur = (caps[caps.length - 1].end - caps[0].start) / fps, holds = caps.map((c) => c.end - c.start).sort((x, y) => x - y);
// 4. Thai line (off unless --thai; user rule 2026-12-13). Lookup is by the exact English caption text.
const TH_ON = !!a.thai && !a['no-thai'];
const thMissing = [], thWide = [], thSrc = { provided: 0, translated: 0, unmarked: 0 }, thTranslated = [];
if (TH_ON) {
  if (!cap.thai) { console.error(`captions-words: Thai is on for this reel but bible/style.json has no caption.thai. Run: node tools/caption-preset.mjs ${slug}  (or --no-thai)`); process.exit(1); }
  const TH = readJSON(`${dir}/audio/captions_th.json`, {}), fitTh = (cap.max_width ?? 960) - (cap.thai.stroke ?? 0);
  mctx.font = `${cap.thai.weight ?? 700} ${cap.thai.size ?? 52}px "${thaiFamily(cap.thai.font)}"`;
  for (const c of caps) {
    const e0 = TH[c.text], th = typeof e0 === 'string' ? e0 : e0?.th;
    if (!th || !th.trim()) { thMissing.push(c.text); continue; }
    c.th = th.trim();
    const src = typeof e0 === 'object' ? e0.src : null; thSrc[src === 'provided' || src === 'translated' ? src : 'unmarked']++; if (src === 'translated') thTranslated.push(c.text);
    const w = mctx.measureText(c.th).width; if (w > fitTh) thWide.push(`${c.text}  ->  ${c.th} (${Math.round(w)} px, max ${Math.round(fitTh)})`);
  }
}
const engWide = groups.filter((g) => widthOf(g) > FIT).map((g) => `${g.map((x) => x.w).join(' ')} (${Math.round(widthOf(g))} px, max ${Math.round(FIT)})`);
console.log(caps.map((c) => `f${String(c.start).padStart(4)}-${String(c.end).padStart(4)}  ${c.text}${c.th ? '   |  ' + c.th : ''}`).join('\n'));
if (engWide.length) console.log(`WARN English wider than one line (a single long word): ${engWide.join('; ')}`);
if (TH_ON) console.log(`Thai: ${caps.length - thMissing.length} of ${caps.length} captions have a line (provided ${thSrc.provided}, translated ${thSrc.translated}, unmarked ${thSrc.unmarked})`);
if (thTranslated.length) console.log(`Thai translated by the Director (list these in the final report):\n  ${thTranslated.join('\n  ')}`);
if (thWide.length) console.error(`Thai line too wide for one line (shorten it, or move an English split so the phrase is shorter):\n  ${thWide.join('\n  ')}`);
if (thMissing.length) {
  console.error(`Thai missing for ${thMissing.length} captions. Fill audio/captions_th.todo.json (use the user's Thai split by meaning per caption, otherwise translate; mark src), merge it into audio/captions_th.json and re-run.`);
  if (!a.dry) fs.writeFileSync(`${dir}/audio/captions_th.todo.json`, JSON.stringify(Object.fromEntries(thMissing.map((t) => [t, ''])), null, 1));
}
if (thMissing.length || thWide.length) process.exit(2);
console.log(`${caps.length} captions, ${(W.length / caps.length).toFixed(2)} words per caption (target about 1.3; 3-6 with --words 3-6), ${(caps.length / dur).toFixed(2)} changes per second (target about 2.9), median hold ${holds[holds.length >> 1]} f (target about 10)`);
// Title, end-card and Bible-verse captions written by hand (`multiline`, `endcard`, `title` or `keep`) survive a re-run.
const KEEP0 = (tl.captions ?? []).filter((c) => c.multiline || c.endcard || c.title || c.keep);
// bible/titles.json (2026-12-13): screen titles that must survive a storyboard re-generation (which writes captions: []); merged by text.
const TITLES = fs.existsSync(`${dir}/bible/titles.json`) ? JSON.parse(fs.readFileSync(`${dir}/bible/titles.json`, 'utf8')) : [];
const KEEP = [...KEEP0.filter((c) => !TITLES.some((t) => t.text === c.text)), ...TITLES.map((t) => ({ keep: true, instant: true, ...t }))];
// Only the title caption and the LAST caption may be multi-line (preset phrase-yellow); the renderer ignores `multiline` elsewhere.
{ const all = [...caps, ...KEEP], last = all.reduce((m, c) => (m && m.start > c.start ? m : c), null);
  for (const c of KEEP) if (c.multiline && !c.title && !c.endcard && c !== last) console.log(`WARN "${c.text.slice(0, 40)}" is marked multiline but is not the title or the last caption; it will render on one line`); }
if (!a.dry) { tl.captions = [...caps, ...KEEP].sort((x, y) => x.start - y.start); fs.writeFileSync(`${dir}/timeline.json`, JSON.stringify(tl, null, 1)); console.log(`written to timeline.captions${KEEP.length ? ` (kept ${KEEP.length} title/end/verse captions)` : ''}`); }
