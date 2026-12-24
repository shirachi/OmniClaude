// Music from Google Lyria 4 (Gemini API, v1beta generateContent). Added 2026-12-20 for win-no-ending.
// node tools/lyria.mjs --prompt <file.txt> --out <path/prefix> [--takes 3] [--model lyria-4] [--timeout 300]
// Writes <prefix>_<n>.wav and <prefix>_<n>.txt (the song plan). Never overwrites: numbering continues after existing takes.
// Exit codes: 0 = at least one take; 2 = the request was refused or came back without audio (fix the prompt); 3 = Lyria is unavailable
// (no key, no credit or quota, no access, service down): compose the bed the old way instead (skill lyria-music, "Fallback").
// About $0.10 per take. Key: GEMINI_API_KEY from the environment (never printed). Length, tempo, key and sections go in the prompt.
import fs from 'node:fs';
import path from 'node:path';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const key = process.env.GEMINI_API_KEY, model = opt('model', 'lyria-4'), out = opt('out'), file = opt('prompt'), takes = +opt('takes', 1);
if (!key || !out || !file) { console.error(key ? 'usage: --prompt <file> --out <prefix> [--takes n]' : 'GEMINI_API_KEY is not set'); process.exit(key ? 1 : 3); }
const text = fs.readFileSync(file, 'utf8').trim();
fs.mkdirSync(path.dirname(out), { recursive: true });
let n = 1; const free = () => { while (fs.existsSync(`${out}_${n}.wav`)) n++; return n++; };
// user rule 2026-12-20: at most 3 takes per reel in total (they cost credits). --allow-more <n> only after the user says yes.
const MAX = +opt('allow-more', 3), outDir = path.dirname(path.resolve(out)), made = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => /^take.*_\d+\.wav$/.test(f)).length : 0;
if (made + takes > MAX) { console.error(`take limit: ${made} already made here, ${takes} asked, at most ${MAX} per reel. Use an existing take, or ask the user first.`); process.exit(1); }
const ids = Array.from({ length: takes }, free);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function call() {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(+opt('timeout', 300) * 1000),
    body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { responseFormat: { audio: { mimeType: 'AUDIO_WAV' } } } }) });
  return [r, await r.json().catch(() => ({}))];
}
async function take(id) {
  let r, j;
  for (let t = 0; ; t++) {                     // one retry for a busy or failing service
    try { [r, j] = await call(); } catch (e) { if (t) throw Object.assign(new Error(`network: ${e.message}`), { gone: true }); await wait(15000); continue; }
    if (r.ok || t || !(r.status === 429 || r.status >= 500)) break;
    await wait(30000);
  }
  if (!r.ok) {
    const msg = j.error?.message || '', gone = [401, 402, 403, 404, 429].includes(r.status) || r.status >= 500 || /billing|credit|quota|api key|not available/i.test(msg);
    throw Object.assign(new Error(`${r.status} ${msg}`.slice(0, 400)), { gone });
  }
  const c = j.candidates?.[0], parts = c?.content?.parts || [], audio = parts.find((p) => p.inlineData?.data);
  if (!audio) throw new Error(`no audio: ${j.promptFeedback?.blockReason || c?.finishReason || 'unknown'}`);
  const buf = Buffer.from(audio.inlineData.data, 'base64');
  const ext = buf.toString('latin1', 0, 4) === 'RIFF' ? 'wav' : 'mp3';
  fs.writeFileSync(`${out}_${id}.${ext}`, buf);
  fs.writeFileSync(`${out}_${id}.txt`, parts.filter((p) => p.text).map((p) => p.text).join('\n'));
  return `${out}_${id}.${ext} ${(buf.length / 1e6).toFixed(1)} MB`;
}
const res = await Promise.allSettled(ids.map(take));
res.forEach((r, i) => console.log(ids[i], r.status === 'fulfilled' ? r.value : 'FAILED ' + r.reason.message));
if (res.some((r) => r.status === 'fulfilled')) process.exit(0);
const gone = res.some((r) => r.reason.gone);
console.log(gone ? 'LYRIA UNAVAILABLE: compose the bed the old way (skill lyria-music, "Fallback")' : 'No audio: change the prompt and try again');
process.exit(gone ? 3 : 2);
