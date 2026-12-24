#!/usr/bin/env node
// node tools/vo-place.mjs <slug>
// Places VO lines on the master clock from audio/vo/durations.json + script.json beats (vo ids) + audio/vo_plan.json
// anchors, writes audio/vo_map.json and captions_draft.json (ALL CAPS chunks ≤5 words timed to speech).
// vo_plan.json: {"fps":30, "gap_line":0.35, "gap_scene":0.55, "anchors": {"n18": {"end": 68.85}, "n19": {"start": 72.0}},
//                "after_pause": {"n12": 0.4}, "pauses": {"n20": 1.5}, "highlight": ["CONTRACT", ...]}
// Gaps between lines stay 0.3–1.0 s (user rule 2026-12-02); after_pause adds to gap_line; pauses = scripted holds (total silence).
import { reelDir, readJSON, writeJSON, parseArgs } from '../engine/lib/paths.mjs';

const slug = parseArgs(process.argv.slice(2))._[0];
if (!slug) { console.error('usage: node tools/vo-place.mjs <slug>'); process.exit(1); }
const dir = reelDir(slug), plan = readJSON(`${dir}/audio/vo_plan.json`), durs = readJSON(`${dir}/audio/vo/durations.json`);
const lines = Object.fromEntries(readJSON(`${dir}/audio/vo_lines.json`).map((l) => [l.id, l]));
const script = readJSON(`${dir}/script.json`), fps = plan.fps ?? 30;
// Breathing room between voice lines (user rule 2026-12-02): every gap between two lines is 0.3–1.0 s, chosen by what is
// happening (0.3–0.4 inside a quick run, 0.5–0.7 at a scene change or new idea, 0.8–1.0 after a heavy line or before a reveal).
// gap_line / gap_scene / after_pause set it; gaps below GAP_MIN are raised to it. Only lines listed in `pauses`
// (a scripted PAUSE hold, e.g. {"n12": 1.5}) may leave a longer silence; any other gap over GAP_MAX is a warning.
const GAP_MIN = plan.gap_min ?? 0.3, GAP_MAX = plan.gap_max ?? 1.0;
const gapL = Math.max(GAP_MIN, plan.gap_line ?? 0.35), gapS = Math.max(gapL, plan.gap_scene ?? 0.55), anchors = plan.anchors ?? {};
const pause = { ...(plan.after_pause ?? {}) }, held = plan.pauses ?? {};
for (const [id, s] of Object.entries(held)) pause[id] = Math.max(pause[id] ?? 0, s - gapL);   // scripted hold: silence of s seconds after the line
const placed = [], warn = [];
let cursor = plan.first_start ?? 0.15;
for (const beat of script.beats) {
  (beat.vo ?? []).forEach((id, k) => {
    const d = durs[id]?.seconds;
    if (d == null) { warn.push(`missing VO ${id}`); return; }
    // edge pads (tools/vo-edges.mjs, 2026-12-13): clips carry ~120 ms silence before and ~200 ms after the speech. Gaps,
    // overlaps and windows are measured on the SPEECH, so the pads never add dead air; padded files may overlap in silence.
    const lead = durs[id]?.lead ?? 0, tail = durs[id]?.tail ?? 0;
    // early[beat]: seconds a scene's first line may start before the scene cut (J-cut)
    let start = Math.max(cursor + (k === 0 && placed.length ? gapS - gapL : 0), k === 0 ? beat.t[0] + (plan.scene_lead ?? 0.1) - (plan.early?.[beat.id] ?? 0) : 0) - lead;
    const an = anchors[id];
    if (an?.start != null) { if (start + lead > an.start + 1e-3) warn.push(`${id}: needs to start at ${an.start}s but previous VO ends ${cursor.toFixed(2)}s (over by ${(start + lead - an.start).toFixed(2)}s)`); start = an.start - lead; }
    if (an?.end != null) { start = an.end - (d - tail) ; } // anchors are speech times; overlap with the previous line is reported below
    start = Math.max(0, start);
    const end = start + d, ss = start + lead, se = end - tail;
    if (k === (beat.vo.length - 1) && se > beat.t[1] + 0.6 && !an) warn.push(`${id}: ends ${se.toFixed(2)}s, scene ${beat.id} window ends ${beat.t[1]}s`);
    placed.push({ id, beat: beat.id, start, end, ss, se, frame: Math.round(start * fps), file: `vo/${id}.wav` });
    cursor = se + gapL + (pause[id] ?? 0);
  });
}
// overlap check
for (let i = 1; i < placed.length; i++) if (placed[i].ss < placed[i - 1].se + 0.08) warn.push(`${placed[i].id} overlaps ${placed[i - 1].id} by ${(placed[i - 1].se + 0.08 - placed[i].ss).toFixed(2)}s`);
// breathing-room check (0.3–1.0 s between lines; scripted holds in `pauses` exempt)
for (let i = 1; i < placed.length; i++) {
  const g = placed[i].ss - placed[i - 1].se, prev = placed[i - 1].id;   // speech-to-speech gap
  if (g < GAP_MIN - 0.01) warn.push(`gap ${prev}→${placed[i].id} ${g.toFixed(2)}s < ${GAP_MIN}s (lines crammed; an anchor or J-cut forced it)`);
  else if (g > GAP_MAX + 0.01 && held[prev] == null) warn.push(`gap ${prev}→${placed[i].id} ${g.toFixed(2)}s > ${GAP_MAX}s (dead air; add it to "pauses" only if it is a scripted hold)`);
}

