#!/usr/bin/env node
// node tools/tts-batch.mjs <slug> [--only B1,B2] [--model name] [--force] [--split-only]
// Model: best first from config/tts_models.json, stepping down on daily quota / unavailable; --model pins one.
// One Gemini TTS request per batch (audio/vo_batches.json), text taken from audio/vo_lines.json, then splits the
// A line may carry "say": the text sent to TTS when it must differ from the caption text (pronunciation, e.g. "First Peter five twelve"); vo_verify compares against "say" when present.
// batch audio at its (n-1) longest pauses into per-line WAVs audio/vo/<id>.wav. Edges via tools/vo-edges.mjs (soft gate,
// 120/200 ms pads up to mid-pause, 8 ms fades); a clip that still starts/ends on speech is flagged EDGE-CUT (2026-12-13).
// Saves 1 request per line against the free-tier daily limit and keeps one consistent read. Key: GEMINI_API_KEY.
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, ensureDir, parseArgs } from '../engine/lib/paths.mjs';
import { modelChain, generateWithFallback } from './tts-models.mjs';
import { refine, edgeCheck, faded, touchesSource, PRE } from './vo-edges.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/tts-batch.mjs <slug> [--only B1] [--force] [--split-only]'); process.exit(1); }
const dir = reelDir(slug), outDir = `${dir}/audio/vo`; ensureDir(outDir);
const batches = readJSON(`${dir}/audio/vo_batches.json`), lines = Object.fromEntries(readJSON(`${dir}/audio/vo_lines.json`).map((l) => [l.id, l]));
const only = a.only ? new Set(String(a.only).split(',')) : null;
const chain = modelChain(a), state = { i: 0 };
const durFile = `${outDir}/durations.json`, durs = readJSON(durFile, {});
const unspeed = (id) => { fs.rmSync(`${outDir}/pre_deess/${id}.wav`, { force: true }); fs.rmSync(`${outDir}/pre_speed/${id}.wav`, { force: true }); const p = `${outDir}/_speed.json`; if (!fs.existsSync(p)) return; const m = JSON.parse(fs.readFileSync(p, 'utf8')); if (m[id]) { delete m[id]; fs.writeFileSync(p, JSON.stringify(m, null, 1)); } }; // a new take is not sped yet (tools/vo-speed.mjs)


function wavBuf(pcm, sr) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function readWav16(p) { const b = fs.readFileSync(p); return { sr: b.readUInt32LE(24), x: new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length - ((b.length - 44) % 2))) }; }

