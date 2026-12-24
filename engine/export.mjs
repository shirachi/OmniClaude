#!/usr/bin/env node
// node engine/export.mjs <slug>
// Final 1080x1920 render (cached segments) + two-pass loudnorm (-14 LUFS, TP -1.5) + H.264 High yuv420p CRF 17,
// AAC 192k / 48 kHz, +faststart  →  reels/<slug>/final/<slug>.mp4
import fs from 'node:fs';
import { reelDir, writeJSON, ensureDir, ffprobeJSON, parseArgs, readJSON, safeName, ff } from './lib/paths.mjs';
import { renderReel } from './render.mjs';
import { muxLoudnorm } from './lib/mux.mjs';

const args = parseArgs(process.argv.slice(2)), slug = args._[0], maxrate = args.maxrate ?? null; // --maxrate 20M for social uploads
if (!slug) { console.error('usage: node engine/export.mjs <slug>'); process.exit(1); }
const dir = reelDir(slug);
const LF = readJSON(`${dir}/timeline.json`, {}).profile === 'longform'; // longform chapters export silent until picture lock
if (!LF && !fs.existsSync(`${dir}/audio/master.wav`)) { console.error(`missing audio/master.wav; run: node engine/audio/mix.mjs ${slug}`); process.exit(1); }
try {
  const t0 = performance.now();
  const st = await renderReel(slug, { mode: 'final' });
  ensureDir(`${dir}/final`);
  const out = `${dir}/final/${safeName(slug)}.mp4`;
  const silent = LF && !fs.existsSync(`${dir}/audio/master.wav`);
  let meas = {};
  if (silent) { const mr = maxrate ?? '12M'; ff(['-loglevel', 'error', '-i', `${dir}/renders/final_video.mp4`, '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '17', '-maxrate', mr, '-bufsize', `${parseInt(mr) * 2}M`, '-r', '30', '-movflags', '+faststart', out]); }
  else meas = muxLoudnorm(`${dir}/renders/final_video.mp4`, `${dir}/audio/master.wav`, out, { copy: false, crf: 17, preset: 'medium', maxrate: LF ? (maxrate ?? '12M') : maxrate });
  const pr = ffprobeJSON(out), v = pr.streams.find((s) => s.codec_type === 'video'), a = pr.streams.find((s) => s.codec_type === 'audio');
  const info = { file: `final/${safeName(slug)}.mp4`, size_mb: +(fs.statSync(out).size / 1048576).toFixed(2), video: `${v.width}x${v.height} ${v.avg_frame_rate} ${v.codec_name} ${v.profile} ${v.pix_fmt}`,
    audio: a ? `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : 'none (silent)', duration_s: +Number(pr.format.duration).toFixed(3), measured_pre_norm: { lufs: meas.input_i, tp: meas.input_tp, lra: meas.input_lra },
    render: { ms_per_frame: st.ms_per_frame, rendered_segments: st.rendered_segments, cached_segments: st.cached_segments }, wall_s: +((performance.now() - t0) / 1000).toFixed(1) };
  writeJSON(`${dir}/final/export.json`, info);
  console.log(JSON.stringify(info));
} catch (e) { console.error(e.stack || e.message); process.exit(1); }
