#!/usr/bin/env node
// node tools/lint-chibi-motion.mjs <slug> [--warn]   zero-token motion check for voxel-chibi reels (user rule 2026-12-06).
// 1. Shot cadence: a new camera setup every 2-7 s, by scenario. A setup starts at a timeline shot, a cut inside a perf
//    (camPath 'cut' / jump) or the end of a real move (whip, push, reveal). Per timeline shot, set "pace":
//      fast  2-3.5 s   gags, reactions, quick back-and-forth, montage
//      talk  3-5 s     dialogue and explaining (the default for story shorts)
//      slow  4-7 s     establishing, emotional beats, reveals, the ending
//    or "hold": [min, max] in seconds. No pace = the whole 2-7 s window.
// 2. Life: with the life layer on (bible/style3d.json "life" not false) every setup drifts and every actor breathes, blinks
//    and tilts. Shots that switch it off (perf LIFE.cam === false / LIFE.actors === false) are listed so the switch is on purpose.
// Exit 1 on a cadence failure unless --warn.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { reelDir, readJSON, parseArgs, ROOT } from '../engine/lib/paths.mjs';
import { camSetups } from '../library/assets/voxel-chibi/life.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/lint-chibi-motion.mjs <slug> [--warn]'); process.exit(1); }
const dir = reelDir(slug), tl = readJSON(`${dir}/timeline.json`), FPS = tl.fps ?? 30, life = readJSON(`${dir}/bible/style3d.json`, {})?.life !== false;
const PACE = { fast: [2, 3.5], talk: [3, 5], slow: [4, 7] };
const setups = [], notes = [];
for (const s of tl.shots) {
  const file = `${dir}/perf/${s.id}.mjs`, win = s.hold ?? PACE[s.pace] ?? [2, 7];
  if (!fs.existsSync(file)) { setups.push({ f: s.start, shot: s.id, win }); continue; }
  const P = await import(`${pathToFileURL(file).href}?v=${Date.now()}`), len = s.end - s.start;
  for (const u of camSetups(P.cam, len)) setups.push({ f: s.start + u.start, shot: s.id, win, how: u.cut ? 'cut' : u.after ? 'move' : 'shot' });
  if (P.LIFE?.cam === false) notes.push(`${s.id}: camera life OFF (locked-off on purpose?)`);
  if (P.LIFE?.actors === false) notes.push(`${s.id}: actor life OFF`);
}
setups.sort((x, y) => x.f - y.f);
// a move that ends within 6 f of another setup start (shot join, cut) is the same composition change
for (let i = setups.length - 1; i > 0; i--) if (setups[i].f - setups[i - 1].f < 6) setups.splice(setups[i].how === 'move' ? i : i - 1, 1);
const end = tl.shots.at(-1).end, bad = [], rows = [];
for (let i = 0; i < setups.length; i++) {
  const u = setups[i], next = setups[i + 1]?.f ?? end, sec = (next - u.f) / FPS, last = i === setups.length - 1;
  const [lo, hi] = u.win, ok = sec <= hi && (sec >= lo || last || sec >= lo - 0.5 && u.how === 'move');
  rows.push(`${ok ? ' ok ' : 'FAIL'} f${String(u.f).padStart(5)} ${u.shot.padEnd(5)} ${(u.how ?? 'shot').padEnd(5)} ${sec.toFixed(1)} s  [${lo}-${hi}]`);
  if (!ok) bad.push(`${u.shot} f${u.f}: ${sec.toFixed(1)} s ${sec > hi ? `> ${hi}` : `< ${lo}`}`);
}
const secs = setups.map((u, i) => ((setups[i + 1]?.f ?? end) - u.f) / FPS), avg = secs.reduce((t, x) => t + x, 0) / secs.length;
console.log(rows.join('\n'));
console.log(`\n${setups.length} setups, mean ${avg.toFixed(1)} s, life layer ${life ? 'ON' : 'OFF (style3d.json "life": false)'}`);
for (const n of notes) console.log(`note ${n}`);
if (bad.length) { console.log(`${a.warn ? 'WARN' : 'FAIL'} cadence: ${bad.length} setup(s) outside their window: ${bad.slice(0, 8).join('; ')}${bad.length > 8 ? ' ...' : ''}`); process.exit(a.warn ? 0 : 1); }
console.log('PASS cadence');