async function tts(text, voice, sys, bare) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY not set');
  // lite models read any direction aloud: send the lines only. 3.x rejects systemInstruction, so --sys applies to 2.5 only.
  const build = (e) => { const plain = e.fmt === 'plain', useSys = sys && /2.5/.test(e.model) && !plain;
    const t = plain ? bare : useSys ? bare : text;
    return { ...(useSys ? { systemInstruction: { parts: [{ text: sys }] } } : {}), contents: [{ parts: [{ text: t }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }; };
  const { j, entry } = await generateWithFallback(chain, state, build, key);
  const part = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) throw new Error('no audio in response');
  let pcm = Buffer.from(part.inlineData.data, 'base64'), sr = Number(/rate=(d+)/.exec(part.inlineData.mimeType ?? '')?.[1] ?? 24000);
  if (pcm.subarray(0, 4).toString('latin1') === 'RIFF') { // 3.x returns a whole WAV (see tts-gemini.mjs)
    let p = 12; while (p + 8 <= pcm.length) { const id = pcm.subarray(p, p + 4).toString('latin1'), n = pcm.readUInt32LE(p + 4);
      if (id === 'fmt ') sr = pcm.readUInt32LE(p + 12); if (id === 'data') { pcm = pcm.subarray(p + 8, Math.min(pcm.length, p + 8 + n)); break; } p += 8 + n + (n & 1); }
  }
  return { pcm, sr, model: entry.model };
}

// Frame RMS (10 ms) → silent runs; choose the k longest internal runs as cut points.
function split(x, sr, k) {
  const win = Math.round(sr * 0.01), nW = Math.floor(x.length / win), r = new Float32Array(nW);
  for (let w = 0; w < nW; w++) { let s = 0; for (let j = w * win; j < (w + 1) * win; j++) s += x[j] * x[j]; r[w] = Math.sqrt(s / win) / 32768; }
  const thr = 0.015;
  let a0 = 0; while (a0 < nW && r[a0] < thr) a0++;
  let z0 = nW; while (z0 > a0 && r[z0 - 1] < thr) z0--;
  const gaps = [];
  for (let w = a0; w < z0; w++) { if (r[w] >= thr) continue; let e = w; while (e < z0 && r[e] < thr) e++; gaps.push({ s: w, e, len: e - w }); w = e; }
  const cuts = gaps.filter((g) => g.len >= 8).sort((p, q) => q.len - p.len).slice(0, k).sort((p, q) => p.s - q.s);
  if (cuts.length < k) return null;
  const bounds = [a0, ...cuts.flatMap((c) => [c.s, c.e]), z0];
  const pieces = [];
  for (let i = 0; i < bounds.length; i += 2) {
    const prev = cuts[i / 2 - 1], next = cuts[i / 2];   // never pad past the middle of a pause: the neighbour line stays out
    const lo = prev ? Math.round(((prev.s + prev.e) / 2) * win) : 0, hi = next ? Math.round(((next.s + next.e) / 2) * win) : x.length;
    const { s, e } = refine(x, sr, bounds[i] * win, bounds[i + 1] * win, lo, hi);
    pieces.push({ s, e, lead: bounds[i] * win - s, tail: e - bounds[i + 1] * win, gapAfter: next ? +((next.len * win) / sr).toFixed(2) : null });
  }
  return pieces;
}

let failed = false;
for (const B of batches) {
  if (only && !only.has(B.id)) continue;
  const bfile = `${outDir}/batch_${B.id}.wav`;
  if (!a['split-only'] && (a.force || !fs.existsSync(bfile))) {
    // --sys: send the direction as systemInstruction (newer TTS models read inline directions aloud)
    const body = B.lines.map((id) => (lines[id].say ?? lines[id].text)).join('\n');
    const text = a.sys || a.bare ? body : `${B.direction}\n\n${body}`; // --bare: lines only, no direction at all
    try { const { pcm, sr, model } = await tts(text, B.voice, a.sys ? B.direction : null, body); fs.writeFileSync(bfile, wavBuf(pcm, sr)); console.log(`ok batch ${B.id} ${(pcm.length / 2 / sr).toFixed(2)}s (${model})`); }
    catch (e) { console.error(`FAIL batch ${B.id}: ${e.message}`); failed = true; continue; }
  }
  if (!fs.existsSync(bfile)) continue;
  const { sr, x } = readWav16(bfile);
  const pieces = split(x, sr, B.lines.length - 1);
  if (!pieces) { console.error(`FAIL split ${B.id}: fewer than ${B.lines.length - 1} pauses found`); failed = true; continue; }
  const words = B.lines.map((id) => (lines[id].say ?? lines[id].text).split(/\s+/).length);
  const rates = pieces.map((p, i) => (p.e - p.s) / sr / words[i]), mean = rates.reduce((s, v) => s + v, 0) / rates.length;
  B.lines.forEach((id, i) => {
    const p = pieces[i], seg = x.slice(p.s, p.e), src = touchesSource(p.s, seg, sr), edge = src ? 'EDGE-CUT start (source: Gemini began on speech)' : edgeCheck(seg, sr), out = faded(seg, sr, src), pcm = Buffer.from(out.buffer);
    if (src) p.lead += Math.round(sr * PRE), p.e += Math.round(sr * PRE);
    fs.writeFileSync(`${outDir}/${id}.wav`, wavBuf(pcm, sr)); unspeed(id);
    const sec = (p.e - p.s) / sr, wpm = (words[i] / sec) * 60, odd = Math.abs(rates[i] / mean - 1) > 0.45;
    durs[id] = { seconds: +sec.toFixed(3), voice: B.voice, sr, batch: B.id, wpm: +wpm.toFixed(0), gap_after: p.gapAfter, lead: +(Math.max(0, p.lead) / sr).toFixed(3), tail: +(Math.max(0, p.tail) / sr).toFixed(3), ...(edge ? { edge } : {}) };
    if (edge) failed = true;
    console.log(`  ${id} ${sec.toFixed(2)}s ${wpm.toFixed(0)} wpm${odd ? '  <-- CHECK SPLIT' : ''}${edge ? `  <-- ${edge}: re-take this line` : ''}`);
  });
  writeJSON(durFile, durs);
}
process.exit(failed ? 1 : 0);
