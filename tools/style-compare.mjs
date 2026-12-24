#!/usr/bin/env node
// node tools/style-compare.mjs <slug> [--sheet] [--frames 8] [--refs r2:9,r1:5,r3:14,r2:14]
// Zero-token style match against the pixel3d bible (library/styles/pixel3d/ART_STYLE_BIBLE.md §11).
// Measured categories only; characters/environments/props/animation are judged on the --sheet by QA (skill art-style-replication).
//  1. picture: renders up to N shot-mid frames at final res, re-encodes them to 720p H.264 like the platform references,
//     then runs tools/py/pixel_grid.py (period, edge_on_grid, colours, checker) + mean saturation
//  2. typography: caption kind, glyph unit = 2 × plate pixel
//  3. edit: median shot, cuts within 0.3 s of a VO phrase start (audio/vo_map.json + audio/vo_words.json), speech rate
//  4. loudness: integrated LUFS of renders/final_video.mp4 (or preview_video.mp4)
// Writes qa/style_compare.json (+ qa/sheets/style_compare.png with --sheet: 4 of ours over 4 reference frames).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { reelDir, readJSON, writeJSON, parseArgs, ensureDir, ff } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/style-compare.mjs <slug> [--sheet] [--frames 8]'); process.exit(1); }
const dir = reelDir(slug), tl = readJSON(`${dir}/timeline.json`), fps = tl.fps ?? 30;
const style = readJSON(`${dir}/bible/style.json`, {}), st3 = readJSON(`${dir}/bible/style3d.json`, {});
const PX = +(st3.pixel ?? 4), target = PX ? { period: (720 * PX) / 1080, lowres: 1080 / PX } : null; // block period at 720 = 720 / buffer width
const tmp = `${dir}/qa/_style_compare`; ensureDir(tmp); ensureDir(`${dir}/qa/sheets`);
const score = (v, lo, hi, tol) => v == null ? null : v >= lo && v <= hi ? 10 : Math.max(0, +(10 - (10 * (v < lo ? lo - v : v - hi)) / (3 * tol)).toFixed(1));
const R = { slug, pixel: PX, metrics: {}, scores: {}, notes: [] };

// ---- 1. picture
const N = +(a.frames ?? 8), shots = tl.shots ?? [];
const pick = (shots.length >= N ? shots.filter((_, i) => i % Math.ceil(shots.length / N) === 0) : shots).slice(0, N).map((s) => Math.round((s.start + s.end) / 2));
const r = spawnSync(process.execPath, ['engine/render.mjs', slug, '--final', '--frames', pick.join(',')], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr.slice(-800)); process.exit(1); }
const ours = [];
for (const F of pick) {
  const src = `${dir}/renders/frames/final_${String(F).padStart(5, '0')}.png`, mp4 = `${tmp}/f${F}.mp4`, out = `${tmp}/f${F}_720.png`;
  ff(['-loglevel', 'error', '-loop', '1', '-i', src, '-t', '0.2', '-vf', 'scale=720:1280:flags=bicubic,format=yuv420p', '-c:v', 'libx264', '-crf', '23', '-r', '30', mp4]);
  ff(['-loglevel', 'error', '-i', mp4, '-frames:v', '1', out]);
  ours.push({ F, src, out });
}
const pg = spawnSync('python', ['tools/py/pixel_grid.py', ...ours.map((o) => o.out), '--json', `${tmp}/pixel_grid.json`], { encoding: 'utf8' });
const pgj = fs.existsSync(`${tmp}/pixel_grid.json`) ? readJSON(`${tmp}/pixel_grid.json`) : null;
const sat = spawnSync('python', ['-c', `import sys,numpy as np\nfrom PIL import Image\nh=[np.asarray(Image.open(p).convert('HSV')).astype(float)/255 for p in sys.argv[1:]]\nprint(np.mean([x[...,1].mean() for x in h]), np.mean([x[...,2].mean() for x in h]))`, ...ours.map((o) => o.out)], { encoding: 'utf8' });
const m = R.metrics;
if (pgj?.summary) Object.assign(m, { period_720: pgj.summary.period_x, edge_on_grid: pgj.summary.edge_on_grid, colours_6bit: pgj.summary.colours_6bit_median, checker_ratio: pgj.summary.checker_ratio, pixelated_frames: `${pgj.summary.pixelated}/${pgj.summary.n}` });
else R.notes.push('pixel grid not detected (smooth render or measurement failed): ' + (pg.stdout || pg.stderr).slice(-300));
const [sm, vm0] = sat.stdout.trim().split(/\s+/).map(Number); m.saturation_mean = +sm.toFixed(3) || null; m.value_mean = +vm0.toFixed(3) || null;
const dither = st3.grade?.dither; // A10 look wants ~2, R1–R4 ≤1.1
R.scores.pixel_filter = PX && pgj?.summary ? +((score(m.period_720, target.period - 0.1, target.period + 0.1, 0.15) + score(m.edge_on_grid, 0.45, 1, 0.1) + score(m.colours_6bit, 3000, 13000, 2000) + score(m.checker_ratio, 0, dither > 0.01 ? 2.5 : 1.15, 0.4)) / 4).toFixed(1) : 0;
R.scores.colour_light_measured = +(((score(m.saturation_mean, 0.33, 0.46, 0.06) ?? 0) + (score(m.value_mean, 0.3, 0.55, 0.08) ?? 0)) / 2).toFixed(1); // refs: sat 0.35–0.45, value 0.35–0.53 (VO reels)

