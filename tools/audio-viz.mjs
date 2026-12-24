#!/usr/bin/env node
// node tools/audio-viz.mjs <slug> [--per 300] [--range a-b] [--video renders/preview.mp4] [--no-video] [--overview-only]
//   or: node tools/audio-viz.mjs --file song.mp3 [--seconds 60] [--out dir]   (music only, before a reel exists)
// Zero-token "sync map": draws audio as pictures Claude can read, on one frame-accurate time axis:
//   ruler (frames/seconds/beats) · shots + transitions · spectrogram · music / VO / SFX envelopes · onset strength
//   · video motion energy · captions · every timeline event as a vertical line.
// Writes qa/sync/overview.png (whole reel), qa/sync/strip_<a>-<b>.png (one per --per frames) and qa/sync/sync_map.json
// (per-event nearest audio-onset and motion-peak deltas). Viewing one PNG costs ~1.5k tokens; making them costs 0.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { reelDir, readJSON, writeJSON, ensureDir, ffmpegPath, parseArgs } from '../engine/lib/paths.mjs';
import { normalizeTimeline } from '../engine/lib/timeline.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
const SR = 16000, FPS = 30, W = 1800, PAD = 90;
const KIND = { impact: '#ff4d4d', drop: '#ff2bd6', whoosh: '#4dc3ff', riser: '#7f8cff', pop: '#ffd84d', tick: '#bbbbbb', chime: '#7dffb0', swell: '#ffa64d', vacuum: '#ffffff' };

if (!slug && !a.file) { console.error('usage: node tools/audio-viz.mjs <slug> [--per 300] [--range a-b]  |  --file song.mp3 [--seconds 60] [--out dir]'); process.exit(1); }
const dir = slug ? reelDir(slug) : null;
const outDir = a.out ?? (dir ? `${dir}/qa/sync` : '.'); ensureDir(outDir);
const tl = dir ? normalizeTimeline(readJSON(`${dir}/timeline.json`)) : { fps: FPS, frames: 0, shots: [], events: [], captions: [], bpm: null };
const fps = tl.fps ?? FPS, spf = SR / fps;

function decode(file, { start = 0, dur } = {}) {
  if (!file || !fs.existsSync(file)) return null;
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-ss', String(start), '-i', file, ...(dur ? ['-t', String(dur)] : []), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength - (r.stdout.byteLength % 4)));
}
// Per-video-frame features: rms dB, onset strength (low+high band flux, same method as music-analyze).
function features(x, N) {
  const rms = new Float32Array(N), on = new Float32Array(N);
  let lp = 0, plo = 0, phi = 0;
  for (let f = 0; f < N; f++) {
    const i0 = Math.round(f * spf), i1 = Math.min(x.length, Math.round((f + 1) * spf));
    let s = 0, slo = 0, shi = 0;
    for (let i = i0; i < i1; i++) { lp += 0.05 * (x[i] - lp); const h = x[i] - lp; s += x[i] * x[i]; slo += lp * lp; shi += h * h; }
    const n = Math.max(1, i1 - i0), lo = Math.log(1e-6 + slo / n), hi = Math.log(1e-6 + shi / n);
    rms[f] = 10 * Math.log10(s / n + 1e-12);
    on[f] = f ? Math.max(0, lo - plo) + Math.max(0, hi - phi) : 0; plo = lo; phi = hi;
  }
  return { rms, on };
}
function motionEnergy(video, N) {
  if (!video || !fs.existsSync(video)) return null;
  const w = 54, h = 96, r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-i', video, '-an', '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
  const b = r.stdout, n = Math.min(N, Math.floor(b.length / (w * h))), m = new Float32Array(N);
  for (let f = 1; f < n; f++) { let d = 0; const o = f * w * h, p = (f - 1) * w * h; for (let i = 0; i < w * h; i++) d += Math.abs(b[o + i] - b[p + i]); m[f] = d / (w * h) / 255; }
  return m;
}
const peakNear = (arr, f, r = 3) => { let best = -1, bv = -Infinity; for (let k = Math.max(0, f - r); k <= Math.min(arr.length - 1, f + r); k++) if (arr[k] > bv) { bv = arr[k]; best = k; } return best; };

