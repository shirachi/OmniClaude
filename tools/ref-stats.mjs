#!/usr/bin/env node
// node tools/ref-stats.mjs <file>  — duration, resolution, fps, LUFS, true peak, hard-cut count as JSON.
import fs from 'node:fs';
import { ff, ffprobeJSON } from '../engine/lib/paths.mjs';

const file = process.argv[2];
if (!file || !fs.existsSync(file)) { console.error('usage: node tools/ref-stats.mjs <file>'); process.exit(1); }
const pr = ffprobeJSON(file), v = pr.streams.find((s) => s.codec_type === 'video'), a = pr.streams.find((s) => s.codec_type === 'audio');
const fr = (v?.avg_frame_rate ?? '0/1').split('/').map(Number);
const out = { file, duration_s: +Number(pr.format.duration).toFixed(2), width: v?.width, height: v?.height, fps: fr[1] ? +(fr[0] / fr[1]).toFixed(3) : null, audio: a ? { codec: a.codec_name, sample_rate: +a.sample_rate, channels: a.channels } : null };
if (a) {
  const r = ff(['-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { allowFail: true });
  const s = String(r.stderr), sum = s.slice(s.lastIndexOf('Summary:'));
  out.lufs = +(/I:\s+(-?[\d.]+) LUFS/.exec(sum)?.[1] ?? NaN);
  out.lra = +(/LRA:\s+(-?[\d.]+) LU/.exec(sum)?.[1] ?? NaN);
  out.true_peak_dbtp = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(sum)?.[1] ?? NaN);
}
const sc = ff(['-nostats', '-i', file, '-an', '-vf', "select='gt(scene,0.3)',showinfo", '-f', 'null', '-'], { allowFail: true });
out.hard_cuts = (String(sc.stderr).match(/Parsed_showinfo.*\bn:\s*\d+/g) ?? []).length;
console.log(JSON.stringify(out, null, 1));