// ---- 2. typography
const cap = style.caption ?? {};
m.caption_kind = cap.kind ?? 'default';
m.glyph_unit_ratio = cap.kind === 'pixel3d' ? ((cap.grid ?? style.pixel_grid ?? 4) * (cap.size ?? 2)) / (PX || 4) : null;
R.scores.typography_measured = cap.kind !== 'pixel3d' ? 0 : m.glyph_unit_ratio === 2 ? 10 : 6;

// ---- 3. edit
const durs = shots.map((s) => (s.end - s.start) / fps).sort((x, y) => x - y);
m.shots = shots.length; m.shot_median_s = durs.length ? +durs[Math.floor(durs.length / 2)].toFixed(2) : null; m.shot_max_s = durs.at(-1) ?? null;
const vm = readJSON(`${dir}/audio/vo_map.json`, null), vw = readJSON(`${dir}/audio/vo_words.json`, {});
if (vm?.lines?.length) {
  const ph = [], words = [];
  for (const l of vm.lines) {
    const w = vw[l.id]?.words;
    if (w?.length) { w.forEach((x, i) => { const t = l.start_s + x.s; words.push(t); if (i === 0 || x.s - (w[i - 1].e ?? w[i - 1].s) >= 0.2) ph.push(t); }); }
    else ph.push(l.start_s);
  }
  const cuts = shots.slice(1).map((s) => s.start / fps);
  const near = cuts.map((c) => Math.min(...ph.map((p) => Math.abs(p - c))));
  m.cuts_on_phrase_pct = cuts.length ? Math.round((100 * near.filter((d) => d <= 0.3).length) / cuts.length) : null;
  const speak = vm.lines.reduce((s, l) => s + (l.end_s - l.start_s), 0);
  m.speech_wps = words.length && speak ? +(words.length / speak).toFixed(2) : null;
  R.scores.pacing_edit = +(((score(m.shot_median_s, 2.3, 3.6, 0.8) ?? 0) + (score(m.cuts_on_phrase_pct, 70, 100, 15) ?? 0) + (score(m.speech_wps, 3.2, 3.9, 0.4) ?? 10)) / 3).toFixed(1);
} else { R.scores.pacing_edit = score(m.shot_median_s, 2.3, 3.6, 0.8); R.notes.push('no audio/vo_map.json: cut-on-phrase and speech rate not measured'); }

// ---- 4. loudness
const vid = ['final_video.mp4', 'preview_video.mp4'].map((f) => `${dir}/renders/${f}`).find((f) => fs.existsSync(f));
if (vid) {
  const e = String(ff(['-nostats', '-i', vid, '-af', 'ebur128', '-f', 'null', '-'], { allowFail: true }).stderr);
  const I = [...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1);
  m.lufs = I ? +I[1] : null; R.scores.loudness = m.lufs == null || m.lufs < -60 ? null : score(m.lufs, -15, -13, 1);
  if (m.lufs != null && m.lufs < -60) R.notes.push('silent mix: loudness not scored');
}

// ---- sheet
if (a.sheet) {
  const refs = String(a.refs ?? 'r2:9,r1:5,r3:14,r2:14').split(',').map((k) => { const [rr, n] = k.split(':'); const d = `references/pixel3d/${rr}/native`; return fs.existsSync(d) ? fs.readdirSync(d).map((f) => `${d}/${f}`).find((f) => path.basename(f).startsWith(`shot${String(n).padStart(2, '0')}_`)) : null; }).filter(Boolean);
  const W = 270, H = 480, c = createCanvas(4 * W, 2 * H + 24), g = c.getContext('2d');
  g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
  const sel = ours.filter((_, i) => i % Math.max(1, Math.floor(ours.length / 4)) === 0).slice(0, 4);
  for (const [i, o] of sel.entries()) g.drawImage(await loadImage(fs.readFileSync(o.out)), i * W, 0, W, H);
  for (const [i, f] of refs.slice(0, 4).entries()) g.drawImage(await loadImage(fs.readFileSync(f)), i * W, H + 24, W, H);
  g.font = 'bold 15px Consolas, monospace'; g.fillStyle = '#ff0';
  g.fillText(`OURS (${slug}) frames ${sel.map((o) => o.F).join(', ')}   |   REFERENCE pixel3d ${a.refs ?? 'r2:9 r1:5 r3:14 r2:14'}`, 6, H + 17);
  fs.writeFileSync(`${dir}/qa/sheets/style_compare.png`, c.toBuffer('image/png'));
  R.sheet = `qa/sheets/style_compare.png`;
}
R.judged_on_sheet = ['characters', 'environments_props', 'animation_fx', 'camera'];
writeJSON(`${dir}/qa/style_compare.json`, R);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(JSON.stringify(R.metrics));
console.log('scores (measured, 0–10):', JSON.stringify(R.scores));
if (R.notes.length) console.log('notes:', R.notes.join(' | '));
