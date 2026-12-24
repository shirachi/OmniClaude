#!/usr/bin/env node
// node tools/tier0.mjs <slug> [--final]  — zero-token QA. Writes reels/<slug>/qa/tier0.json. Exit 1 if any check fails.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { reelDir, readJSON, writeJSON, ensureDir, ffmpegPath, ffprobeJSON, ff, parseArgs, safeName } from '../engine/lib/paths.mjs';
import { normalizeTimeline, renderSize } from '../engine/lib/timeline.mjs';

const args = parseArgs(process.argv.slice(2)), slug = args._[0], FINAL = !!args.final;
if (!slug) { console.error('usage: node tools/tier0.mjs <slug> [--final]'); process.exit(1); }
const dir = reelDir(slug), tl = normalizeTimeline(readJSON(`${dir}/timeline.json`));
const file = FINAL ? `${dir}/final/${safeName(slug)}.mp4` : `${dir}/renders/preview.mp4`;
const checks = [];
const check = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
if (!fs.existsSync(file)) { check('file', false, `missing ${file.replace(dir + '/', '')}`); finish(); }

const [W, H] = renderSize(tl, FINAL ? 'final' : 'preview'), fps = tl.fps, LF = tl.profile === 'longform'; // longform: silent until picture lock, so audio checks apply only when a stream exists
const probe = ffprobeJSON(file), v = probe.streams.find((s) => s.codec_type === 'video'), a = probe.streams.find((s) => s.codec_type === 'audio');

