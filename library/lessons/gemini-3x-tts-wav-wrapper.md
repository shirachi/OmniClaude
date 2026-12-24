# Gemini 3.x TTS: returns a WAV file, rejects system instructions (love-is-patient, 2026-11-30)

- gemini-3.8-flash-tts sends a complete WAV file as `inlineData`: a RIFF header, the data chunk, then a trailing provenance/metadata chunk. The 2.5 models sent raw L16 PCM.
  - `tools/tts-gemini.mjs` used to wrap that whole file in a second header.
  - The inner header played as a click at the start of every line, and the metadata as a loud full-scale scratch (about 0.16 s) at the end of every line.
  - Fixed: the tool now keeps only the inner data chunk. Takes saved before the fix can be repaired with `reels/love-is-patient/qa/unwrap_wav.py <wav...>`.
  - Check: a clean take ends in silence. Peaks near 1.0 in the last 0.2 s mean the wrapper bug is back.
- 3.x reads a long inline "Performance direction: …" prompt aloud.
  - It refuses `systemInstruction` with "Developer instruction is not enabled for this model".
  - Use a short bracket tag: `[brisk, lively, wry storyteller] text`. This is the tool's default for non-2.5 models.
  - Keep tags to a few words. Long comma lists still get read aloud now and then, so check every take with whisper.
- Paid tier still returns HTTP 429 after roughly 90 requests in a row on one model. Space out the batches.
