#!/usr/bin/env node
// node tools/clean.mjs [slug] [--apply]  — reclaim disk from SHIPPED reels (state.json status "done").
// Dry run by default: lists what would be removed and the size. --apply deletes (the Director asks the user first).
// Removed: renders/cache (segments, re-creatable), renders/frames, renders/*_video.mp4 (silent intermediates),
// qa/sync/_spec_* temp files, and, only when final/<slug>.mp4 exists, renders/sprites + renders/plates (baked 3D/voxel-chibi frames;
// chibi-bake and render3d rebuild them on the next export). Kept: final/, renders/preview.mp4, all source (scenes, assets, audio, timeline, qa reports).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2));
const slugs = a._[0] ? [a._[0]] : fs.readdirSync(`${ROOT}/reels`).filter((s) => fs.existsSync(`${ROOT}/reels/${s}/state.json`));
const size = (p) => { try { const st = fs.statSync(p); return st.isDirectory() ? fs.readdirSync(p).reduce((s, f) => s + size(path.join(p, f)), 0) : st.size; } catch { return 0; } };
const mb = (b) => `${(b / 1048576).toFixed(0)} MB`;
let total = 0;
for (const slug of slugs) {
  const d = `${ROOT}/reels/${slug}`, st = readJSON(`${d}/state.json`, {});
  if (st.status !== 'done') { console.log(`skip ${slug}: status ${st.status ?? 'unknown'} (only shipped reels are cleaned)`); continue; }
  const shipped = size(`${d}/final/${slug}.mp4`) > 0;
  if (!shipped) console.log(`  keep ${slug} sprites/plates: no final/${slug}.mp4`);
  const targets = [`${d}/renders/cache`, `${d}/renders/frames`, ...(shipped ? [`${d}/renders/sprites`, `${d}/renders/plates`] : []),
    ...(fs.existsSync(`${d}/renders`) ? fs.readdirSync(`${d}/renders`).filter((f) => /_video\.mp4$/.test(f)).map((f) => `${d}/renders/${f}`) : []),
    ...(fs.existsSync(`${d}/qa/sync`) ? fs.readdirSync(`${d}/qa/sync`).filter((f) => f.startsWith('_spec_')).map((f) => `${d}/qa/sync/${f}`) : [])].filter((p) => fs.existsSync(p));
  let sub = 0;
  for (const t of targets) { const s = size(t); sub += s; console.log(`  ${a.apply ? 'removed' : 'would remove'} ${t.replace(ROOT + '/', '')} (${mb(s)})`); if (a.apply) fs.rmSync(t, { recursive: true, force: true }); }
  console.log(`${slug}: ${mb(sub)}${a.apply ? ' reclaimed' : ' reclaimable'}`); total += sub;
}
console.log(`TOTAL ${mb(total)} ${a.apply ? 'reclaimed' : 'reclaimable (dry run; add --apply after the user agrees)'}`);
