#!/usr/bin/env node
// node tools/lint-camera.mjs <slug>  — zero-token camera checks for the cinematographer's pass. Exit 1 on failure.
// Checks: every shot moves (or allow_static), known presets, no linear easing, sane zoom/rotation, speed limits
// (fast moves need whip or motion_blur), no preset monotony (>2 shots in a row), handheld amplitude, beat-locked
// punches, and bible/camera.json present.
import fs from 'node:fs';
import { reelDir, readJSON, parseArgs } from '../engine/lib/paths.mjs';
import { normalizeTimeline, cameraAt } from '../engine/lib/timeline.mjs';
import { PRESET_NAMES } from '../engine/lib/camera.mjs';

const slug = parseArgs(process.argv.slice(2))._[0];
if (!slug) { console.error('usage: node tools/lint-camera.mjs <slug>'); process.exit(1); }
const dir = reelDir(slug), tl = normalizeTimeline(readJSON(`${dir}/timeline.json`));
const LF = tl.profile === 'longform'; // docs/longform.md §4: zoom 0.9–1.6, holds with drift/slow push_in (≤0.08 over ≥90 f), no monotony rule
const fails = [], warns = [];
const F = (r, m) => fails.push(`[${r}] ${m}`), Wn = (r, m) => warns.push(`[${r}] ${m}`);
if (!LF && !fs.existsSync(`${dir}/bible/camera.json`)) Wn('plan', 'bible/camera.json missing (camera language plan)');
const bf = tl.beat_frames, off = tl.music?.offset_frames ?? 0;
let prev = [], run = 0;
const is3d = (s) => fs.existsSync(`${dir}/scenes3d/${s.scene ?? s.id}.js`); // 3D shots keep their camera in scenes3d (style-lowpoly3d)
for (const s of tl.shots) {
  if (is3d(s)) { if (!s.camera3d) Wn('camera3d', `${s.id}: 3D shot without a camera3d intent block`); prev = []; run = 0; continue; }
  const len = s.end - s.start, moves = s.camera.moves ?? [], keys = s.camera.keys ?? [];
  for (const m of moves) {
    if (!PRESET_NAMES.includes(m.preset)) F('preset', `${s.id}: unknown preset "${m.preset}" (have ${PRESET_NAMES.join(', ')})`);
    if (m.ease === 'linear') F('ease', `${s.id}: linear ease on ${m.preset}`);
    if (LF && m.preset === 'push_in' && ((m.amount ?? 0.12) > 0.08 || (m.f1 - m.f0) < 90)) Wn('push', `${s.id}: push_in amount ${m.amount ?? 0.12} over ${m.f1 - m.f0} f; longform holds use ≤0.08 over ≥90 f`);
    if (m.preset === 'handheld' && (m.amp ?? 0) > 0.015) F('handheld', `${s.id}: handheld amp ${m.amp} > 0.015 (nauseating)`);
    if (['snap_zoom', 'shake'].includes(m.preset) && bf) for (const a of m.at ?? []) { const g = (s.start + a - off) / bf; if (Math.abs(g - Math.round(g * 2) / 2) * bf > 1.01) Wn('beat', `${s.id}: ${m.preset} at f${s.start + a} is off the half-beat grid`); }
  }
  for (const k of keys) if (k.ease === 'linear') F('ease', `${s.id}: linear camera key at f${k.f}`);
  const moving = moves.length || keys.length >= 2 || !!s.camera.custom; // custom: camera authored in the scene module (camPath), checked on strips
  if (!moving && len >= 45 && !s.allow_static) F('static', `${s.id}: ${len} frames with a locked camera — add a move (drift at minimum) or allow_static:true`);
  let zmin = 9, zmax = 0, rmax = 0, vmax = 0, vAt = 0;
  const ACC = ['handheld', 'shake', 'snap_zoom', 'focus', 'rack_focus'];
  const travel = { ...s, camera: { ...s.camera, moves: moves.filter((m) => !ACC.includes(m.preset)) } }; // speed ignores intentional punches
  for (let f = 0; f < len; f++) {
    const c = cameraAt(s, f); zmin = Math.min(zmin, c.zoom); zmax = Math.max(zmax, c.zoom); rmax = Math.max(rmax, Math.abs(c.rot));
    if (f) { const c2 = cameraAt(travel, f), p = cameraAt(travel, f - 1), v = Math.hypot(c2.x - p.x, c2.y - p.y) + Math.abs(c2.zoom - p.zoom) * 1000; if (v > vmax) { vmax = v; vAt = f; } }
  }
  if (LF) { if (zmin < 0.9 - 1e-6 || zmax > 1.6 + 1e-6) F('zoom', `${s.id}: zoom ${zmin.toFixed(2)}–${zmax.toFixed(2)} outside longform range 0.9–1.6`); }
  else if (zmin < 0.3 || zmax > 3) F('zoom', `${s.id}: zoom ${zmin.toFixed(2)}–${zmax.toFixed(2)} outside 0.3–3`);
  else if (zmin < 0.7 || zmax > 2.5) Wn('zoom', `${s.id}: zoom ${zmin.toFixed(2)}–${zmax.toFixed(2)} — make sure the world is drawn past the frame edge / art holds up`);
  if (rmax > 12) F('rot', `${s.id}: rotation ${rmax.toFixed(1)}° > 12°`);
  const fast = moves.some((m) => m.preset === 'whip');
  if (vmax > 60 && !fast && !s.camera.motion_blur) F('speed', `${s.id}: camera ${vmax.toFixed(0)} px/frame at local f${vAt} — use a whip move or set motion_blur:true`);
  else if (vmax > 35 && !s.camera.motion_blur) Wn('speed', `${s.id}: ${vmax.toFixed(0)} px/frame at local f${vAt}; consider motion_blur:true`);
  const primary = s.camera.custom ? 'custom:' + s.id : moves.map((m) => m.preset).filter((p) => !ACC.includes(p)).sort().join('+') || (moves.length ? 'accent:' + moves.map((m) => m.preset).sort().join('+') : keys.length >= 2 ? 'keys' : 'static');
  run = primary === prev ? run + 1 : 1; prev = primary;
  if (!LF && run > 2 && primary !== 'keys') F('monotony', `${s.id}: "${primary}" is the 3rd shot in a row with the same move — vary the camera language`);
}
for (const w of warns) console.log(`WARN ${w}`);
for (const f of fails) console.log(`FAIL ${f}`);
console.log(fails.length ? `lint-camera FAIL (${fails.length})` : `lint-camera PASS (${tl.shots.length} shots, ${warns.length} warnings)`);
process.exit(fails.length ? 1 : 0);
