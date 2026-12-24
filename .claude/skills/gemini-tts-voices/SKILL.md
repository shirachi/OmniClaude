---
name: gemini-tts-voices
description: Generate narration and character voices with Gemini TTS (paid credits; best model first with automatic step-down) — key handling, per-character voice casting, emotional direction, batching, retakes, batched requests (speech_metadata for speakers and turn styles, Batch API for bulk).
---
# Gemini TTS voices
## Key (never print it)
The key lives in the Windows user env as GEMINI_API_KEY. Sessions started before it was set won't see it, so wrap commands:
`powershell.exe -NoProfile -Command "$env:GEMINI_API_KEY=[Environment]::GetEnvironmentVariable('GEMINI_API_KEY','User'); node tools/tts-batch.mjs <slug>"`

## Batch the lines (user rule 2026-12-02)
Record voiceover in a few long requests, not one request per line. One request per scene, or a whole narrator pass, keeps pace and timbre even across lines (elliot-forgiveness: one-line requests swung from 115 to 290 wpm) and uses far fewer requests from the daily quota.
- **Group lines:** put several consecutive lines in one request. `tools/tts-batch.mjs` already splits a batch take back into per-line WAVs at its longest pauses (`audio/vo_batches.json`). Put a 0.3–1.0 s placement gap between lines in vo_plan, never a written "pause" in the text.
- **Multi-speaker and turn-level style go in `speech_metadata`,** never inline. `gemini-3.8-flash-tts` reads inline labels such as `Speaker 1:` or `Narrator:` out loud. Put speaker names, voices and per-turn style directions in the request's `speech_metadata`, and keep the text as the spoken words only.
- **Bulk jobs use the Batch API:** `gemini-3.8-flash-tts` supports the Gemini Batch API, which generates asynchronously without the interactive per-minute and per-day rate limits. Use it for full-reel passes and multi-take runs, and keep interactive calls for single retakes and casting samples.
- **Verify on first use:** these two API features (`speech_metadata`, Batch API for TTS) come from the user and are not yet built into `tts-gemini.mjs` / `tts-batch.mjs`. Check the exact request field names against the current Gemini API docs. Test one scene: whisper-check that no label or direction was spoken and that the split lands on the right words. Then wire them into the tools and update this section with what was measured.
- Everything else still applies: best model first, no speed or pitch edits, 2–3 takes for emotional lines, vo_verify on every take.

## No speed or pitch edits (user rule 2026-12-01)
Keep every take at its generated speed and pitch: no `atempo`, `asetrate`, time-stretch, pitch shift or resampling for effect, including in per-reel scripts. If a line doesn't fit its timestamp, extend the scene and the reel (skill `vo-placement-captions`, "Length follows the voice"); a faster or slower voice is never the fix. Re-record only for a bad read, never to make a line fit. A pace direction in the prompt is allowed. Silence trimming, ordinary sample-rate conversion, level, de-ess and EQ are not covered.

## Casting that worked (samson)
Narrator Charon (rich, conversational) · calm authority Iapetus · child Leda. Send 3 test lines and get the user's OK before bulk generation.

## Model priority: best first, then step down (user rule 2026-11-30)
- Always record on the best model available and only step down when it is out of quota or unavailable. The order lives in `config/tts_models.json`:
  1. `gemini-3.8-flash-tts` (direction as a [tag])
  2. `gemini-2.5-pro-preview-tts` (long direction prompt)
  3. `gemini-3.1-flash-tts-preview` (tag)
  4. `gemini-2.5-flash-preview-tts` (long prompt)
  5. `gemini-3.8-flash-lite-tts`: last resort only. It reads any direction aloud, so it gets the bare text with no acting. Tell the user if a line landed here.
