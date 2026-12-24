#!/usr/bin/env node
// node tools/lint-timeline.mjs <slug>   — G3 checks from docs/contracts.md. Prints failures only; exit 1 on failure.
import fs from 'node:fs';
import { reelDir, readJSON } from '../engine/lib/paths.mjs';
import { normalizeTimeline } from '../engine/lib/timeline.mjs';
import { getEase } from '../engine/lib/math.mjs';
import { TRANSITION_TYPES } from '../engine/lib/transitions.mjs';

const slug = process.argv[2];
if (!slug) { console.error('usage: node tools/lint-timeline.mjs <slug>'); process.exit(1); }
const file = `${reelDir(slug)}/timeline.json`;
if (!fs.existsSync(file)) { console.error(`FAIL no timeline: ${file}`); process.exit(1); }
const tl = normalizeTimeline(readJSON(file));
const fails = [];
const F = (rule, msg) => fails.push(`[${rule}] ${msg}`);
const KINDS = new Set(['impact', 'whoosh', 'riser', 'pop', 'tick', 'chime', 'drop', 'swell', 'vacuum', 'breath', 'heartbeat', 'foley']);
const { fps, shots, events, captions } = tl;
// longform profile (docs/longform.md §7): no beat grid, anticipation, vacuum, echo; cadence 240 f; captions ≤12 words; first-change ≤12 f only in c0
const LF = tl.profile === 'longform', isC0 = /(^|\/)c0$/.test(slug) || tl.chapter === 0 || tl.chapter === 'c0';

// structure
if (!shots.length) F('structure', 'no shots');
if (shots.length && shots[0].start !== 0) F('structure', `first shot starts at ${shots[0].start}, expected 0`);
shots.forEach((s, i) => {
  if (i && s.start !== shots[i - 1].end) F('structure', `shot ${s.id} starts at ${s.start} but ${shots[i - 1].id} ends at ${shots[i - 1].end}`);
  if (s.end <= s.start) F('structure', `shot ${s.id} has non-positive length`);
  const is3d = fs.existsSync(`${reelDir(slug)}/scenes3d/${s.scene ?? s.id}.js`); // depth comes from the 3D scene
  if (!is3d) for (const l of ['bg', 'mid', 'fg']) if (!s.layers?.includes(l)) F('layers', `shot ${s.id} missing layer ${l}`);
  for (const k of s.camera.keys) {
    if (!k.ease || k.ease === 'linear') F('camera-ease', `shot ${s.id} camera key f${k.f} has ${k.ease ? 'linear' : 'no'} ease`);
    else { try { getEase(k.ease); } catch { F('camera-ease', `shot ${s.id} unknown ease "${k.ease}"`); } }
  }
});
if (shots.length && shots[shots.length - 1].end !== tl.frames) F('structure', `last shot ends at ${shots[shots.length - 1].end}, timeline.frames=${tl.frames}`);

// beat grid
const exactBeat = (fps * 60) / (tl.bpm || 120);
// supplied track: its tempo rules, fractional beats allowed (grid rounded to frames).
// time_scale (engine story time): the grid must be integer in story frames; output beats are fractional.
const supplied = !!tl.music?.source || (tl.time_scale ?? 1) !== 1;
const storyBeat = exactBeat / (tl.time_scale ?? 1);
if (!LF && !supplied && !Number.isInteger(exactBeat)) F('beat-grid', `bpm ${tl.bpm} gives ${exactBeat.toFixed(2)} frames per beat (not an integer); use 90/100/120/150/180`);
if (!LF && (tl.time_scale ?? 1) !== 1 && Math.abs(storyBeat - Math.round(storyBeat)) > 0.01) F('beat-grid', `story beat ${storyBeat.toFixed(2)} f (bpm ${tl.bpm} × time_scale ${tl.time_scale}) is not an integer`);
if (false) F('beat-grid', `bpm ${tl.bpm} gives ${exactBeat.toFixed(2)} frames per beat (not an integer); use 90/100/120/150/180`);
if (!LF && (supplied ? Math.abs(tl.beat_frames - exactBeat) > 0.01 : tl.beat_frames !== Math.round(exactBeat))) F('beat-grid', `beat_frames=${tl.beat_frames} does not match bpm ${tl.bpm} (${exactBeat.toFixed(3)})`);
const off = tl.music?.offset_frames ?? 0;
const onGrid = (f) => { const k = Math.round((2 * (f - off)) / tl.beat_frames); return Math.abs(Math.round(off + (k * tl.beat_frames) / 2) - f) <= (supplied ? 1 : 0); }; // beat or half-beat
// hard sync points: [{frame, event}] — the named event must sit exactly on that frame
for (const s of tl.sync ?? []) { const e = events.find((x) => x.id === s.event); if (!e || e.frame !== s.frame) F('sync', `sync point f${s.frame} needs event ${s.event} exactly there (found ${e ? 'f' + e.frame : 'none'})`); }

// events
const byId = new Map();
for (const e of events) {
  if (byId.has(e.id)) F('events', `duplicate event id ${e.id}`);
  byId.set(e.id, e);
  if (!KINDS.has(e.kind)) F('events', `event ${e.id} has unknown kind "${e.kind}"`);
  if (!(e.frame >= 0 && e.frame < tl.frames)) F('events', `event ${e.id} frame ${e.frame} outside 0..${tl.frames - 1}`);
  if (!shots.find((s) => s.id === e.shot)) F('events', `event ${e.id} references missing shot ${e.shot}`);
  if (!e.visual) F('events', `event ${e.id} has no visual binding text`);
}

