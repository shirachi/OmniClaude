#!/usr/bin/env node
// node tools/vo-trim.mjs <slug> [--only n01,j01] [--min-wpm 140] [--max-wpm 200]
// Edges via tools/vo-edges.mjs (2026-12-13): soft gate, 120 ms / 200 ms pads, 8 ms fades; EDGE-CUT flags a clip cut mid-word.
// Trims leading/trailing silence from audio/vo/<id>.wav (16-bit PCM), updates durations.json, reports wpm per line
// so slow/fast takes or bad batch splits are caught before placement. Exit 2 if any line is flagged.
import fs from 'node:fs';
import { span, refine, edgeCheck, faded, touchesSource, PRE } from './vo-edges.mjs';
import { reelDir, readJSON, writeJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/vo-trim.mjs <slug> [--only ids] [--pad 0.04]'); process.exit(1); }
const dir = `${reelDir(slug)}/audio/vo`, dp = `${dir}/durations.json`, durs = readJSON(dp, {});
const lines = Object.fromEntries(readJSON(`${reelDir(slug)}/audio/vo_lines.json`).map((l) => [l.id, l]));
const only = a.only ? new Set(String(a.only).split(',')) : null, padS = 0;
const minW = Number(a['min-wpm'] ?? 140), maxW = Number(a['max-wpm'] ?? 200);
let flagged = 0;
for (const id of Object.keys(lines)) {
  if (only && !only.has(id)) continue;
  const f = `${dir}/${id}.wav`;
  if (!fs.existsSync(f)) { console.log(`MISSING ${id}`); flagged++; continue; }
  const b = fs.readFileSync(f), sr = b.readUInt32LE(24), n = Math.floor((b.length - 44) / 2);
  const x = new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + 44 + n * 2));
  const c = span(x, sr), { s, e } = refine(x, sr, c.s, c.e, 0, n), seg = x.slice(s, e), src = touchesSource(s, seg, sr), edge = src ? 'EDGE-CUT start (source: Gemini began on speech)' : edgeCheck(seg, sr);
  if (s > 0 || e < n || !durs[id]?.faded) {
    const pcm = Buffer.from(faded(seg, sr, src).buffer), h = Buffer.from(b.subarray(0, 44));
    h.writeUInt32LE(36 + pcm.length, 4); h.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(f, Buffer.concat([h, pcm]));
  }
  const sec = (e - s) / sr + (src ? PRE : 0), words = lines[id].text.split(/\s+/).length, wpm = (words / sec) * 60;
  durs[id] = { ...(durs[id] ?? {}), seconds: +sec.toFixed(3), sr, wpm: Math.round(wpm), trimmed: true, faded: true, lead: +((c.s - s) / sr + (src ? PRE : 0)).toFixed(3), tail: +(Math.max(0, e - c.e) / sr).toFixed(3), edge: edge || durs[id]?.edge || undefined };
  const bad = words >= 4 && (wpm < minW || wpm > maxW);
  if (bad || edge) flagged++;
  console.log(`${id.padEnd(5)} ${sec.toFixed(2)}s ${String(Math.round(wpm)).padStart(4)} wpm${bad ? '  <-- CHECK (pace or split)' : ''}${edge ? `  <-- ${edge}: re-take this line` : ''}`);
}
writeJSON(dp, durs);
process.exit(flagged ? 2 : 0);