// 1. spec
{
  const issues = [];
  if (!v) issues.push('no video stream');
  else {
    if (v.width !== W || v.height !== H) issues.push(`size ${v.width}x${v.height}, want ${W}x${H}`);
    if (v.r_frame_rate !== `${fps}/1` || v.avg_frame_rate !== `${fps}/1`) issues.push(`not CFR ${fps}: r=${v.r_frame_rate} avg=${v.avg_frame_rate}`);
    if (v.codec_name !== 'h264') issues.push(`video codec ${v.codec_name}`);
    if (v.pix_fmt !== 'yuv420p') issues.push(`pix_fmt ${v.pix_fmt}`);
    if (FINAL && v.profile !== 'High') issues.push(`profile ${v.profile}, want High`);
    const dur = Number(v.duration ?? probe.format.duration), want = tl.frames / fps;
    if (Math.abs(dur - want) > 1 / fps + 1e-3) issues.push(`duration ${dur.toFixed(3)}s, timeline ${want.toFixed(3)}s`);
    const nb = Number(v.nb_frames);
    if (nb && Math.abs(nb - tl.frames) > 1) issues.push(`frames ${nb}, timeline ${tl.frames}`);
  }
  if (!a) { if (!LF) issues.push('no audio stream'); }
  else {
    if (Number(a.sample_rate) !== 48000) issues.push(`audio ${a.sample_rate} Hz, want 48000`);
    if (a.channels !== 2) issues.push(`audio channels ${a.channels}, want 2`);
    if (FINAL && a.codec_name !== 'aac') issues.push(`audio codec ${a.codec_name}, want aac`);
    if (v && Math.abs(Number(a.duration) - Number(v.duration)) > 0.1) issues.push(`audio/video duration differ: ${Number(a.duration).toFixed(2)} vs ${Number(v.duration).toFixed(2)}`);
  }
  check('spec', !issues.length, issues.length ? issues.join('; ') : `${W}x${H} ${fps}fps CFR h264 ${v?.profile ?? ''} ${v?.pix_fmt}, ${a ? `audio ${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : 'silent'}, ${Number(probe.format.duration).toFixed(2)}s`);
}

// 2. freeze (allowed only inside shots with allow_hold)
{
  const r = ff(['-nostats', '-i', file, '-an', '-vf', 'freezedetect=n=-60dB:d=0.4', '-f', 'null', '-'], { allowFail: true });
  const s = String(r.stderr), starts = [...s.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]), ends = [...s.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => +m[1]);
  const bad = [];
  starts.forEach((t0, i) => {
    const t1 = ends[i] ?? tl.frames / fps, f0 = Math.round(t0 * fps), f1 = Math.round(t1 * fps);
    const allowed = tl.shots.some((sh) => sh.allow_hold && f0 >= sh.start && f1 <= sh.end);
    if (!allowed) bad.push(`f${f0}-f${f1}`);
  });
  check('freeze', !bad.length, bad.length ? `frozen picture at ${bad.join(', ')} (add allow_hold:true to a shot if intentional)` : `${starts.length} freezes, none disallowed`);
}

// 3. black frame 0
{
  const r = ff(['-nostats', '-i', file, '-an', '-vf', 'blackdetect=d=0.03:pix_th=0.10', '-f', 'null', '-'], { allowFail: true });
  const m = [...String(r.stderr).matchAll(/black_start:([\d.]+)/g)].map((x) => +x[1]);
  check('black-frame-0', !m.includes(0), m.includes(0) ? 'video starts on black' : `frame 0 not black${m.length ? ` (black spans at ${m.map((t) => t.toFixed(2) + 's').join(', ')})` : ''}`);
}

// 4. loudness
if (a || !LF) {
  const r = ff(['-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { allowFail: true });
  const s = String(r.stderr), sum = s.slice(s.lastIndexOf('Summary:'));
  const I = +(/I:\s+(-?[\d.]+) LUFS/.exec(sum)?.[1] ?? NaN), LRA = +(/LRA:\s+(-?[\d.]+) LU/.exec(sum)?.[1] ?? NaN), TP = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(sum)?.[1] ?? NaN);
  const issues = [];
  if (!(Math.abs(I + 14) <= 1)) issues.push(`integrated ${I} LUFS (want -14 ±1)`);
  if (!(TP <= -1.0)) issues.push(`true peak ${TP} dBTP (want ≤ -1.0)`);
  if (!(LRA <= 7)) issues.push(`LRA ${LRA} LU (want ≤ 7)`);
  check('loudness', !issues.length, issues.length ? issues.join('; ') : `${I} LUFS, TP ${TP} dBTP, LRA ${LRA} LU`);
}

// 4b. music never cuts out (user rule 2026-12-05): the music stem must not fall silent during VO pauses or holds
{
  const stem = `${dir}/audio/stem_music.wav`;
  if (fs.existsSync(stem)) {
    const r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-i', stem, '-f', 'f32le', '-ac', '1', '-ar', '8000', '-'], { maxBuffer: 1 << 30 });
    const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4)), win = 800, gaps = [];
    const n = Math.floor(x.length / win), endSkip = 10;   // 0.1 s windows; the last 1 s may fade out
    let run = 0;
    for (let w = 0; w < n; w++) {
      let e = 0; for (let i = w * win; i < (w + 1) * win; i++) e += x[i] * x[i];
      const db = 10 * Math.log10(e / win + 1e-12), quiet = db < -50 && w < n - endSkip;
      if (quiet) run++; if ((!quiet || w === n - 1) && run >= 3) gaps.push(`${((w - run) * 0.1).toFixed(1)}-${(w * 0.1).toFixed(1)}s`); if (!quiet) run = 0;
    }
    check('music-continuous', !gaps.length, gaps.length ? `music drops out (< -50 dBFS for >= 0.3 s) at ${gaps.join(', ')}; keep a soft bed under every pause` : 'music bed present throughout');
  }
}

// 5. sample clipping (decode to float PCM)
if (a || !LF) {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-i', file, '-vn', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], { maxBuffer: 1 << 30 });
  const f = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4));
  let clip = 0, pk = 0;
  for (let i = 0; i < f.length; i++) { const x = Math.abs(f[i]); if (x >= 0.999) clip++; if (x > pk) pk = x; }
  check('clipping', clip === 0, `${clip} clipped samples, sample peak ${(20 * Math.log10(pk || 1e-9)).toFixed(2)} dBFS`);
}

// 6. event sync (±1 frame) for picture and sound
{
  const vis = readJSON(`${dir}/renders/visual_events.json`, null), aud = LF ? null : readJSON(`${dir}/audio/events_rendered.json`, null);
  const issues = [];
  let maxV = 0, maxA = 0;
  if (!vis) issues.push('renders/visual_events.json missing');
  if (!aud && !LF) issues.push('audio/events_rendered.json missing');
  for (const e of tl.events) {
    if (vis) {
      const fr = vis.events?.[e.id];
      if (!fr?.length) issues.push(`${e.id}: no visual binding logged (api.hit)`);
      else { const d = Math.min(...fr.map((x) => Math.abs(x - e.frame))); maxV = Math.max(maxV, d); if (d > 1) issues.push(`${e.id}: visual at f${fr.join(',')} vs timeline f${e.frame}`); }
    }
    if (aud) {
      const r = aud.events?.[e.id];
      if (!r || r.frame == null) issues.push(`${e.id}: no sound rendered${r?.error ? ` (${r.error})` : ''}`);
      else { const d = Math.abs(r.frame - e.frame); maxA = Math.max(maxA, d); if (d > 1) issues.push(`${e.id}: sound at f${r.frame} vs timeline f${e.frame}`); }
    }
  }
  check('event-sync', !issues.length, issues.length ? issues.slice(0, 12).join('; ') : `${tl.events.length} events; max visual Δ ${maxV}f, max sound Δ ${maxA}f`);
  if (aud?.warnings?.length) check('mixer-warnings', false, aud.warnings.slice(0, 5).join('; '));
}

// 7. layout (safe zones, overlaps, contrast)
{
  const lay = readJSON(`${dir}/renders/layout_report.json`, null);
  if (!lay) check('layout', false, 'renders/layout_report.json missing');
  else {
    const issues = [];
    if (lay.violation_count) issues.push(`${lay.violation_count} safe-zone violations (first: f${lay.violations[0]?.frame} "${lay.violations[0]?.text}" ${lay.violations[0]?.sides?.join('/')})`);
    if (lay.overlap_count) issues.push(`${lay.overlap_count} text overlaps (first: f${lay.overlaps[0]?.frame})`);
    if (lay.low_contrast_count) issues.push(`${lay.low_contrast_count} low-contrast text instances (min ${lay.min_contrast}:1; first f${lay.low_contrast[0]?.frame})`);
    check('layout', !issues.length, issues.length ? issues.join('; ') : `${lay.boxes} text boxes, min contrast ${lay.min_contrast ?? 'n/a'}:1`);
  }
}

// 8. loop seam (report only)
{
  const grab = (ss) => spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', ...(ss != null ? ['-ss', String(ss)] : []), '-i', file, '-frames:v', '1', '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 }).stdout;
  const first = grab(null), last = grab(Math.max(0, (tl.frames - 1.5) / fps));
  let d = 0; const n = Math.min(first.length, last.length);
  for (let i = 0; i < n; i++) d += Math.abs(first[i] - last[i]);
  const diff = n ? d / n / 255 : null;
  check('loop-seam', true, `report only: mean luma diff first vs last frame = ${diff == null ? 'n/a' : (diff * 100).toFixed(1) + '%'}${diff > 0.12 ? ' (visible jump)' : ''}`);
}

// 9–12. picture metrics from one 54×96 grey decode: flashes, dead holds, sparse composition, per-shot luma
// (catches the defect classes QA found by eye on past reels: stacked white flashes, lingering, empty halves)
{
  const [w, h] = LF ? [96, 54] : [54, 96], px = w * h;
  const raw = spawnSync(ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-i', file, '-an', '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout;
  const n = Math.min(tl.frames, Math.floor(raw.length / px)), luma = new Float32Array(n), mot = new Float32Array(n), sparse = new Uint8Array(n);
  for (let f = 0; f < n; f++) {
    const o = f * px; let s = 0, d = 0;
    const cell = new Float32Array(9);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = o + y * w + x, v = raw[i]; s += v;
      if (f) d += Math.abs(v - raw[i - px]);
      if (x && y) cell[Math.min(2, Math.floor((y * 3) / h)) * 3 + Math.min(2, Math.floor((x * 3) / w))] += Math.abs(v - raw[i - 1]) + Math.abs(v - raw[i - w]);
    }
    luma[f] = s / px / 255; mot[f] = d / px / 255;
    const mx = Math.max(...cell); sparse[f] = cell.filter((c) => c < mx * 0.15).length; // cells with <15% of the busiest cell's detail (calibrated on moment-vs-eternity)
  }
  const spans = (pred, minLen) => { const out = []; let s0 = -1; for (let f = 0; f <= n; f++) { const on = f < n && pred(f); if (on && s0 < 0) s0 = f; if (!on && s0 >= 0) { if (f - s0 >= minLen) out.push([s0, f - 1]); s0 = -1; } } return out; };
  const inHold = ([a0, a1]) => tl.shots.some((sh) => sh.allow_hold && a0 >= sh.start && a1 <= sh.end);
  // flashes: >2 consecutive near-white frames = stacked flash (sev 2 per QA rules)
  // paper styles (style.json paper_luma, e.g. watercolor): the sheet itself is near-white, so a flash is a jump above the paper, not above 0.82
  const paperLuma = readJSON(`${dir}/bible/style.json`, {}).paper_luma, whiteThr = paperLuma ? Math.min(0.985, paperLuma + 0.07) : 0.82;
  const white = spans((f) => luma[f] > whiteThr, 3);
  check('flash-frames', !white.length, white.length ? `stacked near-white frames at ${white.map(([p, q]) => `f${p}-f${q}`).join(', ')} (engine owns flashes; remove scene/lookdev spikes)` : `max luma ${Math.max(...luma).toFixed(2)}, no run of >2 near-white frames`);
  // dead holds: ≥3 s of almost no motion that freezedetect misses (micro-sway only)
  const dead = spans((f) => mot[f] < 0.0025, 90).filter((sp) => !inHold(sp));
  check('motion-holds', true, `${dead.length ? 'WARN ' : ''}report only: ${dead.length ? `low-motion spans ≥3 s at ${dead.map(([p, q]) => `f${p}-f${q}`).join(', ')} — add a new visual idea or allow_hold` : 'no low-motion span ≥3 s'}`);
  // sparse composition: ≥5 of 9 grid cells nearly empty for ≥2 s
  const sp = spans((f) => sparse[f] >= 5, 60).filter((x) => !tl.shots.some((sh) => sh.allow_sparse && x[0] >= sh.start && x[1] <= sh.end));
  check('composition', true, `${sp.length ? 'WARN ' : ''}report only: ${sp.length ? `sparse frames (≥5/9 empty cells, ≥2 s) at ${sp.map(([p, q]) => `f${p}-f${q}`).join(', ')} — fill the empty thirds, scale the subject up, or set allow_sparse on the shot` : 'no sparse span ≥2 s'}`);
  // per-shot mean luma (for the contrast arc) — report only
  const shotL = tl.shots.map((sh) => { let s = 0, k = 0; for (let f = sh.start; f < Math.min(n, sh.end); f++) { s += luma[f]; k++; } return `${sh.id}:${k ? (s / k).toFixed(2) : '-'}`; });
  check('shot-luma', true, `report only: ${shotL.join(' ')}`);
}

// 13. voice check (tools/py/vo_verify.py → audio/vo_words.json): spoken words must match the script
{
  const vw = readJSON(`${dir}/audio/vo_words.json`, null);
  if (vw) {
    const bad = Object.entries(vw).filter(([, v]) => v.wer > 0.15 && !v.accepted);
    check('vo-words', !bad.length, bad.length ? bad.map(([id, v]) => `${id} WER ${v.wer} heard "${v.heard}"`).join('; ') + ' (retake, or set "accepted": true after listening)' : `${Object.keys(vw).length} lines match the script (WER ≤ 0.15)`);
  }
}

// 14. sync map (tools/audio-viz.mjs → qa/sync/sync_map.json): hard hits need a real transient; VO must sit above the music
{
  const sm = readJSON(`${dir}/qa/sync/sync_map.json`, null);
  if (sm) {
    const low = (sm.vo_margin_db ?? []).filter((v) => v.margin_db != null && v.margin_db < 3);
    check('audio-sync', true, `${sm.weak_hits?.length || low.length ? 'WARN ' : ''}report only: onset↔motion r=${sm.onset_motion_corr}; hits without a clear transient: ${sm.weak_hits?.length ? sm.weak_hits.join(',') : 'none'}; VO under +3 dB over music: ${low.length ? low.map((v) => `${v.id}(${v.margin_db})`).join(',') : 'none'}`);
  }
}
finish();

function finish() {
  const pass = checks.every((c) => c.pass);
  ensureDir(`${dir}/qa`);
  writeJSON(`${dir}/qa/tier0.json`, { slug, mode: FINAL ? 'final' : 'preview', file: file.replace(dir + '/', ''), pass, checks });
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}: ${c.detail}`);
  console.log(pass ? 'tier0 PASS' : 'tier0 FAIL');
  process.exit(pass ? 0 : 1);
}
