#!/usr/bin/env node
// node tools/ref-forensics.mjs <video> <outdir> [--thresh 0.3] [--cols 6]
// Zero-token reference forensics: stats, hard-cut detection, a shot list, and labelled sheets.
//   outdir/forensics.json  {stats, cuts:[s], shots:[{n,start,end,dur}]}
//   outdir/shots.png       one mid-frame per shot, labelled "#n start dur"
//   outdir/motion_<k>.png  start/mid/end of every shot (3 columns per shot; 4 shots per row)
//   outdir/native/         full-res mid-frames (for pixel-grid / palette measurement)
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { ff, ffprobeJSON, parseArgs, ensureDir } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2));
const [file, out] = a._;
if (!file || !out) { console.error('usage: node tools/ref-forensics.mjs <video> <outdir> [--thresh 0.3]'); process.exit(1); }
ensureDir(out); ensureDir(`${out}/native`); ensureDir(`${out}/_tmp`);
const pr = ffprobeJSON(file), v = pr.streams.find((s) => s.codec_type === 'video');
const fr = v.avg_frame_rate.split('/').map(Number), fps = fr[0] / fr[1], dur = +pr.format.duration;
const thresh = +(a.thresh ?? 0.3);
const sc = String(ff(['-nostats', '-i', file, '-an', '-vf', `select='gt(scene,${thresh})',showinfo`, '-f', 'null', '-'], { allowFail: true }).stderr);
let cuts = [...sc.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]);
cuts = cuts.filter((t, i) => i === 0 || t - cuts[i - 1] > 0.25); // flash/strobe guard
const edges = [0, ...cuts, dur];
const shots = edges.slice(0, -1).map((s, i) => ({ n: i + 1, start: +s.toFixed(2), end: +edges[i + 1].toFixed(2), dur: +(edges[i + 1] - s).toFixed(2) }));
const stats = { file: path.basename(file), w: v.width, h: v.height, fps: +fps.toFixed(3), duration_s: +dur.toFixed(2), bitrate_kbps: Math.round(+pr.format.bit_rate / 1000), codec: v.codec_name, encoder: pr.format.tags?.encoder ?? null, shots: shots.length, asl_s: +(dur / shots.length).toFixed(2) };

const grab = (t, w, p) => ff(['-y', '-loglevel', 'error', '-ss', t.toFixed(3), '-i', file, '-frames:v', '1', ...(w ? ['-vf', `scale=${w}:-2`] : []), p]);
const TW = 216, TH = Math.round(TW * v.height / v.width);
const label = (g, x, y, txt) => { g.font = 'bold 15px Consolas, monospace'; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(txt, x + 5, y + 18); g.fillStyle = '#ff0'; g.fillText(txt, x + 5, y + 18); };

const thumbs = [];
for (const s of shots) {
  const ts = [Math.min(s.start + 0.08, s.end - 0.02), (s.start + s.end) / 2, Math.max(s.end - 0.1, s.start)];
  const ps = ts.map((t, k) => { const p = `${out}/_tmp/s${s.n}_${k}.png`; grab(t, TW, p); return p; });
  for (const k of [2, 0]) if (!fs.existsSync(ps[k])) { grab(Math.max(s.start, ts[k] - 0.4), TW, ps[k]); if (!fs.existsSync(ps[k])) ps[k] = ps[1]; } // seek past the last frame
  grab(ts[1], 0, `${out}/native/shot${String(s.n).padStart(2, '0')}_${ts[1].toFixed(2)}.png`);
  thumbs.push({ s, ps });
}
// shots sheet
const cols = +(a.cols ?? 6), rows = Math.ceil(thumbs.length / cols);
let c = createCanvas(cols * TW, rows * TH), g = c.getContext('2d');
for (const [i, t] of thumbs.entries()) { const x = (i % cols) * TW, y = Math.floor(i / cols) * TH; g.drawImage(await loadImage(fs.readFileSync(t.ps[1])), x, y, TW, TH); label(g, x, y, `#${t.s.n} ${t.s.start}s ${t.s.dur}s`); }
fs.writeFileSync(`${out}/shots.png`, c.toBuffer('image/png'));
// motion sheets: 4 shots per row × 3 frames, 3 rows per sheet
const per = 12, mw = 150, mh = Math.round(mw * v.height / v.width);
for (let k = 0; k * per < thumbs.length; k++) {
  const part = thumbs.slice(k * per, (k + 1) * per), r = Math.ceil(part.length / 4);
  c = createCanvas(4 * (3 * mw + 8), r * mh); g = c.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, c.width, c.height);
  for (const [i, t] of part.entries()) {
    const x0 = (i % 4) * (3 * mw + 8), y = Math.floor(i / 4) * mh;
    for (let j = 0; j < 3; j++) g.drawImage(await loadImage(fs.readFileSync(t.ps[j])), x0 + j * mw, y, mw, mh);
    label(g, x0, y, `#${t.s.n} ${t.s.start}s`);
  }
  fs.writeFileSync(`${out}/motion_${k}.png`, c.toBuffer('image/png'));
}
fs.rmSync(`${out}/_tmp`, { recursive: true, force: true });
fs.writeFileSync(`${out}/forensics.json`, JSON.stringify({ stats, cuts, shots }, null, 1));
console.log(JSON.stringify(stats));
