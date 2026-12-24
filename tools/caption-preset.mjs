#!/usr/bin/env node
// node tools/caption-preset.mjs <slug> [--preset phrase-yellow] [--check]
// Writes the user-approved caption block (library/styles/captions/<preset>.json) into reels/<slug>/bible/style.json, or with
// --check only compares and exits 1 on any difference. tools/finish.mjs runs --check on voxel-chibi reels so a drifted caption
// style is caught before the final export. Approved 2026-11-30 (love-is-patient): see the preset's "rules".
import fs from 'node:fs';
import { reelDir, readJSON, parseArgs } from '../engine/lib/paths.mjs';
const a = parseArgs(process.argv.slice(2)), slug = a._[0], name = a.preset ?? 'phrase-yellow';
if (!slug) { console.error('usage: node tools/caption-preset.mjs <slug> [--preset phrase-yellow] [--check]'); process.exit(1); }
const P = readJSON(new URL(`../library/styles/captions/${name}.json`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const file = `${reelDir(slug)}/bible/style.json`, S = readJSON(file, {}), cur = S.caption ?? {};
const diff = Object.keys(P.caption).filter((k) => JSON.stringify(cur[k]) !== JSON.stringify(P.caption[k]));
if (a.check) {
  if (diff.length) { console.log(`caption-preset: ${slug} differs from ${name} in ${diff.map((k) => `${k} (${JSON.stringify(cur[k])} vs ${JSON.stringify(P.caption[k])})`).join(', ')}; run node tools/caption-preset.mjs ${slug}`); process.exit(1); }
  console.log(`caption-preset: ${slug} matches ${name}`); process.exit(0);
}
S.caption = { ...cur, ...P.caption, note: `preset ${name} (${P.approved})` };
fs.writeFileSync(file, JSON.stringify(S, null, 1));
console.log(`caption-preset: wrote ${name} into ${file}${diff.length ? ` (changed ${diff.join(', ')})` : ' (already matched)'}`);
