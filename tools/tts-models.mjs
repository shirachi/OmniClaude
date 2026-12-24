// Gemini TTS model chain shared by tts-gemini.mjs and tts-batch.mjs (best model first, step down on quota/unavailable).
// Order lives in config/tts_models.json. --model <name> or GEMINI_TTS_MODEL pins a single model (no fallback).
import { fileURLToPath } from 'node:url';
import { readJSON } from '../engine/lib/paths.mjs';

const fmtFor = (m) => (/lite/.test(m) ? 'plain' : /2\.5/.test(m) ? 'long' : 'tag');

export function modelChain(a) {
  const pinned = a.model ?? process.env.GEMINI_TTS_MODEL;
  if (pinned) return [{ model: pinned, fmt: fmtFor(pinned) }];
  const cfg = readJSON(fileURLToPath(new URL('../config/tts_models.json', import.meta.url)), null);
  return cfg?.order?.length ? cfg.order.map((o) => ({ model: o.model, fmt: o.fmt ?? fmtFor(o.model) })) : [{ model: 'gemini-3.8-flash-tts', fmt: 'tag' }];
}

// POST one generateContent request, walking down the chain from chain[state.i].
// Per-minute 429 / 5xx: retry the same model with backoff. Daily-quota 429, 404 or repeated failure: next model (sticky for the run).
// build(entry) returns the request body for that model. Resolves { j, entry } or throws with the last error.
export async function generateWithFallback(chain, state, build, key, tag = '') {
  let last = '';
  for (; state.i < chain.length; state.i++) {
    const entry = chain[state.i];
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${entry.model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(build(entry)) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) return { j, entry };
      const msg = (j?.error?.message ?? '').split('\n')[0];
      last = `HTTP ${res.status} ${msg}`.slice(0, 240);
      const daily = res.status === 429 && /per.?day|PerDay|daily/i.test(JSON.stringify(j?.error ?? {}));
      if (daily || res.status === 404 || (res.status < 500 && res.status !== 429)) break;
      await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
    }
    if (state.i + 1 < chain.length) console.warn(`  ${tag}${chain[state.i].model} unavailable (${last}); falling back to ${chain[state.i + 1].model}`);
  }
  throw new Error(last || 'all TTS models failed');
}