// --- sources
const music = dir ? [`${dir}/audio/stem_music.wav`, `${dir}/audio/master.wav`].find((p) => fs.existsSync(p)) : a.file;
const xMaster = decode(dir ? [`${dir}/audio/master.wav`, music].find((p) => p && fs.existsSync(p)) : a.file, { dur: a.seconds });
if (!xMaster) { console.error('no audio found (audio/master.wav or --file)'); process.exit(1); }
const N = tl.frames || Math.floor(xMaster.length / spf);
const lanes = { music: decode(music), vo: dir ? decode(`${dir}/audio/stem_vo.wav`) : null, sfx: dir ? decode(`${dir}/audio/stem_sfx.wav`) : null };
const F = { master: features(xMaster, N) };
for (const [k, x] of Object.entries(lanes)) if (x) F[k] = features(x, N);
const video = a['no-video'] || !dir ? null : `${dir}/${a.video ?? 'renders/preview.mp4'}`;
const motion = motionEnergy(video, N);
const ana = dir ? readJSON(`${dir}/audio/music_analysis.json`, null) : null;
const voMap = dir ? readJSON(`${dir}/audio/vo_map.json`, null) : null;
const off = tl.music?.offset_frames ?? 0, bf = tl.beat_frames;
const srcStart = Math.round((dir ? readJSON(`${dir}/audio/score.json`, {}).source_start_s ?? 0 : 0) * fps);

// --- sync map json
const onsetNorm = (() => { const o = F.master.on, s = [...o].sort((p, q) => p - q); return s[Math.floor(s.length * 0.98)] || 1; })();
const sync = tl.events.map((e) => {
  const pa = peakNear(F.master.on, e.frame), pm = motion ? peakNear(motion, e.frame) : -1;
  return { id: e.id, kind: e.kind, frame: e.frame, audio_peak_delta: pa - e.frame, audio_peak_strength: +(F.master.on[pa] / onsetNorm).toFixed(2),
    motion_peak_delta: motion ? pm - e.frame : null, motion_peak: motion ? +motion[pm].toFixed(3) : null };
});
const weak = sync.filter((s) => ['impact', 'drop', 'pop'].includes(s.kind) && (Math.abs(s.audio_peak_delta) > 1 || s.audio_peak_strength < 0.25));
const corr = (() => { if (!motion) return null; const A = F.master.on, n = N; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += A[i]; mb += motion[i]; } ma /= n; mb /= n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { const da = A[i] - ma, db = motion[i] - mb; sab += da * db; saa += da * da; sbb += db * db; } return +(sab / Math.sqrt(saa * sbb || 1)).toFixed(3); })();
// VO intelligibility: VO level minus music level while each line plays (dB). Needs stems.
const voMargin = (voMap?.lines ?? []).filter(() => F.vo && F.music).map((l) => {
  let v = 0, m = 0, n = 0; for (let f = l.frame; f < Math.min(N, l.end_frame); f++) { v += 10 ** (F.vo.rms[f] / 10); m += 10 ** (F.music.rms[f] / 10); n++; }
  return { id: l.id, frame: l.frame, margin_db: n ? +(10 * Math.log10(v / n) - 10 * Math.log10(m / n)).toFixed(1) : null };
});
if (dir) writeJSON(`${outDir}/sync_map.json`, { slug, frames: N, onset_motion_corr: corr, weak_hits: weak.map((s) => s.id), vo_margin_db: voMargin, events: sync });

