// vo-edges: shared edge handling for voice-over clips (user rule 2026-12-13: "make sure no voiceover lines get cut off at
// the start or end"). Used by tools/tts-batch.mjs (batch split) and tools/vo-trim.mjs (silence trim).
// Why clips were clipped before: edges were found with a -36 dBFS gate and only 40 ms of pad, so soft onsets (h, f, s, breathy
// voices) and decaying word endings fell under the gate and were cut. Now:
//   1. the coarse gate (-36 dB) only finds the pauses between lines;
//   2. each edge is then walked outward while the signal is above a soft gate (-49 dB), so quiet consonants and tails stay;
//   3. generous pads (PRE 120 ms, POST 200 ms) are added, but never past `lo`/`hi` (in a batch: the middle of the pause, so a
//      neighbouring line can never bleed in);
//   4. an 8 ms raised-cosine fade in/out removes clicks without touching speech;
//   5. edgeCheck() flags a clip whose first/last 15 ms still carry speech-level energy (EDGE-CUT), i.e. a word was cut.
export const COARSE = 0.015, SOFT = 0.0035, PRE = 0.12, POST = 0.2, FADE = 0.008, EDGE_WIN = 0.015, EDGE_MAX = 0.012;

const rmsAt = (x, i, w) => { let s = 0, n = 0; for (let j = Math.max(0, i); j < Math.min(x.length, i + w); j++, n++) s += x[j] * x[j]; return n ? Math.sqrt(s / n) / 32768 : 0; };

/** Refine a coarse [s0, e0) speech span (samples) outward to the real edges, add pads, clamp to [lo, hi). */
export function refine(x, sr, s0, e0, lo = 0, hi = x.length) {
  const w = Math.round(sr * 0.005);
  let s = s0; while (s - w >= lo && rmsAt(x, s - w, w) >= SOFT) s -= w;
  let e = e0; while (e + w <= hi && rmsAt(x, e, w) >= SOFT) e += w;
  return { s: Math.max(lo, s - Math.round(sr * PRE)), e: Math.min(hi, e + Math.round(sr * POST)) };
}

/** Coarse speech span of a whole clip (first/last 10 ms window above the COARSE gate). */
export function span(x, sr) {
  const w = Math.round(sr * 0.01); let s = 0; while (s < x.length && rmsAt(x, s, w) < COARSE) s += w;
  let e = x.length; while (e > s && rmsAt(x, e - w, w) < COARSE) e -= w;
  return { s, e };
}

/** 'EDGE-CUT start' / 'EDGE-CUT end' / 'EDGE-CUT start+end' when speech energy sits right at a clip edge; '' when clean. */
export function edgeCheck(seg, sr) {
  const w = Math.round(sr * EDGE_WIN), a = rmsAt(seg, 0, w) > EDGE_MAX, b = rmsAt(seg, seg.length - w, w) > EDGE_MAX;
  return a || b ? `EDGE-CUT ${a && b ? 'start+end' : a ? 'start' : 'end'}` : '';
}

/** Copy with a short raised-cosine fade in and out (Int16Array). When the speech touches the very start of the SOURCE file
 *  (`atSourceStart`: Gemini often returns audio whose first phoneme starts at sample 0), never fade over the onset: prepend
 *  PRE seconds of silence and use a 1 ms de-click ramp only. The line is still flagged so it can be re-taken. */
export function faded(seg, sr, atSourceStart = false) {
  const y = Int16Array.from(seg), f = Math.min(Math.round(sr * FADE), y.length >> 1), fi = atSourceStart ? Math.min(Math.round(sr * 0.001), f) : f;
  for (let i = 0; i < f; i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / f); y[y.length - 1 - i] = Math.round(y[y.length - 1 - i] * g); }
  for (let i = 0; i < fi; i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / fi); y[i] = Math.round(y[i] * g); }
  if (!atSourceStart) return y;
  const out = new Int16Array(Math.round(sr * PRE) + y.length); out.set(y, out.length - y.length); return out;
}
/** True when a segment starting at source sample 0 begins on speech (the model clipped its own lead-in). */
export const touchesSource = (s0, seg, sr) => s0 === 0 && rmsAt(seg, 0, Math.round(sr * EDGE_WIN)) > EDGE_MAX;