- `tools/tts-gemini.mjs` and `tools/tts-batch.mjs` walk this chain automatically (`tools/tts-models.mjs`). A per-minute 429 retries the same model; a daily-quota 429, 404 or repeated failure moves down for the rest of the run. Each line's model is logged and saved in `durations.json` (`model`).
- Don't pin `--model` / GEMINI_TTS_MODEL unless re-taking a line on a specific model. When the top model's quota resets, offer to re-take lines that fell to a lower model.
- Quality over thrift: don't ration requests. Generate 2-3 takes per emotional line and pick the best.
- New TTS model on the key (list: GET v1beta/models, filter "tts")? Test one line and slot it into the order by quality.
- Daily limit (measured 2026-12-01): `gemini-3.8-flash-tts` allows 100 requests per model per day on Tier 1 (quota id `GenerateRequestsPerDayPerProjectPerModel`). The 429 body's `RetryInfo.retryDelay` gives the seconds until reset. One reel with 2–3 takes per line can use most of a day, so plan retakes before the quota runs out. When it is out, run a background job that sleeps until the reset, then records.
- Re-recording a placed reel: record into a take folder (`--take 38` → `audio/vo-38/`, lines in `vo_lines-38.json`), never over `audio/vo/`. Then swap in the takes that pass vo_verify, back up the old takes, re-run vo-place and `finish.mjs`. A take longer than its old slot extends its scene and the reel (skill `vo-placement-captions`); never reject or stretch a take for its length.
- Pace differs by model. 3.8-flash follows a "words per minute" direction literally, while 2.5 Pro ignored it. On just-listen the same "about 215 wpm" narration came back 25–35% shorter on 3.8 (n07 2.9 s vs 4.5 s), and character lines ran longer than their slots. A model switch is therefore a re-placement (vo-place, captions, word-timed events), not a drop-in swap. Ask 3.8 for about 165–175 wpm to match the user's slower voxel-chibi pacing.

## Casting and acting (user wants distinct, character-fitting voices and stronger emotion)
- Cast each character from its age, temperament and role in the script; no two characters share a voice, and the narrator differs from every character. Charon/Fenrir/Puck/Aoede were the 2.5-era picks; re-cast when characters change.
- Per-line `direction`: the emotion and its cause in plain words ("hurt but hiding it, forcing a smile"), plus pace. Vary emotion line to line along the beat emotion blocks (library/dna/emotion.md).
- Before bulk generation, send a short casting sample (one line per character, 2 voice options each) and get the user's OK.

## Old free-tier quota notes (no longer binding)
- Narration: one request per scene group with `tools/tts-batch.mjs` (audio/vo_batches.json). Four batches covered 20 lines.
- Short character lines: one request each with `tools/tts-gemini.mjs --only id`.
- Keep ≥3 requests in reserve for retakes. The Pro TTS model has no free quota.
- Waiting for reset: run the batch as a background Bash job with a sleep and retry loop. Never poll.

## Gemini 3.x (love-is-patient, 2026-11-30; details in library/lessons/gemini-3x-tts-wav-wrapper.md)
- 3.x returns a whole WAV file with a metadata chunk at the end. `tools/tts-gemini.mjs` now keeps only the data chunk. Before that fix, every line ended in a loud scratch. Check every new take: a clean one ends in silence.
- 3.x reads a long "Performance direction: …" prompt aloud and refuses systemInstruction. The tool sends a short `[direction] text` tag by default. Keep the direction to 3-6 words ("brisk, lively, wry storyteller"), and whisper-check every take for spoken directions.
- After the bracket tag, `tools/vo-trim.mjs` flags most character lines as slow. Judge fit by `vo-place.mjs` warnings, not that flag.

## Speed: x1.10 after generation (user rule 2026-12-14, replaces the wpm method below)
- Take whatever pace the model returns. Don't put a wpm or speed words in the direction and don't re-take for pace.
- Order: tts-batch -> `node tools/vo-trim.mjs <slug>` -> `node tools/vo-speed.mjs <slug>` (atempo 1.10, pitch kept, each take once by hash) -> `python tools/py/vo_verify.py <slug> --model small.en` -> vo-place.
- A re-take (clipped edge, bad read) is a new file: run vo-trim then vo-speed again; already-sped takes are skipped.
- `vo-pace.mjs` is report-only now. The "Pace" bullets below are history.

