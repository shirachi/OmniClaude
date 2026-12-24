#!/usr/bin/env node
// node tools/vo-speed.mjs <slug> [--only n01,n02] [--factor 1.10] [--dry]
// User rule 2026-12-14 (CLAUDE.md rule 18): every TTS take is sped up by exactly 10% after generation, pitch kept
// (ffmpeg atempo). Run after vo-trim and before vo_verify / vo-place. Each take is sped ONCE: audio/vo/_speed.json keeps
// a mark per sped take, so a re-run (also after de-ess or vo-trim) skips it; tts-batch, tts-gemini and vo_resplit clear
// the mark of any take they write, so a re-take gets sped. --force speeds again (don't, unless the mark is wrong). Originals go to
// audio/vo/pre_speed/. durations.json seconds are updated.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { reelDir, readJSON, writeJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/vo-speed.mjs <slug> [--only ids] [--factor 1.10] [--dry]'); process.exit(1); }
const cfg = readJSON(new URL('../config/vo_pace.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), {});
const factor = Number(a.factor ?? cfg.speed ?? 1.1);
const root = reelDir(slug), dir = `${root}/audio/vo`, mp = `${dir}/_speed.json`, dp = `${dir}/durations.json`;
const mark = readJSON(mp, {}), durs = readJSON(dp, {}), only = a.only ? new Set(String(a.only).split(',')) : null;
const lines = readJSON(`${root}/audio/vo_lines.json`);
const hash = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const secs = (f) => { const b = fs.readFileSync(f); return (b.length - 44) / 2 / b.readUInt32LE(24); };
fs.mkdirSync(`${dir}/pre_speed`, { recursive: true });
let sped = 0, skipped = 0;
for (const l of lines) {
  if (only && !only.has(l.id)) continue;
  const f = `${dir}/${l.id}.wav`;
  if (!fs.existsSync(f)) { console.log(`MISSING ${l.id}`); continue; }
  if (mark[l.id] && !a.force) { skipped++; continue; } // cleared by tts-batch / tts-gemini / vo_resplit when a take is re-written
  const before = secs(f);
  if (a.dry) { console.log(`would speed ${l.id} ${before.toFixed(2)}s -> ${(before / factor).toFixed(2)}s`); continue; }
  fs.copyFileSync(f, `${dir}/pre_speed/${l.id}.wav`);
  const tmp = `${dir}/${l.id}.speed.wav`, sr = fs.readFileSync(f).readUInt32LE(24);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-af', `atempo=${factor}`, '-ar', String(sr), '-ac', '1', '-c:a', 'pcm_s16le', '-map_metadata', '-1', '-fflags', '+bitexact', tmp]);
  // ffmpeg may write a LIST chunk; keep a plain 44-byte header so the PCM tools (vo-trim, vo-pace) read it.
  const b = fs.readFileSync(tmp), di = b.indexOf('data'), pcm = b.subarray(di + 8, di + 8 + b.readUInt32LE(di + 4)), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(f, Buffer.concat([h, pcm])); fs.unlinkSync(tmp);
  fs.rmSync(`${dir}/pre_deess/${l.id}.wav`, { force: true }); // vo_deess reads its backup: a stale one would undo the speed-up
  const after = secs(f); mark[l.id] = { hash: hash(f), factor, at: new Date().toISOString() };
  if (durs[l.id] && typeof durs[l.id] === 'object') durs[l.id].seconds = +after.toFixed(3); else if (durs[l.id] != null) durs[l.id] = +after.toFixed(3);
  console.log(`sped ${l.id} x${factor}: ${before.toFixed(2)}s -> ${after.toFixed(2)}s`); sped++;
}
if (!a.dry) { writeJSON(mp, mark); writeJSON(dp, durs); }
console.log(`${slug}: ${sped} take(s) sped x${factor}, ${skipped} already sped`);
