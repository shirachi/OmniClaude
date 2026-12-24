#!/usr/bin/env node
// node tools/perf-retime.mjs <slug> --freeze   snapshot the timing the perf files were written against (timeline shots + VO words)
// node tools/perf-retime.mjs <slug>            after a VO re-record + storyboard_gen re-run: write perf/_retime.json, per shot
//                                              [newLocalFrame, authoredLocalFrame] pairs matched on the same script words in both takes
// chibi-bake.mjs and the generated scenes3d files apply it (library/assets/voxel-chibi/retime.mjs), so no perf file is edited.
import fs from 'node:fs';
const [slug, ...rest] = process.argv.slice(2);
if (!slug) { console.error('usage: node tools/perf-retime.mjs <slug> [--freeze]'); process.exit(1); }
const D = `reels/${slug}`, J = (p) => JSON.parse(fs.readFileSync(`${D}/${p}`, 'utf8')), BASE = `${D}/perf/_retime_base.json`, OUT = `${D}/perf/_retime.json`;
const snap = () => { const t = J('timeline.json'); return { fps: t.fps ?? 30, shots: t.shots.map((s) => ({ id: s.id, start: s.start, end: s.end })), events: (t.events ?? []).map((e) => ({ id: e.id, frame: e.frame })), map: J('audio/vo_map.json').lines, words: J('audio/vo_words.json'), at: new Date().toISOString() }; };
if (rest.includes('--freeze')) {
  if (fs.existsSync(BASE) && !rest.includes('--force')) { console.error(`${BASE} exists (the perf files were authored against it); --force to replace`); process.exit(1); }
  fs.writeFileSync(BASE, JSON.stringify(snap())); if (fs.existsSync(OUT)) fs.unlinkSync(OUT); console.log(`froze authored timing -> ${BASE}`); process.exit(0);
}
if (!fs.existsSync(BASE)) { console.error(`no ${BASE}: run --freeze when the perf files are written`); process.exit(1); }
const old = JSON.parse(fs.readFileSync(BASE, 'utf8')), cur = snap(), FPS = cur.fps;
// 2026-12-14: timeline events (gate thud, plate pops) are control points too, so actions keyed to an event, not a word, stay on it.
// A base frozen before then has no events: --old-timeline <file> supplies the timeline the perf files were authored against.
{ const k = rest.indexOf('--old-timeline'); if (!old.events && k >= 0) old.events = (JSON.parse(fs.readFileSync(rest[k + 1], 'utf8')).events ?? []).map((e) => ({ id: e.id, frame: e.frame })); }
const script = J('script.json'), norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const clip = (id) => (script.vo_clips ?? []).find((c) => c.id === id)?.text ?? '';
// script-token index -> absolute frame, greedy in-order match of the heard words to the script tokens (skips repeats from mis-splits)
function tokFrames(S, id) {
  const l = S.map.find((x) => x.id === id), ws = S.words[id]?.words ?? [], toks = clip(id).split(/\s+/).map(norm).filter(Boolean), out = {};
  if (!l) return out; let j = 0;
  for (let i = 0; i < toks.length; i++) for (let k = j; k < Math.min(ws.length, j + 4); k++) if (norm(ws[k].w) === toks[i]) { out[i] = l.start_s * FPS + ws[k].s * FPS; j = k + 1; break; }
  out.first = l.speech_start_s * FPS; out.last = l.speech_end_s * FPS; return out;
}
const ids = [...new Set(cur.map.map((l) => l.id))], res = {}; let total = 0, moved = 0;
const skip = (fs.existsSync(OUT) && JSON.parse(fs.readFileSync(OUT, 'utf8')).skip) || {};   // shots re-authored by hand for the new take: {"s17": "manual"}, kept on re-runs
for (const s of cur.shots) {
  if (skip[s.id]) { console.log(`${s.id}: skip (${skip[s.id]})`); continue; }
  const o = old.shots.find((x) => x.id === s.id); if (!o) { console.log(`${s.id}: new shot (not in the authored timing): no warp`); continue; }
  const pairs = [[0, 0]], ev = [];
  for (const e of old.events ?? []) { const c = (cur.events ?? []).find((x) => x.id === e.id); if (!c) continue; const on = e.frame - o.start, nn = c.frame - s.start; if (on > 0 && on < o.end - o.start && nn > 0 && nn < s.end - s.start) ev.push([nn, on]); }
  pairs.push(...ev);
  for (const id of ids) { const a = tokFrames(old, id), b = tokFrames(cur, id); for (const k of Object.keys(a)) if (k in b) { const on = a[k] - o.start, nn = b[k] - s.start; if (on > 0 && on < o.end - o.start && nn > 0 && nn < s.end - s.start && !ev.some((p) => Math.abs(p[0] - nn) < 3 || Math.abs(p[1] - on) < 3)) pairs.push([+nn.toFixed(2), +on.toFixed(2)]); } }
  pairs.push([s.end - s.start, o.end - o.start]); pairs.sort((x, y) => x[0] - y[0]);
  const mono = [pairs[0]]; for (const p of pairs.slice(1)) if (p[0] > mono.at(-1)[0] + 0.5 && p[1] > mono.at(-1)[1] + 0.5) mono.push(p);   // strictly increasing both ways
  const same = mono.every(([n, a]) => Math.abs(n - a) < 0.5); total++; if (!same) { moved++; res[s.id] = mono; }
  console.log(`${s.id}: ${o.end - o.start} f -> ${s.end - s.start} f, ${mono.length - 2} anchors (${ev.length} events)${same ? ' (unchanged)' : ''}`);
}
if (Object.keys(skip).length) res.skip = skip;
fs.writeFileSync(OUT, JSON.stringify(res)); console.log(`wrote ${OUT}: ${moved}/${total} shots re-timed`);
