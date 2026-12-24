#!/usr/bin/env node
// node library/assets/voxel-chibi/scholar-bake.mjs <slug> <name> [--perf library/assets/voxel-chibi/perf-showcase.mjs] [--frames 0,70] [--sheet]
// Bakes the rig3 Scholar (turnaround views, sprite faces) for a perf module that exports N and pose(f) -> reels/<slug>/renders/sprites/<name>/scholar/.
// The 3D scene shows the frames with chibi3d.billboard(); jump height (pose.y, metres) is applied there, in the world, so the shadow stays on the ground.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { drawScholar, HEIGHT } from '../cast-layered/rig3.mjs';
import { ROOT, parseArgs, ensureDir } from '../../../engine/lib/paths.mjs';
const a = parseArgs(process.argv.slice(2)), [slug, name] = a._, P = await import(pathToFileURL(path.resolve(ROOT, a.perf ?? 'library/assets/voxel-chibi/perf-showcase.mjs')).href);
const CW = 800, CH = 980, FX = 400, FY = 930, PXH = 640, HEIGHT_M = 1.45, sc = PXH / HEIGHT, out = `${ROOT}/reels/${slug}/renders/sprites/${name}/scholar`; ensureDir(out);
const frames = a.frames ? String(a.frames).split(',').map(Number) : Array.from({ length: P.N }, (_, i) => i), man = { char: 'scholar', w: CW, h: CH, feet: [FX, FY], ppm: PXH / HEIGHT_M, height_m: HEIGHT_M, frames: {} };
const cv = createCanvas(CW, CH), ctx = cv.getContext('2d');
if (a.sheet) {
  const k = 0.3, cols = Math.min(10, frames.length), rows = Math.ceil(frames.length / cols), S = createCanvas(cols * CW * k, rows * CH * k), c = S.getContext('2d'); c.fillStyle = '#9aa7b8'; c.fillRect(0, 0, S.width, S.height); c.font = 'bold 20px Arial';
  frames.forEach((f, i) => { ctx.clearRect(0, 0, CW, CH); const p = P.pose(f); drawScholar(ctx, { ...p, x: FX, y: FY - p.y * man.ppm * 0.6, scale: sc }); const x = (i % cols) * CW * k, y = Math.floor(i / cols) * CH * k; c.drawImage(cv, x, y, CW * k, CH * k); c.fillStyle = '#123'; c.fillText(`${f} ${p.seg}`, x + 8, y + 22); });
  fs.writeFileSync(`${out}/_sheet.png`, await S.encode('png')); console.log(`sheet -> reels/${slug}/renders/sprites/${name}/scholar/_sheet.png`); process.exit(0);
}
for (const f of frames) { ctx.clearRect(0, 0, CW, CH); drawScholar(ctx, { ...P.pose(f), x: FX, y: FY, scale: sc }); fs.writeFileSync(`${out}/${String(f).padStart(5, '0')}.png`, await cv.encode('png')); man.frames[f] = { lamp: [FX, FY] }; }
fs.writeFileSync(`${out}/manifest.json`, JSON.stringify(man)); console.log(`baked ${frames.length} frames -> reels/${slug}/renders/sprites/${name}/scholar/`);
