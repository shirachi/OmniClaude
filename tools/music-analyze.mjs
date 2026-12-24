#!/usr/bin/env node
// node tools/music-analyze.mjs <audio file> [--slug <slug>] [--cue 69.0,41.5] [--fps 30] [--seconds 120]
// Zero-token music analysis: tempo, beat grid phase, strongest onsets ("drops"), quiet dips, and for each --cue
// the nearest real transient. Writes reels/<slug>/audio/music_analysis.json when --slug is given.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ffmpegPath, reelDir, writeJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), file = a._[0];
if (!file || !fs.existsSync(file)) { console.error('usage: node tools/music-analyze.mjs <file> [--slug s] [--cue 69.0] [--fps 30]'); process.exit(1); }
const fps = Number(a.fps ?? 30), SR = 8000, HOP = 80; // envelope at 100 frames/s
const r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-i', file, ...(a.seconds ? ['-t', String(a.seconds)] : []), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
const x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength - (r.stdout.byteLength % 4)));
const n = Math.floor(x.length / HOP), lo = new Float32Array(n), hi = new Float32Array(n), rms = new Float32Array(n);
let lp = 0;
for (let i = 0; i < n; i++) {
  let s = 0, sh = 0, t = 0;
  for (let j = i * HOP; j < (i + 1) * HOP; j++) { lp += 0.05 * (x[j] - lp); const h = x[j] - lp; s += lp * lp; sh += h * h; t += x[j] * x[j]; }
  lo[i] = Math.log(1e-6 + s); hi[i] = Math.log(1e-6 + sh); rms[i] = 10 * Math.log10(t / HOP + 1e-12);
}
const on = new Float32Array(n);
for (let i = 1; i < n; i++) on[i] = Math.max(0, lo[i] - lo[i - 1]) + Math.max(0, hi[i] - hi[i - 1]);
// tempo via autocorrelation (lags 60..180 bpm), parabolic refinement, folded into 90..180
const mean = on.reduce((s, v) => s + v, 0) / n, ac = new Map();
for (let L = 33; L <= 100; L++) { let s = 0; for (let i = 0; i + L < n; i++) s += (on[i] - mean) * (on[i + L] - mean); ac.set(L, s); }
const best = [...ac.entries()].sort((p, q) => q[1] - p[1])[0][0];
const y0 = ac.get(best - 1) ?? 0, y1 = ac.get(best), y2 = ac.get(best + 1) ?? 0, den = y0 - 2 * y1 + y2;
let bpm = 6000 / (best + (den ? (y0 - y2) / (2 * den) : 0));
while (bpm < 90) bpm *= 2; while (bpm > 180) bpm /= 2;
const beatS = 60 / bpm;
let phase = 0, ps = -1;
for (let k = 0; k < 100; k++) { const p = (k / 100) * beatS; let s = 0; for (let t = p; t * 100 < n; t += beatS) s += on[Math.round(t * 100)] ?? 0; if (s > ps) { ps = s; phase = p; } }
// loudness rises over the previous 0.3 s = candidate drops (≥1.5 s apart)
const rises = [];
for (let i = 30; i < n; i++) { let m = Infinity; for (let k = i - 30; k < i; k++) m = Math.min(m, rms[k]); rises.push({ i, d: rms[i] - m }); }
const sorted = [...rises].sort((p, q) => q.d - p.d), drops = [];
for (const e of sorted) { if (drops.length >= 8) break; if (drops.every((d) => Math.abs(d.i - e.i) > 150)) drops.push(e); }
const obj = (i, extra = {}) => ({ t: +(i / 100).toFixed(3), frame: Math.round((i / 100) * fps), beat: +((i / 100 - phase) / beatS).toFixed(2), ...extra });
// quiet dips: ≥0.15 s at least 12 dB under the preceding 1 s mean
const dips = [];
for (let i = 100; i < n - 15; i++) {
  let m = 0; for (let k = i - 100; k < i; k++) m += rms[k]; m /= 100;
  let ok = true; for (let k = i; k < i + 15; k++) if (rms[k] > m - 12) { ok = false; break; }
  if (ok && (!dips.length || i - dips[dips.length - 1].i > 50)) dips.push({ i });
}
const cues = (a.cue ? String(a.cue).split(',').map(Number) : []).map((c) => {
  const near = rises.filter((e) => Math.abs(e.i / 100 - c) <= 1).sort((p, q) => q.d - p.d)[0];
  return { cue_s: c, cue_frame: Math.round(c * fps), nearest_transient: near ? obj(near.i, { rise_db: +near.d.toFixed(1), delta_frames: Math.round((near.i / 100 - c) * fps) }) : null };
});
const out = { file, duration_s: +(n / 100).toFixed(2), bpm: +bpm.toFixed(2), beat_frames: +((60 * fps) / bpm).toFixed(4), beat_phase_s: +phase.toFixed(3),
  offset_frames: Math.round(phase * fps), drops: drops.map((d) => obj(d.i, { rise_db: +d.d.toFixed(1) })), dips: dips.slice(0, 12).map((d) => obj(d.i)), cues };
if (a.slug) writeJSON(`${reelDir(a.slug)}/audio/music_analysis.json`, out);
console.log(JSON.stringify(out, null, 1));
