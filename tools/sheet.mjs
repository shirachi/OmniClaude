#!/usr/bin/env node
// node tools/sheet.mjs <slug> [--contact] [--strips] [--hook] [--frames 0,10,20] [--keyframes] [--out name]
// --keyframes: the KEYFRAME PROOF for the user checkpoint before in-betweening — timeline.keyframes[{f,note}] (storyboard)
//   or auto: frame 0, every sync[] event, the biggest-intensity events, and the last frame. Large cells, notes as labels.
// Renders frames directly with the engine (preview res) and tiles them into labeled sheets in qa/sheets/.
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { parseArgs, ensureDir } from '../engine/lib/paths.mjs';
import { loadReel, Renderer } from '../engine/lib/core.mjs';
import { transitionWindow, renderSize } from '../engine/lib/timeline.mjs';

let CW = 270, CH = 480, KW = 360, KH = 640;
const a = parseArgs(process.argv.slice(2));
const slug = a._[0];
if (!slug) { console.error('usage: node tools/sheet.mjs <slug> [--contact] [--strips] [--hook] [--frames list]'); process.exit(1); }
const R = await loadReel(slug);
const [PW, PH] = renderSize(R.tl, 'preview'), r = new Renderer(R, PW, PH);
if (PW > PH) { CW = 480; CH = 270; KW = 640; KH = 360; } // landscape cells
const N = R.tl.frames, outDir = `${R.dir}/qa/sheets`;
ensureDir(outDir);

async function sheet(name, frames, cols, labels = []) {
  const rows = Math.ceil(frames.length / cols);
  const c = createCanvas(cols * CW, rows * (CH + 28)), x = c.getContext('2d');
  x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
  frames.forEach((F, i) => {
    const cx = (i % cols) * CW, cy = Math.floor(i / cols) * (CH + 28);
    x.drawImage(r.frame(Math.max(0, Math.min(N - 1, F))), cx, cy, CW, CH);
    x.fillStyle = '#fff'; x.font = '600 18px sans-serif';
    x.fillText(`f${F} ${(F / 30).toFixed(2)}s ${labels[i] ?? ''}`.slice(0, Math.floor(CW / 8.5)), cx + 6, cy + CH + 20);
  });
  const p = `${outDir}/${name}.png`;
  fs.writeFileSync(p, await c.encode('png'));
  return p;
}

const made = [];
const all = !a.contact && !a.strips && !a.hook && !a.frames && !a.keyframes;
if (a.keyframes) {
  const tl = R.tl; let ks = tl.keyframes;
  if (!ks?.length) {
    const pick = new Map([[0, 'hook f0']]);
    for (const s of tl.sync ?? []) { const e = tl.events.find((x) => x.id === (s.event ?? s.id)); if (e) pick.set(e.frame + 2, e.visual ?? e.id); }
    for (const e of [...tl.events].sort((p, q) => (q.intensity ?? 0) - (p.intensity ?? 0))) { if (pick.size >= 8) break; if ([...pick.keys()].every((f) => Math.abs(f - e.frame) > 60)) pick.set(e.frame + 2, e.visual ?? e.id); }
    pick.set(N - 1, 'end');
    ks = [...pick.entries()].sort((p, q) => p[0] - q[0]).map(([f, note]) => ({ f, note }));
  }
  CW = KW; CH = KH;
  made.push(await sheet(a.out ?? 'keyframes', ks.map((k) => k.f), Math.min(PW > PH ? 3 : 4, ks.length), ks.map((k) => String(k.note ?? ''))));
  if (PW > PH) { CW = 480; CH = 270; } else { CW = 270; CH = 480; }
}
if (a.contact || all) {
  const frames = Array.from({ length: 24 }, (_, i) => Math.round((i * (N - 1)) / 23));
  made.push(await sheet('contact', frames, 4));
}
if (a.hook || all) {
  const frames = []; for (let F = 0; F <= Math.min(90, N - 1); F += 6) frames.push(F);
  made.push(await sheet('hook', frames, 8));
}
if (a.strips || all) {
  for (const s of R.tl.shots) {
    if (!s.in) continue;
    const [w0, w1] = s.in.frames ? transitionWindow(s) : [s.start - 3, s.start + 3];
    const lo = w0 - 2, hi = w1 + 1;
    const frames = Array.from({ length: 7 }, (_, i) => Math.round(lo + (i * (hi - lo)) / 6));
    made.push(await sheet(`strip_${s.id}_${s.in.type}`, frames, 7, frames.map((F) => (F === s.start ? 'HIT' : ''))));
  }
}
if (a.frames) { const fr = String(a.frames).split(',').map(Number); made.push(await sheet(a.out ?? `frames_${fr[0]}-${fr[fr.length - 1]}`, fr, 4)); }
console.log(made.map((p) => p.replace(R.dir + '/', '')).join('\n'));
