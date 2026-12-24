#!/usr/bin/env node
// node engine/render.mjs <slug> [--preview] [--final] [--frames 0,30,60] [--range a-b] [--style-frame] [--no-cache]
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, ensureDir, sha1, parseArgs, hasFfmpeg } from './lib/paths.mjs';
import { loadReel, Renderer, engineHash, reelStaticHash, sceneHash, styleFrame } from './lib/core.mjs';
import { shotsInRange, renderSize } from './lib/timeline.mjs';
import { LayoutLog } from './lib/text.mjs';
import { openEncoder, concat, muxLoudnorm } from './lib/mux.mjs';

export const SEG = 90;
export const RES = { preview: [540, 960], final: [1080, 1920] };

export async function renderFramesPNG(slug, frames, mode = 'preview', outDir) {
  const R = await loadReel(slug);
  const [W, H] = renderSize(R.tl, mode);
  const r = new Renderer(R, W, H);
  outDir ??= `${R.dir}/renders/frames`;
  ensureDir(outDir);
  const out = [];
  for (const F of frames) {
    const c = r.frame(F);
    const p = `${outDir}/${mode}_${String(F).padStart(5, '0')}.png`;
    fs.writeFileSync(p, await c.encode('png'));
    out.push(p);
  }
  return out;
}

// Render a full reel in cached 90-frame segments. Returns stats.
export async function renderReel(slug, { mode = 'preview', noCache = false, log = console.log } = {}) {
  if (!hasFfmpeg()) throw new Error('ffmpeg/ffprobe not found (winget install Gyan.FFmpeg, or set FFMPEG / FFPROBE).');
  const R = await loadReel(slug);
  if (R.missing.length) log(`WARN missing scenes (placeholder drawn): ${R.missing.join(', ')}`);
  const [W, H] = renderSize(R.tl, mode);
  const tl = R.tl, N = tl.frames;
  const cacheDir = `${R.dir}/renders/cache`; ensureDir(cacheDir);
  const eh = engineHash(), rh = reelStaticHash(R);
  const segFiles = [], sidecars = [];
  let rendered = 0, cached = 0, msTotal = 0, framesRendered = 0;
  for (let a = 0; a < N; a += SEG) {
    const b = Math.min(N, a + SEG);
    const shots = shotsInRange(tl, a, b);
    const slice = {
      fps: tl.fps, w: tl.w, h: tl.h, a, b, shots,
      events: tl.events.filter((e) => e.frame >= a - 60 && e.frame < b + 60),
      captions: tl.captions.filter((c) => c.start < b && c.end > a),
    };
    // a rewind segment replays the whole reel: its cache key depends on every shot and the full timeline
    const rewinding = tl.rewind && b > tl.rewind.from;
    const key = sha1([eh, rh, mode, W, H, JSON.stringify(slice), ...shots.map((s) => sceneHash(R, s.id)), ...(rewinding ? [JSON.stringify(tl), ...tl.shots.map((s) => sceneHash(R, s.id))] : [])].join('|')).slice(0, 16);
    const seg = `${cacheDir}/${mode}_${String(a).padStart(5, '0')}_${key}.mp4`, side = seg.replace(/\.mp4$/, '.json');
    if (!noCache && fs.existsSync(seg) && fs.existsSync(side)) { cached++; segFiles.push(seg); sidecars.push(readJSON(side)); continue; }
    // drop stale segments for this slot
    for (const f of fs.readdirSync(cacheDir)) if (f.startsWith(`${mode}_${String(a).padStart(5, '0')}_`)) fs.rmSync(`${cacheDir}/${f}`);
    const r = new Renderer(R, W, H);
    const tmp = `${seg}.part.mp4`;
    const enc = openEncoder(tmp, W, H, { crf: 14, preset: mode === 'final' ? 'medium' : 'veryfast' });
    const t0 = performance.now();
    for (let F = a; F < b; F++) { r.frame(F); await enc.write(r.rgba()); }
    const ms = performance.now() - t0;
    await enc.close();
    fs.renameSync(tmp, seg);
    const sc = { a, b, ms, hits: r.hitsJSON(), layout: r.layout.toJSON() };
    writeJSON(side, sc);
    segFiles.push(seg); sidecars.push(sc);
    rendered++; msTotal += ms; framesRendered += b - a;
    log(`seg ${a}-${b - 1} rendered ${(ms / (b - a)).toFixed(0)} ms/frame`);
  }
  // merge sidecars
  const hits = {};
  for (const sc of sidecars) for (const [id, fr] of Object.entries(sc.hits)) hits[id] = [...new Set([...(hits[id] ?? []), ...fr])].sort((x, y) => x - y);
  const layout = LayoutLog.merge(sidecars.map((s) => s.layout), R.style.safe, tl);
  const rd = `${R.dir}/renders`;
  writeJSON(`${rd}/visual_events.json`, { mode, events: hits });
  writeJSON(`${rd}/layout_report.json`, layout);
  const silent = `${rd}/${mode}_video.mp4`;
  concat(segFiles, silent, `${cacheDir}/${mode}_concat.txt`);
  const wav = `${R.dir}/audio/master.wav`;
  let outFile = silent;
  if (mode === 'preview') {
    outFile = `${rd}/preview.mp4`;
    if (fs.existsSync(wav)) muxLoudnorm(silent, wav, outFile, { copy: true });
    else { fs.copyFileSync(silent, outFile); log('WARN no audio/master.wav; preview is silent'); }
  }
  const stats = { mode, W, H, frames: N, segments: segFiles.length, rendered_segments: rendered, cached_segments: cached,
    ms_per_frame: framesRendered ? +(msTotal / framesRendered).toFixed(1) : null, out: outFile, missing_scenes: R.missing };
  writeJSON(`${rd}/render_stats_${mode}.json`, stats);
  return stats;
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  const slug = a._[0];
  if (!slug) { console.error('usage: node engine/render.mjs <slug> [--preview|--final] [--frames 0,30] [--range a-b] [--style-frame] [--no-cache]'); process.exit(1); }
  if (!fs.existsSync(reelDir(slug))) { console.error(`no reel: reels/${slug}`); process.exit(1); }
  const mode = a.final ? 'final' : 'preview';
  if (a['style-frame']) {
    const R = await loadReel(slug);
    ensureDir(`${R.dir}/qa/sheets`);
    fs.writeFileSync(`${R.dir}/qa/sheets/style.png`, await styleFrame(R).encode('png'));
    console.log(`wrote reels/${slug}/qa/sheets/style.png`);
    return;
  }
  if (a.frames || a.range) {
    let frames = [];
    if (a.frames) frames = String(a.frames).split(',').map(Number);
    if (a.range) { const [x, y] = String(a.range).split('-').map(Number); for (let F = x; F <= y; F++) frames.push(F); }
    const t0 = performance.now();
    const files = await renderFramesPNG(slug, frames, mode);
    console.log(`${files.length} frames → reels/${slug}/renders/frames/ (${((performance.now() - t0) / files.length).toFixed(0)} ms/frame incl. PNG)`);
    return;
  }
  const st = await renderReel(slug, { mode, noCache: !!a['no-cache'] });
  console.log(JSON.stringify(st));
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('engine/render.mjs')) {
  main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}
