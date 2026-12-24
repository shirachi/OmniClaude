#!/usr/bin/env node
// Reusable asset library (library/assets/). Zero tokens.
//   node tools/asset-promote.mjs <slug> <file.mjs[,file2.mjs]> --kit <kit> [--style pixel-art] [--tags a,b] [--note "..."] [--as name.mjs]
//       copies reel modules (from reels/<slug>/assets/ or scenes/) into library/assets/<kit>/, never overwriting a
//       different file (writes <name>.new.mjs instead), renders a preview PNG from the module's draw()/preview, and
//       registers it in library/assets/index.json.
//   node tools/asset-promote.mjs --catalog      → rebuilds library/assets/catalog.png (all previews, labelled)
//   node tools/asset-promote.mjs --list [--style pixel-art]
// Using an asset in a reel: bible/style.json  "lib": ["pixel-kit/sprites", "pixel-kit/icons"]  → api.assets.sprites, api.assets.icons
// (a reel's own assets/<name>.mjs overrides a library module with the same name). Kits keep relative imports intact.
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { ROOT, reelDir, readJSON, writeJSON, ensureDir, fileUrl, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), LIB = `${ROOT}/library/assets`, IDX = `${LIB}/index.json`;
ensureDir(LIB);
const index = readJSON(IDX, { note: 'Registry of reusable assets. Load with bible/style.json "lib": ["<kit>/<name>"]. Previews in <kit>/previews/.', assets: [] });

async function preview(file, out) {
  try {
    const mod = await import(fileUrl(file) + `?t=${Date.now()}`);
    if (typeof mod.draw !== 'function') return null;
    const c = createCanvas(320, 320), x = c.getContext('2d');
    x.fillStyle = '#1a1d26'; x.fillRect(0, 0, 320, 320); x.translate(160, 160);
    const k = mod.preview?.size ? 260 / mod.preview.size : 1; x.scale(k, k);
    mod.draw(x, 0, mod.preview?.params ?? {});
    ensureDir(path.dirname(out)); fs.writeFileSync(out, await c.encode('png')); return out;
  } catch (e) { console.log(`  (no preview: ${e.message.split('\n')[0]})`); return null; }
}

if (a.list) {
  for (const e of index.assets.filter((e) => !a.style || e.style === a.style)) console.log(`${e.id.padEnd(30)} ${String(e.style).padEnd(14)} ${e.kind.padEnd(10)} ${(e.exports ?? []).slice(0, 6).join(',')}  — ${e.note ?? ''}`);
  process.exit(0);
}
if (a.catalog) {
  const items = index.assets.filter((e) => e.preview && fs.existsSync(`${LIB}/${e.preview}`));
  const cols = 4, cw = 270, ch = 300, c = createCanvas(cols * cw, Math.max(1, Math.ceil(items.length / cols)) * ch), x = c.getContext('2d');
  x.fillStyle = '#0d0f14'; x.fillRect(0, 0, c.width, c.height);
  for (const [i, e] of items.entries()) {
    const img = await loadImage(fs.readFileSync(`${LIB}/${e.preview}`)), cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
    x.drawImage(img, cx + 5, cy + 5, 260, 260); x.fillStyle = '#fff'; x.font = '600 16px sans-serif'; x.fillText(e.id.slice(0, 30), cx + 8, cy + 288);
  }
  fs.writeFileSync(`${LIB}/catalog.png`, await c.encode('png')); console.log(`library/assets/catalog.png (${items.length} previews)`); process.exit(0);
}

const slug = a._[0], files = String(a._[1] ?? '').split(',').filter(Boolean);
if (!slug || !files.length || !a.kit) { console.error('usage: node tools/asset-promote.mjs <slug> <file.mjs[,..]> --kit <kit> [--style s] [--tags a,b] [--note ".."] [--as name.mjs] | --catalog | --list'); process.exit(1); }
const kitDir = `${LIB}/${a.kit}`; ensureDir(kitDir);
for (const f of files) {
  const src = [f, `${reelDir(slug)}/assets/${f}`, `${reelDir(slug)}/scenes/${f}`].find((p) => fs.existsSync(p));
  if (!src) { console.log(`skip ${f}: not found`); continue; }
  const name = files.length === 1 && a.as ? a.as : path.basename(src);
  let dst = `${kitDir}/${name}`;
  const body = fs.readFileSync(src, 'utf8');
  if (fs.existsSync(dst) && fs.readFileSync(dst, 'utf8') !== body) { dst = dst.replace(/\.mjs$/, '.new.mjs'); console.log(`  ${name} differs from the library copy → wrote ${path.basename(dst)} (review, then replace by hand)`); }
  fs.writeFileSync(dst, body);
  const id = `${a.kit}/${path.basename(dst, '.mjs')}`;
  const exports = [...body.matchAll(/^export (?:async )?(?:function|const|let) ([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  const pv = await preview(dst, `${kitDir}/previews/${path.basename(dst, '.mjs')}.png`);
  const entry = { id, file: `${a.kit}/${path.basename(dst)}`, kind: /scenes/.test(src) ? 'scene-ref' : 'asset', style: a.style ?? null,
    source_reel: slug, exports, tags: a.tags ? String(a.tags).split(',') : [], preview: pv ? path.relative(LIB, pv).replace(/\\/g, '/') : null, note: a.note ?? '', added: new Date().toISOString().slice(0, 10) };
  index.assets = index.assets.filter((e) => e.id !== id).concat(entry);
  console.log(`promoted ${id} (${exports.length} exports${pv ? ', preview' : ''})`);
}
writeJSON(IDX, index);
