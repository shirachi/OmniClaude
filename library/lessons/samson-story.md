# Retrospective: samson-story (88 s, Nov 2026)
Total ≈1.06M Claude tokens (soft cap 1.2M). Two Pro usage-limit stops. Final tier0 PASS.

## Token spend by stage (logged)
S2 art 120k · S3 storyboard 70k · S4 build 735k (4 engineers + vfx + sound) · S6 QA 40k · S7 revisions 140k · S8 15k.
S4 was 134% of its soft budget. The temple engineer alone used 190k and hit its 30-turn cap.

## What went wrong (and the fix now in place)
1. Brief/engine mismatch was found late (3D reference, robotic local voices). → Skill `reel-intake-feasibility`: one consolidated question round before any spend.
2. The brief said the drop was at 69.0 s, but the track's real slam is at 69.57 s. → `tools/music-analyze.mjs` + skill `music-sync-analysis` run at intake.
3. The first TTS takes ran 20% too slow, and the free tier allows 10 requests a day. Batch B4 read the prompt's "pause" directions aloud. → Skills `gemini-tts-voices` and `vo-cleanup-trim`. Never put stage directions in TTS text, and check each split by wpm.
4. VO was placed after the storyboard, so the drop fit was a fight. → Order: music analysis → VO → vo-place fit check → storyboard.
5. Stacked flashes (engine transition + lookdev spike + scene flash) washed hit frames white. → Skill `flash-and-fx-budget`: the engine owns full-frame flashes, and scenes add none.
6. The engine's match_zoom showed a small "card" frame, and continuous_camera revealed seams and duplicated layers. → Both rewritten in engine/lib/transitions.mjs.
7. Shared scene helpers didn't invalidate the cache, and sheets overwrote each other. → Fixed: the cache hashes every non-shot scene file; `sheet.mjs --out`.
8. Asset gaps: no sit pose, no reaching hands, no per-brow control. Heads were too small at first, and eye cover was hidden by expressions. → Skill `voxel-character-system` checklist.
9. Transition choices: counter_break on a montage and bloom_flash on the hit that must be readable. → Skill `transition-selection`.
10. Export ran at 127 Mbps labelled H.264 level 4.0, so players choked and the user heard no sound. → Skill `export-delivery`: cap with -maxrate and check level and bitrate.
11. Resuming a 190k-context agent for a small fix is expensive. → Skill `revision-batching`: fresh agent, tight scope.

## What worked (keep)
- Zero-token gates: lint-timeline, tier0, sheet.mjs. Preview runs at 50 ms/frame, so a full 88 s preview takes about 2 minutes of CPU and 0 tokens.
- Event-driven sync: 110 events with a 0-frame delta on both picture and sound.
- The picture-pass QA ran before VO arrived, so revisions overlapped the TTS wait.
- Director rechecks with one 12-frame sheet instead of a second QA agent pass.
- Background jobs for quota waits and renders (no polling).

# Addendum: moment-vs-eternity (61.5 s pixel art, ~0.46M tokens, no usage-limit stop)
- About half the cost of samson. The savings came from 4 scene modules, 2 engineers, captions from the script, and fresh small revision agents.
- Gemini TTS: quotas are per model, but 2.5-flash and 3.8-flash ran out in the same day. 3.8-flash reads inline directions aloud and rejects systemInstruction. Bare text splits badly at commas. Fallback that worked: one request per line on gemini-3.1-flash-tts-preview.
- A continuous world drawn from global F needs invisible joins: alternate cut and mask_wipe (glide, morph and push transitions ghost).
- Additive gold flashes over navy turn muddy brown. Let the scene's own burst carry the hit, and keep lookdev on shake only.
- The pixel caption font (engine, kind:'pixel') + growing box + typewriter matched the reference look at zero cost.
- Export with --maxrate 20M gave 19 MB at L4.1 (vs 1.33 GB uncapped on samson).

# Addendum: studio upgrade (2026-11-15) — see docs/audit-2026-11-15.md
- Measured: moment-vs-eternity ended at 0.99M tokens, 46% of it revisions after delivery and 5 QA passes. The fix is process, not model choice: keyframe proof before in-betweening (skill `keyframe-proof`), tier0 WARN lines before QA, max 2 scored QA passes.
- Audio is now visible: `tools/audio-viz.mjs` sync maps, `tools/py/vo_verify.py` (faster-whisper) and `tools/py/beats.py` (librosa). First run found "this dot" heard as "this time" (n11) in a shipped reel; archaic words ("vanisheth") are false alarms: listen, then mark accepted.
- Camera is data (`engine/lib/camera.mjs`, 13 presets, `lint-camera`, cinematographer agent). Per-shape `ctx.filter` blur cost 1.5 s/frame; blurring a 1/3-res layer buffer costs 42 ms/frame.
- A stale preview.mp4 is easy to miss (the old one predated the last fixes): `tools/finish.mjs` always re-renders before tier0 and sheets.
- Engine regression check that works without git: PSNR of the new preview against the shipped final (≥38 dB on every frame = identical picture).

# Addendum: bruised-reed (49 s pixel art, ~0.79M tokens, QA 6.65 → 7.2)
- First reel through the new pipeline. Keys-first worked: 7 composition problems were caught on one keyframe sheet before any in-betweening. Fresh fix agents (47k, 103k) beat resuming 100k+ contexts.
- Biggest quality limiter: characters. Small sprites (26 px) cannot act; engineers improvised large close-up figures that did not match them. Next time the art-director must deliver each main character at TWO sizes (sprite + close-up bust/hands) before the storyboard.
- QA from sparse stills misjudged a 10-frame eye-open as a pop. Give QA a 2-frame strip of every emotional beat.
- `px_scale` per shot (6/9/12/15) is the right way to get shot sizes in pixel art; camera zoom stays for motion only.
- Synth score: level is `music_db`, not `music_lufs` (skill mix-and-loudness).