// transitions
let prevType = null;
let prevVariation = null;
shots.forEach((s, i) => {
  if (!i) return;
  const t = s.in;
  if (!t || !t.type) { F('carrier', `shot ${s.id}: no transition (every boundary needs type + carrier + event)`); return; }
  const reelTransition = /^[a-z][a-z0-9_-]*$/i.test(t.type)
    && fs.existsSync(`${reelDir(slug)}/fx/${t.type}.mjs`);
  if (!TRANSITION_TYPES.includes(t.type) && t.type !== 'cut' && !reelTransition) F('transition', `shot ${s.id}: unknown transition type "${t.type}" (library: ${TRANSITION_TYPES.join(', ')}, cut)`);
  if (!t.carrier || String(t.carrier).trim().length < 2) F('carrier', `shot ${s.id}: transition has no named carrier`);
  // one_shot reels (whole reel is one continuous camera move): repeated in-camera cuts are the design, not monotony
  const storyShort = tl.continuity === 'story_short' && (t.type === 'dissolve' || t.type === 'cut');   // voxel-chibi story shorts: 3-6 f dissolves and a few cuts are the design
  if (!storyShort && !(tl.one_shot && t.type === 'cut') && t.type === prevType && (!reelTransition || !t.variation || t.variation === prevVariation)) F('repeat', `shot ${s.id}: transition type "${t.type}" repeats the previous one`);
  prevType = t.type;
  prevVariation = t.variation;
  if (t.type !== 'cut' && !(t.frames >= (storyShort ? 3 : 6))) F('transition', `shot ${s.id}: transition frames=${t.frames} (min 6)`);
  if (!LF && !s.locked && !onGrid(s.start)) F('beat-lock', `shot ${s.id}: hit frame ${s.start} is not on a beat/half-beat (beat = ${tl.beat_frames} frames)`);
  const ev = byId.get(t.event);
  if (!ev) { F('transition-event', `shot ${s.id}: transition event "${t.event}" missing`); return; }
  if (Math.abs(ev.frame - s.start) > 1) F('transition-event', `shot ${s.id}: event ${ev.id} at f${ev.frame}, hit frame is f${s.start}`);
  const ant = events.filter((e) => ['whoosh', 'riser', 'swell'].includes(e.kind) && e.id !== ev.id && s.start - e.frame >= 6 && s.start - e.frame <= (e.kind === 'whoosh' ? 12 : 36));
  if (!LF && ['impact', 'drop'].includes(ev.kind) && !ant.length) F('anticipation', `shot ${s.id}: no whoosh/riser/swell starting 6-12 frames (riser/swell up to 36) before hit f${s.start}`);
});

// vacuum before the biggest hit
const hits = events.filter((e) => ['impact', 'drop'].includes(e.kind));
if (LF) { /* no vacuum rule */ } else if (!events.some((e) => e.kind === 'vacuum')) F('vacuum', 'no vacuum event');
else if (hits.length) {
  const big = hits.reduce((a, b) => ((b.intensity ?? 0) > (a.intensity ?? 0) ? b : a));
  const ok = events.some((e) => e.kind === 'vacuum' && (e.frames ?? 3) >= 2 && (e.frames ?? 3) <= 4 && big.frame - (e.frame + (e.frames ?? 3)) >= 0 && big.frame - (e.frame + (e.frames ?? 3)) <= 2);
  if (!ok) F('vacuum', `no 2-4 frame vacuum ending at/just before the biggest hit ${big.id} (f${big.frame}); put vacuum.frame = hit - frames and set frames 2-4`);
}

// visual-idea cadence and first change
const pts = new Set([0]);
for (const s of shots) {
  pts.add(s.start);
  const ch = s.changes ?? [];
  const absolute = s.start > 0 && ch.length && ch.every((c) => c >= s.start && c <= s.end);
  for (const c of ch) pts.add(absolute ? c : s.start + c);
}
const sorted = [...pts].sort((a, b) => a - b);
sorted.push(tl.frames);
for (let i = 1; i < sorted.length; i++) if (sorted[i] - sorted[i - 1] > (LF ? 240 : 90)) F('cadence', `${sorted[i] - sorted[i - 1]} frames without a new visual idea (f${sorted[i - 1]} to f${sorted[i]}); max ${LF ? 240 : 90}`);
const firstChange = Math.min(...[...sorted.filter((p) => p > 0 && p < tl.frames), ...events.filter((e) => e.frame > 0).map((e) => e.frame)]);
if ((!LF || isC0) && !(firstChange <= 12)) F('first-change', `first visual change at f${firstChange}; must be ≤12`);

// captions
for (const c of captions) {
  const words = String(c.text).trim().split(/\s+/).filter(Boolean).length, dur = (c.end - c.start) / fps;
  if (words > (tl.caption_words_max ?? (LF ? 12 : 6)) && !c.endcard) F('captions', `"${c.text}" has ${words} words (max ${tl.caption_words_max ?? (LF ? 12 : 6)}; pixel3d line captions set caption_words_max 12; only a final "endcard": true caption may exceed)`);
  if (c.endcard && c !== captions[captions.length - 1]) F('captions', `endcard "${c.text}" must be the last caption`);
  const wpsMax = tl.caption_wps_max ?? (LF ? 4 : 2.5); // VO-synced captions follow speech rate; storyboard may raise to ≤3.6
  if (dur > 0 && words / dur > wpsMax) F('captions', `"${c.text}" is ${(words / dur).toFixed(2)} words/s (max ${wpsMax})`);
  if (c.end <= c.start) F('captions', `"${c.text}" has non-positive duration`);
  if (c.start < 0 || c.end > tl.frames) F('captions', `"${c.text}" outside timeline`);
}

// loop echo
if (!LF && shots.length && !shots[shots.length - 1].echo) F('echo', 'last shot must set echo:true (end composition echoes the opening)');

if (fails.length) { console.log(fails.join('\n')); console.log(`\n${fails.length} failure(s)`); process.exit(1); }