## Pace and clean edges (user rules 2026-12-13; pace part superseded 2026-12-14)
- **Pace:** 10% faster than the reels before 2026-12-13 and the same on every line and reel. Target **180 wpm speech-only** (config/vo_pace.json; baseline im-fine 165, jesus-wept 163). Every batch direction ends with "natural steady pace, about 155 words per minute" (3.8-flash reads ~16% above the number asked). Record pinned to `--model gemini-3.8-flash-tts` (2.5 Pro ignores wpm and changes the timbre mid-reel); on a 429 wait and retry rather than mix models in one reel. Check with `node tools/vo-pace.mjs <slug>`: lines of 6+ words within ±12% of 180, re-take any OFF PACE line. Pace comes only from the direction and re-takes, never time-stretch (rule 18).
- **No clipped words:** `tts-batch.mjs`, `vo-trim.mjs` and `py/vo_resplit.py` cut edges through `tools/vo-edges.mjs`: soft -49 dB gate, 120 ms before / 200 ms after (never past mid-pause in a batch), 8 ms fades. A line that still starts or ends on speech prints **EDGE-CUT** and the run exits non-zero: re-take that line. Never hand-trim tighter than these pads. Then `python tools/py/vo_verify.py <slug> --model small.en` (base.en mishears: "rolls"/"rules").
- **Measured 2026-12-14 (eyes-on-the-post, Algenib; teacher-at-night, Enceladus):** "about 155" came back 215-245 wpm on single-line requests. Asking ~125 (narration) gave 172-197; short punchy lines needed ~100-115; slow emphatic lines ~135. Drop speed adjectives (brisk, quick) from directions. Single-line requests run fastest; 2-3-line groups are steadier. Onset clips: put a same-voice lead line first in the request and discard it (the target is then never the first line); this fixed every stubborn EDGE-CUT source line in one try. The day's 100 requests ran out after ~1.5 reels with re-takes.
- Batches of 5+ short lines ("He looks.") mis-split; keep batches to 3-4 lines and re-take a CHECK SPLIT line on its own.
- **Gemini clips its own first phoneme:** 3.x takes often start on speech within 5-10 ms of sample 0 (measured 2026-12-13 on 5 of 5 batches). The tools then prepend 120 ms silence (no fade over the onset) and flag `EDGE-CUT start (source)`; re-take those lines. Only a batch's FIRST line is at risk (later lines start after a pause); check `vo-trim` output for "source" flags and re-take those lines.
- When a batch mis-splits (a sentence-internal pause longer than the gap between lines), re-cut it by word timing: `python tools/py/vo_resplit.py <slug> <batch>` then `node tools/vo-trim.mjs <slug>`. Verify with `vo_verify.py --model small.en`.
- Daily quota: the 3.8-flash daily limit resets at midnight Pacific (08:00 UTC). About 150 requests in one day used it up on 2026-12-13. Plan re-takes per reel, sequentially; never run three reels' TTS in parallel (429s push batches onto other models).

## Prompt rules (B4 failure: Gemini read "one-second pause" aloud)
- Batch `direction` = pace + tone only, e.g. "brisk, confident, about 160 words per minute; playful on 'simping'".
- NEVER write stage directions like "pause", "then", "beat" or "(whisper)" in the direction or the text.
- Pace default: see "Pace and clean edges" above (about 155 wpm asked = 180 speech-only). Default takes with no wpm come back ~20% too slow.

## After generating
Run `node tools/vo-trim.mjs <slug>`, which trims silence and flags wpm outside 140–200. A flagged batch line means a bad split: regenerate that line on its own. The wpm flag only checks the split: a slow or fast read stays as generated and the reel is lengthened to fit it.

## Sibilance and pauses (chasing-the-wind, 2026-11-16)
- Gemini takes carry sibilant bursts near −12 dBFS that read as "sudden loud high-pitched sounds" in the master (user complaint on two reels). After vo-trim: `python tools/py/vo_deess.py reels/<slug>/audio/vo` (backups in pre_deess/), then check with `python tools/py/harsh_check.py <wav>`. Re-run `vo_verify.py` after de-essing: on just-listen it cut the final "s" of "texts" (n04, WER 0.2). Restore that line's `pre_deess/` take if harsh_check is under −18 dBFS without the de-ess.
- Long dramatic pauses inside a take: `python tools/py/vo_capgaps.py reels/<slug>/audio/vo 0.25 --write <ids>` cuts silence (never stretches).
- The free daily quota is shared across all reels made that day; check how many requests earlier reels used before planning retakes.
