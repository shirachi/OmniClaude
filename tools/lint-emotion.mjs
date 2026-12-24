#!/usr/bin/env node
// node tools/lint-emotion.mjs <slug>   — emotional-arc checks (library/dna/emotion.md, skill emotional-direction).
// Runs on whatever exists: script.json (G1), + timeline.json (G3/G3b), + audio/score.json (after sound).
// FAIL lines block the gate (exit 1). WARN lines are fixed or justified in one line by the Director.
import fs from 'node:fs';
import { reelDir, readJSON } from '../engine/lib/paths.mjs';
import { STATES, EXPRESSIONS, POSES } from '../engine/lib/life.mjs';

const slug = process.argv[2];
if (!slug) { console.error('usage: node tools/lint-emotion.mjs <slug>'); process.exit(1); }
const dir = reelDir(slug);
if (!fs.existsSync(`${dir}/script.json`)) { console.error(`FAIL no script: ${dir}/script.json`); process.exit(1); }
const script = readJSON(`${dir}/script.json`);
const tl = fs.existsSync(`${dir}/timeline.json`) ? readJSON(`${dir}/timeline.json`) : null;
const score = fs.existsSync(`${dir}/audio/score.json`) ? readJSON(`${dir}/audio/score.json`) : null;
const fails = [], warns = [], info = [];
const F = (rule, msg) => fails.push(`FAIL [${rule}] ${msg}`);
const W = (rule, msg) => warns.push(`WARN [${rule}] ${msg}`);

const FEELS = ['tension', 'fear', 'dread', 'sadness', 'grief', 'hope', 'relief', 'awe', 'joy', 'reflection', 'curiosity', 'surprise', 'anger', 'tenderness', 'triumph', 'shame', 'wonder', 'resolve'];
const LABEL_ONLY = /\b(feels?|is|looks?|seems?|becomes?|gets?)\s+(very\s+|so\s+|really\s+)?(sad|happy|angry|scared|afraid|emotional|upset|nervous|worried|hopeful|joyful|excited|depressed)\b/i;

// ---------- script ----------
const beats = script.beats ?? [];
const runtime = script.target_seconds ?? Math.max(0, ...beats.map((b) => b.t?.[1] ?? 0));
const th = script.through_line;
if (!th) F('through-line', 'script.through_line missing ({controlling_idea, want, belief, motif})');
else for (const k of ['controlling_idea', 'want', 'belief', 'motif']) if (!String(th[k] ?? '').trim()) F('through-line', `through_line.${k} is empty`);

const bad = [];
for (const b of beats) {
  const e = b.emotion;
  if (!e) { bad.push(b.id); continue; }
  for (const k of ['want', 'obstacle', 'tactic', 'behavior']) if (!String(e[k] ?? '').trim()) F('beat-emotion', `${b.id}: emotion.${k} is empty`);
  if (!FEELS.includes(e.feel)) F('beat-emotion', `${b.id}: emotion.feel "${e.feel}" not in ${FEELS.join('|')}`);
  if (typeof e.intensity !== 'number' || e.intensity < 0 || e.intensity > 5) F('beat-emotion', `${b.id}: emotion.intensity must be a number 0-5`);
  const v = String(e.value ?? '');
  if (!/→|->/.test(v)) F('value-turn', `${b.id}: emotion.value must read "from → to" (e.g. "+safe → -threatened")`);
  else { const [a, z] = v.split(/→|->/).map((s) => s.trim().toLowerCase()); if (a === z) W('value-turn', `${b.id}: value does not change ("${v}"); exposition — cut, merge or turn it`); }
  const beh = String(e.behavior ?? '');
  if (beh && (beh.split(/\s+/).length < 4 || LABEL_ONLY.test(beh))) W('behavior', `${b.id}: behavior "${beh}" names a feeling; write the visible action (eyes, hands, breath, posture, an interrupted task)`);
  if (/\b(want|wants)\b.*\b(feel|be)\s+(happy|sad|safe)\b/i.test(String(e.want ?? ''))) W('want', `${b.id}: want "${e.want}" is a state; write a verb aimed at someone or something`);
}
if (bad.length) F('beat-emotion', `beats without an emotion block: ${bad.join(', ')}`);