// captions: split into ≤5-word chunks at punctuation; time each chunk from audio/vo_words.json (faster-whisper word
// timestamps, tools/py/vo_verify.py) when the word counts match, else by character share
const vw = readJSON(`${dir}/audio/vo_words.json`, {});
const HL = new Set((plan.highlight ?? []).map((w) => w.toUpperCase()));
const captions = [];
// pixel3d style (bible/style.json caption.kind): references show whole sentence-case lines (≤12 words, split at
// sentence ends) with per-word karaoke frames, measured 3.25–3.82 words/s — not ALL-CAPS ≤5-word chunks
const PIX = readJSON(`${dir}/bible/style.json`, {}).caption?.kind === 'pixel3d';
for (const p of PIX ? placed : []) {
  const words = lines[p.id].text.split(/\s+/).filter(Boolean), ww = vw[p.id]?.words, exact = ww?.length === words.length;
  const at = (i) => exact ? p.start + ww[i].s : p.start + ((p.end - p.start) * words.slice(0, i).join(' ').length) / Math.max(1, words.join(' ').length);
  const chunks = []; let cur = [];
  words.forEach((w, i) => { cur.push(i); if (/[.!?]$/.test(w) || cur.length >= 12 || i === words.length - 1) { chunks.push(cur); cur = []; } });
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length <= 2 && chunks[i - 1].length + chunks[i].length <= 12) { chunks[i - 1].push(...chunks[i]); chunks.splice(i, 1); }
  chunks.forEach((c, k) => {
    const s = at(c[0]), e = k < chunks.length - 1 ? at(chunks[k + 1][0]) : p.end;
    const hl = c.map((i) => words[i].toUpperCase().replace(/[^A-Z']/g, '')).filter((w) => HL.has(w));
    captions.push({ start: Math.round(s * fps), end: Math.round(e * fps) + (k === chunks.length - 1 ? 6 : 0), text: c.map((i) => words[i]).join(' '),
      words: c.map((i) => Math.round(at(i) * fps)), highlight: hl, vo: p.id });
  });
}
for (const p of PIX ? [] : placed) {
  const words = lines[p.id].text.split(/\s+/);
  const chunks = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const brk = /[,.!?]$/.test(w) || cur.length >= 5 || (cur.length >= 3 && words.length - i - 1 > 0 && words.length - i - 1 < 2 ? false : false);
    if (brk || i === words.length - 1) { chunks.push(cur); cur = []; }
  });
  // merge 1-word tail chunks into previous when it stays ≤5
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length === 1 && chunks[i - 1].length < 5) { chunks[i - 1].push(...chunks[i]); chunks.splice(i, 1); }
  const lens = chunks.map((c) => c.join(' ').length + 2), tot = lens.reduce((s, v) => s + v, 0);
  let t = p.start;
  const ww = vw[p.id]?.words, exact = ww?.length === words.length;
  let wi = 0;
  chunks.forEach((c, i) => {
    let dur = ((p.end - p.start) * lens[i]) / tot;
    if (exact) { t = p.start + ww[wi].s; const nx = ww[wi + c.length]; dur = (nx ? p.start + nx.s : p.end) - t; wi += c.length; }
    const text = c.join(' ').toUpperCase();
    const hl = c.map((w) => w.toUpperCase().replace(/[^A-Z']/g, '')).filter((w) => HL.has(w));
    captions.push({ start: Math.round(t * fps), end: Math.round((t + dur) * fps) + (i === chunks.length - 1 ? 4 : 0), text, highlight: hl, vo: p.id });
    t += dur;
  });
}
for (let i = 1; i < captions.length; i++) if (captions[i].start < captions[i - 1].end) captions[i - 1].end = captions[i].start;
writeJSON(`${dir}/audio/vo_map.json`, { fps, vo_lufs: plan.vo_lufs ?? -16, music_duck_db: plan.music_duck_db ?? 0, sfx_duck_db: plan.sfx_duck_db ?? -4,
  lines: placed.map(({ id, frame, file, beat, start, end, ss, se }) => ({ id, beat, frame, end_frame: Math.round(end * fps), file, start_s: +start.toFixed(3), end_s: +end.toFixed(3), speech_start_s: +ss.toFixed(3), speech_end_s: +se.toFixed(3) })) });
writeJSON(`${dir}/captions_draft.json`, captions);
for (const p of placed) console.log(`${p.id.padEnd(4)} ${p.beat.padEnd(4)} ${p.start.toFixed(2).padStart(6)}–${p.end.toFixed(2).padStart(6)}s  f${String(p.frame).padStart(4)}`);
const maxWps = Math.max(...captions.map((c) => c.text.split(' ').length / Math.max(0.1, (c.end - c.start) / fps)));
console.log(`${captions.length} caption chunks, max ${maxWps.toFixed(2)} words/s`);
if (warn.length) { console.log('WARN\n' + warn.join('\n')); process.exitCode = 2; }
