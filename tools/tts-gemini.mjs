#!/usr/bin/env node
// node tools/tts-gemini.mjs <slug> [--only id1,id2] [--model name] [--force] [--take name] [--fmt tag|long|say|plain]
// Model: best first from config/tts_models.json, stepping down on daily quota / unavailable; --model pins one.
// Reads reels/<slug>/audio/vo_lines.json: [{"id":"n01","voice":"Charon","style":"confident, rich narrator","text":"A contract with God."}]
// Writes reels/<slug>/audio/vo/<id>.wav (16-bit PCM mono, 24 kHz as returned) and audio/vo/durations.json.
// Key: GEMINI_API_KEY from the environment (set it yourself; this script never prints it).
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, ensureDir, parseArgs } from '../engine/lib/paths.mjs';
import { modelChain, generateWithFallback } from './tts-models.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/tts-gemini.mjs <slug> [--only ids] [--model name] [--force]'); process.exit(1); }
const key = process.env.GEMINI_API_KEY;
if (!key) { console.error('GEMINI_API_KEY is not set. Create a key at https://aistudio.google.com/apikey, then: setx GEMINI_API_KEY "<key>" and restart the terminal.'); process.exit(1); }
const chain = modelChain(a), state = { i: 0 };
const take = a.take;
if (take !== undefined && (typeof take !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(take))) throw new Error('Invalid --take name');
const dir = reelDir(slug), lines = readJSON(`${dir}/audio/vo_lines${take ? '-' + take : ''}.json`), only = a.only ? new Set(String(a.only).split(',')) : null;
const outDir = `${dir}/audio/vo${take ? '-' + take : ''}`; ensureDir(outDir);
const durFile = `${outDir}/durations.json`, durs = readJSON(durFile, {});
const unspeed = (id) => { fs.rmSync(`${outDir}/pre_deess/${id}.wav`, { force: true }); fs.rmSync(`${outDir}/pre_speed/${id}.wav`, { force: true }); const p = `${outDir}/_speed.json`; if (!fs.existsSync(p)) return; const m = JSON.parse(fs.readFileSync(p, 'utf8')); if (m[id]) { delete m[id]; fs.writeFileSync(p, JSON.stringify(m, null, 1)); } }; // a new take is not sped yet (tools/vo-speed.mjs)


function wav(pcm, sr = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

for (const ln of lines) {
  if (only && !only.has(ln.id)) continue;
  const out = `${outDir}/${ln.id}.wav`;
  if (fs.existsSync(out) && !a.force) { console.log(`skip ${ln.id} (exists; --force to redo)`); continue; }
  // gemini-3.x TTS reads an inline direction aloud (love-is-patient 2026-11-30: every take spoke the whole prompt), so newer
  // models get the direction as systemInstruction and only the dialogue as content. --inline forces the old prompt.
  // 3.x rejects systemInstruction ("Developer instruction is not enabled"), so default is a [direction] tag (say form also available; tag tested clean on 3.8).
  const build = (entry) => {
    const fmt = a.fmt ?? (a.inline ? 'long' : entry.fmt);
    const prompt = !ln.style || fmt === 'plain' ? (ln.say ?? ln.text) : fmt === 'say' ? `Say ${ln.style}: ${ln.say ?? ln.text}` : fmt === 'tag' ? `[${ln.style}] ${ln.say ?? ln.text}` : `Performance direction: ${ln.style}. Speak only the dialogue below, exactly as written. Do not read the directions aloud or add words.

Dialogue: ${ln.say ?? ln.text}`;
    return { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ln.voice ?? 'Charon' } } } } };
  };
  let j, used;
  try { ({ j, entry: used } = await generateWithFallback(chain, state, build, key, ln.id + ': ')); }
  catch (e) { console.error(`FAIL ${ln.id}: ${e.message}`); process.exitCode = 1; continue; }
  const part = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) { console.error(`FAIL ${ln.id}: no audio in response`); process.exitCode = 1; continue; }
  let sr = Number(/rate=(\d+)/.exec(part.inlineData.mimeType ?? '')?.[1] ?? 24000);
  let pcm = Buffer.from(part.inlineData.data, 'base64');
  // gemini-3.x returns a whole WAV file (header + data + a trailing provenance/metadata chunk), not raw L16. Wrapping it again
  // played the header as a click and the metadata as a loud scratch at the end of every line (love-is-patient 2026-11-30).
  if (pcm.subarray(0, 4).toString('latin1') === 'RIFF') {
    let p = 12, data = null;
    while (p + 8 <= pcm.length) { const id = pcm.subarray(p, p + 4).toString('latin1'), n = pcm.readUInt32LE(p + 4);
      if (id === 'fmt ') sr = pcm.readUInt32LE(p + 12); if (id === 'data') { data = pcm.subarray(p + 8, Math.min(pcm.length, p + 8 + n)); break; } p += 8 + n + (n & 1); }
    if (!data) { console.error(`FAIL ${ln.id}: WAV response without a data chunk`); process.exitCode = 1; continue; }
    pcm = data;
  }
  fs.writeFileSync(out, wav(pcm, sr)); unspeed(ln.id);
  for (const b of ['orig', 'pre_deess']) fs.rmSync(`${outDir}/${b}/${ln.id}.wav`, { force: true });   // a new take makes old backups stale (vo_capgaps/vo_deess would restore them)
  durs[ln.id] = { seconds: +(pcm.length / 2 / sr).toFixed(3), voice: ln.voice, sr, model: used.model };
  writeJSON(durFile, durs);
  console.log(`ok ${ln.id} ${durs[ln.id].seconds}s (${ln.voice}, ${used.model})`);
}