// --- drawing
async function spectrum(f0, f1, w, h) {
  const src = dir ? `${dir}/audio/master.wav` : a.file, tmp = `${outDir}/_spec_${f0}.png`;
  const base = `showspectrumpic=s=${w}x${h}:legend=0:scale=cbrt:color=intensity`;
  let r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(f0 / fps), '-t', String((f1 - f0) / fps), '-i', src, '-ac', '1', '-lavfi', `${base}:fscale=log`, tmp]);
  if (r.status !== 0) r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(f0 / fps), '-t', String((f1 - f0) / fps), '-i', src, '-ac', '1', '-lavfi', base, tmp]);
  if (r.status !== 0 || !fs.existsSync(tmp)) return null;
  const img = await loadImage(fs.readFileSync(tmp)); fs.rmSync(tmp); return img;
}
async function strip(f0, f1, name, title) {
  const px = (W - PAD - 10) / (f1 - f0), X = (f) => PAD + (f - f0) * px;
  const L = [['ruler', 34], ['shots', 30], ['spectrum', 150], ['music', 64], ['vo', 54], ['sfx', 44], ['onset', 54], ['motion', motion ? 44 : 0], ['captions', 46]].filter((l) => l[1]);
  const H = 40 + L.reduce((s, l) => s + l[1] + 6, 0) + 10, c = createCanvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#0d0f14'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.font = '600 20px sans-serif'; x.fillText(title, 10, 26);
  let y = 40; const Y = {};
  for (const [k, h] of L) { Y[k] = [y, h]; x.fillStyle = '#161a22'; x.fillRect(PAD, y, W - PAD - 10, h); x.fillStyle = '#8a93a6'; x.font = '600 14px sans-serif'; x.fillText(k.toUpperCase(), 8, y + h / 2 + 5); y += h + 6; }
  const env = (lane, arr, color, lo = -60, hi = 0) => {
    if (!arr) return; const [y0, h] = Y[lane]; x.fillStyle = color;
    for (let f = f0; f < f1; f++) { const v = Math.max(0, Math.min(1, (arr[f] - lo) / (hi - lo))); const bh = v * h; x.fillRect(X(f), y0 + (h - bh) / 2, Math.max(1, px - (px > 3 ? 1 : 0)), bh); }
  };
  const bars = (lane, arr, color, norm) => {
    if (!arr) return; const [y0, h] = Y[lane]; x.fillStyle = color;
    for (let f = f0; f < f1; f++) { const v = Math.min(1, arr[f] / norm); x.fillRect(X(f), y0 + h - v * h, Math.max(1, px - (px > 3 ? 1 : 0)), v * h); }
  };
  // ruler: beat ticks + 1 s labels
  { const [y0, h] = Y.ruler; x.font = '12px sans-serif';
    if (bf) for (let k = Math.ceil((f0 - off) / bf); off + k * bf < f1; k++) { const f = off + k * bf; x.fillStyle = k % 4 === 0 ? '#ffd84d' : '#6b7280'; x.fillRect(X(f), y0 + (k % 4 === 0 ? 0 : h / 2), 1, k % 4 === 0 ? h : h / 2); }
    x.fillStyle = '#e5e7eb'; for (let f = Math.ceil(f0 / fps) * fps; f < f1; f += fps) x.fillText(`f${f} ${(f / fps).toFixed(0)}s`, X(f) + 3, y0 + 12); }
  // shots
  { const [y0, h] = Y.shots; x.font = '600 13px sans-serif';
    tl.shots.forEach((s, i) => { if (s.end <= f0 || s.start >= f1) return; const xa = X(Math.max(f0, s.start)), xb = X(Math.min(f1, s.end)); x.fillStyle = i % 2 ? '#24304a' : '#2e3b58'; x.fillRect(xa, y0, xb - xa, h);
      x.fillStyle = '#fff'; x.fillText(`${s.id}${s.in ? ' ←' + s.in.type : ''}`.slice(0, Math.max(3, Math.floor((xb - xa) / 7))), xa + 3, y0 + 19);
      if (s.in?.frames) { x.fillStyle = 'rgba(255,216,77,0.35)'; x.fillRect(X(s.start - Math.floor(s.in.frames / 2)), y0, s.in.frames * px, h); } }); }
  const sp = await spectrum(f0, f1, Math.round((f1 - f0) * px), Y.spectrum[1]); if (sp) x.drawImage(sp, PAD, Y.spectrum[0]);
  env('music', F.music?.rms ?? F.master.rms, '#4dc3ff'); env('vo', F.vo?.rms, '#7dffb0'); env('sfx', F.sfx?.rms, '#ffa64d');
  bars('onset', F.master.on, '#ff6b6b', onsetNorm); if (motion) bars('motion', motion, '#c084fc', Math.max(0.02, [...motion].sort((p, q) => p - q)[Math.floor(N * 0.98)]));
  // VO line spans
  if (voMap?.lines) { const [y0] = Y.vo; x.font = '600 12px sans-serif'; for (const l of voMap.lines) { if (l.end_frame <= f0 || l.frame >= f1) continue; x.strokeStyle = '#7dffb0'; x.strokeRect(X(Math.max(f0, l.frame)), y0 + 1, (Math.min(f1, l.end_frame) - Math.max(f0, l.frame)) * px, Y.vo[1] - 2); x.fillStyle = '#d1fae5'; x.fillText(l.id, X(Math.max(f0, l.frame)) + 3, y0 + 13); } }
  // drops from music analysis
  if (ana?.drops) for (const d of ana.drops) { const f = d.frame - srcStart; if (f < f0 || f >= f1) continue; x.fillStyle = '#ff2bd6'; x.beginPath(); x.moveTo(X(f), Y.onset[0]); x.lineTo(X(f) - 6, Y.onset[0] - 8); x.lineTo(X(f) + 6, Y.onset[0] - 8); x.fill(); }
  // captions
  { const [y0, h] = Y.captions; x.font = '600 13px sans-serif'; tl.captions.forEach((cp, i) => { if (cp.end <= f0 || cp.start >= f1) return; const xa = X(Math.max(f0, cp.start)), xb = X(Math.min(f1, cp.end)); x.fillStyle = i % 2 ? '#3b2f4a' : '#4a3b5c'; x.fillRect(xa, y0 + (i % 2) * (h / 2), xb - xa, h / 2); x.fillStyle = '#fff'; x.fillText(String(cp.text).slice(0, Math.max(2, Math.floor((xb - xa) / 7))), xa + 3, y0 + (i % 2) * (h / 2) + 16); }); }
  // events through all lanes
  x.font = '600 11px sans-serif';
  for (const e of tl.events) { if (e.frame < f0 || e.frame >= f1) continue; const col = KIND[e.kind] ?? '#fff'; x.fillStyle = col; x.globalAlpha = 0.55; x.fillRect(X(e.frame), Y.shots[0], Math.max(1, px * 0.6), H - Y.shots[0] - 10); x.globalAlpha = 1;
    if (px >= 2) x.fillText(e.id, X(e.frame) + 2, Y.spectrum[0] + 11 + (tl.events.indexOf(e) % 4) * 12); }
  const p = `${outDir}/${name}.png`; fs.writeFileSync(p, await c.encode('png')); return p;
}

const made = [];
const [r0, r1] = a.range ? String(a.range).split('-').map(Number) : [0, N];
made.push(await strip(r0, r1, a.range ? `range_${r0}-${r1}` : 'overview', `${slug ?? a.file}  f${r0}-f${r1}  ${tl.bpm ? tl.bpm + ' bpm, beat ' + bf + 'f' : ''}  onset↔motion r=${corr ?? 'n/a'}  weak hits: ${weak.length}`));
if (!a['overview-only'] && !a.range) { const per = Number(a.per ?? 300); for (let s = 0; s < N; s += per) made.push(await strip(s, Math.min(N, s + per), `strip_${s}-${Math.min(N, s + per)}`, `f${s}-f${Math.min(N, s + per)}`)); }
console.log(made.map((p) => p.replace((dir ?? '') + '/', '')).join('\n'));
if (dir) console.log(`sync_map.json: onset↔motion r=${corr}, weak hits ${weak.length ? weak.map((s) => s.id).join(',') : 'none'}, VO margin min ${voMargin.length ? Math.min(...voMargin.map((v) => v.margin_db)) : 'n/a'} dB`);
