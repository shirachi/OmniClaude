---
name: art-style-replication
description: Enforces a measured reference art style (today the pixel3d bible, library/styles/pixel3d/ART_STYLE_BIBLE.md) across every stage of a reel — brief snippets for each specialist, per-stage checks, style-compare scoring and the side-by-side QA rubric. Use on every /lowpoly3dpixelated reel (pixel mode), whenever a brief says "pixelated 3D", "same style as the references", or when a new reference style must be reverse-engineered and locked.
---
# Art-style replication (pixel3d)
The source of truth is `library/styles/pixel3d/ART_STYLE_BIBLE.md`, with a CORE / FLEXIBLE / SHOT-SPECIFIC rule per row and a confidence label on every value. This skill makes the bible reach every agent cheaply. Agents read only their own section of the bible; the Director pastes the matching snippet below into each brief, so every snippet stays under 60 words.

## Activation
- Turns on automatically when `/lowpoly3dpixelated` runs (pixel mode is the default) or when style-picker picks `lowpoly3d`.
- Turns on manually when the user names the references, or asks for "pixelated 3D".
- Director at intake:
  - Copy `bible/style.json` caption = `{"kind":"pixel3d","grid":4,"size":2,…}`.
  - Set `bible/style3d.json` `"pixel": 4`. Use 3 when faces, interiors or small props must read.
  - Put `"caption_words_max": 12, "caption_wps_max": 4` into the timeline.
- Decide the FLEXIBLE options in one line in `brief.md`: HUD yes/no, caption band upper/lower, karaoke, hook title, end card, world type, VO-led vs music-led. Never adopt a format device (HUD poll, end-card poll, world chooser) unless the script needs it (rule 13).

## Brief snippets (paste into the specialist brief)
- **screenwriter:**
  - 3.2–3.9 words/s.
  - Lines of 6–12 words; each line is one camera idea.
  - A number that changes over time can drive a HUD only if the topic has one.
  - Hook in line 1, spoken at 0.0 s.
  - Calm, declarative, second person allowed. No reference wording.
- **art-director:**
  - Hero = a NEW signature: jacket colour + contrasting accessory. Never a rust jacket + blue backpack.
  - Per world: one warm key and one cool fill, saturation ≤0.45 mean.
  - City and interior sets come from boxes and window-grid planes until a CC0 city kit is approved.
  - Write `style3d.json` hero/worlds and the `style.json` pixel3d caption.
- **storyboard:**
  - Cut on VO phrase starts (≥70 %).
  - Median shot 2.3–3.6 s, holds ≤10 s; holds over 6 s need a push or an in-shot event (HUD tick or FX).
  - Hard cuts only. A dissolve is allowed into the end card.
  - Pick devices from the SHOT-SPECIFIC table and name them per shot.
- **cinematographer:**
  - About 60 % slow pushes (4–10 s, −15…−25 % distance, inOutSine), about 20 % locked, the rest tracks, pull-backs or cranes.
  - Mostly wides and MS. CU is rare. OTS needs an occluder; inserts are top-down or frontal.
  - No shake.
  - Write `camera3d` per shot. A plate zoom (timeline camera) is fine for locked wides.
- **animation-engineer:**
  - Mocap clips only. Match the walk speed (1.3 m/s).
  - Ageing = hairColor grey + slower clips (speed 0.8).
  - Props key simply (falls, flips, flies).
  - `S.rng` only.
  - Render keyframes with the default `--pixel` and check the stair-steps at 100 %.
- **vfx-lighting:**
  - One motivated key per shot (sun, lamp, neon, screen) and fog for depth.
  - Bloom only on emissive sources.
  - `grade.dither` 0 (R1–R4) or 0.006 (A10 look). Keep posterize, grain and scanlines off.
- **sound-composer:**
  - The VO leads, the bed sits about 16 dB under it and the beat stays weak.
  - Gentle SFX.
  - Music-led mode only for no-VO reels: hits on the beat.
  - −14 LUFS.

## Per-stage checks (Director, zero tokens first)
| gate | check |
|---|---|
| G1 script | `node tools/lint-emotion.mjs`, the wps estimate 3.2–3.9, no reference lines |
| G3 board | shot medians, devices named, cuts on VO lines (`vo-place` map) |
| S4a keyframes | sheet shows stair-steps, the bitmap captions and the new hero signature; `--still` at 100 % for one shot |
| S5 finish | `node tools/style-compare.mjs <slug>` → measured category scores |
| S6 QA | rubric below, with a side-by-side sheet: `node tools/style-compare.mjs <slug> --sheet` (4 of ours vs 4 reference frames) |

## QA rubric (0–10 each, cite frame/time; weights in brackets)
| category | 10 means | source |
|---|---|---|
| Pixel filter (15) | period ±0.1 of target, edge_on_grid ≥0.45, no AA, smooth gradients | style-compare (measured) |
| Typography (10) | bitmap font, 2× plate unit, outline, balanced wrap, karaoke if chosen | measured unit + sheet |
| Colour and light (10) | saturation 0.33–0.46, motivated key, warm/cool split | measured + sheet |
| Camera (15) | move mix and framing mix within the bible ranges, no shake | camera3d data + sheet |
| Pacing and edit (15) | median shot, cut-on-phrase ≥70 %, hard cuts | measured |
| Characters (10) | rigged semi-real humans, readable hero signature, believable motion | sheet (judged) |
| Environments and props (10) | set type matches the story world, low-poly but detailed, depth fog | sheet (judged) |
| Animation and FX (5) | mocap loops without sliding, FX glow via bloom | sheet + motion strip |
| Audio (10) | VO-led mix, −14 LUFS, speech rate | tier0 + loudness |

- Score = the weighted mean. Style match "passes" at ≥8.5 with no category below 7.
- Judged categories are capped at 8 while the city/interior kit and real garments are missing. State this; don't hide it.

## Extending to a new reference style
1. `node tools/ref-forensics.mjs <video> references/<style>/rN`
2. Extract audio, run Demucs and `python tools/py/ref_audio.py`.
3. Run `python tools/py/pixel_grid.py` on `native/*.png`.
4. Verify cuts by eye: scene-score peaks plus before/after sheets.
5. Write `shot_notes.json` from the motion sheets (≤8 images per pass). Leave "not inspected" where you didn't look.
6. Run `python tools/py/ref_timeline.py`.
7. Write the bible with [M]/[O]/[I]/[U] labels and CORE/FLEXIBLE/SHOT-SPECIFIC rows.
8. Add a section here.
