---
name: storyboard-scene-modules
description: Storyboard rules that make S4 cheap and the cut readable: one module per scene, 2–4 shots per scene, transition choice rules, supplied-music beat grids, sync events.
---
# Storyboard (S3) — rules learned on samson-story
## Structure
- `"scene": "scNN"` on every shot, so one engineer module serves 2–4 shots and S4 needs ~12 modules, not 31. Engineers branch on api.shot.id.
- About 2.5 shots per 10 s of reel. Hard cuts inside a scene are fine: `in.type:"cut"` with a carrier and a sound event.
- `changes` are shot-local frames, and there must be a new visual idea at least every 90 frames.
- Scene windows follow the voice. Size each scene from `audio/vo_map.json` (scene end ≥ its last line's `end_s` + 0.35 s; reel end ≥ the last VO `end_s` + 1.5 s), not from the planned `t` in script.json. The reel is as long as the voice needs; never shorten a window by speeding up or squeezing the VO (skill `vo-placement-captions`).

## Supplied music
`music.source`, fractional `beat_frames` and `sync[]` (skill `music-sync-analysis`). Hits go on beat or half-beat frames, and lint rounds to ±1.

## Transition choice (see skill `transition-selection`)
- The hit that MUST be readable (the climax) → `cut`. Not bloom_flash, which hides it.
- Montage repeats → mask_wipe or cut. Not counter_break, whose shatter reads as violence.
- match_zoom needs a carrier that is NOT a bright sun or glow, or the zoom whites out.
- Never use the same type twice in a row (lint).

## Events
Every brief SFX moment becomes an event with a concrete `visual` (engineers bind to it). Expect 1–1.5 events per second.
Leave `captions: []`. The Director injects VO captions.
Write timeline.json in ≤20 turns with a generator script in the scratchpad, so later edits are re-runs, not hand edits.
