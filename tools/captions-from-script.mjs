#!/usr/bin/env node
// node tools/captions-from-script.mjs <slug> [--lead 3] [--tail 2] [--endcard-y 900] [--dry]
// Captions-only reels: turns script.json beats (caption, highlight, ref, t) into timeline.captions.
// - caption starts `lead` frames after the beat start (lands just after the cut), ends `tail` frames before the beat end
// - beat.ref (e.g. "JAMES 4:14") becomes a small second caption under the box
// - the last beat with > 6 words is treated as an end card: centred (endcard-y), smaller, held to the end
// - "…" → "...", ALL CAPS. Then run lint-timeline.
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, parseArgs } from '../engine/lib/paths.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/captions-from-script.mjs <slug> [--lead 3] [--tail 2] [--dry]'); process.exit(1); }
const dir = reelDir(slug), script = readJSON(`${dir}/script.json`), tl = readJSON(`${dir}/timeline.json`);
const style = readJSON(`${dir}/bible/style.json`, {}), cap = style.caption ?? {};
const fps = tl.fps ?? 30, lead = Number(a.lead ?? 3), tail = Number(a.tail ?? 2), baseY = cap.y ?? 360;
const clean = (s) => String(s).replace(/…/g, '...').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").toUpperCase();
const out = [];
script.beats.forEach((b, i) => {
  if (!b.caption) return;
  const words = b.caption.split(/\s+/).length, last = i === script.beats.length - 1;
  const endcard = last && words > 6;
  const s = Math.round(b.t[0] * fps) + lead, e = endcard ? tl.frames : Math.round(b.t[1] * fps) - tail;
  const c = { start: s, end: e, text: clean(b.caption), highlight: (b.highlight ?? []).map((w) => w.toUpperCase()) };
  if (endcard) { c.y = Number(a['endcard-y'] ?? 900); c.size = Math.round((cap.size ?? 52) * 0.9); c.endcard = true; }
  out.push(c);
  if (b.ref) out.push({ start: s + 6, end: e, text: clean(b.ref), highlight: [], y: (c.y ?? baseY) + (words > 4 ? 190 : 130), size: Math.round((cap.size ?? 52) * 0.62) });
});
console.log(out.map((c) => `f${String(c.start).padStart(4)}-${String(c.end).padStart(4)}  ${c.text}`).join('\n'));
if (!a.dry) { tl.captions = out; fs.writeFileSync(`${dir}/timeline.json`, JSON.stringify(tl, null, 1)); console.log(`${out.length} captions injected`); }
