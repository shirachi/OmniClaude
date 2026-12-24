#!/usr/bin/env node
// node tools/finish.mjs <slug> [--final] [--skip-mix] [--no-viz] [--no-sheets] [--fps15]
//   --fps15: preview only — 3D plates render every other frame (--step 2) and the deliverable is renders/preview_15fps.mp4
// One deterministic command for S5 (preview) and S8 (final) — replaces the editor agent's routine work (0 tokens).
//   (3D reels: render-3d plates run right after mix, see engine3d/render3d.mjs)
//   preview: mix → render preview → voice check (if VO and Python) → sync map → tier0 → sheets (contact/hook/strips/keyframes)
//   final:   mix → export 1080×1920 --maxrate 20M → tier0 --final → final/report_data.json
// Writes qa/finish_<mode>.json with per-step wall time and exit codes. Exit 1 if render/export or tier0 fails.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ROOT, reelDir, readJSON, writeJSON, parseArgs, ffmpegPath, safeName } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0], FINAL = !!a.final;
if (!slug) { console.error('usage: node tools/finish.mjs <slug> [--final] [--skip-mix] [--no-viz] [--no-sheets]'); process.exit(1); }
const dir = reelDir(slug), steps = [], LF = readJSON(`${dir}/timeline.json`, {}).profile === 'longform'; // longform: silent chapters, no mix / sync-map until picture lock
function run(name, cmd, args, { required = true } = {}) {
  const t0 = performance.now();
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  const s = { name, code: r.status, wall_s: +((performance.now() - t0) / 1000).toFixed(1), tail: String(r.stdout || '').trim().split('\n').slice(-3).join(' | ').slice(0, 400) };
  if (r.status !== 0) s.err = String(r.stderr || '').trim().split('\n').slice(-3).join(' | ').slice(0, 400);
  steps.push(s); console.log(`${r.status === 0 ? 'ok  ' : required ? 'FAIL' : 'warn'} ${name} (${s.wall_s}s) ${s.tail}`);
  if (r.status !== 0 && required) done(1);
  return r.status === 0;
}
function done(code) { writeJSON(`${dir}/qa/finish_${FINAL ? 'final' : 'preview'}.json`, { slug, mode: FINAL ? 'final' : 'preview', at: new Date().toISOString(), steps }); process.exit(code); }
const node = process.execPath, hasPy = spawnSync('python', ['-c', 'import faster_whisper'], { encoding: 'utf8' }).status === 0;

// voxel-chibi reels: captions must match the user-approved preset (library/styles/captions/phrase-yellow.json, 2026-11-30).
// Checked first so a drifted size or style stops the final export before the slow bake; --any-captions skips it on purpose.
if (fs.existsSync(`${dir}/perf`) && !a['any-captions']) run('caption-preset', node, ['tools/caption-preset.mjs', slug, '--check'], { required: FINAL });
if (!a['skip-mix'] && !LF) run('mix', node, ['engine/audio/mix.mjs', slug]);
// voxel-chibi 2D cards (style-voxel-chibi): bake the character per shot before the plates; unchanged shots are skipped
if (fs.existsSync(`${dir}/perf`)) run('chibi-bake', node, ['tools/chibi-bake.mjs', slug, ...(FINAL ? ['--hi'] : [])]);
// 3D shots (style-lowpoly3d): render plates first; cached per shot, so unchanged shots cost nothing
if (fs.existsSync(`${dir}/scenes3d`)) run('render-3d', node, ['engine3d/render3d.mjs', slug, ...(FINAL ? ['--final'] : a.fps15 ? ['--step', '2'] : [])]);
if (!FINAL) {
  run('render-preview', node, ['engine/render.mjs', slug, '--preview']);
  if (a.fps15) run('fps15', ffmpegPath(), ['-hide_banner', '-loglevel', 'error', '-y', '-i', `${dir}/renders/preview.mp4`, '-vf', 'fps=15', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-c:a', 'copy', `${dir}/renders/preview_15fps.mp4`]);
  const vw = `${dir}/audio/vo_words.json`, lines = `${dir}/audio/vo_lines.json`;
  if (hasPy && fs.existsSync(lines) && fs.existsSync(`${dir}/audio/vo`)) {
    const stale = !fs.existsSync(vw) || fs.readdirSync(`${dir}/audio/vo`).some((f) => f.endsWith('.wav') && fs.statSync(`${dir}/audio/vo/${f}`).mtimeMs > fs.statSync(vw).mtimeMs);
    if (stale) run('vo-verify', 'python', ['tools/py/vo_verify.py', slug], { required: false });
  }
  if (!a['no-viz'] && !LF) run('sync-map', node, ['tools/audio-viz.mjs', slug, '--per', '450'], { required: false });
  const t0ok = run('tier0', node, ['tools/tier0.mjs', slug], { required: false });
  if (!a['no-sheets']) { run('sheets', node, ['tools/sheet.mjs', slug, '--contact', '--hook', '--strips'], { required: false }); run('keyframes', node, ['tools/sheet.mjs', slug, '--keyframes'], { required: false }); }
  done(t0ok ? 0 : 1);
} else {
  run('export', node, ['engine/export.mjs', slug, '--maxrate', String(a.maxrate ?? '20M')]);
  const t0ok = run('tier0-final', node, ['tools/tier0.mjs', slug, '--final'], { required: false });
  const ex = readJSON(`${dir}/final/export.json`, {}), t0 = readJSON(`${dir}/qa/tier0.json`, {}), st = readJSON(`${dir}/state.json`, {});
  writeJSON(`${dir}/final/report_data.json`, { slug, export: ex, tier0: { pass: t0.pass, checks: (t0.checks ?? []).map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.name}: ${c.detail}`) }, tokens: st.tokens, scores: st.scores });
  console.log(`final/${safeName(slug)}.mp4  ${ex.size_mb} MB  tier0 ${t0.pass ? 'PASS' : 'FAIL'}`);
  done(t0ok ? 0 : 1);
}
