#!/usr/bin/env node
// node tools/vo-pace.mjs <slug> [--target 176] [--tol 0.12] [--min-words 6]
// Speaking-pace check (user rule 2026-12-13: voice-overs 10% faster than before, consistent across all lines and reels).
// Measures each line's SPEECH span (coarse -36 dB gate, so the 120/200 ms edge pads of vo-edges.mjs don't count) and
// reports words per minute. Lines with >= --min-words words are checked against --target (default config/vo_pace.json
// target_wpm) within ±tol; short lines ("He looks.") are listed but never flagged (their wpm is noise). Exit 2 if any is off.
// 2026-12-14: report only by default. Pace now comes from tools/vo-speed.mjs (every take x1.10, CLAUDE.md rule 18); no pace re-takes.
// --target N turns the old check back on.
import fs from 'node:fs';
import { span } from './vo-edges.mjs';
import { reelDir, readJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/vo-pace.mjs <slug> [--target wpm] [--tol 0.12] [--min-words 6]'); process.exit(1); }
const cfg = readJSON(new URL('../config/vo_pace.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), {});
const reportOnly = a.target == null && cfg.target_wpm == null, target = Number(a.target ?? cfg.target_wpm ?? 180), tol = Number(a.tol ?? cfg.tolerance ?? 0.12), minW = Number(a['min-words'] ?? 6);
const dir = reelDir(slug), lines = readJSON(`${dir}/audio/vo_lines.json`);
const rows = []; let off = 0;
for (const l of lines) {
  const f = `${dir}/audio/vo/${l.id}.wav`; if (!fs.existsSync(f)) { console.log(`MISSING ${l.id}`); off++; continue; }
  const b = fs.readFileSync(f), sr = b.readUInt32LE(24), n = Math.floor((b.length - 44) / 2);
  const x = new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + 44 + n * 2)), { s, e } = span(x, sr);
  const words = (l.say ?? l.text).split(/\s+/).filter(Boolean).length, sec = Math.max(0.05, (e - s) / sr), wpm = (words / sec) * 60;
  const checked = words >= minW, bad = !reportOnly && checked && Math.abs(wpm / target - 1) > tol; if (bad) off++;
  rows.push({ id: l.id, who: l.who ?? 'narrator', words, sec, wpm, checked });
  console.log(`${l.id.padEnd(6)} ${(l.who ?? 'narrator').padEnd(10)} ${String(words).padStart(2)}w ${sec.toFixed(2)}s ${String(Math.round(wpm)).padStart(4)} wpm${checked ? '' : '  (short, not checked)'}${bad ? `  <-- OFF PACE (target ${target} ±${Math.round(tol * 100)}%): re-take` : ''}`);
}
const ck = rows.filter((r) => r.checked), W = ck.reduce((t, r) => t + r.words, 0), S = ck.reduce((t, r) => t + r.sec, 0);
console.log(`\n${slug}: overall ${Math.round((W / S) * 60)} wpm on ${ck.length} lines of >= ${minW} words (target ${target}); ${off} off pace`);
process.exit(off && !reportOnly ? 2 : 0);
