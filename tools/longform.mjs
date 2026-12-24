#!/usr/bin/env node
// node tools/longform.mjs <slug> [--allow-unlocked]
// Joins the locked chapter finals reels/<slug>/c0 … c8 in numeric order into reels/<slug>/final/<slug>.mp4 (stream copy, silent is fine).
// A chapter is locked when reels/<slug>/cN/state.json has "locked": true (or a file reels/<slug>/cN/LOCKED exists).
// A chapter's final is reels/<slug>/cN/final/<slug>_cN.mp4 (export.mjs file name for the sub-reel slug "<slug>/cN").
// All finals must share codec, size and fps; otherwise the join stops. Writes final/longform.json.
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, ensureDir, ff, ffprobeJSON, parseArgs, safeName } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/longform.mjs <slug> [--allow-unlocked]'); process.exit(1); }
const root = reelDir(slug);
if (!fs.existsSync(root)) { console.error(`no reel: reels/${slug}`); process.exit(1); }
const chapters = fs.readdirSync(root).filter((d) => /^c\d+$/.test(d) && fs.existsSync(`${root}/${d}/timeline.json`)).sort((x, y) => +x.slice(1) - +y.slice(1));
if (!chapters.length) { console.error(`no chapter sub-reels (c0..c8 with timeline.json) under reels/${slug}`); process.exit(1); }
const files = [], skipped = [], info = [];
for (const c of chapters) {
  const dir = `${root}/${c}`, locked = readJSON(`${dir}/state.json`, {}).locked === true || fs.existsSync(`${dir}/LOCKED`);
  const fin = `${dir}/final/${safeName(`${slug}/${c}`)}.mp4`;
  if (!locked && !a['allow-unlocked']) { skipped.push(`${c}: not locked`); continue; }
  if (!fs.existsSync(fin)) { skipped.push(`${c}: missing ${fin.replace(root + '/', '')}`); continue; }
  const v = ffprobeJSON(fin).streams.find((s) => s.codec_type === 'video');
  info.push({ c, key: `${v.codec_name} ${v.width}x${v.height} ${v.r_frame_rate} ${v.pix_fmt}`, dur: Number(v.duration) });
  files.push(fin);
}
if (!files.length) { console.error(`nothing to join. ${skipped.join('; ')}`); process.exit(1); }
const keys = new Set(info.map((i) => i.key));
if (keys.size > 1) { console.error(`chapter finals differ in format: ${info.map((i) => `${i.c}=${i.key}`).join(', ')}`); process.exit(1); }
ensureDir(`${root}/final`);
const list = `${root}/final/_concat.txt`, out = `${root}/final/${safeName(slug)}.mp4`;
fs.writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
ff(['-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
const pr = ffprobeJSON(out), dur = Number(pr.format.duration);
writeJSON(`${root}/final/longform.json`, { slug, chapters: info.map((i) => i.c), skipped, format: [...keys][0], duration_s: +dur.toFixed(3), size_mb: +(fs.statSync(out).size / 1048576).toFixed(2), out: `final/${safeName(slug)}.mp4` });
console.log(`joined ${info.map((i) => i.c).join(' ')} → final/${safeName(slug)}.mp4 ${dur.toFixed(1)} s${skipped.length ? `\nskipped: ${skipped.join('; ')}` : ''}`);