let PEAK = null;
const withE = beats.filter((b) => b.emotion && typeof b.emotion.intensity === 'number');
if (withE.length >= 3) {
  const max = Math.max(...withE.map((b) => b.emotion.intensity));
  const peaks = withE.filter((b) => b.emotion.intensity === max);
  const mid = (b) => ((b.t?.[0] ?? 0) + (b.t?.[1] ?? 0)) / 2 / (runtime || 1);
  const pk = peaks[peaks.length - 1]; // the latest maximum is the climax; earlier equal peaks are flagged below
  if (peaks.length > 1) {
    const idx = peaks.map((p) => withE.indexOf(p));
    if (idx.some((v, i) => i && v - idx[i - 1] > 1)) W('one-peak', `intensity ${max} is reached by non-adjacent beats ${peaks.map((p) => p.id).join(', ')}; one peak per reel, lower the earlier one`);
  }
  const at = mid(pk);
  if (at < 0.5) F('peak-place', `the emotional peak ${pk.id} sits at ${(at * 100).toFixed(0)}% of runtime; it must land in the last half (target 65-90%)`);
  else if (at < 0.6 || at > 0.95) W('peak-place', `the emotional peak ${pk.id} sits at ${(at * 100).toFixed(0)}% of runtime (target 65-90%)`);
  const before = withE.slice(1, withE.indexOf(pk));
  if (before.length >= 2 && !before.some((b, i) => i && b.emotion.intensity < before[i - 1].emotion.intensity)) W('rest', `no rest before the peak: intensity never drops between the hook and ${pk.id}; add one quieter beat so the peak has contrast`);
  const last = withE[withE.length - 1];
  if (last !== pk && last.emotion.intensity === max) W('ending', `the last beat ${last.id} is as intense as the peak; resolve (≤10% runtime) or make it the thunderclap ending on purpose`);
  info.push(`arc: ${withE.map((b) => `${b.id}:${b.emotion.feel}${b.emotion.intensity}`).join(' ')} · peak ${pk.id} at ${(at * 100).toFixed(0)}%`);
  PEAK = pk;
}
if (th?.motif) {
  const m = String(th.motif).toLowerCase().split(/\s+/).filter((w) => w.length > 3)[0] ?? String(th.motif).toLowerCase();
  const hits = beats.filter((b) => JSON.stringify([b.visual_idea, b.emotion?.symbol, b.carrier_to_next]).toLowerCase().includes(m));
  if (hits.length < 3) W('motif', `motif "${th.motif}" appears in ${hits.length} beat(s); show it ≥3 times (plant, change, pay off)`);
}

