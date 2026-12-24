// ffmpeg helpers: raw RGBA pipe encoder, concat, two-pass loudnorm mux.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { ffmpegPath, ff } from './paths.mjs';

export function openEncoder(out, W, H, { crf = 14, preset = 'veryfast' } = {}) {
  const p = spawn(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', '30',
    '-i', '-', '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '30', '-bf', '2', '-r', '30', out], { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  const done = new Promise((res, rej) => p.on('close', (c) => (c === 0 ? res() : rej(new Error(`encoder exit ${c}: ${err.slice(-800)}`)))));
  return {
    async write(buf) { if (!p.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) await new Promise((r) => p.stdin.once('drain', r)); },
    async close() { p.stdin.end(); await done; },
  };
}

export function concat(files, out, listPath) {
  fs.writeFileSync(listPath, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
  ff(['-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', '-movflags', '+faststart', out]);
}

// Two-pass EBU R128 loudnorm (linear when possible). Returns measured first-pass JSON.
export function loudnormMeasure(wav, { I = -14, TP = -1.5, LRA = 11 } = {}) {
  const r = ff(['-i', wav, '-af', `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, '-f', 'null', '-'], { allowFail: false });
  const m = /\{[\s\S]*?\}/g, all = String(r.stderr).match(m);
  return JSON.parse(all[all.length - 1]);
}
export function loudnormFilter(meas, { I = -14, TP = -1.5, LRA = 11 } = {}) {
  return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true:print_format=summary`;
}

/** Mux video + wav with two-pass loudnorm. video: {copy:true} or {crf} re-encode. */
export function muxLoudnorm(videoIn, wav, out, { copy = true, crf = 17, preset = 'slow', maxrate = null } = {}) {
  const meas = loudnormMeasure(wav);
  // maxrate (e.g. "20M") caps peaks so players/hardware decoders accept the stream; level follows the cap.
  const cap = maxrate ? ['-maxrate', maxrate, '-bufsize', `${parseFloat(maxrate) * 2}M`, '-level', parseFloat(maxrate) <= 20 ? '4.1' : '4.2'] : [];
  const v = copy ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', preset, '-crf', String(crf), ...cap, '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30'];
  ff(['-loglevel', 'error', '-i', videoIn, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', ...v,
    '-af', `${loudnormFilter(meas)},aresample=48000`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', out]);
  return meas;
}