// ---------- timeline ----------
if (tl) {
  const shots = tl.shots ?? [], beatIds = new Set(beats.map((b) => b.id)), pk = PEAK;
  const beatOf = (s) => String(s.beat ?? '').split(/[-,+]/).map((x) => x.trim()).filter(Boolean); // "b18-b19" spans are allowed
  for (const s of shots) for (const id of beatOf(s)) if (!beatIds.has(id)) F('shot-beat', `shot ${s.id} names beat ${id}, which script.json does not have`);
  // performance tracks feed engine/lib/life.mjs performAt
  let tracks = 0;
  for (const s of shots) for (const p of s.performance ?? []) {
    tracks++;
    if (!p.who) F('performance', `shot ${s.id}: a performance entry has no "who"`);
    const len = s.end - s.start;
    for (const k of p.track ?? []) {
      if (!STATES[k.state]) F('performance', `shot ${s.id} ${p.who}: unknown state "${k.state}" (engine/lib/life.mjs STATES)`);
      if (k.expr && !EXPRESSIONS[k.expr]) F('performance', `shot ${s.id} ${p.who}: unknown expr "${k.expr}"`);
      if (k.pose && !POSES[k.pose]) F('performance', `shot ${s.id} ${p.who}: unknown pose "${k.pose}"`);
      if (k.mask?.expr && !EXPRESSIONS[k.mask.expr]) F('performance', `shot ${s.id} ${p.who}: unknown mask expr "${k.mask.expr}"`);
      if (!(k.f >= 0 && k.f < len)) F('performance', `shot ${s.id} ${p.who}: track frame ${k.f} outside the shot (local 0-${len - 1})`);
    }
  }
  if (!tracks) W('performance', 'no shot has a performance track; characters will have no planned emotional states (fine for character-free reels: say so)');
  // reactions: a strong hit needs a visible reaction within 24 f (a performance change, or reaction:true on the shot)
  for (const ev of (tl.events ?? []).filter((e) => ['impact', 'drop'].includes(e.kind) && (e.intensity ?? 1) >= 0.8)) {
    const near = shots.filter((s) => s.end > ev.frame && s.start <= ev.frame + 24);
    const ok = near.some((s) => s.reaction || (s.performance ?? []).some((p) => (p.track ?? []).some((k) => s.start + k.f >= ev.frame && s.start + k.f <= ev.frame + 24)));
    if (!ok) W('reaction', `hit ${ev.id} (f${ev.frame}) has no reaction within 24 f; give someone a performance change or mark the reaction shot "reaction": true`);
  }
  // the biggest camera change belongs to the peak beat or the one next to it
  if (pk) {
    const order = beats.map((b) => b.id), near = new Set([order.indexOf(pk.id) - 1, order.indexOf(pk.id), order.indexOf(pk.id) + 1].map((i) => order[i]).filter(Boolean));
    let best = null;
    for (const s of shots) for (const m of s.camera?.moves ?? []) {
      const w = m.preset === 'dolly_zoom' ? 3 : m.preset === 'snap_zoom' ? 2 : Math.abs(m.amount ?? 0) * 5 + (m.preset === 'crane' ? 0.5 : 0);
      if (!best || w > best.w) best = { w, s, m };
    }
    if (best && best.w > 0 && !beatOf(best.s).some((id) => near.has(id))) W('camera-peak', `the biggest camera change (${best.m.preset} in ${best.s.id}, beat ${best.s.beat}) is not at the emotional peak ${pk.id}; move it or explain why`);
    // stillness before the climax: the shot before the peak's first shot should be calmer (fewer/smaller moves)
    const first = shots.findIndex((s) => beatOf(s).includes(pk.id));
    if (first > 0) {
      const pre = shots[first - 1], energy = (pre.camera?.moves ?? []).reduce((a, m) => a + (m.preset === 'drift' ? 0 : Math.abs(m.amount ?? 0.05) + (['shake', 'snap_zoom', 'whip', 'handheld'].includes(m.preset) ? 0.3 : 0)), 0);
      if (energy > 0.25) W('stillness', `shot ${pre.id} right before the peak moves a lot (camera energy ${energy.toFixed(2)}); the stillest shot goes right before the biggest hit`);
    }
  }
}

// ---------- score ----------
if (score && tl) {
  const pk = PEAK, fps = tl.fps ?? 30;
  if (score.source) {
    if (!score.silence_note && !score.fade_out) W('silence', 'supplied music plays under every frame; plan a drop-out, a fade or write score.silence_note');
  } else {
    const secs = score.sections ?? [];
    const music = new Uint8Array(tl.frames);
    for (const s of secs) if (s.layers?.length) for (let f = Math.max(0, s.from); f < Math.min(tl.frames, s.to); f++) music[f] = 1;
    let run = 0, best = 0;
    for (let f = 0; f < tl.frames; f++) { run = music[f] ? 0 : run + 1; best = Math.max(best, run); }
    if (best < 15 && !score.silence_note) W('silence', `music plays under every frame (longest silence ${best} f); silence is a tool: drop out ≥15 f where the story breathes, or write score.silence_note`);
    if (pk && secs.length) {
      const top = secs.reduce((a, s) => ((s.energy ?? 0) > (a.energy ?? 0) ? s : a), secs[0]);
      const pf = [Math.round((pk.t?.[0] ?? 0) * fps), Math.round((pk.t?.[1] ?? 0) * fps)];
      if (top.to <= pf[0] - fps || top.from >= pf[1] + fps) W('music-peak', `the loudest music section (${top.from}-${top.to}, energy ${top.energy}) misses the emotional peak ${pk.id} (${pf[0]}-${pf[1]})`);
    }
  }
  if (!(score.ambience ?? []).length) W('ambience', 'no ambience bed (score.ambience); a world with no air reads as a slideshow — add one unless the style is deliberately dry');
}

for (const l of [...info.map((x) => `INFO ${x}`), ...warns, ...fails]) console.log(l);
console.log(`${fails.length ? 'FAIL' : 'PASS'} lint-emotion ${slug}: ${fails.length} fail, ${warns.length} warn (checked: script${tl ? ' + timeline' : ''}${score ? ' + score' : ''})`);
process.exit(fails.length ? 1 : 0);
